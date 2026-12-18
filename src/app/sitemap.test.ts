import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { SITE_URL } from "@/app/englishIndexHtml";
import { canonicalUrl, renderSitemap, sitemapPaths } from "@/app/sitemap";
import { PATTERNS } from "@/entities/pattern/catalog";
import { COMPARISON_TOPIC, comparisonSlug } from "@/entities/pattern/catalog/roadmap";
import { patternPath } from "@/entities/pattern/model/pattern";

const ROOT_DIR = resolve(import.meta.dirname, "../..");

describe("sitemap", () => {
  it("lists every pattern and comparison page once", () => {
    const paths = sitemapPaths();
    const comparisons = COMPARISON_TOPIC?.entries ?? [];

    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toEqual(
      expect.arrayContaining([
        "/",
        "/patterns",
        "/compare",
        "/roadmap",
        "/game",
        "/game/collection",
        "/game/review",
        "/guides/sneaker-checkout",
        "/guides/hotel-booking",
        "/guides/send-money",
        "/guides/promo-mail-cleanup",
        "/guides/keyboard-search",
        "/guides/running-club-signup",
        "/guides/library-notifications",
        "/guides/studio-search",
        "/guides/sell-used-item",
        "/guides/sign-in-code",
        "/guides/playlist-order",
        "/guides/budget-app-start",
        ...PATTERNS.map(patternPath),
        ...comparisons.map((entry) => `/compare/${comparisonSlug(entry)}`),
      ]),
    );
    expect(paths).toHaveLength(19 + PATTERNS.length + comparisons.length);
  });

  it("renders valid XML with both languages of each page linked to each other", () => {
    const xml = new DOMParser().parseFromString(renderSitemap(["/", "/patterns/tabs"]), "text/xml");
    expect(xml.querySelector("parsererror")).toBeNull();

    const urls = [...xml.getElementsByTagName("url")].map((url) => ({
      loc: url.getElementsByTagName("loc")[0]?.textContent,
      alternates: [...url.getElementsByTagName("xhtml:link")].map(
        (link) => `${link.getAttribute("hreflang")} ${link.getAttribute("href")}`,
      ),
    }));
    const tabsAlternates = [`ko ${SITE_URL}/patterns/tabs`, `en ${SITE_URL}/en/patterns/tabs`];
    expect(urls).toEqual([
      { loc: `${SITE_URL}/`, alternates: [`ko ${SITE_URL}/`, `en ${SITE_URL}/en/`] },
      { loc: `${SITE_URL}/en/`, alternates: [`ko ${SITE_URL}/`, `en ${SITE_URL}/en/`] },
      { loc: `${SITE_URL}/patterns/tabs`, alternates: tabsAlternates },
      { loc: `${SITE_URL}/en/patterns/tabs`, alternates: tabsAlternates },
    ]);
  });

  it("gives an address with a trailing slash the canonical link of its page", () => {
    expect(canonicalUrl("/guides/send-money/", "ko")).toBe(`${SITE_URL}/guides/send-money`);
    expect(canonicalUrl("/guides/send-money", "en")).toBe(`${SITE_URL}/en/guides/send-money`);
    expect(canonicalUrl("/", "en")).toBe(`${SITE_URL}/en/`);
    expect(canonicalUrl("/guides/nothing/", "ko")).toBeUndefined();
  });

  it("is named in robots.txt", () => {
    const robots = readFileSync(resolve(ROOT_DIR, "public/robots.txt"), "utf-8");
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });
});
