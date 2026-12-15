// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JOIN_COPY, fillJoin, tracksReceived, type JoinCopy } from "@/lib/join-copy";
import { describeBuzzer } from "@/lib/buzzer-round";

/**
 * The player's phone in three languages: the two join pages, the buzzer
 * button and the phone's order round. They were English literals in the JSX
 * while the errors on the same screens were already translated.
 */

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const keys = Object.keys(JOIN_COPY.en) as Array<keyof JoinCopy>;
const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

describe("JOIN_COPY", () => {
  it("carries the same placeholders in every language, for every string", () => {
    for (const locale of ["zh", "pt"] as const) {
      for (const key of keys) {
        expect(placeholders(JOIN_COPY[locale][key]), `${locale}.${key}`).toEqual(placeholders(JOIN_COPY.en[key]));
        expect(JOIN_COPY[locale][key].trim(), `${locale}.${key}`).not.toBe("");
      }
    }
  });

  it("leaves no sentence in English in the other two halves", () => {
    for (const locale of ["zh", "pt"] as const) {
      for (const key of keys) {
        const en = JOIN_COPY.en[key];
        if (/[A-Za-z]{2,} [A-Za-z]{2,}/.test(en.replace(/\{\w+\}/g, ""))) {
          expect(JOIN_COPY[locale][key], `${locale}.${key}`).not.toBe(en);
        }
      }
    }
    for (const key of keys) {
      expect(JOIN_COPY.zh[key].replace(/\{\w+\}/g, ""), key).not.toMatch(/[A-Za-z]{2,}/);
    }
  });

  it("keeps English exactly what the pages said before the table", () => {
    expect(fillJoin(JOIN_COPY.en.joinTitle, { code: "ABCD" })).toBe("Join Room ABCD");
    expect(tracksReceived(JOIN_COPY.en, 1)).toBe("Received 1 track from your playlist.");
    expect(tracksReceived(JOIN_COPY.en, 12)).toBe("Received 12 tracks from your playlist.");
    expect(JOIN_COPY.en.buzzerBuzz).toBe("BUZZ");
    expect(fillJoin(JOIN_COPY.en.orderExact, { points: 3 })).toBe("Every card right — +3 pts");
  });

  it("leaves a placeholder nobody filled as written rather than printing undefined", () => {
    expect(fillJoin("{a} and {b}", { a: 1 })).toBe("1 and {b}");
  });
});

describe("the buzzer button speaks the phone's language", () => {
  const base = { connected: true, myBuzz: undefined, iWon: false, winner: undefined, pressed: false };

  it("is English with no copy handed over, and the table's otherwise", () => {
    expect(describeBuzzer({ ...base, phase: "open" }).label).toBe("BUZZ");
    expect(describeBuzzer({ ...base, phase: "open" }, JOIN_COPY.zh).label).toBe(JOIN_COPY.zh.buzzerBuzz);
    expect(describeBuzzer({ ...base, phase: "idle" }, JOIN_COPY.pt).label).toBe(JOIN_COPY.pt.buzzerWait);
    expect(describeBuzzer({ ...base, connected: false, phase: "idle" }, JOIN_COPY.pt).label).toBe(JOIN_COPY.pt.connecting);
  });

  it("names the player's place and who is ahead", () => {
    const winner = { playerId: "a", name: "Ana", order: 1, at: 0 } as never;
    const mine = { playerId: "b", name: "Bia", order: 2, at: 1 } as never;
    const v = describeBuzzer({ ...base, phase: "locked", myBuzz: mine, winner }, JOIN_COPY.pt);
    expect(v.label).toBe("#2 na fila");
    expect(v.sub).toContain("Ana");
  });
});

describe("the pages read the table and type nothing out", () => {
  const pages = ["app/j/[code]/page.tsx", "app/buzz/[code]/page.tsx"];

  it("picks the copy from the phone's locale on both join pages", () => {
    for (const page of pages) {
      expect(read(page), page).toContain("const copy = JOIN_COPY[siteLocale(locale)];");
    }
  });

  it("has no English sentence left in the markup of either page or either component", () => {
    for (const file of [...pages, "components/order-phone.tsx", "components/buzzer-button.tsx"]) {
      const source = read(file);
      for (const key of keys) {
        const en = JOIN_COPY.en[key].replace(/\{\w+\}.*$/, "").trim();
        // Short labels ("Lock in") are also words in comments; sentences are not.
        if (en.split(" ").length < 4) continue;
        const markup = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
        expect(markup, `${file} retypes "${en}"`).not.toContain(en);
      }
    }
  });

  it("hands the phone's copy to the button and the order round", () => {
    const buzz = read("app/buzz/[code]/page.tsx");
    expect(buzz).toMatch(/onLock=\{orderLock\} copy=\{copy\}/);
    expect(buzz).toMatch(/onBuzz=\{buzz\}\s+copy=\{copy\}/);
  });
});
