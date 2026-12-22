import { useLocation } from "react-router";
import { RecoveryLinks } from "../components/RecoveryLinks";
import { SleepyCat } from "../components/SleepyCat";
import { Appear, TYPE_MS, Typed } from "../components/Typed";
import type { I18n, Language } from "../types";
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
  const lines = [t?.cat, t?.catPoke1, t?.catPoke2, t?.catPoke3, t?.catPoke4].filter(
    (line) => line !== undefined,
  );

  // When each line of the terminal shows up, in ms.
  const errorAt = 400 + Array.from(command).length * TYPE_MS + 250;
  const lsAt = errorAt + 700;
  const listAt = lsAt + 350;

  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <title>404 - warasugi</title>
      <SleepyCat label={t?.catLabel} lines={lines} />
      <h2 id="not-found-title" className="not-found__title">
        404 — {t?.title ?? "Not Found"}
      </h2>
      <div className="not-found__terminal">
        <p>
          <span className="not-found__prompt">warasugi@portfolio:~$</span>{" "}
          <Typed text={command} delay={400} />
        </p>
        <p className="not-found__error">
          <Appear delay={errorAt}>bash: {command}: command not found</Appear>
        </p>
        <p>
          <Appear delay={errorAt}>
            <span className="not-found__prompt">warasugi@portfolio:~$</span>{" "}
          </Appear>
          <Typed text="ls" delay={lsAt} />
        </p>
        <p className="not-found__ls">
          <Appear delay={listAt}>infrastructure/ llms.txt</Appear>
        </p>
        <p>
          <Appear delay={listAt}>
            <span className="not-found__prompt">warasugi@portfolio:~$</span>{" "}
            <span className="not-found__cursor" aria-hidden="true" />
          </Appear>
        </p>
      </div>
      <p className="not-found__hint">{t?.hint}</p>
      <RecoveryLinks
        lang={lang}
        text={{
          linksLabel: t?.linksLabel,
          home: t?.home,
          infrastructure: t?.infrastructure,
          llms: t?.llms,
        }}
      />
    </section>
  );
};
