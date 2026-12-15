// @vitest-environment node
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { CONTENT_LOCALES, HREFLANG, languageAlternates, localePath } from "@/lib/content-locale";
import { GUIDES, formatGuideDate, guidePath, relatedGuides } from "@/lib/guides";
import { GUIDE_TEXT, guideMetadata, guideNavTitles, guidesIn, relatedGuidesIn } from "@/lib/guides-i18n";
import { GUIDES_COPY } from "@/lib/guides-copy";
import { ABOUT_COPY } from "@/lib/about-copy";
import { GAME_COPY } from "@/lib/game-copy";
import sitemap from "@/app/sitemap";

/**
 * The content pages in four languages (2026-12-15): about, contact, the
 * guides and their index, privacy and terms each exist at `/…`, `/zh/…`,
 * `/pt/…` and `/es/…`. What fails silently here is a page missing from one
 * language — every sibling's hreflang then names a 404 — and a translated
 * page linking back into the English tree.
 */

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const TRANSLATED = CONTENT_LOCALES.filter((l) => l !== "en");
const PAGES = ["about", "contact", "guides", "privacy", "terms"];

function leaves(node: unknown, path = ""): Array<[string, unknown]> {
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  }
  return [[path, node]];
}

describe("the language scheme", () => {
  it("derives every address and the whole cluster from the English path", () => {
    expect(localePath("/about", "en")).toBe("/about");
    expect(localePath("/about", "pt")).toBe("/pt/about");
    expect(localePath("/", "zh")).toBe("/zh");
    expect(languageAlternates("/", ["en", "zh"])).toEqual({ en: "/", "zh-TW": "/zh", "x-default": "/" });
    expect(Object.values(HREFLANG)).toEqual(["en", "zh-TW", "pt-BR", "es"]);
  });

  it("has a route for every page in every language", () => {
    for (const locale of TRANSLATED) {
      for (const page of PAGES) {
        expect(existsSync(join(process.cwd(), `app/${locale}/${page}/page.tsx`)), `/${locale}/${page}`).toBe(true);
      }
    }
  });

  it("lists every one of them in the sitemap, each naming all four", () => {
    const entries = sitemap();
    const paths = new Set(entries.map((e) => new URL(e.url).pathname));
    for (const page of [...PAGES, ...GUIDES.map((g) => `guides/${g.slug}`)]) {
      for (const locale of CONTENT_LOCALES) {
        const own = localePath(`/${page}`, locale);
        expect(paths.has(own), `sitemap is missing ${own}`).toBe(true);
        const entry = entries.find((e) => new URL(e.url).pathname === own);
        expect(Object.keys(entry?.alternates?.languages ?? {}).sort(), own).toEqual(
          ["en", "es", "pt-BR", "x-default", "zh-TW"].sort()
        );
      }
    }
    // The landing page is the one cluster of two.
    const home = entries.find((e) => new URL(e.url).pathname === "/");
    expect(Object.keys(home?.alternates?.languages ?? {}).sort()).toEqual(["en", "x-default", "zh-TW"]);
  });

  it("never links a translated page back into the English tree", () => {
    for (const locale of TRANSLATED) {
      const files = [
        ...["contact", "privacy", "terms"].map((p) => `app/${locale}/${p}/page.tsx`),
        ...GUIDES.map((g) => `app/${locale}/guides/${g.slug}/page.tsx`),
      ];
      for (const file of files) {
        if (!existsSync(join(process.cwd(), file))) continue;
        const source = read(file);
        expect(source, `${file} links to an English content page`).not.toMatch(
          /href="\/(guides|about|privacy|terms|contact)\b/
        );
        for (const [, slug] of source.matchAll(new RegExp(`href="/${locale}/guides/([a-z0-9-]+)"`, "g"))) {
          expect(GUIDES.some((g) => g.slug === slug), `${file} links to unknown guide ${slug}`).toBe(true);
        }
      }
    }
  });
});

