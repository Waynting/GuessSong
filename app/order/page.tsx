"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useRouter } from "next/navigation";
import type { Track } from "@/types";
import { trackEvent, type PlaylistSource } from "@/lib/analytics";
import {
  mergeRoomRoster,
  nameKey,
  scoreboardName,
  type BuzzerRoomHandle,
  type GamePlayer as Player,
  type MixedPlaylistMeta,
  type PlaylistKind,
} from "@/lib/game-session";
import type { BuzzerCapability, OrderReveal, ServerMessage } from "@/lib/buzzer-protocol";
import { useBuzzerSocket } from "@/lib/use-buzzer-socket";
import { useCardDrag } from "@/lib/use-card-drag";
import {
  orderCardsFor,
  orderRevealFor,
  phoneCoverage,
  phoneVerdictCounts,
  phonesInPlay,
  roomVerdict,
  sameDeal,
} from "@/lib/order-phone";
import { buzzerErrorMessage } from "@/lib/error-messages";
import { ORDER_COPY, orderLang, orderLocaleOf, type OrderLocale } from "@/lib/order-copy";
import { useErrorLocale } from "@/lib/use-error-locale";
import { gameScored, playerBand } from "@/lib/game-players";
import { hasTeams } from "@/lib/teams";
import { TeamGameOver, TeamScoreList } from "@/components/team-scoreboard";
import { loadGame } from "@/lib/game-storage";
import { useScreenWakeLock } from "@/lib/wake-lock";
import { LoopQr } from "@/components/loop-qr";
import { MusicAgeCard } from "@/components/music-age";
import { musicAge, type MusicAgeRound } from "@/lib/music-age";
import { streakLine, takeStreakResult, type StreakResult } from "@/lib/streak";
import { OrderChallenge } from "@/components/order-challenge";
import { challengeVerdict, type ChallengeScore } from "@/lib/challenge";
import { DailyResultCard } from "@/components/daily-result";
import {
  dailyGrid,
  dailyRound,
  gridScore,
  rememberDailyResult,
  type DailyResult,
  type DailyScore,
  type DailyTag,
} from "@/lib/daily";
import { formatMixList } from "@/lib/mix-export";
import {
  CARD_FOOTER_HEIGHT,
  createResultCanvas,
  drawCardBackground,
  drawCardHeader,
  drawCardFooter,
  shareOrDownloadCanvas,
} from "@/lib/result-image";
import {
  reportGameEnd,
  reportChallengeResult,
  reportDaily,
  reportGameLeft,
  reportGameOverTap,
  reportOrderPhoneRound,
  reportOrderRound,
} from "@/lib/loop-client";
import type { GameHostKind, GameScreen, SetupSource } from "@/lib/loop-stats";
import { getHostGameCount } from "@/lib/host-session";
import {
  MIXED_SETUP_HREF,
  PHONE_MEDIA_QUERY,
  gameOverOnward,
  gameScreenFor,
  readGameScreen,
} from "@/lib/game-over";
import {
  claimFirstPage,
  gameFingerprint,
  gamePageStorage,
  hostKindOf,
} from "@/lib/game-beacons";
import {
  ORDER_EXACT_POINTS,
  ORDER_OLDEST_POINTS,
  buildOrderRounds,
  readArrangement,
  orderLeftoverLine,
  orderRoundsPlayed,
  orderVerdict,
  releaseYear,
  trueOrder,
  type OrderPhoneCoverage,
  type OrderVerdict,
  type OrderRound,
  hostArranged,
  showDragCue,
} from "@/lib/order-game";
import { displayTitle } from "@/lib/quiz";
import { CardGrip } from "@/components/card-grip";

/**
 * "Put them in order": four songs face up, the room argues about which came
 * first, the host reveals the years and awards the points.
 *
 * ## Why a page of its own, and not a branch of /game
 *
 * `app/game/page.tsx` is 2,700 lines built around one `<audio>` element: a
 * round token so a resolving clip cannot land on the next round, a request
 * ledger so a refused `play()` cannot look like sound, a repair path for
 * rotted URLs, and a prefetch that spends a batch of upstream lookups the
 * moment it has tracks. Every one of those is pinned by a test that reads
 * that file. This game has no clip, so none of it applies — and a branch
 * inside that page would have had to prove, on every render, that none of
 * it ran. A page that never imports `lib/preview-client.ts` proves it by
 * construction; `tests/order-page.test.ts` reads this file for the import.
 *
 * What it shares with /game is everything that is not about audio: the
 * stored payload (`lib/game-storage.ts`), the first-page claim and the host
 * kind (`lib/game-beacons.ts`), the layout rule for Game Over
 * (`lib/game-over.ts`), the beacons (`lib/loop-client.ts`) and the result
 * card (`lib/result-image.ts`). The rules of the game itself — which cards
 * make a round, the true order, the verdict — are `lib/order-game.ts`,
 * where the suite can reach them.
 *
 * ## Why the host is still the judge
 *
 * Nobody types anything. The room says an order out loud, the host reveals
 * the real one and taps whoever called it; a wrong card is argued about,
 * not graded. Pass-the-phone with drag-to-order would make every round a
 * minute of one person holding the screen, and the point of this mode is
 * that the whole room is looking at the same four cards.
 *
 * ## …unless the game has a buzzer room: then every phone plays
 *
 * Started with the buzzer on, the payload carries the room's handle and the
 * round goes to every phone as well (`lib/order-phone.ts`). This page deals
 * each round to the room without its years, each player arranges their own
 * copy and locks in, and at the reveal this page grades every lock and sends
 * the years and the results back. Nobody judges; the scoreboard moves on its
 * own. The cards on this screen stay draggable, and once one has been moved
 * they are the host's own answer. Without a room — or with one this page
 * never reached — the round is the shared-screen game above, unchanged.
 */

type Phase = "showing" | "revealed" | "finished";

/** What this page can render beyond a buzzer: the round on the phones. */
const ORDER_CAPS: BuzzerCapability[] = ["order"];

/** A round played on the phones, as this page graded it at the reveal. */
interface PhoneRound {
  round: number;
  reveal: OrderReveal;
  /** Null when no phone was in play: the beacon has nothing to say. */
  coverage: OrderPhoneCoverage | null;
  /** playerId → name, as the room had them at the reveal. */
  names: Record<string, string>;
}

const ALBUM_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%231a1a1a'/%3E%3Ccircle cx='100' cy='100' r='40' fill='%23222'/%3E%3Ccircle cx='100' cy='100' r='10' fill='%23111'/%3E%3C/svg%3E";

