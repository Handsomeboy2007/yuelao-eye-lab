import { aiRawResponseSchema, describePhotoAnalysisCoverage } from '../src/shared/ai-schema';
import { createDemoReport } from '../src/shared/demo-report';
import { DEFAULT_REFUSAL_MESSAGE, REFUSAL_MESSAGES } from '../src/shared/report-copy';
import { ADVICE_CATEGORIES, type AnalyzeApiResponse, type AnalysisReport } from '../src/shared/types';
import { callVisionModel, parseLooseJson, resolveAiConfig } from './ai-provider';
import { AnalysisError } from './errors';
import { buildMessages, type ChatMessage } from './prompt';
import { buildReportFromAi } from './report-builder';
import { analyzeRequestSchema, describeValidationIssues } from './request-schema';

export interface RunAnalysisOptions {
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  now?: () => Date;
  idFactory?: () => string;
}

export interface RunAnalysisResult {
  status: number;
  body: AnalyzeApiResponse;
}

export function errorResult(
  status: number,
  code: string,
  message: string,
  retryable: boolean,
): RunAnalysisResult {
  return {
    status,
    body: {
      ok: false,
      error: { code, message, retryable },
    },
  };
}

const CORRECTION_SUFFIX =
  '请保持同样的分析，只返回一个修正后的合法 JSON 对象。不要 Markdown、不要代码块、不要额外解释。';