describe("the guides in zh, pt and es", () => {
  it("tells every guide, and no other, in each language", () => {
    const slugs = GUIDES.map((g) => g.slug).sort();
    for (const locale of TRANSLATED) {
      expect(Object.keys(GUIDE_TEXT[locale]).sort(), locale).toEqual(slugs);
      for (const guide of GUIDES) {
        const text = GUIDE_TEXT[locale][guide.slug];
        for (const key of ["title", "navTitle", "description", "lede"] as const) {
          expect(text[key].trim(), `${locale} ${guide.slug}.${key}`).not.toBe("");
          expect(text[key], `${locale} ${guide.slug}.${key} is still English`).not.toBe(guide[key]);
        }
      }
      const told = guidesIn(locale);
      expect(told.map((g) => [g.slug, g.category, g.published, g.related])).toEqual(
        GUIDES.map((g) => [g.slug, g.category, g.published, g.related])
      );
    }
  });

  it("has an article directory for every guide and nothing else, each wired to its own slug and language", () => {
    for (const locale of TRANSLATED) {
      const dir = join(process.cwd(), `app/${locale}/guides`);
      const dirs = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
      expect(dirs.sort(), locale).toEqual(GUIDES.map((g) => g.slug).sort());
      for (const slug of dirs) {
        const source = read(`app/${locale}/guides/${slug}/page.tsx`);
        expect(source, `${locale}/${slug}`).toContain(`const SLUG = "${slug}";`);
        expect(source, `${locale}/${slug}`).toContain(`guideMetadata(SLUG, "${locale}")`);
        expect(source, `${locale}/${slug}`).toContain(`<GuideShell slug={SLUG} locale="${locale}">`);
      }
    }
  });

  it("keeps each translation the size of its source — nothing summarised away", () => {
    const count = (source: string, tag: string) => (source.match(new RegExp(`<${tag}[ >]`, "g")) ?? []).length;
    for (const guide of GUIDES) {
      const english = read(`app/guides/${guide.slug}/page.tsx`);
      for (const locale of TRANSLATED) {
        const told = read(`app/${locale}/guides/${guide.slug}/page.tsx`);
        for (const tag of ["h2", "h3", "li", "tr", "table"]) {
          expect(count(told, tag), `${locale}/${guide.slug} <${tag}>`).toBe(count(english, tag));
        }
        expect(Math.abs(count(told, "p") - count(english, "p")), `${locale}/${guide.slug} <p>`).toBeLessThanOrEqual(1);
      }
    }
  });

  it("gives each telling its own canonical, the cluster, and its language's date", () => {
    const slug = GUIDES[0].slug;
    for (const locale of CONTENT_LOCALES) {
      const meta = guideMetadata(slug, locale);
      expect(meta.alternates?.canonical).toBe(guidePath(slug, locale));
      expect(meta.alternates?.languages).toEqual(languageAlternates(`/guides/${slug}`));
      expect(relatedGuidesIn(slug, locale).length).toBe(relatedGuides(slug).length);
    }
    expect(formatGuideDate("2026-08-21")).toBe("21 August 2026");
    expect(formatGuideDate("2026-08-21", "zh")).toBe("2026 年 8 月 21 日");
    expect(formatGuideDate("2026-08-21", "pt")).toBe("21 de agosto de 2026");
    expect(formatGuideDate("2026-08-21", "es")).toBe("21 de agosto de 2026");
  });

  it("has the index and shell words in every language, none left in English", () => {
    const english = new Map(leaves(GUIDES_COPY.en));
    for (const locale of TRANSLATED) {
      const told = leaves(GUIDES_COPY[locale]);
      expect(told.map(([p]) => p).sort()).toEqual([...english.keys()].sort());
      for (const [path, value] of told) {
        if (typeof value !== "string" || path === "index.back") continue;
        expect(value.trim(), `${locale}.${path}`).not.toBe("");
        expect(value, `${locale}.${path}`).not.toBe(english.get(path));
      }
    }
  });
});

describe("the pages that point at a guide", () => {
  it("keep the translated guide text out of the setup page's bundle", () => {
    // lib/guides.ts is in the client bundle of `/` (the setup page and
    // lib/playlist-help.ts import it): three languages of guide text there was
    // 8 kB of first-load JS on the page that takes nearly all traffic.
    expect(read("lib/guides.ts")).not.toMatch(/from "@\/lib\/guides-(zh|pt|es|i18n)"/);
    for (const file of ["app/setup-page.tsx", "lib/playlist-help.ts", "lib/setup-copy.ts"]) {
      expect(read(file), file).not.toMatch(/from "@\/lib\/guides-(zh|pt|es|i18n)"/);
    }
  });

  it("send each language's setup page to that language's guides, titles from the route", () => {
    const page = read("app/setup-page.tsx");
    expect(page).toMatch(/href=\{guidePath\(guide\.slug, pageLocale\)\}/);
    expect(page).toMatch(/guideTitles\?\.\[guide\.slug\] \?\? guide\.navTitle/);
    expect(page).toMatch(/href=\{localePath\("\/about", pageLocale\)\}/);
    expect(page).toMatch(/href=\{localePath\("\/guides", pageLocale\)\}/);
    for (const [file, locale] of [["app/pt/page.tsx", "pt"], ["app/es/page.tsx", "es"], ["app/zh/play/page.tsx", "zh"]]) {
      expect(read(file), file).toContain(`guideTitles={guideNavTitles("${locale}")}`);
    }
    expect(guideNavTitles("es")[GUIDES[0].slug]).toBe(GUIDE_TEXT.es[GUIDES[0].slug].navTitle);
  });

  it("no longer say the guides are in English", () => {
    for (const file of ["lib/setup-copy.ts", "lib/playlist-help.ts", "lib/quiz-about.ts"]) {
      expect(read(file), file).not.toMatch(/\((em inglês|en inglés)\)|（英文）/);
    }
  });
});

