import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ReportMissingProps {
  kind: 'report' | 'advice' | 'lab';
}

export function ReportMissing({ kind }: ReportMissingProps) {
  const isAdvice = kind === 'advice';
  const isLab = kind === 'lab';
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 noise-layer" aria-hidden="true" />
      <div className="shell relative flex min-h-[72vh] flex-col items-start justify-center py-20 md:py-28">
        <div className="flex items-center gap-3">
          <span className="grid h-7 w-7 place-items-center border border-gold/45 text-gold-light">
            <ShieldCheck size={14} strokeWidth={1.6} aria-hidden="true" />
          </span>
          <span className="eyebrow text-gold-light/70">Report unavailable</span>
        </div>
        <h1 className="mt-6 font-serif text-[clamp(2.8rem,5.5vw,5rem)] leading-[1.08] tracking-[-0.035em] text-paper">
          {isLab ? '这间颜值实验室' : `这份${isAdvice ? '行动方案' : '报告'}`}
          <br />
          <span className="text-gold-light">已经不在本机了。</span>
        </h1>
        <p className="mt-6 max-w-2xl text-[14px] leading-8 text-paper/55">
          出于隐私，真实报告只保留在当前标签页的会话存储里。刷新、关闭标签页或清除数据后便无法恢复；服务器不保存报告，也无法替你找回。
          {isAdvice
            ? '请先重新分析，或直接查看虚构示例行动方案。'
            : isLab
              ? '请重新上传照片开始一次新的分析，或直接逛逛虚构示例实验室。'
              : '请重新上传照片开始一次新的分析，或直接查看虚构示例报告。'}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/upload" className="btn-paper group">
            重新上传照片
            <ArrowRight
              size={15}
              strokeWidth={1.6}
              className="transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
          <Link
            to={isAdvice ? '/report/demo/advice' : isLab ? '/report/demo/lab' : '/report/demo'}
            className="btn-ghost-light"
          >
            {isAdvice ? '查看示例提升方案' : isLab ? '查看示例实验室' : '查看示例报告'}
          </Link>
        </div>
        <p className="mt-6 font-mono text-[8px] uppercase tracking-[0.16em] text-paper/25">
          Privacy by design · Reports are session-only
        </p>
      </div>
    </section>
  );
}
