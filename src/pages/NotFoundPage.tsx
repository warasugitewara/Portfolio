import { Link, useLocation } from "react-router";
import { RoomScene } from "../components/RoomScene";
import type { I18n, Language } from "../types";
import { localizePath } from "../utils/langPath";
import { missingCommand } from "../utils/missingCommand";

interface NotFoundPageProps {
  i18n: Pick<I18n, "notFound">;
  lang: Language;
}

/** 404 page: the missing path, read back as a shell command that doesn't exist. */
export const NotFoundPage = ({ i18n, lang }: NotFoundPageProps) => {
  const { pathname } = useLocation();
  const command = missingCommand(pathname);
  const t = i18n.notFound;

  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <title>404 - warasugi</title>
      <div className="room-cat">
        <RoomScene />
        <p className="room-cat__speech">{t?.cat}</p>
      </div>
      <h2 id="not-found-title" className="not-found__title">
        404 — {t?.title ?? "Not Found"}
      </h2>
      <div className="not-found__terminal">
        <p>
          <span className="not-found__prompt">warasugi@portfolio:~$</span> {command}
        </p>
        <p className="not-found__error">bash: {command}: command not found</p>
        <p>
          <span className="not-found__prompt">warasugi@portfolio:~$</span> ls
        </p>
        <p className="not-found__ls">infrastructure/</p>
        <p>
          <span className="not-found__prompt">warasugi@portfolio:~$</span>{" "}
          <span className="not-found__cursor" aria-hidden="true" />
        </p>
      </div>
      <p className="not-found__hint">{t?.hint}</p>
      <nav className="not-found__links" aria-label={t?.linksLabel}>
        <Link to={localizePath("/", lang)} className="not-found__link">
          cd ~ <span className="not-found__link-note"># {t?.home}</span>
        </Link>
        <Link to={localizePath("/infrastructure", lang)} className="not-found__link">
          cd ~/infrastructure <span className="not-found__link-note"># {t?.infrastructure}</span>
        </Link>
      </nav>
    </section>
  );
};
