"use client";

import Link from "next/link";
import { clearAll, lastDays, stats, useStore } from "@/lib/store";
import { report } from "@/lib/report";
import { useI18n } from "@/lib/i18n";

const MOOD_FACE = ["", "😣", "😕", "😐", "🙂", "😌"];

// Session titles are stored in Hebrew. Translate the known shapes when showing them.
function historyTitle(title: string, t: (k: string, v?: Record<string, string | number>) => string): string {
  let m = title.match(/^טיימר (\d+) דק׳$/);
  if (m) return `${t("טיימר שקט")} · ${t("{n} דק׳", { n: m[1] })}`;
  m = title.match(/^(נשימה|שינה): (.+)$/);
  if (m) return `${t(m[1])}: ${t(m[2])}`;
  m = title.match(/^(.+) · (\d+) דק׳$/);
  if (m) return `${t(m[1])} · ${t("{n} דק׳", { n: m[2] })}`;
  return t(title);
}

export default function ProgressPage() {
  const { t, locale } = useI18n();
  const state = useStore();
  const s = stats(state);
  const days = lastDays(state, 7, locale);
  const max = Math.max(10, ...days.map((d) => d.minutes));
  const r = report(state);

  const KIND_LABEL = { breathe: t("נשימה"), meditate: t("מדיטציה"), sleep: t("שינה") } as const;
  const PART_LABEL = { morning: t("בבוקר"), afternoon: t("בצהריים"), evening: t("בערב"), night: t("בלילה") } as const;

  function when(iso: string) {
    return new Date(iso).toLocaleString(locale, { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  const kindTotal = r.byKind.breathe + r.byKind.meditate + r.byKind.sleep;
  const delta = r.week - r.prevWeek;
  const heatMax = Math.max(5, ...r.heat.map((h) => h.minutes));

  const insights: string[] = [];
  if (r.week > 0 && r.prevWeek > 0) {
    insights.push(delta >= 0 ? t("השבוע תרגלתם {n} דקות יותר מהשבוע שעבר.", { n: delta }) : t("השבוע תרגלתם {n} דקות פחות מהשבוע שעבר. אפשר להתחיל בדקה אחת.", { n: -delta }));
  }
  if (r.bestPart) insights.push(t("רוב התרגול שלכם {part}.", { part: PART_LABEL[r.bestPart] }));
  if (r.activeDays30 > 0) insights.push(t("תרגלתם ב-{n} מתוך 30 הימים האחרונים.", { n: r.activeDays30 }));
  if (r.moodNow !== null && r.moodPrev !== null) {
    const d = r.moodNow - r.moodPrev;
    if (d > 0.3) insights.push(t("מצב הרוח שלכם השתפר ביחס לשבוע שעבר."));
    else if (d < -0.3) insights.push(t("מצב הרוח ירד קצת ביחס לשבוע שעבר. תרגול קצר ורך יכול לעזור."));
  }

  return (
    <>
      <h1>{t("התקדמות")}</h1>
      <p className="lead">{t("הדוח האישי שלכם, מסונכרן בין המכשירים.")}</p>

      <div className="stat-row">
        <div className="stat">
          <b>{s.streak}</b>
          <span>{t("ימים ברצף")}</span>
        </div>
        <div className="stat">
          <b>{s.sessionsCount}</b>
          <span>{t("תרגולים")}</span>
        </div>
        <div className="stat">
          <b>{s.totalMinutes}</b>
          <span>{t("דקות")}</span>
        </div>
      </div>

      <h2>{t("השבוע")}</h2>
      <div className="card">
        <div className="bars" role="img" aria-label={t("דקות תרגול ב-7 הימים האחרונים")}>
          {days.map((d) => (
            <div className="bar" key={d.key} title={t("{n} דק׳", { n: d.minutes })}>
              <span>{d.minutes || ""}</span>
              <i className={d.minutes ? "" : "empty"} style={{ height: `${(d.minutes / max) * 100}%` }} />
              <span>{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      <h2>{t("הדוח החודשי")}</h2>
      <div className="card report">
        <div className="report-top">
          <div>
            <b>{r.month}</b>
            <span>{t("דקות ב-30 ימים")}</span>
          </div>
          <div>
            <b>{r.activeDays30}</b>
            <span>{t("ימים פעילים")}</span>
          </div>
          <div>
            <b>{r.longest}</b>
            <span>{t("רצף הכי ארוך")}</span>
          </div>
        </div>

        {kindTotal > 0 && (
          <div className="kind-split" aria-label={t("חלוקה לפי סוג תרגול")}>
            {(["meditate", "breathe", "sleep"] as const).map((k) =>
              r.byKind[k] > 0 ? (
                <div key={k} className={`ks ks-${k}`} style={{ flexGrow: r.byKind[k] }}>
                  <b>{KIND_LABEL[k]}</b>
                  <span>{t("{n} דק׳", { n: r.byKind[k] })}</span>
                </div>
              ) : null,
            )}
          </div>
        )}

        <div className="heat" role="img" aria-label={t("פעילות ב-35 הימים האחרונים")}>
          {r.heat.map((h) => (
            <i
              key={h.key}
              title={`${h.key}: ${t("{n} דק׳", { n: h.minutes })}`}
              style={{ opacity: h.minutes ? 0.25 + 0.75 * Math.min(1, h.minutes / heatMax) : 1 }}
              className={h.minutes ? "on" : ""}
            />
          ))}
        </div>

        {insights.length > 0 ? (
          <ul className="insights">
            {insights.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : (
          <p className="muted small" style={{ margin: "12px 0 0" }}>{t("אחרי כמה ימי תרגול יופיעו כאן תובנות אישיות.")}</p>
        )}
      </div>

      {state.moods.length > 0 && (
        <>
          <h2>{t("מצב רוח אחרון")}</h2>
          <div className="card" style={{ fontSize: "1.6rem", letterSpacing: "0.2em" }}>
            {state.moods
              .slice(0, 10)
              .reverse()
              .map((m) => (
                <span key={m.id} title={when(m.at)}>
                  {MOOD_FACE[m.mood]}
                </span>
              ))}
          </div>
        </>
      )}

      <p style={{ marginTop: 22 }}>
        <Link className="btn secondary block" href="/community/">{t("אתגרים וקהילה")}</Link>
      </p>

      <h2>{t("היסטוריה")}</h2>
      {state.sessions.length === 0 ? (
        <p className="muted">{t("עוד אין תרגולים. אפשר להתחיל בדקה אחת של נשימה.")}</p>
      ) : (
        <ul className="history">
          {state.sessions.slice(0, 30).map((x) => (
            <li key={x.id}>
              <span>
                {historyTitle(x.title, t)}
                <br />
                <span className="small muted">
                  {KIND_LABEL[x.kind]} · {when(x.endedAt)}
                </span>
              </span>
              <b>{t("{n} דק׳", { n: Math.max(1, Math.round(x.seconds / 60)) })}</b>
            </li>
          ))}
        </ul>
      )}

      {state.sessions.length + state.moods.length > 0 && (
        <p style={{ marginTop: 28 }}>
          <button
            className="btn secondary block"
            onClick={() => {
              if (window.confirm(t("למחוק את כל ההיסטוריה מהמכשיר?"))) clearAll();
            }}
          >
            {t("מחיקת היסטוריה מהמכשיר")}
          </button>
        </p>
      )}
    </>
  );
}
