import { randomUUID } from 'node:crypto';
import type { AiAnalysisRaw } from '../src/shared/ai-schema';
import { ADVICE_CATEGORY_LABELS, DIMENSION_BY_KEY, DIMENSION_SPECS } from '../src/shared/dimensions';
import { buildPositioning, clampScore, getTier, getTierInfo } from '../src/shared/ranking';
import { FIXED_LIMITATIONS, REPORT_DISCLAIMER, REPORT_PRIVACY_NOTE } from '../src/shared/report-copy';
import { ADVICE_CATEGORIES, type AdviceItem, type AnalysisReport, type ScoreDimension } from '../src/shared/types';
import type { AnalyzeRequestInput } from './request-schema';

export interface BuildReportOptions {
  model: string;
  request: AnalyzeRequestInput;
  now?: Date;
  id?: string;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function buildReportFromAi(raw: AiAnalysisRaw, options: BuildReportOptions): AnalysisReport {
  const now = options.now ?? new Date();
  const rawByKey = new Map(raw.dimensions.map((item) => [item.key, item]));

  const dimensions: ScoreDimension[] = DIMENSION_SPECS.map((spec) => {
    const item = rawByKey.get(spec.key);
    if (!item) {
      // Schema 已保证八个维度齐全；这里仅做防御性兜底，避免静默产生错误总分。
      throw new Error(`Missing validated dimension: ${spec.key}`);
    }
    return {
      key: spec.key,
      name: spec.name,
      short: spec.short,
      max: spec.max,
      score: round1(Math.min(spec.max, Math.max(0, item.score))),
      reason: item.reason,
      strengths: item.strengths,
      weaknesses: item.weaknesses,
      improvement: item.improvement,
    };
  });

  const overallScore = round1(
    clampScore(dimensions.reduce((sum, dimension) => sum + dimension.score, 0)),
  );
  const tier = getTier(overallScore);

  const rawAdviceByCategory = new Map(raw.advice.map((item) => [item.category, item]));
  const advice: AdviceItem[] = ADVICE_CATEGORIES.map((category, index) => {
    const item = rawAdviceByCategory.get(category);
    if (!item) throw new Error(`Missing validated advice category: ${category}`);
    return {
      id: `advice-${index + 1}`,
      category,
      categoryLabel: ADVICE_CATEGORY_LABELS[category],
      title: item.title,
      why: item.why,
      how: item.how,
      effect: item.effect,
      cost: item.cost,
      priority: item.priority,
    };
  });

  const limitations = Array.from(
    new Set([...raw.limitations.map((item) => item.trim()), ...FIXED_LIMITATIONS]),
  ).slice(0, 6);

  return {
    schemaVersion: 1,
    id: options.id ?? randomUUID(),
    createdAt: now.toISOString(),
    mode: 'ai',
    model: options.model,
    photosAnalyzed: options.request.images.length,
    overall: {
      score: overallScore,
      tier: getTierInfo(tier),
      summary: raw.overallSummary,
    },
    narrative: {
      nativeEvaluation: raw.nativeEvaluation,
      currentPresentation: raw.currentPresentation,
      potential: raw.potential,
      credibility: raw.credibility,
    },
    dimensions,
    strengths: raw.strengths,
    weaknesses: raw.weaknesses,
    positioning: buildPositioning(overallScore, raw.socialAdvantages),
    style: raw.style,
    priorities: raw.priorities,
    advice,
    summary: raw.summary,
    limitations,
    meta: {
      disclaimer: REPORT_DISCLAIMER,
      privacyNote: REPORT_PRIVACY_NOTE,
    },
  };
}

/** 供提示词调试与测试使用：按维度 key 查找满分。 */
export function getMaxForDimension(key: ScoreDimension['key']): number {
  return DIMENSION_BY_KEY[key].max;
}
