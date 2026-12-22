import { describe, expect, it } from "vite-plus/test";
import { langFromPath, localizePath } from "./langPath";

describe("langFromPath", () => {
  it.each([
    ["/", "ja"],
    ["/infrastructure", "ja"],
    ["/english", "ja"],
    ["/en", "en"],
    ["/en/", "en"],
    ["/en/infrastructure", "en"],
  ])("%s is %s", (path, lang) => {
    expect(langFromPath(path)).toBe(lang);
  });
});

describe("localizePath", () => {
  it.each([
    ["/", "/en"],
    ["/#about", "/en#about"],
    ["/infrastructure", "/en/infrastructure"],
    ["/english", "/en/english"],
  ])("%s ⇄ %s", (ja, en) => {
    expect(localizePath(ja, "en")).toBe(en);
    expect(localizePath(en, "ja")).toBe(ja);
    expect(localizePath(ja, "ja")).toBe(ja);
    expect(localizePath(en, "en")).toBe(en);
  });

  it.each(["/en//evil.example/x", "//evil.example/x", "/en/\\evil.example/x", "//en//evil.example/x"])(
    "keeps %s on this site",
    (path) => {
      expect(localizePath(path, "ja")).toBe("/evil.example/x");
      expect(localizePath(path, "en")).toBe("/en/evil.example/x");
    },
  );
});
