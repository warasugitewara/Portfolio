import { useState } from "react";
import "../styles/room.css";

interface SleepyCatProps {
  label?: string;
  /** What the cat says: first asleep, then one line per poke. It dozes off on the last. */
  lines: string[];
}

export const SleepyCat = ({ label, lines }: SleepyCatProps) => {
  const [pokes, setPokes] = useState(0);
  // Locale data cached from before a deploy may lack the lines for poking.
  const line = pokes === 0 || lines.length < 2 ? 0 : ((pokes - 1) % (lines.length - 1)) + 1;
  const awake = line > 0 && line < lines.length - 1;

  return (
    <div className="cat-scene">
      {/* The key restarts the animation on every poke. */}
      <div
        key={pokes}
        className={`cat-scene__picture${awake ? " cat-scene__picture--awake" : ""}`}
      />
      <button
        type="button"
        className="cat-scene__cat"
        aria-label={label ?? "cat"}
        onClick={() => setPokes((count) => count + 1)}
      />
      <p className="cat-scene__speech" aria-live="polite">
        {lines[line]}
      </p>
    </div>
  );
};
