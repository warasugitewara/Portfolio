/**
 * Keep a page opened at `/#contact` (or any other section) on that section while
 * the content above it is still growing, such as the GitHub list that loads after
 * the page appears. The browser jumps to the section once, on first paint, and
 * would otherwise be left wherever the section used to be.
 *
 * It re-aligns only when the page's height changes, and stops at the first sign
 * that the reader is scrolling on their own, shortly after the content above has
 * settled (see PROJECTS_SETTLED_EVENT), or after `maxMs` as a last resort.
 */

/** Fired on window once the GitHub list has loaded, come back empty or failed. */
export const PROJECTS_SETTLED_EVENT = "portfolio:projects-settled";

const READER_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/** Longer than the GitHub list's own 10-second timeout. */
const MAX_MS = 15_000;
/** Time for the layout to finish after the list has settled. */
const SETTLE_GRACE_MS = 500;

interface HashAnchorEnv {
  getElementById: (
    id: string,
  ) => { scrollIntoView: (options: ScrollIntoViewOptions) => void } | null;
  pageHeight: () => number;
  observeResize: (callback: () => void) => () => void;
  addReaderListener: (type: string, listener: () => void) => () => void;
  onSettled: (callback: () => void) => () => void;
  setTimer: (callback: () => void, ms: number) => () => void;
}

export const sectionIdFromHash = (hash: string): string | null => {
  if (!hash.startsWith("#") || hash.length < 2) return null;
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
};

export const keepSectionInView = (
  hash: string,
  env: HashAnchorEnv,
  maxMs = MAX_MS,
): (() => void) => {
  const id = sectionIdFromHash(hash);
  if (!id) return () => {};

  let lastHeight = env.pageHeight();
  const cleanups: (() => void)[] = [];
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    for (const cleanup of cleanups) cleanup();
  };
  let settling = false;

  cleanups.push(
    env.observeResize(() => {
      const height = env.pageHeight();
      if (stopped || height === lastHeight) return;
      lastHeight = height;
      env.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
    }),
  );
  for (const type of READER_EVENTS) cleanups.push(env.addReaderListener(type, stop));
  cleanups.push(
    env.onSettled(() => {
      if (settling) return;
      settling = true;
      cleanups.push(env.setTimer(stop, SETTLE_GRACE_MS));
    }),
  );
  cleanups.push(env.setTimer(stop, maxMs));

  return stop;
};

/** The browser side of keepSectionInView. */
export const browserHashAnchorEnv = (): HashAnchorEnv => ({
  getElementById: (id) => document.getElementById(id),
  pageHeight: () => document.documentElement.scrollHeight,
  observeResize: (callback) => {
    const observer = new ResizeObserver(callback);
    observer.observe(document.body);
    return () => observer.disconnect();
  },
  addReaderListener: (type, listener) => {
    window.addEventListener(type, listener, { passive: true });
    return () => window.removeEventListener(type, listener);
  },
  onSettled: (callback) => {
    window.addEventListener(PROJECTS_SETTLED_EVENT, callback);
    return () => window.removeEventListener(PROJECTS_SETTLED_EVENT, callback);
  },
  setTimer: (callback, ms) => {
    const id = window.setTimeout(callback, ms);
    return () => window.clearTimeout(id);
  },
});
