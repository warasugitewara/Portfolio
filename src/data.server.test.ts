import { describe, expect, it } from "vite-plus/test";
import { loadHome, loadInfrastructure, loadSite } from "./data.server";
import type { Language } from "./types";
import { localize } from "./utils/localize";

const LANGS: Language[] = ["ja", "en"];

const keysOf = (value: unknown): string[] =>
  typeof value === "object" && value !== null
    ? Object.entries(value).flatMap(([key, child]) => [key, ...keysOf(child)])
    : [];

describe("localize", () => {
  it("drops only the variant the language does not show", () => {
    const data = { a: "a", a_en: "A", list: [{ b: "B", b_ja: "b" }], only_en: "kept" };
    expect(localize(data, "ja")).toEqual({ a: "a", list: [{ b: "B", b_ja: "b" }], only_en: "kept" });
    expect(localize(data, "en")).toEqual({ a: "a", a_en: "A", list: [{ b: "B" }], only_en: "kept" });
  });
});

describe.each(LANGS)("prerendered data (%s)", (lang) => {
  it("embeds a single language", async () => {
    const unused = lang === "ja" ? "_en" : "_ja";
    const data = [await loadSite(lang), await loadHome(lang), await loadInfrastructure(lang)];
    expect(keysOf(data).filter((key) => key.endsWith(unused))).toEqual([]);
  });

  it("does not embed the e-mail address, which no page shows", async () => {
    const data = [await loadSite(lang), await loadHome(lang), await loadInfrastructure(lang)];
    expect(keysOf(data)).not.toContain("email");
  });
});
