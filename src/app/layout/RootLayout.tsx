import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useMatch } from "react-router";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import { catalogCategoryHref } from "@/entities/pattern/catalog/roadmap";
import { useTheme } from "@/features/switch-theme/model/useTheme";
import { PatternCommandPalette } from "@/features/search-patterns/ui/PatternCommandPalette";
import { LanguageSwitcher } from "@/features/switch-language/ui/LanguageSwitcher";
import { ThemeToggle } from "@/features/switch-theme/ui/ThemeToggle";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { buttonClassName } from "@/shared/ui/primitives/Button";
import { navLinkClassName } from "@/shared/ui/primitives/textLink";

import { loadProgress, patternStatus } from "@/pages/game/model/progress";
import { MobileNavigation } from "@/app/layout/MobileNavigation";
import { canonicalUrl } from "@/app/sitemap";

const REPOSITORY_URL = "https://github.com/yedidesigner/ui-pattern-atlas";
const UPSTREAM_URL = "https://github.com/ydj515/ui-pattern-atlas";

/** Where the small-screen back button on a detail page goes: the results it came from, or its topic. */
function backHref(state: unknown, category: string): string {
  const returnSearch =
    state && typeof state === "object" && "returnSearch" in state ? state.returnSearch : undefined;
  return typeof returnSearch === "string" && returnSearch.startsWith("?")
    ? `/patterns${returnSearch}`
    : catalogCategoryHref(category);
}

const MOBILE_VIEWPORT = "(width < 40rem)";
const SCROLL_THRESHOLD = 8;

/** Ignore small reversals and the elastic overscroll at either end of the page. */
function useMobileHeaderHidden() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia(MOBILE_VIEWPORT);
    function scrollPosition() {
      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(window.scrollY, bottom));
    }

    let turningPoint = scrollPosition();
    let scrollingDown = false;
    function onScroll() {
      const y = scrollPosition();
      turningPoint = scrollingDown ? Math.max(turningPoint, y) : Math.min(turningPoint, y);
      if (y !== 0 && Math.abs(y - turningPoint) < SCROLL_THRESHOLD) return;
      scrollingDown = y > turningPoint;
      turningPoint = y;
      setHidden(scrollingDown);
    }

    function syncViewport() {
      window.removeEventListener("scroll", onScroll);
      turningPoint = scrollPosition();
      scrollingDown = false;
      setHidden(false);
      if (mobile.matches) window.addEventListener("scroll", onScroll, { passive: true });
    }

    syncViewport();
    mobile.addEventListener("change", syncViewport);
    return () => {
      mobile.removeEventListener("change", syncViewport);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return hidden;
}

/** Header progress badge; remounted per navigation so it re-reads stored progress. */
function MiniProgress() {
  const messages = useMessages();
  const [progress] = useState(loadProgress);
  const learned = Object.keys(progress.entries).filter(
    (slug) => patternStatus(progress, slug) === "learned",
  ).length;
  return (
    <Link
      to="/game/collection"
      aria-label={messages.game.progress(learned, 630)}
      className="flex shrink-0 items-center gap-2 rounded-full bg-field px-3 py-1.5 text-caption font-semibold tabular-nums max-lg:hidden"
    >
      <span aria-hidden="true" className="size-2.5 rounded-full bg-mint" />
      {learned}/630
      <span aria-hidden="true" className="text-graphite">
        ·
      </span>
      <span className="text-graphite">{messages.game.xp(progress.xp)}</span>
    </Link>
  );
}

