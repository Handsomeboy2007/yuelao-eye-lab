import {
  ACCEPTED_EXTENSIONS,
  ACCEPTED_MIME_TYPES,
  MAX_ORIGINAL_BYTES,
  MAX_PHOTOS,
  MAX_TOTAL_DATA_URL_CHARS,
  MIN_PHOTO_EDGE,
  PREVIEW_MAX_EDGE,
  PREVIEW_QUALITY,
} from '@/shared/limits';
import type { AnalyzeRequest, FocusKey, PhotoType, UserProfile } from '@/shared/types';

export interface UploadImage {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
  size: number;
  name: string;
  photoType: PhotoType;
  warning?: string;
}

export interface ProfileDraft {
  gender: UserProfile['gender'] | '';
  ageBand: UserProfile['ageBand'] | '';
  heightCm: string;
  focus: FocusKey[];
}

export function emptyProfileDraft(): ProfileDraft {
  return { gender: '', ageBand: '', heightCm: '', focus: [] };
}

export function normalizeProfile(draft: ProfileDraft): UserProfile {
  const profile: UserProfile = {};
  if (draft.gender) profile.gender = draft.gender;
  if (draft.ageBand) profile.ageBand = draft.ageBand;
  const height = Number.parseInt(draft.heightCm, 10);
  if (Number.isFinite(height)) profile.heightCm = height;
  if (draft.focus.length > 0) profile.focus = draft.focus;
  return profile;
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

export function validateImageFile(file: File): string | null {
  const extension = extensionOf(file.name);
  const mime = (file.type || '').toLowerCase();
  if (mime.includes('heic') || mime.includes('heif') || extension === '.heic' || extension === '.heif') {
    return `“${file.name}”是 HEIC/HEIF 格式，暂不支持。请在相册中导出为 JPG，或截图后上传。`;
  }
  const mimeOk = (ACCEPTED_MIME_TYPES as readonly string[]).includes(mime);
  const extensionOk = (ACCEPTED_EXTENSIONS as readonly string[]).includes(extension);
  if (!mimeOk && !extensionOk) {
    return `“${file.name}”格式不支持，仅支持 JPG、PNG、WEBP。`;
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    return `“${file.name}”超过 15 MB，请压缩或换一张照片。`;
  }
  if (file.size === 0) {
    return `“${file.name}”似乎是空文件，请重新选择。`;
  }
  return null;
}

function loadImageFromFile(file: File): Promise<{ image: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve({ image, objectUrl });
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('图片解码失败'));
    };
    image.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('图片压缩失败'));
      },
      'image/jpeg',
      quality,
    );
  });
}

function baseName(name: string): string {
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  return stem.slice(0, 80) || 'portrait';
}

async function compressFile(
  file: File,
  maxEdge: number,
  quality: number,
): Promise<{ file: File; width: number; height: number }> {
  const { image, objectUrl } = await loadImageFromFile(file);
  try {
    const sourceWidth = image.naturalWidth || image.width;
    const sourceHeight = image.naturalHeight || image.height;
    if (!sourceWidth || !sourceHeight) throw new Error('无法读取照片尺寸');
    if (Math.min(sourceWidth, sourceHeight) < MIN_PHOTO_EDGE) {
      throw new Error(`照片尺寸太小（至少 ${MIN_PHOTO_EDGE}×${MIN_PHOTO_EDGE}），请换一张更清晰的照片。`);
    }

    const scale = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('当前浏览器不支持图片处理');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    // JPEG 没有透明通道：给 PNG/WEBP 的透明背景补白，避免变黑。
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const blob = await canvasToBlob(canvas, quality);
    const compressed = new File([blob], `${baseName(file.name)}.jpg`, {
      type: 'image/jpeg',
      lastModified: file.lastModified || Date.now(),
    });
    return { file: compressed, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** 在本机校验并压缩照片；上传到服务端的只会是压缩后的 JPEG，不发送原始文件。 */
export async function prepareUploadImage(file: File): Promise<UploadImage> {
  const validation = validateImageFile(file);
  if (validation) throw new Error(validation);

  const compressed = await compressFile(file, PREVIEW_MAX_EDGE, PREVIEW_QUALITY);
  const previewUrl = URL.createObjectURL(compressed.file);
  const longEdge = Math.max(compressed.width, compressed.height);
  return {
    id: newId(),
    file: compressed.file,
    previewUrl,
    width: compressed.width,
    height: compressed.height,
    size: compressed.file.size,
    name: file.name,
    photoType: 'auto',
    warning: longEdge < 640 ? '分辨率偏低，可能降低评分可信度。' : undefined,
  };
}

export function revokePreview(image: Pick<UploadImage, 'previewUrl'>): void {
  try {
    URL.revokeObjectURL(image.previewUrl);
  } catch {
    // 忽略已释放的 object URL。
  }
}

export function revokeImages(images: UploadImage[]): void {
  images.forEach(revokePreview);
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('读取照片失败'));
    };
    reader.onerror = () => reject(new Error('读取照片失败'));
    reader.readAsDataURL(file);
  });
}

