/**
 * Builds the English entry page (`/en/index.html`) from the built Korean `index.html`.
 *
 * Link previews read the static <head> without running scripts, so English addresses need
 * their own English title, description and Open Graph image. Everything else in the page
 * (scripts, styles, theme bootstrap) stays identical.
 */

export const SITE_URL = "https://yedi-ui-game.vercel.app";

export const ENGLISH_TITLE = "YEDI UI GAME · UI pattern game";
export const ENGLISH_DESCRIPTION =
  "A game for learning UI patterns: read the situation, pick the right pattern, and complete the collection of all 630 entries.";
const ENGLISH_IMAGE_ALT = `YEDI UI GAME — ${ENGLISH_DESCRIPTION.replace(/\.$/, "")}`;
export const ENGLISH_URL = `${SITE_URL}/en/`;
export const ENGLISH_OG_IMAGE = `${SITE_URL}/og-image-en.png`;

const META_CONTENT: ReadonlyArray<
  readonly [attribute: "name" | "property", key: string, value: string]
> = [
  ["name", "description", ENGLISH_DESCRIPTION],
  ["property", "og:site_name", "YEDI UI GAME"],
  ["property", "og:locale", "en_US"],
  ["property", "og:title", ENGLISH_TITLE],
  ["property", "og:description", ENGLISH_DESCRIPTION],
  ["property", "og:url", ENGLISH_URL],
  ["property", "og:image", ENGLISH_OG_IMAGE],
  ["property", "og:image:alt", ENGLISH_IMAGE_ALT],
  ["name", "twitter:title", ENGLISH_TITLE],
  ["name", "twitter:description", ENGLISH_DESCRIPTION],
  ["name", "twitter:image", ENGLISH_OG_IMAGE],
  ["name", "twitter:image:alt", ENGLISH_IMAGE_ALT],
];

function escapeAttribute(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function replaceOnce(html: string, pattern: RegExp, replacement: string, label: string): string {
  if (!pattern.test(html)) throw new Error(`English index.html: ${label} not found in index.html`);
  return html.replace(pattern, replacement);
}

/** Returns the English version of the built `index.html`. Throws if an expected tag is missing. */
export function localizeIndexHtmlForEnglish(html: string): string {
  let result = replaceOnce(html, /<html lang="ko">/, '<html lang="en">', "<html lang>");
  result = replaceOnce(
    result,
    /<title>[^<]*<\/title>/,
    `<title>${ENGLISH_TITLE}</title>`,
    "<title>",
  );
  for (const [attribute, key, value] of META_CONTENT) {
    result = replaceOnce(
      result,
      new RegExp(`(<meta\\s+${attribute}="${key.replace(/[.:]/g, "\\$&")}"\\s+content=")[^"]*(")`),
      `$1${escapeAttribute(value)}$2`,
      `meta ${key}`,
    );
  }
  return result;
}
