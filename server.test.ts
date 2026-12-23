import { afterEach, describe, expect, it, vi } from "vite-plus/test";

Reflect.set(globalThis, "Bun", {
  write: async () => 0,
  file: () => ({
    exists: async () => false,
  }),
});

const { app } = await import("./server");

describe("API fallback", () => {
  it("returns a JSON 404 instead of the SPA HTML for unknown API routes", async () => {
    const response = await app.request("/api/unknown");

    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("application/json");
    await expect(response.json()).resolves.toEqual({ error: "not_found" });
  });
});

describe("live status", () => {
  const NOON = new Date("2026-12-24T12:00:00+09:00");
  const MIDNIGHT = new Date("2026-12-24T00:00:00+09:00");

  afterEach(() => {
    vi.useRealTimers();
  });

  it("knows the sky even while the host has not handed over a state", async () => {
    vi.useFakeTimers({ now: NOON, toFake: ["Date"] });
    const response = await app.request("/api/live");

    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({ sky: "day", machines: null });
  });

  it.each([
    [NOON, "day"],
    [MIDNIGHT, "night"],
  ])("writes the sky of %s into every page", async (now, sky) => {
    vi.useFakeTimers({ now, toFake: ["Date"] });
    for (const path of ["/", "/en", "/infrastructure", "/en/infrastructure", "/does-not-exist"]) {
      const html = await (await app.request(path)).text();
      expect(html.match(/data-sky="\w+"/g), path).toEqual([`data-sky="${sky}"`]);
    }
  });
});

describe("prerendered pages", () => {
  it.each([
    ["/", "ja", "https://portfolio.warasugi.com/"],
    ["/infrastructure", "ja", "https://portfolio.warasugi.com/infrastructure"],
    ["/en", "en", "https://portfolio.warasugi.com/en"],
    ["/en/", "en", "https://portfolio.warasugi.com/en"],
    ["/en/infrastructure", "en", "https://portfolio.warasugi.com/en/infrastructure"],
  ])("serves %s in %s with its own canonical URL", async (path, lang, canonical) => {
    const response = await app.request(path);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(html).toContain(`<html lang="${lang}"`);
    expect(html).toContain(`<link rel="canonical" href="${canonical}"/>`);
    expect(html).toContain('<main class="main">');
  });

  it("serves navigation data as compressible text", async () => {
    const response = await app.request("/en/infrastructure.data");

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/x-script; charset=utf-8");
  });
});

describe("SPA fallback", () => {
  it("returns a real 404 for an unknown route", async () => {
    const response = await app.request("/does-not-exist");

    expect(response.status).toBe(404);
  });

  it("serves the SPA shell with a 404 status so the client can show its 404 page", async () => {
    const response = await app.request("/does-not-exist");

    expect(response.headers.get("content-type")).toContain("text/html");
  });

  it("keeps a plain-text 404 for missing files and data", async () => {
    for (const path of ["/missing.js", "/assets/missing", "/data/missing"]) {
      const response = await app.request(path);
      expect(response.status, path).toBe(404);
      expect(response.headers.get("content-type"), path).toContain("text/plain");
    }
  });

  it("keeps a plain-text 404 for non-read methods", async () => {
    const response = await app.request("/does-not-exist", { method: "POST" });

    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("text/plain");
  });
});
