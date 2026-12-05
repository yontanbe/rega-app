"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { CHALLENGES, challengeProgress } from "@/lib/challenges";
import { SITE } from "@/lib/brand";

interface Stats {
  minutes_today: number;
  people_today: number;
  members: Record<string, number>;
}

export default function CommunityPage() {
  const { t, brand } = useI18n();
  const { user } = useAuth();
  const state = useStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [joined, setJoined] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);

  const load = useCallback(async () => {
    const [st, mem] = await Promise.all([
      supabase.rpc("nasma_community_stats"),
      user ? supabase.from("nasma_challenge_members").select("challenge_slug,joined_at") : Promise.resolve({ data: [], error: null }),
    ]);
    if (st.error || mem.error) {
      setOffline(true);
      return;
    }
    setOffline(false);
    setStats(st.data as Stats);
    const map: Record<string, string> = {};
    for (const m of (mem.data ?? []) as { challenge_slug: string; joined_at: string }[]) map[m.challenge_slug] = m.joined_at;
    setJoined(map);
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function join(slug: string) {
    if (!user) return;
    setBusy(slug);
    const { error } = await supabase.from("nasma_challenge_members").insert({ user_id: user.id, challenge_slug: slug });
    if (!error) setJoined((j) => ({ ...j, [slug]: new Date().toISOString() }));
    await load();
    setBusy(null);
  }

  async function leave(slug: string) {
    if (!user || !window.confirm(t("לעזוב את האתגר? ההתקדמות בו תימחק."))) return;
    setBusy(slug);
    await supabase.from("nasma_challenge_members").delete().eq("user_id", user.id).eq("challenge_slug", slug);
    setJoined((j) => {
      const n = { ...j };
      delete n[slug];
      return n;
    });
    await load();
    setBusy(null);
  }

  async function share() {
    const text = t("אני מתרגל/ת נשימה ומדיטציה עם {brand}. בואו להצטרף:", { brand });
    try {
      if (navigator.share) await navigator.share({ title: brand, text, url: SITE });
      else {
        await navigator.clipboard.writeText(`${text} ${SITE}`);
        window.alert(t("הקישור הועתק."));
      }
    } catch {
      // Share sheet dismissed.
    }
  }

  return (
    <>
      <h1>{t("קהילה ואתגרים")}</h1>
      <p className="lead">{t("מתרגלים יחד. בלי פרופילים ציבוריים, רק מספרים כלליים ואתגרים משותפים.")}</p>

      <div className="stat-row">
        <div className="stat">
          <b>{stats ? stats.people_today : "·"}</b>
          <span>{t("אנשים תרגלו היום")}</span>
        </div>
        <div className="stat">
          <b>{stats ? stats.minutes_today : "·"}</b>
          <span>{t("דקות יחד היום")}</span>
        </div>
      </div>
      {offline && <p className="small muted">{t("אין חיבור כרגע. הנתונים יתעדכנו כשיחזור.")}</p>}

      <h2>{t("אתגרים")}</h2>
      <div className="challenge-list">
        {CHALLENGES.map((c) => {
          const at = joined[c.slug];
          const done = at ? challengeProgress(state.sessions, c, at) : 0;
          const finished = at && done >= c.days;
          const members = stats?.members?.[c.slug] ?? 0;
          return (
            <div className="card challenge" key={c.slug}>
              <div className="ch-head">
                <b>{t(c.title)}</b>
                <span className="pill-n">{t("{n} ימים", { n: c.days })}</span>
              </div>
              <p className="small muted" style={{ margin: "4px 0 10px" }}>{t(c.text)}</p>
              {at ? (
                <>
                  <div className="ch-bar" role="progressbar" aria-valuemin={0} aria-valuemax={c.days} aria-valuenow={done}>
                    <i style={{ width: `${(done / c.days) * 100}%` }} />
                  </div>
                  <div className="ch-foot">
                    <span className="small">{finished ? t("🎉 השלמתם את האתגר!") : t("{done} מתוך {days} ימים", { done, days: c.days })}</span>
                    <button className="linkish" disabled={busy === c.slug} onClick={() => leave(c.slug)}>{t("עזיבה")}</button>
                  </div>
                </>
              ) : (
                <div className="ch-foot">
                  <span className="small muted">{members > 0 ? t("{n} משתתפים", { n: members }) : t("היו הראשונים")}</span>
                  <button className="btn" style={{ minHeight: 40, padding: "0 18px" }} disabled={busy === c.slug || !user} onClick={() => join(c.slug)}>
                    {t("להצטרף")}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <h2>{t("להזמין חברים")}</h2>
      <button className="btn secondary block" onClick={share}>{t("שיתוף האפליקציה")}</button>
    </>
  );
}
