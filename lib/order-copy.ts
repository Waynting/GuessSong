/**
 * Every sentence the order game's own page (`/order`) shows, in the languages
 * it ships.
 *
 * ## Why this exists
 *
 * Since 2026-11-17 the setup page speaks Brazilian Portuguese to a reader
 * whose browser asks for it (`lib/setup-copy.ts`), and 27% of all games start
 * there (`host_locale:pt`) — most of them this game, "Ponha em ordem". The
 * moment they pressed "Começar o jogo →" they landed on an English page. The
 * setup page now writes `locale: "pt"` onto the game payload
 * (`gameLocaleFor` in `lib/game-session.ts`), and this page reads its words
 * from this table by that locale: absent is English, so every game stored
 * before the field, and every game from `/`, reads exactly as it did.
 *
 * ## Rules
 *
 *   - `Record<OrderLocale, OrderCopy>`, so a missing Portuguese string is a
 *     compile error rather than an English fallback — the `SETUP_COPY` and
 *     `ERROR_MESSAGES` rule.
 *   - `en` is byte-identical to what the page said before the table;
 *     `tests/order-copy.test.ts` pins the critical strings against their old
 *     literals, and reads the page's markup for an English literal left in it.
 *   - Names match the Portuguese setup page: the game is "Ponha em ordem",
 *     the teams are `SETUP_COPY.pt.teams.names` (read from there, not
 *     re-typed).
 *   - Strings that live beside their rules in `lib/` — the leftover note
 *     (`orderLeftoverLine`), the music age (`musicAgeCopy`), the streak
 *     (`streakLine`), the challenge card's lines (`lib/challenge.ts`) — take
 *     the locale as an argument there and are not copied here.
 *   - The saved result image (`downloadResultImage`) follows the game's
 *     language since 2026-12-15: its title, subtitle and "pts" are this
 *     table's. The brand and address in its footer are not words.
 *   - The guess game page (`app/game/page.tsx`) has its own table,
 *     `lib/game-copy.ts`, and reads this one for the lines both pages say.
 *
 * Pure and dependency-light: imported by the client page, its components and
 * the suite.
 */

import type { GameLocale } from "@/lib/game-session";
import { MIXED_NEXT_GAME_LABEL } from "@/lib/game-over";
import { LOOP_QR_CAPTION } from "@/lib/loop-links";
import { SETUP_COPY } from "@/lib/setup-copy";
import { TEAM_NAMES, type TeamSide } from "@/lib/teams";

export const ORDER_LOCALES = ["en", "pt", "zh", "es"] as const;
export type OrderLocale = (typeof ORDER_LOCALES)[number];

/** The page's language for a payload's `locale`: absent (or anything else) is English. */
export function orderLocaleOf(locale: GameLocale | undefined): OrderLocale {
  return locale === "pt" || locale === "zh" || locale === "es" ? locale : "en";
}

/** The `lang` attribute for the page's main container, or undefined for the document's own. */
export function orderLang(locale: OrderLocale): string | undefined {
  return locale === "pt" ? "pt-BR" : locale === "zh" ? "zh-Hant-TW" : locale === "es" ? "es" : undefined;
}

export interface OrderCopy {
  loading: string;

  /** The top bar. */
  round: string;
  endGame: string;

  /** The line over the cards. */
  prompt: {
    revealed: string;
    phones: string;
    solo: string;
    /**
     * Under Reveal on round one while no card has moved: a reveal is allowed
     * without an answer. 86% of order games over before their first reveal
     * had moved nothing (2026-11-26).
     */
    unsure: string;
  };

  /** A face-down card, for a screen reader. */
  cardAria: (title: string, position: number, total: number) => string;
  rankAria: (rank: number) => string;
  cardLetterAria: (letter: string) => string;
  /** A Mixed pool's card, revealed: whose playlist it came from. */
  fromPlaylists: (names: readonly string[]) => string;
  /** Beside a revealed card the room had put elsewhere. */
  yours: (slot: number) => string;

  /** The buzzer room's status under the cards. */
  room: {
    reconnect: string;
    connecting: (code: string) => string;
    noPhones: (code: string) => string;
    lockedIn: (code: string, locked: number, total: number) => string;
  };

  reveal: string;

  /** A round graded from the phones. */
  phone: {
    here: string;
    didntPlay: string;
    didntLock: string;
    fullOrder: (points: number) => string;
    oldestRight: (points: number) => string;
    noPoints: string;
  };

