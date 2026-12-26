import { describe, expect, it } from 'vitest';
import {
  TIER_BANDS,
  buildPositioning,
  clampScore,
  getTier,
  toClassRankBand,
} from '../src/shared/ranking';

describe('ranking / reality-position mapping', () => {
  it('maps every score to one tier and keeps the tiers contiguous', () => {
    const sorted = [...TIER_BANDS].sort((a, b) => b.min - a.min);
    expect(sorted[0].min).toBe(88);
    expect(sorted[sorted.length - 1].min).toBe(0);
    for (let index = 0; index < sorted.length - 1; index += 1) {
      expect(sorted[index].min).toBeCloseTo(sorted[index + 1].max + 0.1, 5);
    }
    expect(getTier(0).grade).toBe('D');
    expect(getTier(35.9).grade).toBe('D');
    expect(getTier(36).grade).toBe('C');
    expect(getTier(56).grade).toBe('B');
    expect(getTier(65).grade).toBe('B+');
    expect(getTier(73).grade).toBe('A');
    expect(getTier(80).grade).toBe('A+');
    expect(getTier(88).grade).toBe('S');
    expect(getTier(100).grade).toBe('S');
  });

  it('clamps out-of-range scores safely', () => {
    expect(clampScore(120)).toBe(100);
    expect(clampScore(-5)).toBe(0);
    expect(clampScore(Number.NaN)).toBe(0);
    expect(getTier(101).grade).toBe('S');
    expect(getTier(-12).grade).toBe('D');
  });

  it('converts 100-peer rank bands into 40-person class ranks within bounds', () => {
    expect(toClassRankBand([29, 43])).toEqual({ min: 12, max: 17, total: 40 });
    expect(toClassRankBand([3, 8])).toEqual({ min: 1, max: 3, total: 40 });
    expect(toClassRankBand([88, 97])).toEqual({ min: 35, max: 39, total: 40 });
    for (const tier of TIER_BANDS) {
      const band = toClassRankBand(tier.rank);
      expect(band.min).toBeGreaterThanOrEqual(1);
      expect(band.max).toBeLessThanOrEqual(40);
      expect(band.min).toBeLessThanOrEqual(band.max);
    }
  });

  it('builds a complete B+ positioning for the demo score 68.5', () => {
    const positioning = buildPositioning(68.5, ['亲和力优势', '眼神干净']);
    expect(positioning.rankBand).toEqual({ min: 29, max: 43, total: 100 });
    expect(positioning.classRankBand).toEqual({ min: 12, max: 17, total: 40 });
    expect(positioning.classCompetitiveness).toContain('12–17');
    expect(positioning.classCompetitiveness).toContain('中游偏上');
    expect(positioning.classGrass.status).toBe('暂不具备');
    expect(positioning.schoolGrass.status).toBe('暂不具备');
    expect(positioning.socialAdvantages).toEqual(['亲和力优势', '眼神干净']);
    expect(positioning.disclaimer).toContain('AI 主观审美估计');
    expect(positioning.disclaimer).toContain('不是真实统计排名');
    expect(positioning.disclaimer).toContain('不限定性别');
  });

  it('uses the documented thresholds for class and campus competitiveness', () => {
    expect(buildPositioning(79.9, []).classGrass.status).toBe('暂不具备');
    expect(buildPositioning(80, []).classGrass.status).toBe('有潜力');
    expect(buildPositioning(87.9, []).classGrass.status).toBe('有潜力');
    expect(buildPositioning(88, []).classGrass.status).toBe('具备');

    expect(buildPositioning(82.9, []).schoolGrass.status).toBe('暂不具备');
    expect(buildPositioning(83, []).schoolGrass.status).toBe('有潜力');
    expect(buildPositioning(89.9, []).schoolGrass.status).toBe('有潜力');
    expect(buildPositioning(90, []).schoolGrass.status).toBe('具备');
  });

  it('returns grade metadata that matches the tier lookup', () => {
    const positioning = buildPositioning(91, []);
    expect(positioning.rankBand).toEqual({ min: 3, max: 8, total: 100 });
    expect(getTier(91).grade).toBe('S');
    expect(positioning.classGrass.status).toBe('具备');
    expect(positioning.schoolGrass.status).toBe('具备');
  });
});
