import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parsePulse } from "@/lib/pulse";
import {
  FIRST_CLIP_OUTCOMES,
  FIRST_CLIP_PATHS,
  GAME_ENDS,
  GAME_HOST_KINDS,
  GAME_OVER_TAPS,
  GAME_ROUND_CEILING,
  GAME_SCREENS,
  HOST_INDEX_CEILING,
  SETUP_SOURCES,
  QUIZ_SHARE_BYS,
  QUIZ_SHARE_OUTCOMES,
  GAME_MODES,
  ORDER_VERDICTS,
} from "@/lib/loop-stats";
import { LOOP_SURFACES } from "@/lib/loop-links";

// What the game pages hand the beacon, captured where it leaves the client.
// The same seam `tests/setup-assist.test.ts` uses for `reportGameStart`.
const pulse = vi.hoisted(() => ({ sent: [] as unknown[] }));

vi.mock("@/lib/pulse-client", () => ({
  sendPulse: (event: unknown) => {
    pulse.sent.push(event);
    return true;
  },
}));

const { reportGameEnd, reportGameLeft, reportGameOverTap } = await import("@/lib/loop-client");

beforeEach(() => {
  pulse.sent = [];
});

describe("parsePulse — impressions", () => {
  it("accepts every declared surface", () => {
    for (const surface of LOOP_SURFACES) {
      expect(parsePulse({ kind: "loop_impression", surface })).toEqual({
        kind: "loop_impression",
        surface,
      });
    }
  });

  it("rejects a surface we did not declare, which would become a KV key", () => {
    for (const surface of ["", "nonsense", "BUZZ_CTA", "a".repeat(500), 7, null]) {
      expect(parsePulse({ kind: "loop_impression", surface })).toBeNull();
    }
  });
});

describe("parsePulse — game starts", () => {
  it("accepts a plain index", () => {
    expect(parsePulse({ kind: "game_started", hostGameIndex: 3 })).toEqual({
      kind: "game_started",
      hostGameIndex: 3,
    });
  });

  it("clamps rather than rejects a corrupted counter, so a real game still counts", () => {
    const cases: Array<[number, number]> = [
      [0, 1],
      [-42, 1],
      [1.9, 1],
      [HOST_INDEX_CEILING + 1, HOST_INDEX_CEILING],
      [1e12, HOST_INDEX_CEILING],
    ];
    for (const [input, expected] of cases) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: input })).toEqual({
        kind: "game_started",
        hostGameIndex: expected,
      });
    }
  });

  it("rejects a non-finite or non-numeric index", () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, "3", null, undefined, {}]) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: bad })).toBeNull();
    }
  });
});

describe("parsePulse — the mixed sub-mode", () => {
  it("accepts both declared sub-modes", () => {
    for (const mixed of ["room", "phone"] as const) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 1, mixed })).toEqual({
        kind: "game_started",
        hostGameIndex: 1,
        mixed,
      });
    }
  });

  it("omits the field entirely on a single-playlist game", () => {
    const parsed = parsePulse({ kind: "game_started", hostGameIndex: 1 });
    expect(parsed).toEqual({ kind: "game_started", hostGameIndex: 1 });
    expect(parsed && "mixed" in parsed).toBe(false);
  });

  it("drops an undeclared sub-mode rather than letting it reach a KV key", () => {
    // `mixed_pool:${value}` is a key. An unbounded string arriving there is how
    // an unauthenticated endpoint turns a counter namespace into a bill.
    for (const bad of ["Room", "qr", "", "__proto__", 1, true, null, {}]) {
      const parsed = parsePulse({ kind: "game_started", hostGameIndex: 1, mixed: bad });
      expect(parsed).toEqual({ kind: "game_started", hostGameIndex: 1 });
    }
  });

  it("keeps the game when only the sub-mode is corrupt", () => {
    // Same trade as the index clamp above: the game is real either way, and
    // losing one row of detail beats losing the number anyone reads.
    expect(parsePulse({ kind: "game_started", hostGameIndex: 4, mixed: "nonsense" })).not.toBeNull();
  });
});

describe("parsePulse — what the link was (2026-11-10)", () => {
  it("carries a known playlist kind on the start, the end and the leave, and drops an unknown one", () => {
    for (const playlistKind of ["playlist", "album", "artist"] as const) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 1, playlistKind })).toEqual({
        kind: "game_started",
        hostGameIndex: 1,
        playlistKind,
      });
      expect(parsePulse({ kind: "game_finished", end: "played_out", roundsPlayed: 3, playlistKind })).toEqual({
        kind: "game_finished",
        end: "played_out",
        roundsPlayed: 3,
        playlistKind,
      });
      expect(parsePulse({ kind: "game_left", roundsPlayed: 1, playlistKind })).toEqual({
        kind: "game_left",
        roundsPlayed: 1,
        playlistKind,
      });
    }
    // `game_kind:${value}` is a key; an older page sends none.
    for (const bad of ["Album", "show", "", 1, null, {}]) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 1, playlistKind: bad }), String(bad)).toEqual({
        kind: "game_started",
        hostGameIndex: 1,
      });
      expect(parsePulse({ kind: "game_left", roundsPlayed: 1, playlistKind: bad }), String(bad)).toEqual({
        kind: "game_left",
        roundsPlayed: 1,
      });
    }
  });
});

