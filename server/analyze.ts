import { aiRawResponseSchema, describePhotoAnalysisCoverage } from '../src/shared/ai-schema';
import { createDemoReport } from '../src/shared/demo-report';
import { DEFAULT_REFUSAL_MESSAGE, REFUSAL_MESSAGES } from '../src/shared/report-copy';
import type { AnalyzeApiResponse, AnalysisReport } from '../src/shared/types';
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

/** 容忍模型把 V2 三项误放到 analysis 外层：在本地结构校验前移回 analysis。 */
function normalizeCandidateShape(candidate: unknown): unknown {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return candidate;
  const record = candidate as Record<string, unknown>;
  if (record.status !== 'ok' || !record.analysis || typeof record.analysis !== 'object' || Array.isArray(record.analysis)) {
    return candidate;
  }
  const analysis = { ...(record.analysis as Record<string, unknown>) };
  let moved = false;
  for (const key of ['photoAnalyses', 'vibeMatches', 'humor'] as const) {
    if (!(key in analysis) && key in record) {
      analysis[key] = record[key];
      moved = true;
    }
  }
  return moved ? { ...record, analysis } : candidate;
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

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const attemptStartedAt = Date.now();
    const mayRetry = () =>
      attempt === 0 && Date.now() - analysisStartedAt + lastAttemptDuration < 260_000;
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
          attempt === 0 &&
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
        `AI 返回的报告格式不合法，已重试一次仍未成功。请稍后再试。[diagnostic len=${modelText.length}] ${modelText
          .replace(/\s+/g, ' ')
          .slice(0, 180)} … ${modelText.replace(/\s+/g, ' ').slice(-180)}`,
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
        `AI 返回的报告结构不完整，已重试一次仍未成功。请稍后再试或更换多模态模型。${issueSummary}`,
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
        'AI 没有为每张照片都返回完整区域评分，已重试一次仍未成功。请稍后再试。',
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
