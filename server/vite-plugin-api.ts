import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv, type Plugin } from 'vite';
import { handleAnalyzeNode, handleHealthNode } from './node-handler';

type Next = () => void;

async function routeApi(
  req: IncomingMessage,
  res: ServerResponse,
  next: Next,
  env: NodeJS.ProcessEnv,
): Promise<void> {
  const pathname = (req.url ?? '').split('?')[0];
  if (pathname === '/api/analyze') {
    await handleAnalyzeNode(req, res, { env });
    return;
  }
  if (pathname === '/api/health') {
    await handleHealthNode(req, res, { env });
    return;
  }
  next();
}

function localEnv(server: { config: { mode: string; root: string } }): NodeJS.ProcessEnv {
  // Make .env / .env.local work for the local API just like they do for Vercel env vars.
  // Existing process environment variables take precedence (same convention as Vite).
  const fileEnv = loadEnv(server.config.mode, server.config.root, '');
  return { ...fileEnv, ...process.env };
}

function apiMiddleware(env: NodeJS.ProcessEnv) {
  return (req: IncomingMessage, res: ServerResponse, next: Next) => {
    void routeApi(req, res, next, env).catch(() => {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: { code: 'INTERNAL_ERROR', message: '本地 API 处理失败。', retryable: true } }));
      } else if (!res.writableEnded) {
        res.end();
      }
    });
  };
}

/** 让 `pnpm dev` 与 `pnpm preview` 也能直接访问 /api，行为与 Vercel Functions 保持一致。 */
export function apiDevPlugin(): Plugin {
  return {
    name: 'yuelao-api-dev-and-preview',
    configureServer(server) {
      server.middlewares.use(apiMiddleware(localEnv(server)));
    },
    configurePreviewServer(server) {
      server.middlewares.use(apiMiddleware(localEnv(server)));
    },
  };
}