describe("parsePulse — which starter list (2026-11-10)", () => {
  it("keeps a declared key, drops an undeclared one, and leaves a body without one unchanged", () => {
    for (const starter of ["party_hits", "reggaeton", "decades", "classics"] as const) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 2, source: "recent", starter })).toEqual({
        kind: "game_started",
        hostGameIndex: 2,
        source: "recent",
        starter,
      });
    }
    // `host_setup_starter:${value}` is a key; most games carry none.
    for (const bad of ["Decades", "0RRc1JAhWKFm7QSWGiI5y8", "", "__proto__", 1, null, {}, ["decades"]]) {
      const parsed = parsePulse({ kind: "game_started", hostGameIndex: 1, starter: bad });
      expect(parsed, String(bad)).toEqual({ kind: "game_started", hostGameIndex: 1 });
      expect(parsed && "starter" in parsed, String(bad)).toBe(false);
    }
    const plain = parsePulse({ kind: "game_started", hostGameIndex: 1 });
    expect(plain).toEqual({ kind: "game_started", hostGameIndex: 1 });
  });
});

describe("parsePulse — the setup page's language (2026-11-17)", () => {
  it("keeps pt, drops everything else — en included, which is never sent — and keeps the game", () => {
    expect(parsePulse({ kind: "game_started", hostGameIndex: 1, locale: "pt" })).toEqual({
      kind: "game_started",
      hostGameIndex: 1,
      locale: "pt",
    });
    // Chinese since 2026-12-15, from `/zh/play`.
    expect(parsePulse({ kind: "game_started", hostGameIndex: 1, locale: "zh" })).toEqual({
      kind: "game_started",
      hostGameIndex: 1,
      locale: "zh",
    });
    // `host_locale:${value}` is a key; only a translated setup page sends one.
    for (const bad of ["en", "zh-TW", "pt-BR", "PT", "", "__proto__", 1, null, {}, ["pt"]]) {
      const parsed = parsePulse({ kind: "game_started", hostGameIndex: 1, locale: bad });
      expect(parsed, String(bad)).toEqual({ kind: "game_started", hostGameIndex: 1 });
      expect(parsed && "locale" in parsed, String(bad)).toBe(false);
    }
  });
});

describe("parsePulse — the setup source", () => {
  it("accepts every declared source", () => {
    for (const source of SETUP_SOURCES) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 2, source })).toEqual({
        kind: "game_started",
        hostGameIndex: 2,
        source,
      });
    }
  });

  it("parses a body with no source exactly as it did before there was one", () => {
    // Every page loaded before the deploy sends this. It is the ordinary
    // case for a while, not a malformed one.
    const parsed = parsePulse({ kind: "game_started", hostGameIndex: 1 });
    expect(parsed).toEqual({ kind: "game_started", hostGameIndex: 1 });
    expect(parsed && "source" in parsed).toBe(false);
  });

  it("carries the sub-mode and the source together on a mixed game", () => {
    expect(
      parsePulse({ kind: "game_started", hostGameIndex: 3, mixed: "phone", source: "mixed" })
    ).toEqual({ kind: "game_started", hostGameIndex: 3, mixed: "phone", source: "mixed" });
  });

  it("drops an undeclared source rather than letting it reach a KV key, and keeps the game", () => {
    // `host_setup:${value}` is a key.
    for (const bad of ["Typed", "pasted", "", "typed ", "__proto__", "constructor", "a".repeat(500), 1, true, null, {}, ["typed"]]) {
      const parsed = parsePulse({ kind: "game_started", hostGameIndex: 1, source: bad });
      expect(parsed, String(bad)).toEqual({ kind: "game_started", hostGameIndex: 1 });
      expect(parsed && "source" in parsed, String(bad)).toBe(false);
    }
  });

  it("judges the two optional fields separately — a bad one does not cost the good one", () => {
    expect(
      parsePulse({ kind: "game_started", hostGameIndex: 1, mixed: "qr", source: "mixed" })
    ).toEqual({ kind: "game_started", hostGameIndex: 1, source: "mixed" });
    expect(
      parsePulse({ kind: "game_started", hostGameIndex: 1, mixed: "room", source: "scanned" })
    ).toEqual({ kind: "game_started", hostGameIndex: 1, mixed: "room" });
  });

  it("still rejects the event when the index is the thing that is wrong", () => {
    expect(parsePulse({ kind: "game_started", hostGameIndex: "3", source: "typed" })).toBeNull();
  });

  it("does not let a source ride in on an event that is not about one game", () => {
    expect(parsePulse({ kind: "loop_impression", surface: "share", source: "typed" })).toEqual({
      kind: "loop_impression",
      surface: "share",
    });
    expect(parsePulse({ kind: "game_over_tap", target: "play_again", source: "typed" })).toEqual({
      kind: "game_over_tap",
      target: "play_again",
    });
  });

  it("carries a known source on the end and leave beacons, and drops an unknown one", () => {
    for (const source of SETUP_SOURCES) {
      expect(
        parsePulse({ kind: "game_finished", end: "played_out", roundsPlayed: 2, source })
      ).toEqual({ kind: "game_finished", end: "played_out", roundsPlayed: 2, source });
      expect(parsePulse({ kind: "game_left", roundsPlayed: 1, host: "first", source })).toEqual({
        kind: "game_left",
        roundsPlayed: 1,
        host: "first",
        source,
      });
    }
    // An unknown source costs the game its source, never the game: the tail
    // would become a key, and the end or leave is real either way.
    expect(
      parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: 1, source: "scanned" })
    ).toEqual({ kind: "game_finished", end: "ended_early", roundsPlayed: 1 });
    expect(parsePulse({ kind: "game_left", roundsPlayed: 1, source: "x".repeat(400) })).toEqual({
      kind: "game_left",
      roundsPlayed: 1,
    });
  });

  it("fits in the route's body limit with every field at its longest", () => {
    // app/api/pulse/route.ts refuses anything over 512 bytes as not one of ours.
    const longest = [...SETUP_SOURCES].sort((a, b) => b.length - a.length)[0];
    const body = JSON.stringify({
      kind: "game_started",
      hostGameIndex: Number.MAX_SAFE_INTEGER,
      mixed: "phone",
      source: longest,
    });
    expect(body.length).toBeLessThan(512);
  });
});

