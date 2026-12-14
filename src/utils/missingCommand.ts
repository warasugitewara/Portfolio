const MAX_LENGTH = 40;

/**
 * Turn a missing URL path into the "command" shown on the 404 page.
 * `/foo/bar/` → `foo/bar`. Undecodable escapes are kept as typed, whitespace
 * is collapsed, and long paths are cut so the terminal line stays one line.
 * @param pathname  `location.pathname` of the missing page
 * @returns a short, display-only string (React escapes it on render)
 */
export const missingCommand = (pathname: string): string => {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    // keep the raw path
  }
  const cleaned = decoded
    .replace(/\s+/g, " ")
    .replace(/^\/+|\/+$/g, "")
    .trim();
  if (cleaned === "") return "~";
  const graphemes = Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(cleaned),
    (part) => part.segment,
  );
  return graphemes.length > MAX_LENGTH
    ? `${graphemes.slice(0, MAX_LENGTH - 1).join("")}…`
    : cleaned;
};