  nextRound: string;
  seeFinalScores: string;

  /** A round on the shared screen, revealed. */
  result: {
    allRight: string;
    partial: (inPlace: number, total: number, oldest: boolean) => string;
    untouched: string;
    awarded: (points: number, name: string) => string;
    fullOrderMissed: (points: number) => string;
    whoCalled: (points: number) => string;
    oldestLabel: (points: number) => string;
    notThisTime: string;
    oldestAwarded: (points: number, name: string) => string;
  };

  /** Game Over. */
  gameOver: string;
  finalScores: string;
  /** The saved result image's subtitle. The image follows the game's language since 2026-12-15. */
  resultSubtitle: (playlist: string) => string;
  pts: string;
  playAgain: string;
  saveResults: string;
  copyMix: string;
  mixCopied: string;
  mixAria: string;
  mixedNextGame: string;
  qrCaption: string;

  /** The sidebar; hidden on a phone. */
  scoreboard: string;

  /** components/team-scoreboard.tsx. */
  teams: {
    names: Record<TeamSide, string>;
    tie: string;
    wins: (team: string) => string;
    ptsEach: string;
    vs: (team: string, total: number) => string;
  };

  /**
   * components/order-challenge.tsx, a friend's challenge game only; its
   * result line is lib/challenge.ts's. The issuing button and its words went
   * with the daily challenge (2026-11-19).
   */
  challenge: {
    againstBody: string;
  };

  /**
   * The daily challenge's Game Over card (components/daily-result.tsx) and
   * the game's name in the top bar. The share line's format is
   * `dailyShareText` in lib/daily.ts, by the same locale.
   */
  daily: {
    playlistName: (n: number) => string;
    title: (n: number) => string;
    scoreLine: (score: number, size: number) => string;
    body: string;
    share: string;
    copied: string;
    tomorrow: string;
    gridAria: (score: number, size: number) => string;
  };
}

