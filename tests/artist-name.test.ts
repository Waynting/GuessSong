// @vitest-environment node
import { describe, it, expect } from "vitest";
import { artistNameKey, looksLikeArtistName, pickArtistByName } from "@/lib/artist-name";

/** lib/artist-name.ts: which text is searched, and which answer plays. */
describe("looksLikeArtistName", () => {
  it("takes a name in any script", () => {
    for (const name of ["Taylor Swift", "beatles", "周杰倫", "BTS", "Bad Bunny", "AC/DC", "Anitta", "P!nk"]) {
      expect(looksLikeArtistName(name), name).toBe(true);
    }
  });

  it("refuses what would spend a call on something that is not a name", () => {
    for (const text of [
      "",
      "   ",
      "2024",
      "!!!",
      "a".repeat(61),
      "one two three four five six seven",
      "line one\nline two",
      "aaaaaaaaaaaaaaaaaaaaaa", // a bare 22-character id
    ]) {
      expect(looksLikeArtistName(text), JSON.stringify(text)).toBe(false);
    }
  });
});

describe("artistNameKey and pickArtistByName", () => {
  it("folds case, width, spacing, punctuation, Latin accents, a leading 'the' and Traditional/Simplified", () => {
    expect(artistNameKey("The Beatles")).toBe(artistNameKey("beatles"));
    expect(artistNameKey("AC/DC")).toBe(artistNameKey("acdc"));
    expect(artistNameKey("ＡＣ／ＤＣ")).toBe(artistNameKey("ac dc"));
    expect(artistNameKey("周杰倫")).toBe(artistNameKey("周杰伦"));
    expect(artistNameKey("Beyoncé")).toBe(artistNameKey("beyonce"));
    expect(artistNameKey("Sigur Rós")).toBe(artistNameKey("sigur ros"));
    expect(artistNameKey("ジャニーズ")).not.toBe(artistNameKey("シャニーズ")); // a dakuten is not an accent
  });

  it("plays only Spotify's first answer, by exact name, and only a known act", () => {
    // The shapes read live on 2026-12-09.
    const bohemian = [
      { id: "q", name: "Queen", popularity: 86 },
      { id: "t", name: "The Bohemian Rhapsody's", popularity: 1 },
      { id: "b", name: "Bohemian Rhapsody", popularity: 7 },
    ];
    expect(pickArtistByName("bohemian rhapsody", bohemian)).toBeNull();
    expect(pickArtistByName("80s", [{ id: "u", name: "U2", popularity: 82 }, { id: "e", name: "80s", popularity: 3 }])).toBeNull();
    expect(pickArtistByName("beyonce", [{ id: "b", name: "Beyoncé", popularity: 88 }])).toEqual({ id: "b", name: "Beyoncé" });
    expect(pickArtistByName("my band", [{ id: "m", name: "My Band", popularity: 15 }])).toBeNull();
    expect(pickArtistByName("taylor", [{ id: "3", name: "Taylor Swift", popularity: 99 }])).toBeNull();
    expect(pickArtistByName("queen", [{ id: "q", name: "Queen" }])).toBeNull(); // no popularity reads as 0
    expect(pickArtistByName("!!!", [{ id: "4", name: "!!!", popularity: 50 }])).toBeNull();
    expect(pickArtistByName("queen", [])).toBeNull();
  });
});
