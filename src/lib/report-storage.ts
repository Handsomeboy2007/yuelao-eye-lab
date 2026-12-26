import { createDemoReport } from '@/shared/demo-report';
import type { AnalysisReport } from '@/shared/types';
import { clearPendingJob } from './job-store';

const REPORT_KEY = 'yuelao-eye.report.v1';

function looksLikeReport(value: unknown): value is AnalysisReport {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<AnalysisReport>;
  return (
    record.schemaVersion === 1 &&
    typeof record.id === 'string' &&
    typeof record.mode === 'string' &&
    typeof record.overall?.score === 'number' &&
    Array.isArray(record.dimensions) &&
    record.dimensions.length === 8 &&
    Array.isArray(record.advice) &&
    record.advice.length === 7 &&
    !!record.positioning
  );
}

/**
 * 读取报告。真实报告只存在当前标签页的 sessionStorage 中；demo 由内置示例即时生成。
 * 不保存、也不读取任何照片数据。
 */
export function loadReportById(id: string): AnalysisReport | null {
  if (id === 'demo') return createDemoReport({ photosAnalyzed: 1 });
  try {
    const raw = window.sessionStorage.getItem(REPORT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (looksLikeReport(parsed) && parsed.id === id && parsed.mode === 'ai') return parsed;
  } catch {
    // 存储被禁用或内容损坏时当作报告不存在处理。
  }
  return null;
}

export function saveReport(report: AnalysisReport): void {
  if (report.mode !== 'ai') return;
  try {
    window.sessionStorage.setItem(REPORT_KEY, JSON.stringify(report));
  } catch {
    // 无痕模式或空间不足时忽略；用户仍可在当前内存路由中查看。
  }
}

export function clearStoredReport(): void {
  try {
    window.sessionStorage.removeItem(REPORT_KEY);
  } catch {
    // 忽略存储不可用。
  }
}

/** 清除本次会话的报告与待分析照片（释放内存中的 object URL）。 */
export function clearAllClientData(): void {
  clearStoredReport();
  clearPendingJob(true);
}
