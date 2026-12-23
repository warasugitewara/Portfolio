import { useEffect } from "react";
import { useLocation } from "react-router";
import { Room } from "../components/Room";
import { About } from "../components/About";
import { Snake } from "../components/Snake";
import { Setup } from "../components/Setup";
import { Skills } from "../components/Skills";
import { Philosophy } from "../components/Philosophy";
import { FeaturedProjects } from "../components/FeaturedProjects";
import { Projects } from "../components/Projects";
import { Contact } from "../components/Contact";
import { PageMeta } from "../components/PageMeta";
import type {
  ClusterSummary,
  FeaturedProject,
  I18n,
  Language,
  Principle,
  Profile,
  RoomData,
  SetupGroup,
  Skill,
} from "../types";
import { browserHashAnchorEnv, keepSectionInView } from "../utils/hashAnchor";

interface HomePageProps {
  i18n: Pick<
    I18n,
    "hero" | "room" | "about" | "setup" | "skills" | "philosophy" | "projects" | "contact"
  >;
  lang: Language;
  profile: Pick<
    Profile,
    | "avatar"
    | "location"
    | "location_en"
    | "school"
    | "school_en"
    | "github"
    | "credentials"
    | "credentials_en"
    | "stats"
    | "socials"
  >;
  infra: ClusterSummary;
  room: RoomData;
  fortunes: string[];
  setup: SetupGroup[];
  skills: Skill[];
  principles: Principle[];
  featured: FeaturedProject[];
}

export const HomePage = ({
  i18n,
  lang,
  profile,
  infra,
  room,
  fortunes,
  setup,
  skills,
  principles,
  featured,
}: HomePageProps) => {
  const metaDescription = `${i18n.hero.subtitle} — ${i18n.about.description}`;
  const { hash } = useLocation();

  // /#contact etc.: stay on that section while the GitHub list above it loads.
  useEffect(() => keepSectionInView(hash, browserHashAnchorEnv()), [hash]);

  return (
    <>
      <PageMeta
        title={`${i18n.hero.title} - Portfolio`}
        description={metaDescription}
        path="/"
        lang={lang}
      />
      <Room i18n={i18n} room={room} infra={infra} fortunes={fortunes} lang={lang} />
      <FeaturedProjects i18n={i18n} projects={featured} lang={lang} />
      <Projects i18n={i18n} lang={lang} />
      <About i18n={i18n} profile={profile} infra={infra} lang={lang} />
      <Setup i18n={i18n} groups={setup} lang={lang} />
      <Skills i18n={i18n} skills={skills} lang={lang} />
      <Philosophy i18n={i18n} principles={principles} lang={lang} />
      <Snake />
      <Contact i18n={i18n} profile={profile} />
    </>
  );
};
