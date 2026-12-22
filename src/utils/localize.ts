import type { Language } from "../types";

/**
 * Drop the `*_en` / `*_ja` variants the given language never shows, so a page
 * embeds one language only. A variant without its unsuffixed base is kept.
 */
export const localize = <T>(data: T, lang: Language): T => {
  const unused = lang === "ja" ? "_en" : "_ja";
  return JSON.parse(
    JSON.stringify(data),
    function (this: Record<string, unknown>, key: string, value: unknown) {
      return key.endsWith(unused) && key.slice(0, -unused.length) in this ? undefined : value;
    },
  ) as T;
};
