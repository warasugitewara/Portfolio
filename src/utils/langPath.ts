import type { Language } from "../types";

/** The language a URL is written in: `/en` and below is English, the rest Japanese. */
export const langFromPath = (pathname: string): Language =>
  /^\/en(\/|$)/.test(pathname) ? "en" : "ja";

/**
 * Point an internal path at the given language, whichever one it is in now.
 * `/#about` ⇄ `/en#about`, `/infrastructure` ⇄ `/en/infrastructure`
 */
export const localizePath = (path: string, lang: Language): string => {
  const rest = path
    .replace(/^\/+en(?=[/#?]|$)/, "")
    // `//host` would leave the site, and the path may come from the address bar.
    .replace(/^[\\/]+/, "/")
    .replace(/^\/(?=[#?]|$)/, "");
  if (lang === "en") return `/en${rest}`;
  return rest.startsWith("/") ? rest : `/${rest}`;
};
