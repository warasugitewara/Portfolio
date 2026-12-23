import type { ClusterSummary, I18n, Language, Profile } from "../types";
import { resolveStats } from "../utils/infraStats";
import { pickLang } from "../utils/pickLang";

interface AboutProps {
  i18n: Pick<I18n, "about">;
  profile: Pick<
    Profile,
    | "avatar"
    | "location"
    | "location_en"
    | "school"
    | "school_en"
    | "credentials"
    | "credentials_en"
    | "github"
    | "stats"
  >;
  /** Live cluster data; the countable stats are derived from it. */
  infra: ClusterSummary;
  lang: Language;
}

export const About = ({ i18n, profile, infra, lang }: AboutProps) => {
  const t = i18n.about;

  return (
    <section id="about" className="section about">
      <h2 className="section-title">{t.title}</h2>
      <div className="about-layout">
        <img
          className="about-avatar"
          src={profile.avatar}
          alt="warasugi"
          width={128}
          height={128}
          loading="lazy"
        />
        <div className="about-content">
          <p>{t.description}</p>
          <p>{t.hobby}</p>
          <dl className="about-facts">
            <div>
              <dt>{t.location}</dt>
              <dd>{pickLang(lang, profile.location_en ?? profile.location, profile.location)}</dd>
            </div>
            <div>
              <dt>{t.school}</dt>
              <dd>{pickLang(lang, profile.school_en ?? profile.school, profile.school)}</dd>
            </div>
            <div>
              <dt>{t.credentials}</dt>
              <dd>
                {lang === "ja"
                  ? (profile.credentials ?? []).join("、")
                  : (profile.credentials_en ?? profile.credentials ?? []).join(", ")}
              </dd>
            </div>
            <div>
              <dt>GitHub</dt>
              <dd>
                <a href={profile.github} target="_blank" rel="noopener noreferrer">
                  @warasugitewara
                </a>
              </dd>
            </div>
          </dl>
        </div>
        <ul className="about-stats">
          {resolveStats(profile, infra).map((stat) => (
            <li key={stat.label}>
              <strong>{stat.value}</strong> {pickLang(lang, stat.label, stat.label_ja)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
