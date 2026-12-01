/**
 * The setup page's "hear the songs instead" fake door, under "Just me".
 *
 * ## The question
 *
 * In the five days to 2026-12-01, 4,201 of 11,806 order games (35.6%) were
 * over before a single round was revealed, 85% of those with no card moved —
 * about 840 games a day. The "Not sure? Reveal anyway" line (1.25.0) did not
 * move it (32.7% and 86% the week before), and by the rule
 * `docs/viral-loop.md` wrote down in advance, `untouched` unchanged is a
 * visitor who did not want this game, so the first screen is not the fix.
 *
 * What they wanted is a guess: 90.7% of first-time hosts arrive from Google,
 * on a page whose headline says "Play a clip, guess the song", and "Just me"
 * sends them to the one game that plays no clip. A listening game that scores
 * itself for one person is a product of its own (a clip, a set of titles to
 * pick from, and the preview path — the hottest in the app — behind every
 * solo visitor), so it is asked before it is built, the way the daily
 * challenge was (7.8% against a 3% bar) and online rooms were (0.5%).
 *
 * ## What it is
 *
 * One text link under the line that says the order game has no audio, shown
 * only while "Just me" is the chosen row on the single-playlist form. Tapped,
 * it says plainly that the game does not exist, that the tap was counted, and
 * what plays clips today. It never promises a date, and it changes nothing on
 * the form: the host is still one Start from the order game.
 *
 * ## How it is read
 *
 * `solo_listen_door:<stage>` (`lib/loop-stats.ts`): `shown` once per setup
 * page load on which the link was drawn, `tapped` once per page load. `shown`
 * is therefore "a page where Just me was on screen", restored or tapped — the
 * visitors alone, and only them.
 *
 * Bar, set 2026-12-01: `tapped ÷ shown` at or above 10% after a week. The
 * daily door read 7.8% of every page load for a game that kept the visitor in
 * the game they had; this one asks people who already picked a game whether
 * they wanted another, in a text link, so a tenth of them saying yes is a
 * real preference and 2–3% is curiosity. Under the bar, the round-zero bounce
 * is not people wanting audio and the next look is the landing itself. Retire
 * the link once it has answered: a door left up is a promise.
 *
 * The copy lives in `lib/setup-copy.ts` (`soloListenDoor`), as every setup
 * sentence does. Import-free, because the setup page bundles it.
 */

export type SoloListenDoorStage = "shown" | "tapped";

export const SOLO_LISTEN_DOOR_STAGES: readonly SoloListenDoorStage[] = ["shown", "tapped"];

export function isSoloListenDoorStage(value: unknown): value is SoloListenDoorStage {
  return typeof value === "string" && (SOLO_LISTEN_DOOR_STAGES as readonly string[]).includes(value);
}

/**
 * Whether the link is on screen: "Just me", on the single-playlist form.
 * `who` is typed loosely so this module imports nothing.
 */
export function soloListenDoorDrawn(form: { who: string; singleMode: boolean }): boolean {
  return form.who === "solo" && form.singleMode;
}