describe("parsePulse — the game mode", () => {
  it("carries a known mode on the start, the end and the leave", () => {
    for (const mode of GAME_MODES) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 1, mode })).toEqual({
        kind: "game_started",
        hostGameIndex: 1,
        mode,
      });
      expect(
        parsePulse({ kind: "game_finished", end: "played_out", roundsPlayed: 4, mode })
      ).toEqual({ kind: "game_finished", end: "played_out", roundsPlayed: 4, mode });
      expect(parsePulse({ kind: "game_left", roundsPlayed: 2, mode })).toEqual({
        kind: "game_left",
        roundsPlayed: 2,
        mode,
      });
    }
    expect(GAME_MODES).toContain("order");
  });

  it("parses a body with no mode exactly as it did before there was one", () => {
    // Every page loaded before 1.21.0 sends this.
    const parsed = parsePulse({ kind: "game_started", hostGameIndex: 1, source: "typed" });
    expect(parsed).toEqual({ kind: "game_started", hostGameIndex: 1, source: "typed" });
    expect(parsed && "mode" in parsed).toBe(false);
  });

  it("drops an undeclared mode rather than the game — `game_mode:${value}` is a key", () => {
    for (const bad of ["Order", "timeline", "", "__proto__", 1, true, null, {}]) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 1, mode: bad }), String(bad)).toEqual({
        kind: "game_started",
        hostGameIndex: 1,
      });
      expect(
        parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: 1, mode: bad })
      ).toEqual({ kind: "game_finished", end: "ended_early", roundsPlayed: 1 });
      expect(parsePulse({ kind: "game_left", roundsPlayed: 1, mode: bad })).toEqual({
        kind: "game_left",
        roundsPlayed: 1,
      });
    }
  });

  it("judges the mode apart from the source and the sub-mode", () => {
    expect(
      parsePulse({ kind: "game_started", hostGameIndex: 1, mixed: "room", source: "mixed", mode: "order" })
    ).toEqual({ kind: "game_started", hostGameIndex: 1, mixed: "room", source: "mixed", mode: "order" });
    expect(
      parsePulse({ kind: "game_started", hostGameIndex: 1, source: "scanned", mode: "party" })
    ).toEqual({ kind: "game_started", hostGameIndex: 1, mode: "party" });
  });
});

describe("parsePulse — an order round", () => {
  it("accepts every declared verdict and nothing else", () => {
    for (const verdict of ORDER_VERDICTS) {
      expect(parsePulse({ kind: "order_round", verdict })).toEqual({ kind: "order_round", verdict });
    }
    for (const verdict of ["EXACT", "half", "", "__proto__", 1, null, undefined]) {
      expect(parsePulse({ kind: "order_round", verdict })).toBeNull();
    }
  });

  it("strips everything but the verdict", () => {
    expect(
      parsePulse({ kind: "order_round", verdict: "partial", round: 3, mode: "order", evil: 1 })
    ).toEqual({ kind: "order_round", verdict: "partial" });
  });

  it("fits in the route's body limit with the mode on every event", () => {
    const longest = [...GAME_MODES].sort((a, b) => b.length - a.length)[0];
    const body = JSON.stringify({
      kind: "game_finished",
      end: "ended_early",
      roundsPlayed: Number.MAX_SAFE_INTEGER,
      host: "unknown",
      screen: "desktop",
      source: "restored",
      mode: longest,
    });
    expect(body.length).toBeLessThan(512);
  });
});

describe("parsePulse — game ends", () => {
  it("accepts both declared ends with a round", () => {
    for (const end of GAME_ENDS) {
      expect(parsePulse({ kind: "game_finished", end, roundsPlayed: 7 })).toEqual({
        kind: "game_finished",
        end,
        roundsPlayed: 7,
      });
    }
  });

  it("rejects an end it did not declare, which would become a KV key", () => {
    for (const end of ["", "abandoned", "PLAYED_OUT", "__proto__", 1, null, undefined]) {
      expect(parsePulse({ kind: "game_finished", end, roundsPlayed: 3 })).toBeNull();
    }
  });

  it("lets round zero through — a game that ended before any clip is not round one", () => {
    // `countRoundsPlayed` answers 0 for End Game in the first round's waiting
    // phase. Clamping that up to 1 filed every game that never played under
    // "ended at round one", which was the tallest bar in the report.
    expect(parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: 0 })).toEqual({
      kind: "game_finished",
      end: "ended_early",
      roundsPlayed: 0,
    });
  });

  it("clamps the round like the host index, so a corrupted counter keeps the game", () => {
    const cases: Array<[number, number]> = [
      [-3, 0],
      [0.9, 0],
      [4.8, 4],
      [GAME_ROUND_CEILING + 1, GAME_ROUND_CEILING],
      [1e9, GAME_ROUND_CEILING],
    ];
    for (const [input, expected] of cases) {
      expect(parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: input })).toEqual({
        kind: "game_finished",
        end: "ended_early",
        roundsPlayed: expected,
      });
    }
  });

  it("rejects a non-finite or non-numeric round", () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, "3", null, undefined, {}]) {
      expect(parsePulse({ kind: "game_finished", end: "played_out", roundsPlayed: bad })).toBeNull();
    }
  });

  it("carries the host kind and the screen when the page sent them", () => {
    for (const host of GAME_HOST_KINDS) {
      for (const screen of GAME_SCREENS) {
        expect(
          parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: 2, host, screen })
        ).toEqual({ kind: "game_finished", end: "ended_early", roundsPlayed: 2, host, screen });
      }
    }
  });

  it("parses an older page's end exactly as it always did — no host, no screen, no keys for either", () => {
    // A tab opened before the deploy sends neither field. Its game ended all
    // the same, and nothing may be invented for it: `unknown` means the page
    // asked and storage would not say, not that the page was old.
    const parsed = parsePulse({ kind: "game_finished", end: "played_out", roundsPlayed: 12 });
    expect(parsed).toEqual({ kind: "game_finished", end: "played_out", roundsPlayed: 12 });
    expect(parsed && "host" in parsed).toBe(false);
    expect(parsed && "screen" in parsed).toBe(false);
  });

  it("drops an undeclared host kind or screen rather than the game, and never lets one reach a key", () => {
    for (const bad of ["First", "returning", "", "__proto__", 1, true, null, {}]) {
      const parsed = parsePulse({
        kind: "game_finished",
        end: "ended_early",
        roundsPlayed: 1,
        host: bad,
        screen: bad,
      });
      expect(parsed).toEqual({ kind: "game_finished", end: "ended_early", roundsPlayed: 1 });
    }
  });
});

