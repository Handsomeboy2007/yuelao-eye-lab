// Netlify Functions v2 入口：把 /api/* 转发给已经部署好的 Vercel 后端。
// 不直接用 Netlify redirects proxy，因为 Netlify 的 proxy rewrite 硬超时为 26 秒；
// 同步函数有 60 秒执行窗口，足够等待多模态模型返回完整报告。
// API Key 仍只保存在 Vercel 环境变量里，本函数不读取也不接触它。

const TARGET_ORIGIN = 'https://yuelao-eye-lab.vercel.app';
const FORWARD_REQUEST_HEADERS = ['content-type', 'accept'];
const FORWARD_RESPONSE_HEADERS = [
  'content-type',
  'cache-control',
  'x-content-type-options',
  'referrer-policy',
  'retry-after',
];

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

  let upstream;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      redirect: 'manual',
      signal: AbortSignal.timeout(58_000),
    });
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    const payload = timedOut
      ? { ok: false, error: { code: 'AI_TIMEOUT', message: 'AI 分析用时超过 58 秒，请稍后重试或换用响应更快的模型。', retryable: true } }
      : { ok: false, error: { code: 'API_UNREACHABLE', message: '暂时无法连接分析服务，请稍后重试。', retryable: true } };
    return new Response(JSON.stringify(payload), {
      status: 504,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store, max-age=0' },
    });
  }

  const payload = await upstream.arrayBuffer();
  const responseHeaders = new Headers();
  for (const name of FORWARD_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  responseHeaders.set('cache-control', 'no-store, max-age=0');
  return new Response(payload, {
    status: upstream.status,
    headers: responseHeaders,
  });
};

export const config = {
  path: '/api/*',
};
