import { useLayoutEffect } from "react";
import { Link, useLocation } from "react-router";
import errorText from "../error-text.json";
import { langFromPath, localizePath } from "../utils/langPath";
import { restoreSky } from "../utils/sky";
import { RecoveryLinks } from "./RecoveryLinks";
import "../styles/room.css";

/**
 * Shown when a page fails to load or render. Its text is bundled
 * (src/error-text.json) because fetching data is what may have failed.
 */
export const ErrorPage = () => {
  const lang = langFromPath(useLocation().pathname);
  const t = errorText[lang];

  // Switching to the error page mounts <html> again, which resets the theme and the sky.
  useLayoutEffect(() => {
    restoreSky();
    try {
      if (localStorage.getItem("theme") === "light") {
        document.documentElement.dataset.theme = "light";
      }
    } catch {
      // Storage is blocked: stay with the default theme.
    }
  }, []);

  return (
    <>
      <title>{`${t.title} - warasugi`}</title>
      <header className="header">
        <div className="header-wrapper">
          <Link to={localizePath("/", lang)} reloadDocument className="header-title">
            {t.siteName}
          </Link>
        </div>
      </header>
      <main className="not-found" role="alert">
        <div className="cat-scene cat-scene--unplugged">
          <div className="cat-scene__picture" />
          <p className="cat-scene__speech">{t.cat}</p>
        </div>
        <h1 className="not-found__title">{t.title}</h1>
        <p className="not-found__hint">{t.hint}</p>
        <button
          type="button"
          className="recovery-button recovery-button--retry"
          onClick={() => window.location.reload()}
        >
          {t.retry}
        </button>
        <RecoveryLinks lang={lang} text={t} reloadDocument />
      </main>
    </>
  );
};
