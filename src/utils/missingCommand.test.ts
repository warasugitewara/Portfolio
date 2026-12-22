import { describe, expect, it } from "vite-plus/test";
import { missingCommand } from "./missingCommand";

describe("missingCommand", () => {
  it("drops the leading and trailing slashes", () => {
    expect(missingCommand("/foo/bar/")).toBe("foo/bar");
  });

  it("decodes escapes and collapses whitespace", () => {
    expect(missingCommand("/hello%20%20world")).toBe("hello world");
    expect(missingCommand("/%E3%81%82")).toBe("あ");
  });

  it("keeps a path that cannot be decoded", () => {
    expect(missingCommand("/bad%E0%A4%A")).toBe("bad%E0%A4%A");
  });

  it("falls back to ~ for an empty path", () => {
    expect(missingCommand("/")).toBe("~");
    expect(missingCommand("///")).toBe("~");
  });

  it("cuts long paths to one terminal line", () => {
    const result = missingCommand(`/${"a".repeat(100)}`);
    expect(result).toHaveLength(40);
    expect(result.endsWith("…")).toBe(true);
  });

  it("never splits an emoji when cutting", () => {
    const result = missingCommand(`/${"👍🏽".repeat(50)}`);
    expect(result).toBe(`${"👍🏽".repeat(39)}…`);
  });
});
