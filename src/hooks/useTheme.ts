import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

// <html data-theme> is the source of truth: the boot script in root.tsx sets it
// before React starts, so the prerendered markup must not decide it.
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};

const getTheme = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

const getServerTheme = (): Theme => "dark";

export const useTheme = (): { theme: Theme; toggleTheme: () => void } => {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  };

  return { theme, toggleTheme };
};
