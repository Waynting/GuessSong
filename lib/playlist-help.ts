/**
 * What a host is told to do about a playlist link that will never load.
 *
 * ## Why it exists
 *
 * In the week to 2026-09-29 the site refused 2,535 links for a reason that
 * was never going to change — private or deleted 1,261, not a playlist link
 * 748, one of Spotify's own 517, empty 9 — and what each of those hosts got
 * was a red box with one sentence in it. The sentence says what is wrong. It
 * does not say what to press, and the guide that does
 * (`/guides/spotify-playlist-not-working`, which covers all of them) was one
 * search away from a person holding a phone in front of eight people.
 *
 * So each permanent refusal gets one line of what to do next and a link to
 * the part of that guide about it. Both are rendered under the sentence, in
 * the language the sentence is in.
 *
 * ## Why this is a table of codes, and a second table of topics
 *
 * `PLAYLIST_HELP_BY_CODE` maps an error code to a topic; `PLAYLIST_HELP_TOPICS`
 * holds what each topic says. Two tables because several codes are the same
 * advice — a link to a track, to an artist and to an album Spotify has not
 * got are three refusals and one remedy — and because it makes a new code a one-line change that
 * cannot forget a translation: the line names a topic, and a topic without
 * both languages is a compile error, the same trick `ERROR_MESSAGES` uses.
 *
 * **A code is only allowed here if resubmitting the same link provably cannot
 * work.** Help for a refusal reads as "your link is the problem", and for a
 * throttled host that is an old bug back — the message that told hosts to
 * check their playlist was public while the site was out of quota. Their
 * playlist is fine, and the advice sends them off to change settings that
 * were never wrong. `tests/playlist-help.test.ts` pins both directions: no
 * throttling code in the table, and no permanent refusal missing from it.
 *
 * The sentences themselves stay in `lib/error-messages.ts`, which is still the
 * only place an *error* is worded. These are the line after it.
 */

import {
  AppError,
  describeError,
  errorMessage,
  type AppErrorCode,
  type ErrorLocale,
} from "@/lib/error-messages";
import { getGuide, guidePath } from "@/lib/guides";

/** The one guide every topic below points into. */
export const PLAYLIST_GUIDE_SLUG = "spotify-playlist-not-working";

export type PlaylistHelpTopic = "editorial" | "private" | "wrong_link" | "empty";

/** Every topic, for code that has to check one off the wire (`lib/refusal-recovery.ts`). */
export const PLAYLIST_HELP_TOPIC_NAMES: readonly PlaylistHelpTopic[] = [
  "editorial",
  "private",
  "wrong_link",
  "empty",
];

export function isPlaylistHelpTopic(value: unknown): value is PlaylistHelpTopic {
  return typeof value === "string" && (PLAYLIST_HELP_TOPIC_NAMES as readonly string[]).includes(value);
}

export interface PlaylistHelpCopy {
  /**
   * The `id` of the guide's section about this, or null to link to the top of
   * the guide.
   *
   * Every one is null today because the guide's headings carry no ids — a
   * link to `#private-playlist` would land at the top anyway, and silently.
   * When the headings grow ids, put them here; the test reads the guide's
   * source and fails on an anchor the guide does not have, so this cannot
   * name a section that was since renamed.
   */
  anchor: string | null;
  /** What to do next. One sentence, and something the host can do on the spot. */
  step: Record<ErrorLocale, string>;
  /** The link's text: what the guide section will tell them. No arrow — the renderer adds it. */
  label: Record<ErrorLocale, string>;
}

