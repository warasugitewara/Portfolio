import { Link } from "react-router";
import type { Language } from "../types";
import { localizePath } from "../utils/langPath";

interface RecoveryLinksProps {
  lang: Language;
  text: Record<"linksLabel" | "home" | "infrastructure" | "llms", string | undefined>;
  /** Load the target from scratch, for when the app itself is in a broken state. */
  reloadDocument?: boolean;
}

/** The ways out of the 404 and error pages. */
export const RecoveryLinks = ({ lang, text, reloadDocument }: RecoveryLinksProps) => (
  <nav className="recovery-links" aria-label={text.linksLabel}>
    <Link
      to={localizePath("/", lang)}
      reloadDocument={reloadDocument}
      className="recovery-button recovery-button--main"
    >
      {text.home}
    </Link>
    <Link
      to={localizePath("/infrastructure", lang)}
      reloadDocument={reloadDocument}
      className="recovery-button"
    >
      {text.infrastructure}
    </Link>
    {/* A plain file, not a page of the app. */}
    <a href="/llms.txt" className="recovery-button">
      {text.llms ?? "llms.txt"}
    </a>
  </nav>
);
