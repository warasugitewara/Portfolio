import { isGuestStates, isLiveHost, isRecord } from "./src/utils/liveStatus";
import type { LiveStatus } from "./src/utils/liveStatus";

/** Written once a minute by deploy/portfolio-live.py on the Proxmox VE host. */
interface Snapshot extends Omit<LiveStatus, "busy"> {
  /** Unix time in seconds. */
  at: number;
  /** CPU use of the busiest node in percent. */
  busiest: number;
}

const RECHECK_MS = 5 * 1000;
const MAX_AGE_S = 3 * 60;
/** Two limits, so that a node hovering around one of them does not flicker. */
const BUSY_FROM = 60;
const BUSY_UNTIL = 45;

const isSnapshot = (value: unknown): value is Snapshot =>
  isRecord(value) &&
  typeof value.at === "number" &&
  typeof value.busiest === "number" &&
  isGuestStates(value.guests) &&
  isLiveHost(value.host);

interface LiveStatusOptions {
  read: () => Promise<string>;
  /** Guests that the site lists. Everything else in the file is dropped. */
  listed: Iterable<number>;
  now?: () => number;
}

export const createLiveStatus = ({ read, listed, now = Date.now }: LiveStatusOptions) => {
  const ids = [...listed].map(String);
  let latest: Snapshot | null = null;
  let busy = false;
  let checkedAt = Number.NEGATIVE_INFINITY;
  let checking: Promise<void> = Promise.resolve();

  const check = async (): Promise<void> => {
    try {
      const payload: unknown = JSON.parse(await read());
      if (!isSnapshot(payload)) return;
      latest = payload;
      busy = payload.busiest >= (busy ? BUSY_UNTIL : BUSY_FROM);
    } catch {
      // Not there, or caught half-written: the last one counts until it is too old.
    }
  };

  const get = async (): Promise<Response> => {
    if (now() - checkedAt >= RECHECK_MS) {
      checkedAt = now();
      checking = check();
    }
    await checking;

    const headers = { "Cache-Control": "no-store" };
    if (!latest || Math.abs(now() / 1000 - latest.at) > MAX_AGE_S) {
      return new Response(null, { status: 204, headers });
    }
    const { guests, host } = latest;
    const { cpu, days, temp, ups } = host;
    // Field by field: whatever else the file may hold stays here.
    const body: LiveStatus = {
      guests: Object.fromEntries(ids.flatMap((id) => (guests[id] ? [[id, guests[id]]] : []))),
      busy,
      host: { cpu, days, temp, ups },
    };
    return Response.json(body, { headers });
  };

  return { get };
};
