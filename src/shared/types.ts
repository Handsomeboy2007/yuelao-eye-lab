import type { FaceFeatureKey, FaceVisibility, VibeKind } from './face-features';

export const GENDERS = ['male', 'female', 'other'] as const;
export type Gender = (typeof GENDERS)[number];

export const AGE_BANDS = ['18-24', '25-30', '31-40', '41+'] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

export const FOCUS_KEYS = ['bone', 'harmony', 'eyes', 'skin', 'styling', 'style', 'photo'] as const;
export type FocusKey = (typeof FOCUS_KEYS)[number];

export const PHOTO_TYPES = ['auto', 'front', 'side', 'half'] as const;
export type PhotoType = (typeof PHOTO_TYPES)[number];

export const DIMENSION_KEYS = [
  'bone',
  'harmony',
  'eyes',
  'nose',
  'lipsJaw',
  'skin',
  'proportion',
  'aura',
] as const;
export type DimensionKey = (typeof DIMENSION_KEYS)[number];

export const ADVICE_CATEGORIES = [
  'hair',
  'brows',
  'skin',
  'style',
  'posture',
  'photo',
  'other',
] as const;
export type AdviceCategory = (typeof ADVICE_CATEGORIES)[number];

export const PRIORITIES = ['高', '中', '低'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const COSTS = ['低', '中', '高'] as const;
export type Cost = (typeof COSTS)[number];

export interface UserProfile {
  gender?: Gender;
  ageBand?: AgeBand;
  heightCm?: number;
  focus?: FocusKey[];
}

export interface AnalyzeImage {
  dataUrl: string;
  photoType: PhotoType;
}

export interface AnalyzeRequest {
  images: AnalyzeImage[];
  profile: UserProfile;
  adultConfirmed: true;
}

export interface ServiceHealth {
  ok: true;
  mode: 'ai' | 'demo';
  model: string | null;
  reason?: string;
}

export interface TierInfo {
  grade: string;
  label: string;
  short: string;
}

export interface ScoreDimension {
  key: DimensionKey;
  name: string;
  short: string;
  max: number;
  score: number;
  reason: string;
  strengths: string[];
  weaknesses: string[];
  improvement: string;
}

export interface AdviceItem {
  id: string;
  category: AdviceCategory;
  categoryLabel: string;
  title: string;
  why: string;
  how: string[];
  effect: string;
  cost: Cost;
  priority: Priority;
}

export interface HairStyleAdvice {
  recommended: string[];
  avoid: string[];
  reason: string;
}

export interface WardrobeAdvice {
  recommended: string[];
  colors: string[];
  avoid: string[];
  reason: string;
}

export interface PriorityItem {
  area: string;
  action: string;
  expected: string;
}

export interface RankBand {
  min: number;
  max: number;
  total: 100;
}

export interface ClassRankBand {
  min: number;
  max: number;
  total: 40;
}

export type GrassStatus = '具备' | '有潜力' | '暂不具备';

export interface Competitiveness {
  status: GrassStatus;
  reason: string;
}

export interface ReportPositioning {
  populationPosition: string;
  rankBand: RankBand;
  classRankBand: ClassRankBand;
  classCompetitiveness: string;
  classGrass: Competitiveness;
  schoolGrass: Competitiveness;
  socialAdvantages: string[];
  disclaimer: string;
}

export interface Narrative {
  nativeEvaluation: string;
  currentPresentation: string;
  potential: {
    level: '较高' | '中等' | '有限';
    description: string;
  };
  credibility: {
    level: '较高' | '中等' | '较低';
    reason: string;
  };
}

/** 相对整张图片的归一化框：左上角为原点，取值 0–1。 */
export interface FaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PhotoFeatureScore {
  key: FaceFeatureKey;
  name: string;
  /** 0–10 的主观区域评分，不是测量值。 */
  score: number;
  note: string;
  box: FaceBox;
  visibility: FaceVisibility;
}

/** 每张照片各自的可见区域评分；照片顺序与用户上传顺序一致。 */
export interface PhotoAnalysis {
  photoIndex: number;
  label: string;
  summary: string;
  features: PhotoFeatureScore[];
}

export interface VibeMatch {
  name: string;
  kind: VibeKind;
  /** 25–88 的主观氛围联想指数，不是概率或真实相似度。 */
  match: number;
  reason: string;
}

export interface HumorCopy {
  headline: string;
  lines: string[];
}

export interface AnalysisReport {
  schemaVersion: 2;
  id: string;
  createdAt: string;
  mode: 'ai' | 'demo';
  model: string | null;
  photosAnalyzed: number;
  overall: {
    score: number;
    tier: TierInfo;
    summary: string;
  };
  narrative: Narrative;
  dimensions: ScoreDimension[];
  strengths: string[];
  weaknesses: string[];
  positioning: ReportPositioning;
  style: {
    hair: HairStyleAdvice;
    wardrobe: WardrobeAdvice;
  };
  priorities: PriorityItem[];
  advice: AdviceItem[];
  summary: {
    verdict: string;
    honestNote: string;
    nextStep: string;
  };
  /** V2：逐张照片、逐可见区域的主观评分与近似定位。 */
  photoAnalyses: PhotoAnalysis[];
  /** V2：3 条明星 / 动漫氛围联想，仅供娱乐，不是人脸识别。 */
  vibeMatches: VibeMatch[];
  /** V2：只调侃照片与造型、不攻击五官的幽默文案。 */
  humor: HumorCopy;
  limitations: string[];
  meta: {
    disclaimer: string;
    privacyNote: string;
  };
}

export interface AnalysisResult {
  ok: true;
  report: AnalysisReport;
}

export interface ApiErrorBody {
  ok: false;
  error: {
    code: string;
    message: string;
    retryable: boolean;
  };
}

export type AnalyzeApiResponse = AnalysisResult | ApiErrorBody;
