import type { Competitiveness, ReportPositioning, TierInfo } from './types';

export interface TierBand extends TierInfo {
  min: number;
  max: number;
  /** 100 名同龄人中的估计排名区间，1 为最靠前。 */
  rank: readonly [number, number];
  populationPosition: string;
}

/**
 * 现实定位换算表。排名只是把 AI 主观评分映射为粗略区间，
 * 不是抽样统计结果，也不代表任何官方称号。
 */
export const TIER_BANDS: readonly TierBand[] = [
  {
    min: 88,
    max: 100,
    grade: 'S',
    label: '出挑 · 强辨识度',
    short: '出挑型',
    rank: [3, 8],
    populationPosition:
      '在普通人群中属于第一眼就能被注意到的出挑一档；优势不只是端正，而是有清晰记忆点。',
  },
  {
    min: 80,
    max: 87.9,
    grade: 'A+',
    label: '亮眼 · 高竞争力',
    short: '亮眼型',
    rank: [8, 17],
    populationPosition:
      '在普通人群中明显高于平均，整体完成度高；放在现实社交场景里通常属于被主动注意的类型。',
  },
  {
    min: 73,
    max: 79.9,
    grade: 'A',
    label: '清俊 · 明显中上',
    short: '清俊型',
    rank: [17, 29],
    populationPosition:
      '高于普通人群平均线，五官或轮廓已有明确优势，整体观感清俊；稳定发挥时存在感强。',
  },
  {
    min: 65,
    max: 72.9,
    grade: 'B+',
    label: '舒朗 · 耐看中上',
    short: '舒朗型',
    rank: [29, 43],
    populationPosition:
      '略高于普通人群平均，底子端正且没有明显硬伤；第一眼不靠冲击力，更靠协调和干净感。',
  },
  {
    min: 56,
    max: 64.9,
    grade: 'B',
    label: '端正 · 中等偏上',
    short: '端正型',
    rank: [43, 58],
    populationPosition:
      '处于普通人群中间偏上的位置，基础不差，但辨识度和完成度仍取决于造型、神态与拍摄。',
  },
  {
    min: 47,
    max: 55.9,
    grade: 'C+',
    label: '自然 · 中等呈现',
    short: '自然型',
    rank: [58, 73],
    populationPosition:
      '大致处于普通人群中间区间，当前照片的呈现缺少记忆点，提升空间集中在可改变因素。',
  },
  {
    min: 36,
    max: 46.9,
    grade: 'C',
    label: '朴素 · 呈现待优化',
    short: '待优化型',
    rank: [73, 88],
    populationPosition:
      '当前照片在整洁度、造型或拍摄条件上拖了后腿，可见基础与呈现效果之间存在差距，应先处理高杠杆因素。',
  },
  {
    min: 0,
    max: 35.9,
    grade: 'D',
    label: '起点 · 系统打磨空间大',
    short: '打磨型',
    rank: [88, 97],
    populationPosition:
      '当前呈现与大众审美平均线存在明显距离，但这评价的是照片中的可见呈现，不等同于个人价值或不可改变的天花板。',
  },
] as const;

const POSITION_DISCLAIMER =
  '以上全部为 AI 主观审美估计与区间化表达，不是真实统计排名、科学测量或官方称号。“班草 / 校草”仅作社交语境中的通俗代称，不限定性别，也不代表任何正式评价。';

export function clampScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.min(100, Math.max(0, score));
}

export function getTier(score: number): TierBand {
  const safe = clampScore(score);
  return TIER_BANDS.find((tier) => safe >= tier.min) ?? TIER_BANDS[TIER_BANDS.length - 1];
}

export function toClassRankBand(rankBand: readonly [number, number]): { min: number; max: number; total: 40 } {
  const min = Math.min(40, Math.max(1, Math.round((rankBand[0] / 100) * 40)));
  const max = Math.min(40, Math.max(min, Math.round((rankBand[1] / 100) * 40)));
  return { min, max, total: 40 };
}