function correctionFor(reason: string): string {
  return `上一次输出未通过结构校验：${reason.slice(0, 500)}。${CORRECTION_SUFFIX}`;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function placeholderAdvice(category: string): Record<string, unknown> {
  return {
    category,
    title: '暂无额外建议',
    why: '本次模型没有返回这个分类的建议，可以先从其它已返回的分类开始。',
    how: ['先执行其它分类里最适合你的一条建议。', '稍后重新分析时再补充关注这个分类。'],
    effect: '不提供额外效果承诺。',
    cost: '低',
    priority: '低',
  };
}

/**
 * 对多模态模型的常见小偏差做本地规范化，再交给 Zod 严格校验：
 * - 把误放在 analysis 外层的 V2 字段移回 analysis；
 * - 把根节点误包成数组时取出有效响应对象；
 * - advice 少于七类时，缺失的分类明确标成“暂无额外建议”占位，不冒充模型输出；
 * - humor.lines 不足两句时补一条不评价五官的通用提醒。
 * 核心分析、评分、结构和安全边界仍由 schema 严格校验。
 */
function normalizeCandidateShape(candidate: unknown): unknown {
  const source = Array.isArray(candidate)
    ? candidate.find((item) => {
        const record = asRecord(item);
        return record !== null && ('status' in record || 'analysis' in record);
      })
    : candidate;
  const record = asRecord(source);
  if (!record) return candidate;
  if (record.status !== 'ok' && record.status !== 'refused' && record.analysis) record.status = 'ok';
  if (record.status !== 'ok') return record;
  const analysis = asRecord(record.analysis);
  if (!analysis) return record;

  let normalizedAnalysis: Record<string, unknown> = { ...analysis };
  for (const key of ['photoAnalyses', 'vibeMatches', 'humor'] as const) {
    if (!(key in normalizedAnalysis) && key in record) {
      normalizedAnalysis[key] = record[key];
    }
  }

  if (Array.isArray(normalizedAnalysis.advice)) {
    const byCategory = new Map<string, Record<string, unknown>>();
    for (const item of normalizedAnalysis.advice) {
      const entry = asRecord(item);
      const category = entry && typeof entry.category === 'string' ? entry.category : '';
      if (entry && (ADVICE_CATEGORIES as readonly string[]).includes(category) && !byCategory.has(category)) {
        byCategory.set(category, entry);
      }
    }
    let usedPlaceholder = false;
    const filled = ADVICE_CATEGORIES.map((category) => {
      const found = byCategory.get(category);
      if (found) return found;
      usedPlaceholder = true;
      return placeholderAdvice(category);
    });
    normalizedAnalysis.advice = filled;
    if (usedPlaceholder && Array.isArray(normalizedAnalysis.limitations) && normalizedAnalysis.limitations.length < 4) {
      normalizedAnalysis.limitations = [
        ...normalizedAnalysis.limitations,
        '本次模型没有返回部分建议分类，相关卡片为占位提示，不是额外分析。',
      ];
    }
  }

  const humor = asRecord(normalizedAnalysis.humor);
  if (humor && Array.isArray(humor.lines)) {
    const validLines = humor.lines.filter(
      (line): line is string => typeof line === 'string' && line.trim().length >= 5,
    );
    if (validLines.length < 2) {
      normalizedAnalysis.humor = {
        ...humor,
        headline:
          typeof humor.headline === 'string' && humor.headline.trim().length >= 4
            ? humor.headline
            : '镜头只是一次呈现，不必太用力',
        lines: [
          ...validLines,
          '小提醒：轻吐槽只针对照片和造型，不评价你这个人。',
          '换个光线、角度和状态，常常就能看到不一样的呈现。',
        ].slice(0, 4),
      };
    }
  }

  return { ...record, analysis: normalizedAnalysis };
}

/**
 * 无状态分析入口：
 * - 未配置 AI_API_KEY：返回明确标记为 demo 的虚构示例；
 * - 已配置：服务端直接调用多模态模型，校验 JSON，计算总分与定位；
 * - 照片与密钥均不在本函数之外持久化。
 */
export async function runAnalysis(
  rawBody: unknown,
  options: RunAnalysisOptions = {},
): Promise<RunAnalysisResult> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? (() => new Date());

  const parsedRequest = analyzeRequestSchema.safeParse(rawBody);
  if (!parsedRequest.success) {
    return errorResult(400, 'INVALID_INPUT', describeValidationIssues(parsedRequest.error.issues), false);
  }
  const request = parsedRequest.data;
  const config = resolveAiConfig(env);

  if (!config) {
    const report = createDemoReport({
      photosAnalyzed: request.images.length,
      createdAt: now().toISOString(),
    });
    return { status: 200, body: { ok: true, report } };
  }

  let messages: ChatMessage[] = buildMessages(request);
  let lastReason = '';
  const analysisStartedAt = Date.now();
  let lastAttemptDuration = 0;
  let activeConfig = config;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const attemptStartedAt = Date.now();
    const mayRetry = () =>
      attempt < 2 && Date.now() - analysisStartedAt + lastAttemptDuration < 260_000;
    let modelText: string;
    try {
      modelText = await callVisionModel(messages, activeConfig, fetchImpl);
      lastAttemptDuration = Date.now() - attemptStartedAt;
      console.log(
        `[analyze] attempt ${attempt + 1} model responded in ${lastAttemptDuration}ms, chars=${modelText.length}`,
      );
    } catch (error) {
      console.log(
        `[analyze] attempt ${attempt + 1} failed in ${Date.now() - attemptStartedAt}ms: ${
          error instanceof AnalysisError ? error.code : error instanceof Error ? error.name : 'unknown'
        }`,
      );
      if (error instanceof AnalysisError) {
        if (
          error.code === 'AI_RATE_LIMITED' &&
          attempt < 2 &&
          activeConfig.model === 'glm-4.6v-flash'
        ) {
          activeConfig = {
            ...activeConfig,
            model: 'glm-4.1v-thinking-flash',
            thinkingMode: 'default',
            maxTokens: Math.min(activeConfig.maxTokens, 16_000),
          };
          console.log('[analyze] primary model rate-limited; falling back to glm-4.1v-thinking-flash');
          continue;
        }
        return errorResult(error.status, error.code, error.message, error.retryable);
      }
      return errorResult(502, 'AI_UNKNOWN_ERROR', 'AI 服务调用失败，请稍后重试。', true);
    }

    let candidate: unknown;
    try {
      candidate = normalizeCandidateShape(parseLooseJson(modelText));
    } catch {
      lastReason = '响应不是合法 JSON';
      console.log(`[analyze] attempt ${attempt + 1} invalid JSON; mayRetry=${mayRetry()}`);
      if (mayRetry()) {
        messages = [
          ...messages,
          { role: 'assistant', content: modelText.slice(0, 14_000) },
          { role: 'user', content: correctionFor(lastReason) },
        ];
        continue;
      }
      return errorResult(
        502,
        'AI_OUTPUT_INVALID',
        'AI 返回的报告格式不合法，已重试仍未成功。请稍后再试或更换多模态模型。',
        true,
      );
    }

    const validated = aiRawResponseSchema.safeParse(candidate);
    if (!validated.success) {
      const issueSummary = validated.error.issues
        .slice(0, 12)
        .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
        .join('；');
      lastReason = issueSummary;
      console.log(
        `[analyze] attempt ${attempt + 1} schema invalid: ${issueSummary}; mayRetry=${mayRetry()}`,
      );
      if (mayRetry()) {
        messages = [
          ...messages,
          { role: 'assistant', content: modelText.slice(0, 14_000) },
          { role: 'user', content: correctionFor(lastReason) },
        ];
        continue;
      }
      return errorResult(
        502,
        'AI_OUTPUT_INVALID',
        'AI 返回的报告结构不完整，已重试仍未成功。请稍后再试或更换多模态模型。',
        true,
      );
    }

    const output = validated.data;
    if (output.status === 'refused') {
      return errorResult(
        422,
        `AI_REFUSED_${output.code}`,
        REFUSAL_MESSAGES[output.code] ?? output.message ?? DEFAULT_REFUSAL_MESSAGE,
        false,
      );
    }

    const coverageIssue = describePhotoAnalysisCoverage(output.analysis, request.images.length);
    if (coverageIssue) {
      lastReason = coverageIssue;
      console.log(`[analyze] attempt ${attempt + 1} coverage invalid: ${coverageIssue}; mayRetry=${mayRetry()}`);
      if (mayRetry()) {
        messages = [
          ...messages,
          { role: 'assistant', content: modelText.slice(0, 14_000) },
          { role: 'user', content: correctionFor(lastReason) },
        ];
        continue;
      }
      return errorResult(
        502,
        'AI_OUTPUT_INVALID',
        'AI 没有为每张照片都返回完整区域评分，已重试仍未成功。请稍后再试。',
        true,
      );
    }

    let report: AnalysisReport;
    try {
      report = buildReportFromAi(output.analysis, {
        model: activeConfig.model,
        request,
        now: now(),
        id: options.idFactory ? options.idFactory() : undefined,
      });
    } catch {
      return errorResult(500, 'REPORT_BUILD_FAILED', '分析结果整理失败，请稍后重试。', true);
    }

    return { status: 200, body: { ok: true, report } };
  }

  return errorResult(502, 'AI_OUTPUT_INVALID', 'AI 返回的报告格式不合法，请稍后重试。', true);
}
