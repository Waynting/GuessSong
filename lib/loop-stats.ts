/**
 * Server-side counters for the loop, in KV.
 *
 * ## Why these are not simply GA4 events
 *
 * They are also GA4 events. This is the second copy, and it exists because the
 * numbers have to arrive somewhere without anyone going to fetch them. Four
 * separate attempts to read the GA4 dashboard have not happened, so any plan
 * whose payoff is "and then open Analytics" has a measured completion rate of
 * zero and must be designed around rather than repeated. GA4 keeps the
 * cohorting and the exploration; this is the half that gets read.
 *
 * **The reader is `npm run stats` (`scripts/loop-stats.mjs`), not a pushed
 * digest.** An emailed weekly digest was designed and then dropped in favour of
 * a command, so anything here describing "the digest" was describing a file
 * that does not exist — `lib/digest.ts` was never written. The distinction
 * matters when adding a metric: the script discovers keys with `KEYS` rather
 * than being handed a list, so a new counter needs no registration to be
 * *counted*, only to be *named* well enough to read.
 *
 * The two will disagree, and that is expected: an ad blocker kills the GA4
 * event and not the redirect, while a spent rate-limit window drops the KV
 * increment and not the GA4 event. **KV is authoritative.**
 *
 * ## Every function here is fail-soft
 *
 * Same contract as `lib/playlist-cache.ts` and `lib/preview-cache.ts`: losing
 * the safety net has to mean "back to how it was", never "the feature broke".
 * A counter that can fail a redirect is a counter that costs you the user it
 * was trying to measure.
 */

import { dayBucket, getKvStore } from "@/lib/kv";
import { SITE_LOCALES, type AppErrorCode, type SiteLocale } from "@/lib/error-messages";
import type { LoopSurface } from "@/lib/loop-links";
import { QUIZ_VERDICTS, isQuizVerdict, type QuizVerdict } from "@/lib/quiz";
import type { ShareLinkOutcome } from "@/lib/quiz-share";
import { SOCIAL_PLATFORMS, isSocialPlatform, type SocialPlatform } from "@/lib/social-share";
import { QUIZ_SOURCES, isQuizSource, type QuizSource } from "@/lib/quiz-source";
import type { PreviewStatus } from "@/types/preview";
import {
  LYRIC_STATUSES,
  QUIZ_KINDS,
  QUIZ_MAX_QUESTIONS,
  QUIZ_MIN_QUESTIONS,
  isQuizKind,
  type LyricStatus,
  type QuizKind,
} from "@/types/quiz";
import { isPlaylistHelpTopic, PLAYLIST_HELP_TOPIC_NAMES, type PlaylistHelpTopic } from "@/lib/playlist-help";
import { UNPLAYABLE_KINDS, type UnplayableKind } from "@/lib/spotify-link";
import { STARTER_KEYS, isStarterKey, type StarterKey } from "@/lib/starter-playlists";
import { COUNTED_SETUP_LOCALES, isCountedSetupLocale, type CountedSetupLocale } from "@/lib/setup-copy";
import { RECOVERY_STAGES, type RecoveryStage } from "@/lib/refusal-recovery";
import { SETUP_SOURCES, isSetupSource, type SetupSource } from "@/lib/setup-source";
import { GAME_MODES, isGameMode, isPlaylistKind, type GameMode, type PlaylistKind } from "@/lib/game-session";
import { ORDER_VERDICTS, isOrderVerdict, type OrderVerdict } from "@/lib/order-game";
import { isPlayStyle, type PlayStyle } from "@/lib/order-game";
import { ARRIVALS, isArrival, type Arrival } from "@/lib/arrival";
import { isSoloStep, soloStepFitsBand, type SoloStep } from "@/lib/solo-party";
import {
  isDailyScore,
  isDailyShareOutcome,
  isDailyStage,
  type DailyScore,
  type DailyShareOutcome,
  type DailyStage,
} from "@/lib/daily";
import { isBestOutcome, isStreakBand, type BestOutcome, type StreakBand } from "@/lib/streak";
import { isChallengeStep, type ChallengeStep } from "@/lib/challenge";
import {
  ORDER_PHONE_COVERAGES,
  ORDER_PHONE_VERDICTS,
  isOrderPhoneCoverage,
  type OrderPhoneCoverage,
  type OrderPhoneVerdict,
} from "@/lib/order-game";
import {
  GAME_SCORED,
  PLAYER_BANDS,
  isGameScored,
  isPlayerBand,
  type GameScored,
  type PlayerBand,
} from "@/lib/game-players";

/**
 * 30 days, not the 7 that `lib/playlist-cache.ts` uses for its own stats.
 *
 * A report reads a week at a time, so a 7-day TTL would expire the oldest day
 * or two of every single one right before it was read — and, worse, an expired
 * key is indistinguishable from one that was never written, so the loss would
 * render as "no data yet" rather than as a gap. 30 days also leaves room to go
 * a few weeks without looking and still be able to look back.
 */
export const LOOP_STATS_TTL_SECONDS = 30 * 24 * 60 * 60;

/**
 * Above this, `host_game_index` stops getting its own key.
 *
 * The index comes from a client counter, so without a ceiling the key space is
 * unbounded and one loop in a console fills KV with `host_index:99999` keys.
 * Ten is far past the point where the question ("does anyone host twice?") has
 * been answered.
 */
export const HOST_INDEX_CEILING = 10;

/**
 * How a game reached its Game Over screen, if it did.
 *
 *   played_out   the last track was played or skipped
 *   ended_early  the host pressed End Game with tracks left
 *
 * Neither is the number that matters on its own; the number is the gap. In
 * the week to 2026-09-22 `games` read 6,252 and `impression:game_over` — the
 * QR on that screen, once per tab — read 1,033, and nothing in KV could say
 * where the other five thousand went. The Game Over screen is where every
 * host-side loop surface lives (the QR, the result card, the install
 * banner), so a game that never reaches it is a game the loop never saw.
 * `games − (played_out + ended_early)` is the tab that closed mid-party, and
 * GA4's `game_finished.ended_early` — the only record before this — is on
 * the side nobody opens.
 *
 * Both are beacons from the page (`reportGameEnd` in `lib/loop-client.ts`),
 * fired once per game by the same guard as GA4's event, so they are floors:
 * a closed tab sends nothing, which is the point, and a beacon the browser
 * dropped reads as a closed tab. Read the gap as a direction.
 */
export type GameEnd = "played_out" | "ended_early";

export const GAME_ENDS: readonly GameEnd[] = ["played_out", "ended_early"];

/**
 * Above this, an early end's round stops getting its own key.
 *
 * Same shape and reason as `HOST_INDEX_CEILING`: the round comes from a
 * client counter. Twenty because that is the setup page's default song
 * count — an early end past it is a host who chose a long game and then
 * did not want one, and every such game answers the same way. Below it, the
 * exact round is the question: round one or two is a game that could not
 * play (no clip, wrong playlist, a phone that would not stay on); round
 * fifteen is a room that had enough.
 */
export const GAME_ROUND_CEILING = 20;

/**
 * Round zero: the game ended, or the page went away, before any clip had
 * started. Not a round — the bucket for a game that never played a note.
 *
 * `countRoundsPlayed` has always answered 0 for End Game pressed in the first
 * round's waiting phase, and until 2026-09-30 both `parsePulse` and
 * `recordGameEnd` clamped that up to 1. So "ended early at round 1" read 213
 * of 676 in the week to 2026-09-29 and could not say how many of those hosts
 * had heard a clip at all, which is the difference between "one song in, the
 * room was not interested" and "the game could not play". The floor is a
 * constant rather than a literal so the parser, the recorder and the key map
 * cannot disagree about where the histogram starts.
 */
export const GAME_ROUND_FLOOR = 0;

/**
 * Whether the host of a game that ended (or was left) had hosted before.
 *
 *   first    this device's first hosted game
 *   repeat   its second or later
 *   unknown  the page could not read the count — storage refused, or the
 *            start's write never landed
 *
 * The start counters (`host_index:<n>`) and the end counters were unjoined:
 * both were day totals, so "is the pile at rounds 0–2 people trying the site
 * once, or hosts who came back and whose game broke" had no answer, and the
 * two call for opposite work. The game page reads the stored count on mount —
 * the start on `/` has already bumped it, so the count *is* this game's index
 * — and sends the bucket with the end. Three values, not the index: the
 * question is binary, and an index here would multiply every key below by ten.
 *
 * Inherits the host count's floor (`lib/host-session.ts`): iOS evicts the
 * count after seven idle days, so `first` contains returning hosts the device
 * forgot. `repeat` is never wrong; `first` is a ceiling.
 */
export type GameHostKind = "first" | "repeat" | "unknown";

export const GAME_HOST_KINDS: readonly GameHostKind[] = ["first", "repeat", "unknown"];

/**
 * Where an unfinished game stopped, in the three bands that call for
 * different work: `r0` never played a clip, `r1_2` is the pile the reading
 * rule calls "a game that could not play", `r3_plus` is a room that played
 * and stopped. Banded only where it is crossed with the host kind — the
 * plain histograms keep the exact round — because kind × exact round is
 * sixty-three keys a day for a question three bands answer.
 */
export type EarlyEndBand = "r0" | "r1_2" | "r3_plus";

export const EARLY_END_BANDS: readonly EarlyEndBand[] = ["r0", "r1_2", "r3_plus"];

export function earlyEndBand(round: number): EarlyEndBand {
  if (round <= GAME_ROUND_FLOOR) return "r0";
  return round <= 2 ? "r1_2" : "r3_plus";
}

/**
 * Which layout the Game Over screen was drawn in. The phone layout is the
 * `max-width: 768px` one (`lib/game-over.ts`), and it decides whether the QR
 * is drawn at all (a desktop with a room of two or more gets the Mixed link
 * under it as well). It is the only record of how many hosts reach the end
 * on a phone; the Mixed link's own denominator is `game_end_link:<screen>`,
 * see `GameOverTap`.
 */
export type GameScreen = "phone" | "desktop";

export const GAME_SCREENS: readonly GameScreen[] = ["phone", "desktop"];

/**
 * How the first clip a host asked for came out, and whether its URL was
 * already in hand when they pressed Play.
 *
 *   prefetched  the batch prefetch had settled this track before the press
 *   lazy        it had not, so the press itself had to go and ask
 *
 *   played       the `<audio>` element reported sound
 *   rejected     `play()` was refused and the host was asked to tap again.
 *                The autoplay policy, all but always; an abort that nothing
 *                of ours caused lands here too, and is path-blind
 *   no_audio     nothing anywhere has a clip for the track (`absent`)
 *   unavailable  we could not answer: throttled, out of budget, offline
 *   error        the element failed to load the clip and the repair did too
 *   abandoned    the host skipped, revealed, ended or left before any of
 *                the above happened
 *
 * One per game page, for the first Play press only, because the hypothesis
 * it tests is about the first press: on the lazy path `play()` runs after an
 * `await`, outside the tap that asked for it, which is the classic way to be
 * refused on iOS — and round one is when the prefetch is least likely to
 * have landed. `lazy:rejected` well above `prefetched:rejected` confirms it;
 * the two level kills it. Later rounds are GA4's (`clip_blocked`).
 */
export type FirstClipPath = "prefetched" | "lazy";

export const FIRST_CLIP_PATHS: readonly FirstClipPath[] = ["prefetched", "lazy"];

export type FirstClipOutcome =
  | "played"
  | "rejected"
  | "no_audio"
  | "unavailable"
  | "error"
  | "abandoned";

export const FIRST_CLIP_OUTCOMES: readonly FirstClipOutcome[] = [
  "played",
  "rejected",
  "no_audio",
  "unavailable",
  "error",
  "abandoned",
];

/**
 * What a host tapped on the Game Over screen: `play_again` is the primary
 * button, `mixed` is the link to Mixed Playlist Mode that replaced the QR on
 * phones (994 shown, 3 followed — nobody scans a code off the phone in their
 * own hand) and, from 2026-11-01, sits under the QR on a desktop too when
 * two or more were playing. Both are client-side navigations, so unlike a
 * loop link these can be beacons: the document survives the tap. A page that
 * can say its layout writes `game_over_tap_screen:<target>:<screen>` instead
 * of the bare key — one command per tap either way; the bare key is an older
 * page's, and `npm run stats` sums the three. Each screen's rate divides by
 * `game_end_link:<screen>`, written by `recordGameEnd` only when the page
 * says it drew the link (`linkDrawn`, from `gameOverOnward`), so both halves
 * of the fraction come from the same pages: neither an older tab nor an end
 * that showed no link can dilute it.
 */
export type GameOverTap = "play_again" | "mixed";

export const GAME_OVER_TAPS: readonly GameOverTap[] = ["play_again", "mixed"];

