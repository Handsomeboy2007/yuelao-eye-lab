import { revokeImages, type UploadImage } from './images';

/**
 * 真实分析成功后，上传预览（已压缩的 JPEG object URL）只在当前标签页内存中保留，
 * 用于颜值实验室的五官放大镜与一键上镜。不写入 sessionStorage / localStorage / IndexedDB。
 * 任何时刻只保留最近一份真实报告的照片；清除、刷新或新分析成功时释放。
 */
let current: { reportId: string; images: UploadImage[] } | null = null;

export function saveReportMedia(reportId: string, images: UploadImage[]): void {
  if (current) revokeImages(current.images);
  current = { reportId, images };
}

export function getReportMedia(reportId: string): UploadImage[] | null {
  if (!current || current.reportId !== reportId) return null;
  return current.images;
}

export function clearReportMedia(): void {
  if (!current) return;
  revokeImages(current.images);
  current = null;
}

export function hasReportMedia(): boolean {
  return Boolean(current);
}
