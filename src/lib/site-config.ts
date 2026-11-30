export const SITE_NAME = "Exeryze";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://exeryze.vercel.app"
).replace(/\/+$/, "");
