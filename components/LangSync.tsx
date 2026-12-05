"use client";

import { useEffect } from "react";
import { applyDocument, useLang } from "@/lib/i18n";

/** Keeps <html lang dir> and the tab title in step with the chosen language. */
export default function LangSync() {
  const lang = useLang();
  useEffect(() => applyDocument(lang), [lang]);
  return null;
}
