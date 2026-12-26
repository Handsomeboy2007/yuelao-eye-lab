import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <Link
      to="/"
      aria-label="月老鳌烨颜值研究所 · 返回首页"
      className={clsx('group inline-flex shrink-0 items-center gap-3 text-paper', className)}
    >
      <span className="relative grid h-10 w-10 shrink-0 place-items-center border border-gold/70 bg-ink-soft transition-colors duration-300 group-hover:border-gold-light">
        <span className="pointer-events-none absolute left-[3px] top-[3px] h-1.5 w-1.5 border-l border-t border-gold/50" />
        <span className="pointer-events-none absolute bottom-[3px] right-[3px] h-1.5 w-1.5 border-b border-r border-gold/50" />
        <span className="font-serif text-[23px] font-medium leading-none text-gold-light">鳌</span>
      </span>
      <span className="flex min-w-0 flex-col gap-[5px]">
        <span className="whitespace-nowrap text-[13px] font-semibold leading-none tracking-[0.26em] text-paper">
          月老鳌烨
        </span>
        <span className="hidden whitespace-nowrap font-mono text-[8px] uppercase leading-none tracking-[0.14em] text-paper/45 sm:block">
          颜值研究所 · Aesthetic Lab
        </span>
        <span className="whitespace-nowrap text-[10px] leading-none tracking-[0.2em] text-paper/50 sm:hidden">
          颜值研究所
        </span>
      </span>
    </Link>
  );
}
