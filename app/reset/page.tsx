"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { asset } from "@/lib/guided";

/** Landing page of the password-reset email link. Supabase signs the person in with a recovery session, then they pick a new password. */
export default function ResetPage() {
  const { t, brand } = useI18n();
  const { setPassword } = useAuth();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<{ kind: "err" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => s.session && setReady(true));
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) {
      setMsg({ kind: "err", text: t("הסיסמה צריכה להיות לפחות 8 תווים.") });
      return;
    }
    setBusy(true);
    const err = await setPassword(pw);
    setBusy(false);
    if (err) setMsg({ kind: "err", text: t("משהו השתבש. נסו שוב.") });
    else {
      setMsg({ kind: "ok", text: t("הסיסמה עודכנה.") });
      window.setTimeout(() => router.replace("/app/"), 900);
    }
  }

  return (
    <div className="auth-shell">
      <img className="auth-bg" src={asset("img/hero-night.webp")} alt="" />
      <div className="auth-card">
        <Link href="/" className="brand">
          <span className="brand-dot" aria-hidden />
          {brand}
        </Link>
        <h1>{t("בחירת סיסמה חדשה")}</h1>
        {!ready ? (
          <p className="muted">{t("הקישור לא תקין או שפג תוקפו. אפשר לבקש קישור חדש מדף ההתחברות.")}</p>
        ) : (
          <form onSubmit={submit} className="auth-form">
            <label>
              <span>{t("סיסמה חדשה")}</span>
              <input type="password" autoComplete="new-password" required minLength={8} dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} />
            </label>
            {msg && <p className={`auth-msg ${msg.kind}`} role="status">{msg.text}</p>}
            <button className="btn big block" disabled={busy}>{t("שמירה")}</button>
          </form>
        )}
        <div className="auth-links">
          <Link href="/login/">{t("חזרה להתחברות")}</Link>
        </div>
      </div>
    </div>
  );
}
