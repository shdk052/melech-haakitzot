import { useEffect, useRef, useState } from 'react';
import { Bookmark, BookmarkCheck, Check, Copy, Mic, ShieldAlert } from 'lucide-react';
import type { ChatMessage, FavoriteRoast } from '../types';
import { INTENSITY_META } from '../types';
import { findSavedFavoriteId } from '../utils/roastLogic';

interface ChatArenaProps {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  favorites: FavoriteRoast[];
  onToggleFavorite: (message: ChatMessage) => void;
  onDismissError: () => void;
}

export function ChatArena({
  messages,
  loading,
  error,
  favorites,
  onToggleFavorite,
  onDismissError,
}: ChatArenaProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // fallback for restricted clipboard contexts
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

  return (
    <section
      aria-label="זירת הקרב"
      className="flex-1 min-h-[280px] sm:min-h-[340px] max-h-[54vh] sm:max-h-[58vh] overflow-y-auto px-1 py-2 space-y-4 scroll-smooth"
    >
      {messages.length === 0 && !loading && !error && (
        <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-4 py-10">
          <div className="w-20 h-20 rounded-full overflow-hidden border border-[#FFD700]/45 bg-[#1A1A1A] mb-4 flex items-center justify-center">
            {!avatarFailed ? (
              <img
                src="/assets/images/roast_king_avatar_1798652470362.jpg"
                alt="מלך העקיצות"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Mic className="w-9 h-9 text-[#FFD700]" />
            )}
          </div>
          <h3 className="text-xl font-bold text-white mb-2">המיקרופון פתוח, הבמה שלך</h3>
          <p className="text-sm text-neutral-400 max-w-md leading-relaxed">
            ספר על עצמך משפט, בחר אחת מההצעות המהירות למטה או לחץ על הקובייה — ומלך העקיצות כבר
            יטפל בשאר.
          </p>
        </div>
      )}

      {messages.map((msg) => {
        if (msg.role === 'player') {
          return (
            <div key={msg.id} className="flex justify-start animate-roast-in">
              <div className="max-w-[85%] sm:max-w-[72%] bg-[#241F14] border border-[#FFD700]/25 rounded-2xl rounded-tr-sm px-4 py-3">
                <div className="text-[11px] font-medium text-[#FFD700]/85 mb-1">אתה</div>
                <p className="text-[15px] text-white leading-relaxed whitespace-pre-wrap break-words">
                  {msg.text}
                </p>
              </div>
            </div>
          );
        }

        const savedId = findSavedFavoriteId(favorites, msg.text, msg.playerPrompt || '');
        const isSaved = Boolean(savedId);
        const isCopied = copiedId === msg.id;
        const burn = msg.burnScore ?? 50;
        const points = msg.playerPoints ?? 10;

        return (
          <div key={msg.id} className="flex justify-end animate-roast-in">
            <div className="w-full max-w-[92%] sm:max-w-[78%] flex items-start gap-3">
              <div className="flex-1 bg-[#1A1A1A] border border-white/12 rounded-2xl rounded-tl-sm px-4 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <span className="font-bold text-[#FFD700]">מלך העקיצות</span>
                    <span aria-hidden="true">·</span>
                    <span>{INTENSITY_META[msg.intensity].shortLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`tabular-nums font-semibold ${
                        burn >= 85
                          ? 'text-[#FF2E4C]'
                          : burn >= 65
                            ? 'text-[#FF6D00]'
                            : 'text-[#FFD700]'
                      }`}
                    >
                      חום {burn}%
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-white font-semibold">+{points} נק׳</span>
                  </div>
                </div>

                <p className="text-[15px] sm:text-base text-white leading-relaxed whitespace-pre-wrap break-words mb-3">
                  {msg.text}
                </p>

                <div className="flex items-center gap-2 pt-2 border-t border-white/8">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.text)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-200 hover:text-white bg-[#111111] border border-white/10 hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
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
                    onClick={() => onToggleFavorite(msg)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] ${
                      isSaved
                        ? 'bg-[#FFD700]/15 text-[#FFD700] border border-[#FFD700]/45 hover:bg-[#FFD700]/22'
                        : 'bg-[#111111] text-neutral-200 border border-white/10 hover:border-[#FFD700]/60 hover:text-[#FFD700]'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>נשמר בהיכל</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5 shrink-0" />
                        <span>שמור להיכל</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="hidden sm:flex w-10 h-10 rounded-full overflow-hidden border border-[#FFD700]/50 bg-[#1A1A1A] shrink-0 items-center justify-center">
                {!avatarFailed ? (
                  <img
                    src="/assets/images/roast_king_avatar_1798652470362.jpg"
                    alt="מלך העקיצות"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Mic className="w-5 h-5 text-[#FFD700]" />
                )}
              </div>
            </div>
          </div>
        );
      })}

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="flex justify-end animate-roast-in"
        >
          <div className="inline-flex items-center gap-3 bg-[#1A1A1A] border border-[#FFD700]/30 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-[#FFD700] font-medium">
            <Mic className="w-4 h-4 shrink-0" />
            <span>מלך העקיצות חושב על עקיצה...</span>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 bg-[#FF2E4C]/12 border border-[#FF2E4C]/40 rounded-xl px-4 py-3 text-sm text-[#ffadb9]"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#FF2E4C]" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="text-xs font-semibold text-white/80 hover:text-white underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            סגור
          </button>
        </div>
      )}

      <div ref={bottomRef} />
    </section>
  );
}
