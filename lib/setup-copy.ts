/**
 * Every sentence the setup page (`/`) shows, in the languages it ships.
 *
 * ## Why this exists
 *
 * Brazil became the largest market in the traffic wave that began on
 * 2026-11-11 (loads peak 22:00–04:00 Brasília), and a Brazilian first-timer
 * read the site-wide quota notice as a personal limit and wrote in
 * Portuguese. The error table (`lib/error-messages.ts`) gained a `pt` half for
 * every code; this is the other half — the form those errors sit under.
 *
 * ## How a reader gets Portuguese without an English flash
 *
 * `/` is prerendered and must stay that way. `middleware.ts` (matcher `/`
 * only) reads `Accept-Language` and, when the reader's top preference is
 * Portuguese, rewrites — not redirects — to `/pt`, a second prerendered
 * route that renders the same `SetupPage` with `locale="pt"`. Chinese is the
 * same branch since 2026-12-15: `/zh/play`, kept apart from `/zh`, which is
 * the natively written landing page and stays indexable. Spanish is `/es`. The URL stays
 * `/`, the HTML is Portuguese from the first byte, and Googlebot (English)
 * gets today's `/` unchanged. `/pt` is `noindex` with a canonical to `/`, so
 * it never competes with `/` in search. `docs/decisions.md` has the
 * rejected-localisation row this partially reopens.
 *
 * ## Rules
 *
 *   - `Record<SetupLocale, SetupCopy>`, so a missing Portuguese string is a
 *     compile error rather than an English fallback, the `ERROR_MESSAGES`
 *     rule.
 *   - `en` is byte-identical to what `app/page.tsx` said before the table;
 *     `tests/setup-copy.test.ts` pins the strings that matter (Start, the
 *     tiles, the status ladder) against their old literals.
 *   - The hero `<h2>` is NOT here, deliberately. It stays English on both
 *     pages: it is the phrase Google ranks `/` for, and the owner asked that
 *     it never be touched without asking.
 *   - The footer's "What's new" overlay and `lib/changelog.ts` stay en/zh.
 *
 * Pure and dependency-light: imported by the client page, `lib/start-status.ts`
 * and the suite.
 */

import { ORDER_BLURB, orderSummary } from "@/lib/order-game";
import { THEME_CAPTION, type ChipRowKind, type StarterKey } from "@/lib/starter-playlists";
import { TEAM_NAMES } from "@/lib/teams";
import { challengeBanner } from "@/lib/challenge";

export const SETUP_LOCALES = ["en", "pt", "zh", "es"] as const;
export type SetupLocale = (typeof SETUP_LOCALES)[number];

export function isSetupLocale(value: unknown): value is SetupLocale {
  return typeof value === "string" && (SETUP_LOCALES as readonly string[]).includes(value);
}

/**
 * The setup languages a game start is counted under: `host_locale:<l>` on
 * the `game_started` pulse. English is absent on purpose — it is every other
 * game, and a key on each of ~3k starts a day would be a command per start
 * spent saying so. The key tail comes from this closed set and nothing else.
 */
export const COUNTED_SETUP_LOCALES = ["pt", "zh", "es"] as const;
export type CountedSetupLocale = (typeof COUNTED_SETUP_LOCALES)[number];

export function isCountedSetupLocale(value: unknown): value is CountedSetupLocale {
  return typeof value === "string" && (COUNTED_SETUP_LOCALES as readonly string[]).includes(value);
}

export interface SetupCopy {
  /** "Who's playing?" and its three tiles. */
  whoQuestion: string;
  who: {
    solo: { title: string; sub: string };
    group: { title: string; sub: string };
    mixed: { title: string; sub: string };
  };
  faqs: { q: string; a: string }[];

  playlistLabel: string;
  playlistPlaceholder: string;
  collectLabel: string;
  useQrInstead: string;

  playersLabel: string;
  playerPlaceholder: (n: number) => string;
  removePlayer: (n: number) => string;
  addPlayer: string;
  buzzerNudge: { guessLead: string; orderLead: string; guessCta: string; orderCta: string };

  settingsLabel: string;
  summary: {
    guess: string;
    order: string;
    clips: (seconds: number) => string;
    songsPerPlayer: (n: number) => string;
    orderSongs: (count: number | "all") => string;
    allSongs: string;
    songs: (n: number) => string;
    phones: string;
    buzzer: string;
    on: string;
    off: string;
  };
  settingsDone: string;
  settingsChange: string;

  gameLabel: string;
  guessPill: string;
  orderPill: string;
  guessBlurb: string;
  orderBlurb: string;

  clipLabel: string;
  clipPill: (seconds: number) => string;
  songCountLabel: string;
  allPill: string;
  customPlaceholder: string;
  customAria: (max: number) => string;
  perPlayerLabel: string;

  buzzerLabel: { guess: string; order: string };
  buzzerOn: string;
  buzzerTurnOn: string;
  buzzerHelp: { guess: string; order: string };

  roomLabel: string;
  passPhoneInstead: string;

  loading: string;
  start: string;

  quizCardTitle: string;
  quizCardSub: string;

  /** The daily challenge's card under the form (lib/daily.ts). */
  daily: {
    title: (n: number) => string;
    sub: string;
    loading: string;
    /** The card in its "done today" state, tapped to share again. */
    done: (n: number, score: number, size: number) => string;
    shareAgain: string;
    copied: string;
    /** Under the done card, instead of a second attempt. */
    tomorrow: (next: number) => string;
    /** The one name a daily game is played under. */
    player: string;
  };

  whatIsTitle: string;
  whatIsBody: string;
  howToPlay: string;
  faqTitle: string;
  guidesTitle: string;
  allGuides: string;

  /** The line above the card when the form was restored (`RecallNote`). */
  recall: { line: string; startFresh: string };
  /** The chip rows' heads, and the sentence over a row of starters alone. */
  chipRow: Record<ChipRowKind, string>;
  starterCaption: (count: number) => string;
  /** The sentence over a "Pick a theme" row alone (`THEME_CAPTION`). */
  themeCaption: string;

