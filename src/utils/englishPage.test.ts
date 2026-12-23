import { describe, expect, it } from "vite-plus/test";
import infrastructure from "../../public/data/infrastructure.json";
import profile from "../../public/data/profile.json";
import room from "../../public/data/room.json";
import setup from "../../public/data/setup.json";
import skills from "../../public/data/skills.json";

const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff]/;

/** Paths of Japanese texts without the `_en` twin the English page needs. */
const untranslated = (value: unknown, path = "", hasTwin = false): string[] => {
  if (typeof value === "string") return !hasTwin && JAPANESE.test(value) ? [path] : [];
  if (Array.isArray(value))
    return value.flatMap((v, i) => untranslated(v, `${path}[${i}]`, hasTwin));
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) =>
    untranslated(
      child,
      `${path}.${key}`,
      hasTwin || `${key}_en` in value || (key.endsWith("_ja") && key.slice(0, -3) in value),
    ),
  );
};

describe("infrastructure.json", () => {
  it("has an English text for every Japanese one", () => {
    expect(untranslated(infrastructure)).toEqual([]);
  });
});

describe.each([
  ["profile.json", profile],
  ["skills.json", skills],
  ["setup.json", setup],
  ["room.json", room],
])("%s", (_file, data) => {
  it("has an English text for every Japanese one", () => {
    expect(untranslated(data)).toEqual([]);
  });
});
