import { useState } from 'react';
import { LogOut, RotateCcw, Trophy, UserCheck, Volume2, VolumeX } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ScreenMode } from '../types';

interface TopBarProps {
  screen: ScreenMode;
  onToggleHallOfFame: () => void;
  favoritesCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReset: () => void;
  user: User | null;
  totalRoundsPlayed: number;
  onSignOut: () => void;
  onGoogleSignIn: () => void;
  authLoading: boolean;
}

export function TopBar({
  screen,
  onToggleHallOfFame,
  favoritesCount,
  soundEnabled,
  onToggleSound,
  onReset,
  user,
  totalRoundsPlayed,
  onSignOut,
  onGoogleSignIn,
  authLoading,
}: TopBarProps) {
  const [photoFailed, setPhotoFailed] = useState(false);

  const initials = (user?.displayName || user?.email || 'א')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="sticky top-0 z-30 bg-[#111111]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-5xl mx-auto px-4">
        {/* Main Header Row */}
        <header className="flex items-center justify-between gap-2 h-14 sm:h-16">
          <button
            type="button"
            onClick={() => {
              if (screen === 'HALL_OF_FAME') onToggleHallOfFame();
            }}
            className="text-base sm:text-xl font-extrabold text-[#FFD700] tracking-tight whitespace-nowrap shrink-0 cursor-pointer hover:text-[#ffe136] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] rounded-lg"
          >
            👑 מלך העקיצות
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleHallOfFame}
              aria-pressed={screen === 'HALL_OF_FAME'}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] ${
                screen === 'HALL_OF_FAME'
                  ? 'bg-[#FFD700] text-[#111111]'
                  : 'bg-[#1A1A1A] text-white border border-white/12 hover:border-[#FFD700]/60'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="hidden sm:inline">היכל העקיצות שלי</span>
              <span className="sm:hidden">ההיכל</span>
              <span className="tabular-nums opacity-85">({favoritesCount})</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'השתק צלילים' : 'הפעל צלילים'}
              title={soundEnabled ? 'השתק צלילים' : 'הפעל צלילים'}
              className="w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg bg-[#1A1A1A] border border-white/12 text-neutral-200 hover:border-[#FFD700]/60 hover:text-[#FFD700] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-neutral-500" />}
            </button>

            <button
              type="button"
              onClick={onReset}
              aria-label="איפוס סיבוב נוכחי"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[#1A1A1A] border border-white/12 text-neutral-200 text-xs sm:text-sm font-semibold hover:border-[#FF6D00]/70 hover:text-[#FF6D00] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>איפוס</span>
            </button>
          </div>
        </header>

        {/* Profile Sub-row */}
        <div className="flex items-center justify-between gap-3 py-2 border-t border-white/8 text-xs sm:text-sm">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-full overflow-hidden bg-[#241F14] border border-[#FFD700]/50 flex items-center justify-center shrink-0">
                  {user.photoURL && !photoFailed ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'תמונת פרופיל'}
                      referrerPolicy="no-referrer"
                      onError={() => setPhotoFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-bold text-[#FFD700]">{initials}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 min-w-0 text-neutral-300">
                  <span className="font-medium text-white truncate max-w-[140px] sm:max-w-[240px]">
                    {user.displayName || user.email}
                  </span>
                  <span aria-hidden="true" className="text-neutral-600">
                    ·
                  </span>
                  <span className="whitespace-nowrap shrink-0 tabular-nums text-neutral-400">
                    סה״כ סיבובים: <strong className="text-white">{totalRoundsPlayed}</strong>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-[#FF2E4C] transition-colors font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] rounded"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>התנתק</span>
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-neutral-300 min-w-0">
                <UserCheck className="w-4 h-4 text-[#FF6D00] shrink-0" />
                <span className="font-medium text-white whitespace-nowrap shrink-0">מצב אורח</span>
                <span aria-hidden="true" className="text-neutral-600">
                  ·
                </span>
                <span className="whitespace-nowrap shrink-0 tabular-nums text-neutral-400">
                  סה״כ סיבובים: <strong className="text-white">{totalRoundsPlayed}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onGoogleSignIn}
                disabled={authLoading}
                className="text-[#FFD700] hover:text-[#ffe136] transition-colors font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] rounded"
              >
                התחבר עם Google
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
