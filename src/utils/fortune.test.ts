import { describe, expect, it } from "vite-plus/test";
import { pickFortune } from "./fortune";

describe("pickFortune", () => {
  it("returns null when there is nothing to show", () => {
    expect(pickFortune(0, null)).toBeNull();
  });

  it("returns the only entry", () => {
    expect(pickFortune(1, null)).toBe(0);
    expect(pickFortune(1, 0)).toBe(0);
  });

  it("stays in range on the first pick, even at the edge of random()", () => {
    expect(pickFortune(5, null, () => 0)).toBe(0);
    expect(pickFortune(5, null, () => 0.9999999)).toBe(4);
  });

  it("never repeats the previous entry", () => {
    for (let previous = 0; previous < 4; previous += 1) {
      for (const r of [0, 0.25, 0.5, 0.75, 0.9999999]) {
        const next = pickFortune(4, previous, () => r);
        expect(next).not.toBe(previous);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThan(4);
      }
    }
  });

  it("treats an out-of-range previous index as a first pick", () => {
    expect(pickFortune(3, 7, () => 0)).toBe(0);
  });
});
