"use client";

import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import AuthGate from "@/components/AuthGate";
import LangSwitcher from "@/components/LangSwitcher";
import { useI18n } from "@/lib/i18n";
import { useState } from "react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { t, brand } = useI18n();
  const [langOpen, setLangOpen] = useState(false);
  return (
    <AuthGate>
      <div className="shell">
        <header className="topbar">
          <Link href="/app/" className="brand" aria-label={brand}>
            <span className="brand-dot" aria-hidden />
            {brand}
          </Link>
          <span className="topbar-actions">
            <button className="icon-pill" onClick={() => setLangOpen((o) => !o)} aria-expanded={langOpen} aria-label="Language · שפה · اللغة">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
              </svg>
            </button>
            <Link href="/account/" className="icon-pill" aria-label={t("החשבון שלי")}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="8" r="3.6" />
                <path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4" />
              </svg>
            </Link>
            <Link href="/help/" className="help-link">
              {t("עזרה עכשיו")}
            </Link>
          </span>
        </header>
        {langOpen && (
          <div className="lang-pop">
            <LangSwitcher onChange={() => setLangOpen(false)} />
          </div>
        )}
        <main className="content">{children}</main>
        <BottomNav />
      </div>
    </AuthGate>
  );
}
