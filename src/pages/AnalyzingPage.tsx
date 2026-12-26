import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LoaderCircle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Link, useNavigate } from 'react-router-dom';
import { AnalysisError, requestAnalysis } from '@/lib/api';
import { formatElapsed } from '@/lib/format';
import { formatBytes } from '@/lib/images';
import { clearPendingJob, getPendingJob, type PendingJob } from '@/lib/job-store';
import { clearReportMedia, saveReportMedia } from '@/lib/report-media';
import { saveReport } from '@/lib/report-storage';
import { PHOTO_TYPE_LABELS } from '@/shared/dimensions';
import { createDemoReport } from '@/shared/demo-report';

interface RunError {
  message: string;
  code: string;
  retryable: boolean;
}

function abortableDelay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

function AnalyzingTopBar({ onBack, backLabel = '取消并返回' }: { onBack?: () => void; backLabel?: string }) {
  return (
    <div className="shell relative flex h-16 items-center justify-between gap-4 border-b border-white/10 md:h-[72px]">
      <div className="flex items-center gap-3">
        <span className="relative grid h-9 w-9 shrink-0 place-items-center border border-gold/70 bg-ink-soft">
          <span className="font-serif text-[20px] font-medium leading-none text-gold-light">鳌</span>
        </span>
        <div className="flex flex-col gap-1">
          <span className="whitespace-nowrap text-[12px] font-semibold leading-none tracking-[0.24em] text-paper">
            月老鳌烨
          </span>
          <span className="whitespace-nowrap font-mono text-[8px] uppercase leading-none tracking-[0.15em] text-paper/40">
            颜值研究所 · Analysis in progress
          </span>
        </div>
      </div>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[11px] tracking-[0.06em] text-paper/55 transition-colors hover:text-paper"
        >
          <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
          {backLabel}
        </button>
      )}
    </div>
  );
}

function AnalyzingBackdrop() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
    </>
  );
}