const RE_ENCODE_STEPS = [
  { edge: 1440, quality: 0.82 },
  { edge: 1280, quality: 0.8 },
  { edge: 1120, quality: 0.76 },
  { edge: 1024, quality: 0.72 },
  { edge: 900, quality: 0.66 },
] as const;

async function totalDataUrlChars(images: UploadImage[]): Promise<number> {
  let total = 0;
  for (const image of images) total += (await fileToDataUrl(image.file)).length;
  return total;
}

/**
 * 在提交前确保所有照片的 data URL 总长度低于服务端限制。
 * 如需二次压缩，会返回带新预览与 File 的副本；旧预览由调用方在采用新列表后释放。
 */
export async function fitImagesForUpload(images: UploadImage[]): Promise<UploadImage[]> {
  let current = images;
  const originalPreviewUrls = new Set(images.map((image) => image.previewUrl));
  if ((await totalDataUrlChars(current)) <= MAX_TOTAL_DATA_URL_CHARS) return current;

  for (const step of RE_ENCODE_STEPS) {
    const next: UploadImage[] = [];
    for (const image of current) {
      const compressed = await compressFile(image.file, step.edge, step.quality);
      if (compressed.file.size < image.file.size) {
        const nextPreview = URL.createObjectURL(compressed.file);
        next.push({
          ...image,
          file: compressed.file,
          previewUrl: nextPreview,
          width: compressed.width,
          height: compressed.height,
          size: compressed.file.size,
        });
      } else {
        next.push(image);
      }
    }
    current = next;
    if ((await totalDataUrlChars(current)) <= MAX_TOTAL_DATA_URL_CHARS) return current;
  }

  // No new preview was adopted by the caller; release any intermediate object URLs we created.
  current.forEach((image) => {
    if (!originalPreviewUrls.has(image.previewUrl)) revokePreview(image);
  });
  throw new Error('照片总大小仍超出上传限制，请删除部分照片或换用尺寸更小的照片后重试。');
}

/** 用已压缩并符合大小限制的照片构造真实分析请求。调用前应先执行 fitImagesForUpload。 */
export async function createAnalyzeRequest(
  fittedImages: UploadImage[],
  profile: UserProfile,
): Promise<AnalyzeRequest> {
  const dataUrls = await Promise.all(fittedImages.map((image) => fileToDataUrl(image.file)));
  return {
    images: fittedImages.map((image, index) => ({ dataUrl: dataUrls[index], photoType: image.photoType })),
    profile,
    adultConfirmed: true,
  };
}

/** 释放 fitImagesForUpload 替换掉的旧预览，保留仍在使用中的预览。 */
export function revokeReplacedPreviews(before: UploadImage[], after: UploadImage[]): void {
  const activeUrls = new Set(after.map((image) => image.previewUrl));
  before.forEach((image) => {
    if (!activeUrls.has(image.previewUrl)) revokePreview(image);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function remainingPhotoSlots(currentCount: number): number {
  return Math.max(0, MAX_PHOTOS - currentCount);
}
