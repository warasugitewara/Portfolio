/**
 * Pick the index of the next footer fortune.
 * Never repeats the previous index when there is more than one entry.
 * @param count     number of fortunes available
 * @param previous  index shown last, or null on first pick
 * @param random    source of randomness in [0, 1), injectable for tests
 * @returns an index in [0, count), or null when there is nothing to show
 */
export const pickFortune = (
  count: number,
  previous: number | null,
  random: () => number = Math.random,
): number | null => {
  if (count <= 0) return null;
  if (count === 1) return 0;
  if (previous === null || previous < 0 || previous >= count) {
    return Math.min(count - 1, Math.floor(random() * count));
  }
  // Choose among the other count - 1 entries, then skip over `previous`.
  const offset = Math.min(count - 2, Math.floor(random() * (count - 1)));
  return offset >= previous ? offset + 1 : offset;
};
