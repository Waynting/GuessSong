// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ERROR_MESSAGES, errorMessage, type AppErrorCode } from "@/lib/error-messages";
import { QUIZ_COPY, hintWord, relativeTime, formatQuizDate, fillCopy } from "@/lib/quiz-copy";
import { QUIZ_ABOUT } from "@/lib/quiz-about";
import { JOIN_COPY } from "@/lib/join-copy";
import { LOOP_LABELS } from "@/lib/loop-links";
import { SETUP_COPY, setupLang, forcedLocale } from "@/lib/setup-copy";
import { ORDER_COPY, orderLocaleOf } from "@/lib/order-copy";
import { GAME_COPY } from "@/lib/game-copy";
import { parseGamePayload, GAME_LOCALES } from "@/lib/game-session";
import { challengeButtonLabel, challengeShareText, challengeResultLine } from "@/lib/challenge";
import { decadeLabel } from "@/lib/music-age";
import { dailyShareText } from "@/lib/daily";
import { orderLeftoverLine } from "@/lib/order-game";
import { artistLinkNotice, playlistHelp, recheckOffer, recheckFoundLine } from "@/lib/playlist-help";
import { socialPlatformsFor } from "@/lib/social-share";

/**
 * Spanish, added site-wide on 2026-12-15 the way Portuguese was: an `es` half
 * in every copy table, `/` served in it by Accept-Language. The compiler
 * already refuses a missing key; this pins what it cannot — that each line is
 * actually Spanish, keeps its placeholders, and keeps the promises the other
 * languages' sentences are pinned to.
 */

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/** Every string leaf of a copy object, by path. */
function strings(node: unknown, path = ""): Array<[string, string]> {
  if (typeof node === "string") return [[path, node]];
  if (Array.isArray(node)) return node.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  }
  return [];
}

/** A sentence, not a label two languages can share ("GitHub", "pts", "{correct} / {total}"). */
const isSentence = (text: string) => /[A-Za-z]{3,} [A-Za-z]{3,} [A-Za-z]{2,}/.test(text);

describe("every error has a Spanish sentence", () => {
  const codes = Object.keys(ERROR_MESSAGES) as AppErrorCode[];

  it("is translated, with the English placeholders and no others", () => {
    for (const code of codes) {
      const { en, es } = ERROR_MESSAGES[code];
      expect(es.trim(), code).not.toBe("");
      expect(es, `${code} is not translated`).not.toBe(en);
      expect(placeholders(es), code).toEqual(placeholders(en));
    }
  });

  it("never blames the host's playlist for throttling, and says the link is fine", () => {
    for (const code of ["spotify_rate_limited", "spotify_cooldown", "spotify_busy"] as const) {
      expect(ERROR_MESSAGES[code].es).not.toMatch(/p[úu]blic|privad/i);
      expect(ERROR_MESSAGES[code].es).toMatch(/el enlace de tu playlist está bien/i);
    }
  });

  it("apologises, says free, says open source and makes no countdown promise on the two quota codes", () => {
    for (const code of ["spotify_quota_exhausted", "spotify_daily_budget_spent"] as const) {
      const es = ERROR_MESSAGES[code].es;
      expect(es).toMatch(/lo sentimos/i);
      expect(es).toMatch(/gratis/i);
      expect(es).toMatch(/open source|código abierto/i);
      expect(es).toMatch(/no es por ti/i);
      expect(es).not.toContain("{seconds}");
    }
  });

  it("does not mention the playlist in the two browser codes", () => {
    expect(ERROR_MESSAGES.storage_blocked.es).not.toMatch(/playlist/i);
    expect(ERROR_MESSAGES.buzzer_host_no_answer.es).not.toMatch(/anfitri[oó]n/i);
  });

  it("sends nobody to one of Spotify's own playlists", () => {
    for (const code of codes) {
      expect(ERROR_MESSAGES[code].es, code).not.toMatch(/this is|playlists? del artista|playlist donde/i);
    }
    expect(ERROR_MESSAGES.playlist_link_user.es).toMatch(/una de tus playlists públicas/);
    expect(ERROR_MESSAGES.playlist_link_collection.es).not.toMatch(/p[úu]blic/i);
  });

  it("names the games and settings as the Spanish setup page spells them", () => {
    const es = SETUP_COPY.es;
    expect(ERROR_MESSAGES.order_too_few_dated.es).toContain(es.guessPill);
    expect(ERROR_MESSAGES.order_dates_pending.es).toContain(es.orderPill);
    expect(ERROR_MESSAGES.order_count_too_small.es).toContain(es.songCountLabel);
    expect(ERROR_MESSAGES.order_count_too_small.es).toContain(es.allPill);
    expect(ERROR_MESSAGES.daily_unavailable.es).toContain(es.who.solo.title);
    expect(ERROR_MESSAGES.buzzer_not_configured.es).toContain(es.buzzerLabel.guess);
    expect(ERROR_MESSAGES.buzzer_host_no_answer.es).toContain(es.room.reconnect);
    expect(recheckFoundLine("es")).toContain(es.start.replace(" →", ""));
    expect(errorMessage("quiz_too_few_tracks", "es", { params: { count: 10 } })).toContain("10");
  });
});

