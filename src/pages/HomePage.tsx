import { Hero } from "../components/Hero";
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
  SetupGroup,
  Skill,
} from "../types";

interface HomePageProps {
  i18n: Pick<
    I18n,
    "hero" | "about" | "setup" | "skills" | "philosophy" | "projects" | "contact"
  >;
  lang: Language;
  profile: Pick<
    Profile,
    "avatar" | "location" | "school" | "github" | "credentials" | "stats" | "socials"
  >;
  infra: ClusterSummary;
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
  setup,
  skills,
  principles,
  featured,
}: HomePageProps) => {
  const metaDescription = `${i18n.hero.subtitle} — ${i18n.about.description}`;

  return (
    <>
      <PageMeta
        title={`${i18n.hero.title} - Portfolio`}
        description={metaDescription}
        path="/"
        lang={lang}
      />
      <Hero i18n={i18n} profile={profile} infra={infra} lang={lang} />
      <About i18n={i18n} profile={profile} />
      <Snake />
      <Setup i18n={i18n} groups={setup} lang={lang} />
      <Skills i18n={i18n} skills={skills} />
      <Philosophy i18n={i18n} principles={principles} lang={lang} />
      <FeaturedProjects i18n={i18n} projects={featured} lang={lang} />
      <Projects i18n={i18n} lang={lang} />
      <Contact i18n={i18n} profile={profile} />
    </>
  );
};
