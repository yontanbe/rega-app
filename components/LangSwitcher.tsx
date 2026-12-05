"use client";

import { LANGS, setLang, useLang } from "@/lib/i18n";

export default function LangSwitcher({ onChange }: { onChange?: (l: "he" | "en" | "ar") => void }) {
  const lang = useLang();
  return (
    <div className="seg lang-seg" role="group" aria-label="Language · שפה · اللغة">
      {LANGS.map((l) => (
        <button
          key={l.id}
          lang={l.id}
          aria-pressed={lang === l.id}
          onClick={() => {
            setLang(l.id);
            onChange?.(l.id);
          }}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
