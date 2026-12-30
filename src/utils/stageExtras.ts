export type ComedianPersona = 'CLASSIC' | 'AUNT' | 'TECH_BRO' | 'COMMANDER';

export interface PersonaConfig {
  id: ComedianPersona;
  label: string;
  tagline: string;
  instruction: string;
}

export const PERSONA_LIST: PersonaConfig[] = [
  {
    id: 'CLASSIC',
    label: '👑 קלאסי',
    tagline: 'הסטנדאפיסט החד של המועדון',
    instruction: '',
  },
  {
    id: 'AUNT',
    label: '🫖 דודה חדה',
    tagline: 'אוהבת, עוקצת ושואלת למה אתה לא אוכל',
    instruction:
      'דמות נוספת: דבר כמו דודה ישראלית מבוגרת וחדה שמדברת בחום אבל יורדת עליך ללא רחמים — עם אזכורים טבעיים לאוכל, חתונה, עמידה זקופה ו"למה את לא מוצאת לך מישהו נורמלי".',
  },
  {
    id: 'TECH_BRO',
    label: '🚀 משקיע הייטק',
    tagline: 'מעריך את החיים שלך במצגת סיד',
    instruction:
      'דמות נוספת: דבר כמו משקיע/יזם הייטק יהיר מתל אביב שמנתח את מה שהשחקן כתב במונחים של עסקים, סטארטאפ ופיץ׳ (שבעברית טבעית, בלי יותר מדי אנגלית) ומכריז שהוא "לא נכנס לסיבוב הזה".',
  },
  {
    id: 'COMMANDER',
    label: '🫡 מפקד טירונות',
    tagline: 'בלי תירוצים, תן לי עוד עקיצה',
    instruction:
      'דמות נוספת: דבר כמו מפקד טירונות קומי ודרמטי שבודק את הרמה של המשפט של השחקן, מאיים בצחוק על "שבת בבסיס" ודורש ממנו להשתפר מיד.',
  },
];

export const PERSONA_BY_ID: Record<ComedianPersona, PersonaConfig> = {
  CLASSIC: PERSONA_LIST[0],
  AUNT: PERSONA_LIST[1],
  TECH_BRO: PERSONA_LIST[2],
  COMMANDER: PERSONA_LIST[3],
};

export function normalizePersona(value: unknown): ComedianPersona {
  if (value === 'CLASSIC' || value === 'AUNT' || value === 'TECH_BRO' || value === 'COMMANDER') {
    return value;
  }
  return 'CLASSIC';
}

export interface StageRankInfo {
  title: string;
  nextThreshold: number | null;
  progress: number; // 0..1
}

const RANK_TIERS: Array<{ min: number; title: string }> = [
  { min: 0, title: 'אורח בשורה האחרונה' },
  { min: 25, title: 'אמיץ על המיקרופון' },
  { min: 60, title: 'חביב הקהל' },
  { min: 110, title: 'כוכב של שישי בלילה' },
  { min: 180, title: 'אגדת המועדון' },
];

export function getStageRank(sessionScore: number): StageRankInfo {
  const safeScore = Math.max(0, Math.floor(sessionScore));
  let currentIndex = 0;
  for (let i = 0; i < RANK_TIERS.length; i += 1) {
    if (safeScore >= RANK_TIERS[i].min) {
      currentIndex = i;
    }
  }
  const current = RANK_TIERS[currentIndex];
  const next = RANK_TIERS[currentIndex + 1] ?? null;
  if (!next) {
    return {
      title: current.title,
      nextThreshold: null,
      progress: 1,
    };
  }
  const span = next.min - current.min;
  const progress = Math.max(0, Math.min(1, (safeScore - current.min) / span));
  return {
    title: current.title,
    nextThreshold: next.min,
    progress,
  };
}

export function updateHotStreak(currentStreak: number, burnScore: number): number {
  const safeStreak = Math.max(0, Math.floor(currentStreak));
  if (burnScore >= 65) {
    return safeStreak + 1;
  }
  return 0;
}

export function getStreakLabel(streak: number): string | null {
  if (streak < 2) return null;
  if (streak === 2) return 'רצף חם ×2';
  if (streak === 3) return 'לוהט על הבמה ×3';
  return `בלתי עציר ×${streak}`;
}

export interface CrowdCue {
  id: 'RIMSHOT' | 'CHEER' | 'OOH' | 'AIRHORN';
  label: string;
  emoji: string;
}

export const CROWD_CUES: CrowdCue[] = [
  { id: 'RIMSHOT', label: 'בא-דאם-טס', emoji: '🥁' },
  { id: 'CHEER', label: 'מחיאות כפיים', emoji: '👏' },
  { id: 'OOH', label: 'אווו!', emoji: '😱' },
  { id: 'AIRHORN', label: 'צופר במה', emoji: '📣' },
];
