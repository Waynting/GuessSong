/**
 * Every sentence the guess game page (`/game`) shows that is not already in
 * `lib/order-copy.ts`, in the languages a game can be started in.
 *
 * `/game` was English only — "`/game` stays English" was the rule — while
 * the setup page a Brazilian or Taiwanese host had just left was not, so the
 * language changed under them at the moment the party started. Since
 * 2026-12-15 it follows the game payload's `locale`, exactly as `/order`
 * does, and for the same reason: the host chose the language once, on the
 * setup page.
 *
 * Rules, the order table's:
 *
 *   - `Record<OrderLocale, GameCopy>`, so a missing string is a compile error.
 *   - `en` is byte-identical to what the page said before the table. The five
 *     clip lines are `CLIP_COPY`'s (lib/clip-start.ts), the skipped-songs line
 *     `silentSkippedLine`'s and the round summary `describeRounds`'s — read
 *     from where they are declared, never retyped.
 *   - What the two game pages both say (Round, End Game, Game Over, Play
 *     Again, the mix list, the scoreboard) stays in `ORDER_COPY`; the page
 *     reads both tables by the same locale.
 *   - The saved images (`lib/result-image.ts`, the taste card) stay English:
 *     pictures with the brand's own type on them, shared beyond the room.
 *
 * Pure and dependency-light: imported by the client page, the host's buzzer
 * panel and the suite.
 */

import { CLIP_COPY } from "@/lib/clip-start";
import type { OrderLocale } from "@/lib/order-copy";
import { describeRounds, type RoundSummary } from "@/lib/round-summary";
import { silentSkippedLine } from "@/lib/track-queue";

export interface GameCopy {
  /** The install card on Game Over. */
  install: { title: string; desc: string; button: string };

  albumAlt: string;
  playAria: string;

  /** A clip that will not play, and the way past it. */
  clip: { absent: string; unavailable: string; blockedPlay: string; blockedResume: string; retry: string };

  findingAudio: string;
  pressPlay: string;
  reveal: string;
  paused: string;
  listening: string;
  whatSong: string;

  stop: string;
  resume: string;
  replay: string;
  albumShown: string;
  albumHint: string;
  skip: string;

  lyricFinding: string;
  lyricRead: string;
  /** The line in the language's own quotation marks. */
  lyricQuote: (line: string) => string;

  /** A Mixed pool's track, revealed: whose playlist it came from. */
  fromPlaylists: (names: readonly string[]) => string;

  /** The host's verdict on a buzz. */
  buzzedFirst: (name: string, seconds: string) => string;
  correct: string;
  wrong: string;
  wrongNext: (name: string) => string;
  queue: (names: readonly string[]) => string;

  /** The three award rows. The points are the rules', not the language's. */
  whoGuessed: string;
  songAwarded: (name: string) => string;
  albumLabel: string;
  albumAwarded: (name: string) => string;
  sourceLabel: string;
  sourceAwarded: (name: string) => string;

  nextTrack: string;
  saveTaste: string;
  /** The saved Taste Card image. Both saved images follow the game's language since 2026-12-15. */
  taste: {
    title: string;
    shared: string;
    awards: string;
    obscure: string;
    guessed: (name: string, percent: number) => string;
    mainstream: string;
    popularity: (name: string, value: number) => string;
  };

  /** Under the Play button: songs with no clip anywhere, taken out of the queue. */
  skipped: (dropped: number) => string | null;
  /** A Mixed game's Game Over line. */
  roundSummary: (summary: RoundSummary) => string | null;

  /** components/buzzer-host-panel.tsx — the room, on the host's screen. */
  host: {
    room: string;
    connected: (n: number) => string;
    connecting: string;
    hideQr: string;
    showQr: string;
    qrAlt: (code: string) => string;
    youBuzzed: (order: number | undefined) => string;
    yourBuzzer: string;
    buzz: string;
    moreInQueue: (n: number) => string;
    open: string;
    waiting: string;
  };
}