  /** "Split into two teams" under a roster of four or more (lib/teams.ts). */
  teams: {
    toggle: string;
    off: string;
    on: string;
    /** On, but a swap left a side under two: played without teams. */
    needTwo: string;
    /** The chip's screen-reader line: who is on which side, and the move a tap makes. */
    chipAria: (name: string, side: string, other: string) => string;
    names: { a: string; b: string };
  };

  /** A friend's "beat my score" link, over Start (lib/challenge.ts `challengeBanner`). */
  challengeBanner: (score: number, max: number) => string;
  /** What each starter chip says. The names are ours, not Spotify's. */
  starters: Record<StarterKey, { name: string; blurb: string }>;

  /** The line under Start (`lib/start-status.ts`). */
  status: {
    addPlayers: (n: number) => string;
    openRoom: string;
    waitingPlaylists: (n: number) => string;
    phonesReady: (n: number) => string;
    nobodyScanned: string;
    /** "Just me" with an empty field: what Start will play (`soloDefaultStarter`). */
    soloStarter: (name: string) => string;
  };

  /** The room card (`components/room-panel.tsx`). */
  room: {
    describe: (collectsPlaylists: boolean, buzzer: boolean, orderGame: boolean) => string;
    yourName: string;
    hostCanPlay: { guess: string; order: string };
    opening: string;
    open: string;
    shareTitle: (code: string) => string;
    qrAlt: (code: string) => string;
    linkCopied: string;
    shareLink: string;
    orSendLink: string;
    reconnect: string;
    connecting: string;
    inTheRoom: (n: number) => string;
    noPlaylistYet: string;
    tracks: (n: number) => string;
    away: string;
    nobodyYetBuzzer: string;
    nobodyYet: string;
    hostPlaylistIn: (n: number, from: string) => string;
    addYourOwn: string;
    adding: string;
    addMine: string;
    oneCodeBoth: string;
  };

  /** Pass-the-phone (`components/mixed-playlist-collector.tsx`). */
  collector: {
    full: (max: number) => string;
    added: (name: string) => string;
    passOn: string;
    next: string;
    yourName: string;
    namePlaceholder: string;
    nameTaken: string;
    yourPlaylist: string;
    addAndPass: string;
    joined: (n: number) => string;
    remove: (name: string) => string;
  };
}

