"use client";

import { useCallback, useSyncExternalStore } from "react";
import { AR } from "./dict-ar";
import { EN } from "./dict-en";
import { BRAND } from "./brand";

export type Lang = "he" | "en" | "ar";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "he", label: "עברית" },
  { id: "en", label: "English" },
  { id: "ar", label: "العربية" },
];

const KEY = "nasma:lang";
const EVENT = "nasma:lang";
let cache: Lang | null = null;

function detect(): Lang {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "he" || saved === "en" || saved === "ar") return saved;
  } catch {
    // Storage blocked: fall through to the browser language.
  }
  const n = (navigator.language || "he").toLowerCase();
  if (n.startsWith("ar")) return "ar";
  if (n.startsWith("he") || n.startsWith("iw")) return "he";
  return "en";
}

function read(): Lang {
  if (!cache) cache = detect();
  return cache;
}

export function dirOf(lang: Lang) {
  return lang === "en" ? "ltr" : "rtl";
}

export function applyDocument(lang: Lang) {
  const el = document.documentElement;
  el.lang = lang;
  el.dir = dirOf(lang);
  document.title = `${BRAND[lang]} · ${BRAND.en}`;
}

export function setLang(lang: Lang) {
  cache = lang;
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    // Ignore storage errors.
  }
  applyDocument(lang);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "he" as Lang);
}

const DICT: Record<Exclude<Lang, "he">, Record<string, string>> = { en: EN, ar: AR };

/** The Hebrew text is the key. Other languages look it up and fall back to Hebrew. {name} placeholders are filled from vars. */
export function tr(lang: Lang, he: string, vars?: Record<string, string | number>): string {
  const base = lang === "he" ? he : DICT[lang][he] ?? he;
  if (!vars) return base;
  return base.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function useI18n() {
  const lang = useLang();
  const t = useCallback((he: string, vars?: Record<string, string | number>) => tr(lang, he, vars), [lang]);
  const locale = lang === "he" ? "he-IL" : lang === "ar" ? "ar-u-nu-latn" : "en-US";
  return { lang, t, dir: dirOf(lang), locale, brand: BRAND[lang] };
}
