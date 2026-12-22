import type { ClusterSummary, I18n, Language, Profile } from "../types";
import { pickLang } from "../utils/pickLang";
import { resolveStats } from "../utils/infraStats";
import { ClusterBoard } from "./ClusterBoard";

interface HeroProps {
  i18n: Pick<I18n, "hero"> | null;
  profile: Pick<Profile, "avatar" | "location" | "stats" | "credentials"> | null;
  /** Live cluster data; the countable stats are derived from it. */
  infra: ClusterSummary | null;
  lang: Language;
}

export const Hero = ({ i18n, profile, infra, lang }: HeroProps) => {
  if (!i18n) return null;

  const avatar = profile?.avatar ?? "";
  const stats = resolveStats(profile, infra);

  return (
    <section className="hero">
      <div className="hero-container">
        {avatar && (
          <div className="hero-avatar">
            <a href="https://github.com/warasugitewara" target="_blank" rel="noopener noreferrer">
              <img src={avatar} alt="warasugi" loading="eager" />
            </a>
          </div>
        )}
        <div className="hero-content">
          <h1 className="hero-title">{i18n.hero.title}</h1>
          <p className="hero-subtitle">{i18n.hero.subtitle}</p>
          {profile && (
            <p className="hero-location">
              {""} {profile.location}
            </p>
          )}
          {stats.length > 0 && (
            <div className="hero-stats">
              {stats.map((stat) => (
                <div key={`${stat.value}-${stat.label}`} className="hero-stat">
                  <span className="hero-stat__value">{stat.value}</span>
                  <span className="hero-stat__label">
                    {pickLang(lang, stat.label, stat.label_ja)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <ClusterBoard
          infra={infra}
          labels={{
            title: i18n.hero.boardTitle,
            running: i18n.hero.boardRunning,
            stopped: i18n.hero.boardStopped,
          }}
        />
      </div>
    </section>
  );
};
