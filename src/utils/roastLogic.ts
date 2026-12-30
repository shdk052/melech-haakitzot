import type { ChatMessage, FavoriteRoast, Intensity, RoastApiResponse } from '../types';
import { RANDOM_PROMPTS } from '../types';

export const MAX_PLAYER_PROMPT_LENGTH = 1000;
export const MAX_PLAYER_NAME_LENGTH = 120;
export const MAX_ROAST_TEXT_LENGTH = 2000;

export function clampBurnScore(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(1, Math.min(100, Math.round(value)));
}

export function clampPlayerPoints(value: number): number {
  if (!Number.isFinite(value)) return 10;
  return Math.max(5, Math.min(25, Math.round(value)));
}

export function normalizeIntensity(value: unknown): Intensity {
  if (value === 'MILD' || value === 'MEDIUM' || value === 'SPICY') {
    return value;
  }
  return 'MEDIUM';
}

export function sanitizeRoastPayload(raw: Partial<RoastApiResponse>): RoastApiResponse {
  const roastText = typeof raw.roast === 'string' ? raw.roast.trim().slice(0, MAX_ROAST_TEXT_LENGTH) : '';
  if (!roastText) {
    throw new Error('התשובה מהשרת הגיעה ללא טקסט עקיצה תקין.');
  }
  return {
    roast: roastText,
    burnScore: clampBurnScore(Number(raw.burnScore)),
    playerPoints: clampPlayerPoints(Number(raw.playerPoints)),
  };
}

export function getCrowdReaction(burnScore: number): {
  headline: string;
  tier: 'COLD' | 'WARM' | 'HOT' | 'ON_FIRE';
} {
  const score = Math.max(0, Math.min(100, Math.round(burnScore)));
  if (score === 0) {
    return { headline: 'הקהל מחכה לפתיחה שלך — זרוק משפט לבמה', tier: 'COLD' };
  }
  if (score < 35) {
    return { headline: 'צחוקים קלים בשורה הראשונה', tier: 'COLD' };
  }
  if (score < 65) {
    return { headline: 'המועדון מתחמם — שומעים "אוי ואבוי" מהצד', tier: 'WARM' };
  }
  if (score < 85) {
    return { headline: 'הקהל על הרגליים! זה כאב אפילו לנו', tier: 'HOT' };
  }
  return { headline: 'האולם בלהבות! תזמינו כיבוי אש לבמה', tier: 'ON_FIRE' };
}

export function calculateUpdatedScores(params: {
  currentScore: number;
  highScore: number;
  currentRound: number;
  totalRoundsPlayed: number;
  earnedPoints: number;
}): {
  nextScore: number;
  nextHighScore: number;
  nextRound: number;
  nextTotalRounds: number;
} {
  const safePoints = clampPlayerPoints(params.earnedPoints);
  const nextScore = Math.max(0, params.currentScore) + safePoints;
  const nextHighScore = Math.max(Math.max(0, params.highScore), nextScore);
  const nextRound = Math.max(0, params.currentRound) + 1;
  const nextTotalRounds = Math.max(0, params.totalRoundsPlayed) + 1;
  return {
    nextScore,
    nextHighScore,
    nextRound,
    nextTotalRounds,
  };
}

export function pickRandomPrompt(exclude?: string, rng: () => number = Math.random): string {
  const candidates = exclude
    ? RANDOM_PROMPTS.filter((prompt) => prompt !== exclude)
    : RANDOM_PROMPTS;
  if (candidates.length === 0) {
    return RANDOM_PROMPTS[0];
  }
  const index = Math.floor(rng() * candidates.length) % candidates.length;
  return candidates[index];
}

export function createFavoriteKey(roastText: string, playerPrompt: string): string {
  return `${playerPrompt.trim()}::${roastText.trim()}`;
}

export function findSavedFavoriteId(
  favorites: FavoriteRoast[],
  roastText: string,
  playerPrompt: string
): string | null {
  const target = createFavoriteKey(roastText, playerPrompt);
  const found = favorites.find(
    (item) => createFavoriteKey(item.roastText, item.playerPrompt) === target
  );
  return found ? found.id : null;
}

export function buildConversationHistoryPayload(
  messages: ChatMessage[],
  maxItems = 12
): Array<{ role: 'player' | 'king'; text: string }> {
  return messages
    .slice(-maxItems)
    .map((m) => ({
      role: m.role,
      text: m.text.slice(0, MAX_ROAST_TEXT_LENGTH),
    }));
}

export function sanitizePhotoUrl(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim().slice(0, 1024);
  return trimmed.startsWith('https://') ? trimmed : '';
}

export function sanitizeFavoriteRoastInput(input: {
  roastText: string;
  playerPrompt: string;
  burnScore: number;
  playerPoints: number;
  intensity: Intensity;
}): Omit<FavoriteRoast, 'id' | 'createdAtMs'> {
  return {
    roastText: input.roastText.trim().slice(0, MAX_ROAST_TEXT_LENGTH),
    playerPrompt: input.playerPrompt.trim().slice(0, MAX_PLAYER_PROMPT_LENGTH),
    burnScore: clampBurnScore(input.burnScore),
    playerPoints: clampPlayerPoints(input.playerPoints),
    intensity: normalizeIntensity(input.intensity),
  };
}
