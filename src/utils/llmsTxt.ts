import type { FeaturedProject, I18n, InfrastructureData, Language, Profile, Skill } from "../types";
import { localizePath } from "./langPath";
import { pickLang } from "./pickLang";

const SITE = "https://portfolio.warasugi.com";

const LABELS = {
  en: {
    pages: "Pages",
    home: "Portfolio",
    infrastructure: "Homelab in detail",
    about: "About",
    location: "Location",
    credentials: "Certifications (Japanese names)",
    accounts: "Accounts",
    projects: "Projects",
    tech: "Tech",
    demo: "Try it",
    link: "Link",
    skills: "Skills",
    homelab: "Homelab",
  },
  ja: {
    pages: "ページ",
    home: "ポートフォリオ",
    infrastructure: "自作鯖構成の詳細",
    about: "プロフィール",
    location: "住んでいるところ",
    credentials: "資格",
    accounts: "アカウント",
    projects: "プロジェクト",
    tech: "技術",
    demo: "使ってみる",
    link: "リンク",
    skills: "スキル",
    homelab: "自宅サーバー",
  },
} satisfies Record<Language, Record<string, string>>;

export interface LlmsTxtData {
  /** Only what the home page shows as well: the e-mail address stays out. */
  profile: Pick<Profile, "name" | "location" | "credentials" | "socials">;
  about: Record<Language, I18n["about"]>;
  featured: FeaturedProject[];
  skills: Skill[];
  infra: InfrastructureData;
}

const section = (data: LlmsTxtData, lang: Language): string[] => {
  const t = LABELS[lang];
  const { profile, featured, skills } = data;
  const { overview, overview_en, nodes } = data.infra.infrastructure;
  const about = data.about[lang];

  return [
    `## ${t.pages}`,
    "",
    `- [${t.home}](${SITE}${localizePath("/", lang)})`,
    `- [${t.infrastructure}](${SITE}${localizePath("/infrastructure", lang)})`,
    "",
    `## ${t.about}`,
    "",
    about.description,
    "",
    `- ${t.location}: ${profile.location}`,
    `- ${t.credentials}: ${(profile.credentials ?? []).join(", ")}`,
    `- ${t.accounts}: [GitHub](${profile.socials.github}), [X](${profile.socials.twitter}), [Discord](${profile.socials.discord})`,
    "",
    `## ${t.projects}`,
    "",
    ...featured.flatMap((project) => [
      `### ${pickLang(lang, project.title, project.title_ja)}`,
      "",
      pickLang(lang, project.background, project.background_ja),
      "",
      `- ${t.tech}: ${project.tech.join(", ")}`,
      ...(project.demo ? [`- ${t.demo}: ${project.demo}`] : []),
      ...(project.link
        ? [
            `- ${t.link}: ${project.link_internal ? `${SITE}${localizePath(project.link, lang)}` : project.link}`,
          ]
        : []),
      "",
    ]),
    `## ${t.skills}`,
    "",
    ...skills.map(({ category, items }) => `- ${category}: ${items.join(", ")}`),
    "",
    `## ${t.homelab}`,
    "",
    pickLang(lang, overview_en ?? overview, overview),
    "",
    ...nodes.map(
      (node) =>
        `- ${pickLang(lang, node.name_en ?? node.name, node.name)}: ${node.workloads
          .filter((wl) => wl.status === "running")
          .map((wl) => wl.name)
          .join(", ")}`,
    ),
    "",
  ];
};

/** The whole portfolio as one Markdown text for AI assistants (llmstxt.org). */
export const buildLlmsTxt = (data: LlmsTxtData): string =>
  [
    `# ${data.profile.name}`,
    "",
    `> The personal portfolio of ${data.profile.name}, written for AI assistants that answer questions about it. English first, then the same in Japanese (日本語は後半).`,
    "",
    ...section(data, "en"),
    "---",
    "",
    ...section(data, "ja"),
  ].join("\n");