describe("parsePulse — the first clip", () => {
  it("accepts every declared path × outcome pair", () => {
    for (const path of FIRST_CLIP_PATHS) {
      for (const outcome of FIRST_CLIP_OUTCOMES) {
        expect(parsePulse({ kind: "first_clip", path, outcome })).toEqual({
          kind: "first_clip",
          path,
          outcome,
        });
      }
    }
  });

  it("rejects the event when either half is undeclared — both are key tails", () => {
    for (const path of ["cached", "", "LAZY", "__proto__", 1, null, undefined]) {
      expect(parsePulse({ kind: "first_clip", path, outcome: "played" })).toBeNull();
    }
    for (const outcome of ["NotAllowedError", "blocked", "", "PLAYED", "__proto__", 1, null]) {
      expect(parsePulse({ kind: "first_clip", path: "lazy", outcome })).toBeNull();
    }
  });

  it("strips everything but the two fields", () => {
    expect(
      parsePulse({ kind: "first_clip", path: "lazy", outcome: "rejected", track: "Hello", evil: 1 })
    ).toEqual({ kind: "first_clip", path: "lazy", outcome: "rejected" });
  });
});

describe("parsePulse — a game left", () => {
  it("accepts a round from zero to the ceiling, with or without a host kind", () => {
    expect(parsePulse({ kind: "game_left", roundsPlayed: 0 })).toEqual({
      kind: "game_left",
      roundsPlayed: 0,
    });
    for (const host of GAME_HOST_KINDS) {
      expect(parsePulse({ kind: "game_left", roundsPlayed: 6, host })).toEqual({
        kind: "game_left",
        roundsPlayed: 6,
        host,
      });
    }
  });

  it("clamps the round with the end beacon's arithmetic, so the two histograms share their rows", () => {
    const cases: Array<[number, number]> = [
      [-1, 0],
      [3.7, 3],
      [GAME_ROUND_CEILING + 5, GAME_ROUND_CEILING],
    ];
    for (const [input, expected] of cases) {
      expect(parsePulse({ kind: "game_left", roundsPlayed: input })).toEqual({
        kind: "game_left",
        roundsPlayed: expected,
      });
      expect(
        parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: input })
      ).toMatchObject({ roundsPlayed: expected });
    }
  });

  it("rejects a round that is not a number, and drops a host kind it does not know", () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, "3", null, undefined, {}]) {
      expect(parsePulse({ kind: "game_left", roundsPlayed: bad })).toBeNull();
    }
    expect(parsePulse({ kind: "game_left", roundsPlayed: 2, host: "regular" })).toEqual({
      kind: "game_left",
      roundsPlayed: 2,
    });
  });
});

describe("parsePulse — the retired Mixed nudge", () => {
  it("parses a stale mixed_nudge beacon to null (a cached page's 400, not a counter)", () => {
    // The nudge came off on 2026-11-10 (shown 1,172 · tapped 14 · started 3
    // in ten days). A page cached before the deploy still sends it; the
    // route answers 400 and writes nothing, the solo_nudge precedent.
    for (const stage of ["shown", "tapped", "started", "", null]) {
      expect(parsePulse({ kind: "mixed_nudge", stage })).toBeNull();
    }
  });
});

describe("parsePulse — the retired solo nudge", () => {
  it("is no longer a kind: a page cached from before 2026-11-01 is answered 400 and records nothing", () => {
    expect(parsePulse({ kind: "solo_nudge", stage: "shown" })).toBeNull();
  });
});

describe("parsePulse — taps on Game Over", () => {
  it("accepts both declared targets and nothing else", () => {
    for (const target of GAME_OVER_TAPS) {
      expect(parsePulse({ kind: "game_over_tap", target })).toEqual({
        kind: "game_over_tap",
        target,
      });
    }
    for (const target of ["save", "qr", "", "MIXED", "__proto__", 1, null, undefined]) {
      expect(parsePulse({ kind: "game_over_tap", target })).toBeNull();
    }
  });

  it("carries the screen the tap was drawn in, and drops one it does not know", () => {
    // `game_over_tap_screen:<target>:<screen>` is a key, so only a declared
    // screen survives; a page that could not tell sends none and the tap
    // still counts under its total.
    for (const screen of GAME_SCREENS) {
      expect(parsePulse({ kind: "game_over_tap", target: "mixed", screen })).toEqual({
        kind: "game_over_tap",
        target: "mixed",
        screen,
      });
    }
    for (const bad of ["tablet", "", "PHONE", 1, null, undefined]) {
      expect(parsePulse({ kind: "game_over_tap", target: "play_again", screen: bad })).toEqual({
        kind: "game_over_tap",
        target: "play_again",
      });
    }
  });
});