function MissingJob() {
  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      <AnalyzingBackdrop />
      <AnalyzingTopBar />
      <main className="shell relative flex flex-1 items-center justify-center py-16">
        <div className="w-full max-w-lg border border-white/10 bg-white/[0.025] p-8 text-center md:p-10">
          <span className="mx-auto grid h-12 w-12 place-items-center border border-white/15 text-gold-light">
            <AlertCircle size={22} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.2em] text-gold-light/65">
            Analysis task missing
          </p>
          <h1 className="mt-3 font-serif text-[2.3rem] leading-tight text-paper">分析任务不在这里</h1>
          <p className="mt-4 text-[13px] leading-7 text-paper/55">
            出于隐私考虑，待分析照片只保留在内存中。刷新页面或重新打开后，任务会消失，需要重新选择照片。
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/upload" className="btn-paper">
              重新上传照片
              <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
            </Link>
            <Link to="/report/demo" className="btn-ghost-light">
              查看示例报告
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AnalyzingPage() {
  const navigate = useNavigate();
  const [job] = useState<PendingJob | null>(() => getPendingJob());
  const [attempt, setAttempt] = useState(0);
  const [runError, setRunError] = useState<RunError | null>(null);
  const [running, setRunning] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  const isAi = job?.service.mode === 'ai';
  const isDemo = Boolean(job) && !isAi;

  const steps = useMemo(() => {
    if (isAi) {
      return [
        { title: '提交照片', description: '已在本机压缩，通过 HTTPS 发送到本站服务端。' },
        { title: '模型阅读', description: '多模态模型按八维框架阅读可见线索并评分。' },
        {
          title: '整理与清理',
          description: '校验结构、计算总分与定位；预览仅留在本机内存，供实验室互动使用，刷新或清除即释放。',
        },
      ];
    }
    return [
      { title: '确认模式', description: '未连接真实 AI，照片不会上传给任何模型。' },
      { title: '整理示例', description: '调用内置的固定虚构示例报告。' },
      { title: '明确标注', description: '在报告中持续显示“演示模式”，不冒充照片分析。' },
    ];
  }, [isAi]);

  useEffect(() => {
    if (!job || runError) return;
    let cancelled = false;
    const controller = new AbortController();
    setRunning(true);
    setElapsed(0);

    const timer = window.setInterval(() => {
      if (!cancelled) setElapsed((value) => value + 1);
    }, 1000);

    const run = async () => {
      try {
        let report;
        if (job.service.mode === 'demo') {
          await abortableDelay(1500, controller.signal);
          if (cancelled) return;
          report = createDemoReport({ photosAnalyzed: job.images.length });
        } else {
          if (!job.request) {
            throw new AnalysisError('MISSING_REQUEST', '分析请求数据不完整，请返回重新上传照片。', false);
          }
          report = await requestAnalysis(job.request, controller.signal);
        }
        if (cancelled) return;

        if (report.mode === 'demo') {
          clearReportMedia();
          clearPendingJob(true);
          navigate('/report/demo', { replace: true });
          return;
        }

        saveReport(report);
        // 真实报告的五官放大镜与一键上镜需要预览图：把 object URL 的所有权转给内存 media store，
        // 仍然不写入任何浏览器持久化存储或服务器文件。
        saveReportMedia(report.id, job.images);
        clearPendingJob(false);
        navigate(`/report/${report.id}`, { replace: true });
      } catch (error) {
        if (cancelled) return;
        if (error instanceof AnalysisError) {
          if (error.code === 'CANCELLED') return;
          setRunError({ message: error.message, code: error.code, retryable: error.retryable });
        } else if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        } else {
          setRunError({
            message: '分析过程中出现未预期错误，请稍后重试。',
            code: 'UNKNOWN_ERROR',
            retryable: true,
          });
        }
        setRunning(false);
      } finally {
        window.clearInterval(timer);
      }
    };

    void run();
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      controller.abort();
    };
    // 仅当重试次数变化时重新发起；job 在本次页面生命周期内不变。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, navigate, job]);

  if (!job) return <MissingJob />;

  const firstImage = job.images[0];
  const isRunning = running && !runError;

  const handleBack = () => navigate('/upload');

  const handleRetry = () => {
    setRunError(null);
    setRunning(true);
    setAttempt((value) => value + 1);
  };

  const handleDemoInstead = () => {
    clearPendingJob(true);
    navigate('/report/demo');
  };

  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      <AnalyzingBackdrop />
      <AnalyzingTopBar onBack={isRunning ? handleBack : undefined} />

      <main className="shell relative grid flex-1 items-center gap-10 py-10 md:py-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="relative mx-auto w-full max-w-[410px]">
            <div className="pointer-events-none absolute -inset-4 border border-white/[0.06]" aria-hidden="true" />
            <div className="relative border border-white/10 bg-[#151411] p-3 shadow-lift">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#0C0B09]">
                <img
                  src={firstImage.previewUrl}
                  alt="待分析照片预览，仅保存在本机"
                  className={clsx('h-full w-full object-contain', isDemo ? 'opacity-55' : 'opacity-90')}
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-ink/15"
                  aria-hidden="true"
                />
                {isAi ? (
                  <>
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gold-light shadow-[0_0_20px_rgba(226,200,150,0.75)] scan-line"
                      aria-hidden="true"
                    />
                    <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 border border-gold/40 bg-ink/70 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-gold-light backdrop-blur-sm">
                      <span className="pulse-dot h-1 w-1 rounded-full bg-gold-light" />
                      AI Vision · Analyzing
                    </span>
                  </>
                ) : (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="border border-gold/35 bg-ink/80 px-4 py-3 text-center backdrop-blur-sm">
                      <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-gold-light/70">
                        Demo · No Image Analysis
                      </p>
                      <p className="mt-1.5 text-[12px] tracking-wide text-paper/75">未进行图像分析</p>
                    </div>
                  </div>
                )}
                <span className="pointer-events-none absolute bottom-4 left-4 border border-white/15 bg-ink/70 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-paper/55 backdrop-blur-sm">
                  01 / {String(job.images.length).padStart(2, '0')} · Local preview
                </span>
              </div>

              {job.images.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {job.images.map((image, index) => (
                    <div
                      key={image.id}
                      className={clsx(
                        'relative aspect-square overflow-hidden border bg-ink-soft',
                        index === 0 ? 'border-gold/55' : 'border-white/10',
                      )}
                    >
                      {index > 0 && (
                        <img
                          src={image.previewUrl}
                          alt={`待分析照片 ${index + 1}`}
                          className="h-full w-full object-cover opacity-60"
                        />
                      )}
                      <span className="absolute inset-0 grid place-items-center bg-ink/35 font-mono text-[9px] tracking-[0.12em] text-paper/80">
                        0{index + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 px-1 pb-1 pt-3.5 font-mono text-[8px] uppercase tracking-[0.13em] text-paper/30">
                <span className="truncate">
                  {firstImage.width} × {firstImage.height} · {formatBytes(firstImage.size)}
                </span>
                <span className="shrink-0">{PHOTO_TYPE_LABELS[firstImage.photoType]}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {runError ? (
            <div className="page-enter max-w-2xl" data-testid="analysis-error">
              <span className="inline-flex items-center gap-2 border border-gold/35 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-gold-light/80">
                <AlertCircle size={12} strokeWidth={1.7} aria-hidden="true" />
                Analysis not completed
              </span>
              <h1 className="mt-6 font-serif text-[clamp(2.6rem,4.6vw,4.2rem)] leading-[1.1] tracking-[-0.03em] text-paper">
                这次分析
                <br />
                <span className="text-gold-light">没有完成。</span>
              </h1>
              <p className="mt-6 max-w-xl border-l border-gold/45 pl-5 text-[14px] leading-8 text-paper/65" role="alert">
                {runError.message}
              </p>
              <p className="mt-4 max-w-xl text-[12px] leading-7 text-paper/40">
                错误代码：<span className="font-mono text-[11px] text-paper/55">{runError.code}</span>
                。系统没有自动切换成演示数据，因此你现在看到的不是任何虚假评分。
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {runError.retryable && (
                  <button type="button" onClick={handleRetry} className="btn-paper" data-testid="retry-analysis">
                    <RotateCcw size={15} strokeWidth={1.6} aria-hidden="true" />
                    再试一次
                  </button>
                )}
                <button type="button" onClick={handleBack} className="btn-ghost-light">
                  <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                  返回修改照片
                </button>
                <button
                  type="button"
                  onClick={handleDemoInstead}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 px-2 text-[12px] text-paper/50 underline decoration-white/20 underline-offset-4 transition-colors hover:text-gold-light"
                >
                  放弃本次照片并看示例报告
                  <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-8 flex max-w-xl items-start gap-2.5 border-t border-white/10 pt-5 text-[11px] leading-6 text-paper/35">
                <ShieldCheck size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-gold-light/55" aria-hidden="true" />
                照片仍只在当前页面内存中，没有写入数据库。返回修改照片不会丢失已选照片；刷新页面或关闭标签页后会清除。
              </div>
            </div>
          ) : (
            <div className="page-enter max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={clsx(
                    'inline-flex items-center gap-2 border px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.18em]',
                    isAi ? 'border-gold/40 text-gold-light/85' : 'border-white/20 text-paper/55',
                  )}
                >
                  <span
                    className={clsx(
                      'pulse-dot h-1.5 w-1.5 rounded-full',
                      isAi ? 'bg-gold-light' : 'bg-gold/60',
                    )}
                  />
                  {isAi ? 'Real AI Analysis' : 'Demo Mode · Fixed Example'}
                </span>
                {isAi && job.service.model && (
                  <span className="font-mono text-[9px] tracking-[0.08em] text-paper/30">
                    {job.service.model}
                  </span>
                )}
              </div>

              <h1
                className="mt-6 font-serif text-[clamp(2.7rem,4.9vw,4.5rem)] leading-[1.1] tracking-[-0.035em] text-paper"
                data-testid="analyzing-title"
              >
                {isAi ? (
                  <>
                    正在阅读照片里的
                    <br />
                    <span className="text-gold-light">可见线索。</span>
                  </>
                ) : (
                  <>
                    正在整理
                    <br />
                    <span className="text-gold-light">虚构示例报告。</span>
                  </>
                )}
              </h1>

              <p className="mt-6 max-w-xl text-[14px] leading-8 text-paper/55">
                {isAi
                  ? elapsed >= 120
                    ? '模型仍在排队或生成完整的 V2 报告。免费视觉模型高峰期通常需要 2–4 分钟，有时更久；已用时间会继续计时。超过 5 分钟或服务商限流时，页面会给出明确错误，不会把示例冒充真实结果。'
                    : '模型正在按八维框架阅读轮廓、五官、皮肤与照片呈现，并组织结构化报告。请不要关闭页面；完整报告通常需要 2–4 分钟（免费模型高峰期可能更久）。'
                  : '当前未连接真实 AI 服务。接下来的分数、排名与建议全部来自内置的固定虚构示例，与刚才选择的照片无关，不会发送给任何模型。'}
              </p>

              <div className="mt-8" role="progressbar" aria-label="分析进行中，无法精确估计剩余时间">
                <div className="h-px w-full overflow-hidden bg-white/10">
                  <div className="loading-shimmer h-full w-full" />
                </div>
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/35">
                  <span className="inline-flex items-center gap-2">
                    <LoaderCircle size={12} className="animate-spin" aria-hidden="true" />
                    {isDemo ? '整理示例中' : '分析进行中'} · 已用时 {formatElapsed(elapsed)}
                  </span>
                  <span>{isDemo ? '不会发送照片到 AI' : '请保持页面打开'}</span>
                </div>
              </div>

              <div className="mt-10 border-t border-white/10">
                {steps.map((step, index) => {
                  const done = index === 0;
                  const active = index === 1;
                  return (
                    <div key={step.title} className="grid grid-cols-[36px_1fr_auto] items-start gap-3 border-b border-white/10 py-4">
                      <span
                        className={clsx(
                          'font-mono text-[9px] leading-6',
                          done ? 'text-gold-light/80' : active ? 'text-paper/75' : 'text-paper/25',
                        )}
                      >
                        0{index + 1}
                      </span>
                      <div>
                        <p
                          className={clsx(
                            'text-[13px] font-medium tracking-[0.02em]',
                            done ? 'text-paper/80' : active ? 'text-paper' : 'text-paper/35',
                          )}
                        >
                          {step.title}
                        </p>
                        <p
                          className={clsx(
                            'mt-1 text-[11px] leading-6',
                            done ? 'text-paper/40' : active ? 'text-paper/50' : 'text-paper/25',
                          )}
                        >
                          {step.description}
                        </p>
                      </div>
                      <span
                        className={clsx(
                          'mt-0.5 inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em]',
                          done ? 'text-gold-light/65' : active ? 'text-gold-light/75' : 'text-paper/25',
                        )}
                      >
                        {done ? 'Done' : active ? 'Working' : 'Next'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-2 self-start text-[11px] tracking-[0.04em] text-paper/45 underline decoration-white/20 underline-offset-4 transition-colors hover:text-paper"
                >
                  <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
                  取消并返回修改照片
                </button>
                <div className="flex items-start gap-2 text-[10px] leading-5 text-paper/30">
                  <ShieldCheck size={13} strokeWidth={1.6} className="mt-0.5 shrink-0 text-gold-light/45" aria-hidden="true" />
                  <span>
                    {isDemo
                      ? '示例数据与照片无关；报告会持续标注“演示模式”。'
                      : '照片只用于本次 AI 请求；完成后预览仅留在本机内存供实验室互动，刷新、关闭或清除即释放。'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
