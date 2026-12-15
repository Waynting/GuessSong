"use client";

/**
 * Host side of Buzzer Mode, embedded in the game page.
 *
 * The room decides *who* pressed first; a human decides *whether* the answer was
 * right. That split is what keeps this a party game rather than a quiz app: the
 * server settles the argument nobody can settle by eye, and a person settles the
 * one no machine should.
 *
 * This panel deliberately owns no Reveal and no Next. Those already exist on the
 * game page, and having two of each meant the host had to know which one also
 * talked to the room. The game page drives both and calls in here.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { useBuzzerSocket } from "@/lib/use-buzzer-socket";
import { buzzerJoinUrl } from "@/lib/buzzer-client";
import { trackEvent } from "@/lib/analytics";
import type { BuzzEntry, ServerMessage } from "@/lib/buzzer-protocol";
import { floorKey, hostOpenWasLost, stateMissedBuzz } from "@/lib/buzzer-round";
import { buzzerErrorMessage } from "@/lib/error-messages";
import type { ErrorLocale } from "@/lib/error-messages";
import type { GameCopy } from "@/lib/game-copy";

export interface BuzzerHostPanelProps {
  /** The game's language (`GAME_COPY[locale].host`), from the page. */
  copy: GameCopy["host"];
  reconnectLabel: string;
  /** The language a refusal is rendered in: the game's, or the device's for an English game. */
  locale: ErrorLocale;
  roomCode: string;
  hostToken: string;
  /** What the host is called in the room, so they can buzz and be scored. */
  hostName: string;
  /** 0-based index of the song being played, from the game page. */
  roundIndex: number;
  /** The game page's own phase. Buzzing opens when the clip starts. */
  gamePhase: string;
  /** Everyone in the room, so the scoreboard can be driven by who actually joined. */
  onPlayersChange?: (names: string[]) => void;
  /** Peak concurrent phones, reported upward so game_finished can carry it. */
  onPeakPlayers?: (peak: number) => void;
  /**
   * Handed the room's controls so the game page's existing Reveal / Next /
   * scoring buttons can drive the room instead of duplicating it.
   */
  onControls?: (controls: BuzzerControls) => void;
  /**
   * Fired on every buzz, not just the one that locks the round. The game page
   * pauses the clip so the room can hear the answer — and a host who resumed
   * after a wrong answer needs the next buzz to stop the music again, which a
   * first-buzz-only signal never did.
   */
  onBuzz?: () => void;
}

export interface BuzzerControls {
  buzzes: BuzzEntry[];
  /** Award the current buzzer and end the round. */
  correct: () => void;
  /** Pass the question to whoever is next in the queue. */
  wrong: () => void;
  /** Give up on the round; nobody scores. */
  reveal: () => void;
  /** Clear the queue for the next clip. */
  next: () => void;
}

