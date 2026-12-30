export type Intensity = 'MILD' | 'MEDIUM' | 'SPICY';

export type ScreenMode = 'WELCOME' | 'ARENA' | 'HALL_OF_FAME';

export interface ChatMessage {
  id: string;
  role: 'player' | 'king';
  text: string;
  timestamp: number;
  intensity: Intensity;
  burnScore?: number;
  playerPoints?: number;
  playerPrompt?: string;
}

export interface RoastApiResponse {
  roast: string;
  burnScore: number;
  playerPoints: number;
}

export interface FavoriteRoast {
  id: string;
  roastText: string;
  playerPrompt: string;
  burnScore: number;
  playerPoints: number;
  intensity: Intensity;
  createdAtMs: number;
}

export interface UserStats {
  highScore: number;
  totalRoundsPlayed: number;
}

export interface UserProfileData extends UserStats {
  userId: string;
  displayName: string;
  photoUrl: string;
}

export const INTENSITY_META: Record<
  Intensity,
  {
    label: string;
    shortLabel: string;
    description: string;
  }
> = {
  MILD: {
    label: 'עדין (סחבק)',
    shortLabel: 'עדין',
    description: 'עקיצות חבריות עם קריצה',
  },
  MEDIUM: {
    label: 'בינוני (עוקצני)',
    shortLabel: 'בינוני',
    description: 'סטנדאפ חד של שישי בלילה',
  },
  SPICY: {
    label: 'חריף (בלי רחמים)',
    shortLabel: 'חריף',
    description: 'רוסט על מלא מול כל האולם',
  },
};

export const QUICK_STARTS: string[] = [
  'אני מתכנת על',
  'התחלתי דיאטה היום',
  'יש לי רעיון לסטארטאפ',
];

export const RANDOM_PROMPTS: string[] = [
  'אני מבשל מדהים, בעיקר חביתה עם אופי',
  'נרשמתי לחדר כושר לפני חצי שנה והכרטיס במצב חדש',
  'אני לא מאחר, אני מגיע בזמן שלי',
  'חברים אומרים שאני נותן עצות זוגיות מעולות',
  'קניתי גיטרה כדי להרשים אנשים במדורה',
  'אני מבין ממש טוב בקריפטו, בעיקר מתי להפסיד',
  'הפסקתי לבזבז על קפה בחוץ, עכשיו אני מזמין וולט',
  'פתחתי פודקאסט עם שני מאזינים — אמא שלי ואני מהמחשב',
  'אני טיפוס של בוקר, פשוט בוקר שמתחיל באחת עשרה',
  'יש לי 47 טאבים פתוחים ואני ממש צריך את כולם',
  'עשיתי סדר בארון ומצאתי בגדים שחיכו לגרסה הרזה שלי',
  'אני לא מכור לטלפון, אני פשוט עושה מחקר שטח בלתי פוסק',
];