export const PLAYLIST_HELP_TOPICS: Record<PlaylistHelpTopic, PlaylistHelpCopy> = {
  editorial: {
    anchor: null,
    step: {
      en: "Copy the songs into a playlist of your own, make it public, and paste that link instead.",
      zh: "把裡面的歌加進你自己的歌單，設成公開，再貼上那個歌單的連結。",
      pt: "Copie as músicas para uma playlist sua, deixe-a pública e cole o link dela.",
      es: "Copia las canciones a una playlist tuya, hazla pública y pega su enlace.",
    },
    label: {
      en: "How to copy a Spotify playlist",
      zh: "怎麼複製官方歌單",
      pt: "Como copiar uma playlist do Spotify",
      es: "Cómo copiar una playlist de Spotify",
    },
  },
  private: {
    anchor: null,
    // "Make it public", not the menu item's name. The guide this links to
    // says the wording differs by app version, and a step that quotes a label
    // the host cannot find is worse than one that says what the label does.
    //
    // The first half is for the host who already did it. Spotify's API keeps
    // answering 404 for a while after a playlist is made public — 18 of 38
    // refusals watched on 2026-10-16 were public within seconds — so telling
    // every one of them to go and change a setting they had already changed
    // was the wrong first sentence for half of them. It promises nothing: this
    // step is shown on every private refusal, Mixed and repeats included, and
    // the page's own check is announced by `RecheckOffer.notes.pending` only
    // while one is scheduled for the link in the field.
    step: {
      en: "Just made it public? Spotify can take a minute to catch up. Otherwise open the playlist's ⋯ menu in Spotify and make it public.",
      zh: "剛設成公開嗎？Spotify 有時要一兩分鐘才會更新。還沒改的話，在 Spotify 打開這個歌單的「⋯」選單，把它設成公開。",
      pt: "Acabou de deixar pública? O Spotify pode levar um minuto para atualizar. Se não, abra o menu ⋯ da playlist no Spotify e deixe-a pública.",
      es: "¿Acabas de hacerla pública? Spotify puede tardar un minuto en actualizarse. Si no, abre el menú ⋯ de la playlist en Spotify y hazla pública.",
    },
    label: {
      en: "How to make a playlist public",
      zh: "怎麼把歌單設成公開",
      pt: "Como deixar uma playlist pública",
      es: "Cómo hacer pública una playlist",
    },
  },
  wrong_link: {
    anchor: null,
    // "Or the album, or the artist": albums load since 2026-10-25 and artist
    // pages since 2026-11-10, and the step is also what `album_not_found`
    // and `artist_not_found` show, where "open the playlist" would be odd.
    step: {
      en: "Open the playlist itself (or the album, or the artist's page) in Spotify, choose Share → Copy link, and paste that.",
      zh: "在 Spotify 打開歌單本身（或專輯、歌手頁面），按「分享」→「複製連結」，再貼到這裡。",
      pt: "Abra a própria playlist (ou o álbum, ou a página do artista) no Spotify, toque em Compartilhar → Copiar link e cole aqui.",
      es: "Abre la playlist misma (o el álbum, o la página del artista) en Spotify, toca Compartir → Copiar enlace y pégalo aquí.",
    },
    label: {
      en: "What a playlist link looks like",
      zh: "歌單連結長什麼樣子",
      pt: "Como é um link de playlist",
      es: "Cómo es un enlace de playlist",
    },
  },
  empty: {
    anchor: null,
    step: {
      en: "Add songs to it in Spotify first — files from your own device don't count — or paste a different playlist.",
      zh: "先在 Spotify 把歌加進去（自己裝置上的本機檔案不算），或是換一個歌單。",
      pt: "Adicione músicas a ela no Spotify primeiro — arquivos do seu próprio aparelho não contam — ou cole outra playlist.",
      es: "Agrégale canciones en Spotify primero —los archivos de tu propio dispositivo no cuentan— o pega otra playlist.",
    },
    label: {
      en: "Why a playlist can come back empty",
      zh: "為什麼歌單會是空的",
      pt: "Por que uma playlist pode vir vazia",
      es: "Por qué una playlist puede llegar vacía",
    },
  },
};

/**
 * Which refusals get help, and which help.
 *
 * `Partial` because most codes are not about a link at all. Adding a refusal
 * is one line here — `some_new_code: "wrong_link",` — and the test fails until
 * it is added for any code `isDeterministicPlaylistFailure` names, so a new
 * permanent refusal cannot ship as a bare sentence by being forgotten.
 *
 * `missing_playlist_url` and `playlist_url_required` are deliberately absent:
 * they are an empty field, and there is nothing to look up about a link that
 * has not been pasted yet.
 */
