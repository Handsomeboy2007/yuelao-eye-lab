import type { IncomingMessage, ServerResponse } from 'node:http';
import { errorResult, runAnalysis } from './analyze';
import { getCorsDecision } from './cors';
import { getServiceHealth } from './health';
import { checkRateLimit, resolveRateLimitConfig } from './rate-limit';

type RequestWithBody = IncomingMessage & { body?: unknown };

export interface NodeHandlerOptions {
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  now?: () => Date;
  idFactory?: () => string;
}

const MAX_REQUEST_BYTES = 4_500_000;

class HttpInputError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function headerValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function requestHost(req: IncomingMessage): string | undefined {
  return headerValue(req.headers['x-forwarded-host']) ?? headerValue(req.headers.host);
}

function requestOrigin(req: IncomingMessage): string | undefined {
  return headerValue(req.headers.origin);
}

function sendJson(
  res: ServerResponse,
  status: number,
  payload: unknown,
  extraHeaders: Record<string, string> = {},
): void {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  for (const [key, value] of Object.entries(extraHeaders)) res.setHeader(key, value);
  res.setHeader('Content-Length', Buffer.byteLength(body).toString());
  res.end(body);
}

function sendEmpty(res: ServerResponse, status: number, extraHeaders: Record<string, string> = {}): void {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  for (const [key, value] of Object.entries(extraHeaders)) res.setHeader(key, value);
  res.end();
}

async function readJsonBody(req: RequestWithBody): Promise<unknown> {
  const withBody = req as RequestWithBody;
  if (withBody.body !== undefined) {
    let value: unknown = withBody.body;
    if (Buffer.isBuffer(value)) value = value.toString('utf8');
    if (typeof value === 'string') {
      if (!value.trim()) throw new HttpInputError(400, 'EMPTY_BODY', '请求内容为空。');
      try {
        return JSON.parse(value) as unknown;
      } catch {
        throw new HttpInputError(400, 'INVALID_JSON', '请求内容不是合法的 JSON。');
      }
    }
    if (value && typeof value === 'object') return value;
    throw new HttpInputError(400, 'INVALID_BODY', '无法读取请求内容。');
  }

  const contentLength = Number.parseInt(headerValue(req.headers['content-length']) ?? '', 10);
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    throw new HttpInputError(413, 'PAYLOAD_TOO_LARGE', '照片总大小超出限制，请减少照片数量或压缩后重试。');
  }

  const chunks: Buffer[] = [];
  let total = 0;
  try {
    for await (const chunk of req) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array);
      total += buffer.length;
      if (total > MAX_REQUEST_BYTES) {
        throw new HttpInputError(413, 'PAYLOAD_TOO_LARGE', '照片总大小超出限制，请减少照片数量或压缩后重试。');
      }
      chunks.push(buffer);
    }
  } catch (error) {
    if (error instanceof HttpInputError) throw error;
    throw new HttpInputError(400, 'READ_FAILED', '读取请求内容失败，请重试。');
  }

  if (total === 0) throw new HttpInputError(400, 'EMPTY_BODY', '请求内容为空。');
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
  } catch {
    throw new HttpInputError(400, 'INVALID_JSON', '请求内容不是合法的 JSON。');
  }
}

function clientKey(req: IncomingMessage): string {
  const forwarded = headerValue(req.headers['x-forwarded-for']);
  if (forwarded) return forwarded.split(',')[0].trim() || 'unknown';
  return req.socket?.remoteAddress ?? 'unknown';
}

function withCorsHeader(
  corsHeaders: Record<string, string>,
  extra: Record<string, string> = {},
): Record<string, string> {
  return { ...corsHeaders, ...extra };
}

