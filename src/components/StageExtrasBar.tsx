import { Flame, Sparkles } from 'lucide-react';
import {
  getStageRank,
  getStreakLabel,
  PERSONA_BY_ID,
  PERSONA_LIST,
  type ComedianPersona,
} from '../utils/stageExtras';

interface StageExtrasBarProps {
  persona: ComedianPersona;
  onSelectPersona: (persona: ComedianPersona) => void;
  sessionScore: number;
  streak: number;
  disabled?: boolean;
}

export function StageExtrasBar({
  persona,
  onSelectPersona,
  sessionScore,
  streak,
  disabled,
}: StageExtrasBarProps) {
  const rank = getStageRank(sessionScore);
  const streakLabel = getStreakLabel(streak);
  const activePersona = PERSONA_BY_ID[persona];

  return (
    <section
      aria-label="דמות קומיקאי ודרגת במה"
      className="bg-[#1A1A1A] border border-white/10 rounded-xl px-3.5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
    >
      {/* Comedian Persona Selector */}
      <div className="flex flex-col gap-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
          <span className="font-semibold text-white whitespace-nowrap shrink-0">
            דמות על הבמה
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{activePersona.tagline}</span>
        </div>

        <div
          role="radiogroup"
          aria-label="בחירת דמות קומיקאי"
          className="flex flex-wrap items-center gap-1.5"
        >
          {PERSONA_LIST.map((item) => {
            const isActive = item.id === persona;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                disabled={disabled}
                onClick={() => onSelectPersona(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] ${
                  isActive
                    ? 'bg-[#241F14] text-[#FFD700] border border-[#FFD700]/70'
                    : 'bg-[#111111] text-neutral-300 border border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Rank & Live Hot Streak */}
      <div className="lg:w-72 shrink-0 flex flex-col gap-1.5 pt-2 border-t border-white/8 lg:pt-0 lg:border-t-0 lg:border-r lg:pr-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />
            <span className="text-neutral-400 whitespace-nowrap">דרגה:</span>
            <span
              data-testid="stage-rank-title"
              className="font-bold text-white truncate"
            >
              {rank.title}
            </span>
          </div>

          {streakLabel && (
            <span
              data-testid="hot-streak-label"
              className="inline-flex items-center gap-1 text-[#FF6D00] font-bold whitespace-nowrap shrink-0 tabular-nums"
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              {streakLabel}
            </span>
          )}
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#111111] overflow-hidden">
          <div
            className="h-full w-full origin-right rounded-full transition-transform duration-500 ease-out"
            style={{
              transform: `scaleX(${rank.progress})`,
              background: 'linear-gradient(270deg, #FFD700 0%, #FF6D00 100%)',
            }}
          />
        </div>

        {rank.nextThreshold !== null ? (
          <div className="text-[11px] text-neutral-500 tabular-nums">
            עוד {Math.max(0, rank.nextThreshold - sessionScore)} נק׳ לדרגה הבאה
          </div>
        ) : (
          <div className="text-[11px] text-[#FFD700] font-medium">
            הגעת לשיא הבמה של המועדון
          </div>
        )}
      </div>
    </section>
  );
}
