/**
 * Builds `sitemap.xml` from the catalog, so a new pattern or comparison is listed without
 * editing anything here. `vite.config.ts` runs this at build time and emits the file. Pages use
 * the same list for their canonical link, so the two never disagree.
 */
import { SITE_URL } from "@/app/englishIndexHtml";
import { PATTERNS } from "@/entities/pattern/catalog";
import { COMPARISON_TOPIC, comparisonSlug } from "@/entities/pattern/catalog/roadmap";
import { patternPath } from "@/entities/pattern/model/pattern";
import { GUIDES } from "@/widgets/situation-guide/model/guides";
import { LOCALES, type Locale } from "@/shared/i18n/locale";

/** Every page address in the Korean site; the English site has each under `/en`. */
export function sitemapPaths(): readonly string[] {
  return [
    "/",
    "/patterns",
    "/compare",
    "/roadmap",
    "/game",
    "/game/collection",
    "/game/review",
    ...GUIDES.map((guide) => guide.path),
    ...PATTERNS.map(patternPath),
    ...(COMPARISON_TOPIC?.entries ?? []).map((entry) => `/compare/${comparisonSlug(entry)}`),
  ];
}

let knownPaths: ReadonlySet<string> | undefined;

/**
 * The page's own address for `<link rel="canonical">`, without search or hash, or `undefined`
 * for an address that is not a page (a missing pattern, a mistyped path).
 */
export function canonicalUrl(pathname: string, locale: Locale): string | undefined {
  knownPaths ??= new Set(sitemapPaths());
  // The router also opens a page with a trailing slash; its canonical address has none.
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") || "/" : pathname;
  return knownPaths.has(path) ? pageUrl(path, locale) : undefined;
}

function pageUrl(path: string, locale: Locale): string {
  if (locale === "ko") return `${SITE_URL}${path}`;
  return `${SITE_URL}/en${path === "/" ? "/" : path}`;
}

function urlEntry(path: string, locale: Locale): string {
  const alternates = LOCALES.map(
    (language) =>
      `    <xhtml:link rel="alternate" hreflang="${language}" href="${pageUrl(path, language)}"/>`,
  );
  return [`  <url>`, `    <loc>${pageUrl(path, locale)}</loc>`, ...alternates, `  </url>`].join(
    "\n",
  );
}

/** Lists both languages of every page, each pointing at the other with hreflang. */
export function renderSitemap(paths: readonly string[] = sitemapPaths()): string {
  const urls = paths.flatMap((path) => LOCALES.map((locale) => urlEntry(path, locale)));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}
