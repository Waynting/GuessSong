"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Track } from "@/types";
import { pickSpread, shuffle } from "@/lib/shuffle";
import {
  freshSeed,
  parseChallengeArrival,
  seededRandom,
  type ChallengeDeal,
} from "@/lib/challenge";
import { DEFAULT_SAMPLED_PER_PLAYER, type RoomSubmissionSummary, type RoomPoolResponse } from "@/types/room";
import { trackEvent } from "@/lib/analytics";
import { arrivedFrom } from "@/lib/loop-links";
import {
  bumpHostGameCount,
  readSessionStored,
  recallLoopRef,
  rememberLoopRef,
  removeSessionStored,
  writeSessionStored,
} from "@/lib/host-session";
import {
  AUTO_RECHECK_CODE,
  AUTO_RECHECK_DELAY_MS,
  AUTO_RECHECK_TIMEOUT_MS,
  RECHECK_HOLD_MS,
  autoRecheckAnswerStillWanted,
  autoRecheckStillWanted,
  ownSubmissionKey,
  readRecheckAnswer,
  shouldScheduleAutoRecheck,
  type RecheckAnswer,
} from "@/lib/auto-recheck";
import {
  reportDaily,
  reportGameStart,
  reportSoloListenDoor,
  reportRefusal,
  reportRefusalRecovered,
  reportStarterThemeRow,
} from "@/lib/loop-client";
import {
  DAILY_GAME_HREF,
  DAILY_PLAYLIST_ID,
  DAILY_SIZE,
  dailyNumber,
  dailySeed,
  pickDaily,
  recallDailyResult,
  utcDayKey,
  type DailyResult,
} from "@/lib/daily";
import { shareDaily } from "@/components/daily-result";
import { ORDER_COPY, orderLocaleOf } from "@/lib/order-copy";
import {
  NO_REFUSAL,
  RECOVERY_STORAGE_KEY,
  noteFailure,
  noteStart,
  parseRecovery,
  serializeRecovery,
  type RecoveryState,
} from "@/lib/refusal-recovery";
import { playerBand } from "@/lib/game-players";
import { takeSoloStep } from "@/lib/solo-party";
import {
  dealTeams,
  fitTeams,
  hasTeams,
  normalizeTeams,
  otherSide,
  removeTeamAt,
  rosterWithTeams,
  swapTeam,
  teamsOffered,
  type TeamSide,
} from "@/lib/teams";
import { currentArrival } from "@/lib/arrival";
import type { MixedSubMode, SetupSource } from "@/lib/loop-stats";
import {
  AppError,
  apiError,
  describeError,
  shouldRememberAllRejections,
  shouldRememberRejection,
  siteLocale,
  type ErrorLocale,
} from "@/lib/error-messages";
import { SETUP_COPY, setupLang, type SetupLocale } from "@/lib/setup-copy";
import {
  artistLinkNotice,
  editorialWarning,
  failureFor,
  failureOf,
  playlistHelp,
  recheckFoundLine,
  recheckOffer,
  type RecheckNote,
  type SetupFailure,
} from "@/lib/playlist-help";
import { isArtistRef, isEditorialLink, playableRefOf, playableUrlOf } from "@/lib/playlist-ref";
import { isSubmittablePlaylistLink } from "@/lib/spotify-link";
import {
  CLIP_DURATIONS,
  DEFAULT_CLIP_DURATION,
  MIXED_SAMPLE_COUNTS,
  PLAYER_NAME_MAX,
  chipsFor,
  forgetSetup,
  initialSetup,
  recallRecentPlaylists,
  recallSetup,
  rememberPlaylist,
  rememberSetup,
  type LinkSource,
  type RecentPlaylist,
  type SetupArrival,
  type SetupForm,
} from "@/lib/setup-memory";
import {
  fieldChipRow,
  soloDefaultStarter,
  starterKeyForId,
  starterPlacement,
  startersFor,
  regionFromLanguages,
  themeRowFor,
  type StarterPlaylist,
} from "@/lib/starter-playlists";
import {
  EditorialWarning,
  PlaylistChips,
  PlaylistHelpLine,
  PrivateRecheck,
  RecallNote,
  SetupAssistStyles,
} from "@/components/setup-assist";
import { useErrorLocale } from "@/lib/use-error-locale";
import { ServiceNotice } from "@/components/service-notice";
import { buildGamePayload, findDuplicateName, gameLocaleFor, isPlaylistKind, type GameMode, type PlaylistKind } from "@/lib/game-session";
import {
  DEFAULT_PLAY_STYLE,
  orderRefusal,
  usableOrderTracks,
  type PlayStyle,
} from "@/lib/order-game";
import { saveGame } from "@/lib/game-storage";
import { isBuzzerConfigured } from "@/lib/buzzer-client";
import type { OpenRoom } from "@/lib/room-client";
import { RoomPanel } from "@/components/room-panel";
import { QUIZ_SETUP_HREF, quizArrivalHref, requestedSetupMode } from "@/lib/setup-arrival";
import { SiteFooter } from "@/components/site-footer";
import { getGuide } from "@/lib/guides";
import { InstallBanner } from "@/components/install-banner";
import {
  CheckIcon,
  CalendarIcon,
  LinkIcon,
  MixIcon,
  MusicIcon,
  OrderIcon,
  SetupBackdrop,
  SetupStyles,
  SpotifyIcon,
} from "@/components/setup-chrome";
import {
  MixedPlaylistCollector,
  type MixedContribution,
} from "@/components/mixed-playlist-collector";
import { mixedRosterKey, poolContributions } from "@/lib/mixed-playlist";
import {
  SONG_COUNTS,
  MAX_SONG_COUNT,
  DEFAULT_SONG_COUNT_STATE,
  selectPreset,
  typeCustom,
  commitCustom,
  isCustomSelected,
} from "@/lib/song-count";
import { MIXED_MIN_CONTRIBUTORS, startState, type SetupMode } from "@/lib/start-status";
import { setupForWho, soloRoster, whoFromSetup, type WhoPlaying } from "@/lib/who-playing";
import { soloListenDoorDrawn } from "@/lib/solo-listen-door";

// `CLIP_DURATIONS` and `MIXED_SAMPLE_COUNTS` were declared here until the form
// started remembering itself. They are in lib/setup-memory.ts now, because
// what is read back out of storage is validated against them: with a copy in
// each file, a remembered clip length could pass the check and then match no
// pill, and the Settings line would name a length the host cannot see selected.

/**
 * How many /api/playlist loads Mixed mode has in flight at once.
 *
 * One Start click fans out to one request per contributor — up to 12 — and
 * each of those pages through a playlist against a Spotify quota shared by the
 * entire site. Firing them all simultaneously is what put three POSTs inside
 * the same second in the production logs. Two at a time keeps the wall-clock
 * respectable while giving the server-side cache a chance to be warm for the
 * later ones, which matters whenever two friends contribute the same playlist.
 */
const MIXED_FETCH_CONCURRENCY = 2;

/**
 * Promise.allSettled with a ceiling on how many run at once. Results stay in
 * input order, because the caller maps rejections back to contributor names by
 * index to build its error message.
 */
