import type { AdviceCategory, DimensionKey, FocusKey, Gender, Priority, Cost } from './types';

export interface DimensionSpec {
  key: DimensionKey;
  name: string;
  short: string;
  max: number;
  description: string;
}

/** 八维评分系统的唯一事实来源：顺序、名称与满分。 */
export const DIMENSION_SPECS: readonly DimensionSpec[] = [
  {
    key: 'bone',
    name: '面部轮廓与骨相',
    short: '轮廓骨相',
    max: 20,
    description: '颧骨、下颌、额头与面部外轮廓的流畅度、立体感与支撑感。',
  },
  {
    key: 'harmony',
    name: '五官协调性',
    short: '五官协调',
    max: 20,
    description: '五官量感、线条风格与彼此之间的适配度，以及整体的协调感。',
  },
  {
    key: 'eyes',
    name: '眼部表现',
    short: '眼部表现',
    max: 15,
    description: '眼型、眼神清亮度、眉眼关系与照片可见的眼周状态。',
  },
  {
    key: 'nose',
    name: '鼻部表现',
    short: '鼻部表现',
    max: 10,
    description: '鼻梁、鼻头、鼻翼的形态及其与面中部的衔接。',
  },
  {
    key: 'lipsJaw',
    name: '嘴唇与下颌',
    short: '唇颌线条',
    max: 10,
    description: '唇形、唇周状态、下颌线与下面部的收束感。',
  },
  {
    key: 'skin',
    name: '皮肤状态',
    short: '皮肤状态',
    max: 10,
    description: '肤质、肤色均匀度、光泽感与照片可见的局部瑕疵。',
  },
  {
    key: 'proportion',
    name: '面部比例与对称性',
    short: '比例对称',
    max: 10,
    description: '三庭五眼、左右协调与可见的对称性（自然的不对称不等于缺陷）。',
  },
  {
    key: 'aura',
    name: '整体气质',
    short: '整体气质',
    max: 5,
    description: '神态、精神面貌、风格统一性与第一眼氛围。',
  },
] as const;

export const DIMENSION_BY_KEY = Object.fromEntries(
  DIMENSION_SPECS.map((spec) => [spec.key, spec]),
) as Record<DimensionKey, DimensionSpec>;

export const ADVICE_CATEGORY_LABELS: Record<AdviceCategory, string> = {
  hair: '发型',
  brows: '眉毛',
  skin: '皮肤',
  style: '穿搭',
  posture: '体态',
  photo: '拍照',
  other: '其他',
};

export const PHOTO_TYPE_LABELS: Record<string, string> = {
  auto: '自动判断',
  front: '正面照',
  side: '侧面照',
  half: '半身照',
};

export const GENDER_LABELS: Record<Gender, string> = {
  male: '男性',
  female: '女性',
  other: '其他',
};

export const AGE_BAND_LABELS: Record<string, string> = {
  '18-24': '18–24 岁',
  '25-30': '25–30 岁',
  '31-40': '31–40 岁',
  '41+': '41 岁及以上',
};

export interface FocusOption {
  key: FocusKey;
  label: string;
  hint: string;
}

export const FOCUS_OPTIONS: readonly FocusOption[] = [
  { key: 'bone', label: '骨相轮廓', hint: '外轮廓、立体度与支撑感' },
  { key: 'harmony', label: '五官协调', hint: '五官量感与搭配关系' },
  { key: 'eyes', label: '眉眼状态', hint: '眼型、眼神与眉形' },
  { key: 'skin', label: '皮肤状态', hint: '肤质、光泽与气色' },
  { key: 'styling', label: '发型眉形', hint: '发型与眉毛的修饰' },
  { key: 'style', label: '穿搭气质', hint: '服装风格与整体氛围' },
  { key: 'photo', label: '拍照上镜', hint: '光线、角度与表情' },
] as const;

export const PRIORITY_WEIGHT: Record<Priority, number> = { 高: 0, 中: 1, 低: 2 };
export const PRIORITY_LABELS: Record<Priority, string> = { 高: '高优先级', 中: '中优先级', 低: '低优先级' };
export const COST_LABELS: Record<Cost, string> = { 低: '低费用', 中: '中等费用', 高: '较高费用' };

export const DIMENSION_ORDER = DIMENSION_SPECS.map((spec) => spec.key);

/** 评分锚点：供提示词、方法说明页与测试复用。 */
export const SCORE_ANCHORS = [
  { range: '80%–100%', label: '突出', note: '该维度优势明确且完成度高，在普通人群中少见。' },
  { range: '70%–79%', label: '较强', note: '该维度明显高于平均，有可识别的优势。' },
  { range: '60%–69%', label: '中上', note: '高于平均线，基础不错，仍有细节空间。' },
  { range: '50%–59%', label: '中等', note: '处于普通人群常见水平，无明显优势或硬伤。' },
  { range: '40%–49%', label: '中下', note: '呈现略弱于平均，受条件或细节影响明显。' },
  { range: '0%–39%', label: '偏弱', note: '当前可见呈现与平均线有距离，需优先改善。' },
] as const;