/** 处理 /api/analyze。兼容 Vercel Node Function（req.body 已解析）与 Vite Connect（自行读流）。 */
export async function handleAnalyzeNode(
  req: RequestWithBody,
  res: ServerResponse,
  options: NodeHandlerOptions = {},
): Promise<void> {
  const env = options.env ?? process.env;
  try {
    const cors = getCorsDecision(requestOrigin(req), requestHost(req), env);
    if (!cors.allowed) {
      const denied = errorResult(403, 'ORIGIN_NOT_ALLOWED', '当前网站来源未被允许访问分析接口。', false);
      sendJson(res, denied.status, denied.body, cors.headers);
      return;
    }

    const method = (req.method ?? 'GET').toUpperCase();
    if (method === 'OPTIONS') {
      sendEmpty(res, 204, withCorsHeader(cors.headers, { Allow: 'POST, OPTIONS' }));
      return;
    }
    if (method !== 'POST') {
      const notAllowed = errorResult(405, 'METHOD_NOT_ALLOWED', '此接口仅支持 POST 请求。', false);
      sendJson(res, notAllowed.status, notAllowed.body, withCorsHeader(cors.headers, { Allow: 'POST, OPTIONS' }));
      return;
    }

    const contentType = (headerValue(req.headers['content-type']) ?? '').toLowerCase();
    if (!contentType.includes('application/json')) {
      const unsupported = errorResult(415, 'UNSUPPORTED_MEDIA_TYPE', '请使用 application/json 提交分析请求。', false);
      sendJson(res, unsupported.status, unsupported.body, cors.headers);
      return;
    }

    const health = getServiceHealth(env);
    if (health.mode === 'ai') {
      const rateConfig = resolveRateLimitConfig(env);
      if (rateConfig.max > 0) {
        const rate = checkRateLimit(clientKey(req), {
          max: rateConfig.max,
          windowMs: rateConfig.windowMs,
          now: options.now ? options.now().getTime() : Date.now(),
        });
        if (!rate.ok) {
          const minutes = Math.max(1, Math.ceil(rate.retryAfterSeconds / 60));
          const limited = errorResult(
            429,
            'RATE_LIMITED',
            `分析请求过于频繁，请约 ${minutes} 分钟后再试。`,
            true,
          );
          res.setHeader('Retry-After', String(rate.retryAfterSeconds));
          sendJson(res, limited.status, limited.body, withCorsHeader(cors.headers, { 'Retry-After': String(rate.retryAfterSeconds) }));
          return;
        }
      }
    }

    let body: unknown;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      if (error instanceof HttpInputError) {
        const failed = errorResult(error.status, error.code, error.message, error.status === 413);
        sendJson(res, failed.status, failed.body, cors.headers);
        return;
      }
      throw error;
    }

    const result = await runAnalysis(body, {
      env,
      fetchImpl: options.fetchImpl,
      now: options.now,
      idFactory: options.idFactory,
    });
    sendJson(res, result.status, result.body, cors.headers);
  } catch {
    if (!res.headersSent) {
      const failed = errorResult(500, 'INTERNAL_ERROR', '分析服务出现未预期错误，请稍后重试。', true);
      sendJson(res, failed.status, failed.body);
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}

/** 处理 /api/health。只暴露模式与模型名，不返回任何密钥、接口地址或环境变量。 */
export async function handleHealthNode(
  req: RequestWithBody,
  res: ServerResponse,
  options: NodeHandlerOptions = {},
): Promise<void> {
  const env = options.env ?? process.env;
  try {
    const cors = getCorsDecision(requestOrigin(req), requestHost(req), env);
    if (!cors.allowed) {
      const denied = errorResult(403, 'ORIGIN_NOT_ALLOWED', '当前网站来源未被允许访问健康检查接口。', false);
      sendJson(res, denied.status, denied.body, cors.headers);
      return;
    }

    const method = (req.method ?? 'GET').toUpperCase();
    if (method === 'OPTIONS') {
      sendEmpty(res, 204, withCorsHeader(cors.headers, { Allow: 'GET, OPTIONS' }));
      return;
    }
    if (method !== 'GET') {
      const notAllowed = errorResult(405, 'METHOD_NOT_ALLOWED', '此接口仅支持 GET 请求。', false);
      sendJson(res, notAllowed.status, notAllowed.body, withCorsHeader(cors.headers, { Allow: 'GET, OPTIONS' }));
      return;
    }

    sendJson(res, 200, getServiceHealth(env), cors.headers);
  } catch {
    if (!res.headersSent) {
      const failed = errorResult(500, 'INTERNAL_ERROR', '健康检查暂时不可用。', true);
      sendJson(res, failed.status, failed.body);
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}
