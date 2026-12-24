import type { ReactNode } from "react";
import { Links, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import { ErrorPage } from "./components/ErrorPage";
import { langFromPath } from "./utils/langPath";
import "./styles/main.css";

// Apply the saved theme before first paint to avoid a FOUC / theme flash.
const THEME_BOOT = `(function () {
  try {
    if (localStorage.getItem("theme") === "light") document.documentElement.dataset.theme = "light";
  } catch (e) {}
})();`;

export const Layout = ({ children }: { children: ReactNode }) => {
  const lang = langFromPath(useLocation().pathname);

  return (
    // THEME_BOOT may change data-theme before React hydrates, and server.ts
    // replaces data-sky with the real one on the way out.
    <html lang={lang} data-theme="dark" data-sky="night" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta
          name="keywords"
          content="warasugi, engineer, CLI, lightweight, infrastructure, Rust, TypeScript"
        />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://portfolio.warasugi.com/og-image.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:site_name" content="warasugi" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:creator" content="@WARASUGI7" />
        <meta name="twitter:image" content="https://portfolio.warasugi.com/og-image.png" />
        <meta name="theme-color" content="#17143a" />
        <link rel="preconnect" href="https://api.github.com" />
        <link rel="dns-prefetch" href="https://avatars.githubusercontent.com" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
};

/**
 * Shown by the SPA fallback (unknown URLs) until the 404 page's script has loaded.
 * It is the 404 page's own first line, so the swap reads as the terminal starting.
 */
export const HydrateFallback = () => (
  <main className="main">
    <section className="not-found" aria-busy="true">
      <div className="not-found__terminal">
        <p>
          <span className="not-found__prompt">warasugi@portfolio:~$</span>{" "}
          <span className="not-found__cursor" aria-hidden="true" />
        </p>
      </div>
    </section>
  </main>
);

export const ErrorBoundary = () => <ErrorPage />;

const Root = () => <Outlet />;

export default Root;
