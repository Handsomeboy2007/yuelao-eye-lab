import { useEffect, useMemo, useState } from 'react';
import { clsx } from 'clsx';
import { Camera, ImageOff, LoaderCircle, ShieldCheck, ZoomIn } from 'lucide-react';
import { cropFeatureImage } from '@/lib/lab-image';
import { trimScore } from '@/lib/format';
import {
  FACE_FEATURE_BY_KEY,
  FACE_FEATURE_KEYS,
  FACE_FEATURE_SPECS,
  FEATURE_SCORE_BOUNDARY,
  FACE_VISIBILITY_LABELS,
  type FaceFeatureKey,
} from '@/shared/face-features';
import type { PhotoAnalysis, PhotoFeatureScore } from '@/shared/types';

export interface LabPhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  analysis: PhotoAnalysis;
}

interface LabPhotoExplorerProps {
  photos: LabPhoto[];
  isDemo: boolean;
}

interface CropState {
  status: 'loading' | 'ready' | 'error';
  url?: string;
  message?: string;
}

function featureNumber(key: FaceFeatureKey): number {
  return FACE_FEATURE_KEYS.indexOf(key) + 1;
}

function fallbackFeature(features: PhotoFeatureScore[]): PhotoFeatureScore | null {
  return features[0] ?? null;
}