/**
 * An order game over before its first reveal: the host saw four cards and
 * left, or pressed End Game, with no round played. Written from the leave
 * and end beacons (`recordGameLeft`, `recordGameEnd`) when the mode is
 * `order`, the round is zero and the page said whether a card had been
 * moved: `order_bounce:<left|ended>:<moved|untouched>`.
 *
 * It exists because "Who's playing? → Just me" (2026-10-26) sent most solo
 * hosts to the order game and round-zero leaves went from ~70 to ~360 a day.
 * `untouched` is a first screen that did not explain itself, or a tile that
 * promised music; `moved` is a host who started arranging and stopped. The
 * two call for different work, which is why the leave is split rather than
 * counted. An older page sends no `arranged` and writes nothing here, so the
 * rows sum to at most the round-0 rows of the two histograms.
 */
export type OrderBounceEnd = "left" | "ended";

export const ORDER_BOUNCE_ENDS: readonly OrderBounceEnd[] = ["left", "ended"];

/** Whether a card had been moved on the host's screen — the drag's two states, as key tails. */
export type OrderArranged = "moved" | "untouched";

export const ORDER_ARRANGED: readonly OrderArranged[] = ["moved", "untouched"];

/**
 * Who tapped a quiz's share button, and what came of it.
 *
 * `owner` is the panel on `/quiz` after a quiz is made — the step between
 * `quiz:created` and `quiz:opened`. `taker` is the result screen on
 * `/q/[code]`, a friend passing the link on. The outcome is `lib/quiz-share.ts`'s
 * verbatim: `shared` left the device through the share sheet, `copied` is the
 * clipboard fallback whose reach is unknowable, `dismissed` is the sheet
 * opened and backed out of, `failed` is neither path working.
 *
 * Exists because `opened ÷ created` read 0.6 in the week to 2026-09-22 —
 * 107 quizzes made, 59 opens, so most were never sent — and the only record
 * of *why* was GA4's `quiz_share_tapped`, on the side nobody opens. These
 * split "the owner never tapped share" from "the owner tapped it and the
 * sheet was dismissed" from "the sheet said shared and no friend opened it",
 * which are three different fixes. Every tap counts, so `owner` tallied
 * against `created` is a ceiling: one owner sending twice is two.
 *
 * `board` is the third place a share button lives: the owner's results page,
 * `/q/[code]/board`. Its two buttons reported to GA4 alone until 2026-09-30,
 * filed there as `owner`, so a second share arm was on the side nobody opens
 * and indistinguishable from the first on the side somebody might. It is the
 * same person as `owner` at a later moment — back for results, sending the
 * link on to whoever has not played — and is kept apart because that moment
 * is the one `docs/viral-loop.md` §7 calls "a second share arm going unused".
 *
 * **`quiz_share:<by>:copied` changed meaning on 2026-09-30, and a series that
 * straddles that date is two series.** Before it, the panel's explicit "Copy
 * link" button went through the same `settle()` as the share button, so
 * `owner:copied` was the desktop fallback *plus* every deliberate Copy tap —
 * 17 of the 19 owner taps in the week to 2026-09-29, with no way to say how
 * many of the 17 were which. From that date `copied` here means one thing:
 * the share button was tapped on a browser with no share sheet, and the
 * clipboard is what it fell back to. The Copy button has its own key,
 * `quiz_copy:<by>:<outcome>`, below. Expect `owner:copied` to step down on
 * the day this deployed; the taps did not stop, they moved.
 */
export type QuizShareBy = "owner" | "taker" | "board" | "preview";

/**
 * `preview` is the owner sending from their own run of the quiz on
 * `/q/<CODE>` (since 2026-10-26) — its own `by`, not `owner`, so the panel's
 * row keeps meaning the panel and the preview's buttons can be read against
 * the previews opened.
 */
export const QUIZ_SHARE_BYS: readonly QuizShareBy[] = ["owner", "taker", "board", "preview"];

export type QuizShareOutcome = ShareLinkOutcome;

export const QUIZ_SHARE_OUTCOMES: readonly QuizShareOutcome[] = [
  "shared",
  "copied",
  "dismissed",
  "failed",
];

/**
 * What came of a tap on an explicit "Copy link" button — the panel's and the
 * board's. Keyed `quiz_copy:<by>:<outcome>`, by the same `QuizShareBy` the
 * share button uses, so the two read side by side.
 *
 * Two outcomes because a clipboard has two: it took the text, or it refused
 * (a locked-down webview, a page that lost focus). There is no `shared` and
 * no `dismissed` — no sheet is involved — which is the whole reason this is
 * not four more tails under `quiz_share:`: a `quiz_share:owner:copied` that
 * could mean either button is the reading this key exists to end.
 *
 * What a copy is evidence of: intent to send, by someone about to paste the
 * link somewhere this site cannot see. Whether they did is `opened`. Like a
 * share tap it is a count of taps and a ceiling on people.
 */
export type QuizCopyOutcome = Extract<ShareLinkOutcome, "copied" | "failed">;

export const QUIZ_COPY_OUTCOMES: readonly QuizCopyOutcome[] = ["copied", "failed"];

/**
 * A tap on one of the post-to-a-platform links (`lib/social-share.ts`),
 * keyed `quiz_social:<by>:<platform>`. They are drawn only on a browser with
 * no share sheet — the laptop, where 18 of 21 owner share taps fell back to
 * the clipboard — so read a row against the share row's `copied`, not its
 * total: that is the population that ever saw the links.
 *
 * A tap is the composer opening in a new tab, not a post. There is no
 * outcome, because nothing comes back from another site's tab; whether it
 * was posted is `opened`. A count of taps and a ceiling on people, like the
 * two keys above.
 */
export type QuizSocialPlatform = SocialPlatform;

export const QUIZ_SOCIAL_PLATFORMS: readonly QuizSocialPlatform[] = SOCIAL_PLATFORMS;

/**
 * Why a playlist link was refused, for the links that will never work.
 *
 * `lib/playlist-cache.ts` counts a replayed 404 as a hit and reports it
 * beside the rate — 952 of them in the week to 2026-09-22, one load in
 * eight against a link already known to be dead — but a 404 is a 404, and
 * an editorial playlist is refused before the cache is even read, so it was
 * in no count at all. This is the *reason*, from the closed set of codes
 * `isDeterministicPlaylistFailure` names, minus the two the route raises
 * for an empty field before `loadPlaylist` is called:
 *
 *   playlist_not_found     private, deleted, or never a playlist
 *   playlist_editorial     one of Spotify's own — refused, not broken
 *   playlist_empty         loaded, and had nothing playable
 *   invalid_playlist_url   parsed as nothing — a track link, usually
 *   album_not_found        an album link Spotify has no album for (since
 *                          2026-10-25, when albums began to load; an album
 *                          cannot be private, so this is a dead link)
 *   artist_not_found       an artist link Spotify has no artist for (since
 *                          2026-11-10, when artist pages began to load as
 *                          the artist's top ten). An artist with nothing
 *                          listed in the host's market is `playlist_empty`
 *                          here and `playlist_artist:empty` beside it.
 *
 * Which of these dominates is a product question the hit rate could not
 * ask: a wall of editorial refusals is a room that wants "Today's Top Hits"
 * and is told no, a wall of invalid URLs is a room pasting tracks. Guarded
 * like every other key tail here, because `SpotifyApiError.code` is typed
 * but the rule does not care.
 */
export type PlaylistRefusalCode = Extract<
  AppErrorCode,
  | "playlist_not_found"
  | "playlist_editorial"
  | "playlist_empty"
  | "invalid_playlist_url"
  | "album_not_found"
  | "artist_not_found"
>;

export const PLAYLIST_REFUSAL_CODES: readonly PlaylistRefusalCode[] = [
  "playlist_not_found",
  "playlist_editorial",
  "playlist_empty",
  "invalid_playlist_url",
  "album_not_found",
  "artist_not_found",
];

const PLAYLIST_REFUSAL_SET: ReadonlySet<string> = new Set(PLAYLIST_REFUSAL_CODES);

/** Narrows an error code to the ones `recordPlaylistRefused` will key. */
export function isPlaylistRefusalCode(value: unknown): value is PlaylistRefusalCode {
  return typeof value === "string" && PLAYLIST_REFUSAL_SET.has(value);
}

/**
 * What a "not a playlist URL" refusal actually was.
 *
 * `playlist_refused:invalid_playlist_url` read 748 in the week to 2026-09-29
 * — the second largest reason a link was turned away — and could not be read:
 * an album link, a track link, an artist page, a mobile short link and a
 * sentence typed into the field were one number. "Should the site play
 * albums" depended on how much of it was albums, so the split was measured
 * before anything was built — and it answered: ~245 a week to 2026-10-24,
 * the only refusal the app could choose to lift, so from 2026-10-25 an album
 * loads and `album` is no longer a kind here. Its place is taken by
 * `playlist_album:loaded` (`recordPlaylistAlbum`), the same links counted
 * the other way up; `npm run stats` prints the two on one line.
 *
 *   track      one song
 *   shortlink  a `spotify.link` that was followed and led nowhere usable: a
 *              dead slug, or a podcast, a profile, the home page
 *
 * `artist` was a kind here until 2026-11-10, when artist pages began to load
 * as the artist's top ten (~33 a day had been turned away); its place is
 * `playlist_artist:loaded`, and `npm run stats` reads the old key by name
 * for a window that reaches back past that day, as it does `album`.
 *
 * and, since 2026-11-10, for every paste the classifier calls `unknown`, one
 * of `UNPLAYABLE_KINDS` from `lib/spotify-link.ts` (`unplayableKind`): a
 * cut-off playlist or album link, Liked Songs, a profile, a podcast, another
 * Spotify page, YouTube, Apple Music, another site, or `other` — now text
 * with no link in it. `other` had read ~104 a day as "anything else", three
 * times the artist row, and could not say which of those it was; the split
 * is what decides the next sentence or lift (TODOS.md E3). Before that date
 * `other` holds every non-Spotify paste, so a window across it reads the
 * kind's meaning from the date.
 *
 * A short link that leads to a track is `track`, not `shortlink` — the
 * question is what people are trying to play, and how the link was spelled
 * is not part of it. A short link that could not be followed *this time* is
 * in neither: that is `playlist_shortlink:unavailable` below, it is
 * retryable, and it is not a refusal.
 *
 * **Written in the same call as `playlist_refused:invalid_playlist_url`, one
 * for one**, so the parts sum to it exactly and that weekly series keeps its
 * meaning against the 748. This is a second reading of one refusal code,
 * not a code of its own.
 */
export type PlaylistInvalidKind = "track" | "shortlink" | UnplayableKind;

export const PLAYLIST_INVALID_KINDS: readonly PlaylistInvalidKind[] = [
  "track",
  "shortlink",
  ...UNPLAYABLE_KINDS,
];

/**
 * An album link that loaded, hit or miss, for every caller — the party form,
 * a Mixed room's submit, the quiz. `loaded` is the only outcome: a dead one
 * is `playlist_refused:album_not_found`, beside the other refusals, so the
 * refusal line stays the one place a dead link is counted. The outcome is a
 * closed set for the reason every key tail here is, even at one member.
 */
export type PlaylistAlbumOutcome = "loaded";

export const PLAYLIST_ALBUM_OUTCOMES: readonly PlaylistAlbumOutcome[] = ["loaded"];

/**
 * An artist link's outcomes, the album's shape one lift on (2026-11-10):
 * `loaded` is a top ten that played, `empty` an artist Spotify lists nothing
 * for in the host's market — also counted as `playlist_refused:playlist_empty`,
 * so the refusal line stays the one place an empty load is counted, and here
 * so the artist line sums like the album's. A dead id is
 * `playlist_refused:artist_not_found`.
 */
export type PlaylistArtistOutcome = "loaded" | "empty";

export const PLAYLIST_ARTIST_OUTCOMES: readonly PlaylistArtistOutcome[] = ["loaded", "empty"];

/**
 * The link kinds whose games are crossed with their outcome
 * (`game_kind:<kind>`, `game_end_kind:<kind>:<end>`, `game_left_kind:<kind>:<band>`).
 * A playlist's games are the existing `game_end` / `game_left` tables — the
 * baseline — so the crosses are written only for the ~3% of games they are
 * for: three more commands on an album or artist game, ~300 a day, not the
 * ~9k a per-game cross would cost against the Upstash cap.
 *
 * **Retired 2026-11-26: nothing writes these keys any more.** The bar on the
 * artist lift was read (58.9% played out at ~260 starts a day, against a bar
 * of 25 a day and `party`'s 29.9%) and the lift stays. The key names and this
 * list remain so `npm run stats` can print the days already written until
 * they expire; `playlistKind` still rides the pulse and is ignored by the
 * three recorders, so a page from before the retirement is not refused.
 */
export const CROSSED_PLAYLIST_KINDS: readonly Exclude<PlaylistKind, "playlist">[] = ["album", "artist"];

export type CrossedPlaylistKind = (typeof CROSSED_PLAYLIST_KINDS)[number];


