export interface CorsDecision {
  allowed: boolean;
  headers: Record<string, string>;
}

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

/**
 * 本站自有的公开前端入口。Vercel 的默认域名在中国大陆常被 DNS 污染 / 阻断，
 * 因此生产前端托管在 Netlify，并由 Netlify 服务端把 /api/* 代理到 Vercel 函数。
 * 代理会保留浏览器 Origin，所以这里把该自有 origin 与同源请求一起视为可信。
 * 其它第三方站点仍必须通过 ALLOWED_ORIGINS 显式加入白名单。
 */
const OWNED_FRONTEND_ORIGINS = ['https://yuelao-eye-lab.netlify.app'] as const;

/**
 * 默认只允许同源调用；如需 GitHub Pages 前端调用独立的 Vercel 后端，
 * 在服务端设置逗号分隔的 ALLOWED_ORIGINS（完整 origin，精确匹配）。
 */
export function getCorsDecision(
  origin: string | undefined,
  requestHost: string | undefined,
  env: NodeJS.ProcessEnv = process.env,
): CorsDecision {
  if (!origin) return { allowed: true, headers: {} };

  const normalizedOrigin = normalizeOrigin(origin);
  const configured = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  let allowed = false;
  if (configured.length > 0) {
    allowed = configured.includes(normalizedOrigin);
  } else if (requestHost) {
    try {
      allowed = new URL(normalizedOrigin).host.toLowerCase() === requestHost.split(',')[0].trim().toLowerCase();
    } catch {
      allowed = false;
    }
  }
  if (!allowed) {
    allowed = OWNED_FRONTEND_ORIGINS.some((owned) => normalizeOrigin(owned) === normalizedOrigin);
  }

  if (!allowed) return { allowed: false, headers: { Vary: 'Origin' } };

  return {
    allowed: true,
    headers: {
      'Access-Control-Allow-Origin': normalizedOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    },
  };
}
