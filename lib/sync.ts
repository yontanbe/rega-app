import { supabase } from "./supabase";
import { mergeRemote, resetLocal, setSyncer, type MoodRecord, type SessionRecord, type Settings } from "./store";

const OWNER_KEY = "nasma:owner";

type Row<T> = T & { client_id: string };

function toSessionRow(userId: string, r: SessionRecord) {
  return { user_id: userId, client_id: r.id, kind: r.kind, title: r.title, seconds: Math.max(1, Math.round(r.seconds)), ended_at: r.endedAt };
}
function toMoodRow(userId: string, r: MoodRecord) {
  return { user_id: userId, client_id: r.id, mood: r.mood, at: r.at };
}

/** Start mirroring local writes to the cloud for this user. */
export function startSync(userId: string) {
  setSyncer({
    session: (r) => void supabase.from("nasma_sessions").upsert(toSessionRow(userId, r), { onConflict: "user_id,client_id" }).then(() => {}),
    mood: (r) => void supabase.from("nasma_moods").upsert(toMoodRow(userId, r), { onConflict: "user_id,client_id" }).then(() => {}),
    settings: (s) =>
      void supabase.from("nasma_settings").upsert({ user_id: userId, data: s, updated_at: new Date().toISOString() }, { onConflict: "user_id" }).then(() => {}),
  });
}

export function stopSync() {
  setSyncer(null);
}

/** Full reconcile: pull everything from the cloud, merge with local, push whatever the cloud is missing. */
export async function reconcile(userId: string): Promise<{ ok: boolean }> {
  try {
    // A different person on a shared device must not inherit the previous person's local history.
    const owner = window.localStorage.getItem(OWNER_KEY);
    if (owner && owner !== userId) resetLocal();
    window.localStorage.setItem(OWNER_KEY, userId);

    const [s, m, st] = await Promise.all([
      supabase.from("nasma_sessions").select("client_id,kind,title,seconds,ended_at").order("ended_at", { ascending: false }).limit(1000),
      supabase.from("nasma_moods").select("client_id,mood,at").order("at", { ascending: false }).limit(500),
      supabase.from("nasma_settings").select("data").eq("user_id", userId).maybeSingle(),
    ]);
    if (s.error || m.error || st.error) return { ok: false };

    const sessions: SessionRecord[] = (s.data as Row<{ kind: SessionRecord["kind"]; title: string; seconds: number; ended_at: string }>[]).map((r) => ({
      id: r.client_id,
      kind: r.kind,
      title: r.title,
      seconds: r.seconds,
      endedAt: r.ended_at,
    }));
    const moods: MoodRecord[] = (m.data as Row<{ mood: MoodRecord["mood"]; at: string }>[]).map((r) => ({ id: r.client_id, mood: r.mood, at: r.at }));
    const remoteSettings = (st.data?.data ?? null) as Partial<Settings> | null;

    const missing = mergeRemote({ sessions, moods, settings: remoteSettings });

    const jobs: PromiseLike<unknown>[] = [];
    for (let i = 0; i < missing.sessions.length; i += 200) {
      jobs.push(supabase.from("nasma_sessions").upsert(missing.sessions.slice(i, i + 200).map((r) => toSessionRow(userId, r)), { onConflict: "user_id,client_id" }));
    }
    if (missing.moods.length) jobs.push(supabase.from("nasma_moods").upsert(missing.moods.map((r) => toMoodRow(userId, r)), { onConflict: "user_id,client_id" }));
    jobs.push(supabase.from("nasma_settings").upsert({ user_id: userId, data: missing.settings, updated_at: new Date().toISOString() }, { onConflict: "user_id" }));
    await Promise.all(jobs);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function forgetOwner() {
  try {
    window.localStorage.removeItem(OWNER_KEY);
  } catch {
    // Ignore.
  }
}
