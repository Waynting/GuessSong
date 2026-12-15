import type { Metadata } from "next";
import type { ContentLocale } from "@/lib/content-locale";
import { GUIDES, metadataFor, type Guide, type GuideCategory, type GuideText } from "@/lib/guides";
import { GUIDES_ZH } from "@/lib/guides-zh";
import { GUIDES_PT } from "@/lib/guides-pt";
import { GUIDES_ES } from "@/lib/guides-es";

/**
 * The guides in a language other than English (2026-12-15).
 *
 * The slug, the category, the date and the related list are the English
 * entry's — one guide, four tellings — so only the four strings live in the
 * per-language files. `tests/content-pages.test.ts` pins that each file has
 * every slug and no other.
 *
 * **Server only, and that is why it is a module of its own.** `lib/guides.ts`
 * is imported by the setup page and `lib/playlist-help.ts`, both in the
 * client bundle of `/`; three languages of titles and descriptions there was
 * 8 kB more first-load JS on the page that takes nearly all traffic. The
 * pages that render a translated guide are server components and read it
 * from here; the setup page is handed the few titles it shows as a prop.
 */
export const GUIDE_TEXT: Record<Exclude<ContentLocale, "en">, Record<string, GuideText>> = {
  zh: GUIDES_ZH,
  pt: GUIDES_PT,
  es: GUIDES_ES,
};

function inLocale(guide: Guide, locale: ContentLocale): Guide {
  if (locale === "en") return guide;
  const text = GUIDE_TEXT[locale][guide.slug];
  if (!text) {
    throw new Error(`Guide "${guide.slug}" has no ${locale} entry in lib/guides-${locale}.ts.`);
  }
  return { ...guide, ...text };
}

/** Every guide, told in `locale`. */
export function guidesIn(locale: ContentLocale): Guide[] {
  return GUIDES.map((g) => inLocale(g, locale));
}

export function guideIn(slug: string, locale: ContentLocale): Guide | undefined {
  const guide = GUIDES.find((g) => g.slug === slug);
  return guide ? inLocale(guide, locale) : undefined;
}

/** Throws on an unknown slug — a hollow page under a real URL is worse than a failed build. */
export function requireGuideIn(slug: string, locale: ContentLocale): Guide {
  const guide = guideIn(slug, locale);
  if (!guide) {
    throw new Error(`Unknown guide slug "${slug}". Every article needs a matching entry in lib/guides.ts.`);
  }
  return guide;
}

export function relatedGuidesIn(slug: string, locale: ContentLocale): Guide[] {
  const guide = guideIn(slug, locale);
  if (!guide) return [];
  return guide.related
    .map((s) => guideIn(s, locale))
    .filter((g): g is Guide => Boolean(g) && g!.slug !== slug);
}

export function guidesByCategoryIn(category: GuideCategory, locale: ContentLocale): Guide[] {
  return guidesIn(locale).filter((g) => g.category === category);
}

/** A guide route's `metadata` in the language the route is in. English when none is named. */
export function guideMetadata(slug: string, locale: ContentLocale = "en"): Metadata {
  return metadataFor(requireGuideIn(slug, locale), locale);
}

/** The nav titles of a few guides in a language, by slug — what the setup page's teaser shows. */
export function guideNavTitles(locale: ContentLocale): Record<string, string> {
  return Object.fromEntries(guidesIn(locale).map((g) => [g.slug, g.navTitle]));
}
