import { useEffect, useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Check, Download, ImageOff, LoaderCircle, Sparkles, WandSparkles } from 'lucide-react';
import {
  applyBeautyFilter,
  BEAUTY_PRESETS,
  getBeautyPreset,
  type BeautyPresetId,
} from '@/lib/lab-image';
import type { LabPhoto } from './LabPhotoExplorer';

interface BeautyBoostProps {
  photos: LabPhoto[];
  recommendedPreset: BeautyPresetId;
  isDemo: boolean;
}

interface BeautyResult {
  url: string;
  presetId: BeautyPresetId;
  photoIndex: number;
}

export function BeautyBoost({ photos, recommendedPreset, isDemo }: BeautyBoostProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [presetId, setPresetId] = useState<BeautyPresetId>(recommendedPreset);
  const [result, setResult] = useState<BeautyResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);
  const photo = photos[Math.min(photoIndex, Math.max(0, photos.length - 1))];
  const recommended = useMemo(() => getBeautyPreset(recommendedPreset), [recommendedPreset]);
  const activePreset = getBeautyPreset(presetId);

  useEffect(() => {
    requestRef.current += 1;
    setResult(null);
    setError(null);
    setProcessing(false);
  }, [photo?.id]);

  useEffect(() => {
    setPresetId(recommendedPreset);
  }, [recommendedPreset]);

  useEffect(
    () => () => {
      requestRef.current += 1;
    },
    [],
  );

  if (!photo) {
    return (
      <div
        data-testid="beauty-unavailable"
        className="rounded-[30px] border border-white/80 bg-white/80 p-7 text-center shadow-[0_18px_50px_rgba(113,81,51,0.08)]"
      >
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF0DF] text-[#C15C3E]">
          <ImageOff size={24} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-serif text-[1.8rem] text-[#32231C]">这张报告没有可用的照片预览</h3>
        <p className="mx-auto mt-2 max-w-xl text-[12px] leading-7 text-[#776151]">
          真实报告的预览只保留在当前标签页内存中，刷新后会释放。重新上传照片并完成真实分析后，就可以在这里本机试光色；过程不会上传原图到美颜服务。
        </p>
      </div>
    );
  }

  const choosePreset = (nextId: BeautyPresetId) => {
    if (processing) return;
    setPresetId(nextId);
    setResult(null);
    setError(null);
  };

  const runBeauty = async () => {
    if (processing) return;
    const ticket = requestRef.current + 1;
    requestRef.current = ticket;
    setProcessing(true);
    setError(null);
    try {
      const url = await applyBeautyFilter(photo.src, activePreset);
      if (requestRef.current !== ticket) return;
      setResult({ url, presetId, photoIndex });
    } catch (reason: unknown) {
      if (requestRef.current !== ticket) return;
      setError(reason instanceof Error ? reason.message : '一键美颜处理失败，请重试。');
    } finally {
      if (requestRef.current === ticket) setProcessing(false);
    }
  };

  const downloadName = `yuelao-eye-${isDemo ? 'sample' : `photo-${photoIndex + 1}`}-${presetId}.jpg`;
  const resultIsForCurrentPhoto = result?.photoIndex === photoIndex;

  return (
    <div
      data-testid="beauty-boost"
      className="rounded-[30px] border border-white/80 bg-white/82 p-5 shadow-[0_20px_60px_rgba(113,81,51,0.10)] backdrop-blur-sm sm:p-7 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#B0563C]">
            <WandSparkles size={14} aria-hidden="true" />
            One-tap glow
          </p>
          <h3 className="mt-2 font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-tight tracking-[-0.02em] text-[#30211B]">
            一键美颜，只给气色开个挂
          </h3>
          <p className="mt-2 text-[12px] leading-7 text-[#776151]">
            只在本机调整曝光、对比、饱和度、色温和轻微柔化。不改五官形状，不放大眼睛、不缩鼻翼、不生成假脸；原图和结果都不会上传。
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E7B68B] bg-[#FFF1DF] px-3 py-2 text-[10px] font-medium text-[#945231]">
          <Sparkles size={12} aria-hidden="true" />
          报告推荐：{recommended.name}
        </span>
      </div>

      {photos.length > 1 && (
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto" role="tablist" aria-label="选择要美颜的照片">
          {photos.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === photoIndex}
              aria-label={`对第 ${index + 1} 张照片一键美颜`}
              data-testid="beauty-photo-tab"
              onClick={() => {
                requestRef.current += 1;
                setPhotoIndex(index);
              }}
              className={clsx(
                'shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-medium transition-all',
                index === photoIndex
                  ? 'border-[#3A2A23] bg-[#3A2A23] text-[#FFF8EF]'
                  : 'border-[#3A2A23]/12 bg-white/60 text-[#6B5143] hover:border-[#3A2A23]/30 hover:bg-white',
              )}
            >
              照片 {String(index + 1).padStart(2, '0')} · {item.analysis.label || '人像'}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6">
        <p className="text-[11px] font-medium tracking-[0.04em] text-[#6A5143]">选择上镜滤镜</p>
        <div
          className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
          role="group"
          aria-label="一键美颜滤镜"
        >
          {BEAUTY_PRESETS.map((item) => {
            const isActive = item.id === presetId;
            const isRecommended = item.id === recommendedPreset;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                data-testid={`beauty-preset-${item.id}`}
                onClick={() => choosePreset(item.id)}
                disabled={processing}
                className={clsx(
                  'relative rounded-2xl border px-3.5 py-3 text-left transition-all disabled:opacity-60',
                  isActive
                    ? 'border-[#D86745] bg-[#FFF1E5] text-[#7E3724] shadow-[0_8px_22px_rgba(216,103,69,0.12)]'
                    : 'border-[#3A2A23]/10 bg-white/55 text-[#644C3E] hover:border-[#D86745]/40 hover:bg-white',
                )}
              >
                <span className="flex items-center gap-1.5 text-[12px] font-medium">
                  {isActive && <Check size={13} strokeWidth={2.4} aria-hidden="true" />}
                  {item.name}
                </span>
                <span className="mt-1 block text-[10px] leading-5 opacity-65">{item.tagline}</span>
                {isRecommended && (
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-[#F2CBA7] px-1.5 py-0.5 text-[8px] font-medium text-[#834A2E]">
                    推荐
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5">
        <figure className="min-w-0">
          <div className="overflow-hidden rounded-[24px] border border-white/80 bg-[#F8EDE0] shadow-[0_10px_28px_rgba(92,61,41,0.09)]">
            <img
              src={photo.src}
              alt={isDemo ? '示例插画原图' : '你上传的原图'}
              className="block aspect-[4/5] w-full object-contain"
            />
          </div>
          <figcaption className="mt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.15em] text-[#9A8474]">
            原图 · Before
          </figcaption>
        </figure>

        <figure className="min-w-0">
          <div
            data-testid="beauty-result"
            className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[24px] border border-[#F1D4BC] bg-gradient-to-br from-[#FFF1E4] to-[#F8F5EE] shadow-[0_10px_28px_rgba(92,61,41,0.09)]"
          >
            {result && resultIsForCurrentPhoto ? (
              <img
                data-testid="beauty-after"
                src={result.url}
                alt={`一键美颜后（${getBeautyPreset(result.presetId).name}）`}
                className="block h-full w-full object-contain"
              />
            ) : processing ? (
              <div className="flex flex-col items-center gap-3 text-[#A5765B]">
                <LoaderCircle size={25} className="animate-spin" aria-hidden="true" />
                <p className="text-[11px]">正在本机调色…</p>
              </div>
            ) : (
              <div className="max-w-[240px] text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white/75 text-[#C57A56] shadow-sm">
                  <Sparkles size={21} aria-hidden="true" />
                </span>
                <p className="mt-3 font-serif text-[1.25rem] text-[#6F4F3A]">等你按下「一键美颜」</p>
                <p className="mt-1.5 text-[11px] leading-6 text-[#9A7C68]">
                  会保留你的真实轮廓，只让光线和气色更精神。
                </p>
              </div>
            )}
            <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full bg-white/80 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.13em] text-[#8C5C43] backdrop-blur-sm">
              {result && resultIsForCurrentPhoto ? getBeautyPreset(result.presetId).name : 'After'}
            </span>
          </div>
          <figcaption className="mt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.15em] text-[#9A8474]">
            一键后 · After · {activePreset.name}
          </figcaption>
        </figure>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-[#FFF0E7] px-4 py-3 text-[12px] leading-6 text-[#9B492F]">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
        <button
          type="button"
          data-testid="beauty-apply"
          onClick={() => void runBeauty()}
          disabled={processing}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D86745] px-6 py-3 text-[13px] font-semibold tracking-[0.02em] text-white shadow-[0_12px_26px_rgba(216,103,69,0.26)] transition-all hover:bg-[#C45637] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {processing ? (
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles size={16} aria-hidden="true" />
          )}
          {processing ? '正在调色…' : result ? '再美一次' : '一键美颜'}
        </button>

        {result && resultIsForCurrentPhoto && (
          <a
            data-testid="beauty-download"
            href={result.url}
            download={downloadName}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#3A2A23]/20 bg-white/65 px-5 py-3 text-[12px] font-medium text-[#453229] transition-colors hover:border-[#D86745]/50 hover:text-[#9A472F]"
          >
            <Download size={15} aria-hidden="true" />
            保存上镜照
          </a>
        )}
        <p className="text-[10px] leading-5 text-[#927C6C] sm:ml-auto sm:max-w-[360px]">
          {isDemo ? '示例插画 · 固定示例。' : '结果仅存在于当前页面内存中。'}
          色温与柔化是照片效果，不会改变现实中的五官。
        </p>
      </div>
    </div>
  );
}