describe("the copy tables in Spanish", () => {
  const tables: Array<[string, unknown, unknown]> = [
    ["QUIZ_COPY", QUIZ_COPY.es, QUIZ_COPY.en],
    ["QUIZ_ABOUT", QUIZ_ABOUT.es, QUIZ_ABOUT.en],
    ["JOIN_COPY", JOIN_COPY.es, JOIN_COPY.en],
    ["SETUP_COPY", SETUP_COPY.es, SETUP_COPY.en],
    ["ORDER_COPY", ORDER_COPY.es, ORDER_COPY.en],
    ["GAME_COPY", GAME_COPY.es, GAME_COPY.en],
    ["LOOP_LABELS", LOOP_LABELS.es, LOOP_LABELS.en],
  ];

  it("has every string the English has, none empty, none left in English, placeholders intact", () => {
    for (const [name, es, en] of tables) {
      const english = new Map(strings(en));
      const spanish = strings(es);
      expect(spanish.map(([path]) => path).sort(), name).toEqual([...english.keys()].sort());
      for (const [path, text] of spanish) {
        const source = english.get(path) ?? "";
        expect(text.trim(), `${name}.${path}`).not.toBe("");
        expect(placeholders(text), `${name}.${path}`).toEqual(placeholders(source));
        if (isSentence(source)) expect(text, `${name}.${path} is still English`).not.toBe(source);
      }
    }
  });

  it("renders the function leaves in Spanish too", () => {
    expect(SETUP_COPY.es.playerPlaceholder(2)).toBe("Jugador 2");
    expect(SETUP_COPY.es.status.addPlayers(1)).toBe("Agrega 1 jugador más para empezar");
    expect(SETUP_COPY.es.status.addPlayers(2)).toBe("Agrega 2 jugadores más para empezar");
    expect(SETUP_COPY.es.room.tracks(1)).toBe(" · 1 canción");
    expect(SETUP_COPY.es.room.tracks(3)).toBe(" · 3 canciones");
    expect(ORDER_COPY.es.teams.wins(ORDER_COPY.es.teams.names.a)).toBe("Gana el Equipo A");
    expect(ORDER_COPY.es.result.awarded(3, "Ana")).toBe("+3 pts → Ana");
    expect(GAME_COPY.es.fromPlaylists(["Ana", "Bia"])).toBe("¡De las playlists de Ana y Bia!");
    expect(GAME_COPY.es.host.connected(1)).toBe("1 conectado");
    expect(GAME_COPY.es.skipped(0)).toBeNull();
    expect(GAME_COPY.es.skipped(2)).toMatch(/2 canciones/);
  });

  it("has its own plural, date and relative time in the quiz", () => {
    expect(hintWord("es", 1)).toBe("pista");
    expect(hintWord("es", 2)).toBe("pistas");
    expect(fillCopy(QUIZ_COPY.es.hintsUsedLine, { hints: 1, hintWord: hintWord("es", 1) })).toBe("Usaste 1 pista");
    const now = 1_800_000_000_000;
    expect(relativeTime(now - 10_000, "es", now)).toBe("ahora mismo");
    expect(relativeTime(now - 5 * 60_000, "es", now)).toBe("hace 5 min");
    expect(relativeTime(now - 3 * 3_600_000, "es", now)).toBe("hace 3 h");
    expect(relativeTime(now - 2 * 86_400_000, "es", now)).toBe("hace 2 d");
    expect(formatQuizDate(now, "es")).not.toBe(formatQuizDate(now, "en"));
  });
});

describe("the helpers that take a language", () => {
  it("answer in Spanish rather than falling through to English", () => {
    expect(challengeButtonLabel(7, false, "es")).toBe("Reta a un amigo: supera mis 7");
    expect(challengeButtonLabel(7, true, "es")).not.toBe(challengeButtonLabel(7, true, "en"));
    expect(challengeShareText(7, 12, "es")).toMatch(/Saqué 7 de 12/);
    expect(challengeResultLine(5, 3, "es")).toBe("Tú 5 · Tu amigo 3 — ¡ganaste!");
    expect(challengeResultLine(3, 3, "es")).toMatch(/empate/);
    expect(decadeLabel(1984, "es")).toBe("mediados de los 80");
    expect(decadeLabel(2011, "es")).toBe("principios de los 2010");
    expect(dailyShareText(4, [true, false], "es")).toMatch(/^GuessSong Reto #4|Reto #4/);
    expect(orderLeftoverLine(1, "es")).toMatch(/^1 canción quedó fuera/);
    expect(orderLeftoverLine(3, "es")).toMatch(/^3 canciones quedaron fuera/);
    expect(orderLeftoverLine(0, "es")).toBeNull();
    expect(artistLinkNotice("es")).toMatch(/10 canciones/);
    expect(playlistHelp("playlist_not_found", "es")?.step).toMatch(/pública/);
    expect(recheckOffer("playlist_not_found", "https://open.spotify.com/playlist/x", "es")?.recheckLabel).toMatch(
      /intentar de nuevo/
    );
    expect(socialPlatformsFor("es")[0]).toBe("whatsapp");
  });
});

describe("a Spanish game", () => {
  it("is a language the payload keeps and both game pages read", () => {
    expect(GAME_LOCALES).toContain("es");
    expect(forcedLocale("es")).toBe("es");
    expect(setupLang("es")).toBe("es");
    expect(orderLocaleOf("es")).toBe("es");
    expect(orderLocaleOf("es-MX" as never)).toBe("en");
    const payload = parseGamePayload(
      JSON.stringify({
        playlistName: "x",
        tracks: [{ id: "a", name: "A", artists: ["B"] }],
        players: [{ name: "Ana", score: 0 }],
        clipDuration: 10,
        locale: "es",
      })
    );
    expect(payload?.locale).toBe("es");
  });

  it("keeps the hero heading English on the Spanish page, like the Portuguese one", () => {
    const page = read("app/setup-page.tsx");
    expect(page).not.toMatch(/Adivina la canción/);
    expect(strings(SETUP_COPY.es).some(([path]) => /hero/i.test(path))).toBe(false);
  });
});
