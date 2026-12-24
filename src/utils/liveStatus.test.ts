import { describe, expect, it } from "vite-plus/test";
import { withLiveStatus } from "./liveStatus";
import type { InfraWorkloadStatus } from "../types";

const guest = (vmid: number | undefined, status: InfraWorkloadStatus) => ({ vmid, status });

describe("withLiveStatus", () => {
  const nodes = [
    { id: "a", workloads: [guest(1, "running"), guest(2, "stopped"), guest(3, "running")] },
    { id: "b", workloads: [guest(undefined, "running")] },
  ];

  it("shows the real state where it is known and the written one elsewhere", () => {
    const result = withLiveStatus(nodes, { guests: { "1": "stopped", "2": "running" } });

    expect(result).toEqual([
      { id: "a", workloads: [guest(1, "stopped"), guest(2, "running"), guest(3, "running")] },
      { id: "b", workloads: [guest(undefined, "running")] },
    ]);
  });

  it("changes nothing without an answer", () => {
    expect(withLiveStatus(nodes, null)).toBe(nodes);
  });
});
