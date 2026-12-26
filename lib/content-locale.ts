import type { Metadata } from "next";
import { socialMetadata } from "@/lib/page-metadata";

/**
 * The languages a content page (about, contact, the guides, the policy pages)
 * is published in, and the one place a path, an hreflang tag and a language
 * cluster are derived from them.
 *
 * A content page is not an app page. The app follows the reader — the device,
 * the Accept-Language header, the game payload — at one address. A content
 * page is something a search engine indexes, so each language has its own
 * address (`/about`, `/zh/about`, `/pt/about`, `/es/about`) and every address
 * names all of its siblings. A one-sided hreflang is a weaker signal than
 * none: that rule was broken once by typing the two halves of a pair out
 * separately (`app/sitemap.ts`), so nothing here is typed out twice.
 * `contentMetadata` builds a page's canonical and alternates; the sitemap
 * builds its clusters from `languageAlternates` too.
 *
 * `/` itself is not in this scheme: `/pt` and `/es` are twins, canonical on `/`, that
 * `middleware.ts` serves at `/`, and only `/` and `/zh` are a cluster.
 */
export const CONTENT_LOCALES = ["en", "zh", "pt", "es"] as const;
export type ContentLocale = (typeof CONTENT_LOCALES)[number];

/** The hreflang tag each language is announced under. */
export const HREFLANG: Record<ContentLocale, string> = {
  en: "en",
  zh: "zh-TW",
  pt: "pt-BR",
  es: "es",
};

/** The `lang` attribute a page's own `<main>` scopes itself with; the root layout says `en`. */
export const CONTENT_LANG: Record<ContentLocale, string | undefined> = {
  en: undefined,
  zh: "zh-Hant-TW",
  pt: "pt-BR",
  es: "es",
};

/** Open Graph's `locale`, where it differs from the site default. */
const OG_LOCALE: Record<ContentLocale, string | undefined> = {
  en: undefined,
  zh: "zh_TW",
  pt: "pt_BR",
  es: "es_LA",
};

/** `/about` in a language: `/about`, `/zh/about`, `/pt/about`, `/es/about`. `path` is the English one. */
export function localePath(path: string, locale: ContentLocale): string {
  if (locale === "en") return path;
  return path === "/" || path === "" ? `/${locale}` : `/${locale}${path}`;
}

/**
 * The annotation set every member of a cluster carries, identical on each:
 * one entry per language plus `x-default` on the English page.
 */
export function languageAlternates(
  path: string,
  locales: readonly ContentLocale[] = CONTENT_LOCALES
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of locales) languages[HREFLANG[locale]] = localePath(path, locale);
  languages["x-default"] = localePath(path, "en");
  return languages;
}

export interface ContentPage {
  /** The English path, e.g. `/about`. The page's own address is derived from it. */
  path: string;
  locale: ContentLocale;
  title: string;
  description: string;
  /** The card's title and description, when they differ from the page's. */
  cardTitle?: string;
  cardDescription?: string;
  type?: "website" | "article";
  publishedTime?: string;
}

/** A content page's `metadata`: title, description, its own canonical, the whole cluster, the card. */
export function contentMetadata(page: ContentPage): Metadata {
  const own = localePath(page.path, page.locale);
  const ogLocale = OG_LOCALE[page.locale];
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: own, languages: languageAlternates(page.path) },
    ...socialMetadata({
      path: own,
      title: page.cardTitle ?? page.title,
      description: page.cardDescription ?? page.description,
      ...(page.type ? { type: page.type } : {}),
      ...(page.publishedTime ? { publishedTime: page.publishedTime } : {}),
      ...(ogLocale ? { locale: ogLocale } : {}),
    }),
  };
}
