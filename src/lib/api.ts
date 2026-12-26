import { ANALYSIS_TIMEOUT_MS } from '@/shared/limits';
import type { AnalyzeRequest, AnalysisReport, ServiceHealth } from '@/shared/types';

export interface ServiceStatus extends ServiceHealth {
  /** remote = 已连通本站 /api；local = 接口不可达，使用内置示例。 */
  source: 'remote' | 'local';
  displayReason?: string;
}

export class AnalysisError extends Error {
  readonly code: string;
  readonly retryable: boolean;
  readonly status?: number;

  constructor(code: string, message: string, retryable = false, status?: number) {
    super(message);
    this.name = 'AnalysisError';
    this.code = code;
    this.retryable = retryable;
    this.status = status;
  }
}

function normalizeApiBase(raw: string | undefined): string {
  return (raw ?? '').trim().replace(/\/+$/, '').replace(/\/api$/i, '');
}

export function apiUrl(path: string): string {
  const base = normalizeApiBase(import.meta.env.VITE_API_BASE_URL);
  const normalizedPath = path.replace(/^\/+/, '');
  if (base) {
    if (/^https?:\/\//i.test(base)) return `${base}/api/${normalizedPath}`;
    return `${base}/api/${normalizedPath}`;
  }
  return new URL(`api/${normalizedPath}`, document.baseURI).toString();
}

export async function detectService(): Promise<ServiceStatus> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(apiUrl('health'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (response.ok && contentType.toLowerCase().includes('application/json')) {
      const data = (await response.json()) as Partial<ServiceHealth> & { ok?: boolean };
      if (data && data.ok === true && (data.mode === 'ai' || data.mode === 'demo')) {
        return {
          ok: true,
          mode: data.mode,
          model: typeof data.model === 'string' ? data.model : null,
          reason: typeof data.reason === 'string' ? data.reason : undefined,
          source: 'remote',
        };
      }
    }
  } catch {
    // 纯静态托管（GitHub Pages）没有 /api，静默回退到本地演示，但界面会明确提示。
  } finally {
    window.clearTimeout(timeout);
  }

  return {
    ok: true,
    mode: 'demo',
    model: null,
    source: 'local',
    reason: 'api_unreachable',
    displayReason: '未检测到可用的分析服务，将展示本地虚构示例',
  };
}

function extractErrorPayload(payload: unknown): { code: string; message: string; retryable: boolean } | null {
  if (!payload || typeof payload !== 'object' || !('error' in payload)) return null;
  const error = (payload as { error?: unknown }).error;
  if (!error || typeof error !== 'object') return null;
  const record = error as Record<string, unknown>;
  if (typeof record.code !== 'string' || typeof record.message !== 'string') return null;
  return {
    code: record.code,
    message: record.message,
    retryable: record.retryable === true,
  };
}

export async function requestAnalysis(
  request: AnalyzeRequest,
  externalSignal?: AbortSignal,
): Promise<AnalysisReport> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, ANALYSIS_TIMEOUT_MS);
  const forwardAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', forwardAbort, { once: true });
  }

  const throwIfAborted = () => {
    if (!controller.signal.aborted) return;
    if (externalSignal?.aborted) throw new AnalysisError('CANCELLED', '已取消本次分析。', false);
    if (timedOut) throw new AnalysisError('CLIENT_TIMEOUT', '等待分析结果超时，请稍后重试或更换响应更快的模型。', true);
    throw new AnalysisError('CANCELLED', '已取消本次分析。', false);
  };

  const delay = (ms: number) =>
    new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        controller.signal.removeEventListener('abort', finish);
        resolve();
      };
      const timer = window.setTimeout(finish, ms);
      controller.signal.addEventListener('abort', finish, { once: true });
    });

  // Netlify 的同步函数约 30 秒即被网关中断；生产入口因此采用“创建任务 + 轮询”。
  // 本机 Vite API 和 Vercel 直连仍返回同步 200 报告，这段逻辑会直接走原来的分支。
  const waitForAnalysisJob = async (jobId: string): Promise<AnalysisReport> => {
    let transientFailures = 0;
    for (;;) {
      throwIfAborted();
      let response: Response;
      try {
        response = await fetch(apiUrl(`analyze-status?id=${encodeURIComponent(jobId)}`), {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: controller.signal,
        });
      } catch {
        throwIfAborted();
        transientFailures += 1;
        if (transientFailures <= 2) {
          await delay(1500);
          continue;
        }
        throw new AnalysisError('NETWORK_ERROR', '无法连接分析服务，请检查网络后重试。', true);
      }

      let payload: unknown;
      try {
        payload = (await response.json()) as unknown;
      } catch {
        throwIfAborted();
        transientFailures += 1;
        if (transientFailures <= 2) {
          await delay(1500);
          continue;
        }
        throw new AnalysisError('INVALID_RESPONSE', '分析服务返回了无法解析的内容，请稍后重试。', true, response.status);
      }

      if (payload && typeof payload === 'object') {
        const record = payload as Record<string, unknown>;
        if (record.ok === true && record.status === 'pending') {
          transientFailures = 0;
          await delay(1500);
          continue;
        }
        if (record.ok === true && record.status === 'done') {
          const report = record.report as AnalysisReport | undefined;
          if (report && typeof report === 'object' && Array.isArray(report.dimensions) && report.overall) {
            return report;
          }
          throw new AnalysisError('INVALID_REPORT', '分析服务返回的报告不完整，请稍后重试。', true, response.status);
        }
      }

      const errorPayload = extractErrorPayload(payload);
      if (errorPayload) {
        throw new AnalysisError(errorPayload.code, errorPayload.message, errorPayload.retryable, response.status);
      }
      throw new AnalysisError(
        'REQUEST_FAILED',
        '分析任务没有成功完成，请稍后重试。',
        response.status >= 500 || response.status === 429,
        response.status,
      );
    }
  };

  try {
    let response: Response;
    try {
      response = await fetch(apiUrl('analyze'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(request),
        cache: 'no-store',
        signal: controller.signal,
      });
    } catch {
      if (externalSignal?.aborted) {
        throw new AnalysisError('CANCELLED', '已取消本次分析。', false);
      }
      if (timedOut) {
        throw new AnalysisError('CLIENT_TIMEOUT', '等待分析结果超时，请稍后重试或更换响应更快的模型。', true);
      }
      throw new AnalysisError('NETWORK_ERROR', '无法连接分析服务，请检查网络后重试。', true);
    }

    let payload: unknown;
    try {
      payload = (await response.json()) as unknown;
    } catch {
      throw new AnalysisError('INVALID_RESPONSE', '分析服务返回了无法解析的内容，请稍后重试。', true, response.status);
    }

    if (response.status === 202 && payload && typeof payload === 'object') {
      const record = payload as Record<string, unknown>;
      if (record.ok === true && typeof record.jobId === 'string') {
        return await waitForAnalysisJob(record.jobId);
      }
    }

    if (!response.ok || !payload || typeof payload !== 'object' || !('ok' in payload) || payload.ok !== true) {
      const errorPayload = extractErrorPayload(payload);
      if (errorPayload) {
        throw new AnalysisError(errorPayload.code, errorPayload.message, errorPayload.retryable, response.status);
      }
      throw new AnalysisError(
        'REQUEST_FAILED',
        '分析请求没有成功完成，请稍后重试。',
        response.status >= 500 || response.status === 429,
        response.status,
      );
    }

    const report = (payload as { report?: AnalysisReport }).report;
    if (!report || typeof report !== 'object' || !Array.isArray(report.dimensions) || !report.overall) {
      throw new AnalysisError('INVALID_REPORT', '分析服务返回的报告不完整，请稍后重试。', true, response.status);
    }
    return report;
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', forwardAbort);
  }
}
