"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import LangSwitcher from "@/components/LangSwitcher";
import { asset } from "@/lib/guided";

type Mode = "in" | "up" | "forgot";

export default function LoginPage() {
  const { t, lang, brand } = useI18n();
  const { user, loading, signIn, signUp, sendReset } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) router.replace("/app/");
  }, [loading, user, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (mode === "in") {
        const err = await signIn(email.trim(), password);
        if (err) setError(friendly(err));
      } else if (mode === "up") {
        if (password.length < 8) {
          setError(t("הסיסמה צריכה להיות לפחות 8 תווים."));
          return;
        }
        const r = await signUp(email.trim(), password, name.trim(), lang);
        if (r.error) setError(friendly(r.error));
        else if (r.needsConfirm) setInfo(t("שלחנו אליכם מייל אישור. לוחצים על הקישור בו ואז נכנסים."));
      } else {
        const err = await sendReset(email.trim());
        if (err) setError(friendly(err));
        else setInfo(t("אם יש חשבון עם המייל הזה, שלחנו אליו קישור לאיפוס סיסמה."));
      }
    } finally {
      setBusy(false);
    }
  }

  function friendly(msg: string) {
    const m = msg.toLowerCase();
    if (m.includes("invalid login")) return t("המייל או הסיסמה לא נכונים.");
    if (m.includes("already registered") || m.includes("already been registered")) return t("כבר יש חשבון עם המייל הזה. אפשר להתחבר.");
    if (m.includes("email not confirmed")) return t("צריך לאשר את המייל קודם. בדקו את תיבת הדואר.");
    if (m.includes("rate limit") || m.includes("too many")) return t("יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.");
    if (m.includes("password")) return t("הסיסמה חלשה מדי. כדאי לפחות 8 תווים.");
    return t("משהו השתבש. נסו שוב.");
  }

  const title = mode === "in" ? t("ברוכים השבים") : mode === "up" ? t("יוצרים חשבון") : t("איפוס סיסמה");

  return (
    <div className="auth-shell">
      <img className="auth-bg" src={asset("img/hero-night.webp")} alt="" />
      <div className="auth-card">
        <Link href="/" className="brand" aria-label={brand}>
          <span className="brand-dot" aria-hidden />
          {brand}
        </Link>
        <h1>{title}</h1>
        <p className="muted small" style={{ margin: "0 0 16px" }}>
          {mode === "up" ? t("חשבון אחד לכל המכשירים. ההתקדמות שלכם נשמרת ומסונכרנת.") : mode === "in" ? t("נכנסים כדי להמשיך מאיפה שעצרתם.") : t("נשלח אליכם קישור לבחירת סיסמה חדשה.")}
        </p>

        <form onSubmit={submit} className="auth-form">
          {mode === "up" && (
            <label>
              <span>{t("איך לקרוא לכם?")}</span>
              <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            </label>
          )}
          <label>
            <span>{t("מייל")}</span>
            <input type="email" inputMode="email" autoComplete="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {mode !== "forgot" && (
            <label>
              <span>{t("סיסמה")}</span>
              <input
                type="password"
                autoComplete={mode === "up" ? "new-password" : "current-password"}
                required
                minLength={mode === "up" ? 8 : 1}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          )}
          {error && <p className="auth-msg err" role="alert">{error}</p>}
          {info && <p className="auth-msg ok" role="status">{info}</p>}
          <button className="btn big block" type="submit" disabled={busy}>
            {busy ? t("רגע...") : mode === "in" ? t("כניסה") : mode === "up" ? t("יצירת חשבון") : t("שליחת קישור")}
          </button>
        </form>

        <div className="auth-links">
          {mode === "in" && (
            <>
              <button onClick={() => { setMode("up"); setError(null); setInfo(null); }}>{t("אין לכם חשבון? להרשמה")}</button>
              <button onClick={() => { setMode("forgot"); setError(null); setInfo(null); }}>{t("שכחתי סיסמה")}</button>
            </>
          )}
          {mode !== "in" && <button onClick={() => { setMode("in"); setError(null); setInfo(null); }}>{t("יש לכם חשבון? להתחברות")}</button>}
        </div>

        <LangSwitcher />
        <p className="small muted" style={{ margin: "14px 0 0", textAlign: "center" }}>
          {t("המייל משמש רק להתחברות ולסנכרון. בלי פרסומות ובלי מכירת מידע.")}
        </p>
      </div>
    </div>
  );
}
