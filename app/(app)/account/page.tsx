"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import LangSwitcher from "@/components/LangSwitcher";

export default function AccountPage() {
  const { t } = useI18n();
  const { user, sync, syncNow, signOut, setPassword, deleteAccount } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("nasma_profiles")
      .select("display_name")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => setName(data?.display_name ?? (user.user_metadata?.display_name as string) ?? ""));
  }, [user]);

  async function saveName() {
    if (!user) return;
    const lang = document.documentElement.lang || "he";
    await supabase.from("nasma_profiles").upsert({ user_id: user.id, display_name: name.trim(), lang });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  }

  async function changePw(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setMsg(t("הסיסמה צריכה להיות לפחות 8 תווים."));
    const err = await setPassword(pw);
    setMsg(err ? t("משהו השתבש. נסו שוב.") : t("הסיסמה עודכנה."));
    if (!err) setPw("");
  }

  async function remove() {
    if (!window.confirm(t("למחוק את החשבון וכל הנתונים לצמיתות? אי אפשר לשחזר."))) return;
    const err = await deleteAccount();
    if (err) setMsg(t("משהו השתבש. נסו שוב."));
    else router.replace("/login/");
  }

  const syncLabel = { off: t("לא מחובר"), syncing: t("מסנכרן..."), ok: t("מסונכרן"), error: t("הסנכרון נכשל, ננסה שוב כשיחזור החיבור") }[sync];

  return (
    <>
      <h1>{t("החשבון שלי")}</h1>
      <p className="lead" dir="ltr" style={{ textAlign: "start" }}>{user?.email}</p>

      <div className="card">
        <div className="toggle-row" style={{ borderTop: "none" }}>
          <span>
            {t("סנכרון בין מכשירים")}
            <br />
            <span className="small muted">{syncLabel}</span>
          </span>
          <button className="btn secondary" style={{ minHeight: 40 }} onClick={() => void syncNow()} disabled={sync === "syncing"}>
            {t("סנכרון עכשיו")}
          </button>
        </div>
      </div>

      <h2>{t("שם")}</h2>
      <div className="card auth-form" style={{ gap: 10 }}>
        <input type="text" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} aria-label={t("שם")} />
        <button className="btn" onClick={saveName}>{saved ? "✓" : t("שמירה")}</button>
      </div>

      <h2>{t("שפה")}</h2>
      <LangSwitcher />

      <h2>{t("שינוי סיסמה")}</h2>
      <form className="card auth-form" onSubmit={changePw} style={{ gap: 10 }}>
        <input type="password" autoComplete="new-password" dir="ltr" minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} aria-label={t("סיסמה חדשה")} placeholder={t("סיסמה חדשה")} />
        <button className="btn secondary">{t("עדכון סיסמה")}</button>
      </form>
      {msg && <p className="small" role="status">{msg}</p>}

      <h2>{t("יציאה")}</h2>
      <button className="btn secondary block" onClick={async () => { await signOut(); router.replace("/login/"); }}>{t("התנתקות")}</button>

      <h2>{t("אזור רגיש")}</h2>
      <button className="btn secondary block" style={{ color: "var(--warn)", borderColor: "var(--warn)" }} onClick={remove}>
        {t("מחיקת החשבון והנתונים")}
      </button>
    </>
  );
}
