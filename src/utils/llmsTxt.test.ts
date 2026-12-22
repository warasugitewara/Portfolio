import { describe, expect, it } from "vite-plus/test";
import { loadLlmsTxt } from "../data.server";

describe("llms.txt", () => {
  it("holds both languages and only absolute links", async () => {
    const text = await loadLlmsTxt();
    expect(text).toMatch(/^# warasugi\n\n> /);
    expect(text).toContain("## Projects");
    expect(text).toContain("## プロジェクト");
    expect(text).toContain("https://portfolio.warasugi.com/en/infrastructure");
    expect(text).not.toMatch(/\]\(\/|: \/|undefined/);
  });

  it("has no e-mail address", async () => {
    expect(await loadLlmsTxt()).not.toMatch(/[\w.+-]+@[\w-]+\.\w/);
  });
});
