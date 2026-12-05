import { dayKey, type SessionRecord } from "./store";

export interface ChallengeDef {
  slug: string;
  days: number;
  kind: "any" | "breathe" | "meditate" | "sleep";
  minMinutes: number;
  /** Hebrew text; other languages are looked up from it. */
  title: string;
  text: string;
}

// Mirrors the rows in public.nasma_challenges. The text lives here so it can be translated.
export const CHALLENGES: ChallengeDef[] = [
  { slug: "first-week", days: 7, kind: "any", minMinutes: 3, title: "השבוע הראשון", text: "שבעה ימים של לפחות 3 דקות ביום. נשימה, מדיטציה או שינה, מה שנוח." },
  { slug: "calm-10", days: 10, kind: "breathe", minMinutes: 3, title: "עשרה ימי נשימה", text: "שלוש דקות נשימה בכל יום, ל-10 ימים. הדרך הקלה ביותר להרגיש הבדל." },
  { slug: "sleep-14", days: 14, kind: "sleep", minMinutes: 5, title: "14 לילות של שינה טובה", text: "צליל או מדיטציית שינה לפני כל לילה, שבועיים רצוף." },
  { slug: "habit-21", days: 21, kind: "any", minMinutes: 5, title: "21 ימים להרגל", text: "חמש דקות ביום במשך 21 ימים, ומדיטציה הופכת להרגל." },
  { slug: "mind-30", days: 30, kind: "meditate", minMinutes: 5, title: "30 ימי מדיטציה", text: "מדיטציה של חמש דקות ומעלה בכל יום, חודש שלם." },
];

/** Number of days since joining (inclusive of the join day) on which the person met the daily goal, capped at the challenge length. */
export function challengeProgress(sessions: SessionRecord[], c: ChallengeDef, joinedAt: string) {
  const from = new Date(joinedAt);
  from.setHours(0, 0, 0, 0);
  const perDay = new Map<string, number>();
  for (const s of sessions) {
    if (c.kind !== "any" && s.kind !== c.kind) continue;
    if (new Date(s.endedAt) < from) continue;
    const k = dayKey(new Date(s.endedAt));
    perDay.set(k, (perDay.get(k) ?? 0) + s.seconds / 60);
  }
  let done = 0;
  for (const m of perDay.values()) if (m >= c.minMinutes) done++;
  return Math.min(done, c.days);
}
