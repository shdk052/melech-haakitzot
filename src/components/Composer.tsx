import type { KeyboardEvent } from 'react';
import { Dices } from 'lucide-react';
import { QUICK_STARTS } from '../types';
import { MAX_PLAYER_PROMPT_LENGTH } from '../utils/roastLogic';

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: (overrideText?: string) => void;
  onRandomPrompt: () => void;
  loading: boolean;
}

export function Composer({
  value,
  onChange,
  onSend,
  onRandomPrompt,
  loading,
}: ComposerProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!loading && value.trim()) {
        onSend();
      }
    }
  };

  return (
    <section
      aria-label="שליחת משפט לבמה"
      className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-3 sm:p-4 space-y-3"
    >
      {/* Quick-start prompt buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-neutral-400 whitespace-nowrap shrink-0">
          התחלה מהירה:
        </span>
        {QUICK_STARTS.map((starter) => (
          <button
            key={starter}
            type="button"
            disabled={loading}
            onClick={() => onSend(starter)}
            className="text-xs font-medium text-neutral-200 bg-[#111111] border border-white/12 hover:border-[#FFD700]/60 hover:text-[#FFD700] px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
          >
            {starter}
          </button>
        ))}
      </div>

      {/* Input + Action Row */}
      <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
        <div className="flex-1 min-w-0">
          <label htmlFor="roast-prompt-input" className="sr-only">
            כתוב משפט כדי לקבל עקיצה
          </label>
          <textarea
            id="roast-prompt-input"
            rows={1}
            maxLength={MAX_PLAYER_PROMPT_LENGTH}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            placeholder="זרוק לכאן משפט על עצמך, העבודה שלך או ההחלטה של היום..."
            className="w-full h-full min-h-[52px] max-h-[120px] resize-none bg-[#111111] text-white placeholder:text-neutral-500 border border-white/12 focus:border-[#FFD700] focus:outline-none rounded-xl px-4 py-3 text-sm sm:text-[15px] leading-relaxed disabled:opacity-60"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRandomPrompt}
            disabled={loading}
            aria-label="עקיצה אקראית"
            title="מלא משפט אקראי"
            className="min-h-[52px] min-w-[52px] inline-flex items-center justify-center rounded-xl bg-[#111111] border border-white/15 text-[#FFD700] hover:border-[#FFD700] hover:bg-[#241F14] transition-colors cursor-pointer disabled:opacity-50 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
          >
            <Dices className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onSend()}
            disabled={loading || !value.trim()}
            className="flex-1 sm:flex-initial min-h-[52px] inline-flex items-center justify-center gap-2 bg-[#FFD700] text-[#111111] font-extrabold text-sm sm:text-base px-5 py-2.5 rounded-xl hover:bg-[#ffe136] active:scale-[0.985] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
          >
            <span>שלח וקבל עקיצה 🔥</span>
          </button>
        </div>
      </div>
    </section>
  );
}