export const PLAYLIST_HELP_BY_CODE: Partial<Record<AppErrorCode, PlaylistHelpTopic>> = {
  playlist_editorial: "editorial",
  playlist_not_found: "private",
  invalid_playlist_url: "wrong_link",
  playlist_link_track: "wrong_link",
  playlist_link_collection: "wrong_link",
  playlist_link_user: "wrong_link",
  playlist_link_spotify_other: "wrong_link",
  // An album Spotify has not got. Not `private`: an album has no such setting.
  album_not_found: "wrong_link",
  // An artist Spotify has not got, or has no songs for here. Same reasoning.
  artist_not_found: "wrong_link",
  artist_empty: "wrong_link",
  // A typed name with no exact artist: the help says what a link looks like.
  artist_name_not_found: "wrong_link",
  playlist_empty: "empty",
};

/** The topic for a code, or null for every code that is not a permanent refusal. */
export function playlistHelpTopic(code: unknown): PlaylistHelpTopic | null {
  if (typeof code !== "string") return null;
  // `hasOwnProperty`, not a plain index: the code can arrive from a response
  // body, and `PLAYLIST_HELP_BY_CODE["constructor"]` is a function.
  if (!Object.prototype.hasOwnProperty.call(PLAYLIST_HELP_BY_CODE, code)) return null;
  return PLAYLIST_HELP_BY_CODE[code as AppErrorCode] ?? null;
}

/**
 * Whether this refusal is one the host can only get past with a different
 * link. The same question as "does it have help", asked by name because the
 * starter playlists are offered on exactly these and must not drift from them.
 */
export function isPermanentRefusal(code: unknown): boolean {
  return playlistHelpTopic(code) !== null;
}

/** Where a topic's link goes, or null if the guide has been retired. */
export function playlistHelpHref(topic: PlaylistHelpTopic, locale: ErrorLocale = "en"): string | null {
  // Through `getGuide`, the way the homepage's guide cards are: a retired
  // slug costs the link and keeps the step, instead of sending a host who is
  // already stuck to a 404.
  const guide = getGuide(PLAYLIST_GUIDE_SLUG);
  if (!guide) return null;
  const anchor = PLAYLIST_HELP_TOPICS[topic].anchor;
  // The guide exists in every language since 2026-12-15, with the same anchors.
  return `${guidePath(guide.slug, locale)}${anchor ? `#${anchor}` : ""}`;
}

export interface PlaylistHelp {
  step: string;
  label: string;
  href: string | null;
}

/** Everything the page renders under a refusal, in the reader's language. */
export function playlistHelp(code: unknown, locale: ErrorLocale): PlaylistHelp | null {
  const topic = playlistHelpTopic(code);
  if (!topic) return null;
  const copy = PLAYLIST_HELP_TOPICS[topic];
  return {
    step: copy.step[locale],
    label: copy.label[locale],
    href: playlistHelpHref(topic, locale),
  };
}

/**
 * The two buttons under a private-or-deleted refusal: open the playlist in
 * Spotify, and check again once it is public.
 *
 * The private refusal recovered 18.4% of the time in the week to 2026-10-13,
 * the lowest of the four, on ~460 refused pages a day. The step above told
 * the host to make the playlist public and copy the link again, and then the
 * site could not hear that they had: the setup page replays a refusal for an
 * identical link without asking (`lastRejectedRef`), and the server replayed
 * its cached 404 for ten minutes behind it. The open link is the other half —
 * on a phone it lands in the Spotify app on that playlist, which is where the
 * setting is, instead of leaving the host to find it from the library.
 *
 * Offered only for the `private` topic and only when the field still holds a
 * playlist link, because "check again" means "the same link, asked again".
 */
export interface RecheckOffer {
  /** `https://open.spotify.com/playlist/<id>` — never the pasted text. */
  openHref: string;
  openLabel: string;
  recheckLabel: string;
  checkingLabel: string;
  /**
   * The button while it counts down (`RECHECK_HOLD_MS` in lib/auto-recheck.ts),
   * with `{seconds}` for what is left. One short line: the label it swaps
   * with fits one line at 390px, and a longer one made the box jump twice
   * per countdown. The step above it already says Spotify can be slow.
   */
  holdLabel: string;
  /** The line under the buttons, by what the last check did. */
  notes: Record<RecheckNote, string>;
}

