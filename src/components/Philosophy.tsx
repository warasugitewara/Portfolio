import type { I18n, Language, Principle } from "../types";
import { pickLang } from "../utils/pickLang";

interface PhilosophyProps {
  i18n: Pick<I18n, "philosophy">;
  principles: Principle[];
  lang: Language;
}

export const Philosophy = ({ i18n, principles, lang }: PhilosophyProps) => {
  return (
    <section id="philosophy" className="section philosophy">
      <div className="section-container">
        <h2 className="section-title">{i18n.philosophy.title}</h2>
        <div className="principles-grid">
          {principles.map((principle) => (
            <div key={principle.title} className="principle-card">
              <h3 className="principle-title">
                {pickLang(lang, principle.title, principle.title_ja)}
              </h3>
              <p className="principle-description">
                {pickLang(lang, principle.description, principle.description_ja)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
