import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <Link
      to="/"
      aria-label="测颜器 · 返回首页"
      className={clsx('group inline-flex shrink-0 items-center gap-3 text-paper', className)}
    >
      <span className="relative grid h-11 w-11 shrink-0 rotate-[-4deg] place-items-center rounded-[14px] border-2 border-white/80 bg-gradient-to-br from-[#ff5ca8] via-[#a268ff] to-[#56d8ff] shadow-[3px_3px_0_rgba(255,255,255,0.35)] transition-transform duration-300 group-hover:rotate-3">
        <span className="absolute -right-1.5 -top-2 text-[15px] leading-none text-[#ffe06a]" aria-hidden="true">✦</span>
        <span className="font-serif text-[23px] leading-none text-white drop-shadow-[0_2px_0_#251b52]">测</span>
      </span>
      <span className="flex min-w-0 flex-col gap-[5px]">
        <span className="whitespace-nowrap text-[17px] font-bold leading-none tracking-[0.14em] text-paper">
          测颜器
        </span>
        <span className="hidden whitespace-nowrap font-mono text-[8px] uppercase leading-none tracking-[0.14em] text-paper/45 sm:block">
          Anime Face Meter · 颜测中
        </span>
        <span className="whitespace-nowrap text-[10px] leading-none tracking-[0.2em] text-paper/50 sm:hidden">
          二次元颜测
        </span>
      </span>
    </Link>
  );
}
