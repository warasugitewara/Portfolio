import { describe, expect, it } from "vite-plus/test";

// Everything under public/data and the page sources ends up on a public site.
const sources = import.meta.glob<string>(
  ["../../public/data/*.json", "../pages/*.tsx", "../components/*.tsx", "../../README.md"],
  { query: "?raw", import: "default", eager: true },
);

const PRIVATE_DETAILS: [string, RegExp][] = [
  ["private IPv4 address", /\b(?:10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\b/],
  ["private IPv4 range", /\b192\.168\./],
  ["network a machine belongs to", /(?<![\d.])[01]\.x/],
  ["SSH key type", /ed25519/i],
  ["e-mail address", /[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
];

describe("published text", () => {
  it("covers the data files and the pages", () => {
    expect(Object.keys(sources)).toContain("../../public/data/infrastructure.json");
    expect(Object.keys(sources)).toContain("../pages/InfrastructurePage.tsx");
  });

  it.each(PRIVATE_DETAILS)("never contains a %s", (_label, pattern) => {
    const hits = Object.entries(sources).flatMap(([file, text]) => {
      const match = pattern.exec(text);
      return match ? [`${file}: ${match[0]}`] : [];
    });
    expect(hits).toEqual([]);
  });
});
