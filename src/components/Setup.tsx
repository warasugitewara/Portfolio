import type { I18n, Language, SetupGroup } from "../types";
import { pickLang } from "../utils/pickLang";

interface SetupProps {
  i18n: Pick<I18n, "setup">;
  groups: SetupGroup[];
  lang: Language;
}

/** The tools behind the "CLI-focused" claim, named rather than asserted. */
export const Setup = ({ i18n, groups, lang }: SetupProps) => {
  if (!groups.length) return null;

  return (
    <section id="setup" className="section">
      <h2 className="section-title">{i18n.setup?.title ?? ""}</h2>
      <dl className="setup">
        {groups.map((group) => (
          <div key={group.label} className="setup__group">
            <dt className="setup__label">
              {pickLang(lang, group.label_en ?? group.label, group.label)}
            </dt>
            <dd className="setup__items">
              {(lang === "en" ? (group.items_en ?? group.items) : group.items).map((item) => (
                <span key={item} className="setup__item">
                  {item}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
