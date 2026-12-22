import { describe, expect, it } from "vite-plus/test";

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

describe("SPA fallback", () => {
  it("returns the SPA shell for a known client route", async () => {
    const response = await app.request("/infrastructure");

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
  });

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
