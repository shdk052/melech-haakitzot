import { useState } from 'react';
import { Flame, Mic, ShieldAlert } from 'lucide-react';

interface WelcomeScreenProps {
  onGoogleSignIn: () => Promise<void>;
  onContinueAsGuest: () => void;
  authLoading: boolean;
  authError: string | null;
}

export function WelcomeScreen({
  onGoogleSignIn,
  onContinueAsGuest,
  authLoading,
  authError,
}: WelcomeScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <main className="relative min-h-screen w-full bg-[#111111] flex items-center justify-center overflow-hidden px-4 py-10">
      {/* Dark stand-up stage backdrop with measured contrast scrim */}
      {!imgFailed ? (
        <img
          src="/assets/images/stage_backdrop_1798652471284.jpg"
          alt="במת מועדון סטנדאפ אפל עם מיקרופון וזרקור זהב"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 25%, rgba(255, 215, 0, 0.16), transparent 50%), #111111',
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#111111]/75 via-[#111111]/70 to-[#111111]/95"
      />

      {/* Focused Stage Card */}
      <div className="relative z-10 w-full max-w-lg text-center animate-roast-in">
        <div className="mx-auto mb-6 w-28 h-28 rounded-full overflow-hidden border-2 border-[#FFD700]/70 bg-[#1A1A1A] shadow-[0_0_40px_rgba(255,215,0,0.18)] flex items-center justify-center">
          {!avatarFailed ? (
            <img
              src="/assets/images/roast_king_avatar_1798652470362.jpg"
              alt="סמל מלך העקיצות"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <Mic className="w-12 h-12 text-[#FFD700]" />
          )}
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-3 [text-wrap:balance]">
          👑 מלך העקיצות
        </h1>
        <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-md mx-auto mb-8">
          זרוק משפט לבמה וקבל עקיצה חדה בעברית ישראלית אמיתית. תמדוד כמה הקהל נדלק, תצבור ניקוד,
          ושמור את הרגעים הגדולים להיכל האישי שלך.
        </p>

        <div className="flex flex-col gap-3 max-w-sm mx-auto">
          <button
            type="button"
            onClick={onGoogleSignIn}
            disabled={authLoading}
            className="w-full min-h-[52px] inline-flex items-center justify-center gap-3 bg-[#FFD700] text-[#111111] font-bold text-base px-6 py-3.5 rounded-xl hover:bg-[#ffe136] active:scale-[0.985] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
          >
            <svg
              aria-hidden="true"
              className="w-5 h-5 shrink-0"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z" />
            </svg>
            <span>{authLoading ? 'מתחבר...' : 'התחבר עם Google'}</span>
          </button>

          <button
            type="button"
            onClick={onContinueAsGuest}
            disabled={authLoading}
            className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 bg-[#1A1A1A] text-white font-semibold text-base px-6 py-3.5 rounded-xl border border-white/15 hover:border-[#FFD700]/60 hover:bg-[#222222] active:scale-[0.985] transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
          >
            <Flame className="w-4 h-4 text-[#FF6D00] shrink-0" />
            <span>המשך כאורח</span>
          </button>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-5 max-w-sm mx-auto flex items-start gap-2.5 text-right bg-[#FF2E4C]/12 border border-[#FF2E4C]/40 rounded-xl px-4 py-3 text-sm text-[#ff99a8]"
          >
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#FF2E4C]" />
            <span>{authError}</span>
          </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-3 text-xs text-neutral-400">
          <span>3 רמות חריפות</span>
          <span aria-hidden="true">·</span>
          <span>מד חום קהל</span>
          <span aria-hidden="true">·</span>
          <span>היכל עקיצות אישי</span>
        </div>
      </div>
    </main>
  );
}
