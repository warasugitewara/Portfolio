import { describe, expect, it } from "vite-plus/test";
import { parsePlace, skyAt } from "./sky";

// Sunrise and sunset in Tokyo as published by the National Astronomical Observatory of Japan
// (https://eco.mtk.nao.ac.jp/koyomi/dni/), for the place it uses.
const TOKYO = { latitude: 35.6581, longitude: 139.7414 };
const PUBLISHED = [
  ["2026-06-01", "04:27", "18:51"],
  ["2026-06-21", "04:25", "19:00"],
  ["2026-12-01", "06:32", "16:28"],
  ["2026-12-22", "06:47", "16:32"],
  ["2026-12-31", "06:50", "16:37"],
];

describe("skyAt", () => {
  it.each(PUBLISHED)("turns within a minute of the published times on %s", (date, rise, set) => {
    const around = (time: string) =>
      [-60_000, 60_000].map((ms) =>
        skyAt(Date.parse(`${date}T${time}:00+09:00`) + ms, TOKYO),
      );

    expect(around(rise)).toEqual(["night", "day"]);
    expect(around(set)).toEqual(["day", "night"]);
  });
});

describe("parsePlace", () => {
  it("keeps only whole degrees", () => {
    expect(parsePlace("-33.86, 151.21")).toEqual({ latitude: -34, longitude: 151 });
  });

  it.each([undefined, "", "somewhere", "35", "35,", "95,10", "1,2,3"])(
    "falls back to Tokyo for %j",
    (text) => {
      expect(parsePlace(text)).toEqual({ latitude: 36, longitude: 140 });
    },
  );
});
