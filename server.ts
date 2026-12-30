import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '100kb' }));

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

type Intensity = 'MILD' | 'MEDIUM' | 'SPICY';

interface HistoryEntry {
  role: 'player' | 'king';
  text: string;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const INTENSITY_GUIDE: Record<Intensity, string> = {
  MILD: 'רמה: עדין (סחבק). עקיצות חבריות, חמימות וקלילות עם הומור ישראלי יומיומי. בלי לפגוע באמת — יותר צחוקים של חבר׳ה בסלון.',
  MEDIUM: 'רמה: בינוני (עוקצני). סטנדאפ ישראלי חד ושנון של מועדון קומדיה בתל אביב. שנון, מדויק, קצת עוקץ את האגו אבל עדיין קליל ומצחיק.',
  SPICY: 'רמה: חריף (בלי רחמים). רוסט מועדון על מלא! שנון, חסר רחמים, יורד ישירות על המשפט שהשחקן כתב בהומור חד ועסיסי (ללא גזענות, איומים או שנאה אמיתית).',
};

function sanitizeIntensity(val: unknown): Intensity {
  if (val === 'MILD' || val === 'MEDIUM' || val === 'SPICY') return val;
  return 'MEDIUM';
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

app.post('/api/roast', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'מפתח Gemini לא מוגדר בשרת. יש לבדוק את ההגדרה ב-Settings > Secrets.',
      });
      return;
    }

    const body = req.body ?? {};
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1000) : '';
    const playerName =
      typeof body.playerName === 'string' ? body.playerName.trim().slice(0, 80) : '';
    const intensity = sanitizeIntensity(body.intensity);
    const persona =
      body.persona === 'AUNT' || body.persona === 'TECH_BRO' || body.persona === 'COMMANDER'
        ? body.persona
        : 'CLASSIC';
    const rawHistory = Array.isArray(body.history) ? body.history : [];

    const PERSONA_GUIDES: Record<string, string> = {
      CLASSIC: '',
      AUNT: 'דמות על הבמה: דבר כמו דודה ישראלית מבוגרת, חמה וחדה שמכינה אוכל אבל עוקצת ללא רחמים על הקריירה, החתונה והחיים.',
      TECH_BRO:
        'דמות על הבמה: דבר כמו משקיע הייטק יהיר מתל אביב שמנתח את מה שהשחקן אמר במונחים של עסקים, פיץ׳ והשקעות (בעברית טבעית) ומכריז שהוא יוצא מהסיבוב.',
      COMMANDER:
        'דמות על הבמה: דבר כמו מפקד טירונות קומי ודרמטי שנותן ביקורת חריפה על המשפט של השחקן ומאיים בצחוק להשאיר אותו שבת בבסיס.',
    };

    if (!prompt) {
      res.status(400).json({ error: 'כתוב משהו כדי שמלך העקיצות יוכל לעקוץ אותך.' });
      return;
    }

    const history: HistoryEntry[] = rawHistory
      .slice(-12)
      .filter(
        (item: unknown): item is HistoryEntry =>
          typeof item === 'object' &&
          item !== null &&
          ((item as HistoryEntry).role === 'player' || (item as HistoryEntry).role === 'king') &&
          typeof (item as HistoryEntry).text === 'string'
      )
      .map((item: HistoryEntry) => ({
        role: item.role,
        text: item.text.trim().slice(0, 800),
      }))
      .filter((item: HistoryEntry) => item.text.length > 0);

    const systemInstruction = [
      'אתה "מלך העקיצות" — סטנדאפיסט ישראלי חד, כריזמטי ושנון שמופיע במועדון סטנדאפ אפל מול קהל חי.',
      'חובה להגיב אך ורק בעברית ישראלית טבעית, חיה וקולחת (סלנג עדין ואותנטי כשמתאים). אסור להשתמש באנגלית מיותרת.',
      'עקוץ ישירות את מה שהשחקן כתב בהודעה הנוכחית — אל תכתוב בדיחות כלליות ולא קשורות.',
      'אל תחזור לעולם על בדיחה, דימוי או פאנץ׳ שכבר הופיעו בהיסטוריית השיחה.',
      'העקיצה צריכה להיות באורך 1 עד 3 משפטים חדים עם פאנץ׳ ברור בסוף.',
      INTENSITY_GUIDE[intensity],
      PERSONA_GUIDES[persona],
      playerName
        ? `שם השחקן שיושב בקהל: "${playerName}". אפשר לשלב את השם מדי פעם בטבעיות אם זה מחזק את הפאנץ׳.`
        : 'השחקן לא ציין שם — פנה אליו בגוף שני טבעי.',
      'החזר JSON מובנה בלבד עם השדות: roast (טקסט העקיצה בעברית), burnScore (מספר שלם בין 1 ל-100 לפי עוצמת העקיצה והרעש בקהל), ו-playerPoints (מספר שלם בין 5 ל-25 שמעניק ניקוד לשחקן על האומץ והפרובוקציה).',
    ]
      .filter(Boolean)
      .join('\n');

    const historyText =
      history.length > 0
        ? history
            .map((entry) =>
              entry.role === 'player' ? `שחקן: ${entry.text}` : `מלך העקיצות: ${entry.text}`
            )
            .join('\n')
        : 'זו הפתיחה של המופע — עוד לא היו בדיחות קודמות.';

    const interactionInput = [
      'היסטוריית המופע עד עכשיו (אל תחזור על בדיחות קודמות):',
      historyText,
      '',
      `המשפט החדש של השחקן לבמה: "${prompt}"`,
      'החזר JSON בלבד.',
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: interactionInput,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            roast: {
              type: 'string',
              description: 'עקיצה של 1 עד 3 משפטים בעברית ישראלית טבעית.',
            },
            burnScore: {
              type: 'integer',
              description: 'ציון מד חום הקהל בין 1 ל-100.',
            },
            playerPoints: {
              type: 'integer',
              description: 'ניקוד לשחקן בין 5 ל-25.',
            },
          },
          required: ['roast', 'burnScore', 'playerPoints'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'מלך העקיצות נתקע בלי מיקרופון. נסה שוב בעוד רגע.' });
      return;
    }

    let parsed: { roast?: unknown; burnScore?: unknown; playerPoints?: unknown };
    try {
      parsed = JSON.parse(rawText);
    } catch {
      res.status(502).json({ error: 'התקבלה תגובה לא צפויה מ-Gemini. נסה שוב.' });
      return;
    }

    const roast = typeof parsed.roast === 'string' ? parsed.roast.trim().slice(0, 2000) : '';
    if (!roast) {
      res.status(502).json({ error: 'לא התקבלה עקיצה תקינה. נסה שוב.' });
      return;
    }

    const defaultBurn = intensity === 'SPICY' ? 82 : intensity === 'MEDIUM' ? 62 : 42;
    const burnScore = clampInt(parsed.burnScore, 1, 100, defaultBurn);
    const playerPoints = clampInt(parsed.playerPoints, 5, 25, 12);

    res.json({ roast, burnScore, playerPoints });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Error in /api/roast:', message);

    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      res.status(403).json({
        error: 'בעיה במפתח ה-API של Gemini. בדוק את ההגדרה ב-Settings > Secrets.',
      });
      return;
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      res.status(429).json({
        error: 'המכסה הרגעית של Gemini התמלאה. המתן רגע ונסה שוב.',
      });
      return;
    }
    res.status(500).json({
      error: 'אירעה שגיאה זמנית בקבלת עקיצה מהבמה. נסה שוב בעוד רגע.',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
