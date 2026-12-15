/**
 * sessionStorage game payload — shared between the setup page (write)
 * and the game page (read). Pure functions, no browser APIs, so they
 * are unit-testable.
 */

import type { Track } from "@/types";
import type { PlaylistSource } from "@/lib/analytics";
import { DEFAULT_SAMPLED_PER_PLAYER } from "@/types/room";
import { isSetupSource, type SetupSource } from "@/lib/setup-source";
import { isPlayableRef } from "@/lib/playlist-ref";
import { normalizeTeams, type TeamSide } from "@/lib/teams";
import { isChallengeScore, isSeed, type ChallengeScore } from "@/lib/challenge";
import { parseDailyTag, type DailyTag } from "@/lib/daily";

export const GAME_STORAGE_KEY = "guesssong_game";

/**
 * What the host's socket is called when they haven't named themselves. It is a
 * real player name, not a sentinel — nothing keys off it, so a guest who types
 * "Host" on their phone is just another player with an unimaginative name.
 */
export const DEFAULT_HOST_NAME = "Host";

/**
 * `party` and `buzzer` are the guess game, with and without phones; `order`
 * is "put them in order" (`lib/order-game.ts`), played on `/order` with no
 * audio at all. A payload whose mode is `order` must never reach `/game`'s
 * preview prefetch — `app/game/page.tsx` redirects it before `setTracks`.
 */
export type GameMode = "party" | "buzzer" | "order";

export interface GamePlayer {
  name: string;
  score: number;
  /**
   * Which of two teams this player is on (lib/teams.ts), when the host split
   * the room. Optional and absent on every game without teams, and on every
   * payload stored before 2026-11-17. Points are still awarded per player;
   * the team totals are summed from these scores whenever they are drawn.
   */
  team?: TeamSide;
}

/** Mixed Playlist Mode metadata — how the pool was assembled. */
export interface MixedPlaylistMeta {
  contributorNames: string[];
  sampledPerPlayer: number;
}

/**
 * Buzzer Mode's handle on its Cloudflare room. Present only when mode is
 * "buzzer". The host token is a bearer secret for host-only actions (opening a
 * round, awarding points), so it lives in the host's own sessionStorage and is
 * never rendered, shared, or put in the join URL players scan.
 */
export interface BuzzerRoomHandle {
  code: string;
  hostToken: string;
  /**
   * What the host is called inside the room. They buzz like everyone else, so
   * they need a name the scoreboard can award points to — "Host" is only the
   * default, not a special case.
   */
  hostName: string;
}

export interface GamePayload {
  tracks: Track[];
  players: GamePlayer[];
  playlistName: string;
  clipDuration: number;
  totalTracks: number;
  playlistSource: PlaylistSource;
  mode: GameMode;
  mixedPlaylistMeta?: MixedPlaylistMeta;
  buzzerRoom?: BuzzerRoomHandle;
  /**
   * How the playlist got into the setup form (`lib/setup-source.ts`), carried
   * so the game page can put it on its end and leave beacons. Optional, and
   * absent rather than defaulted when unreadable: a guessed source would be
   * counted as a real one, and a game stored before it existed has none.
   */
  setupSource?: SetupSource;
  /**
   * What the link was — a playlist, an album or an artist's top ten — carried
   * so the end and leave beacons can be read by it (`game_end_kind:*`). Absent
   * on a payload stored before 2026-11-10 and on a Mixed pool; readers treat
   * absent as `playlist`, the baseline the crosses are read against.
   */
  playlistKind?: PlaylistKind;
  /**
   * The single link as `playableRefOf`'s ref — the key a solo player's best
   * is stored under (`lib/streak.ts`). Absent on a Mixed pool, on a link the
   * page could not read itself (a short link the server followed) and on a
   * payload stored before 2026-11-17: no ref is no best, never a guessed one.
   */
  playlistRef?: string;
  /**
   * The seed both shuffles drew from (`seededRandom` in lib/challenge.ts).
   * Set on every solo order game started from a single playlist, so any
   * finished one can issue a "beat my score" link (with `playlistRef`);
   * absent on every other game, which shuffles exactly as it always did.
   */
  seed?: number;
  /** Set when this game is a friend's challenge: the score it is played against. */
  challenge?: ChallengeScore;
  /**
   * The language the game's own screen speaks. Set to `"pt"` by the
   * Portuguese setup page (`app/setup-page.tsx` with `locale="pt"`) so the
   * order page (`lib/order-copy.ts`) does not switch a Brazilian host to
   * English the moment they press Start. Absent is English — every game
   * stored before 2026-11-19 and every game from `/` — and any other value
   * is repaired to absent, never a reason to reject the payload.
   */
  locale?: GameLocale;
  /**
   * Set when this game is the daily challenge (lib/daily.ts): the UTC day and
   * its number. The tracks are then the day's five, in deal order, and the
   * order page deals them as one round. Absent on every other game; a junk
   * value is dropped by `parseGamePayload` and the game still plays.
   */
  daily?: DailyTag;
}

