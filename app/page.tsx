"use client";

import Link from "next/link";
import "@fontsource/bellefair/400.css";
import "./landing.css";
import { asset, DURATIONS, TOPICS } from "@/lib/guided";
import BreathDemo from "@/components/landing/BreathDemo";
import { MusicShelf, SampleButton } from "@/components/landing/AudioPreview";
import LangSwitcher from "@/components/LangSwitcher";
import Orb from "@/components/landing/Orb";
import Tilt from "@/components/landing/Tilt";
import Reveal from "@/components/landing/Reveal";
import PhoneMock from "@/components/landing/PhoneMock";
import { useI18n } from "@/lib/i18n";

const FEATURES = [
  { title: "קול נשי או גברי", text: "כל מדיטציה הוקלטה בשני קולות רכים. בוחרים את מי שנעים לכם לשמוע." },
  { title: "שלוש שפות", text: "עברית, ערבית ואנגלית, עם כיוון כתיבה נכון לכל שפה, והחלפה בלחיצה." },
  { title: "קהילה ואתגרים", text: "אתגרים של 7 עד 30 ימים, ומספרים כלליים של מי שמתרגל היום, בלי פרופילים ציבוריים." },
  { title: "כתוביות מסונכרנות", text: "המשפט שנאמר מופיע על המסך, כדי שגם בלי אוזניות אפשר לעקוב." },
  { title: "ממשיך במסך נעול", text: "מניחים את הטלפון ועוצמים עיניים. שליטה מלאה ממסך הנעילה." },
  { title: "עובד בלי אינטרנט", text: "שומרים מדיטציה למכשיר בלחיצה, ומקשיבים גם בטיסה או במקלט." },
  { title: "חשבון אחד, בלי פרסומות", text: "נכנסים עם מייל וסיסמה, וההתקדמות שלכם מסונכרנת בין כל המכשירים. בלי פרסומות ובלי מכירת מידע." },
  { title: "מוזיקה מקורית", text: "שמונה יצירות שנוצרו במיוחד לרגע, בלופ רציף ונקי, בלי בעיות זכויות." },
];

