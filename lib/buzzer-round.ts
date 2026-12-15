/**
 * Round rules for Buzzer Mode's two screens, kept in `lib/` because the suite
 * reaches `lib/` and cannot import the `.tsx` components that apply them.
 */

import type { BuzzerPhase, BuzzEntry, RoomSnapshot, ServerMessage } from "@/lib/buzzer-protocol";
import { JOIN_COPY, fillJoin, type JoinCopy } from "@/lib/join-copy";

/**
 * True when the room's answer to the host's own (re)join says the round the
 * host is playing was never opened, so `host:open` has to go out again.
 *
 * The host panel sends the open once per round, and `send` drops a frame on a
 * socket that is not OPEN — Play tapped before `/game`'s socket finished its
 * handshake, or a Wi-Fi blip during the reconnect backoff. The once-per-round
 * guard then never sent it again, and every phone read "Wait for the clip"
 * for the whole song. Every reconnect is answered with a `state`, so that is
 * where the loss shows: the room idle while the host's clip is running or
 * held. Nothing ends a round from those two phases (Reveal moves the host to
 * `revealed`), so idle there can only mean the open never landed.
 *
 * Only the join reply counts (`you.isHost`): `host:next` broadcasts its
 * `state` to everyone with an empty `you`, and on a fast Next → Play that
 * idle snapshot arrives after the new round's open was already sent — a
 * re-send there would wipe the queue of a round that is live.
 */
export function hostOpenWasLost(msg: ServerMessage, gamePhase: string): boolean {
  return (
    msg.type === "state" &&
    msg.you.isHost &&
    msg.snapshot.phase === "idle" &&
    (gamePhase === "playing" || gamePhase === "guessing")
  );
}

/**
 * Who holds the floor in this snapshot, as a key that names one buzz: the
 * round it landed in and its arrival order, which the room never reuses
 * within a round (a wrong answer shifts the queue but does not reset the
 * count). Null when nobody does.
 */
export function floorKey(
  snapshot: Pick<RoomSnapshot, "phase" | "roundIndex" | "roundOpenedAt" | "buzzes">
): string | null {
  const head = snapshot.buzzes[0];
  if (snapshot.phase !== "locked" || !head) return null;
  return `${buzzerRoundKey(snapshot)}:${head.order}`;
}

/**
 * True when a `state` replay shows someone holding the floor that the host
 * never paused the music for — the buzz landed while the host's socket was
 * down, so the `buzz` frame that pauses the clip never arrived.
 *
 * The replay still put the name on the host's screen, so the room saw a
 * winner and heard the song play on under them. A host on a phone loses the
 * socket on every app switch and Wi-Fi blip, which makes this ordinary.
 *
 * `lastFloor` is the floor the host last saw, so a reconnect that replays
 * the same head — the host deliberately resumed after a wrong answer —
 * leaves the music alone.
 */
export function stateMissedBuzz(msg: ServerMessage, lastFloor: string | null): boolean {
  if (msg.type !== "state") return false;
  const key = floorKey(msg.snapshot);
  return key !== null && key !== lastFloor;
}

/**
 * Which round a buzz belongs to, as the phone can tell it. A new round from
 * `host:next` bumps `roundIndex`; a round reopened for everyone (a wrong
 * answer with nobody else queued) gets a new `roundOpenedAt`.
 *
 * The player's local "pressed" latch is scoped to this key. It used to clear
 * only on a render that saw exactly `phase === "open"` with an empty queue —
 * a phone that locked its screen across `round:open` came back to a snapshot
 * already `locked` with someone at the head, never saw that shape, and kept
 * the latch for the rest of the game: taps did nothing.
 */
export function buzzerRoundKey(
  snapshot: Pick<RoomSnapshot, "roundIndex" | "roundOpenedAt"> | null
): string {
  return snapshot ? `${snapshot.roundIndex}:${snapshot.roundOpenedAt ?? "-"}` : "";
}

export type BuzzerVisual = {
  label: string;
  sub?: string;
  bg: string;
  fg: string;
  disabled: boolean;
};

/**
 * What the player's button says. `pressed` is checked before "someone else
 * buzzed first": a player whose own buzz is still on its way cannot queue
 * again, so the button must not say they can.
 */
export function describeBuzzer(
  s: {
    connected: boolean;
    phase: BuzzerPhase;
    myBuzz: BuzzEntry | undefined;
    iWon: boolean;
    winner: BuzzEntry | undefined;
    pressed: boolean;
  },
  /** The phone's language; English when a caller has none to give. */
  copy: JoinCopy = JOIN_COPY.en
): BuzzerVisual {
  if (!s.connected) {
    return { label: copy.connecting, sub: copy.buzzerReconnects, bg: "#1a1a1a", fg: "#888", disabled: true };
  }
  if (s.iWon) {
    return { label: copy.buzzerFirst, sub: copy.buzzerShout, bg: "#1DB954", fg: "#04120a", disabled: true };
  }
  if (s.myBuzz) {
    // Queued behind the winner. Worth showing the position, because a wrong
    // answer passes the question down the line and they may still be up.
    return {
      label: fillJoin(copy.buzzerInLine, { order: s.myBuzz.order }),
      sub: s.winner ? fillJoin(copy.buzzerUpNext, { name: s.winner.name }) : undefined,
      bg: "#1a2a1a",
      fg: "#8fd6a5",
      disabled: true,
    };
  }
  if (s.pressed) {
    return { label: copy.buzzerSent, bg: "#1a2a1a", fg: "#8fd6a5", disabled: true };
  }
  if (s.winner) {
    // The queue outlives the round (see `reduce`), so between rounds the
    // winner is still worth naming — but nobody can queue behind them then.
    return s.phase === "idle"
      ? { label: `${s.winner.name}`, sub: copy.buzzerBuzzedFirst, bg: "#1a1a1a", fg: "#bbb", disabled: true }
      : { label: `${s.winner.name}`, sub: copy.buzzerBuzzedFirstQueue, bg: "#1a1a1a", fg: "#bbb", disabled: false };
  }
  if (s.phase === "idle") {
    return { label: copy.buzzerWait, bg: "#141414", fg: "#666", disabled: true };
  }
  return { label: copy.buzzerBuzz, bg: "#1DB954", fg: "#04120a", disabled: false };
}