/**
 * Which line goes under the two buttons. Each says only what happened:
 *
 *   pending             the page will check again by itself (lib/auto-recheck.ts)
 *   auto_checking       it is doing that now — on the note, not the button,
 *                       because the host did not press the button
 *   still_refused       the button asked, and Spotify said 404
 *   auto_still_refused  the page's own check asked, and Spotify said 404
 *   not_asked           a check came back from our cache without asking
 *                       Spotify (`replayed`), so nothing is said about the playlist
 */
export type RecheckNote =
  | "pending"
  | "auto_checking"
  | "still_refused"
  | "auto_still_refused"
  | "not_asked";

export const RECHECK_NOTES: readonly RecheckNote[] = [
  "pending",
  "auto_checking",
  "still_refused",
  "auto_still_refused",
  "not_asked",
];

// `found` lives here and not on the offer: it is shown after the refusal is
// cleared, when there is no offer — `recheckFoundLine` is its one reader.
const RECHECK_COPY: Record<
  ErrorLocale,
  Omit<RecheckOffer, "openHref"> & { found: string }
> = {
  en: {
    openLabel: "Open it in Spotify",
    recheckLabel: "I made it public — try again",
    checkingLabel: "Checking…",
    holdLabel: "Try again in {seconds}s",
    notes: {
      // AUTO_RECHECK_DELAY_MS is 30s; the copy says so.
      pending: "We'll check again automatically in about 30 seconds.",
      auto_checking: "Checking again…",
      // The step above already says Spotify can be slow; these say what happened.
      still_refused: "Spotify still says it's private — try again shortly.",
      auto_still_refused:
        "We checked again: Spotify still says it's private. Press \"I made it public — try again\" once you've changed it.",
      not_asked: "Give Spotify a few more seconds, then press \"I made it public — try again\".",
    },
    found: "It's public now — press Start Game.",
  },
  zh: {
    openLabel: "在 Spotify 打開",
    recheckLabel: "我設成公開了，再試一次",
    checkingLabel: "確認中…",
    holdLabel: "{seconds} 秒後可以再試",
    notes: {
      pending: "大約半分鐘後會自動再幫你確認一次。",
      auto_checking: "正在再確認一次…",
      still_refused: "Spotify 那邊還顯示是私人歌單，稍等再試一次。",
      auto_still_refused: "剛剛幫你再確認了一次，Spotify 還是顯示私人歌單。改好之後按「我設成公開了，再試一次」。",
      not_asked: "再給 Spotify 幾秒鐘，然後按「我設成公開了，再試一次」。",
    },
    // The setup page's button reads "Start Game" in every language; name it as it reads.
    found: "現在是公開的了，按上面的「Start Game」開始吧。",
  },
  // The pt setup page translates its Start button (lib/setup-copy.ts), so the
  // found line names it as it reads there: "Começar o jogo".
  pt: {
    openLabel: "Abrir no Spotify",
    recheckLabel: "Deixei pública — tentar de novo",
    checkingLabel: "Verificando…",
    holdLabel: "Tente de novo em {seconds}s",
    notes: {
      pending: "Vamos verificar de novo automaticamente em uns 30 segundos.",
      auto_checking: "Verificando de novo…",
      still_refused: "O Spotify ainda diz que ela é privada — tente de novo daqui a pouco.",
      auto_still_refused:
        "Verificamos de novo: o Spotify ainda diz que ela é privada. Toque em \"Deixei pública — tentar de novo\" depois de mudar.",
      not_asked: "Dê mais alguns segundos ao Spotify e toque em \"Deixei pública — tentar de novo\".",
    },
    found: "Agora ela está pública — toque em Começar o jogo.",
  },
  // As it reads on the Spanish setup page: "Empezar el juego".
  es: {
    openLabel: "Abrir en Spotify",
    recheckLabel: "Ya la hice pública — intentar de nuevo",
    checkingLabel: "Revisando…",
    holdLabel: "Inténtalo de nuevo en {seconds}s",
    notes: {
      pending: "Vamos a revisar de nuevo automáticamente en unos 30 segundos.",
      auto_checking: "Revisando de nuevo…",
      still_refused: "Spotify todavía dice que es privada: inténtalo de nuevo en un momento.",
      auto_still_refused:
        "Revisamos de nuevo: Spotify todavía dice que es privada. Toca \"Ya la hice pública — intentar de nuevo\" cuando la hayas cambiado.",
      not_asked: "Dale unos segundos más a Spotify y toca \"Ya la hice pública — intentar de nuevo\".",
    },
    found: "Ahora es pública: toca Empezar el juego.",
  },
};

