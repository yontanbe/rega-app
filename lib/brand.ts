// One place for the product name. Change here to rename the app everywhere.
export const BRAND = { he: "רגע", en: "Aira", ar: "نسمة" } as const;

// When true, the app screens require a signed-in account. The landing page stays public.
export const REQUIRE_LOGIN = true;

export const SUPABASE_URL = "https://kgvkfckiuayxsldezazt.supabase.co";
// Publishable key: safe to ship in the browser. Access is enforced by row level security.
export const SUPABASE_KEY = "sb_publishable_5QgAqnQ6t-oSYpKgvdYeVQ_wzrTDTll";

export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://stilla-cd3.pages.dev";
