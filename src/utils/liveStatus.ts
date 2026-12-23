import type { InfraWorkloadStatus } from "../types";

/** Whether the sun is up where the machines stand. */
export type Sky = "day" | "night";

/** What /api/live returns. */
export interface LiveAnswer {
  sky: Sky;
  /** Null while the host has not handed over anything current. */
  machines: LiveStatus | null;
}

/** The state of the machines, already rounded. */
export interface LiveStatus {
  /** State by vmid, only for guests listed in infrastructure.json. */
  guests: Record<string, InfraWorkloadStatus>;
  /** At least one node is working hard. */
  busy: boolean;
  /** The machine that serves this site. */
  host: LiveHost;
}

export interface LiveHost {
  /** Percent. */
  cpu: number;
  /** Whole days since the last boot. */
  days: number;
  /** Degrees Celsius. Absent when the sensor cannot be read. */
  temp?: number;
  /** Load of the UPS in percent. Absent when NUT does not answer. */
  ups?: number;
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isWithin = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;

export const isGuestStates = (value: unknown): value is LiveStatus["guests"] =>
  isRecord(value) && Object.values(value).every((state) => state === "running" || state === "stopped");

export const isLiveHost = (value: unknown): value is LiveHost =>
  isRecord(value) &&
  isWithin(value.cpu, 0, 100) &&
  isWithin(value.days, 0, 100_000) &&
  (value.temp === undefined || isWithin(value.temp, -50, 150)) &&
  (value.ups === undefined || isWithin(value.ups, 0, 999));

const isLiveStatus = (value: unknown): value is LiveStatus =>
  isRecord(value) &&
  isGuestStates(value.guests) &&
  typeof value.busy === "boolean" &&
  isLiveHost(value.host);

export const isLiveAnswer = (value: unknown): value is LiveAnswer =>
  isRecord(value) &&
  (value.sky === "day" || value.sky === "night") &&
  (value.machines === null || isLiveStatus(value.machines));

interface NodeWithGuests {
  workloads: { vmid?: number; status: InfraWorkloadStatus }[];
}

/** The inventory with the hand-written states replaced by the real ones, where known. */
export const withLiveStatus = <T extends NodeWithGuests>(
  nodes: T[],
  live: Pick<LiveStatus, "guests"> | null,
): T[] =>
  live
    ? nodes.map((node) => ({
        ...node,
        workloads: node.workloads.map((wl) => ({
          ...wl,
          status: (wl.vmid !== undefined && live.guests[wl.vmid]) || wl.status,
        })),
      }))
    : nodes;
