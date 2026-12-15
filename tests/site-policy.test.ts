// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

/**
 * The policy pages and the footer that links to them.
 *
 * These exist because an ad network's site review — and a visitor looking for
 * who to complain to — both start at the footer. The failure they guard is not
 * a crash: a page that quietly stops linking to the privacy policy still
 * renders, still passes a build, and reads to a reviewer exactly like a site
 * that does not have one. Nothing else in the suite would notice.
 */

import { CONTENT_LOCALES, contentMetadata, localePath } from "@/lib/content-locale";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

const POLICY_PAGES = [
  "app/privacy/page.tsx",
  "app/terms/page.tsx",
  "app/contact/page.tsx",
  "app/zh/privacy/page.tsx",
  "app/zh/terms/page.tsx",
  "app/zh/contact/page.tsx",
  ...["pt", "es"].flatMap((l) => [`app/${l}/privacy/page.tsx`, `app/${l}/terms/page.tsx`, `app/${l}/contact/page.tsx`]),
];

describe("policy pages", () => {
  it("all exist", () => {
    for (const page of POLICY_PAGES) {
      expect(existsSync(join(process.cwd(), page)), `${page} is missing`).toBe(true);
    }
  });

  it("each declares its own metadata", () => {
    // Without one, every policy page inherits the homepage title and canonical
    // from the root layout — three pages claiming to be "/" in search results.
    for (const page of POLICY_PAGES) {
      const source = read(page);
      expect(source, `${page} has no metadata export`).toContain("export const metadata");
      // The canonical and the alternates come from `contentMetadata`, with the
      // page's own language and the English path.
      const [, locale = "en", name] = page.match(/^app\/(?:(zh|pt|es)\/)?(\w+)\/page\.tsx$/) ?? [];
      expect(source, `${page} does not go through contentMetadata`).toMatch(
        new RegExp(`contentMetadata\\(\\{\\s*path: "/${name}",\\s*locale: "${locale}",`)
      );
    }
  });

  it("declares the whole language cluster on every page, identically", () => {
    // A one-sided hreflang is a weaker signal than none, the same rule
    // app/sitemap.ts follows. The pages used to type their `languages` block
    // out by hand and shipped without an x-default; now every page's set is
    // `languageAlternates`, so the property is the function's.
    for (const path of ["/privacy", "/terms", "/contact", "/about", "/guides"]) {
      const sets = CONTENT_LOCALES.map((locale) =>
        contentMetadata({ path, locale, title: "t", description: "d" }).alternates
      );
      for (const [i, locale] of CONTENT_LOCALES.entries()) {
        expect(sets[i]?.canonical, `${path} ${locale}`).toBe(localePath(path, locale));
        expect(sets[i]?.languages).toEqual(sets[0]?.languages);
      }
      expect(sets[0]?.languages).toEqual({
        en: path,
        "zh-TW": `/zh${path}`,
        "pt-BR": `/pt${path}`,
        es: `/es${path}`,
        "x-default": path,
      });
    }
  });
});

describe("privacy policy", () => {
  const en = read("app/privacy/page.tsx");
  const zh = read("app/zh/privacy/page.tsx");

  it("discloses the advertising and analytics that actually run", () => {
    // app/layout.tsx loads both. A policy that omits one is a policy that is
    // wrong, which is worse than not having written it down.
    for (const [name, source] of [["en", en], ["zh", zh]] as const) {
      expect(source, `${name} does not name AdSense`).toContain("AdSense");
      expect(source, `${name} does not name Analytics`).toContain("Analytics");
      expect(source.toLowerCase(), `${name} does not mention cookies`).toContain("cookie");
    }
  });

  it("gives readers a way to opt out of personalised advertising", () => {
    for (const source of [en, zh]) {
      expect(source).toContain("google.com/settings/ads");
    }
  });

  it("says what the setup page remembers on the device, on both sides", () => {
    // `lib/setup-memory.ts` keeps player names and playlist links in local
    // storage between visits. Until it did, "disappears when you close the
    // tab" was the whole truth about a host's names; a policy that still said
    // only that would now be wrong, and it is the page a reviewer reads.
    // Each side names what is kept, that it stays on the device, and the
    // control that deletes it — under the label the form actually shows.
    expect(en).toMatch(/player names/i);
    expect(en).toMatch(/recent/i);
    expect(en).toMatch(/not sent to us/i);
    expect(en).toContain("Start fresh");
    expect(zh).toContain("玩家名字");
    expect(zh).toContain("最近玩過的歌單");
    expect(zh).toContain("不會傳給我們");
    expect(zh).toContain("Start fresh");
    // And the form does show that label, so the policy names a button that exists.
    // The label lives in the setup copy table now (lib/setup-copy.ts).
    expect(read("lib/setup-copy.ts")).toMatch(/startFresh: "Start fresh"/);
    expect(read("components/setup-assist.tsx")).toMatch(/>\s*\{copy\.startFresh\}\s*</);
    // Neither side says the names go anywhere, or promises they are gone on close
    // without also saying what is kept.
    for (const source of [en, zh]) {
      expect(source).toContain("local storage");
    }
  });

  it("carries a contact address on both sides", () => {
    for (const source of [en, zh]) {
      expect(source).toContain("CONTACT_EMAIL");
    }
  });

  it("dates both sides from the same module", () => {
    // Two hand-kept dates drift, and a reviewer reads a mismatch as a page that
    // was quietly edited. lib/legal.ts is the single source.
    expect(en).toContain("POLICY_LAST_UPDATED");
    expect(zh).toContain("POLICY_LAST_UPDATED_ZH");
  });
});

