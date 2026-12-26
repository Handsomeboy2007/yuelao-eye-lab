import { clampPercent, trimScore } from '@/lib/format';
import type { ScoreDimension } from '@/shared/types';

interface DimensionCardProps {
  dimension: ScoreDimension;
  index: number;
}

export function DimensionCard({ dimension, index }: DimensionCardProps) {
  const percent = clampPercent((dimension.score / dimension.max) * 100);

  return (
    <article
      data-dimension-card
      className="flex h-full flex-col border border-ink/15 bg-paper-light p-6 md:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/70">
            Dimension {String(index + 1).padStart(2, '0')}
          </p>
          <h3 className="mt-2 text-[20px] font-semibold leading-snug tracking-[0.01em] text-ink">
            {dimension.name}
          </h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-serif text-[2.5rem] leading-none text-ink">
            {trimScore(dimension.score)}
            <span className="ml-1 font-sans text-[11px] text-ash">/ {dimension.max}</span>
          </p>
          <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-ash/65">
            {Math.round(percent)}% of max
          </p>
        </div>
      </div>

      <div className="mt-4 h-px w-full bg-ink/10">
        <div className="h-px bg-gold-deep" style={{ width: `${percent}%` }} />
      </div>

      <div className="mt-5">
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ash/70">评分理由</p>
        <p className="mt-2 text-[13px] leading-7 text-ash-dark">{dimension.reason}</p>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-gold-deep/75">优势</p>
          <ul className="mt-2.5 space-y-1.5">
            {dimension.strengths.map((item) => (
              <li key={item} className="flex gap-2.5 text-[12px] leading-6 text-ash-dark">
                <span className="mt-[9px] h-1 w-1 shrink-0 bg-gold-deep/75" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ash/75">相对不足</p>
          <ul className="mt-2.5 space-y-1.5">
            {dimension.weaknesses.map((item) => (
              <li key={item} className="flex gap-2.5 text-[12px] leading-6 text-ash-dark">
                <span className="mt-[9px] h-1 w-1 shrink-0 bg-ink/35" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 border-t border-ink/10 pt-4">
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ash/65">改善方向</p>
        <p className="mt-2 text-[12px] leading-7 text-ash-dark">{dimension.improvement}</p>
      </div>
    </article>
  );
}