/**
 * How following a short link came out, for every one the server was handed —
 * through a form (`loadPlaylist`) or through Android's share sheet (`/share`).
 *
 *   resolved     it led to a playlist, an album, a track or an artist
 *   unusable     it answered, and led to none of those
 *   unavailable  it could not be followed: a timeout, a dropped connection,
 *                a reply that was not a redirect
 *
 * This is the only health check the resolver has. `spotify.link` is somebody
 * else's redirector answering a request from a shared datacentre address, and
 * how it treats one cannot be known from a laptop — the same reason a
 * throttled preview never reproduced locally. If `unavailable` is most of the
 * line, short links do not work from production and the feature is a slower
 * way of being refused.
 *
 * Counted on a cached answer too, so it is attempts, like the refusals.
 */
export type ShortlinkOutcome = "resolved" | "unusable" | "unavailable";

export const SHORTLINK_OUTCOMES: readonly ShortlinkOutcome[] = [
  "resolved",
  "unusable",
  "unavailable",
];

/**
 * How a recheck of a private refusal came out, one per request that reached
 * the server (`LoadOptions.recheck` in `lib/playlist-cache.ts`). The button's
 * are `playlist_recheck:<outcome>`; the setup page's own, sent once half a
 * minute after the refusal (`LoadOptions.automatic`), are
 * `playlist_autocheck:<outcome>`, so one cannot be read as the other.
 *
 *   found     the playlist loaded: it is public now. For the button that is
 *             the Start going through; for the automatic check it is a
 *             "press Start" line and no game — whether they then played is
 *             `refusal_recovery:recovered`
 *   missing   Spotify asked, still a 404
 *   replayed  Spotify not asked: our 404 was seconds old, or (automatic only)
 *             Spotify was under pressure — until 2026-10-17 this was in missing
 *   other     nothing about the playlist: throttled, the field now holds
 *             something that is not a playlist link, or it loaded empty (the
 *             automatic check's empty load is here only, never in
 *             `playlist_refused:playlist_empty`)
 *
 * `found` against the private refusals is the share of hosts a recheck gets
 * past the refusal; a pile at `missing` is a playlist that really is private,
 * or Spotify being slower to agree than the recheck.
 */
export type PlaylistRecheckOutcome = "found" | "missing" | "replayed" | "other";

export const PLAYLIST_RECHECK_OUTCOMES: readonly PlaylistRecheckOutcome[] = [
  "found",
  "missing",
  "replayed",
  "other",
];

/**
 * Which of Mixed Playlist Mode's two collection routes built a game's pool.
 *
 * Lives here rather than in `lib/pulse.ts` for the same reason
 * `HOST_INDEX_CEILING` does: this module owns the `loop:stats:` key space, and
 * these two strings become the tail of a key. A guard over this list is what
 * stands between an unauthenticated request body and `mixed_pool:${anything}`.
 *
 * The sub-mode rides on `game_started` rather than arriving as an event of its
 * own, because it is a property of the game that started rather than a second
 * thing that happened. All three hosted-start paths already send that event
 * (`recordHostedStart` in `app/setup-page.tsx`), so a separate event would have
 * described one occurrence twice and doubled a mixed game's KV cost for no
 * extra fact.
 *
 * Both values are needed because neither is visible anywhere else. The
 * `join_submitted` surface is rendered only by `/j/[code]`, and `roomJoinUrl`
 * sends players to `/buzz/[code]` whenever the buzzer is on — so a QR room with
 * a buzzer, which is the ordinary configuration, and the whole `"phone"` route
 * are both invisible to every counter that existed before this one.
 */
export type MixedSubMode = "room" | "phone";

export const MIXED_SUB_MODES: readonly MixedSubMode[] = ["room", "phone"];

/** How the playlist got into the field. Declared in `lib/setup-source.ts`; see there. */
export { SETUP_SOURCES, isSetupSource, type SetupSource };

/**
 * Which game a hosted start was — `party`, `buzzer` or `order` — keyed
 * `game_mode:<mode>` on the start, `game_end_mode:<mode>:<end>` on the end
 * and `game_left_mode:<mode>:<band>` on a leave. Declared in
 * `lib/game-session.ts` (`GameMode`, `GAME_MODES`), because that module is
 * what reads the mode back off a stored payload; re-exported here so the
 * reader's test can hold the key map to it.
 *
 * Until 1.21.0 the mode lived in GA4 alone (`game_mode` on `game_started`),
 * so `npm run stats` could not say how many games were buzzer games, and the
 * first-clip line's denominator was every game. An order game has no Play
 * button, so from 1.21.0 that denominator is `games − game_mode:order`, and
 * a window straddling the deploy reads the line against the old denominator
 * for its first days. Pages from before it send no mode and are counted in
 * `games` exactly as before; the three mode rows sum to at most `games`.
 */
export { GAME_MODES, isGameMode, type GameMode };

/**
 * How a "put them in order" round came out, as the host scored it. Declared
 * in `lib/order-game.ts` (`OrderVerdict`, `ORDER_VERDICTS`) beside the rule
 * that produces it; keyed `order_round:<verdict>`. The distribution is the
 * difficulty gauge for `ORDER_ROUND_SIZE`: a pile at `exact` is a round too
 * easy at four cards, a pile at `none` is one too hard. Sent once per
 * revealed round, so the three sum to rounds played in that mode.
 */
export { ORDER_VERDICTS, isOrderVerdict, type OrderVerdict };

/**
 * The scoreboard's size and whether anyone scored — `game_players:<band>` on
 * the start, `game_end_players:<band>:<end>` / `game_end_scored:<s>:<end>` on
 * the end and `game_left_players:<band>:<band>` / `game_left_scored:<s>:<band>`
 * on a leave. Declared in `lib/game-players.ts`, which says what question
 * they are for; re-exported so the key map holds to the same lists. A page
 * from before they shipped sends neither, and its game counts exactly as it
 * always did, so these rows sum to at most the totals above them.
 */
export { GAME_SCORED, PLAYER_BANDS, isGameScored, isPlayerBand, type GameScored, type PlayerBand };

/**
 * The playlist quiz's funnel, one counter per stage.
 *
 *   created    a host turned a playlist into a link       POST /api/quiz
 *   opened     a friend's phone fetched the quiz          GET /api/quiz/[code]
 *   started    that phone answered its first question     POST /api/quiz/[code]/check, q=0
 *   completed  that phone sent answers                    POST /api/quiz/[code]/answer
 *   board      the owner came back for the results        GET /api/quiz/[code]/board
 *
 * Written by the five routes rather than beaconed from the page, because each
 * is a request that has already reached the server — there is nothing to lose
 * to a page tearing down. `opened` is counted by the API the page's own script
 * calls and *not* by `generateMetadata`, which every chat app's link unfurler
 * also fetches; counting there would invent opens nobody made.
 *
 * `started` is the check on question zero, which the page sends the moment
 * the first half is tapped and never again for that attempt (an answered
 * question is locked). It splits `opened → completed` in two: a friend who
 * read the intro and left, and one who played and stopped. Before it the
 * two were one number, and `of opens` could not say which page to fix. A
 * floor, like everything but `opened`: a check that never reached the
 * server — offline, or refused by the limiter — is a start nobody counted.
 *
 * `board` is the owner's half of the loop: a quiz whose board is never opened
 * is a link that was sent and forgotten, and `board ÷ created` is the only
 * number that says whether the results page — the one with the owner's share
 * button on it — is worth the token gate it sits behind. The route only counts
 * a successful, token-bearing read, so a friend who guesses the URL and lands
 * on `quiz_not_host` is not in it. Like `opened`, it is bumped per fetch and
 * the page fetches on every mount, so it is a ceiling.
 *
 * `opened` lost two things on 2026-09-30, and a series across that date steps
 * down without anything having changed on a phone. The result screen's
 * Refresh re-reads the view with `?refetch=1` (`QUIZ_REFETCH_PARAM` in
 * types/quiz.ts) and is no longer an open — it never was one. And a request
 * carrying the quiz's own host token is the owner, counted under
 * `QuizOwnerStage` below instead. What is left is one per page load by
 * someone who is not provably the owner: still a ceiling on friends, since a
 * reload is a second load, but no longer inflated by a button.
 *
 * `quiz_result`'s impression and click ride the ordinary surface counters, so
 * `completed` ≈ `impression:quiz_result` is a plumbing check: a gap means the
 * result screen stopped rendering the call to action.
 */
export type QuizStage = "created" | "opened" | "started" | "completed" | "board";

export const QUIZ_STAGES: readonly QuizStage[] = ["created", "opened", "started", "completed", "board"];

/**
 * The owner taking their own quiz, counted apart from the friends it was
 * made for.
 *
 *   owner_opened     the owner's device fetched the quiz   GET /api/quiz/[code]
 *   owner_completed  the owner's sheet was graded          POST /api/quiz/[code]/answer
 *
 * Keyed `quiz:owner_opened` and `quiz:owner_completed` — under the funnel's
 * prefix because they are the funnel's own stages seen from the other chair —
 * but declared as their own union rather than as two more `QuizStage`s, for
 * a reason that is about the numbers and not the types: each of these is
 * written *instead of* its namesake, never as well as. A verified owner's
 * open bumps `owner_opened` and not `opened`; their first check bumps nothing
 * where a friend's bumps `started`; their sheet bumps `owner_completed` and
 * not `completed`, not the verdict, not the length table — and writes no row.
 * So the friend-side funnel is friends, and nothing downstream of it has to
 * subtract.
 *
 * "Verified" is the host token, checked by the store the way the board's is
 * (`isQuizOwner` in lib/quiz-store.ts). A missing or wrong token is an
 * ordinary taker. That makes both of these **floors on owners, and `opened`
 * still a ceiling on friends**: the token lives in the creating browser's
 * localStorage, so an owner who opens their own link on another device, in a
 * chat app's in-app browser, or after iOS has evicted the storage is counted
 * as a friend, exactly as before.
 *
 * What each counts, exactly: `owner_opened` is page loads, like `opened` —
 * an owner who reloads is two, and the page's own re-reads are none.
 * `owner_completed` is sheets graded, and unlike `completed` it has no
 * replay to inflate it: the page keeps no finished row for a preview, so
 * there is no "see my result again" to re-POST. One owner who plays twice is
 * two, which is the thing being asked about.
 *
 * They exist to test one hypothesis — that owners want to play the quiz
 * themselves, which would make some of the quizzes "made and never sent" a
 * quiz made to be played — so the reading is `owner_opened ÷ created`, and
 * `owner_completed ÷ owner_opened` beside the friends' `completed ÷ opened`.
 * Before 2026-09-30 every one of these was inside `opened`, `started`,
 * `completed`, the verdicts and the length table, and on the public board.
 *
 * `owner_dashboard` is a fetch of `/q/mine` that found at least one live
 * quiz — a ceiling, like `board`, since Refresh and a returning tab each
 * fetch again. Read it beside `board`: an owner who watches from the
 * dashboard may never open a board at all.
 */
export type QuizOwnerStage = "owner_opened" | "owner_completed" | "owner_dashboard";

export const QUIZ_OWNER_STAGES: readonly QuizOwnerStage[] = [
  "owner_opened",
  "owner_completed",
  "owner_dashboard",
];

/**
 * The two ends of a quiz's length: how many questions it was built with, and
 * how many it had when someone finished it. Both are keyed by the exact count
 * (`quiz_len:<stage>:<n>`), which is bounded because the count is — zod pins
 * `questionCount` to `QUIZ_MIN_QUESTIONS..QUIZ_MAX_QUESTIONS` at the route and
 * `buildQuiz` only ever shortens it — so the key space is 41 per stage per day
 * at the very most, and `recordQuizLength` refuses anything outside it.
 *
 * Exact rather than bucketed because the control the count comes from has
 * four one-tap presets and a typed field, and "does anyone use the typed
 * field" is a question about the values *between* the presets. Bucketing
 * would erase precisely the thing being asked.
 *
 * `completed` is keyed by length too so that finishers can be read *per quiz
 * made at that length*. `completed ÷ opened` cannot be split this way without
 * also splitting `opened`, and `opened` is a ceiling; `quiz_len:completed:n ÷
 * quiz_len:created:n` is two floors over each other, and is what says whether
 * a fifty-question quiz gets fewer friends through it than a ten.
 */
export type QuizLengthStage = "created" | "completed";

export const QUIZ_LENGTH_STAGES: readonly QuizLengthStage[] = ["created", "completed"];

/**
 * The funnel split by what the questions ask (`quiz_kind:<stage>:<kind>`,
 * since 2026-11-13). The `lyric` kind exists to test one hypothesis — that a
 * line of a song is a better reason to open a friend's link than a duel of
 * two titles — and the reading is `opened ÷ created` and `completed ÷
 * created` per kind, set side by side. Written *instead of* nothing: these
 * ride beside the plain stages, which stay the totals.
 *
 * `opened` is here where it is not in `QuizLengthStage`, because opens per
 * quiz is the number the kind was built to move. It is the same ceiling the
 * plain `opened` is (a reload is a second open), and the same floor on
 * owners (a verified owner's open is counted in neither).
 *
 * Two siblings, both exact keys: `quiz_lyric_fallback` is a `lyric` request
 * that came out as a `title` quiz because too few songs had lines — it is
 * in `quiz_kind:created:title`, and this says how many of those were asked
 * to be the other thing — and `quiz_lyric:<status>` counts each upstream
 * lyrics lookup by how it came out (`lib/lyrics.ts`), which is what says
 * whether a short lyric quiz is the database's coverage or a throttled
 * minute.
 */