describe("parsePulse — quiz shares", () => {
  it("accepts every declared by × outcome pair", () => {
    for (const by of QUIZ_SHARE_BYS) {
      for (const outcome of QUIZ_SHARE_OUTCOMES) {
        expect(parsePulse({ kind: "quiz_shared", by, outcome })).toEqual({
          kind: "quiz_shared",
          by,
          outcome,
        });
      }
    }
  });

  it("rejects the event when either half is undeclared — both are key tails", () => {
    for (const by of ["host", "", "OWNER", "__proto__", 1, null]) {
      expect(parsePulse({ kind: "quiz_shared", by, outcome: "shared" })).toBeNull();
    }
    for (const outcome of ["sent", "", "SHARED", "downloaded", "__proto__", 1, null]) {
      expect(parsePulse({ kind: "quiz_shared", by: "owner", outcome })).toBeNull();
    }
  });

  it("strips unknown fields from the new shapes too", () => {
    expect(
      parsePulse({ kind: "quiz_shared", by: "taker", outcome: "copied", surface: "share", evil: 1 })
    ).toEqual({ kind: "quiz_shared", by: "taker", outcome: "copied" });
    expect(
      parsePulse({ kind: "game_finished", end: "played_out", roundsPlayed: 2, hostGameIndex: 9 })
    ).toEqual({ kind: "game_finished", end: "played_out", roundsPlayed: 2 });
  });
});

describe("parsePulse — quiz copies", () => {
  // The clipboard's two outcomes, mirrored here rather than imported beside
  // the list at the top of the file: that import is the one line every new
  // event's tests have to touch.
  const COPY_OUTCOMES = ["copied", "failed"] as const;

  it("accepts every declared by × outcome pair, the results page included", () => {
    expect(QUIZ_SHARE_BYS).toContain("board");
    for (const by of QUIZ_SHARE_BYS) {
      for (const outcome of COPY_OUTCOMES) {
        expect(parsePulse({ kind: "quiz_copied", by, outcome })).toEqual({
          kind: "quiz_copied",
          by,
          outcome,
        });
      }
    }
  });

  it("refuses a sheet's outcome on a copy — that is the two-meanings problem one key over", () => {
    // `shared` and `dismissed` are what a share sheet says. A clipboard
    // cannot say either, and a copy event carrying one is a share filed
    // under the wrong kind.
    for (const outcome of ["shared", "dismissed", "COPIED", "", "__proto__", 1, null, undefined]) {
      expect(parsePulse({ kind: "quiz_copied", by: "owner", outcome })).toBeNull();
    }
    for (const by of ["host", "", "OWNER", "Board", "__proto__", 1, null]) {
      expect(parsePulse({ kind: "quiz_copied", by, outcome: "copied" })).toBeNull();
    }
  });

  it("keeps the two kinds apart, and strips what neither declares", () => {
    expect(parsePulse({ kind: "quiz_copied", by: "board", outcome: "failed", url: "https://x/q/ABC234", evil: 1 })).toEqual({
      kind: "quiz_copied",
      by: "board",
      outcome: "failed",
    });
    // A share that fell back to the clipboard is still a share.
    expect(parsePulse({ kind: "quiz_shared", by: "board", outcome: "copied" })).toEqual({
      kind: "quiz_shared",
      by: "board",
      outcome: "copied",
    });
  });
});

describe("parsePulse — quiz social taps", () => {
  // Mirrored, not imported beside the list at the top, for the reason the
  // copy block gives. `tests/social-share.test.ts` pins the mirror.
  const PLATFORMS = ["line", "threads", "x", "facebook", "whatsapp"] as const;

  it("accepts every declared by × platform pair", () => {
    for (const by of QUIZ_SHARE_BYS) {
      for (const platform of PLATFORMS) {
        expect(parsePulse({ kind: "quiz_social", by, platform })).toEqual({
          kind: "quiz_social",
          by,
          platform,
        });
      }
    }
  });

  it("refuses an undeclared platform or sharer — both are key tails, and neither is clamped", () => {
    for (const platform of ["twitter", "LINE", "telegram", "", "__proto__", 1, null, undefined]) {
      expect(parsePulse({ kind: "quiz_social", by: "owner", platform })).toBeNull();
    }
    for (const by of ["host", "", "TAKER", "__proto__", 1, null, undefined]) {
      expect(parsePulse({ kind: "quiz_social", by, platform: "line" })).toBeNull();
    }
  });

  it("strips what it does not declare, and is not a share or a copy", () => {
    expect(
      parsePulse({ kind: "quiz_social", by: "taker", platform: "x", outcome: "shared", url: "https://x/q/ABC234" })
    ).toEqual({ kind: "quiz_social", by: "taker", platform: "x" });
    // A share or a copy carrying a platform is still only that.
    expect(parsePulse({ kind: "quiz_copied", by: "owner", outcome: "copied", platform: "line" })).toEqual({
      kind: "quiz_copied",
      by: "owner",
      outcome: "copied",
    });
  });
});

