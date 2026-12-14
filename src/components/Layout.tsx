import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { FortuneData, I18n, Language, Profile } from "../types";
import { pickFortune } from "../utils/fortune";
import { getDataUrl } from "../utils/path";

interface HeaderProps {
  lang: Language;
  i18n: I18n;
  onLanguageSwitch: (lang: Language) => void;
  onThemeToggle: () => void;
  theme: string;
}

export const Header = ({ lang, i18n, onLanguageSwitch, onThemeToggle, theme }: HeaderProps) => {
  const [socials, setSocials] = useState<Profile["socials"] | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(getDataUrl("profile.json"));
        if (!response.ok) throw new Error(`Failed to load profile: ${response.status}`);
        const profile = (await response.json()) as Profile;
        setSocials(profile.socials);
      } catch (error) {
        console.error("Failed to load profile:", error);
      }
    };
    void load();
  }, []);

  return (
    <header className="header">
      <div className="header-wrapper">
        <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
          <h1 className="header-title">warasugi</h1>
        </Link>
        <nav className="header-nav">
          <Link to="/#about" className="nav-link">
            {i18n.nav.about}
          </Link>
          <Link to="/#skills" className="nav-link">
            {i18n.nav.skills}
          </Link>
          <Link to="/infrastructure" className="nav-link">
            {i18n.nav.infrastructure}
          </Link>
          <Link to="/#projects" className="nav-link">
            {i18n.nav.projects}
          </Link>
          <Link to="/#contact" className="nav-link">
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
            <button
              className={`lang-btn ${lang === "ja" ? "active" : ""}`}
              onClick={() => onLanguageSwitch("ja")}
            >
              日本語
            </button>
            <button
              className={`lang-btn ${lang === "en" ? "active" : ""}`}
              onClick={() => onLanguageSwitch("en")}
            >
              English
            </button>
            <button
              className="theme-btn"
              onClick={onThemeToggle}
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

interface FooterProps {
  lang: Language;
  i18n: I18n;
}

export const Footer = ({ lang, i18n }: FooterProps) => {
  const [fortunes, setFortunes] = useState<FortuneData["fortunes"]>([]);
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(getDataUrl("fortunes.json"));
        if (!response.ok) throw new Error(`Failed to load fortunes: ${response.status}`);
        const data = (await response.json()) as FortuneData;
        const list = Array.isArray(data.fortunes) ? data.fortunes : [];
        setFortunes(list);
        setIndex(pickFortune(list.length, null));
      } catch (error) {
        console.error("Failed to load fortunes:", error);
      }
    };
    void load();
  }, []);

  const fortune = index === null ? undefined : fortunes[index];
  const showNext = () => setIndex((previous) => pickFortune(fortunes.length, previous));

  return (
    <footer className="footer">
      {fortune && (
        <p className="footer__fortune">
          <span className="footer__prompt" aria-hidden="true">
            $ fortune
          </span>
          <span className="footer__fortune-text" aria-live="polite">
            {lang === "ja" ? fortune.ja : fortune.en}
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
  i18n: I18n;
  onLanguageSwitch: (lang: Language) => void;
  onThemeToggle: () => void;
  theme: string;
}

export const Layout = ({
  children,
  lang,
  i18n,
  onLanguageSwitch,
  onThemeToggle,
  theme,
}: LayoutProps) => {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="app">
      <Header
        lang={lang}
        i18n={i18n}
        onLanguageSwitch={onLanguageSwitch}
        onThemeToggle={onThemeToggle}
        theme={theme}
      />
      <main className="main">{children}</main>
      <Footer lang={lang} i18n={i18n} />
    </div>
  );
};