/** The counting-down button's label, with the seconds filled in. */
export function recheckHoldLabel(offer: Pick<RecheckOffer, "holdLabel">, seconds: number): string {
  return offer.holdLabel.replace("{seconds}", String(seconds));
}

/** The line that replaces a private refusal once a check found the playlist. */
export function recheckFoundLine(locale: ErrorLocale): string {
  return RECHECK_COPY[locale].found;
}

export function recheckOffer(
  code: unknown,
  playlistUrl: string | null,
  locale: ErrorLocale
): RecheckOffer | null {
  if (playlistHelpTopic(code) !== "private" || !playlistUrl) return null;
  return { openHref: playlistUrl, ...RECHECK_COPY[locale] };
}

/**
 * The warning under the field when the link typed is one of Spotify's own.
 *
 * It used to read "may not work". The server refuses these every single time
 * — 517 of them in a week — so "may" was a sentence that let a host press
 * Start to find out, and then told them. The refusal's own sentence is reused
 * rather than reworded, so the warning and the error a host gets for ignoring
 * it cannot come to say different things; what is added is the way out.
 */
/**
 * Under the field when the link in it is an artist's page: what will play.
 * A status line, not a warning — nothing is wrong — and green, because the
 * amber slot beside it is the editorial refusal. The host learned "10 songs"
 * only from the round badge before this.
 */
export function artistLinkNotice(locale: ErrorLocale): string {
  if (locale === "zh") return "歌手連結會玩他們最熱門的 10 首歌。";
  if (locale === "pt") return "Um link de artista toca as 10 músicas mais populares dele.";
  if (locale === "es") return "Un enlace de artista pone sus 10 canciones más populares.";
  return "An artist link plays their top 10 songs.";
}

export function editorialWarning(locale: ErrorLocale): { notice: string } & PlaylistHelp {
  return {
    notice: errorMessage("playlist_editorial", locale),
    // Non-null: `playlist_editorial` is in the table above, and the test pins it.
    ...(playlistHelp("playlist_editorial", locale) as PlaylistHelp),
  };
}

/**
 * A failure as the setup page holds it: the sentence, and the code it came
 * from.
 *
 * The page used to keep the sentence alone, which is all a red box needs and
 * is exactly what made the box a dead end — by the time it was on screen,
 * nothing knew *which* refusal it was, so nothing could say what to do about
 * it. The rejection memo keeps the same pair, so a refusal replayed without a
 * request is the same box with the same help under it.
 */
export interface SetupFailure {
  code: AppErrorCode;
  message: string;
}

/** For a validation the page raises itself. */
export function failureFor(
  code: AppErrorCode,
  locale: ErrorLocale,
  params?: Record<string, string | number>
): SetupFailure {
  return { code, message: errorMessage(code, locale, params ? { params } : {}) };
}

/**
 * For anything a `catch` caught. A throw with no code — a dropped connection,
 * a JSON parse failure — takes `fallback` as its code as well as its sentence,
 * and no fallback a caller passes is a permanent refusal, so "we don't know
 * what went wrong" never comes with advice about the link.
 */
export function failureOf(
  err: unknown,
  locale: ErrorLocale,
  fallback: AppErrorCode
): SetupFailure {
  return {
    code: err instanceof AppError ? err.code : fallback,
    message: describeError(err, locale, fallback),
  };
}