export type QuizKindStage = "created" | "opened" | "completed";

export const QUIZ_KIND_STAGES: readonly QuizKindStage[] = ["created", "opened", "completed"];

/**
 * How a hint request came out. The first three are `PreviewStatus` verbatim
 * — the same fact `lib/preview-cache.ts` records for the game — and mean the
 * same things: `found` is a clip the taker heard, `absent` is a recording
 * nothing has a clip for, `unavailable` is us (throttled, out of budget) and
 * costs the taker nothing because the page refunds the hint.
 *
 * `refresh` is orthogonal to the other three and counted alongside them: a
 * `refresh=1` request is the page repairing a URL the CDN rotated, and it is
 * the one hint parameter that bypasses the cache. Its share of `found` is how
 * much of the year-long positive cache has rotted under the quiz.
 *
 * This is the only per-question upstream path the quiz has, and it exists in
 * a feature whose design rule is *no audio in a question* precisely so the
 * hottest path in the app is not multiplied by the number of friends. These
 * counters are how that rule is checked: `found ÷ completed` against the
 * allowance (`hintAllowance`, one per ten questions) says whether the ration
 * holds, and `unavailable` says whether the quiz is what is spending it.
 */
export type QuizHintOutcome = PreviewStatus | "refresh";

export const QUIZ_HINT_OUTCOMES: readonly QuizHintOutcome[] = [
  "found",
  "absent",
  "unavailable",
  "refresh",
];

const HINT_STATUS_SET: ReadonlySet<string> = new Set<PreviewStatus>([
  "found",
  "absent",
  "unavailable",
]);

/**
 * The quiz routes whose limiter can turn someone away, named for the counter.
 *
 * A refused request is a stage the funnel above cannot see: a 429 on `answer`
 * is a friend who finished every question and was bounced back to the name
 * card, a 429 on `read` is an open that never became one, a 429 on `hint` is
 * a clip the page reports as "no clip" for a reason that was ours, a 429 on
 * `check` is a question answered with no verdict shown — the page advances
 * without one, so nobody reports it — and a refusal on `card` is a chat
 * card drawn with the site's generic picture instead of the quiz's. The
 * answer limit was raised from 20 to 60 because the 21st finisher in an
 * office was being refused, and that was found from a report — nothing
 * counted it.
 *
 * A limiter refusal means KV is up (the `incr` that said no succeeded), so
 * unlike most of this file's counters this one is written in exactly the
 * situation it describes.
 */
export type QuizThrottledRoute =
  | "create"
  | "read"
  | "check"
  | "answer"
  | "hint"
  | "board"
  | "card"
  | "mine";

export const QUIZ_THROTTLED_ROUTES: readonly QuizThrottledRoute[] = [
  "create",
  "read",
  "check",
  "answer",
  "hint",
  "board",
  "card",
  "mine",
];

function key(day: string, metric: string): string {
  return `loop:stats:${day}:${metric}`;
}

/**
 * Every key one day of counters can hold.
 *
 * `scripts/loop-stats.mjs` discovers keys with `KEYS` rather than reading this,
 * so it is not the reader's contract; it is the writer's own description of
 * itself, and `tests/loop-stats.test.ts` is what holds the two together. That
 * makes it easy to forget when adding a metric, and forgetting is silent — the
 * test asserts with `toContain`, so a key missing from here fails nothing. Add
 * the field anyway: the value of this function is that one place answers "what
 * can exist under `loop:stats:`", and a description that is only mostly true is
 * the kind that gets trusted right up until it is wrong.
 */
