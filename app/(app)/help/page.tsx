"use client";

import { useI18n } from "@/lib/i18n";

const LINES = [
  { name: "ער״ן: עזרה ראשונה נפשית", detail: "24/7, אנונימי", tel: "1201", label: "1201" },
  { name: "סה״ר: סיוע ברשת", detail: "צ׳אט, וואטסאפ", href: "https://sahar.org.il/", label: "לאתר" },
  { name: "נט״ל: טראומה על רקע לאומי", detail: "קו סיוע", tel: "1800363363", label: "1-800-363-363" },
  { name: "מד״א", detail: "מצב חירום רפואי", tel: "101", label: "101" },
  { name: "משטרה", detail: "סכנה מיידית", tel: "100", label: "100" },
];

export default function HelpPage() {
  const { t, brand } = useI18n();
  return (
    <>
      <h1>{t("עזרה עכשיו")}</h1>
      <p className="lead">{t("אם קשה לכם מאוד, אתם לא לבד. אפשר לדבר עם מישהו עכשיו, בחינם.")}</p>

      <div className="notice" style={{ marginBottom: 18 }}>
        {t("אם יש סכנה מיידית לחיים, התקשרו ל-")}<a href="tel:101">101</a> {t("או ל-")}<a href="tel:100">100</a>.
      </div>

      <div className="card">
        {LINES.map((l) => (
          <div className="hotline" key={l.name}>
            <span>
              <b>{t(l.name)}</b>
              <br />
              <span className="small muted">{t(l.detail)}</span>
            </span>
            <a className="btn" href={l.tel ? `tel:${l.tel}` : l.href} target={l.href ? "_blank" : undefined} rel="noreferrer">
              {l.tel ? l.label : t(l.label)}
            </a>
          </div>
        ))}
      </div>

      <h2>{t("מחוץ לישראל")}</h2>
      <p className="muted small">
        {t("בארה״ב ובקנדה: 988. במדינות אחרות אפשר למצוא קו סיוע באתר")}{" "}
        <a href="https://findahelpline.com/" target="_blank" rel="noreferrer">
          findahelpline.com
        </a>
        .
      </p>

      <h2>{t("על {brand}", { brand })}</h2>
      <p className="muted small">
        {t("{brand} היא אפליקציה לרווחה אישית: נשימה, מדיטציה ושינה. היא לא שירות רפואי, לא מאבחנת ולא מחליפה טיפול. הנתונים שלכם שמורים בחשבון שלכם בלבד ולא נמכרים.", { brand })}
      </p>
    </>
  );
}
