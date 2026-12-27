import { describe, expect, it, vi } from 'vitest';
import { getServiceHealth } from '../server/health';
import { runAnalysis } from '../server/analyze';
import {
  jsonResponse,
  makeRawAnalysis,
  makeRequest,
  modelReply,
  okAiPayload,
  TEST_DATA_URL,
} from './helpers';

const AI_ENV: NodeJS.ProcessEnv = {
  AI_API_KEY: 'secret-test-key-do-not-leak',
  AI_MODEL: 'vision-test-model',
  AI_API_BASE_URL: 'https://vision.example/v1/',
};

describe('analyze runner — mode selection & request validation', () => {
  it('returns a transparently flagged demo report and never calls fetch when no key is configured', async () => {
    const fetchImpl = vi.fn();
    const result = await runAnalysis(makeRequest(2), {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
      now: () => new Date('2026-02-03T04:05:06.000Z'),
    });
    expect(result.status).toBe(200);
    expect(result.body.ok).toBe(true);
    if (!result.body.ok) throw new Error('expected success');
    expect(result.body.report.mode).toBe('demo');
    expect(result.body.report.id).toBe('demo');
    expect(result.body.report.photosAnalyzed).toBe(2);
    expect(result.body.report.model).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('rejects a missing adult confirmation before calling the model', async () => {
    const fetchImpl = vi.fn();
    const request = { ...makeRequest(), adultConfirmed: false };
    const result = await runAnalysis(request, { env: AI_ENV, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result.status).toBe(400);
    expect(result.body.ok).toBe(false);
    if (result.body.ok) throw new Error('expected failure');
    expect(result.body.error.code).toBe('INVALID_INPUT');
    expect(result.body.error.message).toContain('18 周岁');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('rejects unsupported image formats, too many photos, invalid height and oversized payloads', async () => {
    const fetchImpl = vi.fn();

    const badMime = makeRequest();
    badMime.images[0].dataUrl = 'data:image/gif;base64,QUJD';
    let result = await runAnalysis(badMime, { env: AI_ENV, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result.status).toBe(400);
    expect(!result.body.ok && result.body.error.message).toContain('仅支持 JPG、PNG、WEBP');

    const tooMany = makeRequest(5);
    result = await runAnalysis(tooMany, { env: AI_ENV, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result.status).toBe(400);
    expect(!result.body.ok && result.body.error.message).toContain('最多上传 4 张照片');

    const badHeight = makeRequest();
    badHeight.profile.heightCm = 300;
    result = await runAnalysis(badHeight, { env: AI_ENV, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result.status).toBe(400);
    expect(!result.body.ok && result.body.error.message).toContain('120–230');

    const oversized = makeRequest();
    oversized.images = [0, 1, 2].map(() => ({
      dataUrl: `data:image/jpeg;base64,${'A'.repeat(1_100_000)}`,
      photoType: 'front' as const,
    }));
    result = await runAnalysis(oversized, { env: AI_ENV, fetchImpl: fetchImpl as unknown as typeof fetch });
    expect(result.status).toBe(400);
    expect(!result.body.ok && result.body.error.message).toContain('超出上传限制');

    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('analyze runner — real multimodal path (mocked provider)', () => {
  it('sends image parts and auth headers to the configured provider, validates output and builds the full report', async () => {
    const request = makeRequest(2);
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      modelReply(okAiPayload(2)),
    );
    const result = await runAnalysis(request, {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      now: () => new Date('2026-02-03T04:05:06.000Z'),
      idFactory: () => 'fixed-report-id',
    });

    expect(result.status).toBe(200);
    expect(result.body.ok).toBe(true);
    if (!result.body.ok) throw new Error('expected AI success');
    const report = result.body.report;
    expect(report.mode).toBe('ai');
    expect(report.id).toBe('fixed-report-id');
    expect(report.model).toBe('vision-test-model');
    expect(report.createdAt).toBe('2026-02-03T04:05:06.000Z');
    expect(report.photosAnalyzed).toBe(2);
    expect(report.overall.score).toBe(68.5);
    expect(report.overall.tier.grade).toBe('B+');
    expect(report.dimensions).toHaveLength(8);
    expect(report.advice).toHaveLength(7);
    expect(report.advice[0].categoryLabel).toBe('发型');
    expect(report.advice[6].categoryLabel).toBe('其他');
    expect(report.photoAnalyses).toHaveLength(2);
    expect(report.photoAnalyses.map((photo) => photo.photoIndex)).toEqual([0, 1]);
    expect(report.photoAnalyses[0].features.map((feature) => feature.key)).toEqual([
      'eyes',
      'brows',
      'nose',
      'mouth',
      'jaw',
      'skin',
    ]);
    expect(report.photoAnalyses[0].features.every((feature) => feature.score >= 0 && feature.score <= 10)).toBe(true);
    expect(report.photoAnalyses[1].label).toBe('侧面照');
    expect(report.vibeMatches).toHaveLength(3);
    expect(report.vibeMatches.some((item) => item.kind === 'celebrity')).toBe(true);
    expect(report.vibeMatches.some((item) => item.kind === 'anime')).toBe(true);
    expect(report.humor.lines.length).toBeGreaterThanOrEqual(2);
    expect(report.positioning.classRankBand).toEqual({ min: 12, max: 17, total: 40 });
    expect(report.positioning.disclaimer).toContain('不是真实统计排名');
    expect(report.meta.disclaimer).toContain('独立审美评价体系');

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(String(url)).toBe('https://vision.example/v1/chat/completions');
    expect(init?.method).toBe('POST');
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer secret-test-key-do-not-leak');
    expect(headers['Content-Type']).toBe('application/json');
    const body = JSON.parse(String(init?.body)) as {
      model: string;
      messages: Array<{ role: string; content: unknown }>;
      response_format?: { type: string };
      max_tokens?: number;
      temperature?: number;
      stream?: boolean;
      thinking?: { type: string };
    };
    expect(body.model).toBe('vision-test-model');
    expect(body.response_format).toEqual({ type: 'json_object' });
    expect(body.stream).toBe(false);
    expect(body.temperature).toBe(0.25);
    expect(body.max_tokens).toBe(24000);
    expect(body.thinking).toBeUndefined();

    expect(body.messages[0].role).toBe('system');
    expect(String(body.messages[0].content)).toContain('不代表任何机构或官方评分标准');
    expect(String(body.messages[0].content)).toContain('不建议不必要的整容手术');
    expect(String(body.messages[0].content)).toContain('photoAnalyses');
    expect(String(body.messages[0].content)).toContain('不是人脸识别');
    expect(String(body.messages[0].content)).toContain('禁止身体羞辱');
    expect(body.messages[1].role).toBe('user');
    const parts = body.messages[1].content as Array<{ type: string; text?: string; image_url?: { url: string } }>;
    expect(parts.filter((part) => part.type === 'image_url')).toHaveLength(2);
    expect(parts.filter((part) => part.type === 'image_url')[0].image_url?.url).toBe(TEST_DATA_URL);
    expect(parts[0].text).toContain('2 张照片');
    expect(parts[0].text).toContain('正面照');
    expect(parts[0].text).toContain('侧面照');
    expect(parts[0].text).toContain('未填写（不要猜测）');
    expect(parts[0].text).toContain('photoAnalyses');
    expect(parts[0].text).toContain('photoIndex 从 0 开始');

    // Photo bytes and the API key must never leak into the report payload.
    const serialized = JSON.stringify(report);
    expect(serialized).not.toContain('data:image');
    expect(serialized).not.toContain('secret-test-key-do-not-leak');
    expect(serialized).not.toContain('https://vision.example');
  });

  it('sends all optional profile context when supplied and allows providers without JSON mode', async () => {
    const request = makeRequest(1);
    request.profile = { gender: 'male', ageBand: '25-30', heightCm: 178, focus: ['skin'] };
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => modelReply(okAiPayload()));
    const result = await runAnalysis(request, {
      env: { ...AI_ENV, AI_JSON_MODE: 'false', AI_TEMPERATURE: '0.4', AI_MAX_OUTPUT_TOKENS: '4321' },
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(200);
    const init = fetchImpl.mock.calls[0][1];
    const body = JSON.parse(String(init?.body)) as {
      response_format?: unknown;
      temperature: number;
      max_tokens: number;
      messages: Array<{ content: unknown }>;
    };
    expect(body.response_format).toBeUndefined();
    expect(body.temperature).toBe(0.4);
    expect(body.max_tokens).toBe(4321);
    const textParts = body.messages[1].content as Array<{ type: string; text?: string }>;
    expect(textParts[0].text).toContain('性别：男性');
    expect(textParts[0].text).toContain('年龄段：25–30 岁');
    expect(textParts[0].text).toContain('178 cm');
    expect(textParts[0].text).toContain('皮肤状态');
  });

  it('returns a real refusal (no scores, no retry) for clearly ineligible photos', async () => {
    const fetchImpl = vi.fn(async () =>
      modelReply({ status: 'refused', code: 'MINOR', message: '照片中的人物看起来未满18周岁，无法提供评分。' }),
    );
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(422);
    expect(result.body.ok).toBe(false);
    if (result.body.ok) throw new Error('expected refusal');
    expect(result.body.error.code).toBe('AI_REFUSED_MINOR');
    expect(result.body.error.message).toContain('18 周岁');
    expect(result.body.error.retryable).toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('supports Zhipu-style raw base64 images and explicit thinking mode', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => modelReply(okAiPayload()));
    const result = await runAnalysis(makeRequest(), {
      env: { ...AI_ENV, AI_IMAGE_URL_MODE: 'raw_base64', AI_THINKING: 'disabled' },
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(200);
    const body = JSON.parse(String(fetchImpl.mock.calls[0][1]?.body)) as {
      thinking?: { type: string };
      messages: Array<{ content: unknown }>;
    };
    expect(body.thinking).toEqual({ type: 'disabled' });
    const parts = body.messages[1].content as Array<{
      type: string;
      image_url?: { url?: string; detail?: string };
    }>;
    const imagePart = parts.find((part) => part.type === 'image_url');
    expect(imagePart?.image_url?.url).toBe(TEST_DATA_URL.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, ''));
    expect(imagePart?.image_url?.detail).toBeUndefined();
  });

  it('retries once when the first model output is structurally invalid, then succeeds', async () => {
    const invalid = { status: 'ok', analysis: { overallSummary: '太短' } };
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(modelReply(invalid))
      .mockResolvedValueOnce(modelReply(okAiPayload()));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(200);
    expect(result.body.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    const retryBody = JSON.parse(String(fetchImpl.mock.calls[1][1]?.body)) as {
      messages: Array<{ role: string; content: unknown }>;
    };
    expect(retryBody.messages).toHaveLength(4);
    expect(retryBody.messages[2].role).toBe('assistant');
    expect(String(retryBody.messages[3].content)).toContain('未通过结构校验');
    expect(String(retryBody.messages[3].content)).toContain('合法 JSON');
  });

  it('fills missing per-photo analyses with explicit placeholders instead of retrying', async () => {
    const fetchImpl = vi.fn(async () => modelReply(okAiPayload(1)));
    const result = await runAnalysis(makeRequest(2), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(200);
    expect(result.body.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    if (!result.body.ok) throw new Error('expected success');
    expect(result.body.report.photoAnalyses).toHaveLength(2);
    expect(result.body.report.photoAnalyses[1].summary).toContain('没有返回');
    expect(result.body.report.photoAnalyses[1].features.every((item) => item.visibility === 'limited')).toBe(true);
  });

  it('fills omitted V2 sections with placeholders without falling back to demo data', async () => {
    const stripped = { ...makeRawAnalysis() } as Partial<ReturnType<typeof makeRawAnalysis>>;
    delete stripped.photoAnalyses;
    delete stripped.vibeMatches;
    delete stripped.humor;
    const fetchImpl = vi.fn(async () => modelReply({ status: 'ok', analysis: stripped }));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    if (!result.body.ok) throw new Error('expected success');
    expect(result.body.report.photoAnalyses).toHaveLength(1);
    expect(result.body.report.photoAnalyses[0].features).toHaveLength(6);
    expect(result.body.report.vibeMatches).toHaveLength(3);
    expect(result.body.report.humor.lines.length).toBeGreaterThanOrEqual(2);
    expect(result.body.report.mode).toBe('ai');
  });

  it('returns an explicit retryable error after repeated invalid outputs instead of falling back to demo data', async () => {
    const badText = jsonResponse({ choices: [{ message: { content: 'not json at all' } }] });
    const fetchImpl = vi.fn(async () => badText.clone());
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(502);
    expect(result.body.ok).toBe(false);
    if (result.body.ok) throw new Error('expected failure');
    expect(result.body.error.code).toBe('AI_OUTPUT_INVALID');
    expect(result.body.error.retryable).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('accepts a fenced JSON response as a tolerated formatting variation', async () => {
    const fenced = '```json\n' + JSON.stringify(okAiPayload()) + '\n```';
    const fetchImpl = vi.fn(async () => jsonResponse({ choices: [{ message: { content: fenced } }] }));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('salvages a wrapped response with fewer advice categories and one humor line using explicit placeholders', async () => {
    const raw = makeRawAnalysis();
    raw.advice = raw.advice.slice(0, 5);
    raw.humor.lines = raw.humor.lines.slice(0, 1);
    const fetchImpl = vi.fn(async () => modelReply([{ status: 'ok', analysis: raw }]));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(200);
    if (!result.body.ok) throw new Error('expected success');
    expect(result.body.report.advice).toHaveLength(7);
    expect(result.body.report.advice.filter((item) => item.title === '暂无额外建议')).toHaveLength(2);
    expect(result.body.report.humor.lines.length).toBeGreaterThanOrEqual(2);
    expect(result.body.report.limitations.join('')).toContain('占位提示');
  });

  it('normalizes dimension order and scores from the model copy', async () => {
    const raw = makeRawAnalysis();
    raw.dimensions = [...raw.dimensions].reverse();
    raw.dimensions[0].score = 4.3; // aura, still within its 5-point maximum
    const fetchImpl = vi.fn(async () => modelReply({ status: 'ok', analysis: raw }));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(200);
    if (!result.body.ok) throw new Error('expected success');
    expect(result.body.report.dimensions.map((item) => item.key)).toEqual([
      'bone',
      'harmony',
      'eyes',
      'nose',
      'lipsJaw',
      'skin',
      'proportion',
      'aura',
    ]);
    expect(result.body.report.dimensions[7].score).toBe(4.3);
    // The overall score is always the rounded sum of the normalized server-side dimensions.
    const sum = result.body.report.dimensions.reduce((total, item) => total + item.score, 0);
    expect(result.body.report.overall.score).toBeCloseTo(Math.round(sum * 10) / 10, 5);
  });
});

describe('analyze runner — provider errors', () => {
  it('maps 401/403 to a clear auth error without leaking the key', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ error: { message: 'secret-test-key-do-not-leak' } }, 401));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(502);
    expect(result.body.ok).toBe(false);
    if (result.body.ok) throw new Error('expected failure');
    expect(result.body.error.code).toBe('AI_AUTH_FAILED');
    expect(result.body.error.retryable).toBe(false);
    expect(JSON.stringify(result.body)).not.toContain('secret-test-key-do-not-leak');
  });

  it('maps 429 to a retryable 503 busy error', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ error: { message: 'rate limited' } }, 429));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(503);
    expect(!result.body.ok && result.body.error.code).toBe('AI_RATE_LIMITED');
    expect(!result.body.ok && result.body.error.retryable).toBe(true);
  });

  it('maps 5xx to a retryable upstream error', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ error: { message: 'boom' } }, 500));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(502);
    expect(!result.body.ok && result.body.error.code).toBe('AI_UPSTREAM_ERROR');
    expect(!result.body.ok && result.body.error.retryable).toBe(true);
  });

  it('maps network failures and timeouts without attempting a demo fallback', async () => {
    const network = vi.fn(async () => {
      throw new TypeError('fetch failed');
    });
    let result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: network as unknown as typeof fetch,
    });
    expect(result.status).toBe(502);
    expect(!result.body.ok && result.body.error.code).toBe('AI_UNREACHABLE');
    expect(!result.body.ok && result.body.error.retryable).toBe(true);

    const timeout = vi.fn(async () => {
      throw new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    });
    result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: timeout as unknown as typeof fetch,
    });
    expect(result.status).toBe(504);
    expect(!result.body.ok && result.body.error.code).toBe('AI_TIMEOUT');
    expect(!result.body.ok && result.body.error.retryable).toBe(true);
  });

  it('reports an empty model response explicitly without a demo fallback', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ choices: [{ message: { content: '' } }] }));
    const result = await runAnalysis(makeRequest(), {
      env: AI_ENV,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.status).toBe(502);
    expect(!result.body.ok && result.body.error.code).toBe('AI_EMPTY_RESPONSE');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});

describe('health mode reporting', () => {
  it('reports demo when no key is present and never includes an empty model', () => {
    expect(getServiceHealth({})).toEqual({ ok: true, mode: 'demo', model: null, reason: 'missing_api_key' });
    expect(getServiceHealth({ AI_API_KEY: '   ' }).mode).toBe('demo');
  });

  it('reports ai with only the model name (never the key or base URL)', () => {
    const health = getServiceHealth(AI_ENV);
    expect(health).toEqual({ ok: true, mode: 'ai', model: 'vision-test-model' });
    expect(JSON.stringify(health)).not.toContain('secret-test-key-do-not-leak');
    expect(JSON.stringify(health)).not.toContain('vision.example');
  });

  it('uses the documented default model when AI_MODEL is omitted', () => {
    const health = getServiceHealth({ AI_API_KEY: 'test-key' });
    expect(health.mode).toBe('ai');
    expect(health.model).toBe('gpt-4.1-mini');
  });
});
