import type { Sky } from "./liveStatus";

// server.ts writes the real sky into <html data-sky> of every page it returns, so
// the right picture is there from the first paint. The style sheet does the rest.
let current = typeof document === "undefined" ? undefined : document.documentElement.dataset.sky;

/** Turns the pictures to day or night, also while the page stays open. */
export const showSky = (sky: Sky) => {
  current = sky;
  document.documentElement.dataset.sky = sky;
};

/** Puts the sky back after React has mounted <html> anew. */
export const restoreSky = () => {
  if (current) document.documentElement.dataset.sky = current;
};
