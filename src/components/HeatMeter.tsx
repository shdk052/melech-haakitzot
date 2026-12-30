import { Flame } from 'lucide-react';
import { getCrowdReaction } from '../utils/roastLogic';

interface HeatMeterProps {
  burnScore: number;
}

export function HeatMeter({ burnScore }: HeatMeterProps) {
  const safeScore = Math.max(0, Math.min(100, Math.round(burnScore)));
  const { headline, tier } = getCrowdReaction(safeScore);

  const scoreColor =
    tier === 'ON_FIRE'
      ? 'text-[#FF2E4C]'
      : tier === 'HOT'
        ? 'text-[#FF6D00]'
        : tier === 'WARM'
          ? 'text-[#FFD700]'
          : 'text-neutral-300';

  const barGradient =
    tier === 'ON_FIRE'
      ? 'linear-gradient(270deg, #FFD700 0%, #FF6D00 45%, #FF2E4C 100%)'
      : tier === 'HOT'
        ? 'linear-gradient(270deg, #FFD700 0%, #FF6D00 75%, #FF2E4C 100%)'
        : 'linear-gradient(270deg, #FFD700 0%, #FF6D00 100%)';

  return (
    <section
      aria-label="מד חום העקיצה של הקהל"
      className="bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3.5"
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Flame className={`w-4 h-4 shrink-0 ${scoreColor}`} />
          <h2 className="text-sm font-bold text-white whitespace-nowrap shrink-0">
            מד חום העקיצה של הקהל
          </h2>
          <span aria-hidden="true" className="hidden sm:inline text-neutral-600">
            ·
          </span>
          <span className="hidden sm:inline text-xs text-neutral-300 truncate">{headline}</span>
        </div>

        <span
          data-testid="burn-score-value"
          className={`text-sm sm:text-base font-extrabold tabular-nums whitespace-nowrap shrink-0 ${scoreColor}`}
        >
          {safeScore}%
        </span>
      </div>

      {/* Compositor-only scaleX bar anchored right-to-left */}
      <div className="relative h-3 w-full rounded-full bg-[#111111] border border-white/8 overflow-hidden">
        <div
          className="h-full w-full origin-right transition-transform duration-500 ease-out rounded-full"
          style={{
            transform: `scaleX(${safeScore / 100})`,
            background: barGradient,
          }}
        />
        {safeScore >= 85 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-transparent via-white/25 to-transparent animate-heat-shimmer"
          />
        )}
      </div>

      <p className="sm:hidden mt-2 text-xs text-neutral-300">{headline}</p>
    </section>
  );
}