export function loopStatsKeys(
  day: string,
  surfaces: readonly LoopSurface[]
): {
  live: string;
  throttled: string;
  games: string;
  repeatHost: string;
  impressions: Record<string, string>;
  clicks: Record<string, string>;
  hostIndex: string[];
  mixedPool: Record<MixedSubMode, string>;
  hostSetup: Record<SetupSource, string>;
  /** Which starter list was played — `host_setup_starter:<key>`, for any source. */
  hostSetupStarter: Record<StarterKey, string>;
  /** Games started from a translated setup page — `host_locale:<l>`, pt only. */
  hostLocale: Record<CountedSetupLocale, string>;
  quiz: Record<QuizStage, string>;
  quizOwner: Record<QuizOwnerStage, string>;
  quizVerdict: Record<QuizVerdict, string>;
  quizLength: Record<QuizLengthStage, Record<number, string>>;
  quizClamped: string;
  /** The funnel by what the questions ask — see `QuizKindStage`. */
  quizKind: Record<QuizKindStage, Record<QuizKind, string>>;
  /** A `lyric` request built as the duel for want of lines. */
  quizLyricFallback: string;
  /** Each upstream lyrics lookup, by outcome. */
  quizLyric: Record<LyricStatus, string>;
  /** The guess game's "Read a lyric instead", per tap, by outcome (`GET /api/lyric`). */
  lyricLine: Record<LyricStatus, string>;
  /** A guess-game round revealed after a lyric line was shown. */
  lyricLineRound: Record<LyricLineRoundOutcome, string>;
  quizLocale: Record<SiteLocale, string>;
  quizFrom: Record<QuizSource, string>;
  quizHint: Record<QuizHintOutcome, string>;
  quizThrottled: Record<QuizThrottledRoute, string>;
  quizShare: Record<QuizShareBy, Record<QuizShareOutcome, string>>;
  quizCopy: Record<QuizShareBy, Record<QuizCopyOutcome, string>>;
  quizSocial: Record<QuizShareBy, Record<QuizSocialPlatform, string>>;
  gameEnd: Record<GameEnd, string>;
  /** Indexed by round: `[0]` is round zero, `[GAME_ROUND_CEILING]` is "20+". */
  gameEndRound: string[];
  playlistInvalid: Record<PlaylistInvalidKind, string>;
  playlistShortlink: Record<ShortlinkOutcome, string>;
  playlistRecheck: Record<PlaylistRecheckOutcome, string>;
  playlistAutocheck: Record<PlaylistRecheckOutcome, string>;
  newHostFrom: Record<Arrival, string>;
  gameEndHost: Record<GameHostKind, Record<GameEnd, string>>;
  gameEndEarly: Record<GameHostKind, Record<EarlyEndBand, string>>;
  gameEndScreen: Record<GameScreen, string>;
  /** Ends that drew the Mixed link, by screen: the link's denominator — see `GameOverTap`. */
  gameEndLink: Record<GameScreen, string>;
  /** Indexed by round, like `gameEndRound`. */
  gameLeftRound: string[];
  gameLeftHost: Record<GameHostKind, Record<EarlyEndBand, string>>;
  gameEndSource: Record<SetupSource, Record<GameEnd, string>>;
  gameLeftSource: Record<SetupSource, Record<EarlyEndBand, string>>;
  gameMode: Record<GameMode, string>;
  gameEndMode: Record<GameMode, Record<GameEnd, string>>;
  gameLeftMode: Record<GameMode, Record<EarlyEndBand, string>>;
  gamePlayers: Record<PlayerBand, string>;
  gameEndPlayers: Record<PlayerBand, Record<GameEnd, string>>;
  gameLeftPlayers: Record<PlayerBand, Record<EarlyEndBand, string>>;
  /** Mode × players, on the start and on both beacons — see `recordGameStart`. */
  gameModePlayers: Record<GameMode, Record<PlayerBand, string>>;
  gameEndModePlayers: Record<GameMode, Record<PlayerBand, Record<GameEnd, string>>>;
  gameLeftModePlayers: Record<GameMode, Record<PlayerBand, Record<EarlyEndBand, string>>>;
  gameEndScored: Record<GameScored, Record<GameEnd, string>>;
  gameLeftScored: Record<GameScored, Record<EarlyEndBand, string>>;
  orderArranged: Record<OrderArranged, Record<OrderVerdict, string>>;
  /** Order games over before any reveal — see `OrderBounceEnd`. */
  orderBounce: Record<OrderBounceEnd, Record<OrderArranged, string>>;
  orderRound: Record<OrderVerdict, string>;
  orderPhone: Record<OrderPhoneCoverage, string>;
  orderPhoneVerdict: Record<OrderPhoneVerdict, string>;
  firstClip: Record<FirstClipPath, Record<FirstClipOutcome, string>>;
  gameOverTap: Record<GameOverTap, string>;
  /** The same taps by the layout they were drawn in — see `GameOverTap`. */
  gameOverTapScreen: Record<GameOverTap, Record<GameScreen, string>>;
  refusalRecovery: Record<RecoveryStage, Record<PlaylistHelpTopic, string>>;
  refusalRecoveryVia: Record<SetupSource, string>;
  playlistRefused: Record<PlaylistRefusalCode, string>;
  playlistAlbum: Record<PlaylistAlbumOutcome, string>;
  playlistArtist: Record<PlaylistArtistOutcome, string>;
  /** The album and artist lifts' outcome crosses — never a playlist's. */
  gameKind: Record<CrossedPlaylistKind, string>;
  gameEndKind: Record<CrossedPlaylistKind, Record<GameEnd, string>>;
  gameLeftKind: Record<CrossedPlaylistKind, Record<EarlyEndBand, string>>;
  /** Team games (lib/teams.ts): the start, and how they ended. */
  gameTeams: string;
  gameEndTeams: Record<GameEnd, string>;
} {
  const impressions: Record<string, string> = {};
  const clicks: Record<string, string> = {};
  for (const surface of surfaces) {
    impressions[surface] = key(day, `impression:${surface}`);
    clicks[surface] = key(day, `click:${surface}`);
  }
  const hostIndex: string[] = [];
  for (let n = 1; n <= HOST_INDEX_CEILING; n += 1) {
    hostIndex.push(key(day, `host_index:${n}`));
  }
  const gameEndRound: string[] = [];
  const gameLeftRound: string[] = [];
  for (let n = GAME_ROUND_FLOOR; n <= GAME_ROUND_CEILING; n += 1) {
    gameEndRound.push(key(day, `game_end_round:${n}`));
    gameLeftRound.push(key(day, `game_left_round:${n}`));
  }
  /** `<prefix>:<host kind>:<tail>` for every kind, over one closed list of tails. */
  const byHost = <T extends string>(prefix: string, tails: readonly T[]) =>
    Object.fromEntries(
      GAME_HOST_KINDS.map((kind) => [
        kind,
        Object.fromEntries(tails.map((t) => [t, key(day, `${prefix}:${kind}:${t}`)])),
      ])
    ) as Record<GameHostKind, Record<T, string>>;
  /** The same shape over the setup sources. */
  const bySource = <T extends string>(prefix: string, tails: readonly T[]) =>
    Object.fromEntries(
      SETUP_SOURCES.map((source) => [
        source,
        Object.fromEntries(tails.map((t) => [t, key(day, `${prefix}:${source}:${t}`)])),
      ])
    ) as Record<SetupSource, Record<T, string>>;
  /** And over the game modes. */
  const byMode = <T extends string>(prefix: string, tails: readonly T[]) =>
    Object.fromEntries(
      GAME_MODES.map((mode) => [
        mode,
        Object.fromEntries(tails.map((t) => [t, key(day, `${prefix}:${mode}:${t}`)])),
      ])
    ) as Record<GameMode, Record<T, string>>;
  /** `<prefix>:<head>:<tail>` over any closed list of heads. */
  const byList = <H extends string, T extends string>(
    prefix: string,
    heads: readonly H[],
    tails: readonly T[]
  ) =>
    Object.fromEntries(
      heads.map((h) => [
        h,
        Object.fromEntries(tails.map((t) => [t, key(day, `${prefix}:${h}:${t}`)])),
      ])
    ) as Record<H, Record<T, string>>;
  return {
    live: key(day, "live"),
    throttled: key(day, "throttled"),
    games: key(day, "games"),
    repeatHost: key(day, "repeat_host"),
    impressions,
    clicks,
    hostIndex,
    gameEnd: {
      played_out: key(day, "game_end:played_out"),
      ended_early: key(day, "game_end:ended_early"),
    },
    gameEndRound,
    gameEndHost: byHost("game_end_host", GAME_ENDS),
    gameEndEarly: byHost("game_end_early", EARLY_END_BANDS),
    gameEndScreen: {
      phone: key(day, "game_end_screen:phone"),
      desktop: key(day, "game_end_screen:desktop"),
    },
    gameLeftRound,
    gameLeftHost: byHost("game_left_host", EARLY_END_BANDS),
    gameEndSource: bySource("game_end_source", GAME_ENDS),
    gameLeftSource: bySource("game_left_source", EARLY_END_BANDS),
    gameMode: Object.fromEntries(
      GAME_MODES.map((m) => [m, key(day, `game_mode:${m}`)])
    ) as Record<GameMode, string>,
    gameEndMode: byMode("game_end_mode", GAME_ENDS),
    gameLeftMode: byMode("game_left_mode", EARLY_END_BANDS),
    gamePlayers: Object.fromEntries(
      PLAYER_BANDS.map((b) => [b, key(day, `game_players:${b}`)])
    ) as Record<PlayerBand, string>,
    gameEndPlayers: byList("game_end_players", PLAYER_BANDS, GAME_ENDS),
    gameLeftPlayers: byList("game_left_players", PLAYER_BANDS, EARLY_END_BANDS),
    gameModePlayers: byList("game_mode_players", GAME_MODES, PLAYER_BANDS),
    gameEndModePlayers: Object.fromEntries(
      GAME_MODES.map((m) => [m, byList(`game_end_mode_players:${m}`, PLAYER_BANDS, GAME_ENDS)])
    ) as Record<GameMode, Record<PlayerBand, Record<GameEnd, string>>>,
    gameLeftModePlayers: Object.fromEntries(
      GAME_MODES.map((m) => [m, byList(`game_left_mode_players:${m}`, PLAYER_BANDS, EARLY_END_BANDS)])
    ) as Record<GameMode, Record<PlayerBand, Record<EarlyEndBand, string>>>,
    gameEndScored: byList("game_end_scored", GAME_SCORED, GAME_ENDS),
    gameLeftScored: byList("game_left_scored", GAME_SCORED, EARLY_END_BANDS),
    orderArranged: byList("order_arranged", ORDER_ARRANGED, ORDER_VERDICTS),
    orderBounce: byList("order_bounce", ORDER_BOUNCE_ENDS, ORDER_ARRANGED),
    orderRound: Object.fromEntries(
      ORDER_VERDICTS.map((v) => [v, key(day, `order_round:${v}`)])
    ) as Record<OrderVerdict, string>,
    orderPhone: Object.fromEntries(
      ORDER_PHONE_COVERAGES.map((c) => [c, key(day, `order_phone:${c}`)])
    ) as Record<OrderPhoneCoverage, string>,
    orderPhoneVerdict: Object.fromEntries(
      ORDER_PHONE_VERDICTS.map((v) => [v, key(day, `order_phone_verdict:${v}`)])
    ) as Record<OrderPhoneVerdict, string>,
    firstClip: Object.fromEntries(
      FIRST_CLIP_PATHS.map((path) => [
        path,
        Object.fromEntries(
          FIRST_CLIP_OUTCOMES.map((o) => [o, key(day, `first_clip:${path}:${o}`)])
        ),
      ])
    ) as Record<FirstClipPath, Record<FirstClipOutcome, string>>,
    gameOverTap: {
      play_again: key(day, "game_over_tap:play_again"),
      mixed: key(day, "game_over_tap:mixed"),
    },
    gameOverTapScreen: byList("game_over_tap_screen", GAME_OVER_TAPS, GAME_SCREENS),
    gameEndLink: Object.fromEntries(
      GAME_SCREENS.map((s) => [s, key(day, `game_end_link:${s}`)])
    ) as Record<GameScreen, string>,
    refusalRecovery: Object.fromEntries(
      RECOVERY_STAGES.map((stage) => [
        stage,
        Object.fromEntries(
          PLAYLIST_HELP_TOPIC_NAMES.map((t) => [t, key(day, `refusal_recovery:${stage}:${t}`)])
        ),
      ])
    ) as Record<RecoveryStage, Record<PlaylistHelpTopic, string>>,
    refusalRecoveryVia: Object.fromEntries(
      SETUP_SOURCES.map((s) => [s, key(day, `refusal_recovery_via:${s}`)])
    ) as Record<SetupSource, string>,
    playlistRefused: Object.fromEntries(
      PLAYLIST_REFUSAL_CODES.map((c) => [c, key(day, `playlist_refused:${c}`)])
    ) as Record<PlaylistRefusalCode, string>,
    playlistAlbum: Object.fromEntries(
      PLAYLIST_ALBUM_OUTCOMES.map((o) => [o, key(day, `playlist_album:${o}`)])
    ) as Record<PlaylistAlbumOutcome, string>,
    playlistArtist: Object.fromEntries(
      PLAYLIST_ARTIST_OUTCOMES.map((o) => [o, key(day, `playlist_artist:${o}`)])
    ) as Record<PlaylistArtistOutcome, string>,
    gameKind: Object.fromEntries(
      CROSSED_PLAYLIST_KINDS.map((k) => [k, key(day, `game_kind:${k}`)])
    ) as Record<CrossedPlaylistKind, string>,
    gameEndKind: byList("game_end_kind", CROSSED_PLAYLIST_KINDS, GAME_ENDS),
    gameTeams: key(day, "game_teams:on"),
    gameEndTeams: Object.fromEntries(
      GAME_ENDS.map((e) => [e, key(day, `game_end_teams:${e}`)])
    ) as Record<GameEnd, string>,
    gameLeftKind: byList("game_left_kind", CROSSED_PLAYLIST_KINDS, EARLY_END_BANDS),
    playlistInvalid: Object.fromEntries(
      PLAYLIST_INVALID_KINDS.map((k) => [k, key(day, `playlist_invalid:${k}`)])
    ) as Record<PlaylistInvalidKind, string>,
    playlistShortlink: Object.fromEntries(
      SHORTLINK_OUTCOMES.map((o) => [o, key(day, `playlist_shortlink:${o}`)])
    ) as Record<ShortlinkOutcome, string>,
    playlistRecheck: Object.fromEntries(
      PLAYLIST_RECHECK_OUTCOMES.map((o) => [o, key(day, `playlist_recheck:${o}`)])
    ) as Record<PlaylistRecheckOutcome, string>,
    playlistAutocheck: Object.fromEntries(
      PLAYLIST_RECHECK_OUTCOMES.map((o) => [o, key(day, `playlist_autocheck:${o}`)])
    ) as Record<PlaylistRecheckOutcome, string>,
    newHostFrom: Object.fromEntries(
      ARRIVALS.map((a) => [a, key(day, `new_host_from:${a}`)])
    ) as Record<Arrival, string>,
    mixedPool: {
      room: key(day, "mixed_pool:room"),
      phone: key(day, "mixed_pool:phone"),
    },
    hostSetup: Object.fromEntries(
      SETUP_SOURCES.map((s) => [s, key(day, `host_setup:${s}`)])
    ) as Record<SetupSource, string>,
    hostSetupStarter: Object.fromEntries(
      STARTER_KEYS.map((k) => [k, key(day, `host_setup_starter:${k}`)])
    ) as Record<StarterKey, string>,
    hostLocale: Object.fromEntries(
      COUNTED_SETUP_LOCALES.map((l) => [l, key(day, `host_locale:${l}`)])
    ) as Record<CountedSetupLocale, string>,
    quiz: {
      created: key(day, "quiz:created"),
      opened: key(day, "quiz:opened"),
      started: key(day, "quiz:started"),
      completed: key(day, "quiz:completed"),
      board: key(day, "quiz:board"),
    },
    quizOwner: Object.fromEntries(
      QUIZ_OWNER_STAGES.map((s) => [s, key(day, `quiz:${s}`)])
    ) as Record<QuizOwnerStage, string>,
    quizVerdict: Object.fromEntries(
      QUIZ_VERDICTS.map((v) => [v, key(day, `quiz_verdict:${v}`)])
    ) as Record<QuizVerdict, string>,
    quizLength: Object.fromEntries(
      QUIZ_LENGTH_STAGES.map((stage) => {
        const byCount: Record<number, string> = {};
        for (let n = QUIZ_MIN_QUESTIONS; n <= QUIZ_MAX_QUESTIONS; n += 1) {
          byCount[n] = key(day, `quiz_len:${stage}:${n}`);
        }
        return [stage, byCount];
      })
    ) as Record<QuizLengthStage, Record<number, string>>,
    quizClamped: key(day, "quiz_clamped"),
    quizKind: Object.fromEntries(
      QUIZ_KIND_STAGES.map((stage) => [
        stage,
        Object.fromEntries(QUIZ_KINDS.map((kind) => [kind, key(day, `quiz_kind:${stage}:${kind}`)])),
      ])
    ) as Record<QuizKindStage, Record<QuizKind, string>>,
    quizLyricFallback: key(day, "quiz_lyric_fallback"),
    quizLyric: Object.fromEntries(
      LYRIC_STATUSES.map((s) => [s, key(day, `quiz_lyric:${s}`)])
    ) as Record<LyricStatus, string>,
    lyricLine: Object.fromEntries(
      LYRIC_STATUSES.map((s) => [s, key(day, `lyric_line:${s}`)])
    ) as Record<LyricStatus, string>,
    lyricLineRound: Object.fromEntries(
      LYRIC_LINE_ROUND_OUTCOMES.map((o) => [o, key(day, `lyric_line_round:${o}`)])
    ) as Record<LyricLineRoundOutcome, string>,
    quizLocale: Object.fromEntries(
      SITE_LOCALES.map((l) => [l, key(day, `quiz_locale:${l}`)])
    ) as Record<SiteLocale, string>,
    quizFrom: Object.fromEntries(
      QUIZ_SOURCES.map((s) => [s, key(day, `quiz_from:${s}`)])
    ) as Record<QuizSource, string>,
    quizHint: Object.fromEntries(
      QUIZ_HINT_OUTCOMES.map((o) => [o, key(day, `quiz_hint:${o}`)])
    ) as Record<QuizHintOutcome, string>,
    quizThrottled: Object.fromEntries(
      QUIZ_THROTTLED_ROUTES.map((r) => [r, key(day, `quiz_throttled:${r}`)])
    ) as Record<QuizThrottledRoute, string>,
    quizShare: Object.fromEntries(
      QUIZ_SHARE_BYS.map((by) => [
        by,
        Object.fromEntries(
          QUIZ_SHARE_OUTCOMES.map((o) => [o, key(day, `quiz_share:${by}:${o}`)])
        ),
      ])
    ) as Record<QuizShareBy, Record<QuizShareOutcome, string>>,
    quizCopy: Object.fromEntries(
      QUIZ_SHARE_BYS.map((by) => [
        by,
        Object.fromEntries(
          QUIZ_COPY_OUTCOMES.map((o) => [o, key(day, `quiz_copy:${by}:${o}`)])
        ),
      ])
    ) as Record<QuizShareBy, Record<QuizCopyOutcome, string>>,
    quizSocial: Object.fromEntries(
      QUIZ_SHARE_BYS.map((by) => [
        by,
        Object.fromEntries(
          QUIZ_SOCIAL_PLATFORMS.map((p) => [p, key(day, `quiz_social:${by}:${p}`)])
        ),
      ])
    ) as Record<QuizShareBy, Record<QuizSocialPlatform, string>>,
  };
}

/**
 * The day this instance has already written the liveness marker for.
 *
 * The marker answers one yes/no question — did the counters run at all today —
 * and its reader treats it that way: `scripts/loop-stats.mjs` only asks whether
 * the count is above zero, never what it is. Writing it alongside *every*
 * metric therefore bought nothing and doubled the cost of the whole loop
 * namespace; `recordGameStart` alone spent six commands where four would do,
 * and three of the six were the same key.
 *
 * Once per instance per UTC day is the cheapest thing that still cannot go
 * wrong. A lambda that serves one request writes it; a lambda that serves ten
 * thousand still writes it once; a fleet of instances writes it a handful of
 * times, which is a handful more than necessary and far fewer than before. The
 * only way to lose the marker is for every instance that ran that day to fail
 * its write, which is the KV outage the marker would be reporting anyway.
 *
 * Set only after a successful write, so an instance that fails once still tries
 * again on its next event rather than believing it has already reported.
 */
let livenessWrittenForDay: string | null = null;

/**
 * Bumps a counter, and the day's liveness marker if this instance has not yet.
 *
 * Without the marker a day with no clicks and a day the counters never ran look
 * identical: `mget` returns null for a key that was never created, which is
 * exactly what a genuine zero also looks like. Printing both as "no data yet"
 * would hide the single most important negative result this whole exercise can
 * produce — that the CTA does nothing. With a liveness marker, null-and-live is
 * a real zero and null-and-dead is a plumbing problem.
 */
async function bump(metric: string, by = 1): Promise<void> {
  try {
    const store = await getKvStore();
    const day = dayBucket();
    await store.incr(key(day, metric), LOOP_STATS_TTL_SECONDS, by);
    if (livenessWrittenForDay === day) return;
    // Claimed before the write, not after it: the quiz recorders below bump
    // several counters under one `Promise.all`, and with the memo set only on
    // return every one of them saw it empty at the same tick and wrote the
    // marker — the exact duplicate this memo exists to stop, on the first
    // event of the day. Released on failure so the next event tries again.
    livenessWrittenForDay = day;
    try {
      await store.incr(key(day, "live"), LOOP_STATS_TTL_SECONDS);
    } catch (err) {
      livenessWrittenForDay = null;
      throw err;
    }
  } catch {
    // Instrumentation must never be able to fail a request.
  }
}

