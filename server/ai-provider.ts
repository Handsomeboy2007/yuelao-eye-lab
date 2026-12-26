import { jsonrepair } from 'jsonrepair';
import { AnalysisError } from './errors';
import type { ChatMessage } from './prompt';

export interface AiConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  maxTokens: number;
  temperature: number;
  jsonMode: boolean;
  timeoutMs: number;
  /** 多数 OpenAI 兼容服务接受 data URL；智谱等部分服务要求纯 base64。 */
  imageUrlMode: 'data_url' | 'raw_base64';
  /** GLM-4.6V 系列可开关思考；默认不发送该字段，保持对其它服务商的兼容。 */
  thinkingMode: 'default' | 'enabled' | 'disabled';
}

function parsePositiveInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const value = Number.parseInt(raw ?? '', 10);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function parseFloatInRange(raw: string | undefined, fallback: number, min: number, max: number): number {
  const value = Number.parseFloat(raw ?? '');
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function resolveAiConfig(env: NodeJS.ProcessEnv): AiConfig | null {
  const apiKey = env.AI_API_KEY?.trim();
  if (!apiKey) return null;
  const baseUrl = (env.AI_API_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const imageUrlMode = env.AI_IMAGE_URL_MODE?.trim().toLowerCase() === 'raw_base64' ? 'raw_base64' : 'data_url';
  const thinkingRaw = env.AI_THINKING?.trim().toLowerCase();
  const thinkingMode =
    thinkingRaw === 'enabled' || thinkingRaw === 'disabled' ? thinkingRaw : 'default';

  return {
    apiKey,
    baseUrl,
    model: env.AI_MODEL?.trim() || 'gpt-4.1-mini',
    // V2 的完整 JSON 很长；9000 tokens 会把合法 JSON 截断成非法文本，模型随后修复也仍然截断。
    // 新变量名避免沿用旧的 9000 部署值；AI_MAX_TOKENS 已废弃，不再读取。
    maxTokens: parsePositiveInt(env.AI_MAX_OUTPUT_TOKENS, 24_000, 1000, 32_000),
    temperature: parseFloatInRange(env.AI_TEMPERATURE, 0.25, 0, 1),
    jsonMode: env.AI_JSON_MODE !== 'false',
    // Vercel Fluid Compute（Hobby 到 2026 年已支持最长 300 秒）允许函数等待更久。
    // 新变量名避免沿用旧的 58 秒部署值；AI_TIMEOUT_MS 已废弃，不再读取。
    timeoutMs: parsePositiveInt(env.AI_PROVIDER_TIMEOUT_MS, 240_000, 5000, 285_000),
    imageUrlMode,
    thinkingMode,
  };
}

function completionsUrl(baseUrl: string): string {
  return baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
}

interface ProviderResponse {
  choices?: Array<{
    finish_reason?: string | null;
    message?: {
      content?: unknown;
    };
  }>;
}

function extractContent(payload: ProviderResponse): string {
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && 'text' in part) {
          const text = (part as { text?: unknown }).text;
          return typeof text === 'string' ? text : '';
        }
        return '';
      })
      .join('');
  }
  return '';
}

/** 读取服务商错误提示用于排查；绝不包含或回显 API Key。 */
async function providerErrorDetail(response: Response, apiKey: string): Promise<string> {
  try {
    const text = (await response.text()).slice(0, 2000);
    let detail = text;
    try {
      const payload = JSON.parse(text) as {
        error?: { message?: unknown } | string;
        message?: unknown;
        msg?: unknown;
      };
      if (typeof payload.error === 'string') detail = payload.error;
      else if (payload.error && typeof payload.error.message === 'string') detail = payload.error.message;
      else if (typeof payload.message === 'string') detail = payload.message;
      else if (typeof payload.msg === 'string') detail = payload.msg;
    } catch {
      // 非 JSON 错误页保留截断后的文本。
    }
    return detail
      .split(apiKey)
      .join('[redacted]')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 160);
  } catch {
    return '';
  }
}

