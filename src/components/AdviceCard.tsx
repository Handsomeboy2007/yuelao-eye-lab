import { clsx } from 'clsx';
import type { AdviceItem } from '@/shared/types';

interface AdviceCardProps {
  advice: AdviceItem;
  index: number;
}

const PRIORITY_CLASS: Record<AdviceItem['priority'], string> = {
  高: 'border-ink bg-ink text-paper',
  中: 'border-gold-deep/50 bg-gold-deep/[0.06] text-gold-deep',
  低: 'border-ink/15 text-ash-dark',
};

const COST_FILLED: Record<AdviceItem['cost'], number> = { 低: 1, 中: 2, 高: 3 };

export function AdviceCard({ advice, index }: AdviceCardProps) {
  const filled = COST_FILLED[advice.cost];

  return (
    <article
      data-advice-card
      data-priority={advice.priority}
      data-cost={advice.cost}
      className="border border-ink/15 bg-paper-light"
    >
      <div className="flex flex-col gap-4 border-b border-ink/10 p-6 md:flex-row md:items-start md:justify-between md:gap-8 md:p-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold-deep/80">
              Advice {String(index + 1).padStart(2, '0')} / {advice.categoryLabel}
            </span>
            <span className="h-1 w-1 rotate-45 bg-ink/20" aria-hidden="true" />
            <span className="font-mono text-[8px] uppercase tracking-[0.17em] text-ash/65">
              {advice.category}
            </span>
          </div>
          <h3 className="mt-3 font-serif text-[clamp(1.55rem,2.35vw,2.1rem)] leading-[1.32] tracking-[-0.015em] text-ink">
            {advice.title}
          </h3>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 md:flex-col md:items-end">
          <span
            className={clsx(
              'inline-flex items-center gap-2 border px-3 py-1.5 text-[10px] font-medium tracking-[0.06em]',
              PRIORITY_CLASS[advice.priority],
            )}
          >
            <span
              className={clsx(
                'h-1 w-1 rounded-full',
                advice.priority === '高' ? 'bg-gold-light' : advice.priority === '中' ? 'bg-gold-deep' : 'bg-ash',
              )}
              aria-hidden="true"
            />
            优先级 · {advice.priority}
          </span>
          <span className="inline-flex items-center gap-2.5 border border-ink/15 px-3 py-1.5 text-[10px] text-ash-dark">
            费用 · {advice.cost}
            <span className="flex items-end gap-[2px]" aria-hidden="true">
              {[1, 2, 3].map((bar) => (
                <span
                  key={bar}
                  className={clsx(
                    'w-[3px]',
                    bar === 1 ? 'h-[5px]' : bar === 2 ? 'h-[8px]' : 'h-[11px]',
                    bar <= filled ? 'bg-gold-deep' : 'bg-ink/15',
                  )}
                />
              ))}
            </span>
          </span>
        </div>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-12 md:gap-7 md:p-8">
        <div className="md:col-span-4">
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ash/70">为什么需要改善</p>
          <p className="mt-2.5 text-[13px] leading-7 text-ash-dark">{advice.why}</p>
        </div>

        <div className="md:col-span-5">
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-gold-deep/80">具体怎么做</p>
          <ol className="mt-3 space-y-3.5">
            {advice.how.map((step, stepIndex) => (
              <li key={step} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center border border-ink/15 font-mono text-[9px] text-gold-deep">
                  {stepIndex + 1}
                </span>
                <span className="text-[13px] leading-7 text-ash-dark">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="md:col-span-3 md:border-l md:border-ink/10 md:pl-6">
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ash/70">预期改善效果</p>
          <p className="mt-2.5 text-[13px] leading-7 text-ash-dark">{advice.effect}</p>
          <p className="mt-4 border-t border-ink/10 pt-3 text-[10px] leading-5 text-ash-light">
            效果因个人基础、执行力与拍摄条件而异，不作结果承诺。
          </p>
        </div>
      </div>
    </article>
  );
}