export const GAME_COPY: Record<OrderLocale, GameCopy> = {
  en: {
    install: {
      title: "Install GuessSong",
      desc: "Next time, share a playlist from Spotify straight into the game.",
      button: "Install",
    },
    albumAlt: "Album art",
    playAria: "Play clip",
    clip: CLIP_COPY,
    findingAudio: "Finding audio…",
    pressPlay: "Press Play to start the clip",
    reveal: "Reveal Answer →",
    paused: "Paused — someone buzzed in",
    listening: "Listening…",
    whatSong: "What's the song?",
    stop: "Stop",
    resume: "Resume",
    replay: "Replay",
    albumShown: "Album Art Shown",
    albumHint: "Show Album Art Hint",
    skip: "Skip Track",
    lyricFinding: "Finding a line…",
    lyricRead: "Read a lyric instead",
    lyricQuote: (line) => `“${line}”`,
    fromPlaylists: (names) =>
      names.length > 1 ? `From ${names.join(" & ")}'s playlists!` : `From ${names[0]}'s playlist`,
    buzzedFirst: (name, seconds) => `${name} buzzed first — ${seconds}s`,
    correct: "Correct +3",
    wrong: "Wrong",
    wrongNext: (name) => `Wrong → ${name}`,
    queue: (names) => `Queue: ${names.join(" → ")}`,
    whoGuessed: "Who guessed the song? (+3 pts)",
    songAwarded: (name) => `+3 pts → ${name}`,
    albumLabel: "Album +1",
    albumAwarded: (name) => `+1 pt → ${name}`,
    sourceLabel: "Whose playlist +2",
    sourceAwarded: (name) => `+2 pts → ${name}`,
    nextTrack: "Next Track →",
    saveTaste: "Save Taste Card",
    taste: {
      title: "Taste Card",
      shared: "SHARED BANGERS",
      awards: "AWARDS",
      obscure: "MOST OBSCURE TASTE",
      guessed: (name, percent) => `${name} — ${percent}% guessed`,
      mainstream: "MOST MAINSTREAM",
      popularity: (name, value) => `${name} — ${value} popularity`,
    },
    skipped: (dropped) => silentSkippedLine(dropped),
    roundSummary: (summary) => describeRounds(summary),
    host: {
      room: "Room",
      connected: (n) => `${n} connected`,
      connecting: "Connecting…",
      hideQr: "Hide QR",
      showQr: "Show QR",
      qrAlt: (code) => `QR code to join room ${code}`,
      youBuzzed: (order) => `You buzzed — #${order}`,
      yourBuzzer: "Your buzzer (space)",
      buzz: "BUZZ — space",
      moreInQueue: (n) => ` · ${n} more in the queue`,
      open: "Open — nobody has buzzed yet",
      waiting: "Waiting for the next clip",
    },
  },

  /* Brazilian Portuguese, in the setup page's voice: "trecho" is a clip, "campainha" the buzzer. */
  pt: {
    install: {
      title: "Instalar o GuessSong",
      desc: "Da próxima vez, compartilhe uma playlist do Spotify direto para o jogo.",
      button: "Instalar",
    },
    albumAlt: "Capa do álbum",
    playAria: "Tocar o trecho",
    clip: {
      absent: "Sem áudio para esta música",
      unavailable: "Não deu para carregar este trecho. A culpa é nossa, não da música",
      blockedPlay: "Seu navegador segurou o som. Toque em Play de novo",
      blockedResume: "Seu navegador segurou o som. Toque em Continuar",
      retry: "Tentar de novo",
    },
    findingAudio: "Procurando o áudio…",
    pressPlay: "Aperte Play para começar o trecho",
    reveal: "Revelar a resposta →",
    paused: "Pausado — alguém apertou a campainha",
    listening: "Ouvindo…",
    whatSong: "Qual é a música?",
    stop: "Parar",
    resume: "Continuar",
    replay: "Repetir",
    albumShown: "Capa mostrada",
    albumHint: "Mostrar a capa como dica",
    skip: "Pular música",
    lyricFinding: "Procurando um verso…",
    lyricRead: "Ler um verso da letra",
    lyricQuote: (line) => `“${line}”`,
    fromPlaylists: (names) =>
      names.length > 1 ? `Das playlists de ${names.join(" e ")}!` : `Da playlist de ${names[0]}`,
    buzzedFirst: (name, seconds) => `${name} apertou primeiro — ${seconds}s`,
    correct: "Certo +3",
    wrong: "Errado",
    wrongNext: (name) => `Errado → ${name}`,
    queue: (names) => `Fila: ${names.join(" → ")}`,
    whoGuessed: "Quem acertou a música? (+3 pts)",
    songAwarded: (name) => `+3 pts → ${name}`,
    albumLabel: "Álbum +1",
    albumAwarded: (name) => `+1 pt → ${name}`,
    sourceLabel: "De quem é a playlist +2",
    sourceAwarded: (name) => `+2 pts → ${name}`,
    nextTrack: "Próxima música →",
    saveTaste: "Salvar cartão de gosto",
    taste: {
      title: "Cartão de gosto",
      shared: "MÚSICAS EM COMUM",
      awards: "PRÊMIOS",
      obscure: "GOSTO MAIS OBSCURO",
      guessed: (name, percent) => `${name} — ${percent}% adivinhadas`,
      mainstream: "MAIS POPULAR",
      popularity: (name, value) => `${name} — popularidade ${value}`,
    },
    skipped: (dropped) =>
      !Number.isFinite(dropped) || dropped < 1
        ? null
        : dropped === 1
        ? "1 música sem trecho em lugar nenhum foi pulada"
        : `${dropped} músicas sem trecho em lugar nenhum foram puladas`,
    roundSummary: (summary) =>
      summary.played === 0
        ? null
        : `${summary.unnamed} de ${summary.played} músicas ninguém soube o nome · ${summary.sourceCorrect} ligadas à playlist certa`,
    host: {
      room: "Sala",
      connected: (n) => (n === 1 ? "1 conectado" : `${n} conectados`),
      connecting: "Conectando…",
      hideQr: "Esconder QR",
      showQr: "Mostrar QR",
      qrAlt: (code) => `QR code para entrar na sala ${code}`,
      youBuzzed: (order) => `Você apertou — #${order}`,
      yourBuzzer: "Sua campainha (espaço)",
      buzz: "APERTE — espaço",
      moreInQueue: (n) => ` · mais ${n} na fila`,
      open: "Aberta — ninguém apertou ainda",
      waiting: "Esperando o próximo trecho",
    },
  },

  /* Traditional Chinese (Taiwan), in the Chinese setup page's voice: 片段 is a clip, 搶答 a buzz. */
  zh: {
    install: {
      title: "安裝 GuessSong",
      desc: "下次可以從 Spotify 直接把歌單分享進遊戲。",
      button: "安裝",
    },
    albumAlt: "專輯封面",
    playAria: "播放片段",
    clip: {
      absent: "這首歌沒有試聽片段",
      unavailable: "這段片段讀不到，是我們這邊的問題，不是這首歌",
      blockedPlay: "瀏覽器擋住了聲音，請再按一次播放",
      blockedResume: "瀏覽器擋住了聲音，請按繼續",
      retry: "再試一次",
    },
    findingAudio: "正在找片段…",
    pressPlay: "按播放開始這段片段",
    reveal: "公布答案 →",
    paused: "已暫停，有人搶答了",
    listening: "播放中…",
    whatSong: "這是哪首歌？",
    stop: "停止",
    resume: "繼續",
    replay: "重播",
    albumShown: "已顯示專輯封面",
    albumHint: "顯示專輯封面提示",
    skip: "跳過這首",
    lyricFinding: "正在找歌詞…",
    lyricRead: "改看一句歌詞",
    lyricQuote: (line) => `「${line}」`,
    fromPlaylists: (names) => `來自 ${names.join("、")} 的歌單`,
    buzzedFirst: (name, seconds) => `${name} 最先搶答，${seconds} 秒`,
    correct: "答對 +3",
    wrong: "答錯",
    wrongNext: (name) => `答錯 → ${name}`,
    queue: (names) => `排隊：${names.join(" → ")}`,
    whoGuessed: "誰猜對了歌名？（+3 分）",
    songAwarded: (name) => `+3 分 → ${name}`,
    albumLabel: "專輯 +1",
    albumAwarded: (name) => `+1 分 → ${name}`,
    sourceLabel: "誰的歌單 +2",
    sourceAwarded: (name) => `+2 分 → ${name}`,
    nextTrack: "下一首 →",
    saveTaste: "儲存品味卡",
    taste: {
      title: "品味卡",
      shared: "共同愛歌",
      awards: "獎項",
      obscure: "最冷門品味",
      guessed: (name, percent) => `${name} — 猜中率 ${percent}%`,
      mainstream: "最主流品味",
      popularity: (name, value) => `${name} — 熱門度 ${value}`,
    },
    skipped: (dropped) =>
      !Number.isFinite(dropped) || dropped < 1 ? null : `有 ${dropped} 首歌到處都找不到片段，已經跳過`,
    roundSummary: (summary) =>
      summary.played === 0
        ? null
        : `${summary.played} 首裡有 ${summary.unnamed} 首沒人答得出來 · ${summary.sourceCorrect} 首猜對了是誰的歌單`,
    host: {
      room: "房間",
      connected: (n) => `${n} 人已連線`,
      connecting: "連線中…",
      hideQr: "隱藏 QR",
      showQr: "顯示 QR",
      qrAlt: (code) => `加入房間 ${code} 的 QR code`,
      youBuzzed: (order) => `你搶答了，第 ${order} 位`,
      yourBuzzer: "你的搶答鈕（空白鍵）",
      buzz: "搶答（空白鍵）",
      moreInQueue: (n) => ` · 還有 ${n} 人在排隊`,
      open: "已開放，還沒有人搶答",
      waiting: "等下一段片段",
    },
  },
  /* Neutral Latin American Spanish, in the Spanish setup page's voice: "fragmento" is a clip, "timbre" the buzzer. */
  es: {
    install: {
      title: "Instalar GuessSong",
      desc: "La próxima vez, comparte una playlist de Spotify directo al juego.",
      button: "Instalar",
    },
    albumAlt: "Portada del álbum",
    playAria: "Reproducir el fragmento",
    clip: {
      absent: "No hay audio para esta canción",
      unavailable: "No pudimos cargar este fragmento. Es culpa nuestra, no de la canción",
      blockedPlay: "Tu navegador detuvo el sonido. Toca Play otra vez",
      blockedResume: "Tu navegador detuvo el sonido. Toca Continuar",
      retry: "Intentar de nuevo",
    },
    findingAudio: "Buscando el audio…",
    pressPlay: "Toca Play para empezar el fragmento",
    reveal: "Revelar la respuesta →",
    paused: "En pausa: alguien tocó el timbre",
    listening: "Escuchando…",
    whatSong: "¿Qué canción es?",
    stop: "Detener",
    resume: "Continuar",
    replay: "Repetir",
    albumShown: "Portada mostrada",
    albumHint: "Mostrar la portada como pista",
    skip: "Saltar canción",
    lyricFinding: "Buscando un verso…",
    lyricRead: "Leer un verso de la letra",
    lyricQuote: (line) => `«${line}»`,
    fromPlaylists: (names) =>
      names.length > 1 ? `¡De las playlists de ${names.join(" y ")}!` : `De la playlist de ${names[0]}`,
    buzzedFirst: (name, seconds) => `${name} tocó primero — ${seconds} s`,
    correct: "Correcto +3",
    wrong: "Incorrecto",
    wrongNext: (name) => `Incorrecto → ${name}`,
    queue: (names) => `Fila: ${names.join(" → ")}`,
    whoGuessed: "¿Quién adivinó la canción? (+3 pts)",
    songAwarded: (name) => `+3 pts → ${name}`,
    albumLabel: "Álbum +1",
    albumAwarded: (name) => `+1 pt → ${name}`,
    sourceLabel: "De quién es la playlist +2",
    sourceAwarded: (name) => `+2 pts → ${name}`,
    nextTrack: "Siguiente canción →",
    saveTaste: "Guardar tarjeta de gusto",
    taste: {
      title: "Tarjeta de gusto",
      shared: "CANCIONES EN COMÚN",
      awards: "PREMIOS",
      obscure: "GUSTO MÁS RARO",
      guessed: (name, percent) => `${name} — adivinadas: ${percent}%`,
      mainstream: "MÁS POPULAR",
      popularity: (name, value) => `${name} — popularidad ${value}`,
    },
    skipped: (dropped) =>
      !Number.isFinite(dropped) || dropped < 1
        ? null
        : dropped === 1
        ? "Se saltó 1 canción sin fragmento en ningún lado"
        : `Se saltaron ${dropped} canciones sin fragmento en ningún lado`,
    roundSummary: (summary) =>
      summary.played === 0
        ? null
        : `${summary.unnamed} de ${summary.played} canciones nadie supo nombrar · ${summary.sourceCorrect} atribuidas a la playlist correcta`,
    host: {
      room: "Sala",
      connected: (n) => (n === 1 ? "1 conectado" : `${n} conectados`),
      connecting: "Conectando…",
      hideQr: "Ocultar QR",
      showQr: "Mostrar QR",
      qrAlt: (code) => `Código QR para entrar a la sala ${code}`,
      youBuzzed: (order) => `Tocaste — #${order}`,
      yourBuzzer: "Tu timbre (espacio)",
      buzz: "TOCA — espacio",
      moreInQueue: (n) => ` · ${n} más en la fila`,
      open: "Abierta: nadie ha tocado todavía",
      waiting: "Esperando el siguiente fragmento",
    },
  },
};