/**
 * Test seam: the liveness memo is module state that outlives a single test, so
 * without this every case after the first would see the marker already written.
 */
export function __resetLivenessForTests(): void {
  livenessWrittenForDay = null;
}

/** A loop surface was rendered to someone. The denominator. */
export function recordLoopImpression(surface: LoopSurface): Promise<void> {
  return bump(`impression:${surface}`);
}

/** Someone followed a loop link. The numerator. */
export function recordLoopClick(surface: LoopSurface): Promise<void> {
  return bump(`click:${surface}`);
}

/**
 * A click that was not counted because the window was spent.
 *
 * Recorded so the undercount is visible in the digest instead of silently
 * depressing the click rate. A party is a dozen phones behind one NAT and the
 * limiter is keyed by IP, so this is a normal occurrence, not an attack.
 */
export function recordLoopThrottled(): Promise<void> {
  return bump("throttled");
}

/**
 * A hosted game started, and which number it was for this device.
 *
 * `hostGameIndex` is 1 for a first-time host. Anything at or above 2 is the
 * number the whole plan is waiting on: proof that someone came back. It is a
 * floor and not a measurement — iOS evicts localStorage after seven days
 * without interaction, which is exactly the gap between two parties, so a host
 * on a monthly rhythm reads as first-time forever.
 */
export interface GameStartDetails {
  mixed?: MixedSubMode;
  source?: SetupSource;
  mode?: GameMode;
  players?: PlayerBand;
  from?: Arrival;
  starter?: StarterKey;
  /** What the link was. Accepted, not counted — the cross was retired 2026-11-26 (`CROSSED_PLAYLIST_KINDS`). */
  playlistKind?: PlaylistKind;
  /** This device's first solo game, or its first party after one (lib/solo-party.ts). */
  soloStep?: SoloStep;
  /** The host split the room into two teams (lib/teams.ts). Sent only when true. */
  teams?: boolean;
  /** A friend's "beat my score" game (lib/challenge.ts). */
  challenge?: true;
  /** The setup page's language, when it was a translated one (lib/setup-copy.ts). */
  locale?: CountedSetupLocale;
}

/**
 * Whether a team flag fits the band: teams are offered from four names, so a
 * game of one or two claiming them is a page that got it wrong. The bands
 * cannot tell three from four, so `p3_4` passes — the setup page never sends
 * the flag for three.
 */
export function teamsFitBand(players: PlayerBand | undefined): boolean {
  return players === "p3_4" || players === "p5_plus";
}

export async function recordGameStart(
  hostGameIndex: number,
  { mixed, source, mode, players, from, starter, playlistKind, soloStep, teams, challenge, locale }: GameStartDetails = {}
): Promise<void> {
  const index = Number.isFinite(hostGameIndex)
    ? Math.max(1, Math.min(Math.trunc(hostGameIndex), HOST_INDEX_CEILING))
    : 1;
  await bump("games");
  await bump(`host_index:${index}`);
  if (index >= 2) await bump("repeat_host");
  // One extra command on a mixed game and none on any other. The alternative
  // considered was a second pulse event, which would have carried its own
  // liveness marker and cost a mixed game eight commands where this costs five.
  if (mixed) await bump(`mixed_pool:${mixed}`);
  // One more, on every game from a page new enough to say. Guarded here as
  // well as in `parsePulse`, because this module owns the key space and the
  // rule for a key tail does not care what it was already checked against. A
  // game with no source — an older client, or a value outside the list — is
  // still a game: everything above has already counted it.
  if (source && SETUP_SOURCES.includes(source)) await bump(`host_setup:${source}`);
  // And which game it was, under the same rule: guarded here whatever the
  // parser did, absent on an older page, and never a reason to lose the game.
  if (isGameMode(mode)) await bump(`game_mode:${mode}`);
  // How many the game was for — the denominator for the end and leave rows.
  if (isPlayerBand(players)) await bump(`game_players:${players}`);
  // The two crossed, when the page sent both: `game_mode_players:<mode>:<band>`,
  // the denominator for the crossed end and leave rows. One more command on
  // every start from a page new enough to say, since 2026-10-25, for the
  // question "Who's playing? → Just me" (lib/who-playing.ts) asks — does the
  // order game keep a host who is alone where the guess game does not — which
  // the mode table and the players table cannot answer apart.
  if (isGameMode(mode) && isPlayerBand(players)) await bump(`game_mode_players:${mode}:${players}`);
  // Where a first-time host came from (lib/arrival.ts). A first game only —
  // one command on ~40% of starts — because the question is who is arriving.
  if (index === 1 && isArrival(from)) await bump(`new_host_from:${from}`);
  // Which starter list the game was played from (lib/starter-playlists.ts),
  // whatever route put the link in the field: a recent chip or a restored
  // link whose id is one of ours is still our list being played, and the
  // chip the order game got on 2026-11-10 is for exactly those returning
  // hosts. One command on the ~20% of starts that are a starter's; the key
  // tail is a closed set and an unknown value writes nothing.
  if (isStarterKey(starter)) await bump(`host_setup_starter:${starter}`);
  // `playlistKind` is accepted and not counted: the album/artist cross was
  // retired on 2026-11-26 (see CROSSED_PLAYLIST_KINDS).
  void playlistKind;
  // A device's first solo game, or its first party after one — once per
  // device each, so one command on a few percent of starts (lib/solo-party.ts).
  // Guarded against the band as well as the set: a `solo_first` on a game of
  // four, or a party step on a game of one, is a page that got it wrong, and
  // filing it would put devices in the wrong column of the only ratio read.
  if (isSoloStep(soloStep) && soloStepFitsBand(soloStep, players)) await bump(`solo_party:${soloStep}`);
  // A team game (lib/teams.ts): one command on the starts that split the
  // room, none on any other. A literal `true` only, and only for a band
  // teams can be offered in — the denominator for `game_end_teams:<end>`.
  if (teams === true && teamsFitBand(players)) await bump("game_teams:on");
  // A friend who opened a challenge link and started its game. Guarded to
  // what a challenge is — an order game of one — so a page that got it wrong
  // cannot put a party in the challenge funnel's denominator.
  if (challenge === true && mode === "order" && players === "p1") await bump("challenge:started");
  // Which games the Portuguese setup page hosted (2026-11-17). One command on
  // those starts and none on any other: English is every other game and is
  // never sent, and a per-page-view counter was rejected for its cost. Read
  // against `games` for the share, not against a pt page-view count — there
  // is none. Closed set, guarded here whatever the parser did.
  if (isCountedSetupLocale(locale)) await bump(`host_locale:${locale}`);
}

/**
 * A game reached its Game Over screen, and how.
 *
 * `roundsPlayed` is keyed only for an early end — for a game that played out
 * it is the song count the host chose, which is a different question and
 * already a GA4 param. Clamped to `GAME_ROUND_CEILING` for the reason the
 * host index is: it arrives from a page. The floor is `GAME_ROUND_FLOOR`,
 * zero, which is its own bucket and not a round.
 *
 * `details` is what a page from 2026-09-30 on adds, and both halves are
 * optional for the page that does not: a tab opened before that deploy sends
 * neither, and its end has to count exactly as it always did — the two
 * original keys, nothing else, and nothing filed under `unknown`, which
 * means "the page asked and storage would not say", not "the page was old".
 *
 * `source` is the game's `SetupSource`, read back off the stored payload, and
 * it is what joins the end to `host_setup:*`: `game_end_source:<source>:<end>`.
 * Added on 2026-10-05 because first-time hosts leaving at rounds 1–2 were the
 * largest pile in the outcome table and nothing could say whether they were
 * starter-chip tryouts or hosts with their own playlist. A game stored before
 * then has no source and writes nothing here, so the rows sum to at most the
 * totals above them.
 */
export async function recordGameEnd(
  end: GameEnd,
  roundsPlayed: number,
  details: {
    host?: GameHostKind;
    screen?: GameScreen;
    source?: SetupSource;
    mode?: GameMode;
    players?: PlayerBand;
    scored?: GameScored;
    /** The order game only: whether a card had been moved in the round face down at the end. */
    arranged?: boolean;
    /** Whether this Game Over drew the Mixed link (`gameOverOnward`). */
    linkDrawn?: boolean;
    /** What the link was. Accepted, not counted since 2026-11-26. */
    playlistKind?: PlaylistKind;
    /** A game of one: the device's day streak, banded (lib/streak.ts). */
    streak?: StreakBand;
    /** A game of one with a single playlist: its score against the stored best. */
    best?: BestOutcome;
    /** A team game (lib/teams.ts). Sent only when true. */
    teams?: boolean;
  } = {}
): Promise<void> {
  if (!GAME_ENDS.includes(end)) return;
  await bump(`game_end:${end}`);
  const host = isGameHostKind(details.host) ? details.host : null;
  const extras: Promise<void>[] = [];
  if (host) extras.push(bump(`game_end_host:${host}:${end}`));
  if (isSetupSource(details.source)) extras.push(bump(`game_end_source:${details.source}:${end}`));
  // Which game it was, joined to the end — `game_mode:*` is the denominator.
  if (isGameMode(details.mode)) extras.push(bump(`game_end_mode:${details.mode}:${end}`));
  if (isGameScreen(details.screen)) extras.push(bump(`game_end_screen:${details.screen}`));
  // The Mixed link's denominator: ends that drew it, by screen — only a page
  // that can say so writes it, so an older tab never dilutes the rate.
  if (isGameScreen(details.screen) && details.linkDrawn === true) {
    extras.push(bump(`game_end_link:${details.screen}`));
  }
  if (isPlayerBand(details.players)) extras.push(bump(`game_end_players:${details.players}:${end}`));
  if (isGameMode(details.mode) && isPlayerBand(details.players)) {
    extras.push(bump(`game_end_mode_players:${details.mode}:${details.players}:${end}`));
  }
  if (isGameScored(details.scored)) extras.push(bump(`game_end_scored:${details.scored}:${end}`));
  // The solo Game Over's streak and best (lib/streak.ts): `streak:<band>` and
  // `personal_best:<outcome>`, one each per one-player Game Over that wrote
  // them. Guarded against the band as well as the set, the `solo_party` rule:
  // a streak on a game of four is a page that got it wrong, and a room's
  // scoreboard is not anyone's personal best.
  if (details.players === "p1") {
    if (isStreakBand(details.streak)) extras.push(bump(`streak:${details.streak}`));
    if (isBestOutcome(details.best)) extras.push(bump(`personal_best:${details.best}`));
  }
  // How a team game ended — `game_teams:on` is the denominator. Gated on the
  // band like the start, so the two sides of the ratio count the same games.
  if (details.teams === true && teamsFitBand(details.players)) extras.push(bump(`game_end_teams:${end}`));
  if (end !== "ended_early") {
    await Promise.all(extras);
    return;
  }
  const round = clampRound(roundsPlayed);
  await bump(`game_end_round:${round}`);
  if (host) extras.push(bump(`game_end_early:${host}:${earlyEndBand(round)}`));
  // End Game before the first reveal of an order game — see `OrderBounceEnd`.
  if (details.mode === "order" && round === GAME_ROUND_FLOOR && typeof details.arranged === "boolean") {
    extras.push(bump(`order_bounce:ended:${details.arranged ? "moved" : "untouched"}`));
  }
  await Promise.all(extras);
}

/** Guards for the key tails above. Each value reaches here from a request body. */
function isGameHostKind(value: unknown): value is GameHostKind {
  return typeof value === "string" && (GAME_HOST_KINDS as readonly string[]).includes(value);
}

function isGameScreen(value: unknown): value is GameScreen {
  return typeof value === "string" && (GAME_SCREENS as readonly string[]).includes(value);
}

/**
 * A round as a key tail: an integer from the floor to the ceiling. Clamped
 * rather than refused, like the host index beside it and for its reason — the
 * event is real whatever the counter says, and the key space is bounded
 * either way.
 */
function clampRound(round: number): number {
  return Number.isFinite(round)
    ? Math.max(GAME_ROUND_FLOOR, Math.min(Math.trunc(round), GAME_ROUND_CEILING))
    : GAME_ROUND_FLOOR;
}

/**
 * The first clip a host asked for, and how it came out. One per game page —
 * `createFirstClipTracker` in `lib/first-clip.ts` is what makes it one — so
 * the sum over every key is "games in which Play was pressed", and `games`
 * minus that sum is a game nobody ever pressed Play in (or a lost beacon).
 * Both halves are key tails and both are refused when unknown: a first clip
 * with half its description missing says nothing.
 */
export function recordFirstClip(path: FirstClipPath, outcome: FirstClipOutcome): Promise<void> {
  if (!FIRST_CLIP_PATHS.includes(path) || !FIRST_CLIP_OUTCOMES.includes(outcome)) {
    return Promise.resolve();
  }
  return bump(`first_clip:${path}:${outcome}`);
}

