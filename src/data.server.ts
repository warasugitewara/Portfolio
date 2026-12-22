import { readFile } from "node:fs/promises";
import type {
  FeaturedProject,
  FortuneData,
  I18n,
  InfrastructureData,
  Language,
  Principle,
  Profile,
  SetupData,
  Skill,
} from "./types";
import { localize } from "./utils/localize";

/*
 * Build-time data for the prerendered pages. Whatever these functions return is
 * embedded in the HTML, so each one returns only what its page renders.
 */

const readData = async <T>(file: string): Promise<T> =>
  JSON.parse(await readFile(`public/data/${file}`, "utf-8")) as T;

const readI18n = (lang: Language) => readData<I18n>(`i18n-${lang}.json`);

export const loadSite = async (lang: Language) => {
  const [{ nav, footer }, { socials }, { fortunes }] = await Promise.all([
    readI18n(lang),
    readData<Profile>("profile.json"),
    readData<FortuneData>("fortunes.json"),
  ]);
  return {
    lang,
    i18n: { nav, footer },
    socials,
    fortunes: fortunes.map((fortune) => fortune[lang]),
  };
};

export const loadHome = async (lang: Language) => {
  const [i18n, profile, infra, setup, skills, philosophy, featured] = await Promise.all([
    readI18n(lang),
    readData<Profile>("profile.json"),
    readData<InfrastructureData>("infrastructure.json"),
    readData<SetupData>("setup.json"),
    readData<{ skills: Skill[] }>("skills.json"),
    readData<{ philosophy: { principles: Principle[] } }>("philosophy.json"),
    readData<{ featured: FeaturedProject[] }>("featured.json"),
  ]);
  const { avatar, location, school, github, credentials, stats, socials } = profile;

  return {
    lang,
    i18n: {
      hero: i18n.hero,
      about: i18n.about,
      setup: i18n.setup,
      skills: i18n.skills,
      philosophy: i18n.philosophy,
      projects: i18n.projects,
      contact: i18n.contact,
    },
    ...localize(
      {
        profile: { avatar, location, school, github, credentials, stats, socials },
        setup: setup.setup.groups,
        skills: skills.skills,
        principles: philosophy.philosophy.principles,
        featured: featured.featured,
      },
      lang,
    ),
    infra: {
      infrastructure: {
        nodes: infra.infrastructure.nodes.map(({ id, kind, name, hardware, workloads }) => ({
          id,
          kind,
          name,
          hardware: { cores: hardware.cores, memGiB: hardware.memGiB },
          workloads: workloads.map((wl) => ({
            kind: wl.kind,
            vmid: wl.vmid,
            name: wl.name,
            status: wl.status,
          })),
        })),
      },
    },
  };
};

export const loadInfrastructure = async (lang: Language) => {
  const [{ infrastructure }, infra] = await Promise.all([
    readI18n(lang),
    readData<InfrastructureData>("infrastructure.json"),
  ]);
  return { lang, i18n: { infrastructure }, infra: localize(infra, lang) };
};
