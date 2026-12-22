import type { Language } from "../types";
import { localizePath } from "../utils/langPath";

const ORIGIN = "https://portfolio.warasugi.com";

interface PageMetaProps {
  title: string;
  description: string;
  /** Japanese path of the page, e.g. `/infrastructure`. */
  path: string;
  lang: Language;
}

/** Per-page head tags. React moves them into <head>. */
export const PageMeta = ({ title, description, path, lang }: PageMetaProps) => {
  const urlFor = (target: Language) => `${ORIGIN}${localizePath(path, target)}`;

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={urlFor(lang)} />
      <meta property="og:locale" content={lang === "ja" ? "ja_JP" : "en_US"} />
      <link rel="canonical" href={urlFor(lang)} />
      <link rel="alternate" hrefLang="ja" href={urlFor("ja")} />
      <link rel="alternate" hrefLang="en" href={urlFor("en")} />
      <link rel="alternate" hrefLang="x-default" href={urlFor("ja")} />
    </>
  );
};
