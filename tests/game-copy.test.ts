// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GAME_COPY } from "@/lib/game-copy";
import { ORDER_LOCALES } from "@/lib/order-copy";
import { CLIP_COPY } from "@/lib/clip-start";
import { silentSkippedLine } from "@/lib/track-queue";
import { describeRounds } from "@/lib/round-summary";

/**
 * The guess game page in the game's language. It was English only while the
 * setup page that started the game was not.
 */

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

/** Every leaf of a copy object: its path, and its text when it is a plain string. */
function rendered(node: unknown, path = ""): Array<[string, string]> {
  if (typeof node === "string") return [[path, node]];
  if (typeof node === "function") return [[`${path}#fn`, "fn"]];
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([key, value]) => rendered(value, path ? `${path}.${key}` : key));
  }
  return [];
}

describe("GAME_COPY", () => {
  it("has the same shape in every language a game can be started in, nothing empty", () => {
    const shape = (locale: (typeof ORDER_LOCALES)[number]) => rendered(GAME_COPY[locale]).map(([path]) => path).sort();
    for (const locale of ORDER_LOCALES) {
      expect(shape(locale), locale).toEqual(shape("en"));
      for (const [path, text] of rendered(GAME_COPY[locale])) expect(text.trim(), `${locale}.${path}`).not.toBe("");
    }
  });

  it("keeps English exactly what the page said, read from where each line is declared", () => {
    expect(GAME_COPY.en.clip).toBe(CLIP_COPY);
    expect(GAME_COPY.en.skipped(3)).toBe(silentSkippedLine(3));
    expect(GAME_COPY.en.skipped(0)).toBeNull();
    const summary = { played: 5, unnamed: 2, sourceCorrect: 1 };
    expect(GAME_COPY.en.roundSummary(summary)).toBe(describeRounds(summary));
    expect(GAME_COPY.en.fromPlaylists(["Ana", "Bia"])).toBe("From Ana & Bia's playlists!");
    expect(GAME_COPY.en.fromPlaylists(["Ana"])).toBe("From Ana's playlist");
    expect(GAME_COPY.en.buzzedFirst("Ana", "1.50")).toBe("Ana buzzed first — 1.50s");
    expect(GAME_COPY.en.host.youBuzzed(2)).toBe("You buzzed — #2");
  });

  it("is translated: no other language renders an English sentence", () => {
    const en = new Map(rendered(GAME_COPY.en));
    for (const locale of ORDER_LOCALES) {
      if (locale === "en") continue;
      for (const [path, text] of rendered(GAME_COPY[locale])) {
        const english = en.get(path) ?? "";
        if (/[A-Za-z]{2,} [A-Za-z]{2,}/.test(english)) expect(text, `${locale}.${path}`).not.toBe(english);
      }
      // The function leaves, with real arguments.
      const copy = GAME_COPY[locale];
      expect(copy.fromPlaylists(["Ana", "Bia"]), locale).not.toBe(GAME_COPY.en.fromPlaylists(["Ana", "Bia"]));
      expect(copy.buzzedFirst("Ana", "1.50"), locale).not.toBe(GAME_COPY.en.buzzedFirst("Ana", "1.50"));
      expect(copy.skipped(2), locale).not.toBe(GAME_COPY.en.skipped(2));
      expect(copy.host.connected(2), locale).not.toBe(GAME_COPY.en.host.connected(2));
      expect(copy.host.moreInQueue(2), locale).not.toBe(GAME_COPY.en.host.moreInQueue(2));
      expect(copy.fromPlaylists(["Ana", "Bia"]), locale).toContain("Bia");
    }
  });

  it("says nothing for no skipped songs and no rounds, in every language", () => {
    for (const locale of ORDER_LOCALES) {
      expect(GAME_COPY[locale].skipped(0), locale).toBeNull();
      expect(GAME_COPY[locale].roundSummary({ played: 0, unnamed: 0, sourceCorrect: 0 } as never), locale).toBeNull();
    }
  });
});

describe("the game page reads the tables by the payload's language", () => {
  const page = read("app/game/page.tsx");

  it("takes its language from the payload before the tracks, like the order page", () => {
    expect(page).toMatch(/setPageLocale\(orderLocaleOf\(data\.locale\)\);\s+setTracks\(data\.tracks\);/);
    expect(page).toMatch(/const copy = GAME_COPY\[pageLocale\];/);
    expect(page).toMatch(/const shared = ORDER_COPY\[pageLocale\];/);
    expect(page).toMatch(/const errorLocale = pageLocale === "en" \? deviceLocale : pageLocale;/);
    expect(page).toMatch(/<div className="game-layout" lang=\{orderLang\(pageLocale\)\}>/);
  });

  it("hands the language to everything it renders that has words", () => {
    expect(page).toMatch(/<TeamGameOver players=\{players\} locale=\{pageLocale\} \/>/);
    expect(page).toMatch(/<TeamScoreList players=\{players\} scorePulse=\{scorePulse\} locale=\{pageLocale\} \/>/);
    expect(page).toMatch(/streakLine\(streakResult, playlistName, pageLocale\)/);
    expect(page).toMatch(/copy=\{copy\.host\}/);
  });

  it("types out no sentence of its own, and neither does the host's panel", () => {
    for (const file of ["app/game/page.tsx", "components/buzzer-host-panel.tsx"]) {
      const source = read(file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      for (const [path, text] of rendered(GAME_COPY.en)) {
        if (path.endsWith("#fn") || text.split(" ").length < 3) continue;
        expect(source, `${file} retypes "${text}"`).not.toContain(text);
      }
    }
  });
});
