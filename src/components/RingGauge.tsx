import { useId, type CSSProperties } from 'react';
import { clsx } from 'clsx';
import { clampPercent } from '@/lib/format';

interface RingGaugeProps {
  score: number;
  max?: number;
  size?: number;
  decimals?: number;
  label?: string;
  sublabel?: string;
  animate?: boolean;
  showTicks?: boolean;
  strokeWidth?: number;
  className?: string;
}

const TICKS = Array.from({ length: 60 }, (_, index) => index);

export function RingGauge({
  score,
  max = 100,
  size = 280,
  decimals = 1,
  label = '评分',
  sublabel,
  animate = true,
  showTicks = true,
  strokeWidth = 4.5,
  className,
}: RingGaugeProps) {
  const rawId = useId();
  const gradientId = `gauge-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const percent = clampPercent((score / (max || 1)) * 100);
  const offset = 100 - percent;
  const radius = 94;
  const fontSize = Math.round(size * 0.265);
  const subFontSize = Math.max(9, Math.round(size * 0.039));

  const arcStyle = {
    '--gauge-offset': offset,
  } as CSSProperties;

  return (
    <div
      className={clsx('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label} ${score.toFixed(decimals)} / ${max}`}
    >
      <svg viewBox="0 0 240 240" className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff5ca8" />
            <stop offset="52%" stopColor="#ffc2e6" />
            <stop offset="100%" stopColor="#63dcff" />
          </linearGradient>
        </defs>

        {showTicks && (
          <g>
            {TICKS.map((index) => {
              const major = index % 5 === 0;
              const angle = ((index * 6 - 90) * Math.PI) / 180;
              const outer = 117;
              const inner = major ? 109.5 : 113.5;
              return (
                <line
                  key={index}
                  x1={120 + Math.cos(angle) * inner}
                  y1={120 + Math.sin(angle) * inner}
                  x2={120 + Math.cos(angle) * outer}
                  y2={120 + Math.sin(angle) * outer}
                  stroke="#ffb7dc"
                  strokeWidth={major ? 0.9 : 0.6}
                  opacity={major ? 0.55 : 0.22}
                />
              );
            })}
          </g>
        )}

        <circle cx="120" cy="120" r={radius} fill="none" stroke="#FFFFFF" strokeOpacity="0.09" strokeWidth={strokeWidth} />
        <circle
          cx="120"
          cy="120"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={offset}
          transform="rotate(-90 120 120)"
          className={animate ? 'gauge-progress' : undefined}
          style={animate ? arcStyle : undefined}
        />
        <circle cx="120" cy="120" r={radius - 13} fill="none" stroke="#FFFFFF" strokeOpacity="0.055" strokeWidth="0.6" />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-serif font-medium leading-[0.84] tracking-[-0.035em] text-paper"
          style={{ fontSize }}
        >
          {score.toFixed(decimals)}
        </span>
        <span
          className="mt-2 font-mono uppercase tracking-[0.18em] text-paper/45"
          style={{ fontSize: subFontSize }}
        >
          / {max}
        </span>
        {sublabel && (
          <span
            className="mt-2 font-mono uppercase tracking-[0.2em] text-gold-light/80"
            style={{ fontSize: Math.max(8, Math.round(size * 0.032)) }}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