/**
 * The game page went away before the game reached Game Over: the tab was
 * closed, reloaded or navigated off. The other half of `recordGameEnd` —
 * between them they account for what `games` started, and what is left over
 * is a page that could send nothing at all.
 *
 * The round is `countRoundsPlayed`'s figure at the moment of leaving, the
 * same arithmetic as the end beacon, so the two histograms can be read
 * against each other row for row. The host band and the source band
 * (`game_left_source:<source>:<band>`) are each written only when the page
 * sent one, for the reason `recordGameEnd` gives. `arranged` is the order
 * page's, and is read only at round zero — see `OrderBounceEnd`.
 */
export async function recordGameLeft(
  roundsPlayed: number,
  host?: GameHostKind,
  source?: SetupSource,
  mode?: GameMode,
  players?: PlayerBand,
  scored?: GameScored,
  arranged?: boolean,
  playlistKind?: PlaylistKind
): Promise<void> {
  const round = clampRound(roundsPlayed);
  await bump(`game_left_round:${round}`);
  const band = earlyEndBand(round);
  // The album/artist cross was retired on 2026-11-26 (CROSSED_PLAYLIST_KINDS).
  void playlistKind;
  await Promise.all([
    isGameHostKind(host) ? bump(`game_left_host:${host}:${band}`) : undefined,
    isSetupSource(source) ? bump(`game_left_source:${source}:${band}`) : undefined,
    isGameMode(mode) ? bump(`game_left_mode:${mode}:${band}`) : undefined,
    isPlayerBand(players) ? bump(`game_left_players:${players}:${band}`) : undefined,
    isGameMode(mode) && isPlayerBand(players)
      ? bump(`game_left_mode_players:${mode}:${players}:${band}`)
      : undefined,
    isGameScored(scored) ? bump(`game_left_scored:${scored}:${band}`) : undefined,
    mode === "order" && round === GAME_ROUND_FLOOR && typeof arranged === "boolean"
      ? bump(`order_bounce:left:${arranged ? "moved" : "untouched"}`)
      : undefined,
  ]);
}

/**
 * A "put them in order" round closed after its reveal. `reportOrderRound` in
 * `lib/loop-client.ts` sends it; the verdict is a key tail and is refused
 * when undeclared, because the body reached `/api/pulse` from the open
 * internet. One per revealed round, so the three keys sum to rounds played.
 */
export async function recordOrderRound(verdict: OrderVerdict, arranged?: boolean): Promise<void> {
  if (!isOrderVerdict(verdict)) return;
  await bump(`order_round:${verdict}`);
  // Whether the cards were dragged before the reveal, joined to how the round
  // came out: `order_arranged:<moved|untouched>:<verdict>`. The question is
  // whether the drag gets used at all, and whether rounds that used it come
  // out better. An older page sends nothing and writes nothing here.
  if (typeof arranged === "boolean") {
    await bump(`order_arranged:${arranged ? "moved" : "untouched"}:${verdict}`);
  }
}

/**
 * A "put them in order" round played on the phones closed after its reveal
 * (`reportOrderPhoneRound` in `lib/loop-client.ts`): `order_phone:<locked>`
 * once — had all, some or none of the phones in play locked in — and
 * `order_phone_verdict:<verdict>` by how many locked answers graded that way.
 * The coverage is a key tail and refused when undeclared; the counts are
 * increments under fixed keys, clamped to a room by the parser.
 */
export async function recordOrderPhone(
  locked: OrderPhoneCoverage,
  counts: Record<OrderPhoneVerdict, number>
): Promise<void> {
  if (!isOrderPhoneCoverage(locked)) return;
  await bump(`order_phone:${locked}`);
  await Promise.all(
    ORDER_PHONE_VERDICTS.map((v) => {
      const n = counts[v];
      return Number.isInteger(n) && n > 0 ? bump(`order_phone_verdict:${v}`, n) : undefined;
    })
  );
}

/**
 * A tap on the Game Over screen. See `GameOverTap`. One write: keyed by the
 * screen when the page could say which it was, the bare key otherwise (an
 * older page, or a webview with no matchMedia). `npm run stats` sums the
 * three, so the total reads across the day the split began — and the most
 * tapped button on the site keeps costing one command, not two.
 */
export function recordGameOverTap(target: GameOverTap, screen?: GameScreen): Promise<void> {
  if (!GAME_OVER_TAPS.includes(target)) return Promise.resolve();
  return bump(isGameScreen(screen) ? `game_over_tap_screen:${target}:${screen}` : `game_over_tap:${target}`);
}

/**
 * A setup page showed a permanent refusal, or started a game after one. See
 * `lib/refusal-recovery.ts`. `via` only on a recovery; both tails closed.
 */
export async function recordRefusalRecovery(
  stage: RecoveryStage,
  topic: PlaylistHelpTopic,
  via?: SetupSource
): Promise<void> {
  if (!RECOVERY_STAGES.includes(stage) || !isPlaylistHelpTopic(topic)) return;
  await bump(`refusal_recovery:${stage}:${topic}`);
  if (stage === "recovered" && via && SETUP_SOURCES.includes(via)) {
    await bump(`refusal_recovery_via:${via}`);
  }
}

/**
 * A playlist link was refused for a reason that will not change. Written by
 * `loadPlaylist` in `lib/playlist-cache.ts` on the way out, for every caller
 * — the party form, a Mixed room's submit, the quiz — so a contributor's dead
 * link counts the same as a host's.
 */
export function recordPlaylistRefused(code: PlaylistRefusalCode): Promise<void> {
  if (!isPlaylistRefusalCode(code)) return Promise.resolve();
  return bump(`playlist_refused:${code}`);
}

/**
 * A link was refused as `invalid_playlist_url`, and this is what it was.
 *
 * One `Promise.all` with the refusal it splits, for the reason
 * `recordQuizCreated` gives: the marker memo is claimed before its write, so
 * the pair costs two commands and not three. Writing the two in one function
 * is also what keeps them one for one — a caller cannot bump the split and
 * forget the total, or the other way round.
 *
 * The kind is guarded before either write, so an undeclared one records
 * nothing at all rather than a total with no part.
 */
export async function recordPlaylistInvalid(kind: PlaylistInvalidKind): Promise<void> {
  if (!PLAYLIST_INVALID_KINDS.includes(kind)) return;
  await Promise.all([
    recordPlaylistRefused("invalid_playlist_url"),
    bump(`playlist_invalid:${kind}`),
  ]);
}

/**
 * An album link loaded. Written by `loadPlaylist` in `lib/playlist-cache.ts`
 * on the way out, like the refusals, so every caller is counted once and the
 * routes cannot each count it their own way.
 */
export function recordPlaylistAlbum(outcome: PlaylistAlbumOutcome): Promise<void> {
  if (!PLAYLIST_ALBUM_OUTCOMES.includes(outcome)) return Promise.resolve();
  return bump(`playlist_album:${outcome}`);
}

/**
 * Text with no link in it that read as a name and was looked up as an
 * artist (lib/artist-name.ts, 2026-12-09): `found` an exact artist and went
 * on to load as one (also `playlist_artist:loaded`), `none` had no exact
 * match (also `playlist_invalid:other`), `skipped` was not asked — pressure
 * or a budget — and got the old refusal (also `playlist_invalid:other`).
 */
export type PlaylistNameSearchOutcome = "found" | "none" | "skipped";

export const PLAYLIST_NAME_SEARCH_OUTCOMES: readonly PlaylistNameSearchOutcome[] = ["found", "none", "skipped"];

export function recordPlaylistNameSearch(outcome: PlaylistNameSearchOutcome): Promise<void> {
  if (!PLAYLIST_NAME_SEARCH_OUTCOMES.includes(outcome)) return Promise.resolve();
  return bump(`playlist_name_search:${outcome}`);
}

/** An artist link's outcome (`PlaylistArtistOutcome`), written like the album's. */
export function recordPlaylistArtist(outcome: PlaylistArtistOutcome): Promise<void> {
  if (!PLAYLIST_ARTIST_OUTCOMES.includes(outcome)) return Promise.resolve();
  return bump(`playlist_artist:${outcome}`);
}

/**
 * An album or an artist that played — the one call `loadPlaylist` makes on
 * the way out for either, so the two lifts are counted the same way.
 */
export function recordPlaylistKindLoaded(kind: CrossedPlaylistKind): Promise<void> {
  if (kind === "album") return recordPlaylistAlbum("loaded");
  if (kind === "artist") return recordPlaylistArtist("loaded");
  return Promise.resolve();
}

/**
 * A short link was followed, or could not be. Written by `resolveShortlink`
 * in `lib/spotify-shortlink.ts`, which is the one function both doors — the
 * forms and the share sheet — go through.
 */
export function recordShortlinkOutcome(outcome: ShortlinkOutcome): Promise<void> {
  if (!SHORTLINK_OUTCOMES.includes(outcome)) return Promise.resolve();
  return bump(`playlist_shortlink:${outcome}`);
}

/** A recheck of a refused playlist, by how it came out and who sent it. */
export function recordPlaylistRecheck(
  outcome: PlaylistRecheckOutcome,
  automatic = false
): Promise<void> {
  if (!PLAYLIST_RECHECK_OUTCOMES.includes(outcome)) return Promise.resolve();
  return bump(`${automatic ? "playlist_autocheck" : "playlist_recheck"}:${outcome}`);
}

/**
 * Someone tapped a quiz's share button. `reportQuizShare` in
 * `lib/loop-client.ts` sends it; both halves are key tails and both are
 * checked against their lists, because the body reached `/api/pulse` from
 * the open internet.
 */
export function recordQuizShare(by: QuizShareBy, outcome: QuizShareOutcome): Promise<void> {
  if (!QUIZ_SHARE_BYS.includes(by) || !QUIZ_SHARE_OUTCOMES.includes(outcome)) {
    return Promise.resolve();
  }
  return bump(`quiz_share:${by}:${outcome}`);
}

/**
 * Someone tapped an explicit "Copy link" button. `reportQuizCopy` in
 * `lib/loop-client.ts` sends it, through the same open endpoint a share
 * arrives by, so both halves are checked against their lists for the same
 * reason: each is the tail of a key.
 */
export function recordQuizCopy(by: QuizShareBy, outcome: QuizCopyOutcome): Promise<void> {
  if (!QUIZ_SHARE_BYS.includes(by) || !QUIZ_COPY_OUTCOMES.includes(outcome)) {
    return Promise.resolve();
  }
  return bump(`quiz_copy:${by}:${outcome}`);
}

/**
 * Someone tapped a post-to-a-platform link. `reportQuizSocial` in
 * `lib/loop-client.ts` sends it, through the same open endpoint as the two
 * above; both halves are key tails, so both are refused unless declared —
 * never clamped onto a neighbour, which would be a tap on a platform nobody
 * offered.
 */
export function recordQuizSocial(by: QuizShareBy, platform: QuizSocialPlatform): Promise<void> {
  if (!QUIZ_SHARE_BYS.includes(by) || !isSocialPlatform(platform)) {
    return Promise.resolve();
  }
  return bump(`quiz_social:${by}:${platform}`);
}

/**
 * What the solo Game Over's invite card did when tapped
 * (`components/solo-invite.tsx`): `solo_invite:<outcome>`. The card's shown
 * and followed are the `solo_invite` loop surface; this is the step between
 * them that neither can see — a tap that opened the share sheet and was
 * dismissed is a person who considered it, and `followed` alone would read
 * that the same as nobody tapping.
 */
export type SoloInviteOutcome = ShareLinkOutcome;

export const SOLO_INVITE_OUTCOMES: readonly SoloInviteOutcome[] = ["shared", "copied", "dismissed", "failed"];

export function recordSoloInvite(outcome: SoloInviteOutcome): Promise<void> {
  if (!SOLO_INVITE_OUTCOMES.includes(outcome)) return Promise.resolve();
  return bump(`solo_invite:${outcome}`);
}

/**
 * **Retired 2026-11-19.** The setup page's "Today's challenge" fake door:
 * `shown` once per page load, `tapped` once per page load. It answered (7.8%
 * tapped against a 3% bar) and the real daily challenge replaced it
 * (`recordDaily` below). Kept, recorder and pulse alike, so the history stays
 * readable in `npm run stats`; nothing on the site sends it any more.
 */
export type DailyDoorStage = "shown" | "tapped";

export const DAILY_DOOR_STAGES: readonly DailyDoorStage[] = ["shown", "tapped"];

export function recordDailyDoor(stage: DailyDoorStage): Promise<void> {
  if (!DAILY_DOOR_STAGES.includes(stage)) return Promise.resolve();
  return bump(`daily_door:${stage}`);
}

/**
 * RETIRED 2026-12-09 — the setup page's "hear the songs instead" fake door
 * under "Just me". It read 8.4% tapped (3,263 of 39,058, 2026-12-01 → 12-09)
 * against a 10% bar, so no solo listening game was built and the link came
 * down. The recorder and the pulse stay so a page cached before the removal
 * still lands its count, and `npm run stats` keeps the history readable;
 * nothing on the site sends it any more.
 */