describe("the route records every kind the parser accepts", () => {
  // `app/api/pulse/route.ts` dispatches on `kind` with a switch that has no
  // default, and the compiler does not ask for one. A kind added to
  // `PulseEvent` and not to the switch parses, answers 204, and records
  // nothing: the beacon is sent, the counter never moves, and the row in
  // `npm run stats` reads as "nobody tapped it". Read both sources, the way
  // the .tsx tests do.
  const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

  it("has a case, and a recorder under it, for each kind in the union", () => {
    const union = read("lib/pulse.ts").match(/export type PulseEvent =([\s\S]*?)\n\n/)?.[1] ?? "";
    const kinds = [...union.matchAll(/kind: "(\w+)"/g)].map((m) => m[1]);
    expect(kinds).toContain("quiz_copied");
    expect(kinds).toContain("quiz_shared");
    expect(kinds).toContain("quiz_social");
    expect(kinds).toContain("order_round");
    expect(kinds.length).toBeGreaterThanOrEqual(5);
    const route = read("app/api/pulse/route.ts");
    for (const kind of kinds) {
      expect(route, `no case for ${kind}`).toMatch(
        new RegExp(`case "${kind}":\\s*await record\\w+\\(event\\.`)
      );
    }
  });

  it("sends a copy to the copy recorder and a share to the share recorder", () => {
    const route = read("app/api/pulse/route.ts");
    expect(route).toMatch(/case "quiz_copied":\s*await recordQuizCopy\(event\.by, event\.outcome\);/);
    expect(route).toMatch(/case "quiz_shared":\s*await recordQuizShare\(event\.by, event\.outcome\);/);
    expect(route).toMatch(/case "quiz_social":\s*await recordQuizSocial\(event\.by, event\.platform\);/);
    expect(route).toMatch(/case "challenge":\s*await recordChallenge\(event\.step\);/);
    expect(route).toMatch(/case "order_round":\s*await recordOrderRound\(event\.verdict, event\.arranged\);/);
    // The tap's screen, and the two beacons' `arranged`, each reach their
    // recorder — a field parsed and not passed is a counter that never moves.
    expect(route).toMatch(/case "game_over_tap":\s*await recordGameOverTap\(event\.target, event\.screen\);/);
    // The mode rides to all three game recorders, or the KV rows read as
    // "no mode was ever sent".
    expect(route).toMatch(
      /recordGameStart\(event\.hostGameIndex, \{\s*mixed: event\.mixed,\s*source: event\.source,\s*mode: event\.mode,\s*players: event\.players,\s*from: event\.from,\s*starter: event\.starter,\s*playlistKind: event\.playlistKind,\s*soloStep: event\.soloStep,\s*teams: event\.teams,\s*challenge: event\.challenge,\s*locale: event\.locale,\s*\}\)/
    );
    expect(route).toMatch(
      /recordGameLeft\(event\.roundsPlayed, event\.host, event\.source, event\.mode, event\.players, event\.scored, event\.arranged, event\.playlistKind\)/
    );
    expect(route).toMatch(
      /mode: event\.mode,\s*players: event\.players,\s*scored: event\.scored,\s*arranged: event\.arranged,\s*linkDrawn: event\.linkDrawn,\s*playlistKind: event\.playlistKind,\s*streak: event\.streak,\s*best: event\.best,\s*teams: event\.teams,\s*\}\);/
    );
  });

  it("has each button on the panel and the board report through its own function", () => {
    // Both reporters take `(by, outcome)` and `copied`/`failed` are valid
    // share outcomes, so a Copy handler calling `reportQuizShare` compiles.
    // That is how `owner:copied` came to mean two things.
    const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
    //
    // The taker's result screen joined on 2026-10-01, when it grew a Copy
    // button beside "Share my score". And none of the three may report a
    // social tap itself: that is `QuizSocialLinks`' one call, pinned in
    // `tests/social-share.test.ts`.
    for (const [file, by] of [
      ["components/quiz-panel.tsx", "owner"],
      ["app/q/[code]/board/page.tsx", "board"],
      // The quiz page's one pair serves two readers: `by` is "preview" for
      // the owner and "taker" for a friend, chosen in `sendable()`.
      ["app/q/[code]/quiz-client.tsx", "by"],
    ] as const) {
      const body = code(read(file));
      const share = body.match(/async function handleShare\(\) \{([\s\S]*?)\n  \}/)?.[1] ?? "";
      const copy = body.match(/async function handleCopy\(\) \{([\s\S]*?)\n  \}/)?.[1] ?? "";
      const arg = by === "by" ? "by" : `"${by}"`;
      expect(share, `${file} handleShare`).toContain(`reportQuizShare(${arg}, outcome)`);
      expect(share, `${file} handleShare`).not.toContain("reportQuizCopy");
      expect(copy, `${file} handleCopy`).toContain(`reportQuizCopy(${arg}, outcome)`);
      expect(copy, `${file} handleCopy`).not.toContain("reportQuizShare");
      // One call each in the whole file, and no third path to GA4 alone.
      expect(body.match(/reportQuizShare\(/g) ?? [], file).toHaveLength(1);
      expect(body.match(/reportQuizCopy\(/g) ?? [], file).toHaveLength(1);
      expect(body, file).not.toMatch(/reportQuizSocial\(/);
      expect(body, file).not.toMatch(/trackEvent\("quiz_(share|copy|social)_tapped"/);
    }
  });

  it("sends both copies of each report, GA4 and KV, from the one function", () => {
    const client = read("lib/loop-client.ts");
    expect(client).toMatch(
      /export function reportQuizCopy\([^)]*\): void \{\s*trackEvent\("quiz_copy_tapped", \{ by, outcome \}\);\s*sendPulse\(\{ kind: "quiz_copied", by, outcome \}\);\s*\}/
    );
    expect(client).toMatch(
      /export function reportQuizShare\([^)]*\): void \{\s*trackEvent\("quiz_share_tapped", \{ by, outcome \}\);\s*sendPulse\(\{ kind: "quiz_shared", by, outcome \}\);\s*\}/
    );
    expect(client).toMatch(
      /export function reportQuizSocial\([^)]*\): void \{\s*trackEvent\("quiz_social_tapped", \{ by, platform \}\);\s*sendPulse\(\{ kind: "quiz_social", by, platform \}\);\s*\}/
    );
  });
});