export default function OrderPage() {
  const router = useRouter();
  const [rounds, setRounds] = useState<OrderRound[]>([]);
  /** Songs the deal could not use — no year, or a year every other card had. */
  const [leftover, setLeftover] = useState(0);
  /**
   * The payload's tracks as stored: what the mix list describes. `rounds`
   * is what gets played, and a song left out of the deal is still a song
   * somebody brought.
   */
  const [pool, setPool] = useState<Track[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [playlistName, setPlaylistName] = useState("");
  const [playlistSource, setPlaylistSource] = useState<PlaylistSource>("own");
  const [mixedMeta, setMixedMeta] = useState<MixedPlaylistMeta | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("showing");
  /** Who called the whole order this round, or null; doubles as the awarded flag. */
  const [exactWinner, setExactWinner] = useState<string | null>(null);
  const [oldestWinner, setOldestWinner] = useState<string | null>(null);
  // The room's answer: the cards in the order they have been dragged into,
  // for the round it belongs to. A new round starts from its deal.
  const [arrangement, setArrangement] = useState<{ round: number; ids: string[]; moved: boolean } | null>(null);
  const [scorePulse, setScorePulse] = useState<string | null>(null);
  /**
   * Every revealed round as `closeRound` closed it — its cards and the
   * verdict it already reported — for the music-age card at Game Over
   * (lib/music-age.ts). Kept from the one place a round closes, so there is
   * no second grading path; keyed by round index so a double entry cannot
   * count a round twice.
   */
  const [closedRounds, setClosedRounds] = useState<(MusicAgeRound & { round: number })[]>([]);
  /**
   * The buzzer room, when the game was started with one: the round is on
   * every phone too. Null is the shared-screen game, exactly as it was.
   */
  const [buzzerRoom, setBuzzerRoom] = useState<BuzzerRoomHandle | null>(null);
  /** The friend's score this game is played against, when it is a challenge. */
  const [against, setAgainst] = useState<ChallengeScore | null>(null);
  /**
   * The daily challenge this game is (lib/daily.ts), when its payload said so
   * and its five cards deal as one round; null for every other game.
   */
  const [daily, setDaily] = useState<DailyTag | null>(null);
  /** The day's result, set once by trackGameFinished after the reveal and stored. */
  const [dailyResult, setDailyResult] = useState<DailyResult | null>(null);
  /** The reveal this page graded and sent, for the round it belongs to. */
  const [phoneRound, setPhoneRound] = useState<PhoneRound | null>(null);
  /**
   * What this page last sent the room, so a snapshot that changes before the
   * room's answer lands does not send it again. Cleared by every `state`
   * replay, which is the room's word on what it actually holds.
   */
  const dealtRef = useRef<string | null>(null);
  const revealSentRef = useRef<number | null>(null);
  const deviceLocale = useErrorLocale();
  /**
   * The page's language, from the payload (lib/order-copy.ts): "pt" for a
   * game started from the Portuguese setup page, English otherwise. Errors
   * follow it for a Portuguese game and the device's language otherwise.
   */
  const [pageLocale, setPageLocale] = useState<OrderLocale>("en");
  const copy = ORDER_COPY[pageLocale];
  const locale = pageLocale === "en" ? deviceLocale : pageLocale;
  /** Null until an effect has asked — see gameScreenFor in lib/game-over.ts. */
  const [screen, setScreen] = useState<GameScreen | null>(null);
  const [mixCopied, setMixCopied] = useState(false);
  // The solo Game Over's streak line, set once by trackGameFinished.
  const [streakResult, setStreakResult] = useState<StreakResult | null>(null);
  const [mixFallback, setMixFallback] = useState<string | null>(null);

  // Read by what outlives a render: the leave beacon, which fires from a
  // listener registered once.
  const phaseRef = useRef<Phase>("showing");
  phaseRef.current = phase;
  // Read by the leave beacon, which runs from `pagehide` and so off the render.
  const playersRef = useRef<Player[]>([]);
  playersRef.current = players;
  // Mirrored for the leave beacon too: the arrangement of the round still
  // face down, and whether a buzzer room is in play. The beacon runs off
  // `pagehide`, outside a render, and reads `arranged` from the one source
  // the End Game beacon reads, the `arrangement` state; the recorder files
  // it as `order_bounce:<left|ended>:<moved|untouched>` (lib/loop-stats.ts).
  const arrangementRef = useRef(arrangement);
  arrangementRef.current = arrangement;
  const buzzerRoomRef = useRef(false);
  buzzerRoomRef.current = buzzerRoom !== null;
  const currentIndexRef = useRef(0);
  currentIndexRef.current = currentIndex;
  const roundCountRef = useRef(0);
  roundCountRef.current = rounds.length;
  /** Read on mount; "unknown" until then and whenever storage will not say. */
  const hostKindRef = useRef<GameHostKind>("unknown");
  const setupSourceRef = useRef<SetupSource | undefined>(undefined);
  // What the link was, for the end and leave beacons (lib/game-session.ts).
  const playlistKindRef = useRef<PlaylistKind>("playlist");
  // The single link's ref, which a solo player's best is kept under; none on a Mixed pool.
  const playlistRefRef = useRef<string | undefined>(undefined);
  /** False when this page is a reload of a game that already had one. */
  const firstPageRef = useRef<boolean | null>(null);
  const leftRef = useRef(false);
  const mountedRef = useRef(false);
  const gameStartTimeRef = useRef<number>(Date.now());
  const finishedTrackedRef = useRef(false);

  useEffect(() => {
    // Guarded read — lib/game-storage.ts. No game here means setup.
    const data = loadGame();
    if (!data || data.tracks.length === 0) { router.push("/"); return; }
    // A guess game that landed here belongs on its own page, with its clips.
    if (data.mode !== "order") { router.replace("/game"); return; }
    // The deal is derived from the stored list, not stored itself, so a
    // reload reads the same list and deals the same rounds. A list that
    // deals nothing — a rollback, a hand-edited payload — has no game in it.
    // A daily game is the day's five as one round, in the stored order — the
    // payload's order is the deal (lib/daily.ts). A daily tag over a list that
    // does not deal that way is played as an ordinary order game.
    const dailyDeal = data.daily ? dailyRound(data.tracks) : null;
    const built = dailyDeal ? { rounds: [dailyDeal], leftover: 0 } : buildOrderRounds(data.tracks);
    if (built.rounds.length === 0) { router.push("/"); return; }
    // The start on `/` bumped the count before it navigated here, so the
    // count is this game's index. Read now and kept.
    const hostGames = getHostGameCount();
    hostKindRef.current = hostKindOf(hostGames);
    setupSourceRef.current = data.setupSource;
    playlistKindRef.current = data.playlistKind ?? "playlist";
    playlistRefRef.current = data.playlistRef;
    // Claimed once per page, not once per effect run — StrictMode runs this
    // twice in development, and the second run would read its own page as a
    // reload.
    if (firstPageRef.current === null) {
      firstPageRef.current = claimFirstPage(
        gamePageStorage(),
        gameFingerprint(data.tracks, hostGames)
      );
    }
    setRounds(built.rounds);
    setLeftover(built.leftover);
    setPool(data.tracks);
    setPlayers(data.players);
    setPlaylistName(data.playlistName);
    setPlaylistSource(data.playlistSource);
    setMixedMeta(data.mixedPlaylistMeta ?? null);
    setBuzzerRoom(data.buzzerRoom ?? null);
    setAgainst(data.challenge ?? null);
    setPageLocale(orderLocaleOf(data.locale));
    setDaily(dailyDeal && data.daily ? data.daily : null);
    gameStartTimeRef.current = Date.now();
  }, [router]);

  // The room, when there is one. The roster fills the scoreboard the way
  // /game's does — additively, by name (`mergeRoomRoster`) — because scores
  // are awarded by name and a phone that is not a row earns nothing.
  const onRoomMessage = useCallback((msg: ServerMessage) => {
    if (msg.type === "state") {
      dealtRef.current = null;
      revealSentRef.current = null;
    }
    if (msg.type === "state" || msg.type === "players") {
      const list = msg.type === "state" ? msg.snapshot.players : msg.players;
      setPlayers((prev) => mergeRoomRoster(prev, list.map((p) => p.name)));
    }
  }, []);
  const room = useBuzzerSocket({
    code: buzzerRoom?.code ?? null,
    name: buzzerRoom?.hostName ?? "",
    hostToken: buzzerRoom?.hostToken,
    caps: ORDER_CAPS,
    onServerMessage: onRoomMessage,
  });
  const { snapshot: roomSnapshot, connected: roomConnected, hostOrderDeal, hostOrderReveal } = room;

  // Deal the round on screen to the phones, whenever the room holds anything
  // else: a new round, a reconnect that found the room on another one, the
  // first join after a reload. Never while the room holds this very deal —
  // a re-deal wipes every lock.
  useEffect(() => {
    if (!buzzerRoom || !roomConnected || !roomSnapshot || phase !== "showing") return;
    const current = rounds[currentIndex];
    if (!current) return;
    const cards = orderCardsFor(current);
    const held = roomSnapshot.order;
    if (held && held.round === currentIndex && held.phase === "arranging" && sameDeal(held.cards, cards)) return;
    const key = `${currentIndex}:${cards.map((c) => c.id).join(",")}`;
    if (dealtRef.current === key) return;
    dealtRef.current = key;
    hostOrderDeal(currentIndex, cards);
  }, [buzzerRoom, roomConnected, roomSnapshot, phase, rounds, currentIndex, hostOrderDeal]);

  // A reveal the room never got — sent while the socket was down — goes
  // again once a replay shows the room still arranging this round.
  useEffect(() => {
    if (!roomConnected || phase !== "revealed" || phoneRound?.round !== currentIndex) return;
    const held = roomSnapshot?.order;
    if (!held || held.round !== currentIndex || held.phase !== "arranging") return;
    if (revealSentRef.current === currentIndex) return;
    revealSentRef.current = currentIndex;
    hostOrderReveal(currentIndex, phoneRound.reveal);
  }, [roomConnected, roomSnapshot, phase, phoneRound, currentIndex, hostOrderReveal]);

  // The phone is the screen, and left alone through an argument about 1997
  // it locks. Held for the whole game, final scores included.
  useScreenWakeLock(rounds.length > 0);

  // Which layout this is. In an effect because the server has no viewport.
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(PHONE_MEDIA_QUERY);
    const read = () => setScreen(gameScreenFor(query.matches));
    read();
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", read);
      return () => query.removeEventListener("change", read);
    }
    query.addListener(read);
    return () => query.removeListener(read);
  }, []);

  /**
   * The page went away with the game unfinished. Once per page, first page
   * of a game only — the reasoning is `reportLeave` in app/game/page.tsx and
   * `claimFirstPage` in lib/game-beacons.ts, and it is the same here: a
   * reload is round one again with no start beacon.
   */
  const reportLeave = useCallback((via: "unload" | "navigation") => {
    if (leftRef.current) return;
    if (roundCountRef.current === 0) return;
    if (phaseRef.current === "finished") return;
    // A game already reported as ended is not also a leave: the daily
    // challenge reports its end at the reveal, before Game Over is drawn.
    if (finishedTrackedRef.current) return;
    leftRef.current = true;
    if (firstPageRef.current === false) return;
    // The shared screen's drag only. A buzzer room's phones arrange for
    // themselves, so the room sends no `arranged`, as closeRound sends none
    // for a phone round.
    const arranged = buzzerRoomRef.current
      ? undefined
      : hostArranged(arrangementRef.current, currentIndexRef.current);
    reportGameLeft(
      orderRoundsPlayed(currentIndexRef.current, phaseRef.current),
      hostKindRef.current,
      via,
      setupSourceRef.current,
      "order",
      playerBand(playersRef.current.length),
      gameScored(playersRef.current),
      arranged,
      playlistKindRef.current
    );
  }, []);

  // `pagehide`, not `visibilitychange`: a phone that locks mid-argument
  // hides the tab and the game is still going. The unmount is the back
  // gesture, reported a tick late so StrictMode's remount is not a leave.
  useEffect(() => {
    mountedRef.current = true;
    const onPageHide = () => reportLeave("unload");
    window.addEventListener("pagehide", onPageHide);
    return () => {
      mountedRef.current = false;
      window.removeEventListener("pagehide", onPageHide);
      window.setTimeout(() => {
        if (!mountedRef.current) reportLeave("navigation");
      }, 0);
    };
  }, [reportLeave]);

  function pulseScore(name: string) {
    setScorePulse(name);
    setTimeout(() => setScorePulse(null), 600);
  }

  /** Whoever called the whole order. One award per round. */
  function awardExact(requested: string) {
    if (exactWinner !== null) return;
    // The row keeps the scoreboard's spelling, whatever the tap carried.
    const playerName = scoreboardName(players, requested);
    if (playerName === null) return;
    setExactWinner(playerName);
    pulseScore(playerName);
    setPlayers((prev) =>
      prev.map((p) => (p.name === playerName ? { ...p, score: p.score + ORDER_EXACT_POINTS } : p))
    );
  }

  /** Whoever named the oldest song. The consolation, one per round. */
  function awardOldest(requested: string) {
    if (oldestWinner !== null) return;
    const playerName = scoreboardName(players, requested);
    if (playerName === null) return;
    setOldestWinner(playerName);
    pulseScore(playerName);
    setPlayers((prev) =>
      prev.map((p) => (p.name === playerName ? { ...p, score: p.score + ORDER_OLDEST_POINTS } : p))
    );
  }

  function reveal() {
    cardDrag.cancel();
    setPhase("revealed");
    const round = rounds[currentIndex];
    // With a room this page reached, the phones are the answers and this
    // page grades them. A room it never reached falls through to the
    // shared-screen game below, award rows and all, so a Worker outage
    // costs the phones and not the round.
    if (buzzerRoom && roomSnapshot && round) {
      revealToRoom(round);
      return;
    }
    // One player has nobody to argue with and nobody to judge them: the
    // arrangement on the screen is their answer, so it is scored as one.
    // A room keeps the host's two award rows — the screen holds one order,
    // and only the room knows whose it was.
    if (players.length === 1 && round) {
      const result = readArrangement(arrangedIds, round);
      if (result.exact) awardExact(players[0].name);
      if (result.oldest) awardOldest(players[0].name);
    }
  }

  /**
   * Grade every seat in the room, send the years and the results to the
   * phones, and put the points on the scoreboard. Every seat that earned
   * points gets them — no one-of-each here (lib/order-phone.ts).
   */
  function revealToRoom(round: OrderRound) {
    if (!roomSnapshot) return;
    const held = roomSnapshot.order?.round === currentIndex ? roomSnapshot.order : null;
    const arrangements: Record<string, readonly string[]> = { ...(held?.arrangements ?? {}) };
    // The host's seat has no Lock in: this screen is its answer once moved.
    if (hostMoved) arrangements[room.playerId] = arrangedIds;
    const seats = roomSnapshot.players;
    const result = orderRevealFor(round, seats.map((p) => p.playerId), arrangements);
    const names = Object.fromEntries(seats.map((p) => [p.playerId, p.name]));
    const locked = held?.locked ?? [];
    const phones = phonesInPlay(seats, locked, room.playerId).map((p) => p.playerId);
    revealSentRef.current = currentIndex;
    hostOrderReveal(currentIndex, result);
    setPhoneRound({ round: currentIndex, reveal: result, coverage: phoneCoverage(phones, locked), names });

    const earned = new Map<string, number>();
    for (const [id, r] of Object.entries(result.results)) {
      if (r.points > 0 && names[id]) {
        const key = nameKey(names[id]);
        earned.set(key, (earned.get(key) ?? 0) + r.points);
      }
    }
    setPlayers((prev) =>
      mergeRoomRoster(prev, Object.values(names)).map((p) => {
        const points = earned.get(nameKey(p.name)) ?? 0;
        return points > 0 ? { ...p, score: p.score + points } : p;
      })
    );
    const top = Object.entries(result.results).find(([, r]) => r.verdict === "exact") ?? Object.entries(result.results).find(([, r]) => r.points > 0);
    if (top && names[top[0]]) pulseScore(scoreboardName(players, names[top[0]]) ?? names[top[0]]);
  }

  function setIds(ids: string[]) {
    setArrangement({ round: currentIndex, ids, moved: true });
  }

  /**
   * A revealed round is closing — Next Round, or End Game with the years
   * up. Reports how the host scored it, once, to both destinations. A round
   * still face down is not a round played and reports nothing.
   */
  function closeRound() {
    if (phase !== "revealed") return;
    const closing = currentIndex;
    const cardsOf = rounds[closing]?.tracks ?? [];
    const keep = (verdict: OrderVerdict) =>
      setClosedRounds((prev) =>
        prev.some((r) => r.round === closing) ? prev : [...prev, { round: closing, verdict, tracks: cardsOf }]
      );
    // A round on the phones: `order_round` as the best answer in the room,
    // so that line still sums to rounds played, and `order_phone` for how
    // the phones did. No `arranged` — that is the shared screen's drag.
    if (phoneRound?.round === currentIndex) {
      const verdict = roomVerdict(phoneRound.reveal);
      reportOrderRound(verdict, currentIndex + 1);
      keep(verdict);
      if (phoneRound.coverage) {
        reportOrderPhoneRound(currentIndex + 1, phoneRound.coverage, phoneVerdictCounts(phoneRound.reveal));
      }
      return;
    }
    // GA4's round_completed is the guess game's and carries no mode, so it
    // is not sent from here; order_round_resolved is this game's round.
    const verdict = orderVerdict({ exact: exactWinner !== null, oldest: oldestWinner !== null });
    reportOrderRound(verdict, currentIndex + 1, hostArranged(arrangement, currentIndex));
    keep(verdict);
  }

  /**
   * Fire game_finished exactly once (guards endGame + nextRound double entry).
   * `endedEarly` is the caller's to say: End Game before the last reveal is
   * early; the last round closing is not.
   */
  function trackGameFinished(endedEarly: boolean) {
    if (finishedTrackedRef.current) return;
    finishedTrackedRef.current = true;
    const roundsPlayed = orderRoundsPlayed(currentIndex, phase);
    // A game of one that played at least a round writes the day streak and
    // this playlist's best, here and only here — the once-per-game guard
    // above is what keeps a re-render from counting it twice. A room's
    // scoreboard is nobody's personal best. lib/streak.ts.
    const soloStreak =
      players.length === 1 && roundsPlayed >= 1
        ? takeStreakResult({ ref: playlistRefRef.current, score: players[0].score })
        : null;
    if (soloStreak) setStreakResult(soloStreak);
    // The layout is read here, in the click: it names the screen this tap
    // is about to draw.
    const layout = readGameScreen();
    reportGameEnd(endedEarly ? "ended_early" : "played_out", roundsPlayed, {
      host: hostKindRef.current,
      ...(layout ? { screen: layout } : {}),
      ...(setupSourceRef.current ? { source: setupSourceRef.current } : {}),
      mode: "order",
      players: playerBand(players.length),
      scored: gameScored(players),
      // A team game (lib/teams.ts): `game_end_teams:<end>`, beside `game_teams:on`.
      ...(hasTeams(players) ? { teams: true } : {}),
      // Whether this Game Over draws the Mixed link — the link's denominator.
      linkDrawn: gameOverOnward(layout, players.length).mixedLink,
      // Whether the round still face down had been touched — read at round
      // zero only, as `order_bounce:ended`. The shared screen's drag only: a
      // buzzer room's phones arrange for themselves, so it sends none.
      ...(buzzerRoom ? {} : { arranged: hostArranged(arrangement, currentIndex) }),
      playlistKind: playlistKindRef.current,
      // A game of one: the day streak and this playlist's best, banded.
      ...(soloStreak ? { streak: soloStreak.band } : {}),
      ...(soloStreak?.best ? { best: soloStreak.best.outcome } : {}),
    });
    // A friend's challenge game: won, lost or tied against the score in the
    // link, once — this function is the once (`finishedTrackedRef`). Scores
    // are already on the board: a round is awarded at its reveal.
    if (against && players.length === 1) {
      reportChallengeResult(challengeVerdict(players[0].score, against.score));
    }
    // The daily challenge, once it was revealed: the grid is read off the
    // arrangement the reveal scored, stored for the day (one attempt per
    // device — the setup card shows it instead of a second deal) and counted.
    // Ended before the reveal, it is no result: nothing is stored, so the
    // card on `/` still offers the day's five.
    if (daily && phase === "revealed" && rounds[0]) {
      const grid = dailyGrid(arrangedIds, rounds[0]);
      const finished: DailyResult = { day: daily.day, grid, score: gridScore(grid) };
      rememberDailyResult(finished);
      setDailyResult(finished);
      reportDaily("finished", finished.score as DailyScore);
    }
    trackEvent("game_finished", {
      rounds_played: roundsPlayed,
      // Rounds, for this game: a card is not a track that was played.
      total_tracks: rounds.length,
      duration_seconds: Math.round((Date.now() - gameStartTimeRef.current) / 1000),
      playlist_source: playlistSource,
      game_mode: "order",
      ended_early: endedEarly,
      host_kind: hostKindRef.current,
    });
  }

  function nextRound() {
    closeRound();
    if (currentIndex + 1 >= rounds.length) {
      trackGameFinished(false);
      setPhase("finished");
    } else {
      // The ref moves with the state rather than a render behind it, for
      // the leave beacon.
      currentIndexRef.current = currentIndex + 1;
      setCurrentIndex((i) => i + 1);
      setPhase("showing");
      setExactWinner(null);
      setOldestWinner(null);
    }
  }

  // The daily challenge is one round for one player, so its reveal *is* the
  // finish: the result is stored, counted and its grid drawn on the reveal
  // screen, under the years. Behind the extra "see final scores" tap, 72% of
  // daily starts never reached the grid (2026-11-20 → 22: 1,197 started, 341
  // finished). Not a jump to Game Over: that overlay covers the years, the
  // answer the player just asked for. An effect rather than a call inside
  // reveal(): trackGameFinished reads the phase and the score reveal() has
  // only just set, so it runs on the render that has them. Its own ref is the
  // once, so the later "see final scores" tap closes the round and nothing
  // else.
  useEffect(() => {
    if (!daily || phase !== "revealed" || players.length !== 1) return;
    trackGameFinished(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires on the reveal render; trackGameFinished guards the once
  }, [daily, phase]);

  function endGame() {
    closeRound();
    trackGameFinished(currentIndex + 1 < rounds.length || phase !== "revealed");
    setPhase("finished");
  }

  function playAgain() {
    reportGameOverTap("play_again", screen);
    router.push("/");
  }

  /** The phone's way onward from Game Over — a real href, routed client-side on a plain tap. */
  function openMixedSetup(event: ReactMouseEvent<HTMLAnchorElement>) {
    reportGameOverTap("mixed", screen);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    router.push(MIXED_SETUP_HREF);
  }

  /** Put the merged tracklist on the clipboard; show it if the browser refuses. */
  async function copyMixList() {
    const text = formatMixList({
      tracks: pool,
      contributorNames: mixedMeta?.contributorNames ?? [],
      playlistName,
    });
    try {
      await navigator.clipboard.writeText(text);
      setMixCopied(true);
      window.setTimeout(() => setMixCopied(false), 2500);
    } catch {
      setMixFallback(text);
    }
  }

  async function downloadResultImage() {
    const W = 640;
    const rowH = 64;
    const headerH = 200;
    const footerH = CARD_FOOTER_HEIGHT;
    const H = headerH + sortedPlayers.length * rowH + footerH;
    const { canvas, ctx } = createResultCanvas(W, H);

    drawCardBackground(ctx, W, H);
    drawCardHeader(ctx, {
      width: W,
      kicker: "GUESS SONG",
      title: copy.finalScores,
      subtitle: copy.resultSubtitle(playlistName),
    });

    sortedPlayers.forEach((p, idx) => {
      const y = headerH + idx * rowH;
      const isWinner = idx === 0 && p.score === maxScore && maxScore > 0;
      if (isWinner) {
        ctx.fillStyle = "rgba(29,185,84,0.08)";
        ctx.fillRect(24, y + 4, W - 48, rowH - 8);
      }
      ctx.font = "bold 22px sans-serif";
      ctx.fillStyle = idx === 0 ? "#1DB954" : idx === 1 ? "#aaaaaa" : idx === 2 ? "#cd7f32" : "#333333";
      ctx.fillText(String(idx + 1), 44, y + rowH / 2 + 8);

      ctx.font = `${isWinner ? "700" : "500"} 18px sans-serif`;
      ctx.fillStyle = isWinner ? "#ffffff" : "#cccccc";
      let nameText = p.name;
      while (ctx.measureText(nameText).width > 360 && nameText.length > 1) {
        nameText = nameText.slice(0, -1);
      }
      if (nameText !== p.name) nameText += "…";
      ctx.fillText(nameText, 90, y + rowH / 2 + 8);

      ctx.font = "bold 28px sans-serif";
      ctx.fillStyle = isWinner ? "#1DB954" : "#555555";
      const scoreStr = String(p.score);
      ctx.fillText(scoreStr, W - 44 - ctx.measureText(scoreStr).width, y + rowH / 2 + 10);
      ctx.font = "11px sans-serif";
      ctx.fillStyle = "#444";
      ctx.fillText(copy.pts, W - 40, y + rowH / 2 + 10);
    });

    drawCardFooter(ctx, W, headerH + sortedPlayers.length * rowH + 20);
    const outcome = await shareOrDownloadCanvas(
      canvas,
      `guesssong-results-${Date.now()}.png`,
      "GuessSong results"
    );
    trackEvent("result_shared", {
      card_type: "scores",
      outcome,
      playlist_source: playlistSource,
    });
  }

  const round = rounds[currentIndex];
  const isRevealed = phase === "revealed" || phase === "finished";
  // Face down: the deal's order. Revealed: oldest first, with each card's
  // slot in the deal beside it so a card that was already in the right
  // place lights up — the room's own reading of how close it was.
  const dealt = round?.tracks ?? [];
  // The room's order for this round: the drag's, or the deal until someone
  // moves a card. Revealed, the cards go up oldest first and each is marked
  // against the slot the room had put it in.
  const arrangedIds =
    arrangement?.round === currentIndex ? arrangement.ids : dealt.map((t) => t.id);
  const byId = new Map(dealt.map((t) => [t.id, t]));
  const arranged = arrangedIds.map((id) => byId.get(id)).filter((t): t is Track => t !== undefined);
  const cards = isRevealed && round ? trueOrder(round) : arranged;
  const slotOf = new Map(arrangedIds.map((id, i) => [id, i]));
  const letterOf = new Map(dealt.map((t, i) => [t.id, String.fromCharCode(65 + i)]));
  const result = round ? readArrangement(arrangedIds, round) : null;
  const solo = players.length === 1;
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  // Two teams (lib/teams.ts): the scoreboard and Game Over add each side up.
  // Awards stay per player, so a buzzer or order-phone award by name still
  // lands on a row, and the totals follow from it.
  const teamGame = hasTeams(players);
  const maxScore = sortedPlayers[0]?.score ?? 0;
  const leftoverLine = orderLeftoverLine(leftover, pageLocale);
  const onward = gameOverOnward(screen, players.length);
  // The year the rounds you got right sit in, or null when none scored — the
  // card then renders nothing, and reports no impression (lib/music-age.ts).
  const ears = phase === "finished" ? musicAge(closedRounds) : null;
  const lastRound = currentIndex + 1 >= rounds.length;
  const hostMoved = hostArranged(arrangement, currentIndex);
  // The first screen's two cues, both derived from state and never from a
  // timer: the last card beckons until something moves (lib/order-game.ts),
  // and Reveal stays a green-bordered ghost on round one until it does. A
  // room's phones arrange for themselves, so neither runs with one in play.
  const beckon = phase === "showing" && showDragCue({ round: currentIndex, moved: hostMoved, phones: Boolean(buzzerRoom) });
  const revealUntouched = currentIndex === 0 && !hostMoved && !buzzerRoom;
  // The one drag, shared with the phones (lib/use-card-drag.ts). Live only
  // while the cards are face down.
  const cardDrag = useCardDrag(arrangedIds, phase === "showing", setIds);
  const { drag } = cardDrag;
  // This round was graded from the phones: their results replace the award
  // rows, and the marks against this screen's order mean something only
  // when the host made it an answer by moving a card.
  const phoneResults = phoneRound?.round === currentIndex ? phoneRound : null;
  const marked = !phoneResults || hostMoved;
  const lockedNow = roomSnapshot?.order?.round === currentIndex ? roomSnapshot.order.locked : [];
  const phonesNow = phonesInPlay(roomSnapshot?.players ?? [], lockedNow, room.playerId);
  const lockedSet = new Set(lockedNow);

  if (rounds.length === 0) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#111", color: "#555", fontFamily: "Outfit, sans-serif" }}>
        {copy.loading}
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { overflow: hidden; max-width: 100vw; }
        body { background: #111; color: #f0f0f0; font-family: 'Outfit', sans-serif; }
        /* A drag past the top of the card is Android's pull-to-refresh, and a
           refresh is round one with the scores wiped. */
        html, body { overscroll-behavior-y: none; }

        /* Phones: every control has a :active rule, so the platform's grey
           flash is noise on top of it; two quick taps on Next Round are not
           a zoom; nothing here is prose. Hover rules sit behind
           (hover: hover) throughout, because a tap leaves :hover applied. */
        button, a { -webkit-tap-highlight-color: transparent; }
        button { touch-action: manipulation; -webkit-user-select: none; user-select: none; }

        :root { --radius: 12px; }

        .game-layout {
          display: grid;
          grid-template-rows: 56px minmax(0, 1fr);
          /* minmax(0, 1fr), never 1fr: a bare 1fr lets the column grow to
             the top bar's one-line contents and run past a phone's edge
             under overflow: hidden. */
          grid-template-columns: minmax(0, 1fr) 300px;
          height: 100dvh;
          max-height: 100dvh;
          overflow: hidden;
          background: #111;
        }

        .top-bar {
          grid-column: 1 / -1;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 0 24px;
          background: rgba(17,17,17,0.95);
          border-bottom: 1px solid #222;
          backdrop-filter: blur(8px);
        }
        .round-badge {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 600;
          color: #666;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .round-num {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px;
          color: #1DB954;
          letter-spacing: 0.05em;
        }
        .playlist-name {
          font-size: 13px;
          color: #555;
          font-weight: 400;
          max-width: 300px;
          min-width: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .round-badge, .end-game-btn { flex-shrink: 0; }

        .main-area {
          position: relative;
          overflow-y: auto;
          overflow-x: hidden;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 32px;
        }

        .game-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 540px;
          background: rgba(20,20,20,0.92);
          border: 1px solid #2a2a2a;
          border-radius: var(--radius);
          padding: 24px 28px 28px;
          backdrop-filter: blur(20px);
          box-shadow: 0 24px 80px rgba(0,0,0,0.6);
        }

        /* The four cards. One column: a row is a title, a credit and a
           cover, and four of them read top to bottom as "a list to put in
           order" where a grid reads as four unrelated tiles. */
        /* Face down it is an instruction — the only sentence on the screen
           that says "drag" — so it reads as one: sentence case, and a grey
           that passes AA on the card (#555 was 2.3:1, under a full-width
           green button the screen advertised "press" over "drag"). Revealed
           it is a result, and keeps the green uppercase. */
        .order-prompt {
          text-align: center;
          color: #9a9a9a;
          font-size: 13px;
          margin-bottom: 14px;
        }
        .order-prompt.revealed { color: #1DB954; letter-spacing: 0.06em; text-transform: uppercase; }
        .order-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
        .order-card {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          padding: 8px 12px 8px 10px;
          background: #161616;
          border: 1.5px solid #262626;
          border-radius: var(--radius);
        }
        /* Already in the right slot when the years went up. */
        .order-card.in-place { border-color: rgba(29,185,84,0.6); background: rgba(29,185,84,0.07); }
        .order-slot {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px;
          line-height: 1;
          color: #444;
          width: 22px;
          text-align: center;
          flex-shrink: 0;
          letter-spacing: 0.04em;
        }
        .order-card.in-place .order-slot { color: #1DB954; }
        /* Face down, a card is something to pick up: grab it anywhere. The
           list is four cards on a screen that does not scroll, so taking
           the touch from the page costs nothing. */
        .order-card.movable {
          cursor: grab;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
        }
        @media (hover: hover) { .order-card.movable:hover { border-color: #3a3a3a; } }
        .order-card.movable:active { border-color: #1DB954; transition: none; }
        .order-card.movable:focus-visible { outline: 2px solid #1DB954; outline-offset: 2px; }
        .order-card.lifted {
          position: relative;
          z-index: 2;
          cursor: grabbing;
          border-color: #1DB954;
          background: #1c1c1c;
          box-shadow: 0 10px 28px rgba(0,0,0,0.55);
        }
        .order-card.missed { border-color: rgba(239,68,68,0.35); }
        /* The grip (components/card-grip.tsx), at the trailing edge where
           the year goes at the reveal: the card is the same width face
           down and face up. Green while the card is in hand. */
        .card-grip { color: #666; flex-shrink: 0; }
        .order-card.lifted .card-grip { color: #1DB954; }
        .order-mark { display: flex; flex-direction: column; align-items: flex-end; flex-shrink: 0; }
        .order-was { font-size: 11px; color: #f87171; white-space: nowrap; }
        .order-result {
          text-align: center;
          font-size: 14px;
          color: #bbb;
          margin-bottom: 12px;
        }
        .order-result.exact { color: #1DB954; font-weight: 600; }
        /* Under the verdict when the deal was revealed untouched and scored
           nothing: the host otherwise loses without being told what they
           did not do. Never beside a score — an untouched deal is still
           graded, and the top card is the oldest one time in four. */
        .order-untouched { margin: -4px 0 12px; font-size: 12.5px; line-height: 1.4; color: #888; text-align: center; }
        .score-row-done.missed { color: #666; }
        .order-art {
          width: 56px;
          height: 56px;
          border-radius: 8px;
          object-fit: cover;
          background: #1a1a1a;
          flex-shrink: 0;
          /* The cover is a hint, not an answer, but a long press on iOS
             still opens a sheet over the game. */
          pointer-events: none;
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          user-select: none;
        }
        .order-text { flex: 1; min-width: 0; }
        .order-title {
          font-size: 15px;
          font-weight: 600;
          color: #f0f0f0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .order-artist, .order-album, .order-from {
          font-size: 12.5px;
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .order-artist { color: #888; }
        .order-album { color: #555; font-size: 11.5px; }
        .order-from { color: #1DB954; font-size: 11.5px; }
        .order-year {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 26px;
          line-height: 1;
          color: #1DB954;
          letter-spacing: 0.04em;
          flex-shrink: 0;
          min-width: 52px;
          text-align: right;
          text-shadow: 0 0 16px rgba(29,185,84,0.4);
          animation: pop-in 0.3s cubic-bezier(0.175,0.885,0.32,1.275);
        }
        @keyframes pop-in { from{transform:scale(0.6);opacity:0} to{transform:scale(1);opacity:1} }
        .order-note { margin-top: 10px; font-size: 12px; line-height: 1.4; color: #555; text-align: center; }
        /* An instruction, like the prompt over the cards, so it takes the prompt's
           grey: #555 is 2.3:1 on the card, and this is the line a stuck host needs. */
        .order-note.order-unsure { color: #9a9a9a; font-size: 13px; }

        /* The round on the phones: who has locked in, then how each did. */
        .phone-status { margin-bottom: 12px; text-align: center; }
        .phone-status-line { font-size: 13px; color: #888; }
        .phone-status-line.error { color: #fca5a5; }
        .phone-chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 8px; }
        .phone-chip {
          font-size: 12px;
          color: #777;
          padding: 4px 10px;
          border: 1px solid #2a2a2a;
          border-radius: var(--radius);
          max-width: 140px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .phone-chip.locked { color: #1DB954; border-color: rgba(29,185,84,0.45); }
        .text-btn {
          background: none;
          border: none;
          padding: 0;
          color: #f0f0f0;
          font: inherit;
          text-decoration: underline;
          cursor: pointer;
        }
        .text-btn:active { color: #bbb; transition: none; }
        .phone-results { display: flex; flex-direction: column; gap: 4px; margin-bottom: 14px; }
        .phone-result {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          min-width: 0;
          padding: 6px 12px;
          font-size: 14px;
          color: #888;
          background: #161616;
          border-radius: 8px;
        }
        .phone-result.scored { color: #1DB954; background: rgba(29,185,84,0.07); }
        .phone-result-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #ddd; }
        .phone-result-verdict { flex-shrink: 0; }

        .btn-primary {
          display: block;
          width: 100%;
          padding: 12px;
          background: #1DB954;
          color: #000;
          font-family: 'Outfit', sans-serif;
          font-size: 15px;
          font-weight: 700;
          border: none;
          border-radius: var(--radius);
          cursor: pointer;
          transition: background 0.15s, transform 0.1s;
        }
        @media (hover: hover) { .btn-primary:hover { background: #1ed760; transform: translateY(-1px); } }
        /* Pressed states land on touchstart: transition: none here, so the
           ease on the base rule runs on release only. */
        .btn-primary:active { transform: scale(0.98); transition: none; }
        .btn-primary.next { margin: 0 auto; min-width: 180px; width: fit-content; }

        .btn-ghost {
          padding: 12px 16px;
          background: transparent;
          color: #666;
          font-family: 'Outfit', sans-serif;
          font-size: 14px;
          font-weight: 500;
          border: 1.5px solid #2a2a2a;
          border-radius: var(--radius);
          cursor: pointer;
          transition: all 0.15s;
          white-space: nowrap;
        }
        @media (hover: hover) { .btn-ghost:hover { border-color: #444; color: #999; } }
        .btn-ghost:active { border-color: #444; color: #999; background: rgba(255,255,255,0.06); transform: scale(0.98); transition: none; }
        .btn-ghost.compact { padding: 9px 14px; min-height: 36px; font-size: 12.5px; font-weight: 500; color: #777; }
        /* Reveal on the first round, until a card has moved: the primary's
           box with a green border instead of a green fill, so the screen
           stops shouting "reveal" over "drag" without the button reading as
           disabled (a grey ghost does, on this theme). Same height as
           .btn-primary — the border is taken out of the padding — so the
           swap on the first move changes colour and nothing else. */
        .btn-ghost.btn-ghost-accent {
          display: block;
          width: 100%;
          padding: 10.5px 12px;
          border: 1.5px solid #1DB954;
          color: #1DB954;
          font-size: 15px;
          font-weight: 700;
        }
        @media (hover: hover) { .btn-ghost.btn-ghost-accent:hover { border-color: #1ed760; color: #1ed760; background: rgba(29,185,84,0.06); } }
        .btn-ghost.btn-ghost-accent:active { border-color: #1DB954; color: #1DB954; background: rgba(29,185,84,0.12); transform: scale(0.98); transition: none; }

        .end-game-btn {
          background: none;
          border: 1px solid #2a2a2a;
          border-radius: var(--radius);
          color: #888;
          font-size: 12px;
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          padding: 6px 12px;
          cursor: pointer;
          transition: color 0.15s, border-color 0.15s;
        }
        @media (hover: hover) { .end-game-btn:hover { color: #1DB954; border-color: #1DB954; } }
        .end-game-btn:active { color: #1DB954; border-color: #1DB954; transform: scale(0.97); transition: none; }

        .who-scored {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #555;
          margin-bottom: 10px;
          text-align: center;
        }
        .player-picker { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 14px; }
        .player-pick-btn {
          padding: 9px 18px;
          border-radius: var(--radius);
          font-family: 'Outfit', sans-serif;
          font-size: 14px;
          font-weight: 600;
          border: 1.5px solid #2a2a2a;
          background: #1a1a1a;
          color: #ccc;
          cursor: pointer;
          transition: all 0.15s;
        }
        @media (hover: hover) { .player-pick-btn:hover { border-color: #1DB954; color: #1DB954; background: rgba(29,185,84,0.08); } }
        .player-pick-btn:active { background: rgba(29,185,84,0.15); border-color: #1DB954; transform: scale(0.97); transition: none; }
        .player-pick-btn.compact { padding: 8px 12px; min-height: 32px; font-size: 12px; font-weight: 500; color: #999; }
        .score-row-compact {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-bottom: 14px;
        }
        .score-row-label {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #999;
          flex-basis: 100%;
          text-align: center;
          white-space: nowrap;
        }
        .score-row-done { font-size: 12px; color: #1DB954; }
        .awarded-line { text-align: center; color: #1DB954; font-size: 13px; margin-bottom: 14px; }

        /* SIDEBAR */
        .sidebar {
          border-left: 1px solid #1e1e1e;
          background: #0e0e0e;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .sidebar-header {
          padding: 16px 20px 12px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #444;
          border-bottom: 1px solid #1a1a1a;
        }
        .score-list { flex: 1; overflow-y: auto; padding: 8px 0; }
        .score-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 20px;
          transition: background 0.15s;
          gap: 12px;
        }
        .score-row.leader { background: rgba(29,185,84,0.05); }
        .score-row-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .rank-num { font-size: 11px; color: #333; font-weight: 600; width: 16px; text-align: center; flex-shrink: 0; }
        .rank-num.first { color: #1DB954; }
        .player-name-score {
          font-size: 14px;
          font-weight: 500;
          color: #ccc;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .player-name-score.leader { color: #fff; }
        .score-chip {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 20px;
          color: #555;
          letter-spacing: 0.04em;
          transition: color 0.3s;
          flex-shrink: 0;
        }
        .score-chip.leader { color: #1DB954; }
        .score-chip.pulse { animation: score-pop 0.5s cubic-bezier(0.175,0.885,0.32,1.275); }
        @keyframes score-pop { 0%{transform:scale(1)} 50%{transform:scale(1.5);color:#1DB954} 100%{transform:scale(1)} }

        /* FINISHED STATE — the game page's, so the two Game Overs are one screen */
        .finished-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(10,10,10,0.97);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: 28px 24px calc(24px + env(safe-area-inset-bottom));
          animation: fade-in 0.4s ease;
          overflow-x: hidden;
          overflow-y: auto;
        }
        @keyframes fade-in { from{opacity:0} to{opacity:1} }
        .finished-header { flex-shrink: 0; text-align: center; width: 100%; max-width: 480px; }
        .finished-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(36px, 6vw, 72px);
          letter-spacing: 0.04em;
          background: linear-gradient(135deg, #fff 0%, #aaffc8 50%, #1DB954 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
          margin-bottom: 4px;
          text-align: center;
        }
        .winner-hero {
          flex-shrink: 0;
          width: 100%;
          max-width: 480px;
          background: linear-gradient(135deg, rgba(29,185,84,0.15) 0%, rgba(29,185,84,0.05) 100%);
          border: 1px solid rgba(29,185,84,0.35);
          border-radius: var(--radius);
          padding: 12px 20px;
          display: flex;
          align-items: center;
          gap: 14px;
          margin: 12px 0 8px;
        }
        .winner-trophy { font-size: 28px; line-height: 1; flex-shrink: 0; }
        .winner-hero-name {
          flex: 1;
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(22px, 4vw, 32px);
          letter-spacing: 0.04em;
          color: #1DB954;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .winner-hero-score {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 36px;
          color: #1DB954;
          letter-spacing: 0.03em;
          text-shadow: 0 0 20px rgba(29,185,84,0.5);
          flex-shrink: 0;
        }
        .winner-hero-pts {
          font-size: 11px;
          color: #1DB954;
          opacity: 0.6;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-top: 2px;
          flex-shrink: 0;
        }
        .final-scoreboard {
          width: 100%;
          max-width: 480px;
          background: #161616;
          border: 1px solid #222;
          border-radius: var(--radius);
          overflow-y: auto;
          overflow-x: hidden;
          flex: 1 1 0;
          /* Gives way down to three rows, never to nothing. */
          min-height: 132px;
          margin-bottom: 16px;
        }
        .final-scoreboard::-webkit-scrollbar { width: 4px; }
        .final-scoreboard::-webkit-scrollbar-track { background: transparent; }
        .final-scoreboard::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
        .final-row {
          display: flex;
          align-items: center;
          padding: 9px 20px;
          gap: 12px;
          border-bottom: 1px solid #1e1e1e;
          transition: background 0.2s;
          min-height: 44px;
        }
        .final-row:last-child { border-bottom: none; }
        .final-rank {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 18px;
          width: 24px;
          text-align: center;
          flex-shrink: 0;
          line-height: 1;
        }
        .final-rank.second { color: #aaa; }
        .final-rank.third { color: #cd7f32; }
        .final-rank.rest { color: #333; }
        .final-name {
          flex: 1;
          font-size: 15px;
          font-weight: 500;
          color: #ccc;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .final-score {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px;
          color: #444;
          letter-spacing: 0.03em;
          flex-shrink: 0;
        }
        .final-score.podium { color: #888; }
        .mix-fallback {
          width: 100%;
          max-width: 480px;
          height: 160px;
          margin-top: 12px;
          padding: 10px 12px;
          background: #1a1a1a;
          color: #ddd;
          border: 1px solid #333;
          border-radius: 8px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          /* Focusable (it selects itself on focus): the 16px floor applies. */
          font-size: 16px;
          line-height: 1.5;
          resize: vertical;
          flex-shrink: 0;
        }
        .btn-lg {
          flex-shrink: 0;
          width: 100%;
          max-width: 480px;
          padding: 13px 24px;
          font-family: 'Outfit', sans-serif;
          font-size: 15px;
          font-weight: 700;
          border-radius: var(--radius);
          cursor: pointer;
          transition: all 0.15s;
          border: none;
          white-space: nowrap;
        }
        .btn-lg.green { background: #1DB954; color: #000; box-shadow: 0 4px 24px rgba(29,185,84,0.3); }
        @media (hover: hover) { .btn-lg.green:hover { background: #1ed760; transform: translateY(-1px); box-shadow: 0 4px 32px rgba(29,185,84,0.5); } }
        .btn-lg.green:active { transform: scale(0.985); transition: none; }
        .finished-secondary {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
          flex-shrink: 0;
          width: 100%;
          max-width: 480px;
          margin-top: 10px;
        }
        .next-game-link {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          max-width: 480px;
          min-height: 44px;
          margin-top: 6px;
          padding: 6px 12px;
          color: #1DB954;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.3;
          text-align: center;
          text-decoration: none;
          border-radius: var(--radius);
          transition: color 0.15s, background 0.15s;
        }
        @media (hover: hover) { .next-game-link:hover { color: #1ed760; background: rgba(29,185,84,0.08); } }
        .next-game-link:active { background: rgba(29,185,84,0.14); transform: scale(0.985); transition: none; }

        /* PHONES. The host's phone is a remote control: four cards, the
           prompt and Reveal on one screen, and at the reveal the picker and
           Next Round still under the thumb. Measured on 390×844: four 56px
           rows and the controls come to ~520px of a 590px area. */
        @media (max-width: 768px) {
          .game-layout {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: 56px minmax(0, 1fr) auto;
          }
          .top-bar { padding: 0 14px; }
          .playlist-name { max-width: none; flex: 1; text-align: center; }
          .end-game-btn { font-size: 11px; padding: 8px 12px; min-height: 40px; }
          .main-area { padding: 14px 14px 20px; }
          .game-card { padding: 16px 14px 16px; }
          .order-art { width: 48px; height: 48px; }
          .order-card { gap: 10px; padding: 7px 10px 7px 8px; }
          .order-title { font-size: 14px; }
          .order-year { font-size: 24px; min-width: 46px; }
          /* Thumb-sized. 44px is the floor for anything tapped once a
             round; the bonus chips are tapped less and read as secondary. */
          .btn-primary { min-height: 48px; font-size: 16px; }
          .btn-ghost { min-height: 44px; }
          .btn-ghost.btn-ghost-accent { min-height: 48px; font-size: 16px; }
          .btn-ghost.compact { min-height: 40px; }
          .player-pick-btn { min-height: 44px; padding: 9px 16px; font-size: 15px; }
          .player-pick-btn.compact { min-height: 36px; }
          .player-picker { gap: 8px; }
          .score-row-label { text-align: center; }

          .sidebar {
            border-left: none;
            border-top: 1px solid #1e1e1e;
            max-height: none;
            padding-bottom: env(safe-area-inset-bottom);
          }
          .sidebar-header { display: none; }
          .score-list {
            display: flex;
            gap: 6px;
            padding: 8px 12px;
            overflow-x: auto;
            overflow-y: hidden;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
            overscroll-behavior-x: contain;
            scroll-snap-type: x proximity;
            scroll-padding-inline: 12px;
          }
          .score-list::-webkit-scrollbar { display: none; }
          .score-row {
            flex: 0 0 auto;
            scroll-snap-align: start;
            gap: 8px;
            padding: 6px 12px 6px 10px;
            border-radius: var(--radius);
            background: #161616;
            border: 1px solid #222;
          }
          .score-row.leader { background: rgba(29,185,84,0.08); border-color: rgba(29,185,84,0.35); }
          .score-row-left { gap: 6px; }
          .rank-num { width: auto; color: #666; }
          .player-name-score { font-size: 13px; max-width: 120px; }
          .score-chip { font-size: 18px; line-height: 1; color: #aaa; }

          /* A short phone (375×667, an iPhone SE: ~550px of viewport in
             Safari). Four full cards, the picker and Next Round did not fit
             without a scroll, so everything gives a little: smaller art,
             tighter rows, the album line and the artist line one size down.
             Measured with four players at the reveal. */
          @media (max-height: 700px) {
            .main-area { padding: 10px 12px 12px; }
            .game-card { padding: 12px 12px 12px; }
            .order-prompt { margin-bottom: 8px; font-size: 12px; }
            .order-list { gap: 6px; margin-bottom: 10px; }
            .order-card { padding: 5px 10px 5px 8px; }
            .order-art { width: 40px; height: 40px; }
            .order-title { font-size: 13.5px; }
            .order-artist { font-size: 12px; margin-top: 0; }
            .order-album, .order-from { display: none; }
            .order-year { font-size: 22px; }
            .who-scored { margin-bottom: 6px; }
            .player-picker { margin-bottom: 8px; }
            .player-pick-btn { min-height: 44px; padding: 8px 14px; }
            .score-row-compact { margin-bottom: 8px; }
            .btn-primary { min-height: 46px; }
            .btn-ghost.btn-ghost-accent { min-height: 46px; }
            /* Four players' names wrap the picker to two rows and the reveal
               ran ~60px past the fold. Rather than shrink the scoring rows
               further, Next Round rides the bottom edge until its own slot
               scrolls into view: however many players, it is never a scroll
               away. */
            .btn-primary.next {
              position: sticky;
              bottom: 6px;
              z-index: 2;
              box-shadow: 0 -10px 18px rgba(20,20,20,0.95);
            }
          }

          /* Fixed to the viewport, so body's side insets do not reach it. */
          .finished-overlay {
            padding:
              20px
              max(16px, env(safe-area-inset-right))
              calc(16px + env(safe-area-inset-bottom))
              max(16px, env(safe-area-inset-left));
          }
        }
      `}</style>

      <div className="game-layout" lang={orderLang(pageLocale)}>
        <header className="top-bar">
          <div className="round-badge">
            <span>{copy.round}</span>
            <span className="round-num">
              {phase === "finished" ? rounds.length : currentIndex + 1}
            </span>
            <span style={{ color: "#333" }}>/</span>
            <span>{rounds.length}</span>
          </div>
          <span className="playlist-name">{playlistName}</span>
          {phase !== "finished" && (
            <button className="end-game-btn" onClick={endGame}>
              {copy.endGame}
            </button>
          )}
        </header>

        <main className="main-area">
          <div className="game-card">
            <p className={`order-prompt${isRevealed ? " revealed" : ""}`}>
              {isRevealed
                ? copy.prompt.revealed
                : buzzerRoom
                ? copy.prompt.phones
                : copy.prompt.solo}
            </p>

            <div className="order-list" ref={cardDrag.listRef} role="list">
              {cards.map((t, i) => {
                const slot = slotOf.get(t.id) ?? i;
                const inPlace = isRevealed && marked && slot === i;
                const missed = isRevealed && marked && slot !== i;
                const lifted = drag?.id === t.id;
                // The last card, by the arranged order: the move asked for
                // is toward the top, and the top card lifting would read as
                // a hint about the answer. `.beckon:not(.lifted)` in
                // app/globals.css, so the keyframe never fights the drag's
                // inline transform.
                const beckoning = beckon && i === cards.length - 1;
                return (
                  <div
                    key={t.id}
                    className={`order-card${inPlace ? " in-place" : ""}${missed ? " missed" : ""}${
                      isRevealed ? "" : " movable"
                    }${lifted ? " lifted" : ""}${beckoning ? " beckon" : ""}`}
                    style={lifted ? { transform: `translateY(${drag.dy}px)` } : undefined}
                    {...(isRevealed
                      ? {}
                      : {
                          tabIndex: 0,
                          role: "listitem",
                          "aria-label": copy.cardAria(displayTitle(t.name), i + 1, cards.length),
                          onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => cardDrag.pickUp(e, t.id),
                          onPointerMove: cardDrag.dragMove,
                          onPointerUp: cardDrag.putDown,
                          onPointerCancel: cardDrag.putDown,
                          onKeyDown: (e: ReactKeyboardEvent<HTMLDivElement>) => cardDrag.keyMove(e, t.id),
                        })}
                  >
                    <span className="order-slot" aria-label={isRevealed ? copy.rankAria(i + 1) : copy.cardLetterAria(letterOf.get(t.id) ?? "")}>
                      {isRevealed ? i + 1 : letterOf.get(t.id)}
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={t.albumImageUrl || ALBUM_PLACEHOLDER}
                      alt=""
                      className="order-art"
                      draggable={false}
                    />
                    <div className="order-text">
                      {/* The cleaned title, and the album only once the years
                          are up: "Karma Police - Remastered 2011" and an album
                          called "1989" both name a year on a face-down card. */}
                      <p className="order-title">{displayTitle(t.name)}</p>
                      <p className="order-artist">{t.artists.join(", ")}</p>
                      {isRevealed && t.albumName && <p className="order-album">{t.albumName}</p>}
                      {isRevealed && t.contributors && t.contributors.length > 0 && (
                        <p className="order-from">{copy.fromPlaylists(t.contributors)}</p>
                      )}
                    </div>
                    {!isRevealed && <CardGrip />}
                    {isRevealed && (
                      <span className="order-mark">
                        <span className="order-year">{releaseYear(t)}</span>
                        {/* Where the room had it, when that was not here. */}
                        {missed && <span className="order-was">{copy.yours(slot + 1)}</span>}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {phase === "showing" && buzzerRoom && (
              <div className="phone-status" role="status">
                {room.error ? (
                  <p className="phone-status-line error">
                    {buzzerErrorMessage(room.error, locale, "host")}{" "}
                    <button type="button" className="text-btn" onClick={room.reconnect}>
                      {copy.room.reconnect}
                    </button>
                  </p>
                ) : !roomConnected ? (
                  <p className="phone-status-line">{copy.room.connecting(buzzerRoom.code)}</p>
                ) : phonesNow.length === 0 ? (
                  <p className="phone-status-line">{copy.room.noPhones(buzzerRoom.code)}</p>
                ) : (
                  <>
                    <p className="phone-status-line">
                      {/* The code stays on screen for a latecomer: this page
                          shows no QR, and a phone can join mid-game. */}
                      {copy.room.lockedIn(
                        buzzerRoom.code,
                        phonesNow.filter((p) => lockedSet.has(p.playerId)).length,
                        phonesNow.length
                      )}
                    </p>
                    <div className="phone-chips">
                      {phonesNow.map((p) => (
                        <span key={p.playerId} className={`phone-chip${lockedSet.has(p.playerId) ? " locked" : ""}`}>
                          {lockedSet.has(p.playerId) ? "✓ " : ""}
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {phase === "showing" && (
              <div>
                <button className={revealUntouched ? "btn-ghost btn-ghost-accent" : "btn-primary"} onClick={reveal}>
                  {copy.reveal}
                </button>
                {/* Round one, nothing moved: say a reveal is allowed. Under
                    the button, never over the cards — it leaves when the
                    first card lifts, and a line above the list would move
                    the list under the finger that is dragging it. */}
                {revealUntouched && <p className="order-note order-unsure">{copy.prompt.unsure}</p>}
                {leftoverLine && <p className="order-note">{leftoverLine}</p>}
              </div>
            )}

            {phase === "revealed" && phoneResults && (
              <div>
                {/* Every seat, graded. Best first, the seats that never
                    locked in last: the points are already on the scoreboard. */}
                <div className="phone-results" role="status">
                  {Object.entries(phoneResults.reveal.results)
                    .sort(([, a], [, b]) => b.points - a.points || Number(b.locked) - Number(a.locked))
                    .map(([id, r]) => (
                      <div key={id} className={`phone-result${r.points > 0 ? " scored" : ""}`}>
                        <span className="phone-result-name">
                          {phoneResults.names[id] ?? "?"}
                          {id === room.playerId ? copy.phone.here : ""}
                        </span>
                        <span className="phone-result-verdict">
                          {!r.locked
                            ? id === room.playerId
                              ? copy.phone.didntPlay
                              : copy.phone.didntLock
                            : r.verdict === "exact"
                            ? copy.phone.fullOrder(r.points)
                            : r.verdict === "oldest"
                            ? copy.phone.oldestRight(r.points)
                            : copy.phone.noPoints}
                        </span>
                      </div>
                    ))}
                </div>
                <button className="btn-primary next" onClick={nextRound}>
                  {lastRound ? copy.seeFinalScores : copy.nextRound}
                </button>
              </div>
            )}

            {phase === "revealed" && !phoneResults && (
              <div>
                {result && (
                  <p className={`order-result${result.exact ? " exact" : ""}`} role="status">
                    {result.exact
                      ? copy.result.allRight
                      : copy.result.partial(result.inPlace, cards.length, result.oldest)}
                  </p>
                )}
                {/* Revealed untouched and nothing scored: say what was not
                    done. Not beside an award — a deal left alone is still
                    graded, and a line that contradicts a scoreboard that
                    just moved is worse than none. */}
                {/* Not on the daily challenge: it has no next round to drag in. */}
                {!daily && !hostMoved && !buzzerRoom && exactWinner === null && oldestWinner === null && (
                  <p className="order-untouched">{copy.result.untouched}</p>
                )}
                {/* The daily challenge's grid, on the reveal itself and in
                    place of the award rows: k/5 is its score, and the share
                    button is the reason the card exists. The effect above
                    stored the result on this render's commit. */}
                {daily && solo ? (
                  dailyResult && <DailyResultCard number={daily.number} grid={dailyResult.grid} locale={pageLocale} />
                ) : (
                <>
                {/* The whole order, the round's question. One award. A
                    one-player game was scored from the screen at the reveal,
                    so it gets the outcome, not buttons to award itself. */}
                {solo ? (
                  <p className="awarded-line">
                    {exactWinner !== null
                      ? copy.result.awarded(ORDER_EXACT_POINTS, exactWinner)
                      : copy.result.fullOrderMissed(ORDER_EXACT_POINTS)}
                  </p>
                ) : exactWinner === null ? (
                  <>
                    <p className="who-scored">{copy.result.whoCalled(ORDER_EXACT_POINTS)}</p>
                    <div className="player-picker">
                      {players.map((p) => (
                        <button key={p.name} className="player-pick-btn" onClick={() => awardExact(p.name)}>
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="awarded-line">{copy.result.awarded(ORDER_EXACT_POINTS, exactWinner)}</p>
                )}

                {/* The oldest song alone, the consolation. Compact, like the
                    guess game's album row: the order is the question. */}
                <div className="score-row-compact">
                  <span className="score-row-label">{copy.result.oldestLabel(ORDER_OLDEST_POINTS)}</span>
                  {solo && oldestWinner === null ? (
                    <span className="score-row-done missed">{copy.result.notThisTime}</span>
                  ) : oldestWinner === null ? (
                    players.map((p) => (
                      <button
                        key={p.name}
                        className="player-pick-btn compact"
                        onClick={() => awardOldest(p.name)}
                      >
                        {p.name}
                      </button>
                    ))
                  ) : (
                    <span className="score-row-done">{copy.result.oldestAwarded(ORDER_OLDEST_POINTS, oldestWinner)}</span>
                  )}
                </div>
                </>
                )}

                <button className="btn-primary next" onClick={nextRound}>
                  {lastRound ? copy.seeFinalScores : copy.nextRound}
                </button>
              </div>
            )}
          </div>

          {phase === "finished" && (
            <div className="finished-overlay">
              <div className="finished-header">
                <p style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#555", marginBottom: "4px" }}>
                  {copy.gameOver}
                </p>
                <h1 className="finished-title">{copy.finalScores}</h1>
                <p style={{ color: "#444", fontSize: "13px" }}>{playlistName}</p>
              </div>

              {teamGame ? (
                <TeamGameOver players={players} locale={pageLocale} />
              ) : (
                <>
                  {maxScore > 0 && sortedPlayers.length > 0 && (
                    <div className="winner-hero">
                      <span className="winner-trophy">🏆</span>
                      <span className="winner-hero-name">{sortedPlayers[0].name}</span>
                      <div style={{ textAlign: "right" }}>
                        <div className="winner-hero-score">{sortedPlayers[0].score}</div>
                        <div className="winner-hero-pts">{copy.pts}</div>
                      </div>
                    </div>
                  )}

                  {sortedPlayers.length > 1 && (
                    <div className="final-scoreboard">
                      {sortedPlayers.slice(1).map((p, i) => {
                        const idx = i + 1;
                        const rankClass = idx === 1 ? "second" : idx === 2 ? "third" : "rest";
                        return (
                          <div key={p.name} className="final-row">
                            <span className={`final-rank ${rankClass}`}>{idx + 1}</span>
                            <span className="final-name">{p.name}</span>
                            <span className={`final-score${idx <= 2 ? " podium" : ""}`}>{p.score}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {/* A game of one: the day streak and this playlist's best,
                  written once by trackGameFinished (lib/streak.ts). Under the
                  scores, above Play Again; a room never draws it. */}
              {streakResult && (
                <p
                  style={{
                    color: "#9a9a9a",
                    fontSize: "13px",
                    lineHeight: 1.4,
                    textAlign: "center",
                    margin: "0 0 12px",
                    maxWidth: "480px",
                    flexShrink: 0,
                  }}
                >
                  {streakLine(streakResult, playlistName, pageLocale)}
                </p>
              )}

              <button className="btn-lg green" onClick={playAgain}>
                {copy.playAgain}
              </button>
              <div className="finished-secondary">
                <button className="btn-ghost compact" onClick={downloadResultImage}>
                  {copy.saveResults}
                </button>
                {playlistSource === "mixed" && (
                  <button className="btn-ghost compact" onClick={copyMixList}>
                    {mixCopied ? copy.mixCopied : copy.copyMix}
                  </button>
                )}
              </div>

              {mixFallback && (
                <textarea
                  className="mix-fallback"
                  readOnly
                  value={mixFallback}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label={copy.mixAria}
                />
              )}

              {/* A result about the player, above the offers to a room: the
                  year the rounds they got right sit in. Rendered only behind
                  a computed age, because mounting reports its impression.
                  lib/music-age.ts. */}
              {ears && <MusicAgeCard age={ears} room={!solo} locale={pageLocale} />}
              {/* The QR for a room looking at a shared screen; a link for a
                  host holding the screen, and under the QR as well on a
                  desktop with a room of two or more. The QR is not rendered
                  on a phone, because rendering is what reports its
                  impression. lib/game-over.ts. */}
              {/* The daily challenge's grid replaces every onward offer: the
                  one thing to do after today's five is send the squares.
                  Rendered only behind a stored result, because mounting
                  reports its impression. lib/daily.ts. */}
              {daily && dailyResult && (
                <DailyResultCard number={daily.number} grid={dailyResult.grid} locale={pageLocale} countImpression={false} />
              )}
              {/* A friend's "beat my score" game: the two scores, side by
                  side. The "Challenge a friend" button that issued these
                  links is gone (2026-11-19) — the daily challenge replaced
                  it — but links already sent still play. lib/challenge.ts. */}
              {!daily && solo && against && players[0] && (
                <OrderChallenge score={players[0].score} against={against} locale={pageLocale} />
              )}
              {!daily && onward.qr && <LoopQr caption={copy.qrCaption} />}
              {!daily && onward.mixedLink && (
                <a className="next-game-link" href={MIXED_SETUP_HREF} onClick={openMixedSetup}>
                  {copy.mixedNextGame}
                </a>
              )}
            </div>
          )}
        </main>

        <aside className="sidebar">
          <div className="sidebar-header">{copy.scoreboard}</div>
          <div className="score-list">
            {teamGame ? (
              <TeamScoreList players={players} scorePulse={scorePulse} locale={pageLocale} />
            ) : (
              sortedPlayers.map((p, idx) => {
                const isLeader = p.score === maxScore && maxScore > 0;
                return (
                  <div key={p.name} className={`score-row${isLeader ? " leader" : ""}`}>
                    <div className="score-row-left">
                      <span className={`rank-num${idx === 0 ? " first" : ""}`}>{idx + 1}</span>
                      <span className={`player-name-score${isLeader ? " leader" : ""}`}>{p.name}</span>
                    </div>
                    <span className={`score-chip${isLeader ? " leader" : ""}${scorePulse === p.name ? " pulse" : ""}`}>
                      {p.score}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
