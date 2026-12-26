import type { AnalysisReport, FaceBox } from '@/shared/types';

/** 本机 Canvas 工具：只做局部裁切与光色调整，不修改五官形状，不上传照片。 */

export type BeautyPresetId = 'clear' | 'warm' | 'cool' | 'film';

export interface BeautyPreset {
  id: BeautyPresetId;
  name: string;
  tagline: string;
  brightness: number;
  contrast: number;
  saturation: number;
  /** 正数偏暖、负数偏冷。 */
  warmth: number;
  /** 向暗部轻提的褪色量，0 表示不处理。 */
  lift: number;
  /** 轻量柔化的模糊半径（像素），只做很轻的整体气色处理。 */
  softness: number;
}

export const BEAUTY_PRESETS: readonly BeautyPreset[] = [
  {
    id: 'clear',
    name: '清透自然',
    tagline: '轻提亮、保留真实肤质',
    brightness: 1.045,
    contrast: 1.025,
    saturation: 1.04,
    warmth: 0,
    lift: 0.004,
    softness: 0,
  },
  {
    id: 'warm',
    name: '元气暖阳',
    tagline: '提亮气色，像站在窗边',
    brightness: 1.075,
    contrast: 1.02,
    saturation: 1.08,
    warmth: 0.085,
    lift: 0.006,
    softness: 2.5,
  },
  {
    id: 'cool',
    name: '冷白清透',
    tagline: '压低黄调，画面更干净',
    brightness: 1.075,
    contrast: 1.025,
    saturation: 0.94,
    warmth: -0.07,
    lift: 0.004,
    softness: 1.5,
  },
  {
    id: 'film',
    name: '奶油柔光',
    tagline: '低对比、柔软一点的气氛',
    brightness: 1.05,
    contrast: 0.965,
    saturation: 1.015,
    warmth: 0.035,
    lift: 0.022,
    softness: 4,
  },
] as const;

export function getBeautyPreset(id: BeautyPresetId): BeautyPreset {
  return BEAUTY_PRESETS.find((preset) => preset.id === id) ?? BEAUTY_PRESETS[0];
}

/** 根据报告里最弱的区域推荐一个“气色型”预设；只影响光色，不承诺改变五官。 */
export function recommendBeautyPreset(report: AnalysisReport): BeautyPresetId {
  const skin = report.dimensions.find((item) => item.key === 'skin')?.score ?? 7;
  const aura = report.dimensions.find((item) => item.key === 'aura')?.score ?? 3;
  const proportion = report.dimensions.find((item) => item.key === 'proportion')?.score ?? 7;
  if (skin < 6.5 || aura < 2.4) return 'clear';
  if (proportion < 6.5) return 'film';
  return 'warm';
}

function loadSourceImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('照片加载失败，请重新上传后再试。'));
    image.src = src;
  });
}

function canvasToDataUrl(canvas: HTMLCanvasElement, quality = 0.9): string {
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * 从整张图中裁出五官框并放大；padding 会向四周多留一点上下文，方便看清眼周 / 鼻翼等细节。
 * 返回的 data URL 只存在于当前组件的临时内存中。
 */
export async function cropFeatureImage(
  src: string,
  box: FaceBox,
  options: { padding?: number; targetEdge?: number } = {},
): Promise<string> {
  const image = await loadSourceImage(src);
  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  if (!sourceWidth || !sourceHeight) throw new Error('无法读取照片尺寸。');
  const padding = options.padding ?? 0.1;
  const padX = box.width * padding;
  const padY = box.height * padding;
  const left = Math.max(0, box.x - padX);
  const top = Math.max(0, box.y - padY);
  const right = Math.min(1, box.x + box.width + padX);
  const bottom = Math.min(1, box.y + box.height + padY);
  const sx = left * sourceWidth;
  const sy = top * sourceHeight;
  const sw = Math.max(1, (right - left) * sourceWidth);
  const sh = Math.max(1, (bottom - top) * sourceHeight);
  const targetEdge = options.targetEdge ?? 1100;
  const scale = Math.min(6, Math.max(1, targetEdge / Math.max(sw, sh)));
  const outWidth = Math.max(1, Math.round(sw * scale));
  const outHeight = Math.max(1, Math.round(sh * scale));
  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = outHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('当前浏览器不支持图片处理。');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, sx, sy, sw, sh, 0, 0, outWidth, outHeight);
  return canvasToDataUrl(canvas, 0.91);
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * 一键上镜：仅做曝光、对比、饱和度、色温与轻微柔化的本机像素调整。
 * 没有几何变形、没有五官重塑、没有生成式补脸。
 */
export async function applyBeautyFilter(src: string, preset: BeautyPreset): Promise<string> {
  const image = await loadSourceImage(src);
  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  if (!sourceWidth || !sourceHeight) throw new Error('无法读取照片尺寸。');
  const scale = Math.min(1, 1400 / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('当前浏览器不支持图片处理。');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  // 透明背景用暖白色垫底，避免导出 JPEG 后发黑。
  context.fillStyle = '#fffaf3';
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  let pixels: ImageData;
  try {
    pixels = context.getImageData(0, 0, width, height);
  } catch {
    throw new Error('当前浏览器不允许读取这张照片的像素，请重新上传后再试。');
  }
  const data = pixels.data;
  for (let index = 0; index < data.length; index += 4) {
    if (data[index + 3] === 0) continue;
    let r = data[index] / 255;
    let g = data[index + 1] / 255;
    let b = data[index + 2] / 255;
    // 曝光（亮度）
    r *= preset.brightness;
    g *= preset.brightness;
    b *= preset.brightness;
    // 对比
    r = (r - 0.5) * preset.contrast + 0.5;
    g = (g - 0.5) * preset.contrast + 0.5;
    b = (b - 0.5) * preset.contrast + 0.5;
    // 饱和度（以亮度为中心插值）
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = luminance + (r - luminance) * preset.saturation;
    g = luminance + (g - luminance) * preset.saturation;
    b = luminance + (b - luminance) * preset.saturation;
    // 色温：暖调抬红降蓝，冷调相反
    r += preset.warmth * 0.16;
    g += preset.warmth * 0.018;
    b -= preset.warmth * 0.16;
    // 暗部轻提（胶片感），不是磨皮
    if (preset.lift > 0) {
      r = r * (1 - preset.lift) + preset.lift;
      g = g * (1 - preset.lift) + preset.lift;
      b = b * (1 - preset.lift) + preset.lift;
    }
    data[index] = clampByte(r * 255);
    data[index + 1] = clampByte(g * 255);
    data[index + 2] = clampByte(b * 255);
  }
  context.putImageData(pixels, 0, 0);

  // 极轻的整体柔化：只让光线显得更柔，不做五官变形，也不替换任何结构。
  if (preset.softness > 0 && 'filter' in context) {
    const softened = document.createElement('canvas');
    softened.width = width;
    softened.height = height;
    const softContext = softened.getContext('2d');
    if (softContext) {
      softContext.filter = `blur(${preset.softness}px)`;
      softContext.drawImage(canvas, 0, 0);
      context.save();
      context.globalAlpha = 0.11;
      context.drawImage(softened, 0, 0);
      context.restore();
    }
  }
  return canvasToDataUrl(canvas, 0.9);
}
