import { Link } from "react-router";
import type { FeaturedProject, I18n, Language } from "../types";
import { localizePath } from "../utils/langPath";
import { pickLang } from "../utils/pickLang";

interface FeaturedProjectsProps {
  i18n: Pick<I18n, "projects">;
  projects: FeaturedProject[];
  lang: Language;
}

export const FeaturedProjects = ({ i18n, projects, lang }: FeaturedProjectsProps) => {
  if (projects.length === 0) return null;

  const ja = lang === "ja";

  return (
    <section id="featured" className="section featured">
      <div className="section-container">
        <h2 className="section-title">{i18n.projects.featured ?? i18n.projects.title}</h2>
        <div className="featured-grid">
          {projects.map((project) => {
            const linkLabel = pickLang(
              lang,
              project.link_label ?? "GitHub →",
              project.link_label_ja,
            );
            return (
              <article key={project.id} className="featured-card">
                <h3 className="featured-title">
                  {pickLang(lang, project.title, project.title_ja)}
                </h3>
                <p className="featured-tagline">
                  {pickLang(lang, project.tagline, project.tagline_ja)}
                </p>
                <p className="featured-background">
                  {pickLang(lang, project.background, project.background_ja)}
                </p>
                <ul className="featured-points">
                  {(ja && project.points_ja ? project.points_ja : project.points).map(
                    (point, idx) => (
                      <li key={idx}>{point}</li>
                    ),
                  )}
                </ul>
                <div className="featured-footer">
                  <div className="featured-tech">
                    {project.tech.map((item) => (
                      <span key={item} className="featured-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                  {project.demo && (
                    <a
                      href={project.demo}
                      className="featured-link featured-link--demo"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {pickLang(lang, project.demo_label ?? "Live demo", project.demo_label_ja)}
                    </a>
                  )}
                  {project.link &&
                    (project.link_internal ? (
                      <Link to={localizePath(project.link, lang)} className="featured-link">
                        {linkLabel}
                      </Link>
                    ) : (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="featured-link"
                      >
                        {linkLabel}
                      </a>
                    ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