export function LabPhotoExplorer({ photos, isDemo }: LabPhotoExplorerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<FaceFeatureKey>(() => {
    return photos[0]?.analysis.features[0]?.key ?? 'eyes';
  });
  const [crop, setCrop] = useState<CropState>({ status: 'loading' });

  const activePhoto = photos[Math.min(activeIndex, Math.max(0, photos.length - 1))];
  const features = activePhoto?.analysis.features ?? [];
  const selected = features.find((item) => item.key === selectedKey) ?? fallbackFeature(features);

  useEffect(() => {
    if (!photos[activeIndex] && photos.length > 0) setActiveIndex(0);
  }, [activeIndex, photos]);

  useEffect(() => {
    if (!activePhoto) return;
    const exists = activePhoto.analysis.features.some((item) => item.key === selectedKey);
    if (!exists && activePhoto.analysis.features[0]) {
      setSelectedKey(activePhoto.analysis.features[0].key);
    }
  }, [activePhoto, selectedKey]);

  useEffect(() => {
    if (!activePhoto || !selected) {
      setCrop({ status: 'loading' });
      return;
    }
    let cancelled = false;
    setCrop({ status: 'loading' });
    cropFeatureImage(activePhoto.src, selected.box)
      .then((url) => {
        if (!cancelled) setCrop({ status: 'ready', url });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setCrop({
          status: 'error',
          message: error instanceof Error ? error.message : '局部放大生成失败，请重试。',
        });
      });
    return () => {
      cancelled = true;
    };
  }, [activePhoto, selected]);

  const orderedFeatures = useMemo(() => {
    // 大框先渲染、小框在上层，避免下颌轮廓遮住嘴唇等更精确的区域。
    return [...features].sort(
      (left, right) =>
        right.box.width * right.box.height - left.box.width * left.box.height,
    );
  }, [features]);

  if (!activePhoto || !selected) {
    return (
      <div
        data-testid="lab-photo-unavailable"
        className="rounded-[30px] border border-white/80 bg-white/80 p-8 text-center shadow-[0_18px_50px_rgba(113,81,51,0.08)]"
      >
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF0DF] text-[#C15C3E]">
          <ImageOff size={24} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <h3 className="mt-5 font-serif text-[2rem] text-[#32231C]">照片已经不在内存里了</h3>
        <p className="mx-auto mt-3 max-w-xl text-[13px] leading-7 text-[#776151]">
          为了隐私，五官放大镜与一键上镜用的照片预览只保留在当前标签页的内存中；刷新、关闭或清除本机数据后会释放。真实报告的文字与分数仍在当前会话中，你可以重新上传照片再体验。
        </p>
      </div>
    );
  }

  const activeNumber = activeIndex + 1;
  const selectedVisibility = FACE_VISIBILITY_LABELS[selected.visibility];

  const selectFeature = (key: FaceFeatureKey) => {
    setSelectedKey(key);
  };

  const choosePhoto = (index: number) => {
    const next = photos[index];
    if (!next) return;
    setActiveIndex(index);
    setSelectedKey(next.analysis.features[0]?.key ?? 'eyes');
  };

  return (
    <div data-testid="lab-feature-explorer" className="grid gap-6 lg:grid-cols-12 lg:gap-7">
      <div className="min-w-0 lg:col-span-7">
        {photos.length > 1 && (
          <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto" role="tablist" aria-label="选择照片">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`第 ${index + 1} 张照片：${photo.analysis.summary.slice(0, 18)}`}
                data-testid="lab-photo-tab"
                onClick={() => choosePhoto(index)}
                className={clsx(
                  'inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-medium transition-all',
                  index === activeIndex
                    ? 'border-[#3A2A23] bg-[#3A2A23] text-[#FFF8EF]'
                    : 'border-[#3A2A23]/12 bg-white/60 text-[#6B5143] hover:border-[#3A2A23]/30 hover:bg-white',
                )}
              >
                <span className="font-mono text-[9px] opacity-65">{String(index + 1).padStart(2, '0')}</span>
                <span className="max-w-[180px] truncate">
                  {photo.analysis.label || `第 ${index + 1} 张`}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="relative overflow-hidden rounded-[30px] border border-white/80 bg-[#392B25] p-2 shadow-[0_24px_60px_rgba(83,55,37,0.18)] sm:p-3">
          <div
            className="relative overflow-hidden rounded-[22px] bg-[#F6E9D9]"
            style={{ aspectRatio: `${activePhoto.width} / ${activePhoto.height}` }}
          >
            <img
              src={activePhoto.src}
              alt={isDemo ? '示例人物插画，非真实用户' : `你上传的第 ${activeNumber} 张照片`}
              className="absolute inset-0 h-full w-full select-none object-contain"
              draggable={false}
            />

            {orderedFeatures.map((feature) => {
              const isSelected = feature.key === selected.key;
              const area = feature.box.width * feature.box.height;
              return (
                <button
                  key={feature.key}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`查看${feature.name}局部放大与评分，框为近似位置`}
                  data-testid={`lab-hotspot-${feature.key}`}
                  onClick={() => selectFeature(feature.key)}
                  className={clsx(
                    'group absolute rounded-[10px] border-2 transition-all duration-200 sm:rounded-[14px]',
                    isSelected
                      ? 'border-[#FF8A5C] bg-[#FF8A5C]/15 shadow-[0_0_0_3px_rgba(255,138,92,0.24)]'
                      : 'border-white/80 bg-white/[0.025] hover:border-[#FFD4B4] hover:bg-white/15',
                  )}
                  style={{
                    left: `${feature.box.x * 100}%`,
                    top: `${feature.box.y * 100}%`,
                    width: `${feature.box.width * 100}%`,
                    height: `${feature.box.height * 100}%`,
                    zIndex: isSelected ? 40 : Math.round(10 + (1 - Math.min(1, area)) * 10),
                  }}
                >
                  <span
                    className={clsx(
                      'pointer-events-none absolute left-1 top-1 grid h-[19px] w-[19px] place-items-center rounded-full font-mono text-[9px] font-bold leading-none shadow-sm transition-colors sm:left-1.5 sm:top-1.5 sm:h-5 sm:w-5',
                      isSelected
                        ? 'bg-[#FF8A5C] text-[#2A1B15]'
                        : 'bg-white/95 text-[#4D3529] group-hover:bg-[#FFE8D6]',
                    )}
                  >
                    {featureNumber(feature.key)}
                  </span>
                </button>
              );
            })}

            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-white/25 bg-[#2C1D17]/75 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#FFF4E6] backdrop-blur-sm">
              <ZoomIn size={12} aria-hidden="true" />
              {isDemo ? '示例插画 · 非真实用户' : `照片 ${String(activeNumber).padStart(2, '0')} · 仅本机会话`}
            </div>

            <div className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/30 bg-white/80 px-3 py-1.5 text-[10px] font-medium text-[#3A2A23] shadow-sm backdrop-blur-sm">
              {isDemo ? '固定示例数据' : 'AI 近似定位'}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-[11px] leading-6 text-[#7B6454]">
            <span className="font-medium text-[#3A2A23]">怎么玩：</span>
            点照片上的带编号色框，或点下面的区域标签；右侧会放大该区域并显示 0–10 分与注解。
          </p>
          <p className="inline-flex items-center gap-1 text-[10px] text-[#9A8474]">
            <Camera size={12} aria-hidden="true" />
            {isDemo ? '互动截图为示例插画，不是你的照片' : '截图预览仅在内存'}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="五官区域评分列表">
          {FACE_FEATURE_SPECS.map((spec) => {
            const feature = features.find((item) => item.key === spec.key);
            if (!feature) return null;
            const isSelected = feature.key === selected.key;
            return (
              <button
                key={spec.key}
                type="button"
                aria-pressed={isSelected}
                aria-label={`查看${feature.name}放大与评分`}
                data-testid={`lab-feature-${spec.key}`}
                onClick={() => selectFeature(spec.key)}
                className={clsx(
                  'flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left transition-all duration-200',
                  isSelected
                    ? 'border-[#D86745] bg-[#FFF1E5] text-[#7F3724] shadow-[0_8px_20px_rgba(216,103,69,0.12)]'
                    : 'border-[#3A2A23]/10 bg-white/55 text-[#5D4638] hover:border-[#D86745]/40 hover:bg-white',
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={clsx(
                      'grid h-5 w-5 shrink-0 place-items-center rounded-full font-mono text-[9px]',
                      isSelected ? 'bg-[#D86745] text-white' : 'bg-[#EFE1D2] text-[#735847]',
                    )}
                  >
                    {featureNumber(spec.key)}
                  </span>
                  <span className="truncate text-[12px] font-medium">{spec.name}</span>
                </span>
                <span className="shrink-0 font-serif text-[1.2rem] leading-none">
                  {trimScore(feature.score)}
                  <span className="ml-0.5 font-sans text-[9px] opacity-50">/10</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 lg:col-span-5">
        <div
          data-testid="lab-feature-panel"
          data-feature={selected.key}
          className="flex h-full min-h-[560px] flex-col rounded-[30px] border border-white/80 bg-white/85 p-5 shadow-[0_20px_60px_rgba(113,81,51,0.10)] backdrop-blur-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B0563C]">
              Region {String(featureNumber(selected.key)).padStart(2, '0')} / 06
            </p>
            <span className="rounded-full bg-[#FFF0E1] px-2.5 py-1 text-[10px] font-medium text-[#8E462E]">
              {selectedVisibility}
            </span>
          </div>

          <div className="relative mt-3 flex min-h-[235px] flex-1 items-center justify-center overflow-hidden rounded-[24px] border border-[#F1DCC9] bg-[#FFF5EA] p-3 sm:min-h-[270px]">
            {crop.status === 'loading' && (
              <div className="flex flex-col items-center gap-3 text-[#A0765F]">
                <LoaderCircle size={23} className="animate-spin" aria-hidden="true" />
                <span className="text-[11px]">正在放大这块区域…</span>
              </div>
            )}
            {crop.status === 'error' && (
              <div className="max-w-xs text-center">
                <ImageOff size={23} className="mx-auto text-[#B0563C]" aria-hidden="true" />
                <p className="mt-2.5 text-[12px] leading-6 text-[#7C5140]">{crop.message}</p>
              </div>
            )}
            {crop.status === 'ready' && crop.url && (
              <img
                data-testid="lab-zoom-image"
                src={crop.url}
                alt={`${selected.name}局部放大图`}
                className="max-h-[265px] w-auto max-w-full rounded-[16px] object-contain shadow-[0_12px_26px_rgba(93,57,37,0.16)]"
              />
            )}
            <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#2F211B]/75 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-[#FFF7EE] backdrop-blur-sm">
              <ZoomIn size={11} aria-hidden="true" />
              局部放大
            </span>
          </div>

          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <h4 className="font-serif text-[2rem] leading-none tracking-[-0.02em] text-[#30211B]">
                {selected.name}
              </h4>
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#B09A8A]">
                {FACE_FEATURE_BY_KEY[selected.key].en} · 本张区域评分
              </p>
            </div>
            <p data-testid="lab-feature-score" className="shrink-0 text-right">
              <span className="font-serif text-[3.4rem] leading-[0.85] tracking-[-0.04em] text-[#D25F3E]">
                {trimScore(selected.score)}
              </span>
              <span className="ml-1 font-sans text-[12px] text-[#9A7D6B]">/ 10</span>
            </p>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#F0E2D4]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F3A56F] to-[#D76645] transition-[width] duration-500"
              style={{ width: `${Math.max(0, Math.min(100, selected.score * 10))}%` }}
            />
          </div>

          <p className="mt-4 text-[13px] leading-8 text-[#5A4338]">{selected.note}</p>

          {selected.visibility !== 'clear' && (
            <p className="mt-3 rounded-2xl bg-[#FFF3E2] px-3.5 py-2.5 text-[11px] leading-6 text-[#865438]">
              这张照片里该区域{selectedVisibility}；分数只反映当前可见的呈现，请结合其他角度判断，不必把它当作固定结论。
            </p>
          )}

          <div className="mt-auto border-t border-[#EBDCCC] pt-4">
            <p className="text-[10px] leading-6 text-[#9A8474]">{FEATURE_SCORE_BOUNDARY}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] text-[#9A8474]">
              <ShieldCheck size={12} aria-hidden="true" />
              {isDemo ? '示例插画仅用于演示；你自己的照片不会在演示模式中被分析。' : '照片只留在本机内存；局部放大不会上传，也不会写入存储。'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