/** 调用 OpenAI 兼容的 Chat Completions 多模态接口，返回模型原始文本。 */
export async function callVisionModel(
  messages: ChatMessage[],
  config: AiConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const outboundMessages =
    config.imageUrlMode === 'raw_base64'
      ? messages.map((message) => {
          if (message.role !== 'user' || typeof message.content === 'string') return message;
          return {
            ...message,
            content: message.content.map((part) => {
              if (part.type !== 'image_url') return part;
              // 智谱的 Base64 图片示例使用裸 base64；去掉 data URL 前缀并去掉 detail 字段。
              return {
                type: 'image_url' as const,
                image_url: { url: part.image_url.url.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '') },
              };
            }),
          };
        })
      : messages;

  const body: Record<string, unknown> = {
    model: config.model,
    messages: outboundMessages,
    temperature: config.temperature,
    max_tokens: config.maxTokens,
    stream: false,
  };
  if (config.jsonMode) {
    body.response_format = { type: 'json_object' };
  }
  if (config.thinkingMode !== 'default') {
    body.thinking = { type: config.thinkingMode };
  }

  let response: Response;
  try {
    response = await fetchImpl(completionsUrl(config.baseUrl), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(config.timeoutMs),
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : '';
    if (name === 'TimeoutError' || name === 'AbortError') {
      throw new AnalysisError(
        504,
        'AI_TIMEOUT',
        'AI 分析超时了。请稍后重试，或换用响应更快的多模态模型。',
        true,
      );
    }
    throw new AnalysisError(
      502,
      'AI_UNREACHABLE',
      '无法连接 AI 服务。请检查服务端网络、AI_API_BASE_URL 与模型服务状态。',
      true,
    );
  }

  if (!response.ok) {
    const detail = await providerErrorDetail(response, config.apiKey);
    const suffix = detail ? `（服务商提示：${detail}）` : '';
    if (response.status === 401 || response.status === 403) {
      throw new AnalysisError(502, 'AI_AUTH_FAILED', 'AI 服务鉴权失败，请检查服务端的 AI_API_KEY 配置。', false);
    }
    if (response.status === 404) {
      throw new AnalysisError(
        502,
        'AI_MODEL_NOT_FOUND',
        'AI 服务找不到指定模型或接口，请检查服务端 AI_MODEL 与 AI_API_BASE_URL。',
        false,
      );
    }
    if (response.status === 429) {
      throw new AnalysisError(503, 'AI_RATE_LIMITED', `AI 服务当前繁忙或额度受限，请稍后再试。${suffix}`, true);
    }
    if (response.status >= 500) {
      throw new AnalysisError(502, 'AI_UPSTREAM_ERROR', `AI 服务暂时不可用，请稍后再试。${suffix}`, true);
    }
    throw new AnalysisError(
      502,
      'AI_REQUEST_REJECTED',
      `AI 服务拒绝了本次请求。请确认 AI_MODEL 支持图像输入，并检查服务端接口配置。${suffix}`,
      false,
    );
  }

  let payload: ProviderResponse;
  try {
    payload = (await response.json()) as ProviderResponse;
  } catch {
    throw new AnalysisError(502, 'AI_INVALID_RESPONSE', 'AI 服务返回了无法解析的响应，请稍后重试。', true);
  }

  const content = extractContent(payload).trim();
  if (payload.choices?.[0]?.finish_reason && payload.choices[0].finish_reason !== 'stop') {
    console.log(`[ai-provider] finish_reason=${payload.choices[0].finish_reason}; contentChars=${content.length}`);
  }
  if (!content) {
    throw new AnalysisError(502, 'AI_EMPTY_RESPONSE', 'AI 服务没有返回分析内容，请稍后重试。', true);
  }
  return content;
}

/** 从模型文本中提取 JSON。仅用于容错，不执行其中任何内容。 */
export function parseLooseJson(text: string): unknown {
  let cleaned = text.replace(/^\uFEFF/, '').trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced) cleaned = fenced[1].trim();

  const candidates = [cleaned];
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) candidates.unshift(cleaned.slice(start, end + 1));
  if (start < 0 || end <= start) throw new Error('No JSON object found in model response');

  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      // 模型偶尔会输出尾随逗号、未转义引号 / 换行或类似的小语法瑕疵。
      // jsonrepair 只做语法修复，不执行任何内容；修复后仍交给 Zod 严格校验。
      try {
        return JSON.parse(jsonrepair(candidate));
      } catch (error) {
        lastError = error;
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('No JSON object found in model response');
}
