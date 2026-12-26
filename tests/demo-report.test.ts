import { describe, expect, it } from 'vitest';
import { createDemoReport } from '../src/shared/demo-report';
import { ADVICE_CATEGORY_LABELS, DIMENSION_SPECS } from '../src/shared/dimensions';
import { FACE_FEATURE_KEYS, VIBE_KINDS } from '../src/shared/face-features';
import { ADVICE_CATEGORIES, DIMENSION_KEYS } from '../src/shared/types';

describe('demo report (fictional, fixed sample)', () => {
  const report = createDemoReport({ createdAt: '2026-01-02T03:04:05.000Z' });

  it('is explicitly flagged as demo and never claims a real model', () => {
    expect(report.mode).toBe('demo');
    expect(report.id).toBe('demo');
    expect(report.model).toBeNull();
    expect(report.createdAt).toBe('2026-01-02T03:04:05.000Z');
    expect(report.schemaVersion).toBe(2);
  });

  it('contains exactly eight dimensions in the documented order with the right maxima', () => {
    expect(report.dimensions.map((dimension) => dimension.key)).toEqual([...DIMENSION_KEYS]);
    report.dimensions.forEach((dimension, index) => {
      const spec = DIMENSION_SPECS[index];
      expect(dimension.name).toBe(spec.name);
      expect(dimension.short).toBe(spec.short);
      expect(dimension.max).toBe(spec.max);
      expect(dimension.score).toBeGreaterThanOrEqual(0);
      expect(dimension.score).toBeLessThanOrEqual(spec.max);
      expect(dimension.reason.length).toBeGreaterThan(20);
      expect(dimension.strengths.length).toBeGreaterThanOrEqual(1);
      expect(dimension.weaknesses.length).toBeGreaterThanOrEqual(1);
      expect(dimension.improvement.length).toBeGreaterThan(15);
    });
  });

  it('sums the eight scores into the overall score and maps the tier consistently', () => {
    const sum = report.dimensions.reduce((total, dimension) => total + dimension.score, 0);
    expect(sum).toBe(68.5);
    expect(report.overall.score).toBe(68.5);
    expect(report.overall.tier.grade).toBe('B+');
    expect(report.overall.tier.label).toContain('舒朗');
    expect(report.overall.summary.length).toBeGreaterThan(30);
  });

  it('covers all seven advice categories exactly once with every required field', () => {
    expect(report.advice).toHaveLength(7);
    expect(report.advice.map((item) => item.category)).toEqual([...ADVICE_CATEGORIES]);
    for (const item of report.advice) {
      expect(item.categoryLabel).toBe(ADVICE_CATEGORY_LABELS[item.category]);
      expect(item.title.length).toBeGreaterThan(5);
      expect(item.why.length).toBeGreaterThan(15);
      expect(item.how.length).toBeGreaterThanOrEqual(2);
      expect(item.effect.length).toBeGreaterThan(10);
      expect(['低', '中', '高']).toContain(item.cost);
      expect(['高', '中', '低']).toContain(item.priority);
      expect(item.id).toMatch(/^advice-[1-7]$/);
    }
  });

  it('includes every narrative and boundary section required by the product brief', () => {
    expect(report.narrative.nativeEvaluation.length).toBeGreaterThan(30);
    expect(report.narrative.currentPresentation.length).toBeGreaterThan(30);
    expect(report.narrative.potential.description.length).toBeGreaterThan(30);
    expect(report.narrative.credibility.reason.length).toBeGreaterThan(20);
    expect(report.strengths.length).toBeGreaterThanOrEqual(2);
    expect(report.weaknesses.length).toBeGreaterThanOrEqual(2);
    expect(report.positioning.socialAdvantages.length).toBeGreaterThanOrEqual(2);
    expect(report.positioning.disclaimer).toContain('AI 主观审美估计');
    expect(report.positioning.disclaimer).toContain('不是真实统计排名');
    expect(report.style.hair.recommended.length).toBeGreaterThanOrEqual(2);
    expect(report.style.wardrobe.colors.length).toBeGreaterThanOrEqual(3);
    expect(report.priorities.length).toBeGreaterThanOrEqual(3);
    expect(report.summary.verdict.length).toBeGreaterThan(20);
    expect(report.limitations.length).toBeGreaterThanOrEqual(2);
    expect(report.meta.disclaimer).toContain('不代表月老鳌烨官方算法');
    expect(report.meta.privacyNote).toContain('不写入数据库');
    expect(report.meta.privacyNote).toContain('当前浏览器会话');
  });

  it('clamps photosAnalyzed to a sensible range and never embeds photo data', () => {
    expect(createDemoReport({ photosAnalyzed: 0 }).photosAnalyzed).toBe(1);
    expect(createDemoReport({ photosAnalyzed: 9 }).photosAnalyzed).toBe(4);
    expect(JSON.stringify(report)).not.toContain('data:image');
    expect(JSON.stringify(report)).not.toContain('base64');
  });

  it('includes six visible-region scores with valid normalized boxes for the sample portrait', () => {
    expect(report.photoAnalyses).toHaveLength(1);
    const photo = report.photoAnalyses[0];
    expect(photo.photoIndex).toBe(0);
    expect(photo.label).toContain('示例插画');
    expect(photo.summary.length).toBeGreaterThan(10);
    expect(photo.features.map((feature) => feature.key)).toEqual([...FACE_FEATURE_KEYS]);
    for (const feature of photo.features) {
      expect(feature.name.length).toBeGreaterThan(0);
      expect(feature.score).toBeGreaterThanOrEqual(0);
      expect(feature.score).toBeLessThanOrEqual(10);
      expect(feature.note.length).toBeGreaterThan(10);
      expect(['clear', 'partial', 'limited']).toContain(feature.visibility);
      expect(feature.box.x).toBeGreaterThanOrEqual(0);
      expect(feature.box.y).toBeGreaterThanOrEqual(0);
      expect(feature.box.width).toBeGreaterThan(0);
      expect(feature.box.height).toBeGreaterThan(0);
      expect(feature.box.x + feature.box.width).toBeLessThanOrEqual(1);
      expect(feature.box.y + feature.box.height).toBeLessThanOrEqual(1);
    }
  });

  it('includes three non-biometric vibe matches with both celebrity and anime references', () => {
    expect(report.vibeMatches).toHaveLength(3);
    expect(new Set(report.vibeMatches.map((item) => item.name)).size).toBe(3);
    expect(report.vibeMatches.every((item) => VIBE_KINDS.includes(item.kind))).toBe(true);
    expect(report.vibeMatches.some((item) => item.kind === 'celebrity')).toBe(true);
    expect(report.vibeMatches.some((item) => item.kind === 'anime')).toBe(true);
    for (const match of report.vibeMatches) {
      expect(Number.isInteger(match.match)).toBe(true);
      expect(match.match).toBeGreaterThanOrEqual(25);
      expect(match.match).toBeLessThanOrEqual(88);
      expect(match.reason.length).toBeGreaterThan(10);
    }
    expect(JSON.stringify(report.vibeMatches)).not.toContain('相似度');
  });

  it('keeps the humorous copy playful without insulting appearance', () => {
    expect(report.humor.headline.length).toBeGreaterThan(10);
    expect(report.humor.lines.length).toBeGreaterThanOrEqual(2);
    expect(report.humor.lines.length).toBeLessThanOrEqual(4);
    const allHumor = [report.humor.headline, ...report.humor.lines].join('\n');
    expect(allHumor).toContain('真话');
    expect(allHumor).not.toMatch(/丑|缺陷|畸形|蒜头鼻|马里奥|娘娘腔/);
  });
});
