export interface CorsDecision {
  allowed: boolean;
  headers: Record<string, string>;
}

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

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
