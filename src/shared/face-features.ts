/** V2 五官实验室共享常量：逐区标注、可见性、氛围联想。 */

export const FACE_FEATURE_KEYS = ['eyes', 'brows', 'nose', 'mouth', 'jaw', 'skin'] as const;
export type FaceFeatureKey = (typeof FACE_FEATURE_KEYS)[number];

export interface FaceFeatureSpec {
  key: FaceFeatureKey;
  name: string;
  en: string;
  description: string;
}

/** 顺序固定，同时用于图鉴列表、提示词和报告规范化排序。 */
export const FACE_FEATURE_SPECS: readonly FaceFeatureSpec[] = [
  { key: 'eyes', name: '眼睛', en: 'EYES', description: '眼型、眼神与可见的眼周状态' },
  { key: 'brows', name: '眉毛', en: 'BROWS', description: '眉形、浓淡与眉眼走势' },
  { key: 'nose', name: '鼻子', en: 'NOSE', description: '鼻梁、鼻头与鼻翼的形态' },
  { key: 'mouth', name: '嘴唇', en: 'LIPS', description: '唇形、唇部状态与嘴角走向' },
  { key: 'jaw', name: '下颌轮廓', en: 'JAWLINE', description: '下面部收束与下颌线条' },
  { key: 'skin', name: '皮肤', en: 'SKIN', description: '肤色、光泽与可见肤质' },
] as const;

export const FACE_FEATURE_BY_KEY = Object.fromEntries(
  FACE_FEATURE_SPECS.map((spec) => [spec.key, spec]),
) as Record<FaceFeatureKey, FaceFeatureSpec>;

export const FACE_VISIBILITIES = ['clear', 'partial', 'limited'] as const;
export type FaceVisibility = (typeof FACE_VISIBILITIES)[number];

export const FACE_VISIBILITY_LABELS: Record<FaceVisibility, string> = {
  clear: '清晰可见',
  partial: '角度有限',
  limited: '仅作参考',
};

export const VIBE_KINDS = ['celebrity', 'anime'] as const;
export type VibeKind = (typeof VIBE_KINDS)[number];

export const VIBE_KIND_LABELS: Record<VibeKind, string> = {
  celebrity: '明星气质参考',
  anime: '动漫氛围参考',
};

export const VIBE_MATCH_MIN = 25;
export const VIBE_MATCH_MAX = 88;

export const VIBE_BOUNDARY =
  '这是 AI 根据风格、神态与造型做出的主观氛围联想，不是人脸识别、身份判断、真实撞脸或客观相似度测量；指数仅限娱乐，也不代表相关人物、角色或版权方的认可。';

export const FEATURE_SCORE_BOUNDARY =
  '逐区分数是对当前照片可见呈现的主观审美估计（0–10），不是仪器测量或医学判断；角度、光线与遮挡会显著影响结果，同一张照片重复分析可能有波动。';

export const PLAYFUL_BOUNDARY =
  '轻吐槽只对准照片、光线、发型、穿搭和拍摄方式；不嘲笑五官、身体与身份，不把任何人称作“丑”或“有缺陷”。幽默是调味，不是判决。';
