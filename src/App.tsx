import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider, testConnection } from './firebase';
import {
  addUserFavorite,
  ensureAndLoadUserProfile,
  fetchUserFavorites,
  loadGuestFavorites,
  loadGuestStats,
  loadSavedPlayerName,
  loadSoundPreference,
  removeUserFavorite,
  saveGuestFavorites,
  saveGuestStats,
  savePlayerName,
  saveSoundPreference,
  syncUserStatsToFirestore,
} from './services/storageService';
import {
  INTENSITY_META,
  type ChatMessage,
  type FavoriteRoast,
  type Intensity,
  type ScreenMode,
} from './types';
import {
  buildConversationHistoryPayload,
  calculateUpdatedScores,
  findSavedFavoriteId,
  MAX_PLAYER_NAME_LENGTH,
  pickRandomPrompt,
  sanitizeFavoriteRoastInput,
  sanitizeRoastPayload,
} from './utils/roastLogic';
import {
  playClickSound,
  playDeleteSound,
  playRoastSound,
  playSaveSound,
  playSendSound,
} from './utils/sound';
import { WelcomeScreen } from './components/WelcomeScreen';
import { TopBar } from './components/TopBar';
import { HeatMeter } from './components/HeatMeter';
import { ChatArena } from './components/ChatArena';
import { Composer } from './components/Composer';
import { HallOfFame } from './components/HallOfFame';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StageExtrasBar } from './components/StageExtrasBar';
import { CrowdSoundboard } from './components/CrowdSoundboard';
import { StageFX, type FloatingFXItem } from './components/StageFX';
import {
  updateHotStreak,
  type ComedianPersona,
  type CrowdCue,
} from './utils/stageExtras';
import { playCrowdCueSound } from './utils/soundboard';

const INTENSITY_ORDER: Intensity[] = ['MILD', 'MEDIUM', 'SPICY'];

function RoastKingApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [screen, setScreen] = useState<ScreenMode>(() => {
    if (typeof window === 'undefined') return 'WELCOME';
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'ARENA' : 'WELCOME';
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundPreference());
  const [intensity, setIntensity] = useState<Intensity>('MEDIUM');
  const [playerName, setPlayerName] = useState<string>(() => loadSavedPlayerName());
  const [promptText, setPromptText] = useState('');

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [totalRoundsPlayed, setTotalRoundsPlayed] = useState(0);
  const [currentBurnScore, setCurrentBurnScore] = useState(0);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRoast[]>([]);
  const [loadingRoast, setLoadingRoast] = useState(false);
  const [arenaError, setArenaError] = useState<string | null>(null);

  // Additive stage extras state (personas, hot streak, crowd FX)
  const [persona, setPersona] = useState<ComedianPersona>('CLASSIC');
  const [hotStreak, setHotStreak] = useState(0);
  const [fxItems, setFxItems] = useState<FloatingFXItem[]>([]);

  const spawnFXBurst = useCallback((symbols: string[], count = 6) => {
    const batchId = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const nextItems: FloatingFXItem[] = Array.from({ length: count }, (_, idx) => ({
      id: `${batchId}_${idx}`,
      symbol: symbols[idx % symbols.length],
      leftPercent: 18 + Math.random() * 64,
      delayMs: idx * 70,
      durationMs: 1150 + Math.floor(Math.random() * 350),
      sizePx: 22 + Math.floor(Math.random() * 14),
    }));
    setFxItems((prev) => [...prev.slice(-14), ...nextItems]);
    window.setTimeout(() => {
      const ids = new Set(nextItems.map((i) => i.id));
      setFxItems((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1900);
  }, []);

  const handleTriggerCrowdCue = (cue: CrowdCue) => {
    playCrowdCueSound(cue.id, soundEnabled);
    spawnFXBurst([cue.emoji], 5);
  };

  const loadGuestState = useCallback(() => {
    const stats = loadGuestStats();
    setHighScore(stats.highScore);
    setTotalRoundsPlayed(stats.totalRoundsPlayed);
    setFavorites(loadGuestFavorites());
  }, []);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        setScreen((prev) => (prev === 'WELCOME' ? 'ARENA' : prev));
        try {
          const [profile, favs] = await Promise.all([
            ensureAndLoadUserProfile(nextUser),
            fetchUserFavorites(nextUser.uid),
          ]);
          setHighScore(profile.highScore);
          setTotalRoundsPlayed(profile.totalRoundsPlayed);
          setFavorites(favs);
          if (!loadSavedPlayerName() && profile.displayName) {
            setPlayerName(profile.displayName);
          }
        } catch (err) {
          console.error('Failed to sync user data from Firestore:', err);
          setArenaError('לא הצלחנו לטעון את הנתונים מהענן כרגע.');
        }
      } else {
        loadGuestState();
      }
    });

    return unsubscribe;
  }, [loadGuestState]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    playClickSound(soundEnabled);
    try {
      await signInWithPopup(auth, googleProvider);
      setScreen('ARENA');
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('התחברות בוטלה. אפשר לנסות שוב או להמשיך כאורח.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('הדפדפן חסם את חלון ההתחברות. אפשר חלונות קופצים או המשך כאורח.');
      } else {
        setAuthError('ההתחברות עם Google נכשלה. נסה שוב או המשך כאורח.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleContinueAsGuest = () => {
    playClickSound(soundEnabled);
    setAuthError(null);
    loadGuestState();
    setScreen('ARENA');
  };

  const handleSignOut = async () => {
    playClickSound(soundEnabled);
    try {
      await signOut(auth);
      setMessages([]);
      setRound(0);
      setScore(0);
      setCurrentBurnScore(0);
      setArenaError(null);
      setScreen('WELCOME');
    } catch {
      setArenaError('התנתקות נכשלה. נסה שוב.');
    }
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundPreference(next);
      if (next) playClickSound(true);
      return next;
    });
  };

  const handlePlayerNameChange = (value: string) => {
    const trimmed = value.slice(0, MAX_PLAYER_NAME_LENGTH);
    setPlayerName(trimmed);
    savePlayerName(trimmed);
  };

  const handleReset = () => {
    playClickSound(soundEnabled);
    setMessages([]);
    setRound(0);
    setScore(0);
    setCurrentBurnScore(0);
    setHotStreak(0);
    setPromptText('');
    setArenaError(null);
    setScreen('ARENA');
  };

  const handleRandomPrompt = () => {
    playClickSound(soundEnabled);
    const next = pickRandomPrompt(promptText);
    setPromptText(next);
  };

  const handleSend = async (overrideText?: string) => {
    const cleanPrompt = (overrideText ?? promptText).trim();
    if (!cleanPrompt || loadingRoast) return;

    setArenaError(null);
    playSendSound(soundEnabled);
    if (!overrideText) {
      setPromptText('');
    }

    const playerMsg: ChatMessage = {
      id: `p_${Date.now()}`,
      role: 'player',
      text: cleanPrompt,
      timestamp: Date.now(),
      intensity,
    };

    const historyPayload = buildConversationHistoryPayload(messages);
    setMessages((prev) => [...prev, playerMsg]);
    setLoadingRoast(true);

    try {
      const res = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: cleanPrompt,
          playerName: playerName.trim(),
          intensity,
          persona,
          history: historyPayload,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : 'שגיאה בקבלת עקיצה מהשרת. נסה שוב בעוד רגע.'
        );
      }

      const roastResult = sanitizeRoastPayload(data);

      const kingMsg: ChatMessage = {
        id: `k_${Date.now()}`,
        role: 'king',
        text: roastResult.roast,
        timestamp: Date.now(),
        intensity,
        burnScore: roastResult.burnScore,
        playerPoints: roastResult.playerPoints,
        playerPrompt: cleanPrompt,
      };

      setMessages((prev) => [...prev, kingMsg]);
      setCurrentBurnScore(roastResult.burnScore);
      setHotStreak((prev) => updateHotStreak(prev, roastResult.burnScore));
      playRoastSound(soundEnabled, roastResult.burnScore);
      if (roastResult.burnScore >= 85) {
        spawnFXBurst(['🔥', '👑', '💥'], 8);
      }

      const updated = calculateUpdatedScores({
        currentScore: score,
        highScore,
        currentRound: round,
        totalRoundsPlayed,
        earnedPoints: roastResult.playerPoints,
      });

      setScore(updated.nextScore);
      setHighScore(updated.nextHighScore);
      setRound(updated.nextRound);
      setTotalRoundsPlayed(updated.nextTotalRounds);

      if (user) {
        await syncUserStatsToFirestore({
          user,
          highScore: updated.nextHighScore,
          totalRoundsPlayed: updated.nextTotalRounds,
        });
      } else {
        saveGuestStats({
          highScore: updated.nextHighScore,
          totalRoundsPlayed: updated.nextTotalRounds,
        });
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'אירעה שגיאה לא צפויה. נסה שוב.';
      setArenaError(message);
    } finally {
      setLoadingRoast(false);
    }
  };

  const handleToggleFavorite = async (msg: ChatMessage) => {
    const promptRef = msg.playerPrompt || '';
    const existingId = findSavedFavoriteId(favorites, msg.text, promptRef);

    if (existingId) {
      playDeleteSound(soundEnabled);
      if (user) {
        try {
          await removeUserFavorite(user.uid, existingId);
          setFavorites((prev) => prev.filter((item) => item.id !== existingId));
        } catch {
          setArenaError('לא הצלחנו למחוק את העקיצה מההיכל.');
        }
      } else {
        const next = favorites.filter((item) => item.id !== existingId);
        setFavorites(next);
        saveGuestFavorites(next);
      }
      return;
    }

    playSaveSound(soundEnabled);
    const input = {
      roastText: msg.text,
      playerPrompt: promptRef || 'משפט מהבמה',
      burnScore: msg.burnScore ?? 50,
      playerPoints: msg.playerPoints ?? 10,
      intensity: msg.intensity,
    };

    if (user) {
      try {
        const created = await addUserFavorite(user.uid, input);
        setFavorites((prev) => [created, ...prev]);
      } catch {
        setArenaError('לא הצלחנו לשמור את העקיצה להיכל.');
      }
    } else {
      const clean = sanitizeFavoriteRoastInput(input);
      const localItem: FavoriteRoast = {
        id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        ...clean,
        createdAtMs: Date.now(),
      };
      const next = [localItem, ...favorites];
      setFavorites(next);
      saveGuestFavorites(next);
    }
  };

  const handleDeleteFavorite = async (id: string) => {
    playDeleteSound(soundEnabled);
    if (user) {
      try {
        await removeUserFavorite(user.uid, id);
        setFavorites((prev) => prev.filter((item) => item.id !== id));
      } catch {
        setArenaError('לא הצלחנו למחוק את העקיצה מההיכל.');
      }
    } else {
      const next = favorites.filter((item) => item.id !== id);
      setFavorites(next);
      saveGuestFavorites(next);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center text-[#FFD700] font-bold text-lg">
        מכינים את המיקרופון...
      </div>
    );
  }

  if (screen === 'WELCOME') {
    return (
      <WelcomeScreen
        onGoogleSignIn={handleGoogleSignIn}
        onContinueAsGuest={handleContinueAsGuest}
        authLoading={authLoading}
        authError={authError}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col">
      <StageFX items={fxItems} />
      <TopBar
        screen={screen}
        onToggleHallOfFame={() => {
          playClickSound(soundEnabled);
          setScreen((prev) => (prev === 'HALL_OF_FAME' ? 'ARENA' : 'HALL_OF_FAME'));
        }}
        favoritesCount={favorites.length}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onReset={handleReset}
        user={user}
        totalRoundsPlayed={totalRoundsPlayed}
        onSignOut={handleSignOut}
        onGoogleSignIn={handleGoogleSignIn}
        authLoading={authLoading}
      />

      {screen === 'HALL_OF_FAME' ? (
        <HallOfFame
          favorites={favorites}
          highScore={highScore}
          totalRoundsPlayed={totalRoundsPlayed}
          onDelete={handleDeleteFavorite}
          onBackToArena={() => {
            playClickSound(soundEnabled);
            setScreen('ARENA');
          }}
        />
      ) : (
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-4 sm:py-5 flex flex-col gap-3.5 sm:gap-4">
          {/* Scoreboard */}
          <section
            aria-label="לוח תוצאות"
            className="grid grid-cols-3 gap-2.5 sm:gap-4"
          >
            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl px-3 py-2.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
              <span className="text-xs sm:text-sm text-neutral-400">סיבוב</span>
              <span
                data-testid="round-value"
                className="text-xl sm:text-2xl font-extrabold text-white tabular-nums leading-none"
              >
                {round}
              </span>
            </div>

            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl px-3 py-2.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
              <span className="text-xs sm:text-sm text-neutral-400">ניקוד</span>
              <span
                data-testid="score-value"
                className="text-xl sm:text-2xl font-extrabold text-[#FF6D00] tabular-nums leading-none"
              >
                {score}
              </span>
            </div>

            <div className="bg-[#1A1A1A] border border-white/10 rounded-xl px-3 py-2.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
              <span className="text-xs sm:text-sm text-neutral-400">שיא אישי</span>
              <span
                data-testid="highscore-value"
                className="text-xl sm:text-2xl font-extrabold text-[#FFD700] tabular-nums leading-none"
              >
                {highScore}
              </span>
            </div>
          </section>

          {/* Controls: Intensity Selector + Optional Name */}
          <section
            aria-label="הגדרות סיבוב"
            className="flex flex-col md:flex-row items-stretch md:items-center gap-3"
          >
            <div
              role="radiogroup"
              aria-label="רמת חריפות"
              className="flex-1 grid grid-cols-3 gap-1.5 bg-[#1A1A1A] border border-white/10 p-1 rounded-xl"
            >
              {INTENSITY_ORDER.map((level) => {
                const active = intensity === level;
                const activeStyles =
                  level === 'SPICY'
                    ? 'bg-[#FF2E4C] text-white'
                    : level === 'MEDIUM'
                      ? 'bg-[#FF6D00] text-[#111111]'
                      : 'bg-[#FFD700] text-[#111111]';
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setIntensity(level);
                    }}
                    className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] ${
                      active
                        ? activeStyles
                        : 'text-neutral-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {INTENSITY_META[level].label}
                  </button>
                );
              })}
            </div>

            <div className="md:w-64 shrink-0">
              <label htmlFor="player-name-input" className="sr-only">
                השם שלך (אופציונלי)
              </label>
              <input
                id="player-name-input"
                type="text"
                maxLength={MAX_PLAYER_NAME_LENGTH}
                value={playerName}
                onChange={(e) => handlePlayerNameChange(e.target.value)}
                placeholder="השם שלך (אופציונלי)"
                className="w-full min-h-[48px] bg-[#1A1A1A] text-white placeholder:text-neutral-500 border border-white/10 focus:border-[#FFD700] focus:outline-none rounded-xl px-3.5 text-sm"
              />
            </div>
          </section>

          {/* Animated Crowd Heat Meter */}
          <HeatMeter burnScore={currentBurnScore} />

          {/* Additive Comedian Persona, Stage Rank & Hot Streak */}
          <StageExtrasBar
            persona={persona}
            onSelectPersona={(next) => {
              playClickSound(soundEnabled);
              setPersona(next);
            }}
            sessionScore={score}
            streak={hotStreak}
            disabled={loadingRoast}
          />

          {/* Scrollable Chat Arena */}
          <ChatArena
            messages={messages}
            loading={loadingRoast}
            error={arenaError}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onDismissError={() => setArenaError(null)}
          />

          {/* Live Crowd Soundboard */}
          <CrowdSoundboard onTriggerCue={handleTriggerCrowdCue} />

          {/* Bottom Composer */}
          <Composer
            value={promptText}
            onChange={setPromptText}
            onSend={handleSend}
            onRandomPrompt={handleRandomPrompt}
            loading={loadingRoast}
          />
        </main>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RoastKingApp />
    </ErrorBoundary>
  );
}
