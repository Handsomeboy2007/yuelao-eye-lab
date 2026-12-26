import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleAnalyzeNode, handleHealthNode } from '../server/node-handler';
import { resetRateLimitStore } from '../server/rate-limit';
import { jsonResponse, makeRequest, modelReply, okAiPayload } from './helpers';

const servers: Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve) => {
          server.closeAllConnections();
          server.close(() => resolve());
        }),
    ),
  );
  resetRateLimitStore();
});

async function startServer(
  env: NodeJS.ProcessEnv,
  fetchImpl?: typeof fetch,
): Promise<string> {
  const server = createServer((req, res) => {
    const pathname = (req.url ?? '').split('?')[0];
    if (pathname === '/api/health') {
      void handleHealthNode(req, res, { env });
    } else {
      void handleAnalyzeNode(req, res, {
        env,
        fetchImpl,
        now: () => new Date('2026-03-01T00:00:00.000Z'),
      });
    }
  });
  servers.push(server);
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

function postJson(base: string, body: unknown, headers: Record<string, string> = {}): Promise<Response> {
  return fetch(`${base}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

describe('Node HTTP handlers — health, headers and CORS', () => {
  it('serves health as uncached JSON and supports same-origin preflight', async () => {
    const base = await startServer({});
    const origin = new URL(base).origin;

    const health = await fetch(`${base}/api/health`, { headers: { Origin: origin } });
    expect(health.status).toBe(200);
    expect(health.headers.get('content-type')).toContain('application/json');
    expect(health.headers.get('cache-control')).toContain('no-store');
    expect(health.headers.get('x-content-type-options')).toBe('nosniff');
    expect(health.headers.get('access-control-allow-origin')).toBe(origin);
    expect(await health.json()).toEqual({ ok: true, mode: 'demo', model: null, reason: 'missing_api_key' });

    const preflight = await fetch(`${base}/api/analyze`, {
      method: 'OPTIONS',
      headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' },
    });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe(origin);
    expect(preflight.headers.get('access-control-allow-methods')).toContain('POST');
    expect(preflight.headers.get('access-control-allow-headers')).toContain('Content-Type');
  });

  it('only exposes the model name in AI mode, never the key or upstream URL', async () => {
    const base = await startServer({
      AI_API_KEY: 'http-secret-key',
      AI_MODEL: 'http-vision-model',
      AI_API_BASE_URL: 'https://private-upstream.example/v1',
    });
    const response = await fetch(`${base}/api/health`);
    const text = await response.text();
    expect(response.status).toBe(200);
    expect(JSON.parse(text)).toEqual({ ok: true, mode: 'ai', model: 'http-vision-model' });
    expect(text).not.toContain('http-secret-key');
    expect(text).not.toContain('private-upstream.example');
  });

  it('allows the owned Netlify frontend origin when Netlify proxies /api to the backend', async () => {
    const base = await startServer({});
    const ownedOrigin = 'https://yuelao-eye-lab.netlify.app';
    const health = await fetch(`${base}/api/health`, { headers: { Origin: ownedOrigin } });
    expect(health.status).toBe(200);
    expect(health.headers.get('access-control-allow-origin')).toBe(ownedOrigin);
    const preflight = await fetch(`${base}/api/analyze`, {
      method: 'OPTIONS',
      headers: { Origin: ownedOrigin, 'Access-Control-Request-Method': 'POST' },
    });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe(ownedOrigin);
  });

  it('rejects disallowed cross-origin calls in an allowlist deployment', async () => {
    const base = await startServer({ ALLOWED_ORIGINS: 'https://app.example,https://second.example' });

    const allowed = await fetch(`${base}/api/health`, { headers: { Origin: 'https://app.example' } });
    expect(allowed.status).toBe(200);
    expect(allowed.headers.get('access-control-allow-origin')).toBe('https://app.example');

    const denied = await fetch(`${base}/api/health`, { headers: { Origin: 'https://evil.example' } });
    expect(denied.status).toBe(403);
    expect(denied.headers.get('access-control-allow-origin')).toBeNull();
    expect(await denied.json()).toMatchObject({ ok: false, error: { code: 'ORIGIN_NOT_ALLOWED' } });

    const deniedPost = await postJson(base, makeRequest(), { Origin: 'https://evil.example' });
    expect(deniedPost.status).toBe(403);
    expect(deniedPost.headers.get('access-control-allow-origin')).toBeNull();
  });
});

describe('Node HTTP handlers — validation and demo mode', () => {
  it('runs a complete demo analysis over HTTP, explicitly marked demo', async () => {
    const base = await startServer({});
    const response = await postJson(base, makeRequest(2));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    const data = (await response.json()) as {
      ok: boolean;
      report: { mode: string; id: string; photosAnalyzed: number; overall: { score: number } };
    };
    expect(data.ok).toBe(true);
    expect(data.report.mode).toBe('demo');
    expect(data.report.id).toBe('demo');
    expect(data.report.photosAnalyzed).toBe(2);
    expect(data.report.overall.score).toBe(68.5);
  });

  it('enforces method, content type, JSON syntax and schema validation', async () => {
    const base = await startServer({});

    const wrongMethod = await fetch(`${base}/api/analyze`);
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.get('allow')).toContain('POST');
    expect(await wrongMethod.json()).toMatchObject({ ok: false, error: { code: 'METHOD_NOT_ALLOWED' } });

    const wrongType = await fetch(`${base}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(makeRequest()),
    });
    expect(wrongType.status).toBe(415);
    expect(await wrongType.json()).toMatchObject({ ok: false, error: { code: 'UNSUPPORTED_MEDIA_TYPE' } });

    const badSyntax = await fetch(`${base}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"images": [',
    });
    expect(badSyntax.status).toBe(400);
    expect(await badSyntax.json()).toMatchObject({ ok: false, error: { code: 'INVALID_JSON' } });

    const empty = await postJson(base, {});
    expect(empty.status).toBe(400);
    expect(await empty.json()).toMatchObject({ ok: false, error: { code: 'INVALID_INPUT' } });
  });
});

describe('Node HTTP handlers — real mode errors and per-instance rate limit', () => {
  it('returns a real report with no-store headers when the provider succeeds', async () => {
    const fetchImpl = vi.fn(async () => modelReply(okAiPayload()));
    const base = await startServer(
      {
        AI_API_KEY: 'http-test-key',
        AI_MODEL: 'http-vision-model',
        AI_API_BASE_URL: 'https://vision.example/v1',
      },
      fetchImpl as unknown as typeof fetch,
    );

    const response = await postJson(base, makeRequest());
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    const data = (await response.json()) as {
      ok: boolean;
      report: { mode: string; model: string; overall: { score: number }; dimensions: unknown[] };
    };
    expect(data.ok).toBe(true);
    expect(data.report.mode).toBe('ai');
    expect(data.report.model).toBe('http-vision-model');
    expect(data.report.dimensions).toHaveLength(8);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('does not silently downgrade to demo data when the provider fails', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ error: { message: 'upstream down' } }, 503));
    const base = await startServer(
      {
        AI_API_KEY: 'http-test-key',
        AI_MODEL: 'http-vision-model',
        AI_API_BASE_URL: 'https://vision.example/v1',
      },
      fetchImpl as unknown as typeof fetch,
    );

    const response = await postJson(base, makeRequest());
    expect(response.status).toBe(502);
    const data = (await response.json()) as {
      ok: boolean;
      error?: { code: string; retryable: boolean };
      report?: unknown;
    };
    expect(data.ok).toBe(false);
    expect(data.report).toBeUndefined();
    expect(data.error?.code).toBe('AI_UPSTREAM_ERROR');
    expect(data.error?.retryable).toBe(true);
  });

  it('limits real-mode analysis calls per client key and returns Retry-After', async () => {
    const fetchImpl = vi.fn(async () => modelReply(okAiPayload()));
    const base = await startServer(
      {
        AI_API_KEY: 'http-test-key',
        AI_MODEL: 'http-vision-model',
        AI_API_BASE_URL: 'https://vision.example/v1',
        RATE_LIMIT_MAX: '1',
        RATE_LIMIT_WINDOW_MS: '60000',
      },
      fetchImpl as unknown as typeof fetch,
    );

    const first = await postJson(base, makeRequest());
    expect(first.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    const blocked = await postJson(base, makeRequest());
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThanOrEqual(1);
    const data = (await blocked.json()) as { ok: boolean; error: { code: string; retryable: boolean } };
    expect(data.ok).toBe(false);
    expect(data.error.code).toBe('RATE_LIMITED');
    expect(data.error.retryable).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('does not rate-limit or call a provider in demo mode', async () => {
    const fetchImpl = vi.fn();
    const base = await startServer({}, fetchImpl as unknown as typeof fetch);
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const response = await postJson(base, makeRequest());
      expect(response.status).toBe(200);
      const data = (await response.json()) as { report: { mode: string } };
      expect(data.report.mode).toBe('demo');
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
