import { Clapperboard, Sparkles, Star } from 'lucide-react';
import { clsx } from 'clsx';
import { VIBE_BOUNDARY, VIBE_KIND_LABELS } from '@/shared/face-features';
import type { VibeMatch } from '@/shared/types';

interface VibeSectionProps {
  matches: VibeMatch[];
}

const MATCH_STYLES = [
  {
    card: 'from-[#FFE8D2] via-[#FFF7ED] to-[#FFF3E6] border-[#F3C9A0]',
    badge: 'bg-[#FFF0DD] text-[#A65531] border-[#EDBD94]',
    bar: 'from-[#FFB37B] to-[#E6764E]',
  },
  {
    card: 'from-[#DFF6EC] via-[#F5FCF7] to-[#ECF8FF] border-[#A6DDCE]',
    badge: 'bg-[#E6FAF2] text-[#1F7569] border-[#93D4C5]',
    bar: 'from-[#77D7C1] to-[#2DA49C]',
  },
  {
    card: 'from-[#E9E4FF] via-[#F8F5FF] to-[#FFF1F5] border-[#C9B9EF]',
    badge: 'bg-[#F0EBFF] text-[#65509A] border-[#BDAEE6]',
    bar: 'from-[#B6A1EC] to-[#8770CC]',
  },
];

export function VibeSection({ matches }: VibeSectionProps) {
  return (
    <div data-testid="vibe-section">
      <div className="grid gap-4 md:grid-cols-3">
        {matches.map((match, index) => {
          const style = MATCH_STYLES[index % MATCH_STYLES.length];
          const isAnime = match.kind === 'anime';
          return (
            <article
              key={`${match.kind}-${match.name}`}
              data-testid="vibe-match-card"
              data-kind={match.kind}
              className={clsx(
                'relative flex flex-col overflow-hidden rounded-[28px] border bg-gradient-to-br p-5 shadow-[0_16px_44px_rgba(110,77,49,0.08)] sm:p-6',
                style.card,
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#6A5143]/70">
                  <Sparkles size={12} aria-hidden="true" />
                  Vibe 0{index + 1}
                </span>
                <span
                  className={clsx(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium',
                    style.badge,
                  )}
                >
                  {isAnime ? (
                    <Clapperboard size={11} aria-hidden="true" />
                  ) : (
                    <Star size={11} aria-hidden="true" />
                  )}
                  {VIBE_KIND_LABELS[match.kind]}
                </span>
              </div>

              <h3 className="mt-5 font-serif text-[clamp(2rem,3.4vw,2.8rem)] leading-none tracking-[-0.03em] text-[#2F211B]">
                {match.name}
              </h3>

              <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                  <p className="font-serif text-[3.5rem] leading-[0.83] tracking-[-0.045em] text-[#35251E]">
                    {match.match}
                    <span className="ml-0.5 align-baseline font-sans text-[15px] font-medium text-[#7E6453]">%</span>
                  </p>
                  <p className="mt-2 text-[10px] tracking-[0.06em] text-[#8C6F5B]">氛围联想指数 · 仅供娱乐</p>
                </div>
                <span className="mb-1 font-mono text-[9px] uppercase tracking-[0.15em] text-[#927A69]">
                  {isAnime ? 'ANIME VIBE' : 'STAR VIBE'}
                </span>
              </div>

              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/65">
                <div
                  className={clsx('h-full rounded-full bg-gradient-to-r', style.bar)}
                  style={{ width: `${match.match}%` }}
                />
              </div>

              <p className="mt-4 text-[12px] leading-7 text-[#5F483B]">{match.reason}</p>
              <p className="mt-4 border-t border-[#3A2A23]/10 pt-3 text-[10px] leading-5 text-[#917969]">
                {isAnime ? '虚构角色氛围参考' : '公众人物气质参考'} · 不代表本人或版权方认可
              </p>
            </article>
          );
        })}
      </div>
      <p className="mt-4 rounded-2xl border border-white/80 bg-white/55 px-4 py-3 text-[11px] leading-6 text-[#7D6656]">
        {VIBE_BOUNDARY}
      </p>
    </div>
  );
}
