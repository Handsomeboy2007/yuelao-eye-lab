import { ArrowUpRight, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DemoBannerProps {
  context: 'report' | 'advice';
}

/** 必须在任何演示分数出现前就能被看到：明确说明数据为虚构示例，而非照片分析。 */
export function DemoBanner({ context }: DemoBannerProps) {
  return (
    <div
      data-testid="demo-banner"
      role="status"
      className="border-b border-gold-deep/25 bg-[#EDE3D1] text-ink"
    >
      <div className="shell flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 border border-gold-deep/50 px-2 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-gold-deep">
            <TriangleAlert size={11} strokeWidth={1.8} aria-hidden="true" />
            演示模式
          </span>
          <p className="text-[12px] leading-5 text-ash-dark md:text-[13px]">
            <strong className="font-semibold text-ink">
              {context === 'report'
                ? '以下评分、排名与建议均为固定虚构示例，并非对上传照片的真实分析。'
                : '以下行动建议来自虚构示例，并非针对上传照片的真实建议。'}
            </strong>{' '}
            当前未连接可用的多模态 AI 服务。
          </p>
        </div>
        <Link
          to="/methodology"
          className="inline-flex shrink-0 items-center gap-1 self-start text-[11px] font-medium text-gold-deep underline decoration-gold-deep/35 underline-offset-4 transition-colors hover:decoration-gold-deep sm:self-auto"
        >
          了解真实分析如何启用
          <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
