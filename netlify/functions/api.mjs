// Netlify Functions v2 入口：把 /api/* 转发给已经部署好的 Vercel 后端。
// 不直接用 Netlify redirects proxy，因为 proxy rewrite 硬超时为 26 秒；
// Netlify 的边缘网关还会在约 30 秒没有收到任何响应数据时以 Inactivity Timeout 中断。
// 因此这里返回一个流式响应：立即发送一个空格（JSON 允许前导空白）并每 5 秒发送心跳，
// 保持网关连接活跃，直到 Vercel 后端返回完整 JSON。API Key 仍只保存在 Vercel 环境变量里。

const TARGET_ORIGIN = 'https://yuelao-eye-lab.vercel.app';
const FORWARD_REQUEST_HEADERS = ['content-type', 'accept'];
const encoder = new TextEncoder();

function errorPayload(code, message) {
  return JSON.stringify({ ok: false, error: { code, message, retryable: true } });
}

export default async (request) => {
  const incoming = new URL(request.url);
  const target = new URL(incoming.pathname + incoming.search, TARGET_ORIGIN);
  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  // 不转发 Origin/Cookie 给后端：浏览器看到的是同源 Netlify 请求，由前端同源策略约束。
  // 服务端之间没有浏览器 CORS 限制。
  let body;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    body = await request.arrayBuffer();
  }

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const write = (value) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(value));
        } catch {
          closed = true;
        }
      };
      // 让响应头尽快到达浏览器/网关；JSON.parse 会忽略前导空白。
      write(' ');
      const keepalive = setInterval(() => write(' '), 5000);

      try {
        const upstream = await fetch(target, {
          method: request.method,
          headers,
          body,
          redirect: 'manual',
          signal: AbortSignal.timeout(58_000),
        });
        const payload = new Uint8Array(await upstream.arrayBuffer());
        clearInterval(keepalive);
        if (payload.length > 0) {
          if (!closed) controller.enqueue(payload);
        } else if (upstream.status >= 400) {
          write(errorPayload('UPSTREAM_EMPTY', '分析服务暂时没有返回内容，请稍后再试。'));
        }
      } catch (error) {
        clearInterval(keepalive);
        const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
        write(
          timedOut
            ? errorPayload('AI_TIMEOUT', 'AI 分析用时超过 58 秒，请稍后重试或换用响应更快的模型。')
            : errorPayload('API_UNREACHABLE', '暂时无法连接分析服务，请稍后重试。'),
        );
      } finally {
        clearInterval(keepalive);
        closed = true;
        try {
          controller.close();
        } catch {
          // 客户端已取消时忽略。
        }
      }
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store, max-age=0' },
  });
};

export const config = {
  path: '/api/*',
};