describe("terms", () => {
  const en = read("app/terms/page.tsx");
  const zh = read("app/zh/terms/page.tsx");

  it("disclaims affiliation with the services the game reads from", () => {
    // Using these names to describe what the game does is fine; implying a
    // relationship is not, and it is the kind of thing a rewrite drops.
    for (const source of [en, zh]) {
      expect(source).toContain("Spotify AB");
      expect(source).toContain("Deezer");
    }
  });
});

describe("site footer", () => {
  const footer = read("components/site-footer.tsx");

  it("links to the policy pages in both locales", () => {
    for (const href of ["/privacy", "/terms", "/contact", ...["zh", "pt", "es"].flatMap((l) => [`/${l}/privacy`, `/${l}/terms`, `/${l}/contact`, `/${l}/about`, `/${l}/guides`])]) {
      expect(footer, `footer does not link to ${href}`).toContain(`"${href}"`);
    }
  });

  it("links to the guides", () => {
    expect(footer).toContain('"/guides"');
  });

  it("is the footer every public page renders", () => {
    // The three landing pages each had their own <footer> before this; the
    // whole point of the shared one is that a page cannot lose the policy links
    // by being edited on its own.
    // /quiz draws it from its explainer, which knows the device's language.
    for (const page of ["app/setup-page.tsx", "app/about/about-page.tsx", "app/guides/guides-index.tsx", "app/zh/page.tsx", "app/quiz/quiz-about.tsx"]) {
      expect(read(page), `${page} does not render SiteFooter`).toContain("SiteFooter");
    }
    expect(read("app/quiz/page.tsx")).toContain("<QuizAboutAndFooter />");
  });

  it("keeps the Chinese footer in Chinese", () => {
    // /zh is written natively rather than translated — an English label leaking
    // into its footer is a visible defect, not a fallback. Same rule as
    // lib/changelog.ts.
    const zhBlock = footer.slice(footer.indexOf("zh: ["), footer.indexOf("];", footer.indexOf("zh: [")));
    expect(zhBlock).toContain("隱私權政策");
    expect(zhBlock).toContain("服務條款");
    expect(zhBlock).not.toContain("Privacy");
  });
});

describe("robots", () => {
  const robots = read("app/robots.ts");
  /** The disallow array's source text, the one thing every test here reads. */
  const disallowed = robots.slice(robots.indexOf("disallow:"), robots.indexOf("]", robots.indexOf("disallow:")));

  it("does not disallow the content pages", () => {
    // The disallow list is for ephemeral rooms and the counting redirect. A
    // guide or a policy page landing in it would be invisible to exactly the
    // crawler it was written for.
    for (const path of ["/guides", "/privacy", "/terms", "/contact", "/quiz"]) {
      expect(disallowed, `robots.ts disallows ${path}`).not.toContain(`"${path}"`);
    }
  });

  it("does not catch /quiz with a prefix meant for something else", () => {
    // Disallow rules are prefixes. "/q" is kept out for the unfurlers'
    // sake (below), and a "/qui" or "/quiz" would hide the one indexable
    // page the quiz has; a "/q" coming back would hide both it and the
    // links. Parse the list rather than grep it, so a prefix is a prefix.
    const prefixes = [...disallowed.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    for (const prefix of prefixes) {
      expect("/quiz".startsWith(prefix), `robots.ts prefix ${prefix} hides /quiz`).toBe(false);
    }
  });

  it("keeps the ephemeral codes and the counting redirect out of the index", () => {
    // The mirror image: a room code that stops resolving after its TTL is
    // crawl budget spent on a 404, and /r counts every fetch as a click.
    for (const path of ["/buzz", "/j", "/r", "/api/"]) {
      expect(disallowed, `robots.ts does not disallow ${path}`).toContain(`"${path}"`);
    }
    // And the two game screens, which exist only with a payload in the tab.
    for (const path of ["/game", "/order"]) {
      expect(disallowed, `robots.ts does not disallow ${path}`).toContain(`"${path}"`);
    }
  });

  it("lets the unfurlers read the quiz link: /q is noindex, never disallowed", () => {
    // Facebook and X honour robots.txt when they unfurl, so a disallowed
    // quiz link drew no card on either — and the card is the feature's
    // whole distribution. The layout's noindex is what keeps /q out of the
    // index instead (pinned in tests/quiz-unfurl.test.ts, with the rest of
    // the layout); the disallow list must not grow it back.
    expect(disallowed).not.toContain('"/q"');
  });
});

describe("next.config.js", () => {
  it("pins the file-tracing root to this repository, not whatever lockfile is above it", () => {
    // Without this, a stray ~/package-lock.json makes Next pick the home
    // directory as the workspace root: a warning on every local build and the
    // wrong base for standalone output tracing. Nothing on screen says so.
    const config = createRequire(import.meta.url)(join(process.cwd(), "next.config.js")) as {
      outputFileTracingRoot?: string;
    };
    expect(config.outputFileTracingRoot).toBeTypeOf("string");
    expect(resolve(config.outputFileTracingRoot as string)).toBe(resolve(process.cwd()));
  });
});
