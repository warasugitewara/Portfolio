import { describe, expect, it } from "vite-plus/test";
import { hasJapanese } from "./japaneseText";

describe("hasJapanese", () => {
  it("finds kana and kanji", () => {
    expect(hasJapanese("Discord の読み上げ bot")).toBe(true);
    expect(hasJapanese("自宅鯖")).toBe(true);
  });

  it("leaves English alone", () => {
    expect(hasJapanese("A Paper plugin for elevators")).toBe(false);
    expect(hasJapanese("")).toBe(false);
  });
});