/**
 * The non-English languages a game payload may carry. A closed set with an
 * allow-list, like `GAME_MODES`: English is the absence of the field.
 */
export type GameLocale = "pt" | "zh" | "es";

export const GAME_LOCALES: readonly GameLocale[] = ["pt", "zh", "es"];

export function isGameLocale(value: unknown): value is GameLocale {
  return typeof value === "string" && (GAME_LOCALES as readonly string[]).includes(value);
}

/**
 * What a loaded link was. The album lift (2026-10-25) had no outcome read —
 * 93 plays a day and nothing to say whether those games were any good — so
 * the artist lift (2026-11-10) carries the kind onto the payload and the
 * beacons. A closed set with an allow-list, like `GAME_MODES`, and for the
 * same reason: it becomes a key tail.
 */
export type PlaylistKind = "playlist" | "album" | "artist";

export const PLAYLIST_KINDS: readonly PlaylistKind[] = ["playlist", "album", "artist"];

export function isPlaylistKind(value: unknown): value is PlaylistKind {
  return typeof value === "string" && (PLAYLIST_KINDS as readonly string[]).includes(value);
}

const PLAYLIST_SOURCES: PlaylistSource[] = ["own", "mixed"];

function isPlaylistSource(value: unknown): value is PlaylistSource {
  return typeof value === "string" && (PLAYLIST_SOURCES as string[]).includes(value);
}

export const GAME_MODES: readonly GameMode[] = ["party", "buzzer", "order"];

/**
 * Allow-list, not a ternary. A ternary that named one mode and sent everything
 * else to "party" is what this replaced: adding a member to GameMode changed
 * behaviour without failing anywhere, so a sessionStorage round-trip quietly
 * downgraded a buzzer game into a party game. Extend GAME_MODES whenever
 * GameMode grows and this stays honest.
 *
 * The fallback is also what retires a mode safely: a game already in
 * sessionStorage under a mode that no longer exists reads back as "party" and
 * keeps playing, rather than failing to parse and dumping the host at /.
 */
export function isGameMode(value: unknown): value is GameMode {
  return typeof value === "string" && (GAME_MODES as readonly string[]).includes(value);
}

/**
 * Strip the bulky Spotify rawJson blob from a track before persisting.
 * Large playlists with rawJson can blow past the ~5MB sessionStorage cap.
 */
export function stripTrackForStorage(track: Track): Track {
  const rest = { ...track };
  delete rest.rawJson;
  return rest;
}

export interface BuildGamePayloadInput {
  tracks: Track[];
  players: GamePlayer[];
  playlistName: string;
  clipDuration: number;
  totalTracks?: number;
  playlistSource: PlaylistSource;
  mode: GameMode;
  mixedPlaylistMeta?: MixedPlaylistMeta;
  buzzerRoom?: BuzzerRoomHandle;
  setupSource?: SetupSource;
  playlistKind?: PlaylistKind;
  playlistRef?: string;
  seed?: number;
  challenge?: ChallengeScore;
  /** `gameLocaleFor(setup page's locale)`: undefined for English. */
  locale?: GameLocale;
  daily?: DailyTag;
}