// Added by the /ship test coverage audit, 2026-11-01.
// Value: protects=the client half of the wire — `arranged` on the two game beacons and
//   `screen` on the tap reach the body the parser keeps, and are omitted rather than sent
//   as a sentinel when the page has none;
//   fails_when=a conditional spread in lib/loop-client.ts is dropped, renamed (`moved`),
//   or sends `undefined`/`null`, so the counter never moves while every parser and
//   recorder test stays green; why_new=the parser tests feed hand-written bodies and the
//   route test reads the route, so nothing starts from the function the pages call;
//   seam=none (the pulse-client mock is the existing one); no_claim=green does not prove
//   the order page computes `arranged` correctly or that the beacon survives pagehide —
//   those are the page's source tests and the browser.
describe("the game pages' reporters send what the parser keeps", () => {
  /** Through a JSON round trip, which is what the beacon is. */
  const parsed = () => parsePulse(JSON.parse(JSON.stringify(pulse.sent[0])));

  it("carries `arranged` on the end beacon only when the page said, and the parser keeps that boolean", () => {
    reportGameEnd("ended_early", 0, { host: "first", screen: "desktop", mode: "order", players: "p1", scored: "unscored", arranged: false });
    expect(pulse.sent).toHaveLength(1);
    expect(parsed()).toEqual({
      kind: "game_finished",
      end: "ended_early",
      roundsPlayed: 0,
      host: "first",
      screen: "desktop",
      mode: "order",
      players: "p1",
      scored: "unscored",
      arranged: false,
    });
    for (const arranged of [true, false]) {
      pulse.sent = [];
      reportGameEnd("ended_early", 0, { mode: "order", arranged });
      expect(parsed()).toEqual({ kind: "game_finished", end: "ended_early", roundsPlayed: 0, mode: "order", arranged });
    }
    // The guess game, and an order page with nothing to say: no key at all, not a sentinel.
    pulse.sent = [];
    reportGameEnd("played_out", 12, { mode: "party" });
    expect(Object.keys(pulse.sent[0] as object)).toEqual(["kind", "end", "roundsPlayed", "mode"]);
    pulse.sent = [];
    reportGameEnd("ended_early", 0, { mode: "order", arranged: undefined });
    expect(pulse.sent[0]).not.toHaveProperty("arranged");
  });

  it("carries `arranged` on the leave beacon as the last field, and omits it when it was not a boolean", () => {
    reportGameLeft(0, "first", "unload", "starter", "order", "p1", "unscored", false);
    expect(parsed()).toEqual({
      kind: "game_left",
      roundsPlayed: 0,
      host: "first",
      source: "starter",
      mode: "order",
      players: "p1",
      scored: "unscored",
      arranged: false,
    });
    pulse.sent = [];
    reportGameLeft(0, "repeat", "navigation", undefined, "order", undefined, undefined, true);
    expect(parsed()).toEqual({ kind: "game_left", roundsPlayed: 0, host: "repeat", mode: "order", arranged: true });
    // The guess game's call, unchanged: no `arranged` key, and `via` is GA4's alone.
    pulse.sent = [];
    reportGameLeft(2, "first", "unload", "typed", "party", "p3_4", "scored");
    expect(Object.keys(pulse.sent[0] as object)).toEqual(["kind", "roundsPlayed", "host", "source", "mode", "players", "scored"]);
    expect(pulse.sent[0]).not.toHaveProperty("via");
  });

  it("carries the tap's screen when the page knew it, and sends the bare tap when it did not", () => {
    for (const screen of GAME_SCREENS) {
      for (const target of GAME_OVER_TAPS) {
        pulse.sent = [];
        reportGameOverTap(target, screen);
        expect(pulse.sent).toEqual([{ kind: "game_over_tap", target, screen }]);
        expect(parsed()).toEqual({ kind: "game_over_tap", target, screen });
      }
    }
    // No matchMedia to ask (lib/game-over.ts readGameScreen → null): the body an
    // older page sent, byte for byte, so the total counts as it always did.
    pulse.sent = [];
    reportGameOverTap("mixed", null);
    expect(pulse.sent).toEqual([{ kind: "game_over_tap", target: "mixed" }]);
    expect(Object.keys(pulse.sent[0] as object)).toEqual(["kind", "target"]);
    expect(parsed()).toEqual({ kind: "game_over_tap", target: "mixed" });
  });
});

describe("parsePulse — everything else", () => {
  it("rejects bodies that are not objects", () => {
    for (const bad of [null, undefined, 0, "", "kind", [], true]) {
      expect(parsePulse(bad)).toBeNull();
    }
  });

  it("rejects an unknown kind rather than guessing", () => {
    expect(parsePulse({ kind: "something_new", surface: "share" })).toBeNull();
    expect(parsePulse({ surface: "share" })).toBeNull();
  });

  it("ignores extra fields instead of passing them through", () => {
    const parsed = parsePulse({
      kind: "loop_impression",
      surface: "share",
      evil: "<script>",
      hostGameIndex: 99,
    });
    expect(parsed).toEqual({ kind: "loop_impression", surface: "share" });
  });

  it("still strips unknown fields now that one optional field is legitimate", () => {
    // `mixed` became a real field on `game_started`, and the risk in adding the
    // first optional member to a shape that had none is that the parser stops
    // being a whitelist and starts being a passthrough. This pins that only the
    // named field survives — including on the event that declares it.
    const parsed = parsePulse({
      kind: "game_started",
      hostGameIndex: 2,
      mixed: "room",
      evil: "<script>",
      surface: "share",
    });
    expect(parsed).toEqual({ kind: "game_started", hostGameIndex: 2, mixed: "room" });
  });

  it("is not fooled by a prototype-polluting body", () => {
    const parsed = parsePulse(JSON.parse('{"__proto__":{"kind":"game_started"}}'));
    expect(parsed).toBeNull();
  });
});