async function settleWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<PromiseSettledResult<R>[]> {
  const results: PromiseSettledResult<R>[] = new Array(items.length);
  let next = 0;

  async function run(): Promise<void> {
    while (next < items.length) {
      const index = next++;
      try {
        results[index] = { status: "fulfilled", value: await worker(items[index], index) };
      } catch (reason) {
        results[index] = { status: "rejected", reason };
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => run())
  );
  return results;
}

// Rendered on the page *and* emitted as FAQPage JSON-LD below — keep the two
// in sync, Google penalises schema that doesn't match visible content.
// The handful of guides linked from the homepage. Resolved through getGuide
// rather than retyped so the titles here cannot drift from the articles
// themselves; filtered so a retired slug costs a card instead of crashing the
// homepage. This is also the only inbound link a new guide gets from the
// highest-authority page on the site, which is what gets it crawled — so a
// newly published article is worth putting here for a while.
const HOME_GUIDES = [
  "how-to-host-a-music-quiz-night",
  "guess-the-song-game-rules",
  "best-playlists-for-a-guess-the-song-game",
  "spotify-playlist-not-working",
]
  .map((slug) => getGuide(slug))
  .filter((guide): guide is NonNullable<typeof guide> => Boolean(guide));

/**
 * The three choices of "Who's playing?", in the order a visitor reads them:
 * the one most first visits are (alone) first. The title says who it is for;
 * the line under the row, for the chosen one only, says what happens. Both
 * are in lib/setup-copy.ts (`who`), per language; the solo line is
 * ORDER_BLURB there, the game described once with the fold's pill.
 */
const WHO_ROWS: { who: WhoPlaying; icon: React.ReactNode }[] = [
  { who: "solo", icon: <OrderIcon /> },
  { who: "group", icon: <MusicIcon /> },
  { who: "mixed", icon: <MixIcon /> },
];

// The FAQ is `copy.faqs` (lib/setup-copy.ts): rendered on the page *and*
// emitted as FAQPage JSON-LD below from the same array, so the two cannot
// drift. Google penalises schema that doesn't match visible content.

// `SetupMode` and `MixedSubMode` are imported rather than redeclared here.
// `MixedSubMode` was a local copy with the same two members until the KV
// counters started keying off it, and a second copy of a union whose members
// become part of a key is the shape that drifts silently: the toggle would
// keep working, the counter would keep counting, and they would be counting
// different things. Same reason `lib/loop-links.ts` declares its surfaces
// once. `SetupMode` moved to `lib/start-status.ts` with the Start button's
// ladder, which is typed by it.

/**
 * The setup page, in one of the languages lib/setup-copy.ts ships. Rendered
 * by `app/page.tsx` (`en`) and by `app/pt/page.tsx` (`pt`), which
 * `middleware.ts` rewrites `/` to for a reader whose top Accept-Language is
 * Portuguese. Both are prerendered; the language is a prop, never a read of
 * `navigator` during render, so neither hydrates against a different string.
 */
export function SetupPage({ locale: pageLocale }: { locale: SetupLocale }) {
  const copy = SETUP_COPY[pageLocale];
  const router = useRouter();
  const [setupMode, setSetupMode] = useState<SetupMode>("single");
  const [playlistUrl, setPlaylistUrl] = useState("");
  /**
   * How the link in the field got there. Every path that writes the field
   * writes this beside it — typing, the restore, a chip, the share target —
   * and the game that starts reports whichever was last (`setup_source`). It
   * is state about the *field*, which is why typing one character over a
   * restored link makes it `typed`: the host has taken the link over.
   */
  const [linkSource, setLinkSource] = useState<LinkSource>("typed");
  /** The link a one-tap solo Start has put in the field and is waiting to start on. */
  const pendingSoloStartRef = useRef<string | null>(null);
  const [players, setPlayers] = useState<string[]>(["", ""]);
  // "Split into two teams" (lib/teams.ts): the switch, and each roster row's
  // side, parallel to `players`. Offered from four typed names, turned off
  // when the count drops under that, and not remembered across visits —
  // the side list is only meaningful beside the names it was dealt over.
  const [teamsOn, setTeamsOn] = useState(false);
  const [playerTeams, setPlayerTeams] = useState<TeamSide[]>([]);
  const [clipDuration, setClipDuration] = useState(DEFAULT_CLIP_DURATION);
  // Selected count + the custom field's text, moved together so the transitions
  // between them stay in lib/song-count.ts where the suite can reach them.
  const [songCount, setSongCount] = useState(DEFAULT_SONG_COUNT_STATE);
  // Buzzer Mode is opt-in per game, and only offered when the deployment has a
  // Worker to talk to — no point showing a toggle that can only fail.
  const [buzzerEnabled, setBuzzerEnabled] = useState(false);
  // How tonight is played: guess the song from a clip, or put four songs in
  // order of release year with no audio at all. The second has its own page
  // (`/order`) and no use for the clip length, which the form hides while it
  // is picked; the buzzer stays, and there puts the cards on every phone.
  // The rules are in lib/order-game.ts and lib/order-phone.ts.
  const [playStyle, setPlayStyle] = useState<PlayStyle>(DEFAULT_PLAY_STYLE);
  // The answer to "Who's playing?" (lib/who-playing.ts). Derived from every
  // restore rather than stored; set by the three rows, and by nothing else.
  const [who, setWho] = useState<WhoPlaying>("group");
  // One room, opened BEFORE the game starts so players have time to scan in,
  // and carrying whichever backends the chosen modes need. Null until the host
  // opens it, and never opened at all for the flows that need no phones.
  const [openedRoom, setOpenedRoom] = useState<OpenRoom | null>(null);
  const [buzzerPlayerCount, setBuzzerPlayerCount] = useState(0);
  const [mixedContributions, setMixedContributions] = useState<MixedContribution[]>([]);
  const [sampledPerPlayer, setSampledPerPlayer] = useState(DEFAULT_SAMPLED_PER_PLAYER);
  const [mixedSubMode, setMixedSubMode] = useState<MixedSubMode>("room");
  const [roomSubmissions, setRoomSubmissions] = useState<RoomSubmissionSummary[]>([]);
  const [roomStarting, setRoomStarting] = useState(false);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // The sentence and the code it came from, together. The code is what lets
  // the box say what to do next; see `SetupFailure` in lib/playlist-help.ts.
  const [failure, setFailure] = useState<SetupFailure | null>(null);
  // The private refusal's "try again" (lib/playlist-help.ts `recheckOffer`) is in flight.
  const [rechecking, setRechecking] = useState(false);
  // The line under the two buttons — what the last check did (RecheckNote).
  // Keyed by the link it is about, so it never speaks for a link the host has
  // since typed over it.
  const [recheckNote, setRecheckNote] = useState<{ note: RecheckNote; key: string } | null>(null);
  // Until when the recheck button counts down, and for which link: set by
  // every answer about a private link that a request brought back, so the
  // next press is one Spotify hears (RECHECK_HOLD_MS in lib/auto-recheck.ts).
  const [recheckHold, setRecheckHold] = useState<{ key: string; until: number } | null>(null);
  // The submission key a check found public, so "press Start" shows for that
  // link only and goes the moment the field holds another.
  const [recheckFoundKey, setRecheckFoundKey] = useState<string | null>(null);
  // The page's own recheck, half a minute after a private refusal
  // (lib/auto-recheck.ts): which link it was for.
  const autoRecheckForRef = useRef<string | null>(null);
  const autoRecheckTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoRecheckVisibleRef = useRef<(() => void) | null>(null);
  // Both empty until the mount effect has read storage: the page is
  // prerendered, and the server has no idea what this device remembers.
  const [recentPlaylists, setRecentPlaylists] = useState<RecentPlaylist[]>([]);
  const [recalled, setRecalled] = useState(false);
  // A friend's "beat my score" link, read off the URL on arrival
  // (lib/challenge.ts). It applies only while the form still describes it —
  // its playlist in the field, "Just me", the order game — see `challengeFor`.
  const [challenge, setChallenge] = useState<ChallengeDeal | null>(null);
  /**
   * What the URL asked for on arrival. Kept because "Start fresh" means the
   * form this visit would have opened on had the device remembered nothing —
   * so a fresh start on `/?mode=mixed` stays on Mixed, and one on a shared
   * `?playlist=` keeps the link that was just shared.
   */
  const arrivalRef = useRef<SetupArrival>({ sharedUrl: null, requestedMode: null });
  const [mounted, setMounted] = useState(false);
  // Clip length, song count and the buzzer sit behind one summary line. Every
  // one of them has a default most hosts never touch, and laid out flat they
  // were three rows of pills between the playlist and the Start button.
  const [showSettings, setShowSettings] = useState(false);
  // Errors follow the device's language (lib/use-error-locale.ts), except on
  // the Portuguese page: whoever is reading it is reading Portuguese.
  const deviceLocale = useErrorLocale();
  const locale: ErrorLocale = pageLocale === "pt" ? "pt" : deviceLocale;
  const firstInputRef = useRef<HTMLInputElement>(null);
  // The daily challenge (lib/daily.ts). Everything about it is read after
  // mount — the UTC day comes from this device's clock and the result from
  // its storage, and `/` is prerendered — so the card is drawn only once
  // `dailyDay` is set. Null before day #1, and then no card is drawn.
  const [dailyDay, setDailyDay] = useState<string | null>(null);
  const [dailyDone, setDailyDone] = useState<DailyResult | null>(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError] = useState<string | null>(null);
  const [dailyCopied, setDailyCopied] = useState(false);
  // Arrived from someone's grid (`/?ref=daily`): the card is scrolled to and
  // lit once. Read in the mount effect, with the rest of the query.
  const [dailyArrived, setDailyArrived] = useState(false);
  const dailyCardRef = useRef<HTMLDivElement>(null);
  const dailyNo = dailyDay ? dailyNumber(dailyDay) : null;
  // Not drawn for a friend who arrived on a challenge link: "Today's
  // challenge" beside "beat your friend's score" is two challenges on one
  // screen. `challenge` is set in the same mount effect as `mounted`.
  const dailyDrawn = mounted && !challenge && dailyNo !== null;
  // `daily:shown` for the startable card, `daily:repeat_view` for the "done
  // today" one — exclusive, once per page load, so `shown` is the denominator
  // `started` is read against.
  const dailyReportedRef = useRef(false);
  useEffect(() => {
    if (!dailyDrawn || dailyReportedRef.current) return;
    dailyReportedRef.current = true;
    reportDaily(dailyDone ? "repeat_view" : "shown");
  }, [dailyDrawn, dailyDone]);
  useEffect(() => {
    if (dailyDrawn && dailyArrived) dailyCardRef.current?.scrollIntoView({ block: "center" });
  }, [dailyDrawn, dailyArrived]);
  useEffect(() => {
    if (!dailyCopied) return;
    const t = setTimeout(() => setDailyCopied(false), 2000);
    return () => clearTimeout(t);
  }, [dailyCopied]);

  /**
   * The last submission that failed in a way the submission itself determines,
   * and the sentence the host was shown for it.
   *
   * Start is already disabled while a load is in flight, but a refused playlist
   * comes back from the negative cache in about 100ms, so the button re-enables
   * between mashes and every extra tap is another billed invocation that can
   * only replay the same refusal. Keyed on what was submitted — the URL for a
   * single playlist, the whole roster for a mix — so changing it needs no
   * explicit reset: the key simply stops matching.
   *
   * One ref rather than one per mode: the modes share a Start button, and a
   * host who switches mode has changed the question, so losing the other
   * mode's memo costs at most one request.
   *
   * It holds the whole failure, code included, so the replay is the same box
   * with the same help under it. Holding the sentence alone would make the
   * second press of Start the one that loses the link to the guide.
   */
  const lastRejectedRef = useRef<{ key: string; failure: SetupFailure } | null>(null);
  /**
   * A QR room's pool, once fetched. `GET /api/room/[code]/pool` consumes the
   * room before it answers, so a pool the order game refuses cannot be
   * fetched twice — the host who switches back to Guess the song and presses
   * Start again would be told the room had already started, and every
   * friend's playlist would be gone. Kept here by room code and reused; a
   * new room replaces it (`resetRoom`).
   */
  const roomPoolRef = useRef<{ code: string; data: RoomPoolResponse } | null>(null);
  // The Mixed nudge: counted once per page load when first drawn, and its tap
  // remembered so a Mixed start from this page can be credited to it.
  // Whether this tab showed a permanent refusal, and whether a game started
  // after it — carried across a reload, read back in the mount effect. See
  // lib/refusal-recovery.ts.
  const recoveryRef = useRef<RecoveryState>(NO_REFUSAL);

  function setRecovery(state: RecoveryState) {
    recoveryRef.current = state;
    const raw = serializeRecovery(state);
    if (raw) writeSessionStored(RECOVERY_STORAGE_KEY, raw);
    else removeSessionStored(RECOVERY_STORAGE_KEY);
  }

  /** Every failure the host is shown goes through here. */
  function showFailure(failed: SetupFailure) {
    setFailure(failed);
    const noted = noteFailure(recoveryRef.current, failed.code);
    if (noted.state !== recoveryRef.current) setRecovery(noted.state);
    if (noted.report) reportRefusal(noted.report);
  }

  // What the automatic recheck reads when its timer fires, half a minute after
  // the render that scheduled it: the field, the in-flight flag and the form
  // as they are then, not as they were.
  const playlistUrlRef = useRef(playlistUrl);
  const loadingRef = useRef(loading);
  const singleModeRef = useRef(setupMode === "single");
  // Whether the private refusal is what the box shows now — a roster error
  // raised since then is not the refusal the check was scheduled for.
  const refusalShownRef = useRef(false);
  useEffect(() => {
    playlistUrlRef.current = playlistUrl;
    loadingRef.current = loading;
    singleModeRef.current = setupMode === "single";
    refusalShownRef.current = failure?.code === AUTO_RECHECK_CODE;
  });

  /** The timer and the hidden-tab listener, gone. Shared by cancel and unmount. */
  function releaseAutoRecheck(): boolean {
    const pending = Boolean(autoRecheckTimerRef.current || autoRecheckVisibleRef.current);
    if (autoRecheckTimerRef.current) clearTimeout(autoRecheckTimerRef.current);
    autoRecheckTimerRef.current = null;
    if (autoRecheckVisibleRef.current) {
      document.removeEventListener("visibilitychange", autoRecheckVisibleRef.current);
      autoRecheckVisibleRef.current = null;
    }
    return pending;
  }
  useEffect(() => {
    return () => {
      releaseAutoRecheck();
    };
  }, []);

  // The device's region, for the order of a "Pick a theme" row only
  // (lib/starter-playlists.ts, themeRowFor). Read here and not in the
  // initialiser — `/` is prerendered — and from the browser, not the
  // request's country, which would make `/` dynamic. Null until then, and
  // null orders the row as listed.
  const [themeRegion, setThemeRegion] = useState<string | null>(null);
  useEffect(() => {
    try {
      setThemeRegion(regionFromLanguages(navigator.languages?.length ? navigator.languages : [navigator.language]));
    } catch {
      // No navigator worth reading: the list's own order.
    }
  }, []);
  // One `starter_theme_row:shown:<style>` per page load per style, never per render.
  const themeRowReportedRef = useRef<Set<string>>(new Set());

  /** Drop a scheduled automatic recheck: the host has done something first. */
  function cancelAutoRecheck() {
    // The link keeps its key: what cancels a check is a request of the host's
    // own, and that request is its link's one extra ask. Clearing it here let
    // "the button, then a Start the memo answers" schedule a second automatic
    // call for a link the host had just rechecked by hand. The key is given
    // back only where nothing asked: a check dropped unsent (`fire`), or a
    // button press our cache answered (`notAsked`, in handleStart's catch).
    releaseAutoRecheck();
    setRecheckNote((n) => (n?.note === "pending" ? null : n));
  }

  // What the one room has to do, given the modes picked above. Pass-the-phone
  // with the buzzer off needs no room at all, and never opens one.
  const collectsPlaylists = setupMode === "mixed" && mixedSubMode === "room";
  const needsRoom = collectsPlaylists || buzzerEnabled;

  const isOrder = playStyle === "order";
  /** The stored payload's mode for the game about to start, and the page that plays it. */
  const gameMode = (hasBuzzerRoom: boolean): GameMode =>
    isOrder ? "order" : hasBuzzerRoom ? "buzzer" : "party";
  const gameHref = isOrder ? "/order" : "/game";

  /**
   * The one way the play style changes. The buzzer and its room survive it:
   * with the order game, a buzzer room is what puts the cards on every phone
   * (lib/order-phone.ts), and phones already scanned in stay in.
   */
  function choosePlayStyle(style: PlayStyle) {
    setPlayStyle(style);
  }

  function addMixedContribution(c: MixedContribution) {
    setMixedContributions((prev) => [...prev, c]);
  }

  function removeMixedContribution(idx: number) {
    setMixedContributions((prev) => prev.filter((_, i) => i !== idx));
  }

  /**
   * Discard a room whose jobs no longer match the chosen modes. Switching from
   * Mixed·QR to Single after opening a room would otherwise leave a mailbox
   * handle around that the new mode never reads, and — worse in the other
   * direction — a buzzer-only room in a mixed game whose code has no mailbox
   * behind it, so every scan lands on a form that cannot submit.
   */
  function resetRoom() {
    roomPoolRef.current = null;
    setOpenedRoom(null);
    setRoomSubmissions([]);
    setBuzzerPlayerCount(0);
    setRoomError(null);
  }

  /** The one way the mode link and the card header change the mode. */
  function chooseMode(mode: SetupMode) {
    setSetupMode(mode);
    resetRoom();
  }

  /**
   * A tap on one of the "Who's playing?" rows. Someone alone gets no buzzer:
   * the room it opens is for other phones, and with nobody else there is
   * nothing for it to do but sit in the settings line reading "Phones off".
   */
  function chooseWho(next: WhoPlaying) {
    if (next === who) return;
    const set = setupForWho(next, who);
    if (set.setupMode !== setupMode) chooseMode(set.setupMode);
    if (set.playStyle) choosePlayStyle(set.playStyle);
    if (next === "solo" && buzzerEnabled) {
      setBuzzerEnabled(false);
      resetRoom();
    }
    setWho(next);
  }

  // The "hear the songs instead" fake door under "Just me"
  // (lib/solo-listen-door.ts): counted once when first drawn and once on its
  // first tap, per page load. Drawn only once mounted, because the row a
  // restore lands on is not known before the mount effect has read storage.
  const soloListenShownRef = useRef(false);
  const soloListenTappedRef = useRef(false);
  const [soloListenOpen, setSoloListenOpen] = useState(false);
  const soloListenDrawn = mounted && soloListenDoorDrawn({ who, singleMode: setupMode === "single" });
  useEffect(() => {
    if (!soloListenDrawn || soloListenShownRef.current) return;
    soloListenShownRef.current = true;
    reportSoloListenDoor("shown");
  }, [soloListenDrawn]);
  function openSoloListenDoor() {
    setSoloListenOpen(true);
    if (soloListenTappedRef.current) return;
    soloListenTappedRef.current = true;
    reportSoloListenDoor("tapped");
  }

  /**
   * Put a whole form on screen: the restore on arrival, and "Start fresh".
   * What the form *is* gets decided by `initialSetup` in lib/setup-memory.ts,
   * where the suite can reach it; this is only the wiring.
   *
   * The buzzer is the one field checked again here. It is remembered as a
   * switch, and whether the switch exists is a property of the deployment:
   * restoring "on" where `NEXT_PUBLIC_BUZZER_WS_URL` has since been unset
   * would hide the roster behind a room that can never open, with the toggle
   * that turns it back off hidden too.
   */
  const applySetup = useCallback((form: SetupForm) => {
    setSetupMode(form.setupMode);
    setMixedSubMode(form.mixedSubMode);
    setPlaylistUrl(form.playlistUrl);
    setLinkSource(form.linkSource);
    setPlayers(form.players);
    setTeamsOn(false);
    setPlayerTeams([]);
    setClipDuration(form.clipDuration);
    setSongCount(form.songCount);
    setSampledPerPlayer(form.sampledPerPlayer);
    setPlayStyle(form.playStyle);
    setWho(whoFromSetup(form));
    setBuzzerEnabled(form.buzzer && isBuzzerConfigured());
  }, []);

  /**
   * Forget what this device remembered and put the form back to what this
   * visit would have opened on without it.
   *
   * Withheld while a room is open (see where it renders): it can turn the
   * buzzer off, and a room with phones already in it is not something a link
   * this small should be able to throw away.
   */
  function startFresh() {
    forgetSetup();
    resetRoom();
    applySetup(initialSetup(arrivalRef.current, null));
    setRecentPlaylists([]);
    setRecalled(false);
    setFailure(null);
    lastRejectedRef.current = null;
  }

  /**
   * A chip was tapped. The field takes the playlist's canonical address, and
   * the error on screen goes with the link it was about — the host has just
   * done what the box told them to.
   */
  function pickPlaylist(id: string, source: LinkSource) {
    setPlaylistUrl(playableUrlOf(id));
    setLinkSource(source);
    setFailure(null);
  }

  async function handleRoomStart() {
    if (!openedRoom?.playlistHostToken) return;
    setRoomError(null);
    setRoomStarting(true);
    try {
      // The pool is consumed by the request that fetches it, so a pool this
      // page already holds for this room is reused — see `roomPoolRef`.
      let data: RoomPoolResponse;
      const held = roomPoolRef.current;
      if (held && held.code === openedRoom.code) {
        data = held.data;
      } else {
        const res = await fetch(
          `/api/room/${openedRoom.code}/pool?sampledPerPlayer=${sampledPerPlayer}`,
          { headers: { "x-host-token": openedRoom.playlistHostToken } }
        );
        const body: RoomPoolResponse & { error?: string } = await res.json();
        if (!res.ok) throw apiError(body, "room_start_failed");
        data = body;
        roomPoolRef.current = { code: openedRoom.code, data };
      }

      // Already open, and sharing this room's single code — the host claimed the
      // Durable Object before the code was ever shown, so there was nothing for
      // a guest to race for. See lib/room-client.ts. In the order game the
      // handle is what puts the cards on every phone.
      // And only while the toggle says so: the settings can switch the
      // buzzer off and keep a mailbox room whose handle is still on it.
      const room = !buzzerEnabled ? undefined : openedRoom.buzzer;
      // The order game deals only dated, non-compilation songs. A pool that
      // deals no round is refused here, before anything is stored or counted;
      // the pool is held above, so the host can switch style and start again.
      const refusal = isOrder ? orderRefusal(data.tracks) : null;
      if (refusal) throw new AppError(refusal);
      const tracks = isOrder ? usableOrderTracks(data.tracks) : data.tracks;

      const payload = buildGamePayload({
        tracks,
        players: data.players.map((name) => ({ name, score: 0 })),
        playlistName: `${data.players.length}-Player Mix`,
        clipDuration,
        totalTracks: tracks.length,
        playlistSource: "mixed",
        mode: gameMode(Boolean(room)),
        // The game's own screen speaks the setup page's language (lib/order-copy.ts).
        locale: gameLocaleFor(pageLocale),
        setupSource: setupSourceFor(true),
        mixedPlaylistMeta: {
          contributorNames: data.players,
          sampledPerPlayer: data.sampledPerPlayer,
        },
        ...(room ? { buzzerRoom: room } : {}),
      });
      // A browser that refuses to store this has not refused the playlist, and
      // must not be told it did. See lib/game-storage.ts.
      if (!saveGame(payload)) throw new AppError("storage_blocked");
      trackEvent("game_started", {
        player_count: data.players.length,
        clip_duration: clipDuration,
        song_count: tracks.length,
        playlist_source: "mixed",
        game_mode: gameMode(Boolean(room)),
        ...recordHostedStart("room", gameMode(Boolean(room)), data.players.length),
      });
      trackEvent("room_started", {
        contributor_count: data.players.length,
        unique_tracks: data.tracks.length,
      });
      // The switches and the settings, and nothing about who was in the room:
      // those names came off other people's phones. See lib/setup-memory.ts.
      rememberSetup({
        mode: "mixed",
        mixedSubMode: "room",
        sampledPerPlayer,
        clipDuration,
        buzzer: Boolean(room),
        playStyle,
      });
      router.push(gameHref);
    } catch (e: unknown) {
      // The last step of the room funnel, and the one where a full room can still
      // end in no game at all — every playlist submitted and the pool refused.
      trackEvent("room_start_failed", { contributor_count: roomSubmissions.length });
      setRoomError(describeError(e, locale, "room_start_failed"));
    } finally {
      setRoomStarting(false);
    }
  }

  useEffect(() => {
    setMounted(true);
    // A refusal shown in this tab before a reload is still this host's — the
    // reload is how most of them come back after changing the playlist.
    recoveryRef.current = parseRecovery(readSessionStored(RECOVERY_STORAGE_KEY));
    // Read straight off `window.location`, not `useSearchParams`. This page is
    // a client component that is still statically prerendered — it carries the
    // FAQ structured data and takes essentially all of the site's traffic — and
    // an unsuspended `useSearchParams` would either fail the build or opt the
    // whole page out of prerendering. There is no Suspense boundary anywhere in
    // this app, and this is not the page to introduce one on.
    const query = new URLSearchParams(window.location.search);

    // Attribution from /r/[surface]. Stored rather than used immediately: the
    // person who just followed a call to action at someone else's party is not
    // about to host one tonight, so the game this credits is weeks away.
    const ref = query.get("ref");
    if (ref) rememberLoopRef(ref);
    // The daily card's day and this device's result for it (lib/daily.ts).
    const today = utcDayKey();
    setDailyDay(today);
    setDailyDone(recallDailyResult(today));
    setDailyArrived(ref === "daily");

    // A link that asked for the quiz. `/?mode=quiz` was how the content pages
    // reached it while the quiz was a mode of this form, and `/?ref=quiz_result`
    // was the loop's warm arm landing here; both sit in old chats and cached
    // pages, so they are honoured with a redirect to the page the quiz has now.
    // The rule is in lib/setup-arrival.ts, and it is null for every other arrival.
    if (requestedSetupMode(query) === "quiz") {
      window.location.replace(quizArrivalHref(query));
      return;
    }

    // Everything else that fills the form on arrival, in one place: the share
    // target's `?playlist=` (/share → /?playlist=...), a `?mode=mixed` link,
    // and what this device remembers from its last game. Which of them wins
    // where they disagree is `initialSetup`'s rule, not this effect's — the
    // URL outranks the memory, both times.
    //
    // In an effect and not in the `useState` initialisers, for the reason the
    // query is: this page is prerendered, the server knows none of it, and a
    // first render that differed from the server's is a hydration mismatch on
    // the page that takes nearly all of the site's traffic.
    // A challenge link from /r/challenge: re-validated here as well as there,
    // because `/?challenge=` is a public URL like `/?ref=` is.
    const arrivedChallenge = parseChallengeArrival(query);
    setChallenge(arrivedChallenge);
    const arrival: SetupArrival = {
      sharedUrl: query.get("playlist"),
      requestedMode: requestedSetupMode(query),
      challenge: arrivedChallenge,
    };
    arrivalRef.current = arrival;
    const remembered = recallSetup();
    applySetup(initialSetup(arrival, remembered));
    setRecalled(remembered !== null);
    setRecentPlaylists(chipsFor(recallRecentPlaylists(), remembered));
  }, [applySetup]);

  /**
   * How the playlist got into the form, for a game about to start. One rule
   * for the two places that need it — `recordHostedStart`, for the start
   * beacon, and the payload, which carries it to the game page's end and
   * leave beacons — so the start and the outcome cannot file one game under
   * two sources.
   */
  function setupSourceFor(mixed: boolean): SetupSource {
    return mixed ? "mixed" : linkSource;
  }

  /**
   * Everything a hosted start owes the funnel, in one place.
   *
   * Called by the three paths that begin a real party — own playlist, mixed
   * pool, and the room variant. Any future path that is one person trying the
   * app rather than hosting for a room must stay out of it: counting those
   * would inflate the single number that answers whether anyone comes back.
   *
   * Has side effects: it advances the device's game counter and beacons the
   * new index to `/api/pulse`, which is the only path by which that number
   * reaches `npm run stats`. GA4 gets the same value as a param below.
   *
   * `mixed` names which route collected the playlists, and the two mixed
   * callers must pass it. It is the only way either of them appears in KV at
   * all: the `join_submitted` surface is rendered by `/j/[code]`, but
   * `roomJoinUrl` sends players to `/buzz/[code]` as soon as the buzzer is on,
   * and the phone route never shows a join page to anybody. Both were therefore
   * invisible to every counter, which is not the same as unused — and a
   * question `npm run stats` cannot answer is one nobody will answer.
   *
   * The setup source is derived here rather than passed, so the three callers
   * cannot disagree about it: a mixed game is `mixed` because it has no single
   * link, and every other game is however the link in the field got there.
   *
   * `mode` is which game is starting — the payload's `GameMode` — and is
   * passed rather than read from state so the beacon and the payload cannot
   * disagree; it is what lets `npm run stats` split the three games apart.
   *
   * `playerCount` is the same figure GA4's `player_count` gets, passed by each
   * caller beside it so the two cannot disagree; it goes out as a band.
   */
  function recordHostedStart(
    mixed: MixedSubMode | undefined,
    mode: GameMode,
    playerCount: number,
    /** What the single link was (the response's `playlistKind`); a Mixed pool has none. */
    playlistKind?: PlaylistKind,
    /** Whether the stored roster is split into two teams (`hasTeams` on the payload's players). */
    teams?: boolean,
    /** A friend's challenge game (lib/challenge.ts); the server checks it is an order game of one. */
    challengeGame?: boolean,
    /**
     * The daily challenge (lib/daily.ts). Its list is ours, so its source is
     * `starter`; it carries no starter key, because the field did not hold
     * the link and `host_setup_starter:decades` is a read of the chip's list
     * being picked — the daily game has its own funnel (`daily:*`).
     */
    dailyGame?: boolean
  ) {
    const hostGameIndex = bumpHostGameCount();
    const setupSource: SetupSource = dailyGame ? "starter" : setupSourceFor(Boolean(mixed));
    // Which starter list, if the link in the field is one of ours — by any
    // route (a recent chip, a restored link), and only on a single-playlist
    // start: a Mixed room's start can still see a starter id sitting in the
    // single form's field, and that game was not played from it.
    const starter = mixed === undefined && !dailyGame ? starterKeyForId(currentPlaylistId) : null;
    const players = playerBand(playerCount);
    // This device's first solo game, or its first party after one — the
    // question "does a solo try come back as a party" (lib/solo-party.ts).
    // Never throws: its storage goes through lib/host-session.ts's guards.
    const soloStep = takeSoloStep(players);
    reportGameStart(hostGameIndex, {
      mixed,
      source: setupSource,
      mode,
      players,
      from: currentArrival(),
      ...(starter ? { starter } : {}),
      ...(playlistKind ? { playlistKind } : {}),
      ...(soloStep ? { soloStep } : {}),
      ...(teams ? { teams: true } : {}),
      ...(challengeGame ? { challenge: true as const } : {}),
      // Only from the Portuguese page (`host_locale:pt`): how many games the
      // translation hosts. English sends nothing — it is every other game.
      ...(pageLocale === "pt" ? { locale: pageLocale } : {}),
    });
    const recovery = noteStart(recoveryRef.current, setupSource);
    if (recovery.state !== recoveryRef.current) setRecovery(recovery.state);
    if (recovery.report) reportRefusalRecovered(recovery.report.topic, recovery.report.via);
    return {
      host_game_index: hostGameIndex,
      arrived_from: arrivedFrom(recallLoopRef()),
      setup_source: setupSource,
      ...(starter ? { starter_key: starter } : {}),
    };
  }

  // Cosmetic only — the green check. Start is never gated on it: this form
  // and `/quiz` are the only ones that send a wrong link to the server, which
  // is what makes `playlist_invalid:*` countable (lib/spotify-link.ts).
  const isValidSpotifyUrl = isSubmittablePlaylistLink(playlistUrl);
  // The id begins `37i9`, which is the question the server asks before it
  // refuses — not "those four characters are somewhere in the text". See
  // lib/playlist-ref.ts.
  const isEditorial = isEditorialLink(playlistUrl);
  // Which playlist (or album) the field holds, for the chip that names it.
  const currentPlaylistId = playableRefOf(playlistUrl);
  // An artist page in the field: the status line under it says what will play.
  const isArtist = isArtistRef(currentPlaylistId);
  // A one-player order game from a single link: the game that draws a seed,
  // and so the one that can issue or answer a challenge (lib/challenge.ts).
  const soloOrder = isOrder && who === "solo" && setupMode === "single";
  // The arrived challenge, while the form still describes it. A host who
  // swapped the playlist or picked a room is playing something else.
  const challengeFor = soloOrder && challenge && challenge.ref === currentPlaylistId ? challenge : null;

  function addPlayer() {
    setPlayers((p) => [...p, ""]);
  }

  /** Under four typed names the switch hides, and teams go off with it. */
  function dropTeamsBelowMinimum(rows: string[]) {
    if (!teamsOffered(rows.filter((r) => r.trim()).length)) setTeamsOn(false);
  }

  function removePlayer(idx: number) {
    const next = players.filter((_, i) => i !== idx);
    setPlayers(next);
    setPlayerTeams((t) => removeTeamAt(fitTeams(t, players.length), idx));
    dropTeamsBelowMinimum(next);
  }

  function updatePlayer(idx: number, val: string) {
    const next = players.map((v, i) => (i === idx ? val : v));
    setPlayers(next);
    dropTeamsBelowMinimum(next);
  }

  /** The switch: on deals A, B, A, B over the typed names. */
  function toggleTeams() {
    if (teamsOn) {
      setTeamsOn(false);
      return;
    }
    setPlayerTeams(dealTeams(players));
    setTeamsOn(true);
  }

  function swapPlayerTeam(idx: number) {
    setPlayerTeams((t) => swapTeam(fitTeams(t, players.length), idx));
  }

  // Teams live on the typed roster only — the one the host can see. A buzzer
  // room names itself from the phones, "Just me" has one name, and Mixed
  // takes its roster from the contributors, so none of those offers the
  // switch, and a switch left on behind them is not applied.
  const typedPlayerCount = players.filter((p) => p.trim()).length;
  const teamsVisible = teamsOffered(typedPlayerCount);
  const teamsActive =
    teamsOn && teamsVisible && setupMode === "single" && !buzzerEnabled && who !== "solo";
  const rowTeams = fitTeams(playerTeams, players.length);
  // A swap that leaves a side under two is played without teams (the start
  // runs `normalizeTeams`), so the switch says so before Start does it.
  const teamsHold = teamsActive && hasTeams(normalizeTeams(rosterWithTeams(players, rowTeams)));

  /**
   * `recheck` is the private refusal's button: the same link asked again past
   * both memos — the page's own and the server's cached 404. Start never sends
   * it, so a mashed Start still costs no request. The page's own recheck is
   * not this function: it only asks (`runAutoRecheck`), and never starts a game.
   */
  async function handleStart(opts?: { recheck?: boolean }) {
    const recheck = opts?.recheck === true;
    // A Start the memo will answer sends nothing, so it leaves a pending check
    // (and its note) alone: that host pressed the wrong button after changing
    // the setting, and is exactly who the check is for. lib/auto-recheck.ts.
    const memoWillAnswer =
      !recheck && lastRejectedRef.current?.key === ownSubmissionKey(playlistUrl);
    if (!memoWillAnswer) {
      cancelAutoRecheck();
      setRecheckNote(null);
    }
    setFailure(null);
    setRecheckFoundKey(null);
    // "Just me" shows no roster, so it never starts on one: the one name the
    // form still holds, or SOLO_DEFAULT_NAME.
    const roster = who === "solo" ? soloRoster(players) : players;
    const validPlayers = roster.filter((p) => p.trim());
    if (!playlistUrl.trim()) {
      setFailure(failureFor("playlist_url_required", locale));
      return;
    }
    // Buzzer Mode has no manual roster to check — players name themselves as
    // they scan in, and the scoreboard fills from the room. Blocking on an
    // empty list here would make "Start Game" unreachable in the exact mode
    // that hides the list.
    if (!buzzerEnabled && validPlayers.length < 1) {
      setFailure(failureFor("players_required", locale));
      return;
    }
    // Scores are kept by name, so "Alex" and "alex" would score as one row.
    if (!buzzerEnabled && findDuplicateName(validPlayers) !== null) {
      setFailure(failureFor("players_duplicate_name", locale));
      return;
    }
    // Same link, same refusal. Re-show it rather than spending a request to be
    // told the identical thing — see `lastRejectedRef`. Deliberately silent
    // about the shortcut: from the host's side this is the error they are
    // already looking at, and the fix is still to change the link.
    const submissionKey = ownSubmissionKey(playlistUrl);
    const rejected = lastRejectedRef.current;
    if (!recheck && rejected && rejected.key === submissionKey) {
      setFailure(rejected.failure);
      // A check dropped while a roster error covered the refusal was never
      // asked; the refusal is back, so it may be scheduled again.
      if (
        !autoRecheckTimerRef.current &&
        !autoRecheckVisibleRef.current &&
        shouldScheduleAutoRecheck({
          code: rejected.failure.code,
          fromRecheck: false,
          notAsked: false,
          key: submissionKey,
          scheduledFor: autoRecheckForRef.current,
        })
      ) {
        scheduleAutoRecheck(submissionKey);
      }
      return;
    }
    setLoading(true);
    setRechecking(recheck);
    trackEvent("playlist_submitted", { playlist_source: "own" });
    // Whether a refused recheck was asked of Spotify at all (`replayed`).
    let answer: RecheckAnswer = "other";
    try {
      const res = await fetch("/api/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recheck ? { url: playlistUrl, recheck: true } : { url: playlistUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        answer = readRecheckAnswer(false, data);
        throw apiError(data, "playlist_load_failed");
      }

      // What the link was, from the response: a playlist, an album or an
      // artist's top ten. Carried to the payload and the start beacon.
      const playlistKind = isPlaylistKind(data.playlistKind) ? data.playlistKind : undefined;
      // A solo order game draws both shuffles from one seed, so a finished
      // game can send a friend the same deal; a challenge game draws from the
      // challenger's. Every other game passes `undefined`, and `shuffle` /
      // `pickSpread` fall back to `Math.random` exactly as before.
      // The gap, accepted: the friend's playlist may load differently (the
      // owner edited it, or the cache refreshed), and then so is the deal.
      const seed = soloOrder ? (challengeFor ? challengeFor.seed : freshSeed()) : undefined;
      const random = seed === undefined ? undefined : seededRandom(seed);
      const shuffled = shuffle(data.tracks as Track[], random);
      // The order game deals only songs with a release year, so the count is
      // taken from those — and a playlist without enough of them across
      // different years is refused before anything is stored or counted.
      const refusal = isOrder ? orderRefusal(shuffled) : null;
      if (refusal) throw new AppError(refusal);
      const eligible = isOrder ? usableOrderTracks(shuffled) : shuffled;
      // As few songs from one album as the playlist allows, and those few
      // spread apart rather than back to back. lib/shuffle.ts.
      // A challenge plays the challenger's count, whatever the control says:
      // the pick is part of the deal.
      const limited = pickSpread(
        eligible,
        challengeFor ? challengeFor.count : songCount.count === "all" ? eligible.length : songCount.count,
        random
      );
      // The count can still cut a dealable list down to one that is not, and
      // then it is the count, not the playlist, that has to change.
      if (isOrder && orderRefusal(limited)) throw new AppError("order_count_too_small");

      // Opened from the room step before we got here, so players have already
      // had time to scan in. `undefined` when Buzzer Mode is off.
      const room = buzzerEnabled ? openedRoom?.buzzer : undefined;

      // With teams on, each name carries its side, through the same repair
      // the game page's parse runs (`normalizeTeams`): a split that leaves a
      // team under two is played without teams rather than refused.
      const rosterPlayers =
        teamsActive && !room
          ? normalizeTeams(rosterWithTeams(roster, rowTeams).map((p) => ({ ...p, score: 0 })))
          : validPlayers.map((name) => ({ name, score: 0 }));
      const payload = buildGamePayload({
        tracks: limited,
        // Empty in Buzzer Mode, even if the inputs still hold something. A host
        // who typed two names and then turned the toggle on would otherwise ship
        // rows nobody can claim: the section is hidden, so those names are
        // invisible, but they'd sit on the scoreboard all game next to the real
        // players the room reports.
        players: room ? [] : rosterPlayers,
        playlistName: data.name,
        clipDuration,
        totalTracks: data.totalTracks,
        playlistSource: "own",
        mode: gameMode(Boolean(room)),
        // The game's own screen speaks the setup page's language (lib/order-copy.ts).
        locale: gameLocaleFor(pageLocale),
        setupSource: setupSourceFor(false),
        ...(playlistKind ? { playlistKind } : {}),
        // What a solo player's best is kept under (lib/streak.ts).
        ...(currentPlaylistId ? { playlistRef: currentPlaylistId } : {}),
        ...(room ? { buzzerRoom: room } : {}),
        ...(seed !== undefined ? { seed } : {}),
        ...(challengeFor ? { challenge: { score: challengeFor.score, max: challengeFor.max } } : {}),
      });
      // A browser that refuses to store this has not refused the playlist, and
      // must not be told it did. See lib/game-storage.ts.
      if (!saveGame(payload)) throw new AppError("storage_blocked");
      trackEvent("game_started", {
        // Phones that scanned in, plus the host, who buzzes from the game
        // screen. The typed count is 0 for every buzzer game, so reporting it
        // would quietly zero out the metric for the mode we care most about.
        player_count: room ? buzzerPlayerCount + 1 : validPlayers.length,
        clip_duration: clipDuration,
        song_count: limited.length,
        playlist_source: "own",
        game_mode: gameMode(Boolean(room)),
        ...recordHostedStart(
          undefined,
          gameMode(Boolean(room)),
          room ? buzzerPlayerCount + 1 : validPlayers.length,
          playlistKind,
          hasTeams(payload.players),
          Boolean(challengeFor)
        ),
      });
      // Remembered here — once the playlist has loaded and the game is stored
      // — and nowhere earlier: a link is worth keeping when it has worked, and
      // that is also the first moment its name is known. The roster is left
      // out of a buzzer game for the reason it is left out of the payload
      // above: the fields are hidden, so whatever they hold is not who played,
      // and writing it would replace the names the host typed last time.
      rememberSetup({
        mode: "single",
        playlistUrl,
        playlistName: data.name,
        ...(room ? {} : { players: validPlayers }),
        clipDuration,
        songCount: songCount.count,
        buzzer: Boolean(room),
        playStyle,
      });
      rememberPlaylist(playlistUrl, data.name);
      router.push(gameHref);
    } catch (e: unknown) {
      const failed = failureOf(e, locale, "playlist_load_failed");
      // Only failures the URL itself determines are remembered. A throttled or
      // unknown one has to stay retryable — the host's link may be perfect and
      // the next attempt may well be the one that works.
      lastRejectedRef.current = shouldRememberRejection(e)
        ? { key: submissionKey, failure: failed }
        : null;
      // A request just came back saying private: the server holds that 404
      // for 15s whoever asks, so the button counts those down. Not on the
      // memo's replay above, which no request answered.
      if (failed.code === AUTO_RECHECK_CODE) {
        setRecheckHold({ key: submissionKey, until: Date.now() + RECHECK_HOLD_MS });
      }
      if (recheck && answer === "still_refused") setRecheckNote({ note: "still_refused", key: submissionKey });
      if (recheck && answer === "not_asked") setRecheckNote({ note: "not_asked", key: submissionKey });
      showFailure(failed);
      // A button press answered from our cache asked nobody: give the link
      // back its turn, so the check that waits past the 15s goes out.
      if (recheck && answer === "not_asked" && autoRecheckForRef.current === submissionKey) {
        autoRecheckForRef.current = null;
      }
      if (
        shouldScheduleAutoRecheck({
          code: failed.code,
          fromRecheck: recheck,
          // The button pressed inside 15s was not asked of Spotify, so the
          // check that waits past that is still worth sending.
          notAsked: answer === "not_asked",
          key: submissionKey,
          scheduledFor: autoRecheckForRef.current,
        })
      ) {
        scheduleAutoRecheck(submissionKey);
      }
    } finally {
      setLoading(false);
      setRechecking(false);
    }
  }

  /**
   * The daily card was tapped: load the day's list, deal its five, store a
   * one-player order game and go to `/order`.
   *
   * Through `POST /api/playlist` like every link — so `loadPlaylist`'s cache
   * answers it, one Spotify load per cache window for the whole site — and
   * never through `handleStart`: the form is not what is being played, and
   * nothing here reads or writes it (no `rememberSetup`, no recent chip).
   * A list that cannot deal five distinct years refuses with
   * `daily_unavailable` before anything is stored or counted. Errors are
   * codes, rendered under the card.
   */
  async function startDaily() {
    if (!dailyDay || dailyNo === null || dailyDone || dailyLoading || loading) return;
    const day = dailyDay;
    const number = dailyNo;
    setDailyError(null);
    setDailyLoading(true);
    try {
      const res = await fetch("/api/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: playableUrlOf(DAILY_PLAYLIST_ID) }),
      });
      const data = await res.json();
      if (!res.ok) throw apiError(data, "playlist_load_failed");
      const picked = pickDaily(Array.isArray(data.tracks) ? (data.tracks as Track[]) : [], dailySeed(day));
      if (!picked) throw new AppError("daily_unavailable");
      const playlistKind = isPlaylistKind(data.playlistKind) ? data.playlistKind : undefined;
      const payload = buildGamePayload({
        tracks: picked,
        players: [{ name: copy.daily.player, score: 0 }],
        playlistName: ORDER_COPY[orderLocaleOf(gameLocaleFor(pageLocale))].daily.playlistName(number),
        clipDuration: DEFAULT_CLIP_DURATION,
        totalTracks: picked.length,
        playlistSource: "own",
        mode: "order",
        setupSource: "starter",
        ...(playlistKind ? { playlistKind } : {}),
        daily: { day, number },
        // The Portuguese page's game speaks Portuguese, like every other start.
        locale: gameLocaleFor(pageLocale),
      });
      if (!saveGame(payload)) throw new AppError("storage_blocked");
      trackEvent("game_started", {
        player_count: 1,
        clip_duration: DEFAULT_CLIP_DURATION,
        song_count: picked.length,
        playlist_source: "own",
        game_mode: "order",
        ...recordHostedStart(undefined, "order", 1, playlistKind, false, false, true),
      });
      reportDaily("started");
      router.push(DAILY_GAME_HREF);
    } catch (e: unknown) {
      setDailyError(describeError(e, locale, "playlist_load_failed"));
      setDailyLoading(false);
    }
  }

  /** Share the day's grid again from the "done today" card. */
  async function shareDailyAgain() {
    if (!dailyDone || dailyNo === null) return;
    const outcome = await shareDaily(dailyNo, dailyDone.grid, orderLocaleOf(gameLocaleFor(pageLocale)));
    if (outcome === "copied") setDailyCopied(true);
  }

  /**
   * Check the refused link again by ourselves in half a minute — once, held
   * while the tab is hidden, and only if the page is still where it was.
   * lib/auto-recheck.ts has why.
   */
  function scheduleAutoRecheck(key: string) {
    autoRecheckForRef.current = key;
    const scheduledAt = Date.now();
    setRecheckNote({ note: "pending", key });
    const fire = () => {
      autoRecheckVisibleRef.current = null;
      if (
        !autoRecheckStillWanted({
          key,
          currentKey: ownSubmissionKey(playlistUrlRef.current),
          rejectedKey: lastRejectedRef.current?.key ?? null,
          loading: loadingRef.current,
          singleMode: singleModeRef.current,
          refusalShown: refusalShownRef.current,
          scheduledAt,
          now: Date.now(),
        })
      ) {
        // Dropped unsent: the link may have one again if its refusal returns.
        autoRecheckForRef.current = null;
        setRecheckNote((n) => (n?.note === "pending" ? null : n));
        return;
      }
      void runAutoRecheck(key);
    };
    autoRecheckTimerRef.current = setTimeout(() => {
      autoRecheckTimerRef.current = null;
      if (document.visibilityState === "visible") return fire();
      const onVisible = () => {
        if (document.visibilityState !== "visible") return;
        document.removeEventListener("visibilitychange", onVisible);
        fire();
      };
      autoRecheckVisibleRef.current = onVisible;
      document.addEventListener("visibilitychange", onVisible);
    }, AUTO_RECHECK_DELAY_MS);
  }

  /**
   * Ask whether the refused link loads now, and say what came back. It never
   * starts the game, validates the form or touches the refusal unless the
   * playlist was found: the host is often still typing, and a check nobody
   * pressed must not move them. A found playlist is in the cache by now, so
   * the Start it asks for costs no Spotify call.
   */
  async function runAutoRecheck(key: string) {
    const url = playlistUrlRef.current;
    setRecheckNote({ note: "auto_checking", key });
    let answer: RecheckAnswer = "other";
    // Bounded: "Checking again…" must not sit there until the function times out.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), AUTO_RECHECK_TIMEOUT_MS);
    try {
      const res = await fetch("/api/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, recheck: "auto" }),
        signal: controller.signal,
      });
      answer = readRecheckAnswer(res.ok, await res.json().catch(() => null));
    } catch {
      answer = "other";
    } finally {
      clearTimeout(timeout);
    }
    // The host may have changed the link, switched forms or sent their own
    // request meanwhile; then this answer is not theirs.
    if (
      !autoRecheckAnswerStillWanted({
        key,
        currentKey: ownSubmissionKey(playlistUrlRef.current),
        rejectedKey: lastRejectedRef.current?.key ?? null,
        loading: loadingRef.current,
        singleMode: singleModeRef.current,
        refusalShown: refusalShownRef.current,
      })
    ) {
      setRecheckNote((n) => (n?.note === "auto_checking" ? null : n));
      return;
    }
    if (answer === "found") {
      lastRejectedRef.current = null;
      setFailure(null);
      setRecheckNote(null);
      setRecheckFoundKey(key);
      return;
    }
    // Anything but Spotify's own 404 — not asked under pressure, too soon,
    // throttled, offline, timed out, empty — says to press the button, rather
    // than leave the promise erased with nothing in its place.
    // Spotify was asked this second, so a press now would be replayed.
    if (answer === "still_refused") setRecheckHold({ key, until: Date.now() + RECHECK_HOLD_MS });
    setRecheckNote(
      answer === "still_refused" ? { note: "auto_still_refused", key } : { note: "not_asked", key }
    );
  }

  async function handleMixedStart() {
    setFailure(null);
    if (mixedContributions.length < MIXED_MIN_CONTRIBUTORS) {
      setFailure(
        failureFor("mixed_min_contributors", locale, { count: MIXED_MIN_CONTRIBUTORS })
      );
      return;
    }
    // Same roster, same refusal — the single-playlist reasoning one flow over,
    // except a mash here re-fires one request per contributor rather than one.
    const submissionKey = `mixed:${mixedRosterKey(
      mixedContributions.map((c) => c.playlistUrl)
    )}`;
    const rejected = lastRejectedRef.current;
    if (rejected && rejected.key === submissionKey) {
      setFailure(rejected.failure);
      return;
    }
    /**
     * Whether every contributor that failed did so for a reason the link
     * itself decides. Computed inside the try, where the individual reasons
     * are still in scope, and read in the catch, where only the aggregate
     * `mixed_playlists_failed` survives — and that code is not evidence of
     * anything permanent on its own. See `shouldRememberAllRejections`.
     */
    let allFailuresFinal = false;
    setLoading(true);
    trackEvent("playlist_submitted", { playlist_source: "mixed" });
    try {
      const results = await settleWithConcurrency(
        mixedContributions,
        MIXED_FETCH_CONCURRENCY,
        async (c) => {
          const res = await fetch("/api/playlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: c.playlistUrl }),
          });
          const data = await res.json();
          if (!res.ok) {
            const err = apiError(data, "playlist_load_failed");
            // Carried so the summary below can tell "this playlist is broken"
            // apart from "Spotify is throttling the whole site".
            (err as AppError & { status?: number }).status = res.status;
            throw err;
          }
          return { playerName: c.name, tracks: data.tracks as Track[] };
        }
      );

      // A 429 is not the contributor's fault, and telling someone to "remove
      // or fix" a perfectly good playlist sends them straight back to retrying,
      // which is what keeps the shared quota spent. Surface the wait instead.
      const throttled = results.find(
        (r): r is PromiseRejectedResult =>
          r.status === "rejected" &&
          (r.reason as { status?: number } | undefined)?.status === 429
      );
      if (throttled) {
        // Rethrown whole rather than re-wrapped: the original carries the code
        // and its `{seconds}`, so the host reads the same wait their own
        // single-playlist start would have shown them, in their own language.
        throw throttled.reason instanceof AppError
          ? throttled.reason
          : new AppError("spotify_rate_limited");
      }

      const failedNames = results
        .map((r, i) => (r.status === "rejected" ? mixedContributions[i].name : null))
        .filter((n): n is string => n !== null);
      if (failedNames.length > 0) {
        allFailuresFinal = shouldRememberAllRejections(
          results
            .filter((r): r is PromiseRejectedResult => r.status === "rejected")
            .map((r) => r.reason)
        );
        throw new AppError("mixed_playlists_failed", { names: failedNames.join(", ") });
      }

      const contributions = (
        results as PromiseFulfilledResult<{ playerName: string; tracks: Track[] }>[]
      ).map((r) => r.value);
      const totalRawTracks = contributions.reduce((sum, c) => sum + c.tracks.length, 0);
      const pooled = poolContributions(contributions, sampledPerPlayer);
      const overlapCount = pooled.filter((t) => t.contributors.length > 1).length;

      // Pass-the-phone collects its players here on this screen, so the only
      // reason it opens a room at all is the buzzer.
      const room = buzzerEnabled ? openedRoom?.buzzer : undefined;
      // The order game's two rules again — dated songs only, and enough
      // different years to deal a round — applied to the pool.
      const refusal = isOrder ? orderRefusal(pooled) : null;
      if (refusal) throw new AppError(refusal);
      // The order game pools again from dated songs only. Filtering the pool
      // after the fact let undated songs spend each player's quota and then
      // vanish, so the game came out short and the player with the fewest
      // dates lost their share. The refusal above still reads the full pool,
      // because "most of these have no date yet" is a fact about it.
      const tracks = isOrder
        ? poolContributions(
            contributions.map((c) => ({ ...c, tracks: usableOrderTracks(c.tracks) })),
            sampledPerPlayer
          )
        : pooled;
      const thinned = isOrder ? orderRefusal(tracks) : null;
      if (thinned) throw new AppError(thinned);

      const payload = buildGamePayload({
        tracks,
        players: mixedContributions.map((c) => ({ name: c.name, score: 0 })),
        playlistName: `${mixedContributions.length}-Player Mix`,
        clipDuration,
        totalTracks: tracks.length,
        playlistSource: "mixed",
        mode: gameMode(Boolean(room)),
        // The game's own screen speaks the setup page's language (lib/order-copy.ts).
        locale: gameLocaleFor(pageLocale),
        setupSource: setupSourceFor(true),
        mixedPlaylistMeta: {
          contributorNames: mixedContributions.map((c) => c.name),
          sampledPerPlayer,
        },
        ...(room ? { buzzerRoom: room } : {}),
      });
      // A browser that refuses to store this has not refused the playlist, and
      // must not be told it did. See lib/game-storage.ts.
      if (!saveGame(payload)) throw new AppError("storage_blocked");
      trackEvent("game_started", {
        player_count: mixedContributions.length,
        clip_duration: clipDuration,
        song_count: tracks.length,
        playlist_source: "mixed",
        game_mode: gameMode(Boolean(room)),
        ...recordHostedStart("phone", gameMode(Boolean(room)), mixedContributions.length),
      });
      trackEvent("mixed_pool_built", {
        contributor_count: mixedContributions.length,
        unique_tracks: pooled.length,
        total_raw_tracks: totalRawTracks,
        overlap_count: overlapCount,
      });
      // The switches and the settings only. The contributors are other
      // people's names and other people's playlists, typed into a phone that
      // was passed around. See lib/setup-memory.ts.
      rememberSetup({
        mode: "mixed",
        mixedSubMode: "phone",
        sampledPerPlayer,
        clipDuration,
        buzzer: Boolean(room),
        playStyle,
      });
      router.push(gameHref);
    } catch (e: unknown) {
      const failed = failureOf(e, locale, "playlist_load_failed");
      // `allFailuresFinal` stays false for the throttled rethrow above and for
      // anything that failed before the per-contributor loop, so both remain
      // retryable — a shared quota clears on its own.
      lastRejectedRef.current = allFailuresFinal
        ? { key: submissionKey, failure: failed }
        : null;
      showFailure(failed);
    } finally {
      setLoading(false);
    }
  }

  const startBusy = loading || roomStarting;
  // "Just me" with nothing in the field: Start plays the order game's own
  // list (lib/starter-playlists.ts, soloDefaultStarter).
  const soloDefault = soloDefaultStarter({
    solo: who === "solo", playStyle,
    singleMode: setupMode === "single",
    fieldEmpty: !playlistUrl.trim(),
  });
  const startState_ = startState({
    setupMode,
    mixedSubMode,
    busy: startBusy,
    needsRoom,
    roomOpen: openedRoom !== null,
    buzzerEnabled,
    buzzerPlayerCount,
    mixedContributions: mixedContributions.length,
    roomSubmissions: roomSubmissions.length,
    locale: pageLocale,
    soloStarterName: soloDefault ? copy.starters[soloDefault.starterKey].name : null,
  });
  /**
   * The buzzer, offered under the roster and not only in the settings fold.
   * 1.22.0 moved the toggle into the fold and buzzer games fell from 59 to 23
   * a day, while a buzzer room of two or more plays out 45% of the time, the
   * best of any mode. The same two calls as the fold's toggle, which is still
   * the way to turn it off. No counter of its own: the read is
   * `game_mode:buzzer` per day against those two figures.
   */
  function offerBuzzer() {
    setBuzzerEnabled(true);
    resetRoom();
  }

  /**
   * Start for someone alone with an empty field: fill the field with the
   * starter exactly as its chip would, and start on the next render. Through
   * the field and an effect rather than a URL handed to `handleStart`,
   * because everything a start counts and stores — the source, the starter
   * key, the playlist ref, the setup memory — is read from the form, and a
   * start that bypassed the form would be one those could disagree with.
   */
  function startSoloDefault(id: string) {
    pendingSoloStartRef.current = playableUrlOf(id);
    pickPlaylist(id, "starter");
  }
  useEffect(() => {
    if (pendingSoloStartRef.current === null || pendingSoloStartRef.current !== playlistUrl) return;
    pendingSoloStartRef.current = null;
    void handleStart();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires on the fill it asked for, with that render's form
  }, [playlistUrl]);

  const startClick = setupMode === "single"
    ? () => (soloDefault ? startSoloDefault(soloDefault.id) : handleStart())
    : mixedSubMode === "phone"
    ? handleMixedStart
    : handleRoomStart;

  // What goes under the error's sentence: null for every failure that is not
  // the link's own fault, which is most of them and all of the throttling ones.
  const help = failure ? playlistHelp(failure.code, locale) : null;
  // Single playlist only: the button re-runs `handleStart`, and a Mixed
  // refusal names a contributor's link, not the one in this field.
  const recheck =
    failure && setupMode === "single"
      ? recheckOffer(
          failure.code,
          currentPlaylistId ? playableUrlOf(currentPlaylistId) : null,
          locale
        )
      : null;
  // This style's starters only — the order game never offers the guess
  // lists, which is where ~130 round-zero bounces a day were coming from.
  // Null placement while the style's list is empty, so nothing below renders.
  const styleStarters = startersFor(playStyle);
  const starterPlace = starterPlacement({
    starters: styleStarters, playStyle,
    singleMode: setupMode === "single",
    fieldEmpty: !playlistUrl.trim(),
    recentCount: recentPlaylists.length,
    failureCode: failure?.code ?? null,
  });
  // The one row under the field: the recent chips and, in the order style,
  // the order starter beside them (lib/starter-playlists.ts, fieldChipRow).
  // Two or more themed starters for this style draw them as "Pick a theme"
  // chips, region first; fewer is null and everything below is as before.
  const themeRow = themeRowFor(styleStarters, themeRegion);
  const fieldRow = themeRow
    ? fieldChipRow(recentPlaylists, themeRow, starterPlace, { themed: true })
    : fieldChipRow(recentPlaylists, styleStarters, starterPlace);
  // Whether a theme chip is on screen now: under the box, or in the field row
  // (where a recent chip can already hold every theme's id).
  const themeRowDrawn =
    themeRow !== null &&
    (starterPlace === "refusal" || (starterPlace === "field" && fieldRow.starterIds.size > 0));
  useEffect(() => {
    if (!themeRowDrawn || themeRowReportedRef.current.has(playStyle)) return;
    themeRowReportedRef.current.add(playStyle);
    reportStarterThemeRow(playStyle);
  }, [themeRowDrawn, playStyle]);
  /**
   * A starter chip in the page's language; any other chip as it is. A theme
   * chip (no blurb) keeps its own label — the themes are not in the copy
   * table yet, because none ships.
   */
  function inPageLanguage<T extends { id: string }>(playlist: T): T {
    if (!("blurb" in playlist)) return playlist;
    const key = starterKeyForId(playlist.id);
    return key ? { ...playlist, ...copy.starters[key] } : playlist;
  }
  // Under a refusal: the style's starters alone, with their sentence.
  const starterChips = themeRow ? (
    <PlaylistChips
      label={copy.chipRow.themes}
      caption={copy.themeCaption}
      playlists={themeRow}
      currentId={currentPlaylistId}
      onPick={(playlist) => pickPlaylist(playlist.id, "starter")}
    />
  ) : (
    <PlaylistChips
      label={copy.chipRow.starters}
      caption={copy.starterCaption(styleStarters.length)}
      playlists={styleStarters.map(inPageLanguage)}
      currentId={currentPlaylistId}
      onPick={(playlist) => pickPlaylist(playlist.id, "starter")}
    />
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: copy.faqs.map((faq) => ({
              "@type": "Question",
              name: faq.q,
              acceptedAnswer: { "@type": "Answer", text: faq.a },
            })),
          }),
        }}
      />
      <SetupStyles />
      <SetupAssistStyles />

      <SetupBackdrop />

      <main
        lang={setupLang(pageLocale)}
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 20px",
          position: "relative",
        }}
      >
        <div style={{ width: "100%", maxWidth: "480px" }}>
          {/* Header. One title, one line under it, and the language switch
              in the corner. It had an eyebrow, two taglines, a Chinese slogan,
              a "How to play" pill and a GitHub plea — six things before the
              form, on a page whose whole job is the form. The footer still
              links every one of those destinations. */}
          <div
            className={`text-center mb-8 ${mounted ? "fade-in fade-in-1" : ""}`}
            style={{ position: "relative" }}
          >
            {/* Crawl path to /zh. The href is the signal; the label is a
                switch, mirroring the "English" one on /zh. */}
            <a href="/zh" hrefLang="zh-TW" lang="zh-TW" className="lang-switch">
              中文
            </a>
            <div style={{ color: "#1DB954", display: "flex", justifyContent: "center", marginBottom: "10px" }}>
              <SpotifyIcon />
            </div>
            <h1 className="hero-title">GuessSong</h1>
            {/* This is an <h2>, not a <p>, so crawlers see the generic phrase
                people actually search for — the H1 is brand-only. */}
            {/* English on every page, deliberately, and not in lib/setup-copy.ts:
                it is the phrase Google ranks `/` for, and it is not to be
                changed without asking. Marked `lang="en"` on the pt page. */}
            <h2
              lang={pageLocale === "en" ? undefined : "en"}
              style={{ color: "#666", fontSize: "15px", marginTop: "12px", fontWeight: 300 }}
            >
              Play a clip, guess the song — free, for any Spotify playlist, no login.
            </h2>
          </div>

          {/* Why the form is full, and the way to empty it. Above the card
              rather than in it: it is about the whole form, in either mode,
              and up here it costs the Start button 12px instead of a row.
              The way out is withheld while a room is open or a start is in
              flight — see `startFresh`. */}
          {recalled && (
            <RecallNote onStartFresh={startFresh} locked={openedRoom !== null || startBusy} copy={copy.recall} />
          )}

          {/* Card */}
          <div
            className={`card ${mounted ? "fade-in fade-in-2" : ""}`}
            style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "20px", scrollMarginTop: "32px" }}
          >

            {/* Who's playing? — the first question, because the room's size
                decides the game (lib/who-playing.ts). It replaced the "How to
                play" pills, the Mixed header and the Mixed link under Start:
                three places that each held a third of this choice, two of
                them below the fold on a phone. A radio group, so arrow keys
                and a screen reader treat it as one choice. */}
            <div>
              <p className="who-q" id="who-q">{copy.whoQuestion}</p>
              <div className="who-list" role="radiogroup" aria-labelledby="who-q">
                {WHO_ROWS.map((row) => (
                  <button
                    key={row.who}
                    type="button"
                    role="radio"
                    aria-checked={who === row.who}
                    className={`who-opt${who === row.who ? " active" : ""}`}
                    onClick={() => chooseWho(row.who)}
                  >
                    <span className="who-icon" aria-hidden>{row.icon}</span>
                    <span className="who-title">{copy.who[row.who].title}</span>
                  </button>
                ))}
              </div>
              {/* What the chosen row means, one line. Three across rather
                  than three stacked rows with a subline each: stacked, the
                  question cost the guess game's Start button 256px on a
                  390x844 phone and put it well under the fold. */}
              <p className="who-sub">{copy.who[who].sub}</p>
              {/* A question, not a feature: there is no listening game for
                  one, and the tap is how we find out whether there should
                  be (lib/solo-listen-door.ts). Right under the line that
                  says "no audio", because that line is what it answers. */}
              {soloListenDrawn &&
                (soloListenOpen ? (
                  <p className="who-sub" role="status">{copy.soloListenDoor.note}</p>
                ) : (
                  <p className="who-sub">
                    <button type="button" className="text-link" onClick={openSoloListenDoor}>
                      {copy.soloListenDoor.ask}
                    </button>
                  </p>
                ))}
            </div>

            {setupMode === "single" && (
              <div>
                <p className="section-label">{copy.playlistLabel}</p>
                <div style={{ position: "relative" }}>
                  <input
                    ref={firstInputRef}
                    type="url"
                    className={`url-input${isValidSpotifyUrl ? " valid" : ""}`}
                    placeholder={copy.playlistPlaceholder}
                    value={playlistUrl}
                    onChange={(e) => {
                      setPlaylistUrl(e.target.value);
                      setLinkSource("typed");
                    }}
                    spellCheck={false}
                  />
                  {isValidSpotifyUrl && (
                    <span
                      style={{
                        position: "absolute",
                        right: "14px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#1DB954",
                      }}
                    >
                      <CheckIcon />
                    </span>
                  )}
                </div>
                {/* It said "may not work". These are refused every time, so
                    it says so, and says what to do instead — before the host
                    has spent a Start finding out. */}
                {isEditorial && <EditorialWarning warning={editorialWarning(locale)} />}
                {/* An artist page plays as the artist's top ten (2026-11-10).
                    A status line, not a warning — nothing is wrong — and green
                    where the editorial slot is amber: the host learned "10
                    songs" only from the round badge before this. */}
                {isArtist && (
                  <p role="status" style={{ marginTop: "8px", fontSize: "12px", color: "#1DB954" }}>
                    {artistLinkNotice(locale)}
                  </p>
                )}

                {/* The playlists this device has played, newest first; the
                    one in the field is lit, which is the only place on the
                    form a link has a name. One row, so five of them cost the
                    Start button the same height as one. In the guess style
                    the starters take the row only when there is nothing
                    else to offer; in the order style the order starter sits
                    beside the recent chips, filled field or not, deduped
                    on id — the host it is for has a filled field. The pick
                    names its source by which list the chip came from. */}
                <PlaylistChips
                  label={copy.chipRow[fieldRow.kind]}
                  caption={fieldRow.caption === null ? undefined : themeRow ? copy.themeCaption : copy.starterCaption(styleStarters.length)}
                  playlists={fieldRow.playlists.map(inPageLanguage)}
                  currentId={currentPlaylistId}
                  onPick={(playlist) =>
                    pickPlaylist(playlist.id, fieldRow.starterIds.has(playlist.id) ? "starter" : "recent")
                  }
                />
              </div>
            )}

              {/* Pass-the-phone collects playlists right here. The QR flow
                  collects them in the room step at the bottom instead, so
                  there is nothing to show for it this far up — the way
                  across to it sits under the room card. */}
            {setupMode === "mixed" && mixedSubMode === "phone" && (
                <div>
                  <p className="section-label">{copy.collectLabel}</p>
                  <MixedPlaylistCollector
                    locale={pageLocale}
                    contributions={mixedContributions}
                    onAdd={addMixedContribution}
                    onRemove={removeMixedContribution}
                  />
                  <p style={{ marginTop: "12px" }}>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => {
                        setMixedSubMode("room");
                        resetRoom();
                      }}
                    >
                      {copy.useQrInstead}
                    </button>
                  </p>
                </div>
            )}

            {/* Players — the manual roster, and only when phones are not
                supplying one. Buzzer Mode makes this redundant: everyone types
                their own name as they scan in, and asking the host to type the
                same names again is how the two lists drifted apart and points
                went to players who did not exist. Mixed mode takes its roster
                from the contributors instead. */}
            {setupMode === "single" && !buzzerEnabled && who !== "solo" && (
                  <div>
                    <p className="section-label">{copy.playersLabel}</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {players.map((name, idx) => (
                        <div key={idx} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <input
                            type="text"
                            className="player-input"
                            placeholder={copy.playerPlaceholder(idx + 1)}
                            value={name}
                            onChange={(e) => updatePlayer(idx, e.target.value)}
                            maxLength={PLAYER_NAME_MAX}
                          />
                          {teamsActive && name.trim() && (
                            <button
                              type="button"
                              className={`team-chip side-${rowTeams[idx]}`}
                              onClick={() => swapPlayerTeam(idx)}
                              aria-label={copy.teams.chipAria(
                                name.trim(),
                                copy.teams.names[rowTeams[idx]],
                                copy.teams.names[otherSide(rowTeams[idx])]
                              )}
                            >
                              {rowTeams[idx].toUpperCase()}
                            </button>
                          )}
                          {players.length > 1 && (
                            <button
                              className="remove-btn"
                              onClick={() => removePlayer(idx)}
                              aria-label={copy.removePlayer(idx + 1)}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                      <button className="add-player-btn" onClick={addPlayer}>
                        <span style={{ fontSize: "18px", lineHeight: 1, fontWeight: 300 }}>+</span>
                        {copy.addPlayer}
                      </button>
                    </div>
                    {/* Offered from four names: a big room is easier to run
                        as two sides. Points still go to a player; the game
                        adds each side up (lib/teams.ts). */}
                    {teamsVisible && (
                      <button
                        type="button"
                        className="teams-toggle"
                        aria-pressed={teamsActive}
                        onClick={toggleTeams}
                      >
                        <span>{copy.teams.toggle}</span>
                        <span className="teams-state">
                          {!teamsActive ? copy.teams.off : teamsHold ? copy.teams.on : copy.teams.needTwo}
                        </span>
                      </button>
                    )}
                    {/* The buzzer, where a room can see it. Under the roster
                        because that is what it replaces — everyone types their
                        own name as they scan in. With the order game the same
                        room puts the cards on every phone, so the row says that.
                        Two nudges sat here before it and both came off at a 1%
                        tap rate: the solo nudge on 2026-11-01 ("Just me" does
                        its job) and the Mixed nudge on 2026-11-10 (shown 1,172,
                        tapped 14, started 3 in ten days — the "Everyone's
                        playlists" tile made it redundant). This row yields to
                        nothing: a buzzer room of two or more plays out 53.9%,
                        the best cell in the mode × players table, and the row
                        is what brought buzzer games back from 23 to 58 a day.
                        On by default, before any name is typed, because the
                        room it asks about is the one the host is about to type;
                        measured at 390×844 it puts Start at 1009px, 77px under
                        1.22.0's 932. */}
                    {isBuzzerConfigured() && (
                      <button type="button" className="buzzer-nudge" onClick={offerBuzzer}>
                        <span aria-hidden style={{ fontSize: "18px" }}>📱</span>
                        <span>
                          {isOrder ? copy.buzzerNudge.orderLead : copy.buzzerNudge.guessLead}
                          <strong>{isOrder ? copy.buzzerNudge.orderCta : copy.buzzerNudge.guessCta}</strong>
                        </span>
                      </button>
                    )}
                  </div>
            )}

            {/* Settings — clip length, song count and the buzzer, behind one
                line that reads the current values. Everything here has a
                default, and the things a host must decide (playlist, players)
                come first. Buzzer Mode still swaps the roster for the room
                card when toggled from in here. Hidden entirely when
                NEXT_PUBLIC_BUZZER_WS_URL is unset, because without a Worker
                there is no room to open. */}
            <div>
              <p className="section-label">{copy.settingsLabel}</p>
              <div className="settings-row">
                <p className="settings-summary">
                  {[
                    ...(who === "solo" ? [] : [isOrder ? copy.summary.order : copy.summary.guess]),
                    ...(isOrder ? [] : [copy.summary.clips(clipDuration)]),
                    setupMode === "mixed"
                      ? copy.summary.songsPerPlayer(sampledPerPlayer)
                      : isOrder
                      ? copy.summary.orderSongs(songCount.count)
                      : songCount.count === "all"
                      ? copy.summary.allSongs
                      : copy.summary.songs(songCount.count),
                    ...(isBuzzerConfigured() && who !== "solo"
                      ? [`${isOrder ? copy.summary.phones : copy.summary.buzzer} ${buzzerEnabled ? copy.summary.on : copy.summary.off}`]
                      : []),
                  ].join(" · ")}
                </p>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setShowSettings((v) => !v)}
                  aria-expanded={showSettings}
                  aria-controls={showSettings ? "setup-settings" : undefined}
                >
                  {showSettings ? copy.settingsDone : copy.settingsChange}
                </button>
              </div>

              {showSettings && (
                <div
                  id="setup-settings"
                  style={{ display: "flex", flexDirection: "column", gap: "20px", marginTop: "16px" }}
                >
                  {/* The game, for a room. It sat above the settings as "How to
                      play" until "Who's playing?" took its place: a room that
                      wants the order game is the rarer case (Just me is the
                      order game already), and the summary line above names the
                      game, so the choice is read even while it is folded. */}
                  {who !== "solo" && (
                    <div>
                      <p className="section-label">{copy.gameLabel}</p>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className={`pill${!isOrder ? " active" : ""}`}
                          onClick={() => choosePlayStyle("guess")}
                          aria-pressed={!isOrder}
                        >
                          {copy.guessPill}
                        </button>
                        <button
                          type="button"
                          className={`pill${isOrder ? " active" : ""}`}
                          onClick={() => choosePlayStyle("order")}
                          aria-pressed={isOrder}
                        >
                          {copy.orderPill}
                        </button>
                      </div>
                      <p style={{ marginTop: "8px", fontSize: "12px", color: "#666" }}>
                        {isOrder ? copy.orderBlurb : copy.guessBlurb}
                      </p>
                    </div>
                  )}

                  {/* Clip Duration — the guess game's; the order game plays nothing */}
                  {!isOrder && (
                    <div>
                      <p className="section-label">{copy.clipLabel}</p>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {CLIP_DURATIONS.map((d) => (
                          <button
                            key={d}
                            className={`pill${clipDuration === d ? " active" : ""}`}
                            onClick={() => setClipDuration(d)}
                          >
                            {copy.clipPill(d)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Number of Songs — single-playlist mode only; mixed mode uses per-player sampling instead */}
                  {setupMode === "single" && (
                    <div>
                      <p className="section-label">{copy.songCountLabel}</p>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                        {SONG_COUNTS.map((c) => (
                          <button
                            key={c}
                            className={`pill${songCount.count === c ? " active" : ""}`}
                            onClick={() => setSongCount(selectPreset(c))}
                          >
                            {c === "all" ? copy.allPill : c}
                          </button>
                        ))}
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={MAX_SONG_COUNT}
                          className={`pill count-input${isCustomSelected(songCount) ? " active" : ""}`}
                          placeholder={copy.customPlaceholder}
                          aria-label={copy.customAria(MAX_SONG_COUNT)}
                          value={songCount.field}
                          onChange={(e) => {
                            // Read the value out before the updater, which React runs
                            // later: `e.target` is the live input, so a second
                            // keystroke landing first would make the callback read a
                            // different value than the event carried.
                            const raw = e.target.value;
                            setSongCount((s) => typeCustom(s, raw));
                          }}
                          onBlur={() => setSongCount(commitCustom)}
                        />
                      </div>
                    </div>
                  )}

                  {/* Songs per Player — the mixed pool's cap, after duplicates are merged */}
                  {setupMode === "mixed" && (
                    <div>
                      <p className="section-label">{copy.perPlayerLabel}</p>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {MIXED_SAMPLE_COUNTS.map((c) => (
                          <button
                            key={c}
                            className={`pill${sampledPerPlayer === c ? " active" : ""}`}
                            onClick={() => setSampledPerPlayer(c)}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Buzzer Mode — the reason the host gets to play too. With
                      the order game the same room puts the cards on every
                      phone instead, so the switch says that. */}
                  {isBuzzerConfigured() && who !== "solo" && (
                    <div>
                      <p className="section-label">{isOrder ? copy.buzzerLabel.order : copy.buzzerLabel.guess}</p>
                      {/* Label says what the tap does, colour says what the state is.
                          A grey button reading "Off" was reporting status where a
                          control belongs — you couldn't tell whether it meant "it is
                          off" or "tap to turn it off". */}
                      <button
                        className={`pill${buzzerEnabled ? " active" : ""}`}
                        onClick={() => {
                          setBuzzerEnabled((v) => !v);
                          resetRoom();
                        }}
                        aria-pressed={buzzerEnabled}
                      >
                        {buzzerEnabled ? copy.buzzerOn : copy.buzzerTurnOn}
                      </button>
                      <p style={{ marginTop: "8px", fontSize: "12px", color: "#666" }}>
                        {isOrder ? copy.buzzerHelp.order : copy.buzzerHelp.guess}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* The room — one code, one QR, doing whichever jobs the settings
                above ask for. Deliberately last: the code is what turns a
                configured game into a gathering, and printing it before the
                clip length was even picked meant people scanned into a room
                whose settings were still moving. Pass-the-phone with the
                buzzer off needs no room and shows nothing here. */}
            {needsRoom && (
              <div>
                <p className="section-label">{copy.roomLabel}</p>
                <RoomPanel
                  locale={pageLocale}
                  collectsPlaylists={collectsPlaylists}
                  buzzer={buzzerEnabled}
                  orderGame={isOrder}
                  room={openedRoom}
                  onOpened={setOpenedRoom}
                  onPhoneCountChange={setBuzzerPlayerCount}
                  onSubmissionsChange={setRoomSubmissions}
                />
                {roomError && (
                  <p role="alert" style={{ marginTop: "10px", fontSize: "12px", color: "#fca5a5" }}>
                    {roomError}
                  </p>
                )}
                {collectsPlaylists && (
                  <p style={{ marginTop: "12px" }}>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => {
                        setMixedSubMode("phone");
                        resetRoom();
                      }}
                    >
                      {copy.passPhoneInstead}
                    </button>
                  </p>
                )}
              </div>
            )}

            {/* Start Button. Whether it is live and the line under it are
                one rule, in lib/start-status.ts where the suite can reach it;
                only the wiring stays here — which handler, and the label. The
                button says what it does; what it is waiting for goes on the
                line under it. */}
            <div>
              {/* A friend's score to beat, while the form still describes
                  their challenge. lib/challenge.ts. */}
              {challengeFor && (
                <p
                  className="challenge-banner"
                  style={{
                    margin: "0 0 12px",
                    padding: "12px 14px",
                    borderRadius: "10px",
                    border: "1px solid rgba(29,185,84,0.4)",
                    background: "rgba(29,185,84,0.08)",
                    color: "#1DB954",
                    fontSize: "14px",
                    fontWeight: 600,
                    lineHeight: 1.4,
                  }}
                >
                  {copy.challengeBanner(challengeFor.score, challengeFor.max)}
                </p>
              )}
              <button className="start-btn" onClick={() => startClick()} disabled={startState_.disabled}>
                {startBusy ? (
                  <>
                    <span className="spinner" />
                    {copy.loading}
                    <span className="dot-pulse" />
                  </>
                ) : (
                  copy.start
                )}
              </button>
              {startState_.status && <p className="start-status">{startState_.status}</p>}

              {/* `role="alert"`: a failed submit is announced, not just
                  painted. Without it a screen reader hears the button go
                  quiet and nothing else.

                  Under the sentence, for a link that will never load: what to
                  do next and where the guide explains it. The box used to be
                  the sentence alone. */}
              {failure && (
                <div
                  role="alert"
                  style={{
                    marginTop: "12px",
                    padding: "12px 16px",
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.3)",
                    borderRadius: "8px",
                    fontSize: "13px",
                    color: "#fca5a5",
                    lineHeight: 1.5,
                  }}
                >
                  <p>{failure.message}</p>
                  {help && <PlaylistHelpLine help={help} />}
                  {recheck && (
                    <PrivateRecheck
                      offer={recheck}
                      checking={rechecking}
                      note={
                        // Every note is about one link; under another, say nothing.
                        recheckNote && recheckNote.key === ownSubmissionKey(playlistUrl)
                          ? recheckNote.note
                          : null
                      }
                      holdUntil={
                        recheckHold && recheckHold.key === ownSubmissionKey(playlistUrl)
                          ? recheckHold.until
                          : null
                      }
                      onRecheck={() => handleStart({ recheck: true })}
                    />
                  )}
                </div>
              )}
              {/* A check found the refused playlist public: no game starts
                  until the host presses Start (lib/auto-recheck.ts). */}
              {/* Always mounted, so a screen reader announces the line when it
                  fills — a live region inserted already full is often missed,
                  and nobody pressed anything to expect it. */}
              <div role="status" aria-live="polite">
                {!failure && setupMode === "single" && recheckFoundKey === ownSubmissionKey(playlistUrl) && (
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "12px 16px",
                      background: "rgba(29,185,84,0.1)",
                      border: "1px solid rgba(29,185,84,0.3)",
                      borderRadius: "8px",
                      fontSize: "13px",
                      color: "#86efac",
                      lineHeight: 1.5,
                    }}
                  >
                    {recheckFoundLine(locale)}
                  </div>
                )}
              </div>
              {starterPlace === "refusal" && starterChips}

            </div>
          </div>

          {/* The quiz is not a game played tonight, so it is not a row in
              "Who's playing?" — it is the thing to do instead. Its own card,
              under the form and above the fold for someone alone, where a
              text link under Start had sat below it. */}
          {/* The daily challenge (lib/daily.ts): five songs, the same for
              everyone today. Drawn after mount — the day and this device's
              result are client facts — and in the done state once played,
              where a tap shares the grid again instead of dealing twice. */}
          {dailyDrawn && dailyNo !== null && (
            <div ref={dailyCardRef} lang={setupLang(pageLocale)}>
              {dailyDone ? (
                <>
                  <button
                    type="button"
                    className={`quiz-card daily-card done${dailyArrived ? " arrived" : ""}`}
                    onClick={shareDailyAgain}
                  >
                    <span className="quiz-card-icon" aria-hidden>
                      <CalendarIcon />
                    </span>
                    <span>
                      <span className="quiz-card-title">
                        {copy.daily.done(dailyNo, dailyDone.score, DAILY_SIZE)} ·{" "}
                        {dailyCopied ? copy.daily.copied : copy.daily.shareAgain}
                      </span>
                      <span className="daily-card-grid" aria-hidden>
                        {dailyDone.grid.map((ok, i) => (
                          <span key={i} className={ok ? "ok" : undefined} />
                        ))}
                      </span>
                    </span>
                  </button>
                  <p className="daily-note">{copy.daily.tomorrow(dailyNo + 1)}</p>
                </>
              ) : (
                <button
                  type="button"
                  className={`quiz-card daily-card${dailyArrived ? " arrived" : ""}`}
                  onClick={startDaily}
                  disabled={dailyLoading}
                  aria-busy={dailyLoading}
                >
                  <span className="quiz-card-icon" aria-hidden>
                    <CalendarIcon />
                  </span>
                  <span>
                    <span className="quiz-card-title">{copy.daily.title(dailyNo)}</span>
                    <span className="quiz-card-sub">{dailyLoading ? copy.daily.loading : copy.daily.sub}</span>
                  </span>
                </button>
              )}
              {dailyError && (
                <p className="daily-error" role="alert">
                  {dailyError}
                </p>
              )}
            </div>
          )}

          <Link href={QUIZ_SETUP_HREF} className="quiz-card">
            <span className="quiz-card-icon" aria-hidden>
              <LinkIcon />
            </span>
            <span>
              <span className="quiz-card-title">{copy.quizCardTitle}</span>
              <span className="quiz-card-sub">{copy.quizCardSub}</span>
            </span>
          </Link>

          {/* Install pitch — under the card, for hosts who have run a game
              before. It arrives after hydration, so it sits where its late
              arrival moves nothing the host is already reading. */}
          <InstallBanner />

          {/* Prose for search engines and first-time visitors alike. Cut to
              the bone on 2026-10-26 ("too long and says nothing"), but not
              removed: 88% of first-time hosts arrive from Google, and this
              and the FAQ are most of the indexable text on the page AdSense
              once refused as low-value. Each answer folds, so a reader sees
              four questions, not four paragraphs; the folded text is still in
              the HTML and still matches the FAQPage JSON-LD above. */}
          <section className="seo-section">
            <h2 className="seo-h2">{copy.whatIsTitle}</h2>
            <p className="seo-p">
              {copy.whatIsBody}{" "}
              <a href="/about" className="text-link">{copy.howToPlay}</a>
            </p>
          </section>

          <section className="seo-section">
            <h2 className="seo-h2">{copy.faqTitle}</h2>
            <div className="faq-list">
              {copy.faqs.map((faq) => (
                <details key={faq.q} className="faq-item">
                  <summary><h3 className="faq-q">{faq.q}</h3></summary>
                  <p className="faq-a">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* A few of the guides, titles only — a teaser under a form, not a
              second index. HOME_GUIDES names which; the titles come from
              lib/guides.ts so a retitled guide is retitled here too. This is
              also the only link a new guide gets from the homepage, which is
              what gets it crawled. */}
          <section className="seo-section">
            <h2 className="seo-h2">{copy.guidesTitle}</h2>
            <ul className="guide-titles">
              {HOME_GUIDES.map((guide) => (
                <li key={guide.slug}>
                  <a href={`/guides/${guide.slug}`} className="text-link">{guide.navTitle} →</a>
                </li>
              ))}
              <li>
                <a href="/guides" className="text-link">{copy.allGuides}</a>
              </li>
            </ul>
          </section>

          {/* Forced on the pt page, where the reader is Portuguese; elsewhere
              it follows the device, as it always has. */}
          <ServiceNotice locale={pageLocale === "pt" ? "pt" : undefined} />
          <SiteFooter />

        </div>
      </main>
    </>
  );
}
