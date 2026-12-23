import { useLoaderData } from "react-router";
import type { ClientLoaderFunctionArgs } from "react-router";
import { Layout } from "../components/Layout";
import { NotFoundPage } from "../pages/NotFoundPage";
import type { I18n, Language } from "../types";
import { langFromPath } from "../utils/langPath";
// Bundled into this route's chunk at build time, so the 404 page needs no extra
// requests after its script has loaded. Only the parts this page shows are used.
import {
  nav as navJa,
  footer as footerJa,
  notFound as notFoundJa,
} from "../../public/data/i18n-ja.json";
import {
  nav as navEn,
  footer as footerEn,
  notFound as notFoundEn,
} from "../../public/data/i18n-en.json";
import { socials } from "../../public/data/profile.json";
import { fortunes } from "../../public/data/fortunes.json";

type NotFoundText = Pick<I18n, "nav" | "footer" | "notFound">;

const TEXT: Record<Language, NotFoundText> = {
  ja: { nav: navJa, footer: footerJa, notFound: notFoundJa },
  en: { nav: navEn, footer: footerEn, notFound: notFoundEn },
};

// Unknown URLs cannot be prerendered, so the language comes from the URL in the browser.
export const clientLoader = ({ url }: ClientLoaderFunctionArgs) => {
  const lang = langFromPath(url.pathname);
  return {
    lang,
    i18n: TEXT[lang],
    socials,
    fortunes: fortunes.map((fortune) => fortune[lang]),
  };
};

const NotFoundRoute = () => {
  const { lang, i18n, socials, fortunes } = useLoaderData<typeof clientLoader>();

  return (
    <Layout lang={lang} i18n={i18n} socials={socials} fortunes={fortunes}>
      <NotFoundPage i18n={i18n} lang={lang} />
    </Layout>
  );
};

export default NotFoundRoute;
