import { useSyncExternalStore } from "react";
import type { LiveStatus } from "../utils/liveStatus";
import { createLiveStore } from "../utils/liveStore";
import { showSky } from "../utils/sky";

const POLL_MS = 60 * 1000;

const store = createLiveStore({ fetchFn: (url) => fetch(url), onSky: showSky });

const refreshIfVisible = () => {
  if (!document.hidden) void store.refresh();
};

// One poll for the whole page, however many components read it.
let readers = 0;
let timer: number | undefined;

const subscribe = (onChange: () => void) => {
  const unsubscribe = store.subscribe(onChange);
  if (readers++ === 0) {
    refreshIfVisible();
    timer = window.setInterval(refreshIfVisible, POLL_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);
  }
  return () => {
    unsubscribe();
    if (--readers === 0) {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    }
  };
};

const getServerStatus = () => null;

/** The real state of the machines, or null while unknown (always so in the prerendered HTML). */
export const useLiveStatus = (): LiveStatus | null =>
  useSyncExternalStore(subscribe, store.get, getServerStatus);