/**
 * The payload's language for a setup page rendered in `setupLocale`: `"pt"`
 * from the Portuguese page, undefined (English) from every other. Takes a
 * plain string so this module does not import the setup page's copy table.
 */
export function gameLocaleFor(setupLocale: string): GameLocale | undefined {
  return isGameLocale(setupLocale) ? setupLocale : undefined;
}

export function buildGamePayload(input: BuildGamePayloadInput): GamePayload {
  return {
    tracks: input.tracks.map(stripTrackForStorage),
    players: input.players,
    playlistName: input.playlistName,
    clipDuration: input.clipDuration,
    totalTracks: input.totalTracks ?? input.tracks.length,
    playlistSource: input.playlistSource,
    mode: input.mode,
    ...(input.mixedPlaylistMeta ? { mixedPlaylistMeta: input.mixedPlaylistMeta } : {}),
    ...(input.buzzerRoom ? { buzzerRoom: input.buzzerRoom } : {}),
    ...(input.setupSource ? { setupSource: input.setupSource } : {}),
    ...(input.playlistKind ? { playlistKind: input.playlistKind } : {}),
    ...(input.playlistRef ? { playlistRef: input.playlistRef } : {}),
    ...(isSeed(input.seed) ? { seed: input.seed } : {}),
    ...(isGameLocale(input.locale) ? { locale: input.locale } : {}),
    ...(isChallengeScore(input.challenge)
      ? { challenge: { score: input.challenge.score, max: input.challenge.max } }
      : {}),
    ...dailyField(input.daily),
  };
}

/**
 * Fold the buzzer room's live roster into the scoreboard.
 *
 * Buzzer Mode has no typed-in player list — the room is the roster, so this is
 * what makes a phone that scanned in scoreable at all. Points are awarded by
 * name (`awardPoint`), so a buzzer winner who isn't in `players` silently earns
 * nothing; every name the room reports has to reach this list before the host
 * can tap "Correct".
 *
 * Two rules, both about not punishing a flaky phone:
 *
 * - **Additive only.** A player who locks their screen drops out of the room's
 *   roster, and removing them here would wipe a score they earned fairly. They
 *   keep their seat for the rest of the game.
 * - **Case-insensitive on name.** The room already refuses a second "amy" while
 *   "Amy" is connected, so two spellings are the same human reconnecting, not
 *   two players.
 *
 * Returns the original array reference when nothing is new, so calling this in
 * a `setPlayers` updater on every snapshot can't loop.
 */
export function mergeRoomRoster(players: GamePlayer[], roster: string[]): GamePlayer[] {
  const seen = new Set(players.map((p) => nameKey(p.name)));
  const additions: GamePlayer[] = [];
  for (const raw of roster) {
    const name = raw.trim();
    if (!name) continue;
    const key = nameKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    additions.push({ name, score: 0 });
  }
  return additions.length ? [...players, ...additions] : players;
}

/**
 * The one reading of "is this the same player". Scores are kept by name, so
 * every place that compares one has to agree: the roster merge above folded
 * case while the award buttons compared exactly, and a phone that capitalised
 * "amy" to "Amy" buzzed in, was told "+3 pts", and scored nothing.
 */
export function nameKey(name: string): string {
  return name.trim().toLowerCase();
}

/** The first name that appears twice under `nameKey`, or null. */
export function findDuplicateName(names: readonly string[]): string | null {
  const seen = new Set<string>();
  for (const name of names) {
    const key = nameKey(name);
    if (!key) continue;
    if (seen.has(key)) return name;
    seen.add(key);
  }
  return null;
}

/**
 * The scoreboard's own spelling of `name`, or null when nobody on it answers
 * to that name. An award goes to this, never to the spelling it arrived in
 * (a buzz carries the phone's), so the card and the row agree.
 */
export function scoreboardName(players: readonly GamePlayer[], name: string): string | null {
  const key = nameKey(name);
  return players.find((p) => nameKey(p.name) === key)?.name ?? null;
}