export function RootLayout() {
  const headerHidden = useMobileHeaderHidden();
  const theme = useTheme();
  const messages = useMessages();
  // The catalog has its own search field, so it only needs the palette shortcut.
  const { pathname, state } = useLocation();
  const isCatalog = pathname === "/patterns";
  // On small screens a pattern page adds a back button and shortens the name to fit.
  const patternMatch = useMatch("/patterns/:slug");
  const conceptMatch = useMatch("/concepts/:slug");
  const detail = findPatternBySlug((patternMatch ?? conceptMatch)?.params.slug ?? "");
  // Search engines run this page's script, so each page names its own address here; the static
  // index.html has no canonical link, or every page would claim to be the home page.
  const canonical = canonicalUrl(pathname, useLocale());

  return (
    <div className="site-layout flex min-h-dvh flex-col" data-header-hidden={headerHidden}>
      {canonical ? <link rel="canonical" href={canonical} /> : null}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-control focus:bg-paper focus:px-4 focus:py-2 focus:shadow-overlay"
      >
        {messages.site.skipToContent}
      </a>
      <header className="site-header relative z-30">
        <div className="mx-auto mt-3 flex h-16 max-w-page items-center justify-between gap-3 rounded-full border-2 border-rule bg-surface/95 px-4 shadow-card backdrop-blur max-sm:mx-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-1">
            {detail ? (
              <Link
                to={backHref(state, detail.category)}
                aria-label={messages.nav.back}
                className={`-ml-2 sm:hidden ${buttonClassName("icon")} min-h-11 min-w-11`}
              >
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-5">
                  <path d="M12.2 4.8a1 1 0 0 1 0 1.4L8.4 10l3.8 3.8a1 1 0 0 1-1.4 1.4l-4.5-4.5a1 1 0 0 1 0-1.4l4.5-4.5a1 1 0 0 1 1.4 0Z" />
                </svg>
              </Link>
            ) : null}
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-headword font-semibold tracking-tight"
            >
              {/* Pretendard sits its caps ~1px above the line box centre; lift the mark to match. */}
              <svg
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
                className="size-9 shrink-0 -translate-y-px"
              >
                {/* A play card: the game mark, with the accent showing behind it. */}
                <rect x="14" y="17" width="44" height="38" rx="10" className="fill-marker" />
                <rect
                  x="6"
                  y="11"
                  width="44"
                  height="38"
                  rx="10"
                  className="fill-paper stroke-ink"
                  strokeWidth="4"
                />
                <path d="M24 21.5v17l14-8.5Z" className="fill-marker" />
                <circle cx="43" cy="24" r="2.6" className="fill-ink" opacity="0.35" />
                <circle cx="43" cy="36" r="2.6" className="fill-ink" opacity="0.35" />
              </svg>
              {detail ? (
                <>
                  <span className="max-sm:hidden">YEDI UI GAME</span>
                  <span className="sm:hidden">YEDI</span>
                </>
              ) : (
                "YEDI UI GAME"
              )}
            </Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <NavLink
              to="/game"
              className={`max-sm:hidden rounded-full px-4 py-2 text-caption font-semibold transition-colors aria-[current]:bg-marker aria-[current]:text-marker-ink motion-reduce:transition-none ${navLinkClassName}`}
            >
              {messages.nav.game}
            </NavLink>
            <NavLink
              to="/patterns"
              className={`max-sm:hidden rounded-full px-4 py-2 text-caption font-semibold transition-colors aria-[current]:bg-marker aria-[current]:text-marker-ink motion-reduce:transition-none ${navLinkClassName}`}
            >
              {messages.nav.patterns}
            </NavLink>
            <MiniProgress key={pathname} />
            <PatternCommandPalette showTrigger={!isCatalog} />
            <a
              href={REPOSITORY_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className={`max-sm:hidden ${buttonClassName("icon")}`}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-5">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10 2c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 2 10c0-4.42 3.58-8 8-8Z"
                />
              </svg>
            </a>
            {/* Small screens switch the theme from the menu. */}
            <div className="flex items-center gap-1 max-sm:hidden">
              <ThemeToggle theme={theme.resolved} onToggle={theme.toggle} />
            </div>
            <span aria-hidden="true" className="h-5 w-px bg-rule max-sm:hidden" />
            <div className="max-sm:hidden">
              <LanguageSwitcher />
            </div>
            <div className="sm:hidden">
              <LanguageSwitcher key={pathname} compact />
            </div>
            <MobileNavigation
              key={pathname}
              repositoryUrl={REPOSITORY_URL}
              theme={theme.resolved}
              onToggleTheme={theme.toggle}
            />
          </div>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-page px-4 pb-8 sm:px-6">
        {/* On small screens the floating back-to-top button sits over the right edge. */}
        <p className="rounded-card bg-hero px-6 py-7 pr-18 text-caption text-hero-muted sm:px-8">
          {messages.site.footer.before}
          <a
            href={UPSTREAM_URL}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-hero-ink underline decoration-hero-muted underline-offset-4 hover:decoration-hero-ink"
          >
            UI Pattern Atlas
          </a>
          {messages.site.footer.after}
        </p>
      </footer>
      {/* Fresh deep links share the router key "default". Keep their saved positions distinct. */}
      <ScrollRestoration
        getKey={(location) =>
          location.key === "default" && location.hash
            ? `${location.pathname}${location.search}${location.hash}`
            : location.key
        }
      />
    </div>
  );
}
