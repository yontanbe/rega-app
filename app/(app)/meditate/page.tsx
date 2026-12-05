"use client";

import Link from "next/link";
import { asset, DURATIONS, TOPICS } from "@/lib/guided";
import { useI18n } from "@/lib/i18n";

export default function MeditateHub() {
  const { t, lang } = useI18n();
  return (
    <>
      <section className="page-hero">
        <img src={asset("img/hero-day.webp")} alt="" />
        <div className="ph-copy">
          <p className="eyebrow" style={{ color: "#fff", opacity: 0.85 }}>
            {t("מדיטציה מודרכת")}
          </p>
          <h1>{t("להאט, לנשום, לחזור לעצמך")}</h1>
          <p>{t("חמישה מסעות בקול רך, עם מוזיקה מקורית ברקע. בוחרים זמן ומתחילים.")}</p>
        </div>
      </section>

      <div className="topic-list">
        {TOPICS.map((x) => (
          <Link key={x.id} href={`/meditate/${x.id}/`} className="topic-row">
            <img src={asset(x.image)} alt="" loading="lazy" />
            <div>
              <b>{t(x.title)}</b>
              <span>{t(x.subtitle)}</span>
              <div className="durs">{t("{list} דקות · קול נשי או גברי", { list: DURATIONS.join(" · ") })}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="section-head">
        <h2>{t("בלי הדרכה")}</h2>
      </div>
      <Link href="/meditate/timer/" className="topic-row">
        <img src={asset("img/card-timer.webp")} alt="" loading="lazy" />
        <div>
          <b>{t("טיימר שקט")}</b>
          <span>{t("שקט, פעמון פתיחה וסיום, פעמוני ביניים ומוזיקה או צליל רקע לבחירה.")}</span>
        </div>
      </Link>
    </>
  );
}
