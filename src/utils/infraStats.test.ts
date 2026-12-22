import { describe, expect, it } from "vite-plus/test";
import { deriveInfraStats, resolveStats } from "./infraStats";
import infraJson from "../../public/data/infrastructure.json";
import profileJson from "../../public/data/profile.json";
import type { InfrastructureData, Profile } from "../types";

// The real data is the fixture: these counts are the guard against the site
// drifting away from the cluster again.
const infra = infraJson as unknown as InfrastructureData;
const profile = profileJson as unknown as Profile;

describe("deriveInfraStats", () => {
  it("counts only cluster nodes, never the bare-metal machine", () => {
    const stats = deriveInfraStats(infra);
    expect(stats?.pveNodes).toBe(3);
  });

  it("counts guests and excludes bare-metal services", () => {
    const stats = deriveInfraStats(infra);
    expect(stats?.totalGuests).toBe(stats!.lxc + stats!.vm);
    expect(stats?.runningGuests).toBeLessThanOrEqual(stats!.totalGuests);
  });

  it("matches the Proxmox tree as of 2026-12-22, minus one unlisted CT", () => {
    expect(deriveInfraStats(infra)).toEqual({
      pveNodes: 3,
      totalGuests: 23,
      runningGuests: 20,
      lxc: 19,
      vm: 4,
    });
  });

  it("returns null without data", () => {
    expect(deriveInfraStats(null)).toBeNull();
  });
});

describe("resolveStats", () => {
  it("derives the countable stats", () => {
    const stats = resolveStats(profile, infra);
    expect(stats.map((s) => s.value)).toEqual(["3", "20", "3", "5"]);
  });

  it("falls back to the literal value while infra is loading", () => {
    const stats = resolveStats(profile, null);
    expect(stats.find((s) => s.label === "Discord bots running")?.value).toBe("3");
    expect(stats.find((s) => s.derive === "pveNodes")?.value).toBe("");
  });

  it("derives certifications from the profile alone", () => {
    expect(resolveStats(profile, null).find((s) => s.derive === "credentials")?.value).toBe("5");
  });

  it("survives a missing profile", () => {
    expect(resolveStats(null, infra)).toEqual([]);
  });
});
