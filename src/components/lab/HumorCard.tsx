import { MessageCircleHeart, Quote, Sparkles } from 'lucide-react';
import { PLAYFUL_BOUNDARY } from '@/shared/face-features';
import type { HumorCopy } from '@/shared/types';

interface HumorCardProps {
  humor: HumorCopy;
  isDemo: boolean;
}

export function HumorCard({ humor, isDemo }: HumorCardProps) {
  return (
    <article
      data-testid="humor-card"
      className="relative overflow-hidden rounded-[30px] border border-[#F2C9A6] bg-gradient-to-br from-[#FFF1D9] via-[#FFF8EB] to-[#FFF1E9] p-5 shadow-[0_18px_50px_rgba(134,86,47,0.10)] sm:p-7"
    >
      <div
        className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-[#FFD39B]/45 blur-2xl"
        aria-hidden="true"
      />
      <Quote
        size={84}
        strokeWidth={1.1}
        className="pointer-events-none absolute right-4 top-3 rotate-6 text-[#EDB17D]/25"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.17em] text-[#A8522F]">
            <MessageCircleHeart size={15} aria-hidden="true" />
            有梗点评 / 轻吐槽
          </p>
          <span className="rounded-full border border-[#D98C5D]/35 bg-white/55 px-2.5 py-1 text-[10px] text-[#915336]">
            只拿照片和造型开涮
          </span>
        </div>

        <h3 className="mt-4 max-w-2xl font-serif text-[clamp(1.9rem,3.2vw,2.8rem)] leading-[1.25] tracking-[-0.02em] text-[#33221B]">
          {humor.headline}
        </h3>

        <ol className="mt-6 space-y-4">
          {humor.lines.map((line, index) => (
            <li
              key={`${index}-${line.slice(0, 12)}`}
              data-testid="humor-line"
              className="grid grid-cols-[32px_1fr] gap-3 border-t border-[#6B3F27]/10 pt-4 text-[13px] leading-8 text-[#5C4334] sm:grid-cols-[40px_1fr] sm:gap-4"
            >
              <span className="inline-flex items-start gap-1 font-serif text-[1.45rem] leading-[1.35] text-[#C5744D]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p>{line}</p>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-col gap-2 border-t border-[#6B3F27]/10 pt-4 text-[10px] leading-6 text-[#8B6C57] sm:flex-row sm:items-start sm:gap-5">
          <p className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#8C573A]">
            <Sparkles size={12} aria-hidden="true" />
            {isDemo ? '示例文案 · 不对应你的照片' : 'AI 生成文案 · 仅供娱乐'}
          </p>
          <p>{PLAYFUL_BOUNDARY}</p>
        </div>
      </div>
    </article>
  );
}