export const ORDER_COPY: Record<OrderLocale, OrderCopy> = {
  en: {
    loading: "Loading…",

    round: "Round",
    endGame: "End Game",

    prompt: {
      revealed: "Oldest to newest — the real order",
      phones: "Everyone orders these on their phone. Move one here and yours counts too",
      solo: "Oldest on top. Drag the cards into order, then reveal",
      unsure: "Not sure? Reveal anyway — a guess still counts.",
    },

    cardAria: (title, position, total) => `${title}, position ${position} of ${total}. Arrow keys move it.`,
    rankAria: (rank) => `Rank ${rank}`,
    cardLetterAria: (letter) => `Card ${letter}`,
    fromPlaylists: (names) => (names.length > 1 ? `${names.join(" & ")}'s playlists` : `${names[0]}'s playlist`),
    yours: (slot) => `yours #${slot}`,

    room: {
      reconnect: "Reconnect",
      connecting: (code) => `Connecting to room ${code}…`,
      noPhones: (code) => `Room ${code} · no phones in yet`,
      lockedIn: (code, locked, total) => `Room ${code} · ${locked} of ${total} phones locked in`,
    },

    reveal: "Reveal the Years →",

    phone: {
      here: " (here)",
      didntPlay: "didn't play",
      didntLock: "didn't lock in",
      fullOrder: (points) => `full order +${points}`,
      oldestRight: (points) => `oldest right +${points}`,
      noPoints: "no points",
    },

    nextRound: "Next Round →",
    seeFinalScores: "See Final Scores →",

    result: {
      allRight: "Every card in the right place",
      partial: (inPlace, total, oldest) => `${inPlace} of ${total} in the right place · oldest ${oldest ? "✓" : "✗"}`,
      untouched: "Left as dealt — drag the cards next round to score.",
      awarded: (points, name) => `+${points} pts → ${name}`,
      fullOrderMissed: (points) => `Full order +${points} — not this time`,
      whoCalled: (points) => `Who called the full order? (+${points} pts)`,
      oldestLabel: (points) => `Oldest song +${points}`,
      notThisTime: "not this time",
      oldestAwarded: (points, name) => `+${points} pt → ${name}`,
    },

    gameOver: "Game Over",
    finalScores: "Final Scores",
    resultSubtitle: (playlist) => `Order by year · ${playlist}`,
    pts: "pts",
    playAgain: "Play Again →",
    saveResults: "Save Results",
    copyMix: "Copy the Mix",
    mixCopied: "Copied ✓",
    mixAria: "The mixed playlist, ready to copy",
    mixedNextGame: MIXED_NEXT_GAME_LABEL,
    qrCaption: LOOP_QR_CAPTION,

    scoreboard: "Scoreboard",

    teams: {
      names: TEAM_NAMES,
      tie: "It's a tie",
      wins: (team) => `${team} wins`,
      ptsEach: "pts each",
      vs: (team, total) => `vs ${team} ${total}`,
    },

    challenge: {
      againstBody: "Same songs, same order as your friend's game.",
    },

    daily: {
      playlistName: (n) => `Daily #${n}`,
      title: (n) => `Daily #${n}`,
      scoreLine: (score, size) => `${score}/${size} in the right place`,
      body: "Same five songs for everyone today. Send your grid — no spoilers, just squares.",
      share: "Share my grid",
      copied: "Copied ✓",
      tomorrow: "A new five tomorrow.",
      gridAria: (score, size) => `${score} of ${size} in place`,
    },
  },

  /*
   * Brazilian Portuguese, in the setup page's voice: "Ponha em ordem" is the
   * game, "a mais antiga" the oldest song, "rodada" a round, "Time A/B" the
   * teams. Kept about as long as the English where a line sits in a button
   * or a one-line slot at 390px (Reveal, Next Round, the top bar).
   */
  pt: {
    loading: "Carregando…",

    round: "Rodada",
    endGame: "Encerrar",

    prompt: {
      revealed: "Da mais antiga à mais nova — a ordem certa",
      phones: "Cada um ordena no próprio celular. Mova uma carta aqui e a sua também conta",
      solo: "A mais antiga em cima. Arraste as cartas para pôr em ordem e depois revele",
      unsure: "Não tem certeza? Revele mesmo assim — um chute também vale.",
    },

    cardAria: (title, position, total) => `${title}, posição ${position} de ${total}. Use as setas para mover.`,
    rankAria: (rank) => `${rank}º lugar`,
    cardLetterAria: (letter) => `Carta ${letter}`,
    fromPlaylists: (names) => (names.length > 1 ? `Playlists de ${names.join(" e ")}` : `Playlist de ${names[0]}`),
    yours: (slot) => `você: ${slot}º`,

    room: {
      reconnect: "Reconectar",
      connecting: (code) => `Conectando à sala ${code}…`,
      noPhones: (code) => `Sala ${code} · nenhum celular ainda`,
      lockedIn: (code, locked, total) =>
        `Sala ${code} · ${locked} de ${total} ${total === 1 ? "celular confirmou" : "celulares confirmaram"}`,
    },

    reveal: "Revelar os anos →",

    phone: {
      here: " (aqui)",
      didntPlay: "não jogou",
      didntLock: "não confirmou",
      fullOrder: (points) => `ordem completa +${points}`,
      oldestRight: (points) => `acertou a mais antiga +${points}`,
      noPoints: "sem pontos",
    },

    nextRound: "Próxima rodada →",
    seeFinalScores: "Ver o placar final →",

    result: {
      allRight: "Todas as cartas no lugar certo",
      partial: (inPlace, total, oldest) => `${inPlace} de ${total} no lugar certo · mais antiga ${oldest ? "✓" : "✗"}`,
      untouched: "Ficou como veio — arraste as cartas na próxima rodada para pontuar.",
      awarded: (points, name) => `+${points} pts → ${name}`,
      fullOrderMissed: (points) => `Ordem completa +${points} — não foi desta vez`,
      whoCalled: (points) => `Quem acertou a ordem completa? (+${points} pts)`,
      oldestLabel: (points) => `Música mais antiga +${points}`,
      notThisTime: "não foi desta vez",
      oldestAwarded: (points, name) => `+${points} pt → ${name}`,
    },

    gameOver: "Fim de jogo",
    finalScores: "Placar final",
    resultSubtitle: (playlist) => `Ordem por ano · ${playlist}`,
    pts: "pts",
    playAgain: "Jogar de novo →",
    saveResults: "Salvar resultado",
    copyMix: "Copiar o mix",
    mixCopied: "Copiado ✓",
    mixAria: "A playlist misturada, pronta para copiar",
    mixedNextGame: "Próximo jogo: cada um traz a sua playlist →",
    qrCaption: "Escaneie para criar o seu jogo",

    scoreboard: "Placar",

    teams: {
      names: SETUP_COPY.pt.teams.names,
      tie: "Empate",
      wins: (team) => `${team} venceu`,
      ptsEach: "pts cada",
      vs: (team, total) => `vs ${team} ${total}`,
    },

    challenge: {
      againstBody: "Mesmas músicas, na mesma ordem do jogo do seu amigo.",
    },

    daily: {
      playlistName: (n) => `Desafio do dia #${n}`,
      title: (n) => `Desafio #${n}`,
      scoreLine: (score, size) => `${score}/${size} no lugar certo`,
      body: "As mesmas cinco músicas para todo mundo hoje. Mande seus quadradinhos — sem spoiler.",
      share: "Compartilhar meu resultado",
      copied: "Copiado ✓",
      tomorrow: "Amanhã tem mais cinco.",
      gridAria: (score, size) => `${score} de ${size} no lugar`,
    },
  },
  /*
   * Traditional Chinese (Taiwan), in the Chinese setup page's voice: the game
   * is 「排順序」, a round is 「回合」, the oldest song 「最舊的那首」, the
   * teams 「A 隊／B 隊」. Chinese runs shorter than English, so every
   * one-line slot at 390px has room.
   */
  zh: {
    loading: "讀取中…",

    round: "回合",
    endGame: "結束遊戲",

    prompt: {
      revealed: "由舊到新，這是正確順序",
      phones: "每個人在自己的手機上排。在這裡移動一張，你的答案也算",
      solo: "最舊的放最上面。拖曳卡片排好順序，再公布",
      unsure: "不確定？直接公布也可以，用猜的也算。",
    },

    cardAria: (title, position, total) => `${title}，第 ${position} 張，共 ${total} 張。用方向鍵移動。`,
    rankAria: (rank) => `第 ${rank} 名`,
    cardLetterAria: (letter) => `卡片 ${letter}`,
    fromPlaylists: (names) => `${names.join("、")} 的歌單`,
    yours: (slot) => `你排第 ${slot}`,

    room: {
      reconnect: "重新連線",
      connecting: (code) => `正在連線到房間 ${code}…`,
      noPhones: (code) => `房間 ${code} · 還沒有手機加入`,
      lockedIn: (code, locked, total) => `房間 ${code} · ${total} 支手機中有 ${locked} 支已鎖定`,
    },

    reveal: "公布年份 →",

    phone: {
      here: "（這裡）",
      didntPlay: "沒有玩",
      didntLock: "沒有鎖定",
      fullOrder: (points) => `全部排對 +${points}`,
      oldestRight: (points) => `最舊的對了 +${points}`,
      noPoints: "沒有得分",
    },

    nextRound: "下一回合 →",
    seeFinalScores: "看最終分數 →",

    result: {
      allRight: "每張卡片都在對的位置",
      partial: (inPlace, total, oldest) => `${total} 張中有 ${inPlace} 張在對的位置 · 最舊的 ${oldest ? "✓" : "✗"}`,
      untouched: "沒有動過卡片。下一回合拖曳卡片才能得分。",
      awarded: (points, name) => `+${points} 分 → ${name}`,
      fullOrderMissed: (points) => `全部排對 +${points}，這次沒中`,
      whoCalled: (points) => `誰喊出了完整順序？（+${points} 分）`,
      oldestLabel: (points) => `最舊的那首 +${points}`,
      notThisTime: "這次沒中",
      oldestAwarded: (points, name) => `+${points} 分 → ${name}`,
    },

    gameOver: "遊戲結束",
    finalScores: "最終分數",
    resultSubtitle: (playlist) => `依年份排序 · ${playlist}`,
    pts: "分",
    playAgain: "再玩一次 →",
    saveResults: "儲存結果",
    copyMix: "複製混合歌單",
    mixCopied: "已複製 ✓",
    mixAria: "混合歌單，可以直接複製",
    mixedNextGame: "下一場：每個人帶自己的歌單 →",
    qrCaption: "掃碼自己開一局",

    scoreboard: "計分板",

    teams: {
      names: SETUP_COPY.zh.teams.names,
      tie: "平手",
      wins: (team) => `${team}獲勝`,
      ptsEach: "分（每人）",
      vs: (team, total) => `對 ${team} ${total}`,
    },

    challenge: {
      againstBody: "和朋友那場一樣的歌、一樣的順序。",
    },

    daily: {
      playlistName: (n) => `今日挑戰 #${n}`,
      title: (n) => `今日挑戰 #${n}`,
      scoreLine: (score, size) => `${score}/${size} 在對的位置`,
      body: "今天每個人都是同樣的五首歌。把你的格子傳出去，不會爆雷，只有方塊。",
      share: "分享我的格子",
      copied: "已複製 ✓",
      tomorrow: "明天有新的五首。",
      gridAria: (score, size) => `${size} 張中有 ${score} 張在對的位置`,
    },
  },
  /*
   * Neutral Latin American Spanish, in the Spanish setup page's voice:
   * "Ponlas en orden" is the game, "la más antigua" the oldest song, "ronda"
   * a round, "Equipo A/B" the teams. Kept about as long as the English in
   * the one-line slots at 390px.
   */
  es: {
    loading: "Cargando…",

    round: "Ronda",
    endGame: "Terminar",

    prompt: {
      revealed: "De la más antigua a la más nueva: el orden real",
      phones: "Cada quien ordena en su celular. Mueve una carta aquí y la tuya también cuenta",
      solo: "La más antigua arriba. Arrastra las cartas para ordenarlas y luego revela",
      unsure: "¿No estás seguro? Revela igual: adivinar también cuenta.",
    },

    cardAria: (title, position, total) => `${title}, posición ${position} de ${total}. Usa las flechas para moverla.`,
    rankAria: (rank) => `Puesto ${rank}`,
    cardLetterAria: (letter) => `Carta ${letter}`,
    fromPlaylists: (names) => (names.length > 1 ? `Playlists de ${names.join(" y ")}` : `Playlist de ${names[0]}`),
    yours: (slot) => `tú: ${slot}.º`,

    room: {
      reconnect: "Reconectar",
      connecting: (code) => `Conectando a la sala ${code}…`,
      noPhones: (code) => `Sala ${code} · ningún celular todavía`,
      lockedIn: (code, locked, total) =>
        `Sala ${code} · ${locked} de ${total} ${total === 1 ? "celular confirmó" : "celulares confirmaron"}`,
    },

    reveal: "Revelar los años →",

    phone: {
      here: " (aquí)",
      didntPlay: "no jugó",
      didntLock: "no confirmó",
      fullOrder: (points) => `orden completo +${points}`,
      oldestRight: (points) => `acertó la más antigua +${points}`,
      noPoints: "sin puntos",
    },

    nextRound: "Siguiente ronda →",
    seeFinalScores: "Ver el marcador final →",

    result: {
      allRight: "Todas las cartas en su lugar",
      partial: (inPlace, total, oldest) => `${inPlace} de ${total} en su lugar · la más antigua ${oldest ? "✓" : "✗"}`,
      untouched: "Quedó como se repartió: arrastra las cartas en la próxima ronda para sumar puntos.",
      awarded: (points, name) => `+${points} pts → ${name}`,
      fullOrderMissed: (points) => `Orden completo +${points}: esta vez no`,
      whoCalled: (points) => `¿Quién acertó el orden completo? (+${points} pts)`,
      oldestLabel: (points) => `Canción más antigua +${points}`,
      notThisTime: "esta vez no",
      oldestAwarded: (points, name) => `+${points} pt → ${name}`,
    },

    gameOver: "Fin del juego",
    finalScores: "Marcador final",
    resultSubtitle: (playlist) => `Orden por año · ${playlist}`,
    pts: "pts",
    playAgain: "Jugar de nuevo →",
    saveResults: "Guardar resultado",
    copyMix: "Copiar la mezcla",
    mixCopied: "Copiado ✓",
    mixAria: "La playlist mezclada, lista para copiar",
    mixedNextGame: "Próximo juego: cada quien trae su playlist →",
    qrCaption: "Escanea para crear tu juego",

    scoreboard: "Marcador",

    teams: {
      names: SETUP_COPY.es.teams.names,
      tie: "Empate",
      wins: (team) => `Gana el ${team}`,
      ptsEach: "pts c/u",
      vs: (team, total) => `vs ${team} ${total}`,
    },

    challenge: {
      againstBody: "Las mismas canciones, en el mismo orden que el juego de tu amigo.",
    },

    daily: {
      playlistName: (n) => `Reto del día #${n}`,
      title: (n) => `Reto #${n}`,
      scoreLine: (score, size) => `${score}/${size} en su lugar`,
      body: "Las mismas cinco canciones para todos hoy. Manda tus cuadritos: sin spoilers.",
      share: "Compartir mi resultado",
      copied: "Copiado ✓",
      tomorrow: "Mañana hay cinco nuevas.",
      gridAria: (score, size) => `${score} de ${size} en su lugar`,
    },
  },
};