export type SoloListenDoorStage = "shown" | "tapped";

export const SOLO_LISTEN_DOOR_STAGES: readonly SoloListenDoorStage[] = ["shown", "tapped"];

export function recordSoloListenDoor(stage: SoloListenDoorStage): Promise<void> {
  if (!SOLO_LISTEN_DOOR_STAGES.includes(stage)) return Promise.resolve();
  return bump(`solo_listen_door:${stage}`);
}

/**
 * The daily challenge (lib/daily.ts): `daily:<stage>`, and on `finished` the
 * cards left in their true slot as `daily_score:<0..5>`. A `finished` without
 * a valid score still counts the stage; a score is never written without it.
 * Closed sets, refused rather than clamped — both tails come from a request body.
 */
export function recordDaily(stage: DailyStage, score?: DailyScore): Promise<void> {
  if (!isDailyStage(stage)) return Promise.resolve();
  const writes = [bump(`daily:${stage}`)];
  if (stage === "finished" && isDailyScore(score)) writes.push(bump(`daily_score:${score}`));
  return Promise.all(writes).then(() => undefined);
}

/** A daily result shared, from the Game Over card or the setup card's "done" state: `daily_share:<outcome>`. */
export function recordDailyShare(outcome: DailyShareOutcome): Promise<void> {
  if (!isDailyShareOutcome(outcome)) return Promise.resolve();
  return bump(`daily_share:${outcome}`);
}

/**
 * What the order Game Over's music-age card did when tapped
 * (`components/music-age.tsx`): `music_age:<outcome>`. Shown and followed
 * are the `music_age` loop surface; this is the step between them. The year
 * itself is never a key tail — the outcome is the whole key space.
 */
export type MusicAgeOutcome = ShareLinkOutcome;

export const MUSIC_AGE_OUTCOMES: readonly MusicAgeOutcome[] = ["shared", "copied", "dismissed", "failed"];

export function recordMusicAge(outcome: MusicAgeOutcome): Promise<void> {
  if (!MUSIC_AGE_OUTCOMES.includes(outcome)) return Promise.resolve();
  return bump(`music_age:${outcome}`);
}

/**
 * The setup page drew a "Pick a theme" row of starter chips for one play
 * style (`themeRowFor` in lib/starter-playlists.ts): `starter_theme_row:shown:<style>`,
 * once per page load. One impression per row rather than one per theme, so
 * the denominator for `host_setup_starter:<key>` costs one command and not
 * one per chip. Zero until a style has two themed starters.
 */
export function recordStarterThemeRow(style: PlayStyle): Promise<void> {
  if (!isPlayStyle(style)) return Promise.resolve();
  return bump(`starter_theme_row:shown:${style}`);
}

/**
 * A "beat my score" link (lib/challenge.ts): `challenge:share:<outcome>` when
 * the challenger tapped the button, `challenge:<won|lost|tied>` when a friend's
 * challenge game reached its Game Over. `challenge:started` is written by
 * `recordGameStart`, never here. Closed set, refused rather than clamped.
 */
export function recordChallenge(step: ChallengeStep): Promise<void> {
  if (!isChallengeStep(step)) return Promise.resolve();
  return bump(`challenge:${step}`);
}

/** One quiz moved a stage down its funnel. */
export function recordQuizStage(stage: QuizStage): Promise<void> {
  return bump(`quiz:${stage}`);
}

/**
 * The owner's own open, or their own finished sheet — written by the route
 * *in place of* `recordQuizStage("opened")` and `recordQuizCompleted`, never
 * beside them. One command where a friend's completion is three: the verdict
 * and the length table describe how the quiz lands on the people it was made
 * for, and the person who picked the songs is not a reading of either.
 * Guarded like every key tail here, whatever the type says.
 */
export function recordQuizOwnerStage(stage: QuizOwnerStage): Promise<void> {
  if (!QUIZ_OWNER_STAGES.includes(stage)) return Promise.resolve();
  return bump(`quiz:${stage}`);
}

/**
 * One quiz of `questionCount` questions was built, or finished.
 *
 * The count is the tail of the key, so it is checked against the same bounds
 * the route's schema enforces rather than trusted: this module owns the
 * `loop:stats:` key space, and the rule for anything that becomes part of a
 * key is a guard over a closed set, whatever it was already checked against
 * upstream. An out-of-range count records nothing rather than a clamped
 * value — a clamp would file it under a length nobody chose.
 */
export function recordQuizLength(stage: QuizLengthStage, questionCount: number): Promise<void> {
  if (
    !Number.isInteger(questionCount) ||
    questionCount < QUIZ_MIN_QUESTIONS ||
    questionCount > QUIZ_MAX_QUESTIONS
  ) {
    return Promise.resolve();
  }
  return bump(`quiz_len:${stage}:${questionCount}`);
}

/**
 * A host turned a playlist into a quiz. `POST /api/quiz`, on success.
 *
 * Three facts about the quiz that was made, plus one about the one that was
 * asked for:
 *
 *   quiz:created          the funnel's first stage
 *   quiz_len:created:<n>  how long it is — the built count, which is the quiz
 *   quiz_locale:<l>       the language the host made it in
 *   quiz_clamped          the playlist had fewer usable tracks than the host
 *                         asked for, so it was built shorter than requested
 *
 * `quiz_clamped` is the one the setup page cannot see. `buildQuiz` shortens
 * silently and the panel shows the count it got, so a host who typed 50 over
 * a 30-track playlist is handed a 30-question quiz with nothing on screen
 * saying why. This counter is how often that happens; if it is a large share
 * of `created`, the panel should say so before the host shares the link.
 *
 * And one about the person, since 2026-09-30:
 *
 *   quiz_from:<source>    where they came from — a loop surface, or one of
 *                         `internal` / `external` / `none` (lib/quiz-source.ts)
 *
 * Written only when the page sent a source this build recognises, so
 * `Σ quiz_from:* ≤ quiz:created` and the gap is quizzes made by a page from
 * before this shipped, or by something that is not the page. A floor on each
 * source and never a share of `created` without saying so.
 *
 * One `Promise.all` rather than four awaits in series: the host has already
 * waited on Spotify for this response, and the marker memo is claimed before
 * its write precisely so that concurrent bumps do not each pay for it.
 */
export async function recordQuizCreated(details: {
  questionCount: number;
  requestedCount: number;
  locale: SiteLocale;
  from?: QuizSource;
  /** The kind built. Absent records no kind — a caller from before the field. */
  kind?: QuizKind;
  /** The kind asked for; a `lyric` ask built as `title` is the fall back. */
  requestedKind?: QuizKind;
}): Promise<void> {
  const writes = [
    recordQuizStage("created"),
    recordQuizLength("created", details.questionCount),
  ];
  if (isQuizKind(details.kind)) {
    writes.push(recordQuizKindStage("created", details.kind));
    if (details.requestedKind === "lyric" && details.kind === "title") {
      writes.push(bump("quiz_lyric_fallback"));
    }
  }
  // Guarded like the verdict: the value becomes the tail of a key, and the
  // locale reached the route from a request body.
  if ((SITE_LOCALES as readonly string[]).includes(details.locale)) {
    writes.push(bump(`quiz_locale:${details.locale}`));
  }
  // The same guard, for the same reason, and it is the second one this value
  // meets: the route narrows it before calling, and this module owns the key
  // space whatever its callers did. Absent or unknown records nothing — not
  // `none`, which is a fact about a referrer and would be a lie here.
  if (isQuizSource(details.from)) {
    writes.push(bump(`quiz_from:${details.from}`));
  }
  if (
    Number.isFinite(details.requestedCount) &&
    details.requestedCount > details.questionCount
  ) {
    writes.push(bump("quiz_clamped"));
  }
  await Promise.all(writes);
}

/**
 * A taker's answers were graded. `POST /api/quiz/[code]/answer`, on success.
 *
 *   quiz:completed            the funnel's last taker-side stage
 *   quiz_verdict:<bucket>     how it came out — the difficulty gauge
 *   quiz_len:completed:<n>    how long the quiz they finished was
 *
 * Counted on a replay too (a resend with the same `submissionId`), and when
 * the board was full and the row was not written: both are answer sheets that
 * were graded and shown, which is what "completed" means here. The board's
 * own row count is the number of *recorded* takers, and lives in the hash.
 */
export async function recordQuizCompleted(result: {
  questionCount: number;
  verdict: QuizVerdict;
  /** The quiz's kind, for the per-kind finish rate. Absent records none. */
  kind?: QuizKind;
}): Promise<void> {
  const writes = [
    recordQuizStage("completed"),
    recordQuizVerdict(result.verdict),
    recordQuizLength("completed", result.questionCount),
  ];
  if (isQuizKind(result.kind)) writes.push(recordQuizKindStage("completed", result.kind));
  await Promise.all(writes);
}

/**
 * One stage of the funnel, for one kind of quiz — see `QuizKindStage`.
 * Guarded on both halves: the kind reached the route from a request body
 * once, and the stage is a string however it is typed.
 */
export function recordQuizKindStage(stage: QuizKindStage, kind: QuizKind): Promise<void> {
  if (!QUIZ_KIND_STAGES.includes(stage) || !isQuizKind(kind)) return Promise.resolve();
  return bump(`quiz_kind:${stage}:${kind}`);
}

/**
 * One upstream lyrics lookup, by how it came out (`lib/lyrics.ts`). Cache
 * hits are not counted — this is what the lyrics database was asked, so
 * `unavailable` piling up is a throttled minute and `absent` is coverage.
 */
export function recordQuizLyricLookup(status: LyricStatus): Promise<void> {
  if (!LYRIC_STATUSES.includes(status)) return Promise.resolve();
  return bump(`quiz_lyric:${status}`);
}

/**
 * One tap of the guess game's "Read a lyric instead", by how it came out
 * (`GET /api/lyric`): `lyric_line:<status>`. Counted per request, cache hits
 * included — unlike `quiz_lyric:`, which is what LRCLIB was asked, this is
 * what the host was handed. The status is a key tail, so it is refused
 * unless it is one of the three.
 */
export function recordLyricLine(status: LyricStatus): Promise<void> {
  if (!LYRIC_STATUSES.includes(status)) return Promise.resolve();
  return bump(`lyric_line:${status}`);
}

/**
 * A guess-game round was revealed after a lyric line was shown on it —
 * `lyric_line_round:played`, the numerator of "did a lyric become a round"
 * over `lyric_line:found`. Sent by the page (`reportLyricLineRound` in
 * `lib/loop-client.ts`) because only the page knows the reveal happened; a
 * closed set of one so the pulse cannot open a key space.
 */
export type LyricLineRoundOutcome = "played";

export const LYRIC_LINE_ROUND_OUTCOMES: readonly LyricLineRoundOutcome[] = ["played"];

export function recordLyricLineRound(outcome: LyricLineRoundOutcome): Promise<void> {
  if (!LYRIC_LINE_ROUND_OUTCOMES.includes(outcome)) return Promise.resolve();
  return bump(`lyric_line_round:${outcome}`);
}

/**
 * A hint was served, or could not be. `GET /api/quiz/[code]/hint`, on any
 * reply that was not a refusal — a refusal is `recordQuizThrottled("hint")`.
 *
 * Keyed by the preview's own status, guarded because it is a key tail; the
 * status came from `getPreview` and not from the request, but the rule does
 * not care where a string came from. `refresh` is counted *as well as* the
 * status when the request carried `refresh=1`, so a repaired clip is one
 * `found` and one `refresh`.
 */
export async function recordQuizHint(status: PreviewStatus, refresh: boolean): Promise<void> {
  const writes: Promise<void>[] = [];
  if (HINT_STATUS_SET.has(status)) writes.push(bump(`quiz_hint:${status}`));
  if (refresh) writes.push(bump("quiz_hint:refresh"));
  await Promise.all(writes);
}

/**
 * A quiz route turned a request away at the limiter.
 *
 * The funnel counts what got through; this is what did not, per route, so a
 * `completed ÷ opened` that reads low can be told apart from a limit set too
 * tight for a room full of phones behind one address. Written only where the
 * route's own `enforceRateLimit` returned a response, so the number is exact
 * for the routes that carry it — there is no client half to lose.
 */
export function recordQuizThrottled(route: QuizThrottledRoute): Promise<void> {
  if (!QUIZ_THROTTLED_ROUTES.includes(route)) return Promise.resolve();
  return bump(`quiz_throttled:${route}`);
}

/**
 * How a completed quiz came out, bucketed.
 *
 * The distribution is the difficulty gauge: a median at or above `soulmate`
 * means the decoys are too easy to spot, and that is the trigger for spending
 * an upstream call on better ones. Guarded by `isQuizVerdict` for the reason
 * `MIXED_SUB_MODES` is: the value becomes the tail of a key.
 */
export function recordQuizVerdict(verdict: QuizVerdict): Promise<void> {
  if (!isQuizVerdict(verdict)) return Promise.resolve();
  return bump(`quiz_verdict:${verdict}`);
}
