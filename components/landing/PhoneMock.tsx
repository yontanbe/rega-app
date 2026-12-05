"use client";

import { useEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { asset } from "@/lib/guided";

// A live, translated mini version of the home screen in a 3D phone. No baked-in text, so it always matches the language.
export default function PhoneMock() {
  const { t, brand } = useI18n();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const upd = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty("--sy", `${Math.max(-1, Math.min(1, p)) * -22}deg`);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(upd);
    };
    upd();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="lp-stage3d" ref={ref} aria-hidden>
      <div className="lp-phone3d">
        <div className="ph-screen">
          <div className="ph-top">
            <b>{brand}</b>
            <i />
          </div>
          <p className="ph-hello">{t("שלום")}</p>
          <div className="ph-card">
            <span className="ph-play" />
            <span className="ph-lines">
              <small>{t("מומלץ עכשיו")}</small>
              <b>{t("סריקת גוף")}</b>
              <small>{t("{n} דקות", { n: 15 })}</small>
            </span>
          </div>
          <div className="ph-tiles">
            {[
              ["img/card-breathe.webp", "נשימה"],
              ["img/card-timer.webp", "טיימר שקט"],
              ["img/card-sleep.webp", "שינה"],
            ].map(([src, label]) => (
              <span key={label} className="ph-tile">
                <img src={asset(src)} alt="" />
                <em>{t(label)}</em>
              </span>
            ))}
          </div>
          <div className="ph-nav">
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      </div>
      <span className="ph-chip c1">{t("שינה")}</span>
      <span className="ph-chip c2">{t("נשימה")}</span>
      <span className="ph-chip c3">{t("מדיטציה")}</span>
    </div>
  );
}