describe("the about page", () => {
  it("has every line in every language, and English as the page said it", () => {
    const english = new Map(leaves(ABOUT_COPY.en));
    for (const locale of TRANSLATED) {
      const told = leaves(ABOUT_COPY[locale]);
      expect(told.map(([p]) => p).sort(), locale).toEqual([...english.keys()].sort());
      for (const [path, value] of told) {
        expect(String(value).trim(), `${locale}.${path}`).not.toBe("");
        expect(value, `${locale}.${path} is still English`).not.toBe(english.get(path));
      }
    }
    expect(ABOUT_COPY.en.h1).toBe("How to Play the Guess the Song Game");
    expect(ABOUT_COPY.en.meta.title).toBe("How to Play the Guess the Song Game");
    expect(ABOUT_COPY.en.steps.map((s) => s.title)).toEqual([
      "Paste a playlist",
      "Add your players",
      "Play the clip",
      "Guess & score",
    ]);
  });

  it("types out no sentence of its own", () => {
    const page = read("app/about/about-page.tsx");
    for (const [, value] of leaves(ABOUT_COPY.en)) {
      if (typeof value === "string" && value.split(" ").length >= 4) expect(page).not.toContain(value);
    }
  });
});

describe("the policy pages in pt and es", () => {
  it("disclose what the English one does, and carry the opt-out and the contact address", () => {
    const optOut = read("app/privacy/page.tsx").match(/https:\/\/[a-z.]*google\.com\/[^"]*settings[^"]*/i)?.[0];
    expect(optOut).toBeDefined();
    for (const locale of ["pt", "es"]) {
      const privacy = read(`app/${locale}/privacy/page.tsx`);
      for (const word of ["AdSense", "Google Analytics", "cookies", "Spotify", "iTunes", "Deezer", "CONTACT_EMAIL"]) {
        expect(privacy, `${locale} privacy does not mention ${word}`).toContain(word);
      }
      expect(privacy, `${locale} privacy lost the opt-out link`).toContain(optOut!);
      expect(privacy).toContain(`POLICY_LAST_UPDATED_${locale.toUpperCase()}`);
      const terms = read(`app/${locale}/terms/page.tsx`);
      for (const word of ["Spotify", "Apple", "Deezer"]) expect(terms, `${locale} terms`).toContain(word);
      expect(terms).toContain(`POLICY_LAST_UPDATED_${locale.toUpperCase()}`);
    }
  });

  it("have as many sections as the English ones", () => {
    const count = (source: string, tag: string) => (source.match(new RegExp(`<${tag}[ >]`, "g")) ?? []).length;
    for (const page of ["privacy", "terms", "contact"]) {
      const english = read(`app/${page}/page.tsx`);
      for (const locale of page === "contact" ? TRANSLATED : (["pt", "es"] as const)) {
        const told = read(`app/${locale}/${page}/page.tsx`);
        for (const tag of ["h2", "h3", "li"]) {
          expect(count(told, tag), `${locale}/${page} <${tag}>`).toBe(count(english, tag));
        }
      }
    }
  });
});

describe("the saved images", () => {
  it("draw the taste card from the game's language, English as it was", () => {
    expect(GAME_COPY.en.taste).toMatchObject({
      title: "Taste Card",
      shared: "SHARED BANGERS",
      awards: "AWARDS",
      obscure: "MOST OBSCURE TASTE",
      mainstream: "MOST MAINSTREAM",
    });
    expect(GAME_COPY.en.taste.guessed("Ana", 40)).toBe("Ana — 40% guessed");
    expect(GAME_COPY.en.taste.popularity("Ana", 71)).toBe("Ana — 71 popularity");
    const page = read("app/game/page.tsx");
    for (const literal of ["SHARED BANGERS", "MOST OBSCURE TASTE", "MOST MAINSTREAM", '"Taste Card"', '"Final Scores"']) {
      expect(page, literal).not.toContain(literal);
    }
  });
});