/**
 * Number of rounds actually played when a game ends. A round counts only
 * once its clip has started; ending during "waiting" means the current
 * round was never played. Keeps game_finished's rounds_played consistent
 * with the number of round_completed events.
 */
export function countRoundsPlayed(currentIndex: number, phase: string): number {
  return currentIndex + (phase === "waiting" ? 0 : 1);
}

/**
 * Read one entry of `tracks` back, repairing what can be repaired and dropping
 * what cannot.
 *
 * This replaces a blind `as Track[]` cast, and the cast is what took the site
 * down: the game page reads `t.artists[0]` in its preview-prefetch effect on
 * mount, so a single entry without an `artists` array threw a TypeError there,
 * and — with no error boundary anywhere in `app/` — React unmounted the whole
 * tree and Next replaced the party with "Application error: a client-side
 * exception has occurred". The host had done nothing wrong and had nothing to
 * click.
 *
 * The split between repairing and dropping follows the same rule as the
 * `GAME_MODES` / `PLAYLIST_SOURCES` guards above: a payload already sitting in
 * a host's sessionStorage must keep playing across a deploy rather than fail to
 * parse mid-party.
 *
 * - `id` and `name` are dropped when missing. Nothing can look up a clip for a
 *   track with no id, and a round with no title has no answer to reveal.
 * - `artists` and `durationMs` are repaired. An unnamed credit still plays, and
 *   `durationMs` is only ever a matching signal for lib/preview-cache.ts, so
 *   losing it costs one song's cover-detection rather than the song.
 */
function normalizeTrack(value: unknown): Track | null {
  if (typeof value !== "object" || value === null) return null;
  const t = value as Record<string, unknown>;
  if (typeof t.id !== "string" || typeof t.name !== "string") return null;

  const artists = Array.isArray(t.artists)
    ? t.artists.filter((a): a is string => typeof a === "string")
    : [];
  const contributors = Array.isArray(t.contributors)
    ? t.contributors.filter((c): c is string => typeof c === "string")
    : undefined;
  // Repaired by omission: a date that is not a string is no date, and the
  // order page already has to cope with a track that has none.
  const releaseDate = typeof t.releaseDate === "string" ? t.releaseDate : undefined;
  const releaseDatePrecision = isReleaseDatePrecision(t.releaseDatePrecision)
    ? t.releaseDatePrecision
    : undefined;

  const rest = { ...(t as unknown as Track) };
  delete rest.releaseDate;
  delete rest.releaseDatePrecision;
  delete rest.albumCompilation;
  delete rest.explicit;

  return {
    ...rest,
    id: t.id,
    name: t.name,
    artists,
    durationMs: typeof t.durationMs === "number" ? t.durationMs : 0,
    createdAt: typeof t.createdAt === "string" ? t.createdAt : "",
    ...(contributors ? { contributors } : {}),
    ...(releaseDate !== undefined ? { releaseDate } : {}),
    ...(releaseDatePrecision ? { releaseDatePrecision } : {}),
    ...(t.albumCompilation === true ? { albumCompilation: true as const } : {}),
    ...(t.explicit === true ? { explicit: true as const } : {}),
  };
}

const RELEASE_DATE_PRECISIONS: NonNullable<Track["releaseDatePrecision"]>[] = [
  "year",
  "month",
  "day",
];

function isReleaseDatePrecision(
  value: unknown
): value is NonNullable<Track["releaseDatePrecision"]> {
  return (
    typeof value === "string" && (RELEASE_DATE_PRECISIONS as string[]).includes(value)
  );
}

/**
 * Parse a raw sessionStorage string into a GamePayload.
 * Returns null when the JSON is invalid or has no usable track list.
 * Old payloads (pre playlistSource/mode) get backward-compatible defaults.
 */