/** A link's shape, then the other way in: an artist's name (lib/artist-name.ts, 2026-12-09). */
const PLAYLIST_PLACEHOLDER = "A Spotify playlist, album or artist link — or an artist's name";

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const SETUP_COPY: Record<SetupLocale, SetupCopy> = {
  en: {
    whoQuestion: "Who's playing?",
    who: {
      // The game described once, with the fold's pill: lib/order-game.ts.
      solo: { title: "Just me", sub: ORDER_BLURB },
      group: { title: "A group", sub: "Play a clip, everyone shouts the title." },
      mixed: { title: "Everyone's playlists", sub: "Everyone adds a playlist, guess whose song." },
    },
    faqs: [
      {
        q: "How do you play the guess the song game?",
        a: "Paste a public Spotify playlist and add everyone's names. A short clip plays, everyone guesses out loud, and the host taps whoever got it first: 3 points for the song, 1 for the album.",
      },
      {
        q: "Do I need a Spotify account, and is it free?",
        a: "No account, no login, nothing to pay. GuessSong is free and open source.",
      },
      {
        q: "Can everyone use their own playlist?",
        a: "Yes. Pick \"Everyone brings a playlist\" and GuessSong mixes them into one pool, with a bonus point for guessing whose song it was.",
      },
      {
        q: "Which playlists work?",
        a: "Any public playlist or album link; private playlists and Spotify's own (Discover Weekly and the like) can't be read. Clips come from iTunes and Deezer, and the few songs with none are skipped.",
      },
    ],

    playlistLabel: "Spotify Playlist, Album or Artist",
    playlistPlaceholder: PLAYLIST_PLACEHOLDER,
    collectLabel: "Collect Playlists",
    useQrInstead: "Use a QR code instead →",

    playersLabel: "Players",
    playerPlaceholder: (n) => `Player ${n}`,
    removePlayer: (n) => `Remove player ${n}`,
    addPlayer: "Add Player",
    buzzerNudge: {
      guessLead: "Everyone has a phone? Buzz in from them. ",
      orderLead: "Everyone has a phone? Each arranges on theirs. ",
      guessCta: "Turn on Buzzer Mode →",
      orderCta: "Play on phones →",
    },

    settingsLabel: "Settings",
    summary: {
      guess: "Guess the song",
      order: "Put them in order",
      clips: (s) => `${s}s clips`,
      songsPerPlayer: (n) => `${n} songs per player`,
      orderSongs: (count) => orderSummary(count),
      allSongs: "All songs",
      songs: (n) => `${n} songs`,
      phones: "Phones",
      buzzer: "Buzzer",
      on: "on",
      off: "off",
    },
    settingsDone: "Done ▴",
    settingsChange: "Change ▾",

    gameLabel: "Game",
    guessPill: "Guess the song",
    orderPill: "Put them in order",
    guessBlurb: "Play a clip, everyone shouts the title, you award the points.",
    orderBlurb: ORDER_BLURB,

    clipLabel: "Clip Duration",
    clipPill: (s) => `${s}s`,
    songCountLabel: "Number of Songs",
    allPill: "All",
    customPlaceholder: "Custom",
    customAria: (max) => `Custom number of songs, 1 to ${max}`,
    perPlayerLabel: "Songs Per Player",

    buzzerLabel: { guess: "Buzzer Mode", order: "Play on phones" },
    buzzerOn: "✓ On",
    buzzerTurnOn: "Turn on",
    buzzerHelp: {
      guess: "Everyone buzzes from their phone.",
      order: "Everyone puts the cards in order on their own phone, and each phone is scored for itself.",
    },

    roomLabel: "Room",
    passPhoneInstead: "Pass this phone around instead →",

    loading: "Loading playlist",
    start: "Start Game →",

    quizCardTitle: "Not playing right now?",
    quizCardSub: "Make a Taste Quiz link for friends →",
    daily: {
      title: (n) => `Today's challenge #${n}`,
      sub: "Five songs, put them in order — the same for everyone today →",
      loading: "Dealing today's five…",
      done: (n, score, size) => `Today's challenge #${n} — done: ${score}/${size}`,
      shareAgain: "Share",
      copied: "Copied ✓",
      tomorrow: (next) => `Back tomorrow for #${next}.`,
      player: "You",
    },

    whatIsTitle: "What is GuessSong?",
    whatIsBody:
      "A free music guessing game for parties. Paste any public Spotify playlist, play short clips, and race to name the song. No login.",
    howToPlay: "How to play →",
    faqTitle: "Frequently asked questions",
    guidesTitle: "Guides",
    allGuides: "All guides →",

    recall: { line: "Filled in from your last game here.", startFresh: "Start fresh" },
    chipRow: { recent: "Recent", starters: "Starter playlists", themes: "Themes", playlists: "Playlists" },
    themeCaption: THEME_CAPTION,
    teams: {
      toggle: "Split into two teams",
      off: "Off",
      on: "On",
      needTwo: "2 a side needed",
      chipAria: (name, side, other) => `${name} is on ${side}. Move to ${other}`,
      names: { a: TEAM_NAMES.a, b: TEAM_NAMES.b },
    },
    challengeBanner: (score, max) => challengeBanner(score, max),
    starterCaption: (count) =>
      count === 1 ? "No playlist handy? Start with ours" : "No playlist handy? Try one of these",
    starters: {
      party_hits: {
        name: "Party Hits 2010–2026",
        blurb: "The songs everyone knows from the last fifteen years.",
      },
      reggaeton: {
        name: "Reggaetón Viejo",
        blurb: "Old-school reggaetón: Don Omar, Wisin & Yandel, Arcángel.",
      },
      decades: { name: "Hits from every decade", blurb: "Songs everyone knows, 1960s to now." },
      classics: { name: "One anthem a year", blurb: "The Beach Boys to Sabrina Carpenter, 1966 to now." },
    },

    status: {
      addPlayers: (n) => `Add ${n} more player${plural(n, "", "s")} to start`,
      openRoom: "Open the room first",
      waitingPlaylists: (n) => `Waiting for ${n} more playlist${plural(n, "", "s")}`,
      phonesReady: (n) => `${n} phone${plural(n, "", "s")} ready`,
      nobodyScanned: "Nobody has scanned yet — you can still start",
      soloStarter: (name) => `No link? Start plays “${name}”`,
    },

    room: {
      describe: (collectsPlaylists, buzzer, orderGame) => {
        const gets = orderGame ? "the cards" : "a buzzer";
        if (collectsPlaylists && buzzer) {
          return `One QR code does both — players scan it to add a playlist and get ${gets}.`;
        }
        if (collectsPlaylists) return "Players scan a QR code to add their own playlist.";
        return `Players scan a QR code to get ${gets} on their phone.`;
      },
      yourName: "Your name",
      hostCanPlay: {
        guess: "You can buzz from this screen too.",
        order: "You can play from this screen too.",
      },
      opening: "Opening Room...",
      open: "Open Room",
      shareTitle: (code) => `Join room ${code} on GuessSong`,
      qrAlt: (code) => `QR code to join room ${code}`,
      linkCopied: "✓ Link copied",
      shareLink: "Share Join Link",
      orSendLink: "Or send the link.",
      reconnect: "Reconnect",
      connecting: "Connecting to room…",
      inTheRoom: (n) => `${n} in the room`,
      noPlaylistYet: " · no playlist yet",
      tracks: (n) => ` · ${n} tracks`,
      away: " (away)",
      nobodyYetBuzzer: "Nobody yet — latecomers can join mid-game.",
      nobodyYet: "Nobody yet.",
      hostPlaylistIn: (n, from) => `✓ Your playlist is in — ${n} track${plural(n, "", "s")} from ${from}`,
      addYourOwn: "Add your own playlist too.",
      adding: "Adding...",
      addMine: "Add My Playlist",
      oneCodeBoth: "One code does both — playlists close when the game starts, buzzers stay open.",
    },

    collector: {
      full: (max) => `${max} players is the max — remove someone to add another.`,
      added: (name) => `✓ ${name}'s playlist is in`,
      passOn: "Pass the phone to the next player",
      next: "Next Player →",
      yourName: "Your Name",
      namePlaceholder: "Player name",
      nameTaken: "That name already joined — pick a different one.",
      yourPlaylist: "Your Spotify Playlist",
      addAndPass: "Add & Pass Phone →",
      joined: (n) => `${n} player${plural(n, "", "s")} joined`,
      remove: (name) => `Remove ${name}`,
    },
  },

  /*
   * Brazilian Portuguese, written for a party host rather than translated
   * word for word. Two names are fixed and must match the error table's
   * Portuguese, which refers to them: the games are "Adivinhe a música" and
   * "Ponha em ordem", and the setting is "Número de músicas".
   */
  pt: {
    whoQuestion: "Quem vai jogar?",
    who: {
      solo: { title: "Só eu", sub: "Quatro músicas, da mais antiga à mais nova. Sem som — o jogo marca os pontos sozinho." },
      group: { title: "Um grupo", sub: "Toca um trecho, todo mundo grita o nome da música." },
      mixed: { title: "Playlist de cada um", sub: "Cada um adiciona uma playlist; adivinhem de quem é a música." },
    },
    faqs: [
      {
        q: "Como se joga o jogo de adivinhar a música?",
        a: "Cole uma playlist pública do Spotify e adicione o nome de todo mundo. Toca um trecho curto, todos chutam em voz alta, e o anfitrião toca em quem acertou primeiro: 3 pontos pela música, 1 pelo álbum.",
      },
      {
        q: "Preciso de conta no Spotify? É grátis?",
        a: "Sem conta, sem login, sem pagar nada. O GuessSong é gratuito e open source (código aberto).",
      },
      {
        q: "Cada um pode usar a própria playlist?",
        a: "Pode. Escolha \"Playlist de cada um\" e o GuessSong junta todas numa só, com um ponto extra para quem adivinhar de quem era a música.",
      },
      {
        q: "Quais playlists funcionam?",
        a: "Qualquer link de playlist ou álbum público; playlists privadas e as do próprio Spotify (Descobertas da Semana e parecidas) não podem ser lidas. Os trechos vêm do iTunes e do Deezer, e as poucas músicas sem trecho são puladas.",
      },
    ],

    playlistLabel: "Playlist, álbum ou artista do Spotify",
    playlistPlaceholder: "Link de playlist, álbum ou artista do Spotify — ou o nome de um artista",
    collectLabel: "Juntar playlists",
    useQrInstead: "Usar um QR code →",

    playersLabel: "Jogadores",
    playerPlaceholder: (n) => `Jogador ${n}`,
    removePlayer: (n) => `Remover jogador ${n}`,
    addPlayer: "Adicionar jogador",
    buzzerNudge: {
      guessLead: "Todo mundo tem celular? Cada um aperta a campainha no seu. ",
      orderLead: "Todo mundo tem celular? Cada um organiza no seu. ",
      guessCta: "Ligar o Modo Campainha →",
      orderCta: "Jogar nos celulares →",
    },

    settingsLabel: "Configurações",
    summary: {
      guess: "Adivinhe a música",
      order: "Ponha em ordem",
      // Just the length: "trechos de 15s" wrapped "Mudar ▾" onto a second
      // line at 390px and pushed Start 32px further down than English.
      clips: (s) => `${s}s`,
      songsPerPlayer: (n) => `${n} músicas por jogador`,
      orderSongs: (count) => {
        // Shorter than the English on purpose: any round count after it
        // ("(5 rodadas de 4)", ", 5 rodadas") wrapped "Mudar ▾" onto a second
        // line at 390px. The rounds are on the order page itself.
        return count === "all" ? "Todas as músicas" : `${count} músicas`;
      },
      allSongs: "Todas as músicas",
      songs: (n) => `${n} músicas`,
      phones: "Celulares",
      buzzer: "Campainha",
      on: "ligada",
      off: "desligada",
    },
    settingsDone: "Pronto ▴",
    settingsChange: "Mudar ▾",

    gameLabel: "Jogo",
    guessPill: "Adivinhe a música",
    orderPill: "Ponha em ordem",
    guessBlurb: "Toca um trecho, todo mundo grita o nome da música, e você dá os pontos.",
    orderBlurb: "Quatro músicas, da mais antiga à mais nova. Sem som — o jogo marca os pontos sozinho.",

    clipLabel: "Duração do trecho",
    clipPill: (s) => `${s}s`,
    songCountLabel: "Número de músicas",
    allPill: "Todas",
    customPlaceholder: "Outro",
    customAria: (max) => `Outro número de músicas, de 1 a ${max}`,
    perPlayerLabel: "Músicas por jogador",

    buzzerLabel: { guess: "Modo Campainha", order: "Jogar nos celulares" },
    buzzerOn: "✓ Ligado",
    buzzerTurnOn: "Ligar",
    buzzerHelp: {
      guess: "Todo mundo aperta a campainha no próprio celular.",
      order: "Cada um põe as cartas em ordem no próprio celular, e cada celular ganha seus próprios pontos.",
    },

    roomLabel: "Sala",
    passPhoneInstead: "Passar este celular de mão em mão →",

    loading: "Carregando a playlist",
    start: "Começar o jogo →",

    quizCardTitle: "Não vai jogar agora?",
    quizCardSub: "Crie um link de Quiz de Gosto para os amigos →",
    daily: {
      title: (n) => `Desafio do dia #${n}`,
      sub: "Cinco músicas para pôr em ordem — as mesmas para todo mundo hoje →",
      loading: "Separando as cinco de hoje…",
      done: (n, score, size) => `Desafio do dia #${n} — feito: ${score}/${size}`,
      shareAgain: "Compartilhar",
      copied: "Copiado ✓",
      tomorrow: (next) => `Volte amanhã para o #${next}.`,
      player: "Você",
    },

    whatIsTitle: "O que é o GuessSong?",
    whatIsBody:
      "Um jogo gratuito de adivinhar músicas para festas. Cole qualquer playlist pública do Spotify, toque trechos curtos e dispute quem diz o nome da música primeiro. Sem login.",
    howToPlay: "Como jogar (em inglês) →",
    faqTitle: "Perguntas frequentes",
    guidesTitle: "Guias (em inglês)",
    allGuides: "Todos os guias →",

    recall: { line: "Preenchido com o seu último jogo aqui.", startFresh: "Começar do zero" },
    chipRow: { recent: "Recentes", starters: "Playlists para começar", themes: "Temas", playlists: "Playlists" },
    themeCaption: "Escolha um tema",
    teams: {
      toggle: "Dividir em dois times",
      off: "Desligado",
      on: "Ligado",
      needTwo: "Precisa de 2 por time",
      chipAria: (name, side, other) => `${name} está no ${side}. Mudar para o ${other}`,
      names: { a: "Time A", b: "Time B" },
    },
    challengeBanner: (score, max) => `Seu amigo fez ${score} de ${max} nesta playlist — tente superar`,
    starterCaption: (count) =>
      count === 1 ? "Sem playlist à mão? Comece com a nossa" : "Sem playlist à mão? Experimente uma destas",
    starters: {
      party_hits: {
        name: "Party Hits 2010–2026",
        blurb: "As músicas que todo mundo conhece dos últimos quinze anos.",
      },
      reggaeton: {
        name: "Reggaetón Viejo",
        blurb: "Reggaetón das antigas: Don Omar, Wisin & Yandel, Arcángel.",
      },
      decades: { name: "Sucessos de todas as décadas", blurb: "Músicas que todo mundo conhece, dos anos 1960 até hoje." },
      classics: { name: "Um hino por ano", blurb: "De The Beach Boys a Sabrina Carpenter, de 1966 até hoje." },
    },

    status: {
      addPlayers: (n) => `Adicione mais ${n} ${plural(n, "jogador", "jogadores")} para começar`,
      openRoom: "Abra a sala primeiro",
      waitingPlaylists: (n) => `Esperando mais ${n} ${plural(n, "playlist", "playlists")}`,
      phonesReady: (n) => `${n} ${plural(n, "celular pronto", "celulares prontos")}`,
      nobodyScanned: "Ninguém escaneou ainda — dá para começar mesmo assim",
      soloStarter: (name) => `Sem link? Começa com “${name}”`,
    },

    room: {
      describe: (collectsPlaylists, buzzer, orderGame) => {
        const gets = orderGame ? "as cartas" : "uma campainha";
        if (collectsPlaylists && buzzer) {
          return `Um QR code faz as duas coisas — os jogadores escaneiam para adicionar uma playlist e receber ${gets}.`;
        }
        if (collectsPlaylists) return "Os jogadores escaneiam um QR code para adicionar a própria playlist.";
        return `Os jogadores escaneiam um QR code para receber ${gets} no celular.`;
      },
      yourName: "Seu nome",
      hostCanPlay: {
        guess: "Você também pode apertar a campainha nesta tela.",
        order: "Você também pode jogar nesta tela.",
      },
      opening: "Abrindo a sala...",
      open: "Abrir sala",
      shareTitle: (code) => `Entre na sala ${code} no GuessSong`,
      qrAlt: (code) => `QR code para entrar na sala ${code}`,
      linkCopied: "✓ Link copiado",
      shareLink: "Compartilhar link da sala",
      orSendLink: "Ou mande o link.",
      reconnect: "Reconectar",
      connecting: "Conectando à sala…",
      inTheRoom: (n) => `${n} na sala`,
      noPlaylistYet: " · sem playlist ainda",
      tracks: (n) => ` · ${n} ${plural(n, "música", "músicas")}`,
      away: " (ausente)",
      nobodyYetBuzzer: "Ninguém ainda — quem chegar atrasado pode entrar no meio do jogo.",
      nobodyYet: "Ninguém ainda.",
      hostPlaylistIn: (n, from) => `✓ Sua playlist entrou — ${n} ${plural(n, "música", "músicas")} de ${from}`,
      addYourOwn: "Adicione a sua playlist também.",
      adding: "Adicionando...",
      addMine: "Adicionar minha playlist",
      oneCodeBoth:
        "Um código faz as duas coisas — as playlists fecham quando o jogo começa, as campainhas continuam abertas.",
    },

    collector: {
      full: (max) => `${max} jogadores é o máximo — remova alguém para adicionar outro.`,
      added: (name) => `✓ A playlist de ${name} entrou`,
      passOn: "Passe o celular para o próximo jogador",
      next: "Próximo jogador →",
      yourName: "Seu nome",
      namePlaceholder: "Nome do jogador",
      nameTaken: "Esse nome já entrou — escolha outro.",
      yourPlaylist: "Sua playlist do Spotify",
      addAndPass: "Adicionar e passar o celular →",
      joined: (n) => `${n} ${plural(n, "jogador entrou", "jogadores entraram")}`,
      remove: (name) => `Remover ${name}`,
    },
  },
  /*
   * Traditional Chinese (Taiwan), written for a host rather than translated
   * word for word, in the voice of `/zh` and the error table's Chinese. The
   * names the error table refers to are fixed: the games are 「猜歌」 and
   * 「排順序」, the setting is 「歌曲數」 with 「全部」, the solo tile is
   * 「只有我」, and Buzzer Mode is 「搶答器模式」.
   */
  zh: {
    whoQuestion: "誰要玩？",
    who: {
      solo: { title: "只有我", sub: "四首歌，從最舊排到最新。不播音樂，分數自動算。" },
      group: { title: "一群人", sub: "播一段片段，大家喊出歌名。" },
      mixed: { title: "每個人的歌單", sub: "每個人交一份歌單，猜這首是誰的。" },
    },
    faqs: [
      {
        q: "猜歌遊戲怎麼玩？",
        a: "貼上一份公開的 Spotify 歌單，輸入大家的名字。遊戲會播一小段片段，大家直接喊答案，主持人點最先答對的人：歌名 3 分，專輯名 1 分。",
      },
      {
        q: "需要 Spotify 帳號嗎？要錢嗎？",
        a: "不用帳號、不用登入、不用付錢。GuessSong 免費，而且是開源的。",
      },
      {
        q: "每個人可以用自己的歌單嗎？",
        a: "可以。選「每個人的歌單」，GuessSong 會把大家的歌單混成一池，猜出這首是誰的還有加分。",
      },
      {
        q: "哪些歌單可以用？",
        a: "任何公開的歌單或專輯連結都可以；私人歌單和 Spotify 官方的歌單（每週新發現那一類）讀不到。片段來自 iTunes 和 Deezer，少數沒有片段的歌會自動跳過。",
      },
    ],

    playlistLabel: "Spotify 歌單、專輯或歌手",
    playlistPlaceholder: "貼上 Spotify 歌單、專輯或歌手連結，或直接輸入歌手名字",
    collectLabel: "收集歌單",
    useQrInstead: "改用 QR code →",

    playersLabel: "玩家",
    playerPlaceholder: (n) => `玩家 ${n}`,
    removePlayer: (n) => `移除玩家 ${n}`,
    addPlayer: "新增玩家",
    buzzerNudge: {
      guessLead: "每個人都有手機？用手機搶答。",
      orderLead: "每個人都有手機？各自在手機上排。",
      guessCta: "開啟搶答器模式 →",
      orderCta: "用手機玩 →",
    },

    settingsLabel: "設定",
    summary: {
      guess: "猜歌",
      order: "排順序",
      clips: (s) => `${s} 秒片段`,
      songsPerPlayer: (n) => `每人 ${n} 首`,
      orderSongs: (count) => (count === "all" ? "全部歌曲" : `${count} 首歌`),
      allSongs: "全部歌曲",
      songs: (n) => `${n} 首歌`,
      phones: "手機",
      buzzer: "搶答器",
      on: "開",
      off: "關",
    },
    settingsDone: "完成 ▴",
    settingsChange: "更改 ▾",

    gameLabel: "玩法",
    guessPill: "猜歌",
    orderPill: "排順序",
    guessBlurb: "播一段片段，大家喊出歌名，由你給分。",
    orderBlurb: "四首歌，從最舊排到最新。不播音樂，分數自動算。",

    clipLabel: "片段長度",
    clipPill: (s) => `${s} 秒`,
    songCountLabel: "歌曲數",
    allPill: "全部",
    customPlaceholder: "自訂",
    customAria: (max) => `自訂歌曲數，1 到 ${max}`,
    perPlayerLabel: "每人歌曲數",

    buzzerLabel: { guess: "搶答器模式", order: "用手機玩" },
    buzzerOn: "✓ 已開啟",
    buzzerTurnOn: "開啟",
    buzzerHelp: {
      guess: "每個人用自己的手機搶答。",
      order: "每個人在自己的手機上排順序，每支手機各自計分。",
    },

    roomLabel: "房間",
    passPhoneInstead: "改成輪流傳這支手機 →",

    loading: "正在讀取歌單",
    start: "開始遊戲 →",

    quizCardTitle: "現在不玩？",
    quizCardSub: "做一個品味鑒定連結給朋友 →",
    daily: {
      title: (n) => `今日挑戰 #${n}`,
      sub: "五首歌排順序，今天每個人都是同一題 →",
      loading: "正在發今天的五首…",
      done: (n, score, size) => `今日挑戰 #${n}，完成：${score}/${size}`,
      shareAgain: "分享",
      copied: "已複製 ✓",
      tomorrow: (next) => `明天再來挑戰 #${next}。`,
      player: "你",
    },

    whatIsTitle: "GuessSong 是什麼？",
    whatIsBody:
      "免費的派對猜歌遊戲。貼上任何公開的 Spotify 歌單，播放短片段，比誰先喊出歌名。不用登入。",
    howToPlay: "怎麼玩（英文）→",
    faqTitle: "常見問題",
    guidesTitle: "遊戲指南（英文）",
    allGuides: "所有指南 →",

    recall: { line: "已帶入你上次在這裡玩的設定。", startFresh: "重新開始" },
    chipRow: { recent: "最近用過", starters: "現成歌單", themes: "主題", playlists: "歌單" },
    themeCaption: "選一個主題",
    teams: {
      toggle: "分成兩隊",
      off: "關",
      on: "開",
      needTwo: "每隊至少 2 人",
      chipAria: (name, side, other) => `${name} 在${side}。移到${other}`,
      names: { a: "A 隊", b: "B 隊" },
    },
    challengeBanner: (score, max) => `朋友在這份歌單拿了 ${score}／${max} 分，來超過他`,
    starterCaption: (count) => (count === 1 ? "手邊沒有歌單？先用我們的" : "手邊沒有歌單？試試這幾份"),
    starters: {
      party_hits: {
        name: "Party Hits 2010–2026",
        blurb: "近十五年大家都聽過的歌。",
      },
      reggaeton: {
        name: "Reggaetón Viejo",
        blurb: "老派雷鬼動：Don Omar、Wisin & Yandel、Arcángel。",
      },
      decades: { name: "每個年代的金曲", blurb: "大家都聽過的歌，從 1960 年代到現在。" },
      classics: { name: "一年一首代表作", blurb: "從 The Beach Boys 到 Sabrina Carpenter，1966 年到現在。" },
    },

    status: {
      addPlayers: (n) => `再加 ${n} 位玩家就能開始`,
      openRoom: "請先開房間",
      waitingPlaylists: (n) => `還在等 ${n} 份歌單`,
      phonesReady: (n) => `${n} 支手機已就緒`,
      nobodyScanned: "還沒有人掃碼，但還是可以開始",
      soloStarter: (name) => `沒有連結？按開始會玩「${name}」`,
    },

    room: {
      describe: (collectsPlaylists, buzzer, orderGame) => {
        const gets = orderGame ? "拿到卡片" : "拿到搶答鈕";
        if (collectsPlaylists && buzzer) {
          return `一個 QR code 兩件事一起做：玩家掃碼就能交歌單，同時${gets}。`;
        }
        if (collectsPlaylists) return "玩家掃 QR code 交出自己的歌單。";
        return `玩家掃 QR code，就能在手機上${gets}。`;
      },
      yourName: "你的名字",
      hostCanPlay: {
        guess: "你也可以在這個畫面搶答。",
        order: "你也可以在這個畫面一起玩。",
      },
      opening: "正在開房間…",
      open: "開房間",
      shareTitle: (code) => `到 GuessSong 加入房間 ${code}`,
      qrAlt: (code) => `加入房間 ${code} 的 QR code`,
      linkCopied: "✓ 連結已複製",
      shareLink: "分享加入連結",
      orSendLink: "或直接傳連結。",
      reconnect: "重新連線",
      connecting: "正在連線到房間…",
      inTheRoom: (n) => `房間裡有 ${n} 人`,
      noPlaylistYet: " · 還沒交歌單",
      tracks: (n) => ` · ${n} 首`,
      away: "（離開中）",
      nobodyYetBuzzer: "還沒有人。晚到的人可以中途加入。",
      nobodyYet: "還沒有人。",
      hostPlaylistIn: (n, from) => `✓ 你的歌單加進來了：${from} 的 ${n} 首歌`,
      addYourOwn: "也把你自己的歌單加進來。",
      adding: "加入中…",
      addMine: "加入我的歌單",
      oneCodeBoth: "一組代碼兩件事一起做：遊戲開始後就不能再交歌單，搶答鈕則一直開著。",
    },

    collector: {
      full: (max) => `最多 ${max} 位玩家，要先移除一位才能再加。`,
      added: (name) => `✓ ${name} 的歌單加進來了`,
      passOn: "把手機傳給下一位玩家",
      next: "下一位玩家 →",
      yourName: "你的名字",
      namePlaceholder: "玩家名稱",
      nameTaken: "這個名字已經有人用了，請換一個。",
      yourPlaylist: "你的 Spotify 歌單",
      addAndPass: "加入並傳手機 →",
      joined: (n) => `已有 ${n} 位玩家加入`,
      remove: (name) => `移除 ${name}`,
    },
  },
  /*
   * Neutral Latin American Spanish ("tú"), written for a party host. The
   * names the error table's Spanish refers to are fixed: the games are
   * "Adivina la canción" and "Ponlas en orden", the setting is "Número de
   * canciones" with "Todas", the solo tile is "Solo yo", and Buzzer Mode is
   * "Modo Timbre".
   */
  es: {
    whoQuestion: "¿Quién juega?",
    who: {
      solo: { title: "Solo yo", sub: "Cuatro canciones, de la más antigua a la más nueva. Sin sonido: el juego anota los puntos solo." },
      group: { title: "Un grupo", sub: "Suena un fragmento, todos gritan el título." },
      mixed: { title: "La playlist de cada uno", sub: "Cada quien agrega una playlist; adivinen de quién es la canción." },
    },
    faqs: [
      {
        q: "¿Cómo se juega a adivinar la canción?",
        a: "Pega una playlist pública de Spotify y agrega el nombre de todos. Suena un fragmento corto, todos adivinan en voz alta, y el anfitrión toca a quien acertó primero: 3 puntos por la canción, 1 por el álbum.",
      },
      {
        q: "¿Necesito cuenta de Spotify? ¿Es gratis?",
        a: "Sin cuenta, sin iniciar sesión, sin pagar nada. GuessSong es gratis y open source (código abierto).",
      },
      {
        q: "¿Cada quien puede usar su propia playlist?",
        a: "Sí. Elige \"La playlist de cada uno\" y GuessSong las mezcla en una sola, con un punto extra por adivinar de quién era la canción.",
      },
      {
        q: "¿Qué playlists funcionan?",
        a: "Cualquier enlace de playlist o álbum público; las playlists privadas y las del propio Spotify (Descubrimiento semanal y parecidas) no se pueden leer. Los fragmentos vienen de iTunes y Deezer, y las pocas canciones sin fragmento se saltan.",
      },
    ],

    playlistLabel: "Playlist, álbum o artista de Spotify",
    playlistPlaceholder: "Enlace de playlist, álbum o artista de Spotify, o el nombre de un artista",
    collectLabel: "Juntar playlists",
    useQrInstead: "Usar un código QR →",

    playersLabel: "Jugadores",
    playerPlaceholder: (n) => `Jugador ${n}`,
    removePlayer: (n) => `Quitar jugador ${n}`,
    addPlayer: "Agregar jugador",
    buzzerNudge: {
      guessLead: "¿Todos tienen celular? Cada quien toca el timbre en el suyo. ",
      orderLead: "¿Todos tienen celular? Cada quien ordena en el suyo. ",
      guessCta: "Activar el Modo Timbre →",
      orderCta: "Jugar en los celulares →",
    },

    settingsLabel: "Ajustes",
    summary: {
      guess: "Adivina la canción",
      order: "Ponlas en orden",
      // Just the length, for the Portuguese reason: the row must not wrap at 390px.
      clips: (s) => `${s}s`,
      songsPerPlayer: (n) => `${n} canciones por jugador`,
      orderSongs: (count) => (count === "all" ? "Todas las canciones" : `${count} canciones`),
      allSongs: "Todas las canciones",
      songs: (n) => `${n} canciones`,
      phones: "Celulares",
      buzzer: "Timbre",
      on: "activado",
      off: "apagado",
    },
    settingsDone: "Listo ▴",
    settingsChange: "Cambiar ▾",

    gameLabel: "Juego",
    guessPill: "Adivina la canción",
    orderPill: "Ponlas en orden",
    guessBlurb: "Suena un fragmento, todos gritan el título, y tú das los puntos.",
    orderBlurb: "Cuatro canciones, de la más antigua a la más nueva. Sin sonido: el juego anota los puntos solo.",

    clipLabel: "Duración del fragmento",
    clipPill: (s) => `${s}s`,
    songCountLabel: "Número de canciones",
    allPill: "Todas",
    customPlaceholder: "Otro",
    customAria: (max) => `Otro número de canciones, de 1 a ${max}`,
    perPlayerLabel: "Canciones por jugador",

    buzzerLabel: { guess: "Modo Timbre", order: "Jugar en los celulares" },
    buzzerOn: "✓ Activado",
    buzzerTurnOn: "Activar",
    buzzerHelp: {
      guess: "Cada quien toca el timbre en su propio celular.",
      order: "Cada quien ordena las cartas en su propio celular, y cada celular gana sus propios puntos.",
    },

    roomLabel: "Sala",
    passPhoneInstead: "Mejor pasar este celular de mano en mano →",

    loading: "Cargando la playlist",
    start: "Empezar el juego →",

    quizCardTitle: "¿No vas a jugar ahora?",
    quizCardSub: "Crea un enlace de Quiz de Gusto para tus amigos →",
    daily: {
      title: (n) => `Reto del día #${n}`,
      sub: "Cinco canciones para poner en orden: las mismas para todos hoy →",
      loading: "Repartiendo las cinco de hoy…",
      done: (n, score, size) => `Reto del día #${n} — hecho: ${score}/${size}`,
      shareAgain: "Compartir",
      copied: "Copiado ✓",
      tomorrow: (next) => `Vuelve mañana por el #${next}.`,
      player: "Tú",
    },

    whatIsTitle: "¿Qué es GuessSong?",
    whatIsBody:
      "Un juego gratis de adivinar canciones para fiestas. Pega cualquier playlist pública de Spotify, pon fragmentos cortos y compitan por decir el título primero. Sin iniciar sesión.",
    howToPlay: "Cómo se juega (en inglés) →",
    faqTitle: "Preguntas frecuentes",
    guidesTitle: "Guías (en inglés)",
    allGuides: "Todas las guías →",

    recall: { line: "Completado con tu último juego aquí.", startFresh: "Empezar de cero" },
    chipRow: { recent: "Recientes", starters: "Playlists para empezar", themes: "Temas", playlists: "Playlists" },
    themeCaption: "Elige un tema",
    teams: {
      toggle: "Dividir en dos equipos",
      off: "Apagado",
      on: "Activado",
      needTwo: "Se necesitan 2 por equipo",
      chipAria: (name, side, other) => `${name} está en el ${side}. Pasar al ${other}`,
      names: { a: "Equipo A", b: "Equipo B" },
    },
    challengeBanner: (score, max) => `Tu amigo sacó ${score} de ${max} en esta playlist: intenta superarlo`,
    starterCaption: (count) =>
      count === 1 ? "¿No tienes una playlist a mano? Empieza con la nuestra" : "¿No tienes una playlist a mano? Prueba una de estas",
    starters: {
      party_hits: {
        name: "Party Hits 2010–2026",
        blurb: "Las canciones que todos conocen de los últimos quince años.",
      },
      reggaeton: {
        name: "Reggaetón Viejo",
        blurb: "Reggaetón de la vieja escuela: Don Omar, Wisin & Yandel, Arcángel.",
      },
      decades: { name: "Éxitos de todas las décadas", blurb: "Canciones que todos conocen, de los años 60 hasta hoy." },
      classics: { name: "Un himno por año", blurb: "De The Beach Boys a Sabrina Carpenter, de 1966 hasta hoy." },
    },

    status: {
      addPlayers: (n) => `Agrega ${n} ${plural(n, "jugador", "jugadores")} más para empezar`,
      openRoom: "Abre la sala primero",
      waitingPlaylists: (n) => `Esperando ${n} ${plural(n, "playlist", "playlists")} más`,
      phonesReady: (n) => `${n} ${plural(n, "celular listo", "celulares listos")}`,
      nobodyScanned: "Nadie ha escaneado todavía; igual puedes empezar",
      soloStarter: (name) => `¿Sin enlace? Empezar pone «${name}»`,
    },

    room: {
      describe: (collectsPlaylists, buzzer, orderGame) => {
        const gets = orderGame ? "las cartas" : "un timbre";
        if (collectsPlaylists && buzzer) {
          return `Un solo código QR hace las dos cosas: los jugadores lo escanean para agregar una playlist y recibir ${gets}.`;
        }
        if (collectsPlaylists) return "Los jugadores escanean un código QR para agregar su propia playlist.";
        return `Los jugadores escanean un código QR para recibir ${gets} en su celular.`;
      },
      yourName: "Tu nombre",
      hostCanPlay: {
        guess: "Tú también puedes tocar el timbre desde esta pantalla.",
        order: "Tú también puedes jugar desde esta pantalla.",
      },
      opening: "Abriendo la sala...",
      open: "Abrir sala",
      shareTitle: (code) => `Entra a la sala ${code} en GuessSong`,
      qrAlt: (code) => `Código QR para entrar a la sala ${code}`,
      linkCopied: "✓ Enlace copiado",
      shareLink: "Compartir enlace de la sala",
      orSendLink: "O manda el enlace.",
      reconnect: "Reconectar",
      connecting: "Conectando a la sala…",
      inTheRoom: (n) => `${n} en la sala`,
      noPlaylistYet: " · sin playlist todavía",
      tracks: (n) => ` · ${n} ${plural(n, "canción", "canciones")}`,
      away: " (ausente)",
      nobodyYetBuzzer: "Nadie todavía; quien llegue tarde puede entrar a mitad del juego.",
      nobodyYet: "Nadie todavía.",
      hostPlaylistIn: (n, from) => `✓ Tu playlist ya entró: ${n} ${plural(n, "canción", "canciones")} de ${from}`,
      addYourOwn: "Agrega tu propia playlist también.",
      adding: "Agregando...",
      addMine: "Agregar mi playlist",
      oneCodeBoth:
        "Un solo código hace las dos cosas: las playlists se cierran cuando empieza el juego, los timbres siguen abiertos.",
    },

    collector: {
      full: (max) => `${max} jugadores es el máximo: quita a alguien para agregar a otro.`,
      added: (name) => `✓ La playlist de ${name} ya entró`,
      passOn: "Pásale el celular al siguiente jugador",
      next: "Siguiente jugador →",
      yourName: "Tu nombre",
      namePlaceholder: "Nombre del jugador",
      nameTaken: "Ese nombre ya entró: elige otro.",
      yourPlaylist: "Tu playlist de Spotify",
      addAndPass: "Agregar y pasar el celular →",
      joined: (n) => `${n} ${plural(n, "jugador entró", "jugadores entraron")}`,
      remove: (name) => `Quitar a ${name}`,
    },
  },
};

/** The `lang` attribute for a page rendered in `locale`. */
export function setupLang(locale: SetupLocale): string | undefined {
  return locale === "pt" ? "pt-BR" : locale === "zh" ? "zh-Hant-TW" : locale === "es" ? "es" : undefined;
}

/**
 * The language a translated setup page forces on what it renders — errors,
 * the service notice, the footer, the payload — or undefined on the English
 * page, where those follow the device as they always have. One place, so a
 * new language cannot be forced in one spot and forgotten in the next.
 */
export function forcedLocale(locale: SetupLocale): CountedSetupLocale | undefined {
  return locale === "en" ? undefined : locale;
}
