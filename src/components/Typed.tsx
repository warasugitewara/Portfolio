import type { CSSProperties, ReactNode } from "react";

export const TYPE_MS = 45;

const after = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/** Text that appears one character at a time, starting after `delay` ms. */
export const Typed = ({ text, delay = 0 }: { text: string; delay?: number }) => (
  <>
    <span className="visually-hidden">{text}</span>
    <span aria-hidden="true">
      {Array.from(text, (char, i) => (
        <span key={i} className="appear" style={after(delay + i * TYPE_MS)}>
          {char}
        </span>
      ))}
    </span>
  </>
);

/** A whole line that appears at once after `delay` ms. */
export const Appear = ({ delay, children }: { delay: number; children: ReactNode }) => (
  <span className="appear" style={after(delay)}>
    {children}
  </span>
);