export function parseGamePayload(raw: string): GamePayload | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;

  const d = data as Record<string, unknown>;
  const tracks = Array.isArray(d.tracks)
    ? d.tracks.map(normalizeTrack).filter((t): t is Track => t !== null)
    : [];
  // Teams are repaired as a whole, after the rows are: a junk side is no
  // side, and a split that leaves either team under two is no teams at all
  // (`normalizeTeams`) — never a reason to drop the payload.
  const players: GamePlayer[] = Array.isArray(d.players)
    ? normalizeTeams(
        d.players
          .filter((p): p is Record<string, unknown> => typeof p === "object" && p !== null)
          .map((p) => ({
            name: typeof p.name === "string" ? p.name : "",
            score: typeof p.score === "number" ? p.score : 0,
            team: p.team,
          }))
          .filter((p) => p.name !== "")
      )
    : [];

  const rawMeta = d.mixedPlaylistMeta as Record<string, unknown> | undefined;
  const mixedPlaylistMeta: MixedPlaylistMeta | undefined =
    rawMeta && typeof rawMeta === "object" && Array.isArray(rawMeta.contributorNames)
      ? {
          contributorNames: rawMeta.contributorNames as string[],
          sampledPerPlayer:
            typeof rawMeta.sampledPerPlayer === "number"
              ? rawMeta.sampledPerPlayer
              : DEFAULT_SAMPLED_PER_PLAYER,
        }
      : undefined;

  const rawRoom = d.buzzerRoom as Record<string, unknown> | undefined;
  const buzzerRoom: BuzzerRoomHandle | undefined =
    rawRoom &&
    typeof rawRoom === "object" &&
    typeof rawRoom.code === "string" &&
    typeof rawRoom.hostToken === "string"
      ? {
          code: rawRoom.code,
          hostToken: rawRoom.hostToken,
          // Rooms created before hostName existed round-trip as "Host" rather
          // than dropping the whole handle and stranding a live game. Blank
          // names take the same path: the room rejects an empty join outright,
          // so an unnamed host would otherwise never connect at all.
          hostName:
            typeof rawRoom.hostName === "string" && rawRoom.hostName.trim()
              ? rawRoom.hostName.trim()
              : DEFAULT_HOST_NAME,
        }
      : undefined;

  return {
    tracks,
    players,
    playlistName: typeof d.playlistName === "string" ? d.playlistName : "",
    clipDuration: typeof d.clipDuration === "number" ? d.clipDuration : 15,
    totalTracks: typeof d.totalTracks === "number" ? d.totalTracks : tracks.length,
    playlistSource: isPlaylistSource(d.playlistSource) ? d.playlistSource : "own",
    mode: isGameMode(d.mode) ? d.mode : "party",
    ...(mixedPlaylistMeta ? { mixedPlaylistMeta } : {}),
    ...(buzzerRoom ? { buzzerRoom } : {}),
    ...(isSetupSource(d.setupSource) ? { setupSource: d.setupSource } : {}),
    // Absent rather than defaulted, like the source: a stored game from
    // before the field reads as a playlist by every reader's fallback.
    ...(isPlaylistKind(d.playlistKind) ? { playlistKind: d.playlistKind } : {}),
    // Absent when unreadable, the same trade: it keys a stored best.
    ...(isPlayableRef(d.playlistRef) ? { playlistRef: d.playlistRef } : {}),
    // The challenge fields, each repaired by omission and never a reason to
    // reject: a bad seed is a game that cannot issue a challenge, a bad score
    // is a game played without one to beat — and either still plays.
    ...(isSeed(d.seed) ? { seed: d.seed } : {}),
    // Absent is English; a value outside the allow-list reads as English too.
    ...(isGameLocale(d.locale) ? { locale: d.locale } : {}),
    ...(isChallengeScore(d.challenge)
      ? { challenge: { score: d.challenge.score, max: d.challenge.max } }
      : {}),
    // The daily tag, the same trade: a bad one is dropped, the game plays on
    // as an ordinary order game (lib/daily.ts `parseDailyTag`).
    ...dailyField(d.daily),
  };
}

function dailyField(value: unknown): { daily?: DailyTag } {
  const daily = parseDailyTag(value);
  return daily ? { daily } : {};
}
