import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router";
import { useLiveStatus } from "../hooks/useLiveStatus";
import { useTheme } from "../hooks/useTheme";
import type { I18n, Language, Profile } from "../types";
import { fillTemplate } from "../utils/fillTemplate";
import { pickFortune } from "../utils/fortune";
import { localizePath } from "../utils/langPath";
import type { LiveHost } from "../utils/liveStatus";

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "ja", label: "日本語" },
  { code: "en", label: "English" },
];

interface HeaderProps {
  lang: Language;
  i18n: Pick<I18n, "nav">;
  socials: Profile["socials"] | null;
}

export const Header = ({ lang, i18n, socials }: HeaderProps) => {
  const { pathname, hash } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const to = (path: string) => localizePath(path, lang);

  return (
    <header className="header">
      <div className="header-wrapper">
        <Link to={to("/")} style={{ textDecoration: "none", color: "inherit" }}>
          <h1 className="header-title">{i18n.nav.siteName ?? "warasugi"}</h1>
        </Link>
        <nav className="header-nav">
          <Link to={to("/#about")} className="nav-link">
            {i18n.nav.about}
          </Link>
          <Link to={to("/#skills")} className="nav-link">
            {i18n.nav.skills}
          </Link>
          <Link to={to("/infrastructure")} className="nav-link">
            {i18n.nav.infrastructure}
          </Link>
          <Link to={to("/#projects")} className="nav-link">
            {i18n.nav.projects}
          </Link>
          <Link to={to("/#contact")} className="nav-link">
            {i18n.nav.contact}
          </Link>
          <div className="lang-switcher">
            {socials?.github && (
              <a
                className="social-link"
                href={socials.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
              >
                
              </a>
            )}
            {socials?.twitter && (
              <a
                className="social-link social-link--x"
                href={socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                title="X"
              >
                X
              </a>
            )}
            {LANGUAGES.map(({ code, label }) => (
              <Link
                key={code}
                to={localizePath(`${pathname}${hash}`, code)}
                className={`lang-btn ${lang === code ? "active" : ""}`}
                hrefLang={code}
                lang={code}
                aria-current={lang === code ? "true" : undefined}
                preventScrollReset
              >
                {label}
              </Link>
            ))}
            <button
              className="theme-btn"
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? "" : ""}
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};

interface HostLineProps {
  t: I18n["footer"];
  host: LiveHost;
}

/** How the machine that returned this page is doing right now. */
const HostLine = ({ t, host: { cpu, temp, days, ups } }: HostLineProps) => (
  <p className="footer__line">
    <span className="footer__prompt" aria-hidden="true">
      $ uptime
    </span>
    {t.host}{" "}
    <span className="footer__values">
      {[
        fillTemplate(t.hostCpu, { cpu }),
        ...(temp === undefined ? [] : [fillTemplate(t.hostTemp, { temp })]),
        fillTemplate(t.hostDays, { days }),
        ...(ups === undefined ? [] : [fillTemplate(t.hostUps, { ups })]),
      ].join(" · ")}
    </span>
  </p>
);

const subscribeNever = () => () => {};

interface FooterProps {
  i18n: Pick<I18n, "footer">;
  fortunes: string[];
}

export const Footer = ({ i18n, fortunes }: FooterProps) => {
  const [index, setIndex] = useState(() => pickFortune(fortunes.length, null));
  // The line is random, so it cannot be part of the prerendered HTML.
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

  const live = useLiveStatus();

  const fortune = !hydrated || index === null ? undefined : fortunes[index];
  const showNext = () => setIndex((previous) => pickFortune(fortunes.length, previous));

  return (
    <footer className="footer">
      {live && <HostLine t={i18n.footer} host={live.host} />}
      {fortune && (
        <p className="footer__line">
          <span className="footer__prompt" aria-hidden="true">
            $ fortune
          </span>
          <span className="footer__fortune-text" aria-live="polite">
            {fortune}
          </span>
          {fortunes.length > 1 && (
            <button
              type="button"
              className="footer__fortune-next"
              onClick={showNext}
              aria-label={i18n.footer.fortuneNextLabel}
            >
              {i18n.footer.fortuneNext}
            </button>
          )}
        </p>
      )}
      <p>{i18n.footer.copyright}</p>
    </footer>
  );
};

interface LayoutProps {
  children: React.ReactNode;
  lang: Language;
  i18n: Pick<I18n, "nav" | "footer">;
  socials: Profile["socials"] | null;
  fortunes: string[];
}

export const Layout = ({ children, lang, i18n, socials, fortunes }: LayoutProps) => {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="app">
      <Header lang={lang} i18n={i18n} socials={socials} />
      <main className="main">{children}</main>
      <Footer i18n={i18n} fortunes={fortunes} />
    </div>
  );
};
