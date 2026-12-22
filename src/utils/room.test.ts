import { describe, expect, it } from "vite-plus/test";
import { loadHome } from "../data.server";
import errorText from "../error-text.json";
import subsetText from "../assets/fonts/dotgothic16-subset.txt?raw";
import { fillTemplate } from "./fillTemplate";

describe("fillTemplate", () => {
  it("fills known names and leaves unknown ones visible", () => {
    expect(fillTemplate("{a} of {b}", { a: 0 })).toBe("0 of {b}");
  });
});

describe("room data", () => {
  it("shows every cluster node as an object", async () => {
    const { room, infra } = await loadHome("ja");
    const pveNodes = infra.infrastructure.nodes.filter((node) => node.kind === "pve");
    expect(room.objects.flatMap(({ node }) => node ?? [])).toEqual(pveNodes.map(({ id }) => id));
  });

  it("gives everything else something to say", async () => {
    const { room } = await loadHome("ja");
    const silent = room.objects.filter(
      ({ node, lead, items }) => !node && !(lead && items?.length),
    );
    expect(silent).toEqual([]);
  });

  it("keeps every object inside the 480x256 drawing", async () => {
    const { room } = await loadHome("ja");
    const outside = [room.lamp, room.cat, ...room.objects.map(({ box }) => box)].filter(
      ([x, y, w, h]) => x < 0 || y < 0 || x + w > 480 || y + h > 256,
    );
    expect(outside).toEqual([]);
  });
});

describe("pixel font subset", () => {
  // Fails after new text goes into public/data: run scripts/subset-dotgothic.py.
  it.each(["ja", "en"] as const)("covers the home page text (%s)", async (lang) => {
    const { i18n, room, infra, featured, principles, skills, fortunes } = await loadHome(lang);
    const text = JSON.stringify([
      i18n,
      room,
      infra,
      featured,
      principles,
      skills,
      fortunes,
      errorText[lang],
    ]);
    const subset = new Set(subsetText);
    // Icons (private use area) come from the console font.
    const missing = [...new Set(text)].filter((ch) => !subset.has(ch) && !/[\p{Co}\s]/u.test(ch));
    expect(missing).toEqual([]);
  });
});