export default function Landing() {
  const { t, brand } = useI18n();
  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="lp-wrap lp-nav-in">
          <Link href="/" className="lp-brand" aria-label={brand}>
            <span className="lp-brand-dot" aria-hidden />
            {brand}
          </Link>
          <nav aria-label={t("ניווט בעמוד")} className="lp-links">
            <a href="#collections">{t("מדיטציות")}</a>
            <a href="#music">{t("מוזיקה")}</a>
            <a href="#inside">{t("באפליקציה")}</a>
          </nav>
          <Link href="/app/" className="lp-btn small">
            {t("כניסה")}
          </Link>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-sky" aria-hidden />
        <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-in">
          <p className="lp-eyebrow">{t("מדיטציה מודרכת · נשימה · שינה")}</p>
          <h1 className="lp-display">
            {t("רגע אחד")}
            <br />
            {t("של שקט.")}
          </h1>
          <p className="lp-lead">
            {t("מדיטציות מודרכות של 5 עד 20 דקות, בקול רך ועם מוזיקה מקורית ברקע. לבוקר, לאמצע יום לחוץ ולפני השינה.")}
          </p>
          <div className="lp-ctas">
            <Link href="/app/" className="lp-btn">
              {t("להתחיל עכשיו, בחינם")}
            </Link>
            <SampleButton />
          </div>
          <ul className="lp-facts" aria-label={brand}>
            <li>
              <b>{TOPICS.length}</b> {t("מסלולים מודרכים")}
            </li>
            <li>
              <b>{TOPICS.length * DURATIONS.length * 2}</b> {t("הקלטות")}
            </li>
            <li>
              <b>8</b> {t("יצירות מוזיקה")}
            </li>
          </ul>
        </div>
        <div className="lp-orb-wrap" aria-hidden>
          <Orb />
          <span className="lp-orb-chip o1">{t("שאיפה")}</span>
          <span className="lp-orb-chip o2">{t("נשיפה")}</span>
        </div>
        </div>
      </section>

      <section className="lp-names" aria-label={brand}>
        <div className="lp-wrap lp-names-in">
          <Reveal className="lp-name he"><b lang="he" dir="rtl">רגע</b><span lang="he" dir="rtl">רגע אחד של שקט</span></Reveal>
          <Reveal className="lp-name en" delay={120}><b lang="en" dir="ltr">Aira</b><span lang="en" dir="ltr">A moment of calm</span></Reveal>
          <Reveal className="lp-name ar" delay={240}><b lang="ar" dir="rtl">نسمة</b><span lang="ar" dir="rtl">لحظة هدوء</span></Reveal>
        </div>
      </section>

      <section className="lp-section lp-breath-sec" aria-labelledby="breath-h">
        <div className="lp-wrap lp-breath-grid">
          <div>
            <p className="lp-eyebrow">{t("לפני שממשיכים")}</p>
            <h2 id="breath-h" className="lp-h2">
              {t("נשימה אחת איתנו.")}
            </h2>
            <p className="lp-text">
              {t("ארבע שניות פנימה, שש שניות החוצה. נשיפה ארוכה מהשאיפה מאטה את הדופק ומאותתת לגוף שהוא בטוח. זה כל הסוד, ואפשר לעשות את זה בכל מקום.")}
            </p>
            <Link href="/breathe/" className="lp-link">
              {t("לעוד ארבעה תרגילי נשימה")} →
            </Link>
          </div>
          <BreathDemo />
        </div>
      </section>

      <section id="collections" className="lp-section" aria-labelledby="col-h">
        <div className="lp-wrap">
          <p className="lp-eyebrow">{t("המסלולים")}</p>
          <h2 id="col-h" className="lp-h2">
            {t("מה צריך עכשיו?")}
          </h2>
          <div className="lp-cols">
            {TOPICS.map((x) => (
              <Tilt key={x.id} className="lp-col-tilt"><Link href={`/meditate/${x.id}/`} className="lp-col">
                <img src={asset(x.image)} alt="" loading="lazy" />
                <span className="lp-col-body">
                  {x.isNew && <span className="lp-new">{t("חדש")}</span>}
                  <b>{t(x.title)}</b>
                  <span>{t(x.subtitle)}</span>
                  <small>{t("{list} דקות", { list: DURATIONS.join(" · ") })}</small>
                </span>
              </Link></Tilt>
            ))}
          </div>
        </div>
      </section>

      <section id="music" className="lp-section" aria-labelledby="music-h">
        <div className="lp-wrap">
          <p className="lp-eyebrow">{t("מוזיקה ברקע")}</p>
          <h2 id="music-h" className="lp-h2">
            {t("גלים, קערות טיבטיות ומנטרה.")}
          </h2>
          <p className="lp-text">
            {t("כל מדיטציה מגיעה עם מוזיקה שמתנגנת בלופ רציף מתחת לקול. אפשר להחליף, להנמיך או לוותר. לחצו על יצירה כדי לשמוע.")}
          </p>
          <MusicShelf />
        </div>
      </section>

      <section id="inside" className="lp-section" aria-labelledby="inside-h">
        <div className="lp-wrap lp-inside">
          <PhoneMock />
          <div>
            <p className="lp-eyebrow">{t("באפליקציה")}</p>
            <h2 id="inside-h" className="lp-h2">
              {t("נבנתה לרגעים האמיתיים.")}
            </h2>
            <ul className="lp-features">
              {FEATURES.map((f) => (
                <li key={f.title}>
                  <b>{t(f.title)}</b>
                  <span>{t(f.text)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="lp-section" aria-labelledby="install-h">
        <div className="lp-wrap lp-install">
          <h2 id="install-h" className="lp-h2">
            {t("על המסך הראשי, כמו אפליקציה.")}
          </h2>
          <div className="lp-install-grid">
            <div>
              <b>iPhone</b>
              <span>{t("פותחים ב-Safari, לוחצים על כפתור השיתוף ובוחרים ״הוספה למסך הבית״.")}</span>
            </div>
            <div>
              <b>Android</b>
              <span>{t("פותחים ב-Chrome, ובתפריט בוחרים ״התקנת אפליקציה״.")}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-final">
        <div className="lp-wrap lp-final-in">
          <h2 className="lp-display small">{t("יש לכם רגע?")}</h2>
          <p className="lp-lead">{t("חמש דקות זה מספיק כדי להתחיל.")}</p>
          <Link href="/meditate/calm/?min=5" className="lp-btn">
            {t("חמש דקות של הרגעה")}
          </Link>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer-in">
          <span>{t("{brand} היא אפליקציה לרווחה אישית ואינה תחליף לטיפול רפואי או נפשי.", { brand })}</span>
          <LangSwitcher />
          <Link href="/help/">{t("קשה לכם עכשיו? יש עם מי לדבר")}</Link>
        </div>
      </footer>
    </div>
  );
}
