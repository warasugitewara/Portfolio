import type { I18n, Language, Skill } from "../types";

interface SkillsProps {
  i18n: Pick<I18n, "skills">;
  skills: Skill[];
  lang: Language;
}

export const Skills = ({ i18n, skills, lang }: SkillsProps) => {
  return (
    <section id="skills" className="section skills">
      <div className="section-container">
        <h2 className="section-title">{i18n.skills.title}</h2>
        <div className="skills-grid">
          {skills.map((skill) => (
            <div key={skill.category} className="skill-category">
              <h3 className="skill-category-title">{skill.category}</h3>
              <div className="skill-items">
                {(lang === "en" ? (skill.items_en ?? skill.items) : skill.items).map((item) => (
                  <span key={item} className="skill-item">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
