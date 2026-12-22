import { useLoaderData } from "react-router";
import type { ClientLoaderFunctionArgs } from "react-router";
import { Layout } from "../components/Layout";
import { NotFoundPage } from "../pages/NotFoundPage";
import type { FortuneData, Profile } from "../types";
import { loadI18nWithFallback } from "../utils/i18n";
import { langFromPath } from "../utils/langPath";
import { getDataUrl } from "../utils/path";

/** Header links and footer lines are extras: the 404 page still works without them. */
const fetchOptional = async <T,>(file: string, signal: AbortSignal): Promise<T | null> => {
  try {
    const response = await fetch(getDataUrl(file), { signal });
    if (!response.ok) throw new Error(`Failed to load ${file}: ${response.status}`);
    return (await response.json()) as T;
  } catch (error) {
    console.error(`Failed to load ${file}:`, error);
    return null;
  }
};

// Unknown URLs cannot be prerendered, so this page alone loads its data in the browser.
export const clientLoader = async ({ request, url }: ClientLoaderFunctionArgs) => {
  const { signal } = request;
  const [{ i18n, lang }, profile, fortunes] = await Promise.all([
    loadI18nWithFallback({
      requestedLang: langFromPath(url.pathname),
      defaultLang: "ja",
      basePath: import.meta.env.BASE_URL,
      signal,
    }),
    fetchOptional<Profile>("profile.json", signal),
    fetchOptional<FortuneData>("fortunes.json", signal),
  ]);
  return {
    lang,
    i18n,
    socials: profile?.socials ?? null,
    fortunes: (fortunes?.fortunes ?? []).map((fortune) => fortune[lang]),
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
