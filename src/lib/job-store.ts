import type { AnalyzeRequest, UserProfile } from '@/shared/types';
import type { ServiceStatus } from './api';
import { revokeImages, type ProfileDraft, type UploadImage } from './images';

export interface PendingJob {
  images: UploadImage[];
  profile: UserProfile;
  draft: ProfileDraft;
  service: ServiceStatus;
  /** 真实 AI 模式下才存在；演示模式不会构造或发送照片数据。 */
  request?: AnalyzeRequest;
  createdAt: number;
}

let pendingJob: PendingJob | null = null;

export function getPendingJob(): PendingJob | null {
  return pendingJob;
}

export function setPendingJob(job: PendingJob): void {
  pendingJob = job;
}

export function clearPendingJob(revokeUrls = true): void {
  if (!pendingJob) return;
  if (revokeUrls) revokeImages(pendingJob.images);
  pendingJob = null;
}