export function BuzzerHostPanel({
  roomCode,
  hostToken,
  hostName,
  roundIndex,
  gamePhase,
  onPlayersChange,
  onPeakPlayers,
  onControls,
  onBuzz,
  copy,
  reconnectLabel,
  locale,
}: BuzzerHostPanelProps) {
  const [qr, setQr] = useState<string | null>(null);
  const [showJoin, setShowJoin] = useState(true);
  const joinUrl = buzzerJoinUrl(roomCode);

  // Round bookkeeping for the analytics instrument. Refs, not state: these feed
  // events, never the render, so re-rendering on every buzz would be waste.
  const buzzCountRef = useRef(0);
  const peakRef = useRef(0);
  // Read from the message handler, which must not be rebuilt per phase change.
  const gamePhaseRef = useRef(gamePhase);
  gamePhaseRef.current = gamePhase;
  const hostOpenRef = useRef<() => void>(() => {});
  // The floor as of the last snapshot, read from the message handler before
  // the message it is handling is folded in. Kept across a null snapshot:
  // "Try again" clears it before the new socket's replay, and forgetting the
  // floor there paused music the host had resumed for the same head.
  const floorRef = useRef<string | null>(null);

  const handleServerMessage = useCallback(
    (msg: ServerMessage) => {
      // The open for this round was dropped on a socket that was not open
      // yet (or any more), and the once-per-round guard below will not send
      // it again. The room's answer to our re-join is where that shows.
      if (hostOpenWasLost(msg, gamePhaseRef.current)) hostOpenRef.current();
      if (msg.type === "buzz") {
        buzzCountRef.current += 1;
        trackEvent("buzz_received", {
          round_index: roundIndex + 1,
          buzz_order: msg.entry.order,
          ms_since_round_open: msg.entry.msSinceOpen,
        });
        // Every buzz, including ones queued behind the current head: the host
        // may have resumed the clip after a wrong answer, and whoever buzzes
        // next has to stop the music again. Harmless when it's already paused —
        // pauseClip is a no-op unless a clip is actually running.
        onBuzz?.();
      }
      // The same pause for a buzz that landed while this socket was down: the
      // rejoin's replay names the winner, and without this the song played on
      // under the name on screen.
      if (stateMissedBuzz(msg, floorRef.current)) onBuzz?.();
      if (msg.type === "state" || msg.type === "players") {
        const list = msg.type === "state" ? msg.snapshot.players : msg.players;
        onPlayersChange?.(list.map((p) => p.name));
        if (list.length > peakRef.current) {
          peakRef.current = list.length;
          onPeakPlayers?.(list.length);
        }
      }
    },
    [roundIndex, onPlayersChange, onPeakPlayers, onBuzz]
  );

  const { snapshot, connected, error, reconnect, buzz, hostOpen, hostVerdict, hostReveal, hostNext } =
    useBuzzerSocket({
      code: roomCode,
      name: hostName,
      hostToken,
      onServerMessage: handleServerMessage,
    });
  hostOpenRef.current = hostOpen;
  if (snapshot) floorRef.current = floorKey(snapshot);

  useEffect(() => {
    QRCode.toDataURL(joinUrl, { margin: 1, width: 220 })
      .then(setQr)
      .catch(() => setQr(null));
  }, [joinUrl]);

  // Buzzing opens the moment the clip starts, not when it finishes — half the
  // fun is someone getting it from two notes. Also collapses the join panel, so
  // the queue gets the screen once the game is actually running.
  const openedForRound = useRef<number | null>(null);
  useEffect(() => {
    if (gamePhase !== "playing") return;
    if (openedForRound.current === roundIndex) return;
    openedForRound.current = roundIndex;
    buzzCountRef.current = 0;
    setShowJoin(false);
    hostOpen();
  }, [gamePhase, roundIndex, hostOpen]);

  // useMemo, not `snapshot?.buzzes ?? []`: that fallback minted a fresh array
  // on every render while the socket was still connecting, which re-fired the
  // onControls effect, which set new controls on the parent, which re-rendered
  // this — an infinite loop in exactly the first second of every buzzer game.
  const buzzes = useMemo(() => snapshot?.buzzes ?? [], [snapshot?.buzzes]);
  const current = buzzes[0];
  const phase = snapshot?.phase ?? "idle";
  const hostBuzzed = buzzes.some((b) => b.name === hostName);
  const canBuzz = connected && phase !== "idle" && !hostBuzzed;

  const resolve = useCallback(
    (verdict: "correct" | "wrong" | "revealed") => {
      // A round the room never opened — a silent track, or Reveal pressed
      // from the "Finding audio…" row before any clip played — is not
      // counted: no phone could buzz, and `buzzCountRef` still holds the
      // previous round's number. The message still goes out, though. A
      // verdict on an idle round is a no-op for the Worker, and a room whose
      // queue survived a reconnect gap is unstuck by exactly that message.
      if (openedForRound.current === roundIndex) {
        trackEvent("buzz_round_resolved", {
          round_index: roundIndex + 1,
          verdict,
          buzz_count: buzzCountRef.current,
        });
      }
      if (verdict === "revealed") return hostReveal();
      hostVerdict(verdict);
    },
    [roundIndex, hostReveal, hostVerdict]
  );

  // Hand the room's controls up so the game page's own Reveal / Next / scoring
  // buttons drive it. Nothing here duplicates them.
  useEffect(() => {
    onControls?.({
      buzzes,
      correct: () => resolve("correct"),
      wrong: () => resolve("wrong"),
      reveal: () => resolve("revealed"),
      next: hostNext,
    });
  }, [buzzes, resolve, hostNext, onControls]);

  // Space is the host's buzzer. They're already at the keyboard running clips,
  // and making them pick up a second device to play was the thing this whole
  // feature exists to stop.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.code !== "Space" && e.key !== " ") return;
      const el = e.target as HTMLElement | null;
      // Never steal the key from a text field or a focused button — space is
      // that button's own activation.
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (el && el.tagName === "BUTTON") return;
      e.preventDefault();
      if (canBuzz) buzz();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canBuzz, buzz]);

  return (
    <div className="rounded-xl bg-[#1a1a1a] p-4 text-white">
      <div className="flex items-start justify-between gap-3">
        {/* min-w-0 / shrink-0: the error line below is a sentence, and
            without them it pushed the toggle onto two lines at phone width. */}
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-[#888]">{copy.room}</p>
          <p className="text-2xl font-bold tracking-[0.2em] text-[#1DB954]">{roomCode}</p>
          {/* The hook's error used to go unread here, so a refused host join
              — the room expired, the name clashing after a reload, a Worker
              URL the page cannot open — was a silent dead room: "Connecting…"
              or a connected count on this screen, every phone waiting for a
              clip that never opens. The refusal now names itself, in the
              host's language and addressed to the host, in place of the
              count. */}
          {error ? (
            <p role="alert" className="mt-1 text-xs text-[#fca5a5]">
              {buzzerErrorMessage(error, locale, "host")}{" "}
              {/* The hook keeps trying on its own; this is the impatient
                  host's way to try now, without the reload that is round
                  one with the scores wiped. */}
              <button type="button" onClick={reconnect} className="underline text-[#f0f0f0] active:text-[#bbb]">
                {reconnectLabel}
              </button>
            </p>
          ) : (
            <p className="mt-1 text-xs text-[#888]">
              {connected
                ? copy.connected((snapshot?.players ?? []).filter((p) => p.connected).length)
                : copy.connecting}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowJoin((v) => !v)}
          className="shrink-0 rounded-xl bg-[#222] px-3 py-1.5 text-xs text-[#bbb] active:bg-[#333]"
        >
          {showJoin ? copy.hideQr : copy.showQr}
        </button>
      </div>

      {showJoin && qr && (
        <div className="mt-3 flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- client-generated data: URI */}
          <img src={qr} alt={copy.qrAlt(roomCode)} className="h-32 w-32 rounded-xl bg-white p-1" />
          <p className="mt-2 break-all text-center text-[10px] text-[#555]">{joinUrl}</p>
        </div>
      )}

      {/* The host's own buzzer. Same path as every phone — the room decides
          order, this is just another way in. */}
      <button
        type="button"
        onPointerDown={() => canBuzz && buzz()}
        disabled={!canBuzz}
        className="mt-3 w-full rounded-xl py-4 text-lg font-bold disabled:opacity-40"
        style={{
          background: hostBuzzed ? "#1a2a1a" : canBuzz ? "#1DB954" : "#181818",
          color: hostBuzzed ? "#8fd6a5" : canBuzz ? "#04120a" : "#666",
        }}
      >
        {hostBuzzed
          ? copy.youBuzzed(buzzes.find((b) => b.name === hostName)?.order)
          : phase === "idle"
          ? copy.yourBuzzer
          : copy.buzz}
      </button>

      <div className="mt-3 min-h-[3.5rem] rounded-xl bg-[#111] p-3">
        {current ? (
          <>
            <p className="text-2xl font-bold text-[#1DB954]">{current.name}</p>
            <p className="text-xs text-[#888]">
              {(current.msSinceOpen / 1000).toFixed(2)}s
              {buzzes.length > 1 && copy.moreInQueue(buzzes.length - 1)}
            </p>
          </>
        ) : (
          <p className="text-sm text-[#666]">
            {phase === "open" ? copy.open : copy.waiting}
          </p>
        )}
      </div>

      {buzzes.length > 1 && (
        <ol className="mt-2 flex flex-wrap gap-2 text-xs text-[#888]">
          {buzzes.slice(1).map((b) => (
            <li key={b.playerId} className="rounded-xl bg-[#222] px-2 py-1">
              {b.order}. {b.name}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