const CLASS_LEVEL_COPY: Array<{ max: number; label: string; note: string }> = [
  {
    max: 8,
    label: '第一梯队',
    note: '在普通大学班级中属于会被首先注意到的类型，班草 / 班花级的讨论通常少不了你。',
  },
  {
    max: 18,
    label: '前列',
    note: '外形完成度高于多数同学，稳定发挥时容易成为班级里被提及的“好看的人”。',
  },
  {
    max: 32,
    label: '中上',
    note: '整体干净端正，在班级中属于中上水平；想稳定进入前列，需要把发型、体态与风格完成度提上来。',
  },
  {
    max: 55,
    label: '中游偏上',
    note: '略高于普通水平，具备进一步突出的空间，当前的辨识度仍主要依赖后天完成度。',
  },
  {
    max: 75,
    label: '中游',
    note: '处于班级中等区间；基础没有明显硬伤时，系统性的形象管理往往比追逐单点改变更有效。',
  },
  {
    max: 100,
    label: '中后段',
    note: '当前呈现尚未成为班级中的外貌优势项，建议先处理高优先级、低成本的呈现因素。',
  },
];

function getClassLevel(rankPercentMax: number) {
  return CLASS_LEVEL_COPY.find((item) => rankPercentMax <= item.max) ?? CLASS_LEVEL_COPY[CLASS_LEVEL_COPY.length - 1];
}

function buildClassGrass(score: number, classRank: { min: number; max: number; total: 40 }, level: string): Competitiveness {
  if (score >= 88) {
    return {
      status: '具备',
      reason: `按 40 人班级估算约第 ${classRank.min}–${classRank.max} 名，已处于第一梯队。当前照片呈现具备班草级的辨识度与完成度；但“班草”是社交标签，还会受动态神态、身高体态与场合影响。`,
    };
  }
  if (score >= 80) {
    return {
      status: '有潜力',
      reason: `按 40 人班级估算约第 ${classRank.min}–${classRank.max} 名（${level}），有现实竞争力。能否稳定被称为“班草”，取决于发型、体态、穿搭与动态表现是否持续在线。`,
    };
  }
  return {
    status: '暂不具备',
    reason: `按 40 人班级估算约第 ${classRank.min}–${classRank.max} 名（${level}），当前呈现尚不足以稳定进入班草候选。先把高优先级提升项做好，比追求标签更实际。`,
  };
}

function buildSchoolGrass(score: number): Competitiveness {
  if (score >= 90) {
    return {
      status: '具备',
      reason:
        '当前照片呈现已明显高于普通人群平均线，具备跨圈层被注意的视觉完成度。但“校草”是社交标签，还受身高体态、动态神态、风格与传播场景影响，不能由一张照片直接认定。',
    };
  }
  if (score >= 83) {
    return {
      status: '有潜力',
      reason:
        '已具备在院系或社团范围被注意的条件。距离稳定的全校级标签，还需要更强的个人辨识度、动态表现与整体状态的持续加成。',
    };
  }
  return {
    status: '暂不具备',
    reason:
      '当前照片呈现尚未达到校级范围的稳定竞争力。这个结论只针对这张照片，不等于你没有潜力；可先从造型、体态与镜头表现提升整体完成度。',
  };
}

export function buildPositioning(score: number, socialAdvantages: string[]): ReportPositioning {
  const safeScore = clampScore(score);
  const tier = getTier(safeScore);
  const classRankBand = toClassRankBand(tier.rank);
  const level = getClassLevel(tier.rank[1]);
  const classCompetitiveness = `按常见 40 人班级估算，约排第 ${classRankBand.min}–${classRankBand.max} 名（${level.label}）。${level.note}`;

  return {
    populationPosition: tier.populationPosition,
    rankBand: { min: tier.rank[0], max: tier.rank[1], total: 100 },
    classRankBand,
    classCompetitiveness,
    classGrass: buildClassGrass(safeScore, classRankBand, level.label),
    schoolGrass: buildSchoolGrass(safeScore),
    socialAdvantages,
    disclaimer: POSITION_DISCLAIMER,
  };
}

export function getTierInfo(tier: TierBand): TierInfo {
  return { grade: tier.grade, label: tier.label, short: tier.short };
}
