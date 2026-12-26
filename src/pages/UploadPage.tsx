import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  LoaderCircle,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Link, useNavigate } from 'react-router-dom';
import { detectService, type ServiceStatus } from '@/lib/api';
import {
  createAnalyzeRequest,
  emptyProfileDraft,
  fitImagesForUpload,
  formatBytes,
  normalizeProfile,
  prepareUploadImage,
  revokeImages,
  revokePreview,
  revokeReplacedPreviews,
  type ProfileDraft,
  type UploadImage,
} from '@/lib/images';
import { clearPendingJob, getPendingJob, setPendingJob, type PendingJob } from '@/lib/job-store';
import { AGE_BAND_LABELS, FOCUS_OPTIONS, GENDER_LABELS, PHOTO_TYPE_LABELS } from '@/shared/dimensions';
import { MAX_PHOTOS, MAX_ORIGINAL_BYTES, PREVIEW_MAX_EDGE } from '@/shared/limits';
import { PHOTO_TYPES, type FocusKey, type PhotoType } from '@/shared/types';

const STEPS = ['上传照片', '可选资料', '获取报告'];

const PHOTO_EXAMPLES = [
  '正面为主，能补一张侧面照更好',
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [initialJob] = useState<PendingJob | null>(() => {
    const job = getPendingJob();
    if (job) {
      clearPendingJob(false);
      return job;
    }
    return null;
  });

  const [images, setImages] = useState<UploadImage[]>(() => initialJob?.images ?? []);
  const [draft, setDraft] = useState<ProfileDraft>(() =>
    initialJob
      ? { ...initialJob.draft, focus: [...initialJob.draft.focus] }
      : emptyProfileDraft(),
  );
  const [consent, setConsent] = useState(false);
  const [service, setService] = useState<ServiceStatus | null>(null);
  const [serviceChecking, setServiceChecking] = useState(true);
  const [processingFiles, setProcessingFiles] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [photoErrors, setPhotoErrors] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef(images);
  const handedOffRef = useRef(false);
  const mountedRef = useRef(true);
  const busyAddingRef = useRef(false);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (!handedOffRef.current) {
        revokeImages(imagesRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    detectService()
      .then((result) => {
        if (!active) return;
        setService(result);
        setServiceChecking(false);
      })
      .catch(() => {
        if (!active) return;
        setService({
          ok: true,
          mode: 'demo',
          source: 'local',
          model: null,
          reason: 'api_unreachable',
          displayReason: '未检测到可用的分析服务，将展示本地虚构示例',
        });
        setServiceChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const previewImage = previewId ? images.find((image) => image.id === previewId) ?? null : null;

  useEffect(() => {
    if (!previewId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreviewId(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewId]);

  const handleFiles = async (fileList: File[]) => {
    if (busyAddingRef.current || submitting) return;
    if (fileList.length === 0) return;
    setPhotoErrors([]);
    setFormError(null);

    const remaining = Math.max(0, MAX_PHOTOS - imagesRef.current.length);
    if (remaining === 0) {
      setPhotoErrors([`最多支持 ${MAX_PHOTOS} 张照片。请先删除一张，再添加新的照片。`]);
      return;
    }

    const accepted = fileList.slice(0, remaining);
    const skippedCount = fileList.length - accepted.length;
    busyAddingRef.current = true;
    setProcessingFiles(true);

    try {
      const prepared: UploadImage[] = [];
      const errors: string[] = [];
      for (const file of accepted) {
        try {
          prepared.push(await prepareUploadImage(file));
        } catch (error) {
          errors.push(error instanceof Error ? error.message : `“${file.name}”处理失败，请换一张照片。`);
        }
      }
      if (!mountedRef.current) {
        revokeImages(prepared);
        return;
      }
      if (prepared.length > 0) {
        const next = [...imagesRef.current, ...prepared].slice(0, MAX_PHOTOS);
        imagesRef.current = next;
        setImages(next);
      }
      if (skippedCount > 0) {
        errors.push(`最多支持 ${MAX_PHOTOS} 张照片，已忽略多出的 ${skippedCount} 张。`);
      }
      setPhotoErrors(errors.slice(0, 5));
    } finally {
      busyAddingRef.current = false;
      if (mountedRef.current) setProcessingFiles(false);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    void handleFiles(files);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (processingFiles || submitting) return;
    const files = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
    void handleFiles(files);
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!processingFiles && !submitting) setDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !event.currentTarget.contains(nextTarget)) setDragging(false);
  };

  const removeImage = (id: string) => {
    const target = images.find((image) => image.id === id);
    if (!target) return;
    revokePreview(target);
    const next = images.filter((image) => image.id !== id);
    imagesRef.current = next;
    setImages(next);
    if (previewId === id) setPreviewId(null);
    setPhotoErrors([]);
    setFormError(null);
  };

  const updatePhotoType = (id: string, photoType: PhotoType) => {
    setImages((previous) => {
      const next = previous.map((image) => (image.id === id ? { ...image, photoType } : image));
      imagesRef.current = next;
      return next;
    });
  };

  const toggleFocus = (key: FocusKey) => {
    const selected = draft.focus.includes(key);
    if (!selected && draft.focus.length >= 3) {
      setFormError('重点分析最多选择 3 项；取消一项后才能选择新的。');
      return;
    }
    setFormError(null);
    setDraft((previous) => ({
      ...previous,
      focus: selected
        ? previous.focus.filter((item) => item !== key)
        : [...previous.focus, key],
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || processingFiles) return;

    const validationErrors: string[] = [];
    if (imagesRef.current.length === 0) validationErrors.push('请先上传至少 1 张照片，再开始分析。');
    if (!consent) validationErrors.push('请勾选确认：照片中人物已满 18 周岁并已获授权。');
    if (draft.heightCm.trim()) {
      const height = Number.parseInt(draft.heightCm, 10);
      if (!Number.isFinite(height) || height < 120 || height > 230) {
        validationErrors.push('身高请填写 120–230 cm 之间的整数，或留空。');
      }
    }
    if (validationErrors.length > 0) {
      setFormError(validationErrors.join(' '));
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const normalizedProfile = normalizeProfile(draft);
      // 每次提交前即时重新确认模式，避免页面停留很久后模式已变化。
      const freshService = await detectService();
      setService(freshService);
      setServiceChecking(false);
      if (!mountedRef.current) return;

      let preparedImages = imagesRef.current;
      let request: PendingJob['request'];

      if (freshService.mode === 'ai') {
        const before = preparedImages;
        const fitted = await fitImagesForUpload(before);
        if (!mountedRef.current) {
          revokeReplacedPreviews(before, fitted);
          return;
        }
        if (fitted !== before) {
          revokeReplacedPreviews(before, fitted);
          preparedImages = fitted;
          imagesRef.current = fitted;
          setImages(fitted);
        }
        // 真实模式才会构造包含 data URL 的请求；演示模式不会发送照片。
        request = await createAnalyzeRequest(fitted, normalizedProfile);
      }

      const job: PendingJob = {
        images: preparedImages,
        profile: normalizedProfile,
        draft: { ...draft, focus: [...draft.focus] },
        service: freshService,
        request,
        createdAt: Date.now(),
      };
      setPendingJob(job);
      handedOffRef.current = true;
      navigate('/analyzing');
    } catch (error) {
      if (!mountedRef.current) return;
      setSubmitting(false);
      setFormError(error instanceof Error ? error.message : '准备分析时出现错误，请稍后重试。');
    }
  };

  const modeIsAi = service?.mode === 'ai';
  const statusText = serviceChecking || !service ? '正在检查…' : modeIsAi ? '真实 AI' : '演示模式';

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-50" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-1/2 hidden h-[34rem] w-[34rem] -translate-y-1/2 rounded-full border border-gold/10 lg:block" aria-hidden="true" />
        <div className="shell relative py-10 md:py-14 lg:py-16">
          <div className="grid gap-9 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-4">
                <span className="eyebrow text-gold-light/75">New Dossier / 新建档案</span>
                <span className="h-px w-10 bg-gold/30" />
              </div>
              <h1 className="mt-6 font-serif text-[clamp(2.8rem,5.1vw,4.9rem)] leading-[1.08] tracking-[-0.04em] text-paper">
                把照片放上来，
                <br />
                <span className="text-gold-light">剩下的交给分析。</span>
              </h1>
              <p className="mt-5 max-w-[37rem] text-[14px] leading-7 text-paper/55 md:text-[15px]">
                准备 1–4 张自然光照片。信息越真实，报告的参考价值越高——但除了必须的成年人确认，其余资料都可以不填。
              </p>
            </div>

            <div className="lg:col-span-5 lg:pt-8">
              <div
                data-testid="service-status"
                role="status"
                aria-live="polite"
                className="border border-white/10 bg-white/[0.025] p-5 md:p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper/35">
                    Analysis Mode
                  </span>
                  <span
                    className={clsx(
                      'inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em]',
                      modeIsAi
                        ? 'border-gold/45 text-gold-light'
                        : 'border-white/15 text-paper/55',
                    )}
                  >
                    <span
                      className={clsx(
                        'h-1.5 w-1.5 rounded-full',
                        serviceChecking || !service
                          ? 'animate-pulse bg-paper/40'
                          : modeIsAi
                            ? 'bg-gold-light'
                            : 'bg-gold/60',
                      )}
                    />
                    {statusText}
                  </span>
                </div>

                {serviceChecking || !service ? (
                  <div className="mt-4 flex items-center gap-3 text-[13px] text-paper/55" role="status">
                    <LoaderCircle size={17} className="animate-spin text-gold-light" aria-hidden="true" />
                    正在检查分析服务是否已配置…
                  </div>
                ) : modeIsAi ? (
                  <>
                    <h2 className="mt-4 font-serif text-[1.9rem] leading-none text-paper">真实 AI 分析已连接</h2>
                    <p className="mt-3 text-[12px] leading-6 text-paper/55">
                      当前模型{' '}
                      <span className="font-mono text-[11px] text-gold-light/85">{service.model ?? '多模态模型'}</span>
                      。提交后，压缩照片会经本站服务端转发给模型提供商，仅用于本次分析，不写入数据库。
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="mt-4 font-serif text-[1.9rem] leading-none text-gold-light">演示模式</h2>
                    <p className="mt-3 text-[12px] leading-6 text-paper/55">
                      {service.source === 'local'
                        ? '未检测到分析接口（纯静态托管时属正常）。'
                        : '服务端尚未配置 AI 密钥。'}
                      你仍可以走完整流程，但评分、排名与建议将是固定的虚构示例，与上传照片无关。
                    </p>
                    <Link
                      to="/methodology"
                      className="link-underline mt-3 inline-flex items-center gap-1.5 text-[11px] text-gold-light/80"
                    >
                      了解如何开启真实分析
                      <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          <ol className="mt-10 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 md:mt-12 md:gap-6">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-2.5 text-[11px] tracking-[0.06em] sm:gap-3 sm:text-[12px]">
                <span
                  className={clsx(
                    'grid h-6 w-6 shrink-0 place-items-center border font-mono text-[9px]',
                    index === 0 ? 'border-gold/70 text-gold-light' : 'border-white/15 text-paper/30',
                  )}
                >
                  0{index + 1}
                </span>
                <span className={index === 0 ? 'text-paper' : 'text-paper/35'}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-paper py-10 md:py-14 lg:py-16">
        <div className="shell grid gap-9 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow text-gold-deep/75">01 — Photos</p>
                <h2 className="mt-2 font-serif text-[2rem] leading-none tracking-[-0.02em] text-ink md:text-[2.3rem]">
                  上传人像照片
                </h2>
              </div>
              <span className="border border-ink/15 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.15em] text-ash">
                1–{MAX_PHOTOS} Photos · Optional Profile
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[11px] leading-6 text-ash">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink">
                <Camera size={13} strokeWidth={1.6} className="text-gold-deep/75" aria-hidden="true" />
                自然光 · 无滤镜 · 无美颜
              </span>
              {PHOTO_EXAMPLES.map((example) => (
                <span key={example} className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-gold-deep/55" aria-hidden="true" />
                  {example}
                </span>
              ))}
            </div>

            <div className="mt-5">
              <input
                ref={inputRef}
                id="photo-input"
                data-testid="photo-input"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                className="peer sr-only"
                onChange={handleInputChange}
                disabled={processingFiles || submitting}
              />
              <label
                htmlFor="photo-input"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragEnter={handleDragOver}
                onDragLeave={handleDragLeave}
                aria-busy={processingFiles}
                aria-disabled={processingFiles || submitting}
                className={clsx(
                  'flex select-none flex-col items-center justify-center border border-dashed px-5 py-9 text-center transition-all duration-300 md:py-11',
                  'peer-focus-visible:ring-2 peer-focus-visible:ring-gold-deep peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper',
                  processingFiles || submitting
                    ? 'cursor-wait border-ink/15 bg-paper-light/60'
                    : 'cursor-pointer',
                  dragging && !processingFiles && !submitting
                    ? 'border-gold-deep bg-[#E9DFCE]'
                    : 'border-ink/25 bg-paper-light hover:border-gold-deep/65 hover:bg-[#F5F1E9]',
                )}
              >
                <span
                  className={clsx(
                    'grid h-12 w-12 place-items-center border transition-colors',
                    dragging ? 'border-gold-deep bg-gold-deep text-paper' : 'border-ink/15 bg-paper text-gold-deep',
                  )}
                >
                  {processingFiles ? (
                    <LoaderCircle size={21} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload size={20} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </span>
                <span className="mt-4 text-[15px] font-medium tracking-[0.01em] text-ink">
                  {processingFiles
                    ? '正在本机压缩与检查照片…'
                    : images.length > 0
                      ? '继续添加照片'
                      : '把照片拖到这里，或点击选择'}
                </span>
                <span className="mt-2 text-[12px] leading-6 text-ash">
                  JPG / PNG / WEBP · 单张 ≤ 15 MB · 最多 {MAX_PHOTOS} 张
                  {images.length > 0 ? `（已添加 ${images.length}/${MAX_PHOTOS}）` : ''}
                </span>
                <span className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.17em] text-ash/65">
                  Compressed on device · Single-person portrait · Adult only
                </span>
                {dragging && !processingFiles && !submitting && (
                  <span className="mt-3 border border-gold-deep/40 bg-paper px-3 py-1 text-[11px] text-gold-deep">
                    松开即可添加照片
                  </span>
                )}
              </label>
              <p className="mt-2.5 text-[10px] leading-5 text-ash-light">
                支持 JPG、PNG、WEBP，原图上限 {Math.round(MAX_ORIGINAL_BYTES / (1024 * 1024))} MB；照片会在本机压缩为 JPEG（最长边 ≤ {PREVIEW_MAX_EDGE}px），不保留原始文件。
              </p>
            </div>

            {photoErrors.length > 0 && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-3 border border-danger/25 bg-[#F4E8E4] px-4 py-3.5 text-[12px] leading-6 text-danger"
              >
                <AlertCircle size={16} strokeWidth={1.7} className="mt-0.5 shrink-0" aria-hidden="true" />
                <ul className="space-y-1">
                  {photoErrors.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </div>
            )}

            {images.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold-deep/75">
                    Selected Photos
                  </p>
                  <p className="text-[11px] text-ash" data-testid="photo-count">
                    已添加 {images.length} / {MAX_PHOTOS}
                  </p>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {images.map((image, index) => (
                    <article
                      key={image.id}
                      data-testid={`photo-card-${index}`}
                      className="overflow-hidden border border-ink/15 bg-paper-light"
                    >
                      <div className="relative aspect-[4/5] overflow-hidden bg-[#DCD5C9]">
                        <button
                          type="button"
                          onClick={() => setPreviewId(image.id)}
                          className="group block h-full w-full cursor-zoom-in text-left"
                          aria-label={`放大预览第 ${index + 1} 张照片：${image.name}`}
                        >
                          <img
                            src={image.previewUrl}
                            alt={`已上传的第 ${index + 1} 张照片：${image.name}`}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                          />
                        </button>
                        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 border border-white/20 bg-ink/80 px-2 py-1 font-mono text-[9px] tracking-[0.14em] text-paper backdrop-blur-sm">
                          0{index + 1}
                          {index === 0 && <span className="text-gold-light">· 主视角</span>}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeImage(image.id)}
                          aria-label={`删除第 ${index + 1} 张照片`}
                          className="absolute right-3 top-3 grid h-8 w-8 place-items-center border border-white/20 bg-ink/80 text-paper backdrop-blur-sm transition-colors hover:border-gold hover:text-gold-light"
                        >
                          <X size={15} strokeWidth={1.7} aria-hidden="true" />
                        </button>
                        {image.warning && (
                          <span className="pointer-events-none absolute bottom-3 left-3 border border-gold/50 bg-ink/85 px-2 py-1 text-[10px] text-gold-light backdrop-blur-sm">
                            低分辨率
                          </span>
                        )}
                      </div>

                      <div className="p-4">
                        <p className="truncate text-[12px] font-medium text-ink" title={image.name}>
                          {image.name}
                        </p>
                        <p className="mt-1 font-mono text-[9px] text-ash">
                          {image.width} × {image.height} · {formatBytes(image.size)}
                        </p>
                        <label className="mt-4 flex items-center gap-2.5 text-[11px] text-ash">
                          <span className="shrink-0">照片类型</span>
                          <select
                            value={image.photoType}
                            onChange={(event) => updatePhotoType(image.id, event.target.value as PhotoType)}
                            className="field min-h-[36px] flex-1 py-1.5 text-[12px]"
                            aria-label={`第 ${index + 1} 张照片的类型`}
                          >
                            {PHOTO_TYPES.map((type) => (
                              <option key={type} value={type}>
                                {PHOTO_TYPE_LABELS[type]}
                              </option>
                            ))}
                          </select>
                        </label>
                        {image.warning && (
                          <p className="mt-2.5 text-[11px] leading-5 text-gold-deep">{image.warning}</p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>

                <p className="mt-3.5 text-[11px] leading-6 text-ash">
                  第一张作为主视角。点击图片可放大预览；删除按钮只移除本机预览，不影响其他照片。将照片拖到上方虚线区域或点击即可继续添加。
                </p>
              </div>
            )}

            {images.length === 0 && (
              <div className="mt-7 grid gap-0 border-t border-ink/15 sm:grid-cols-3">
                {[
                  ['自然光优先', '窗边柔光，避开顶光与强逆光。'],
                  ['保持真实质感', '关闭美颜、滤镜与磨皮，保留皮肤与轮廓。'],
                  ['单人清晰主体', '面部无遮挡，照片不必精修。'],
                ].map(([title, description], index) => (
                  <div
                    key={title}
                    className={clsx(
                      'py-4 sm:pr-5',
                      index > 0 && 'border-t border-ink/10 sm:border-l sm:border-t-0 sm:pl-5',
                    )}
                  >
                    <p className="text-[12px] font-medium text-ink">{title}</p>
                    <p className="mt-1 text-[11px] leading-6 text-ash">{description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 xl:col-span-4">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-ink/15 bg-paper-light p-6 md:p-7"
              aria-label="补充可选资料并开始分析"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-gold-deep/75">02 — Optional Profile</p>
                  <h2 className="mt-2.5 font-serif text-[2rem] leading-none tracking-[-0.02em] text-ink">
                    可选资料
                  </h2>
                </div>
                <span className="mt-1 shrink-0 border border-ink/15 px-2.5 py-1 text-[10px] tracking-wide text-ash">
                  全部可不填
                </span>
              </div>
              <p className="mt-3 text-[12px] leading-6 text-ash">
                填写只为让建议更贴合你的现实语境；留空完全不影响分析。我们不要求真实姓名、联系方式或账号。
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <label htmlFor="gender" className="field-label">
                    性别 <span className="ml-1 font-normal text-ash-light">可选</span>
                  </label>
                  <select
                    id="gender"
                    className="field"
                    value={draft.gender}
                    onChange={(event) =>
                      setDraft((previous) => ({
                        ...previous,
                        gender: event.target.value as ProfileDraft['gender'],
                      }))
                    }
                  >
                    <option value="">不填写</option>
                    {Object.entries(GENDER_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 xs:grid-cols-2">
                  <div>
                    <label htmlFor="age-band" className="field-label">
                      年龄段 <span className="ml-1 font-normal text-ash-light">可选</span>
                    </label>
                    <select
                      id="age-band"
                      className="field"
                      value={draft.ageBand}
                      onChange={(event) =>
                        setDraft((previous) => ({
                          ...previous,
                          ageBand: event.target.value as ProfileDraft['ageBand'],
                        }))
                      }
                    >
                      <option value="">不填写</option>
                      {Object.entries(AGE_BAND_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="height" className="field-label">
                      身高 <span className="ml-1 font-normal text-ash-light">可选</span>
                    </label>
                    <div className="relative">
                      <input
                        id="height"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={3}
                        placeholder="可不填"
                        value={draft.heightCm}
                        aria-describedby="height-hint"
                        onChange={(event) => {
                          const digits = event.target.value.replace(/[^\d]/g, '').slice(0, 3);
                          setDraft((previous) => ({ ...previous, heightCm: digits }));
                          setFormError(null);
                        }}
                        className="field pr-9"
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] text-ash">
                        cm
                      </span>
                    </div>
                  </div>
                </div>
                <p id="height-hint" className="-mt-2.5 text-[10px] leading-5 text-ash-light">
                  填写范围 120–230 cm。身高不会被从照片中推断，只作为整体气质与穿搭建议的背景。
                </p>

                <fieldset>
                  <legend className="field-label">
                    希望重点分析的方面{' '}
                    <span className="ml-1 font-normal text-ash-light">可选 · 最多 3 项</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {FOCUS_OPTIONS.map((option) => {
                      const active = draft.focus.includes(option.key);
                      const atLimit = !active && draft.focus.length >= 3;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          aria-pressed={active}
                          disabled={atLimit}
                          title={`${option.hint}${atLimit ? '（已达上限）' : ''}`}
                          onClick={() => toggleFocus(option.key)}
                          className={clsx(
                            'inline-flex min-h-[36px] items-center gap-1.5 border px-3 py-2 text-[12px] transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                            active
                              ? 'border-ink bg-ink text-paper'
                              : 'border-ink/15 bg-transparent text-ash-dark hover:border-gold-deep/55',
                          )}
                        >
                          {active && <Check size={12} strokeWidth={2.1} aria-hidden="true" />}
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-[10px] leading-5 text-ash-light">
                    只影响建议的侧重点与表述，不会改变评分标准，也不会替你虚构未填写的资料。
                  </p>
                </fieldset>
              </div>

              <div className="my-6 h-px bg-ink/10" />

              <div>
                <label htmlFor="adult-consent" className="flex cursor-pointer items-start gap-3">
                  <input
                    id="adult-consent"
                    data-testid="consent-checkbox"
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => {
                      setConsent(event.target.checked);
                      setFormError(null);
                    }}
                    className="peer sr-only"
                  />
                  <span
                    className={clsx(
                      'mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-deep',
                      consent
                        ? 'border-ink bg-ink text-paper'
                        : 'border-ink/30 bg-transparent text-transparent',
                    )}
                    aria-hidden="true"
                  >
                    <Check size={12} strokeWidth={2.3} />
                  </span>
                  <span className="text-[12px] leading-6 text-ash-dark">
                    我确认照片中的人物已满 <strong className="font-semibold text-ink">18 周岁</strong>，且已获得本人授权用于本次分析；我理解结果只是审美参考，不是医学或心理诊断。
                  </span>
                </label>
                <p className="mt-3 text-[11px] leading-6 text-ash">
                  提交即表示你同意本次将压缩后的照片发送至分析服务。真实模式下照片会转发给所配置的 AI 提供商；详见{' '}
                  <Link
                    to="/privacy"
                    className="underline decoration-ink/25 underline-offset-4 transition-colors hover:text-gold-deep"
                  >
                    隐私说明
                  </Link>
                  。演示模式不会上传照片到 AI。
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  data-testid="form-error"
                  className="mt-4 flex items-start gap-2.5 border border-danger/25 bg-[#F4E8E4] px-3.5 py-3 text-[12px] leading-6 text-danger"
                >
                  <AlertCircle size={15} strokeWidth={1.7} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                data-testid="submit-analysis"
                disabled={submitting || processingFiles}
                className="btn-ink group mt-6 w-full"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    正在准备分析…
                  </>
                ) : (
                  <>
                    开始分析
                    <ArrowRight
                      size={16}
                      strokeWidth={1.6}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>

              {submitting && (
                <p className="mt-2.5 text-center text-[11px] leading-6 text-ash" role="status">
                  正在检查照片大小并在本机生成上传副本，请稍候…
                </p>
              )}

              <div className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-ash-light">
                <ShieldCheck size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-gold-deep/70" aria-hidden="true" />
                <span>本站不保存照片；报告仅保留在当前标签页。提交后可在报告页一键清除。</span>
              </div>
            </form>

            <p className="mt-4 px-1 text-[11px] leading-6 text-ash">
              想先看看报告长什么样？可以{' '}
              <Link
                to="/report/demo"
                className="underline decoration-ink/25 underline-offset-4 transition-colors hover:text-gold-deep"
              >
                查看虚构示例报告
              </Link>
              ，不会使用你的任何照片。
            </p>
          </aside>
        </div>
      </section>

      {previewImage && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="照片放大预览"
          onClick={() => setPreviewId(null)}
        >
          <div
            className="relative flex max-h-full w-full max-w-4xl flex-col"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative flex min-h-0 items-center justify-center">
              <img
                src={previewImage.previewUrl}
                alt={`照片放大预览：${previewImage.name}`}
                className="max-h-[76vh] w-auto max-w-full border border-white/15 object-contain shadow-2xl"
              />
              <button
                type="button"
                autoFocus
                onClick={() => setPreviewId(null)}
                aria-label="关闭照片预览"
                className="absolute right-3 top-3 grid h-10 w-10 place-items-center border border-white/25 bg-ink/85 text-paper backdrop-blur-sm transition-colors hover:border-gold hover:text-gold-light"
              >
                <X size={18} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-paper">
              <div className="min-w-0">
                <p className="truncate text-[13px] text-paper/85">{previewImage.name}</p>
                <p className="mt-1 font-mono text-[9px] tracking-[0.1em] text-paper/40">
                  {previewImage.width} × {previewImage.height} · {formatBytes(previewImage.size)} ·{' '}
                  {PHOTO_TYPE_LABELS[previewImage.photoType]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewId(null)}
                className="btn min-h-[38px] border border-white/20 px-4 py-2 text-[11px] text-paper/75 hover:border-gold/70 hover:text-gold-light"
              >
                关闭预览
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
