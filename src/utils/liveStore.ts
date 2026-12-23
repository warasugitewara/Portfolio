import { isLiveAnswer } from "./liveStatus";
import type { LiveStatus, Sky } from "./liveStatus";

/** How long the last answer stays on screen while the server cannot be reached. */
const KEEP_MS = 3 * 60 * 1000;

interface LiveStoreOptions {
  fetchFn: (url: string) => Promise<Response>;
  onSky: (sky: Sky) => void;
  now?: () => number;
}

/** Holds the latest answer of /api/live, or null: then pages show what the JSON files say. */
export const createLiveStore = ({ fetchFn, onSky, now = Date.now }: LiveStoreOptions) => {
  let live: LiveStatus | null = null;
  let receivedAt = 0;
  const listeners = new Set<() => void>();

  const set = (next: LiveStatus | null) => {
    if (next === live) return;
    live = next;
    for (const listener of listeners) listener();
  };

  const refresh = async (): Promise<void> => {
    try {
      const response = await fetchFn("/api/live");
      const payload: unknown = response.ok ? await response.json() : null;
      if (isLiveAnswer(payload)) {
        receivedAt = now();
        onSky(payload.sky);
        return set(payload.machines);
      }
    } catch {
      // Offline, or an answer that is not JSON: treated like any other failure below.
    }
    if (now() - receivedAt > KEEP_MS) set(null);
  };

  return {
    get: () => live,
    refresh,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};
