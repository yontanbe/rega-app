import { dayKey, minutesByDay, type State } from "./store";

export type Part = "morning" | "afternoon" | "evening" | "night";

function partOf(hour: number): Part {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

function sumRange(state: State, fromDaysAgo: number, toDaysAgo: number) {
  const byDay = minutesByDay(state.sessions);
  let total = 0;
  for (let i = toDaysAgo; i <= fromDaysAgo; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    total += byDay.get(dayKey(d)) ?? 0;
  }
  return Math.round(total);
}

function avgMood(state: State, fromDaysAgo: number, toDaysAgo: number) {
  const now = Date.now();
  const lo = now - (fromDaysAgo + 1) * 86400000;
  const hi = now - toDaysAgo * 86400000;
  const xs = state.moods.filter((m) => {
    const t = new Date(m.at).getTime();
    return t >= lo && t < hi;
  });
  if (!xs.length) return null;
  return xs.reduce((a, m) => a + m.mood, 0) / xs.length;
}

export function report(state: State) {
  const week = sumRange(state, 6, 0);
  const prevWeek = sumRange(state, 13, 7);
  const month = sumRange(state, 29, 0);

  const byKind = { breathe: 0, meditate: 0, sleep: 0 };
  const parts: Record<Part, number> = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  const since = Date.now() - 30 * 86400000;
  for (const s of state.sessions) {
    const t = new Date(s.endedAt);
    if (t.getTime() < since) continue;
    byKind[s.kind] += s.seconds / 60;
    parts[partOf(t.getHours())] += s.seconds / 60;
  }
  const bestPart = (Object.entries(parts) as [Part, number][]).sort((a, b) => b[1] - a[1])[0];

  const byDay = minutesByDay(state.sessions);
  let activeDays30 = 0;
  const heat: { key: string; minutes: number }[] = [];
  for (let i = 34; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    const minutes = Math.round(byDay.get(key) ?? 0);
    heat.push({ key, minutes });
    if (i < 30 && minutes > 0) activeDays30++;
  }

  // Longest run of consecutive active days in the history.
  const keys = [...byDay.keys()].sort();
  let longest = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of keys) {
    const d = new Date(k + "T00:00:00");
    run = prev && Math.round((d.getTime() - prev.getTime()) / 86400000) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }

  return {
    week,
    prevWeek,
    month,
    byKind: { breathe: Math.round(byKind.breathe), meditate: Math.round(byKind.meditate), sleep: Math.round(byKind.sleep) },
    bestPart: bestPart && bestPart[1] > 0 ? bestPart[0] : null,
    activeDays30,
    heat,
    longest,
    moodNow: avgMood(state, 6, 0),
    moodPrev: avgMood(state, 13, 7),
  };
}
