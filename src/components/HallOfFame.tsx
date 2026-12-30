import { useState } from 'react';
import { ArrowRight, Check, Copy, Trash2, Trophy } from 'lucide-react';
import type { FavoriteRoast } from '../types';
import { INTENSITY_META } from '../types';

interface HallOfFameProps {
  favorites: FavoriteRoast[];
  highScore: number;
  totalRoundsPlayed: number;
  onDelete: (id: string) => void;
  onBackToArena: () => void;
}

export function HallOfFame({
  favorites,
  highScore,
  totalRoundsPlayed,
  onDelete,
  onBackToArena,
}: HallOfFameProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
        setCopiedId(id);
        window.setTimeout(() => {
          setCopiedId((prev) => (prev === id ? null : prev));
        }, 1800);
      } finally {
        document.body.removeChild(el);
      }
    }
  };

  const formatDate = (ms: number) => {
    try {
      return new Intl.DateTimeFormat('he-IL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(ms));
    } catch {
      return '';
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-roast-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-[#FFD700] shrink-0" />
            <span>היכל העקיצות שלי</span>
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            כל הפאנצ׳ים השווים ששמרת מהמופע במקום אחד
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToArena}
          className="inline-flex items-center gap-2 bg-[#1A1A1A] border border-white/15 hover:border-[#FFD700]/60 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
        >
          <ArrowRight className="w-4 h-4 text-[#FFD700]" />
          <span>חזרה לזירה</span>
        </button>
      </div>

      {/* Personal Stats Summary */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-4">
          <div className="text-xs text-neutral-400 mb-1">שיא אישי</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#FFD700] tabular-nums">
            {highScore}
          </div>
        </div>
        <div className="bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-4">
          <div className="text-xs text-neutral-400 mb-1">סה״כ סיבובים</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
            {totalRoundsPlayed}
          </div>
        </div>
        <div className="bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-4">
          <div className="text-xs text-neutral-400 mb-1">עקיצות שמורות</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#FF6D00] tabular-nums">
            {favorites.length}
          </div>
        </div>
      </div>

      {/* Favorites List */}
      {favorites.length === 0 ? (
        <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl px-6 py-14 text-center">
          <Trophy className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white mb-2">ההיכל עדיין ריק</h2>
          <p className="text-sm text-neutral-400 max-w-sm mx-auto mb-6">
            ברגע שמלך העקיצות יוריד עליך פאנץ׳ ששווה מסגור, לחץ על ״שמור להיכל״ והוא יחכה לך כאן.
          </p>
          <button
            type="button"
            onClick={onBackToArena}
            className="bg-[#FFD700] text-[#111111] font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-[#ffe136] transition-colors cursor-pointer"
          >
            יאללה לבמה
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {favorites.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#FFD700]">
                      {INTENSITY_META[item.intensity].label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`tabular-nums font-semibold ${
                        item.burnScore >= 85
                          ? 'text-[#FF2E4C]'
                          : item.burnScore >= 65
                            ? 'text-[#FF6D00]'
                            : 'text-[#FFD700]'
                      }`}
                    >
                      חום {item.burnScore}%
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-white font-semibold">
                      +{item.playerPoints} נק׳
                    </span>
                  </div>
                  {item.createdAtMs > 0 && (
                    <span className="tabular-nums text-neutral-500">
                      {formatDate(item.createdAtMs)}
                    </span>
                  )}
                </div>

                <div className="text-xs sm:text-sm text-neutral-400 bg-[#241F14]/70 rounded-xl px-3.5 py-2">
                  <span className="text-[#FFD700]/80 font-medium">אתה: </span>
                  <span>{item.playerPrompt}</span>
                </div>

                <p className="text-base sm:text-lg text-white font-medium leading-relaxed whitespace-pre-wrap break-words">
                  {item.roastText}
                </p>

                <div className="flex items-center gap-2 pt-2 border-t border-white/8">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.roastText)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-200 hover:text-white bg-[#111111] border border-white/10 hover:border-white/25 transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#FFD700]" />
                        <span className="text-[#FFD700]">הועתק</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>העתק</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`מחק עקיצה: ${item.playerPrompt}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#ff99a8] hover:text-white bg-[#111111] border border-[#FF2E4C]/25 hover:border-[#FF2E4C] hover:bg-[#FF2E4C]/20 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>מחק</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