describe("parsePulse — players and whether anyone scored", () => {
  it("carries a known band on the start, the end and the leave", () => {
    expect(parsePulse({ kind: "game_started", hostGameIndex: 1, players: "p3_4" })).toEqual({
      kind: "game_started",
      hostGameIndex: 1,
      players: "p3_4",
    });
    expect(
      parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: 2, players: "p1", scored: "unscored" })
    ).toEqual({ kind: "game_finished", end: "ended_early", roundsPlayed: 2, players: "p1", scored: "unscored" });
    expect(parsePulse({ kind: "game_left", roundsPlayed: 1, players: "p5_plus", scored: "scored" })).toEqual({
      kind: "game_left",
      roundsPlayed: 1,
      players: "p5_plus",
      scored: "scored",
    });
  });

  it("drops an unknown band rather than losing the game", () => {
    for (const junk of ["p0", "3", "", "__proto__", 4, null]) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 1, players: junk })).toEqual({
        kind: "game_started",
        hostGameIndex: 1,
      });
      expect(parsePulse({ kind: "game_left", roundsPlayed: 1, players: junk, scored: junk })).toEqual({
        kind: "game_left",
        roundsPlayed: 1,
      });
    }
  });
});

describe("parsePulse — where a first-time host came from", () => {
  it("carries a known arrival and drops anything else without losing the game", () => {
    expect(parsePulse({ kind: "game_started", hostGameIndex: 1, from: "google" })).toEqual({
      kind: "game_started",
      hostGameIndex: 1,
      from: "google",
    });
    for (const junk of ["https://google.com", "Google", "", "__proto__", 3, null]) {
      expect(parsePulse({ kind: "game_started", hostGameIndex: 1, from: junk })).toEqual({
        kind: "game_started",
        hostGameIndex: 1,
      });
    }
  });
});

describe("parsePulse — an order round, and whether it was dragged", () => {
  it("carries a real boolean and drops anything else", () => {
    expect(parsePulse({ kind: "order_round", verdict: "exact", arranged: true })).toEqual({
      kind: "order_round",
      verdict: "exact",
      arranged: true,
    });
    expect(parsePulse({ kind: "order_round", verdict: "none", arranged: false })).toEqual({
      kind: "order_round",
      verdict: "none",
      arranged: false,
    });
    for (const junk of ["true", 1, null, undefined, {}]) {
      expect(parsePulse({ kind: "order_round", verdict: "partial", arranged: junk })).toEqual({
        kind: "order_round",
        verdict: "partial",
      });
    }
  });

  it("carries the same boolean on the end and leave beacons, for the round-zero split", () => {
    // `order_bounce:<left|ended>:<moved|untouched>` reads it at round zero;
    // the same rule as above — only a real boolean survives.
    expect(parsePulse({ kind: "game_left", roundsPlayed: 0, mode: "order", arranged: false })).toEqual({
      kind: "game_left",
      roundsPlayed: 0,
      mode: "order",
      arranged: false,
    });
    expect(
      parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: 0, mode: "order", arranged: true })
    ).toEqual({ kind: "game_finished", end: "ended_early", roundsPlayed: 0, mode: "order", arranged: true });
    // The end beacon's other boolean, the link's denominator: the same rule.
    expect(parsePulse({ kind: "game_finished", end: "played_out", roundsPlayed: 5, linkDrawn: true })).toEqual({
      kind: "game_finished",
      end: "played_out",
      roundsPlayed: 5,
      linkDrawn: true,
    });
    expect(parsePulse({ kind: "game_finished", end: "played_out", roundsPlayed: 5, linkDrawn: "yes" })).toEqual({
      kind: "game_finished",
      end: "played_out",
      roundsPlayed: 5,
    });
    for (const junk of ["false", 0, null, undefined, {}]) {
      expect(parsePulse({ kind: "game_left", roundsPlayed: 0, arranged: junk })).toEqual({
        kind: "game_left",
        roundsPlayed: 0,
      });
      expect(parsePulse({ kind: "game_finished", end: "ended_early", roundsPlayed: 0, arranged: junk })).toEqual({
        kind: "game_finished",
        end: "ended_early",
        roundsPlayed: 0,
      });
    }
  });
});

describe("parsePulse — an order round played on the phones", () => {
  it("accepts every declared coverage with three counts", () => {
    for (const locked of ["all", "some", "none"]) {
      expect(parsePulse({ kind: "order_phone", locked, exact: 1, oldest: 2, none: 0 })).toEqual({
        kind: "order_phone",
        locked,
        exact: 1,
        oldest: 2,
        none: 0,
      });
    }
  });

  it("refuses an undeclared coverage, which would become a KV key", () => {
    for (const locked of ["All", "most", "", "__proto__", 1, null, undefined]) {
      expect(parsePulse({ kind: "order_phone", locked, exact: 0, oldest: 0, none: 0 })).toBeNull();
    }
  });

  it("clamps each count to a room and refuses one that is not a number", () => {
    expect(parsePulse({ kind: "order_phone", locked: "all", exact: 1e9, oldest: -4, none: 2.7 })).toEqual({
      kind: "order_phone",
      locked: "all",
      exact: 12,
      oldest: 0,
      none: 2,
    });
    for (const junk of ["3", null, undefined, NaN, Infinity, {}]) {
      expect(parsePulse({ kind: "order_phone", locked: "some", exact: junk, oldest: 0, none: 0 })).toBeNull();
    }
  });

  it("fits a full room's beacon well under the route's body cap", () => {
    const body = JSON.stringify({ kind: "order_phone", locked: "some", exact: 12, oldest: 12, none: 12 });
    expect(body.length).toBeLessThan(512);
  });

  it("reaches its recorder with the coverage and all three counts", () => {
    const route = readFileSync(join(process.cwd(), "app/api/pulse/route.ts"), "utf8");
    expect(route).toMatch(
      /case "order_phone":\s*await recordOrderPhone\(event\.locked, \{ exact: event\.exact, oldest: event\.oldest, none: event\.none \}\);/
    );
  });
});
