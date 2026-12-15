/**
 * Every error a player can be shown, in every language the site ships.
 *
 * English and Chinese from the start; Brazilian Portuguese since 2026-11-17,
 * when Brazil became the largest market in the traffic wave and a Brazilian
 * first-timer read the site-wide quota notice as a personal limit. `pt`
 * covers this table (so every error, on every page), the setup page's own
 * copy (`lib/setup-copy.ts`) and, since 2026-12-15, every `SiteLocale` table.
 *
 * ## Why the server sends a code and not a sentence
 *
 * One room is read by several devices at once — the host's laptop, a phone
 * that scanned the QR from across the table — and nothing about a request tells
 * the server which language the *reader* wants. So the API answers with a
 * stable `code` and each client renders it in its own language. The English
 * string still travels along in `error` as a fallback for logs and for a client
 * older than the code it was sent, but no UI should print it when a code is
 * present.
 *
 * Two further reasons this cannot be done server-side:
 *   - `lib/playlist-cache.ts` caches 404s for a week. Localising on the server
 *     would freeze whichever language lost the race into that cache entry and
 *     serve it to everyone else.
 *   - `/api/playlist` is also called on behalf of *other* people's phones in
 *     Mixed mode, where the host's Accept-Language is the wrong answer twice
 *     over.
 *
 * ## Adding an error
 *
 * Add the code to `AppErrorCode`, then the entry to `ERROR_MESSAGES` — the
 * `Record` type makes a missing entry a compile error rather than a silent
 * English fallback, the same trick `lib/changelog.ts` uses. Keep the English
 * text in the table too, so the two languages sit side by side and drift is
 * visible in one diff. `tests/error-messages.test.ts` enforces the rest.
 *
 * Placeholders are `{name}` and are filled by `errorMessage`'s `params`. Keep
 * the same set in every language — the test checks that too.
 *
 * This file must stay dependency-free: it is imported by API routes, by client
 * components, and by plain `lib/` modules on both sides of the boundary.
 */

import type { BuzzerErrorCode } from "@/lib/buzzer-protocol";

export const ERROR_LOCALES = ["en", "zh", "pt", "es"] as const;
export type ErrorLocale = (typeof ERROR_LOCALES)[number];

/**
 * The languages a copy table outside the error table ships in — the quiz
 * (`lib/quiz-copy.ts`, `lib/quiz-about.ts`), the footer, the join pages.
 * It was `en`/`zh` until 2026-12-15, with `pt` folded into `en`, so a
 * Brazilian host went from a Portuguese setup page to an English quiz. It is
 * now the same three as `ErrorLocale`, and stays its own name because it is
 * also the closed set behind a stored quiz's `locale` and the
 * `quiz_locale:<l>` key tail: widening it is a decision about both.
 */
export const SITE_LOCALES = ["en", "zh", "pt", "es"] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];

/**
 * The copy language for a reader: one of `SITE_LOCALES`, English for anything
 * else. A guard rather than a cast, so a locale added to `ErrorLocale` alone
 * reads English here instead of indexing a table that has no such half.
 */
export function siteLocale(locale: ErrorLocale | string | undefined | null): SiteLocale {
  return (SITE_LOCALES as readonly string[]).includes(locale ?? "") ? (locale as SiteLocale) : "en";
}

export type AppErrorCode =
  // Generic
  | "unknown"
  | "server_error"
  // Playlist loading
  | "missing_playlist_url"
  | "playlist_url_required"
  | "invalid_playlist_url"
  // A real Spotify link to the wrong thing — named, see its entry
  | "playlist_link_track"
  // Liked Songs, and a profile — the two Spotify pages with a remedy to name
  | "playlist_link_collection"
  | "playlist_link_user"
  // A real Spotify link to anything else — a podcast, the home page
  | "playlist_link_spotify_other"
  // A short link we could not follow *this time* — retryable, see its entry
  | "playlist_shortlink_unavailable"
  | "playlist_not_found"
  // An album link Spotify has no album for — an album cannot be private
  | "album_not_found"
  // An artist link Spotify has no artist for, or lists nothing for in this market
  | "artist_not_found"
  | "artist_name_not_found"
  | "artist_empty"
  | "playlist_editorial"
  | "playlist_empty"
  | "playlist_load_failed"
  | "mixed_playlists_failed"
  // Spotify's shared quota — never phrased as the host's fault, see below
  | "spotify_rate_limited"
  | "spotify_cooldown"
  | "spotify_quota_exhausted"
  | "spotify_daily_budget_spent"
  | "spotify_budget_low"
  | "spotify_busy"
  | "spotify_not_configured"
  | "spotify_auth_failed"
  // Per-IP rate limits
  | "rate_limited"
  | "rate_limited_playlist"
  | "rate_limited_preview"
  | "rate_limited_room_create"
  // Preview lookups
  | "preview_request_invalid"
  // The guess game's "Read a lyric instead" — two facts, see their entries
  | "rate_limited_lyric"
  | "lyric_absent"
  | "lyric_unavailable"
  // Rooms
  | "room_code_invalid"
  | "room_code_taken"
  | "room_code_unavailable"
  | "room_not_found"
  | "room_expired"
  | "room_already_started"
  | "room_name_taken"
  | "room_full"
  | "room_name_required"
  | "room_missing_fields"
  | "room_busy"
  | "room_not_host"
  | "room_no_submissions"
  | "room_invalid_sample_size"
  | "room_needs_a_job"
  | "room_open_failed"
  | "room_submit_failed"
  | "room_host_submit_failed"
  | "room_status_failed"
  | "room_start_failed"
  // Playlist quiz
  | "quiz_not_found"
  | "quiz_name_required"
  | "quiz_name_taken"
  | "quiz_too_few_tracks"
  | "quiz_missing_fields"
  | "quiz_create_invalid"
  | "quiz_invalid_answers"
  | "quiz_code_unavailable"
  | "quiz_create_failed"
  | "quiz_load_failed"
  | "quiz_answer_failed"
  | "quiz_not_host"
  | "quiz_board_failed"
  | "rate_limited_quiz_create"
  // Setup screen validation
  | "players_required"
  | "players_duplicate_name"
  | "mixed_min_contributors"
  | "order_too_few_dated"
  | "order_dates_pending"
  | "order_count_too_small"
  | "daily_unavailable"
  // The browser itself, not the playlist — see the note above their entries
  | "storage_blocked"
  | "client_error"
  // Buzzer
  | "buzzer_not_configured"
  | "buzzer_origin_blocked"
  | "buzzer_rate_limited"
  | "buzzer_open_failed"
  | "buzzer_bad_response"
  | "buzzer_bad_message"
  | "buzzer_not_joined"
  // The page could not open the socket at all — see BUZZER_CLIENT_ERROR_CODES
  | "buzzer_unreachable"
  | "buzzer_no_answer"
  // What the *host's* screen says for a refusal a player's screen says
  // differently — see BUZZER_HOST_ERROR_CODES
  | "buzzer_host_unreachable"
  | "buzzer_host_no_answer"
  | "buzzer_host_room_expired"
  | "buzzer_host_rejected"
  | "buzzer_host_name_taken";

export const ERROR_MESSAGES: Record<AppErrorCode, Record<ErrorLocale, string>> = {
  unknown: {
    en: "Something went wrong. Please try again.",
    zh: "發生了一點問題，請再試一次。",
    pt: "Algo deu errado. Tente de novo.",
    es: "Algo salió mal. Inténtalo de nuevo.",
  },
  server_error: {
    en: "Something went wrong on our end. Please try again.",
    zh: "我們這邊出了點狀況，請再試一次。",
    pt: "Algo deu errado do nosso lado. Tente de novo.",
    es: "Algo salió mal de nuestro lado. Inténtalo de nuevo.",
  },

  missing_playlist_url: {
    en: "No playlist link was sent.",
    zh: "沒有收到歌單連結。",
    pt: "Nenhum link de playlist foi enviado.",
    es: "No se envió ningún enlace de playlist.",
  },
  playlist_url_required: {
    en: "Please enter a Spotify playlist URL.",
    zh: "請貼上 Spotify 歌單連結。",
    pt: "Cole o link de uma playlist do Spotify.",
    es: "Pega el enlace de una playlist de Spotify.",
  },
  invalid_playlist_url: {
    en: "That doesn't look like a Spotify playlist, album or artist link.",
    zh: "這個連結看起來不是 Spotify 歌單、專輯或歌手連結。",
    pt: "Esse link não parece ser de uma playlist, álbum ou artista do Spotify.",
    es: "Eso no parece un enlace de playlist, álbum o artista de Spotify.",
  },
  /*
   * The two links that are perfectly good Spotify links to something that
   * cannot be played. They used to be `invalid_playlist_url` like any other
   * string, and "that doesn't look like a Spotify playlist link" is a strange
   * thing to be told about a link Spotify itself just handed you: 748 of them
   * in the week to 2026-09-29, none of which said what was wrong or what would
   * work.
   *
   * Each says what the link is and what to paste instead, and the instead is
   * always a playlist *of your own*. Not "one of the artist's playlists", not
   * "the playlist that song lives in": the playlists Spotify shows beside an
   * artist or a song are its own — "This Is …", the editorial mixes — and
   * those are `playlist_editorial`, refused every time. Sending someone from
   * one refusal to the next is worse than the first refusal.
   *
   * There were three. The album sentence was written to promise nothing,
   * because whether albums were worth supporting was what
   * `playlist_invalid:album` in lib/loop-stats.ts was there to find out; it
   * read ~245 a week, and since 2026-10-25 an album link loads. Its refusal
   * now is `album_not_found`, below, for an album Spotify does not have. The
   * artist sentence went the same way on 2026-11-10 (~33 a day): an artist
   * page loads as the artist's top ten in the host's market, and what is
   * left is `artist_not_found` and `artist_empty`, below.
   */
  playlist_link_track: {
    en: "That's a link to a single song, and GuessSong needs a whole playlist. Open a public playlist you made — or add this song to one — and paste that playlist's link instead.",
    zh: "這是單一首歌的連結，GuessSong 需要一整個歌單。請打開你自己建立的公開歌單（或把這首歌加進去），再貼上歌單的連結。",
    pt: "Esse é o link de uma música só, e o GuessSong precisa de uma playlist inteira. Abra uma playlist pública que você criou — ou coloque essa música em uma — e cole o link dessa playlist.",
    es: "Ese es el enlace de una sola canción, y GuessSong necesita una playlist entera. Abre una playlist pública que hayas creado —o agrega esta canción a una— y pega el enlace de esa playlist.",
  },
  /**
   * A real Spotify link to something that is neither a playlist nor an
   * album — a profile, Liked Songs, a podcast, the home page. About 104 a
   * day were told "that doesn't look like a Spotify playlist or album link"
   * about a link Spotify's own share sheet had just handed them. One
   * sentence for all four buckets (`SPOTIFY_OTHER_KINDS` in
   * lib/spotify-link.ts) until 2026-12-02, and since then for the two with
   * nothing to point at — a podcast and any other Spotify page — so it
   * says what to paste instead and names no referent: "open the playlist
   * itself" would have none. Liked Songs and a profile have their own
   * sentences, below. The playlist it sends people to is one of their own
   * or any public one, never an artist's — see above.
   */
  playlist_link_spotify_other: {
    en: "That's a Spotify link, but not a playlist, album or artist. Open a playlist — one of yours, or any public one — tap Share → Copy link, and paste that.",
    zh: "這是 Spotify 的連結，但不是歌單、專輯或歌手。請打開一個歌單（你自己的或任何公開的），按「分享」→「複製連結」再貼上。",
    pt: "Esse é um link do Spotify, mas não de uma playlist, álbum ou artista. Abra uma playlist — sua ou qualquer uma pública —, toque em Compartilhar → Copiar link e cole aqui.",
    es: "Ese es un enlace de Spotify, pero no de una playlist, álbum o artista. Abre una playlist —tuya o cualquier pública—, toca Compartir → Copiar enlace y pégalo aquí.",
  },
  /**
   * Liked Songs (`spotify_collection`, 67 of the 147 Spotify-other refusals
   * in the week to 2026-12-02). They cannot be lifted — the list is behind
   * the host's Spotify login and this app has none — so the sentence says
   * that, in those terms, and names the one way through: the same songs in
   * a playlist. It must not promise that making anything "public" helps;
   * Liked Songs have no such setting.
   */
  playlist_link_collection: {
    en: "That's your Liked Songs, which only open with your Spotify login — GuessSong has no login, so it can't read them. Add the songs you want to a playlist of your own and paste that playlist's link instead.",
    zh: "這是你的「已按讚的歌曲」，要登入你的 Spotify 才打得開；GuessSong 不需要登入，所以讀不到。請把想玩的歌加進你自己的歌單，再貼上那個歌單的連結。",
    pt: "Essas são as suas Músicas Curtidas, que só abrem com o seu login do Spotify — o GuessSong não tem login, então não consegue ler. Coloque as músicas que quiser em uma playlist sua e cole o link dessa playlist.",
    es: "Esas son tus Canciones que te gustan, que solo se abren con tu sesión de Spotify. GuessSong no tiene inicio de sesión, así que no puede leerlas. Agrega las canciones que quieras a una playlist tuya y pega el enlace de esa playlist.",
  },
  /**
   * A profile (`spotify_user`, 31 in the same week). The remedy is on the
   * page the host is already looking at, so the sentence points there —
   * at one of *their* playlists, never "the playlists on that profile":
   * `user/spotify` is a profile too, and everything on it is editorial.
   */
  playlist_link_user: {
    en: "That's a Spotify profile, not a playlist. Open one of your public playlists, tap Share → Copy link, and paste that.",
    zh: "這是 Spotify 的個人檔案，不是歌單。請打開你的一個公開歌單，按「分享」→「複製連結」再貼上。",
    pt: "Esse é um perfil do Spotify, não uma playlist. Abra uma das suas playlists públicas, toque em Compartilhar → Copiar link e cole aqui.",
    es: "Ese es un perfil de Spotify, no una playlist. Abre una de tus playlists públicas, toca Compartir → Copiar enlace y pégalo aquí.",
  },
  /**
   * A short link is followed on the server, and this is the following
   * failing — a timeout, a dropped connection, an answer that was not an
   * answer. It is a fact about the moment, not about the link, which is
   * `absent` against `unavailable` from lib/preview-cache.ts one more time:
   * the link may be fine, so the sentence must not say it is wrong, and the
   * code must never join `isDeterministicPlaylistFailure` — that would leave a
   * host whose link was always good behind a Start button that has stopped
   * asking.
   *
   * It offers the full link because that is the one thing the host can do
   * that does not depend on us getting through next time.
   */
  playlist_shortlink_unavailable: {
    en: "We couldn't open that short link just now. Try again in a moment, or paste the playlist's full link instead — in Spotify, Share, then Copy link.",
    zh: "這個短網址現在打不開。請稍後再試一次，或改貼歌單的完整連結：在 Spotify 裡按「分享」，再按「複製連結」。",
    pt: "Não conseguimos abrir esse link curto agora. Tente de novo daqui a pouco, ou cole o link completo da playlist — no Spotify, toque em Compartilhar e depois em Copiar link.",
    es: "No pudimos abrir ese enlace corto ahora. Inténtalo de nuevo en un momento, o pega el enlace completo de la playlist: en Spotify, toca Compartir y luego Copiar enlace.",
  },
  playlist_not_found: {
    en: "We couldn't open that playlist. Check that it's public, and that it's one you created yourself rather than a Spotify editorial playlist.",
    zh: "找不到這個歌單。請確認：1) 歌單是公開的 2) 歌單是你自己建立的，不是 Spotify 官方編輯歌單。",
    pt: "Não conseguimos abrir essa playlist. Confira se ela é pública e se foi você quem a criou, e não uma playlist editorial do Spotify.",
    es: "No pudimos abrir esa playlist. Revisa que sea pública y que la hayas creado tú, y no una playlist editorial de Spotify.",
  },
  /**
   * An album's 404, kept apart from a playlist's because the remedy differs:
   * an album has no "make it public", so the private sentence would send the
   * host to a setting that does not exist. Deterministic and given the
   * wrong-link help — the link is the only thing that can change.
   */
  album_not_found: {
    en: "Spotify has no album at that link. Check the link, or paste a playlist instead.",
    zh: "Spotify 上找不到這張專輯。請檢查連結，或改貼一個歌單。",
    pt: "O Spotify não tem nenhum álbum nesse link. Confira o link ou cole uma playlist.",
    es: "Spotify no tiene ningún álbum en ese enlace. Revisa el enlace o pega una playlist.",
  },
  /**
   * An artist page, since 2026-11-10, plays as the artist's ten most popular
   * songs in the host's market (`getArtistTopTracks`). Two refusals of its
   * own: Spotify has no artist at the id, and Spotify lists nothing for the
   * artist where the host is — the second carries `params.market` so the
   * device can say which market was resolved, and is counted as
   * `playlist_empty` beside `playlist_artist:empty`. Neither sends anyone
   * to "one of the artist's playlists": those are Spotify's own.
   */
  artist_not_found: {
    en: "Spotify has no artist at that link. Check the link, or paste a playlist instead.",
    zh: "Spotify 上找不到這位歌手。請檢查連結，或改貼一個歌單。",
    pt: "O Spotify não tem nenhum artista nesse link. Confira o link ou cole uma playlist.",
    es: "Spotify no tiene ningún artista en ese enlace. Revisa el enlace o pega una playlist.",
  },
  /*
   * Text with no link in it, looked up as an artist's name and not found
   * exactly (lib/artist-name.ts). Deterministic for that spelling: editing
   * the text is a new key, which is all the setup page's memo needs.
   */
  artist_name_not_found: {
    en: "We couldn't find an artist with exactly that name on Spotify. Check the spelling, or paste a playlist, album or artist link.",
    zh: "Spotify 上找不到名字完全相同的歌手。請檢查拼字，或改貼歌單、專輯或歌手連結。",
    pt: "Não encontramos no Spotify um artista com exatamente esse nome. Confira a grafia ou cole o link de uma playlist, álbum ou artista.",
    es: "No encontramos en Spotify un artista con exactamente ese nombre. Revisa cómo está escrito o pega el enlace de una playlist, álbum o artista.",
  },
  artist_empty: {
    en: "Spotify lists no songs for this artist where you are. Paste a playlist instead.",
    zh: "Spotify 在你所在的地區沒有這位歌手的歌。請改貼一個歌單。",
    pt: "O Spotify não lista nenhuma música desse artista na sua região. Cole uma playlist.",
    es: "Spotify no muestra canciones de este artista en tu región. Pega una playlist.",
  },
  playlist_editorial: {
    en: "Spotify editorial and algorithmic playlists can't be used. Please use a public playlist you created.",
    zh: "Spotify 官方編輯和演算法歌單沒辦法用，請改用你自己建立的公開歌單。",
    pt: "Playlists editoriais e algorítmicas do Spotify não funcionam aqui. Use uma playlist pública criada por você.",
    es: "Las playlists editoriales y algorítmicas de Spotify no funcionan aquí. Usa una playlist pública creada por ti.",
  },
  playlist_empty: {
    en: "This playlist has no tracks.",
    zh: "這個歌單裡沒有歌曲。",
    pt: "Essa playlist não tem nenhuma música.",
    es: "Esta playlist no tiene canciones.",
  },
  playlist_load_failed: {
    en: "Couldn't load that playlist.",
    zh: "讀不到這個歌單。",
    pt: "Não conseguimos carregar essa playlist.",
    es: "No pudimos cargar esa playlist.",
  },
  mixed_playlists_failed: {
    en: "Couldn't load a playlist for: {names}. Remove or fix them and try again.",
    zh: "這些人的歌單讀不到：{names}。請移除或修正後再試一次。",
    pt: "Não conseguimos carregar a playlist de: {names}. Remova ou corrija e tente de novo.",
    es: "No pudimos cargar la playlist de: {names}. Quítalas o corrígelas e inténtalo de nuevo.",
  },

  /**
   * The quota is the app's, not this host's — see lib/spotify.ts. Every string
   * here has to end on "your playlist URL is fine", in both languages: the
   * message this replaced said "make sure the playlist is public", which reads
   * as "your URL is wrong", so hosts edited it and submitted again, spending
   * more of a quota that was already gone.
   */
  spotify_rate_limited: {
    en: "Spotify is rate limiting us right now (too many playlist loads across the whole site). Please wait a minute and try again — your playlist URL is fine.",
    zh: "Spotify 目前正在限制我們的請求（全站同時載入的歌單太多了）。請等一分鐘再試一次 — 你的歌單連結沒有問題。",
    pt: "O Spotify está limitando nossos pedidos agora (muitas playlists carregando ao mesmo tempo no site inteiro). Espere um minuto e tente de novo — o link da sua playlist está certo.",
    es: "Spotify está limitando nuestras solicitudes ahora (demasiadas playlists cargándose a la vez en todo el sitio). Espera un minuto e inténtalo de nuevo: el enlace de tu playlist está bien.",
  },
  spotify_cooldown: {
    en: "Spotify is rate limiting us right now. Try again in about {seconds}s — your playlist URL is fine.",
    zh: "Spotify 目前正在限制我們的請求。大約 {seconds} 秒後再試一次 — 你的歌單連結沒有問題。",
    pt: "O Spotify está limitando nossos pedidos agora. Tente de novo em uns {seconds}s — o link da sua playlist está certo.",
    es: "Spotify está limitando nuestras solicitudes ahora. Inténtalo de nuevo en unos {seconds}s: el enlace de tu playlist está bien.",
  },
  /**
   * Deliberately carries no `{seconds}`. This is the code for a wait measured
   * in hours — Spotify's daily app quota, not a burst — and a countdown that
   * long is a promise the app cannot keep: the host waits it out, presses
   * Start, and lands on the same refusal. Says what is true and what still
   * works instead, and like every code in this block it ends by clearing the
   * host's URL, because the failure has nothing to do with it.
   *
   * It also has to say who is refusing and why nothing can be done about it
   * today. A host reading "the site is off" with no reason assumes neglect, or
   * that money would fix it. Neither is true: the app is free, and Spotify's
   * quota is not something a project this size can buy its way out of, so
   * "sorry, and here is why" is the whole of what is on offer. The open-source
   * line is the one real remedy — somebody who needs their own quota can have
   * one — and it is stated as an option rather than an instruction, because
   * most hosts want to play tonight, not deploy something.
   */
  spotify_quota_exhausted: {
    en: "Sorry — this isn't about you or your link: Spotify has cut the whole site off for today. GuessSong is free, and every game here shares one Spotify quota; Spotify's policy gives a project like this no way to buy a bigger one, so there is nothing we can top up. Playlists that have already been loaded still work, and new ones come back once Spotify resets. GuessSong is also open source, so anyone who would rather not wait can run their own copy on their own quota. Your playlist URL is fine.",
    zh: "抱歉 — 這不是你或你的連結的問題：Spotify 今天已經把整個網站擋下來了。GuessSong 是免費服務，這裡所有的遊戲共用同一份 Spotify 配額；而 Spotify 的政策不讓這樣的專案加購更多，所以我們沒有東西可以加。已經載入過的歌單還是可以玩，新的歌單要等 Spotify 重置後才會恢復。GuessSong 也是開源的，不想等的人可以用自己的配額架一站自己跑。你的歌單連結沒有問題。",
    pt: "Desculpe — não é culpa sua nem do seu link: o Spotify bloqueou o site inteiro por hoje, para todo mundo. O GuessSong é gratuito, e todos os jogos aqui dividem uma única cota do Spotify; a política do Spotify não deixa um projeto como este comprar uma cota maior, então não há nada que a gente possa recarregar. Playlists que já foram carregadas continuam funcionando, e as novas voltam quando o Spotify renovar a cota. O GuessSong também é open source (código aberto), então quem não quiser esperar pode rodar a própria cópia com a própria cota. O link da sua playlist está certo.",
    es: "Lo sentimos: no es por ti ni por tu enlace. Spotify bloqueó el sitio entero por hoy, para todo el mundo. GuessSong es gratis, y todos los juegos aquí comparten una sola cuota de Spotify; la política de Spotify no le permite a un proyecto como este comprar una cuota mayor, así que no hay nada que podamos recargar. Las playlists que ya se cargaron siguen funcionando, y las nuevas vuelven cuando Spotify renueve la cuota. GuessSong también es open source (código abierto), así que quien no quiera esperar puede correr su propia copia con su propia cuota. El enlace de tu playlist está bien.",
  },
  /**
   * The self-imposed twin of `spotify_quota_exhausted`, and the distinction is
   * worth a separate code because the two are not the same event: that one is
   * Spotify refusing us, this one is us refusing ourselves *before* Spotify
   * does. Saying "Spotify has cut the whole site off" when it has not would be
   * the same class of untruth as telling a throttled host their playlist is
   * private — technically it produces the same screen, and it teaches the
   * reader something false about who decided.
   *
   * Carries no `{seconds}` for the reason above it: the wait is until enough
   * of the rolling window ages out, which is not a countdown worth watching.
   *
   * Carries the same free / cannot-expand / self-host account as its twin, and
   * for the same reason. The difference in the first sentence is the only part
   * that should differ: this one owns the decision instead of handing it to
   * Spotify.
   */
  spotify_daily_budget_spent: {
    en: "Sorry — this isn't about you or your link: the whole site has used up today's Spotify allowance. GuessSong is free and every game here shares one Spotify quota, and Spotify's policy gives a project like this no way to buy a bigger one, so the site rations what it has: one busy afternoon must not leave the evening with nothing. Playlists that have already been loaded still work, and some allowance frees up every hour. GuessSong is also open source, so anyone who would rather not wait can run their own copy on their own quota. Your playlist URL is fine.",
    zh: "抱歉 — 這不是你或你的連結的問題：是整個網站今天的 Spotify 額度用完了。GuessSong 是免費服務，所有的遊戲共用同一份 Spotify 配額，而 Spotify 的政策不讓這樣的專案加購更多，所以網站只能把手上的額度配給著用：不能讓一個下午就把整晚的份用光。已經載入過的歌單還是可以玩，每小時也會釋出一些額度。GuessSong 也是開源的，不想等的人可以用自己的配額架一站自己跑。你的歌單連結沒有問題。",
    pt: "Desculpe — não é culpa sua nem do seu link: o site inteiro, somando todo mundo, já usou a cota de hoje do Spotify. O GuessSong é gratuito e todos os jogos aqui dividem uma única cota do Spotify, e a política do Spotify não deixa um projeto como este comprar uma cota maior, então o site raciona o que tem: uma tarde movimentada não pode deixar a noite sem nada. Playlists que já foram carregadas continuam funcionando, e um pouco da cota é liberado a cada hora. O GuessSong também é open source (código aberto), então quem não quiser esperar pode rodar a própria cópia com a própria cota. O link da sua playlist está certo.",
    es: "Lo sentimos: no es por ti ni por tu enlace. El sitio entero, sumando a todo el mundo, ya usó la cuota de hoy de Spotify. GuessSong es gratis y todos los juegos aquí comparten una sola cuota de Spotify, y la política de Spotify no le permite a un proyecto como este comprar una cuota mayor, así que el sitio raciona lo que tiene: una tarde movida no puede dejar la noche sin nada. Las playlists que ya se cargaron siguen funcionando, y cada hora se libera un poco de cuota. GuessSong también es open source (código abierto), así que quien no quiera esperar puede correr su propia copia con su propia cuota. El enlace de tu playlist está bien.",
  },
  /*
   * The only code in this table that is not a refusal.
   *
   * Everything else here answers "why did that fail". This one fires while the
   * site still works, at BUDGET_WARN_RATIO of the day's allowance, so a host
   * about to run a party learns tonight is at risk at the moment they can still
   * do something about it — load the playlist now while there is allowance, or
   * pick one that has already been played. Told only at the refusal, that
   * choice has already been taken away from them.
   *
   * It has to state that nothing is wrong yet, or it reads as the refusal and
   * hosts leave a working site. And it carries no `{seconds}`: what is being
   * described is a level, not a wait — there is nothing to count down to.
   */
  spotify_budget_low: {
    en: "Heads up: the site is close to today's Spotify allowance. Everything still works right now, and playlists that have already been played are unaffected. If you're hosting tonight, it's worth loading your playlist soon — new ones may stop loading later this evening until some allowance frees up. GuessSong is free and open source, so you can also run your own copy on your own quota.",
    zh: "提醒一下：網站快要用完今天的 Spotify 額度了。現在一切都還正常，已經玩過的歌單也不受影響。如果你今晚要辦活動，建議早一點把歌單載入 — 晚一點新歌單可能會載入不了，要等額度釋出。GuessSong 是免費且開源的，你也可以用自己的配額架一站自己跑。",
    pt: "Aviso: o site inteiro — todo mundo junto, não só você — está perto de usar a cota de hoje do Spotify. Por enquanto tudo continua funcionando, e playlists que já foram jogadas não são afetadas. Se você vai fazer uma festa hoje à noite, vale carregar sua playlist logo — mais tarde, playlists novas podem parar de carregar até que parte da cota seja liberada. O GuessSong é gratuito e open source, então você também pode rodar a sua própria cópia com a sua própria cota.",
    es: "Aviso: el sitio entero —todo el mundo junto, no solo tú— está cerca de agotar la cuota de hoy de Spotify. Por ahora todo sigue funcionando, y las playlists que ya se jugaron no se ven afectadas. Si vas a hacer una fiesta esta noche, conviene cargar tu playlist pronto: más tarde, las playlists nuevas podrían dejar de cargar hasta que se libere parte de la cuota. GuessSong es gratis y open source, así que también puedes correr tu propia copia con tu propia cuota.",
  },
  spotify_busy: {
    en: "Too many new playlists are being loaded across the site right now. Please try again in a minute — your playlist URL is fine.",
    zh: "現在全站同時在載入太多新歌單。請一分鐘後再試一次 — 你的歌單連結沒有問題。",
    pt: "Tem playlists novas demais carregando no site agora. Tente de novo em um minuto — o link da sua playlist está certo.",
    es: "Hay demasiadas playlists nuevas cargándose en el sitio ahora. Inténtalo de nuevo en un minuto: el enlace de tu playlist está bien.",
  },
  spotify_not_configured: {
    en: "This deployment is missing its Spotify credentials.",
    zh: "這個網站的 Spotify 設定不完整。",
    pt: "Este site está sem as credenciais do Spotify.",
    es: "A este sitio le faltan las credenciales de Spotify.",
  },
  spotify_auth_failed: {
    en: "Couldn't reach Spotify right now. Please try again.",
    zh: "現在連不上 Spotify，請再試一次。",
    pt: "Não conseguimos falar com o Spotify agora. Tente de novo.",
    es: "No pudimos conectar con Spotify ahora. Inténtalo de nuevo.",
  },

  rate_limited: {
    en: "Too many attempts, please slow down.",
    zh: "嘗試次數太多了，請慢一點。",
    pt: "Tentativas demais em pouco tempo. Vá com calma.",
    es: "Demasiados intentos en poco tiempo. Ve más despacio.",
  },
  rate_limited_playlist: {
    en: "Too many playlist loads, please slow down.",
    zh: "載入歌單的次數太多了，請慢一點。",
    pt: "Muitas playlists carregadas em pouco tempo. Vá com calma.",
    es: "Demasiadas playlists cargadas en poco tiempo. Ve más despacio.",
  },
  /**
   * Never rendered today — the game page treats a preview it cannot fetch as a
   * track with no audio, which is also what an unthrottled miss looks like.
   * Carried anyway so the route answers in the same shape as every other one.
   */
  rate_limited_preview: {
    en: "Too many preview lookups, please slow down.",
    zh: "查詢試聽片段的次數太多了，請慢一點。",
    pt: "Muitas buscas de trechos em pouco tempo. Vá com calma.",
    es: "Demasiadas búsquedas de fragmentos en poco tiempo. Ve más despacio.",
  },
  rate_limited_room_create: {
    en: "Too many rooms created, please slow down.",
    zh: "開了太多房間，請慢一點。",
    pt: "Muitas salas criadas em pouco tempo. Vá com calma.",
    es: "Demasiadas salas creadas en poco tiempo. Ve más despacio.",
  },

  /**
   * Like `rate_limited_preview`, never rendered: the game page answers a failed
   * batch by falling back to per-track lookups, which is what it did before
   * batching existed. Carried so the route replies in the same shape as every
   * other one rather than inventing a bare 400.
   */
  preview_request_invalid: {
    en: "That preview request wasn't valid.",
    zh: "這個試聽片段的請求格式不正確。",
    pt: "Esse pedido de trecho não é válido.",
    es: "Esa solicitud de fragmento no es válida.",
  },

  /**
   * Like `rate_limited_preview`, never rendered: the game page reads a
   * refused lyric request as `lyric_unavailable`. Carried so the route
   * answers in the same shape as every other one.
   */
  rate_limited_lyric: {
    en: "Too many lyric lookups, please slow down.",
    zh: "查詢歌詞的次數太多了，請慢一點。",
    pt: "Muitas buscas de letras em pouco tempo. Vá com calma.",
    es: "Demasiadas búsquedas de letras en poco tiempo. Ve más despacio.",
  },
  /**
   * The two answers the game page shows under "Read a lyric instead" when it
   * has no line — two sentences because they are two facts, the clip's rule:
   * the song has no line we can quote, or we could not ask this time.
   */
  lyric_absent: {
    en: "No lyric line for this one — reveal it or skip.",
    zh: "這首找不到可以念的歌詞，直接揭曉或跳過吧。",
    pt: "Não há um verso para esta — revele ou pule.",
    es: "No hay un verso para esta: revélala o sáltala.",
  },
  lyric_unavailable: {
    en: "Couldn't fetch a lyric right now — reveal it or skip.",
    zh: "現在拿不到歌詞，直接揭曉或跳過吧。",
    pt: "Não conseguimos buscar um verso agora — revele ou pule.",
    es: "No pudimos buscar un verso ahora: revélala o sáltala.",
  },

  room_code_invalid: {
    en: "That room code isn't valid.",
    zh: "房間代碼不正確。",
    pt: "Esse código de sala não é válido.",
    es: "Ese código de sala no es válido.",
  },
  room_code_taken: {
    en: "That room code is already in use.",
    zh: "這個房間代碼已經有人在用了。",
    pt: "Esse código de sala já está em uso.",
    es: "Ese código de sala ya está en uso.",
  },
  room_code_unavailable: {
    en: "Couldn't get a free room code, please try again.",
    zh: "找不到可用的房間代碼，請再試一次。",
    pt: "Não conseguimos um código de sala livre. Tente de novo.",
    es: "No conseguimos un código de sala libre. Inténtalo de nuevo.",
  },
  room_not_found: {
    en: "This room doesn't exist any more. Check the code, or ask the host for a new one.",
    zh: "找不到這個房間，它可能已經過期了。請確認代碼，或請主持人重開一個。",
    pt: "Essa sala não existe mais. Confira o código ou peça um novo ao anfitrião.",
    es: "Esta sala ya no existe. Revisa el código o pídele uno nuevo al anfitrión.",
  },
  /**
   * Covers two arrivals at the same dead end: the Worker saying the room is
   * gone, and lib/use-buzzer-socket.ts giving up after repeated refused
   * upgrades — which is also what a mistyped code looks like from the phone.
   * Both readings have to be in the sentence.
   */
  room_expired: {
    en: "This room has ended, or the code is wrong. Ask the host for a new one.",
    zh: "這個房間已經結束了，或是代碼不對。請跟主持人拿新的代碼。",
    pt: "Essa sala já acabou, ou o código está errado. Peça um novo ao anfitrião.",
    es: "Esta sala ya terminó, o el código está mal. Pídele uno nuevo al anfitrión.",
  },
  room_already_started: {
    en: "The host has already started the game.",
    zh: "主持人已經開始遊戲了。",
    pt: "O anfitrião já começou o jogo.",
    es: "El anfitrión ya empezó el juego.",
  },
  room_name_taken: {
    en: "That name is already taken in this room.",
    zh: "這個房間裡已經有人用這個名字了。",
    pt: "Esse nome já está sendo usado nesta sala.",
    es: "Ese nombre ya está en uso en esta sala.",
  },
  room_full: {
    en: "This room is full.",
    zh: "這個房間已經滿了。",
    pt: "Esta sala está cheia.",
    es: "Esta sala está llena.",
  },
  room_name_required: {
    en: "Please enter your name.",
    zh: "請輸入你的名字。",
    pt: "Digite seu nome.",
    es: "Escribe tu nombre.",
  },
  room_missing_fields: {
    en: "Please enter your name and a playlist link.",
    zh: "請填寫名字和歌單連結。",
    pt: "Digite seu nome e o link de uma playlist.",
    es: "Escribe tu nombre y el enlace de una playlist.",
  },
  room_busy: {
    en: "The room is busy right now, please try again.",
    zh: "房間現在有點忙，請再試一次。",
    pt: "A sala está ocupada agora. Tente de novo.",
    es: "La sala está ocupada ahora. Inténtalo de nuevo.",
  },
  room_not_host: {
    en: "Only the room's host can start the game.",
    zh: "只有房間的主持人可以開始遊戲。",
    pt: "Só o anfitrião da sala pode começar o jogo.",
    es: "Solo el anfitrión de la sala puede empezar el juego.",
  },
  room_no_submissions: {
    en: "Nobody has submitted a playlist yet.",
    zh: "還沒有人交出歌單。",
    pt: "Ninguém enviou uma playlist ainda.",
    es: "Nadie ha enviado una playlist todavía.",
  },
  room_invalid_sample_size: {
    en: "That number of songs per player isn't valid.",
    zh: "每個人要出的歌曲數量不正確。",
    pt: "Esse número de músicas por jogador não é válido.",
    es: "Ese número de canciones por jugador no es válido.",
  },
  room_needs_a_job: {
    en: "A room needs at least one job to do.",
    zh: "房間至少要有一項用途。",
    pt: "Uma sala precisa ter pelo menos uma função.",
    es: "Una sala necesita tener al menos una función.",
  },
  room_open_failed: {
    en: "Couldn't open the room.",
    zh: "開不了房間。",
    pt: "Não conseguimos abrir a sala.",
    es: "No pudimos abrir la sala.",
  },
  room_submit_failed: {
    en: "Couldn't submit your playlist.",
    zh: "沒辦法送出你的歌單。",
    pt: "Não conseguimos enviar sua playlist.",
    es: "No pudimos enviar tu playlist.",
  },
  room_host_submit_failed: {
    en: "Couldn't add your playlist.",
    zh: "沒辦法加入你的歌單。",
    pt: "Não conseguimos adicionar sua playlist.",
    es: "No pudimos agregar tu playlist.",
  },
  room_status_failed: {
    en: "Couldn't load the room.",
    zh: "讀不到房間狀態。",
    pt: "Não conseguimos carregar a sala.",
    es: "No pudimos cargar la sala.",
  },
  room_start_failed: {
    en: "Couldn't start the game.",
    zh: "沒辦法開始遊戲。",
    pt: "Não conseguimos começar o jogo.",
    es: "No pudimos empezar el juego.",
  },

  /*
   * The quiz is read by two people who never share a screen: the host who made
   * it and, days later, a friend in a group chat. Both read in their own
   * language, which is the room argument one more time.
   */
  quiz_not_found: {
    en: "This quiz doesn't exist any more — it may have expired. Ask whoever sent it to make a new one.",
    zh: "找不到這個測驗，它可能已經過期了。請出題的人重新做一個。",
    pt: "Esse quiz não existe mais — talvez tenha expirado. Peça para quem mandou criar um novo.",
    es: "Este quiz ya no existe; puede que haya expirado. Pídele a quien te lo envió que cree uno nuevo.",
  },
  quiz_name_required: {
    en: "Please enter your name.",
    zh: "請輸入你的名字。",
    pt: "Digite seu nome.",
    es: "Escribe tu nombre.",
  },
  quiz_name_taken: {
    en: "Someone has already taken this quiz under that name. Pick another.",
    zh: "已經有人用這個名字作答過了，換一個吧。",
    pt: "Alguém já respondeu este quiz com esse nome. Escolha outro.",
    es: "Alguien ya respondió este quiz con ese nombre. Elige otro.",
  },
  /**
   * Carries `{count}` because the number is the whole message: a host who is
   * told "too few tracks" without it cannot tell whether to add one song or
   * forty.
   */
  quiz_too_few_tracks: {
    en: "That playlist is too short for a quiz — it needs at least {count} different songs.",
    zh: "這個歌單太短了，出題至少要 {count} 首不同的歌。",
    pt: "Essa playlist é curta demais para um quiz — ela precisa de pelo menos {count} músicas diferentes.",
    es: "Esa playlist es demasiado corta para un quiz: necesita al menos {count} canciones distintas.",
  },
  quiz_missing_fields: {
    en: "Please enter your name and answer every question.",
    zh: "請填寫名字並回答每一題。",
    pt: "Digite seu nome e responda todas as perguntas.",
    es: "Escribe tu nombre y responde todas las preguntas.",
  },
  quiz_create_invalid: {
    en: "Check the playlist link and the number of questions, then try again.",
    zh: "請確認歌單連結和題數，然後再試一次。",
    pt: "Confira o link da playlist e o número de perguntas, e tente de novo.",
    es: "Revisa el enlace de la playlist y el número de preguntas, e inténtalo de nuevo.",
  },
  quiz_invalid_answers: {
    en: "Those answers don't match this quiz. Reload the page and try again.",
    zh: "這些答案跟題目對不起來，請重新整理頁面再試一次。",
    pt: "Essas respostas não batem com este quiz. Recarregue a página e tente de novo.",
    es: "Esas respuestas no coinciden con este quiz. Recarga la página e inténtalo de nuevo.",
  },
  quiz_code_unavailable: {
    en: "Couldn't get a free quiz link, please try again.",
    zh: "找不到可用的測驗連結，請再試一次。",
    pt: "Não conseguimos um link de quiz livre. Tente de novo.",
    es: "No conseguimos un enlace de quiz libre. Inténtalo de nuevo.",
  },
  quiz_create_failed: {
    en: "Couldn't create the quiz.",
    zh: "沒辦法建立測驗。",
    pt: "Não conseguimos criar o quiz.",
    es: "No pudimos crear el quiz.",
  },
  quiz_load_failed: {
    en: "Couldn't load the quiz.",
    zh: "讀不到這個測驗。",
    pt: "Não conseguimos carregar o quiz.",
    es: "No pudimos cargar el quiz.",
  },
  quiz_answer_failed: {
    en: "Couldn't submit your answers.",
    zh: "沒辦法送出你的答案。",
    pt: "Não conseguimos enviar suas respostas.",
    es: "No pudimos enviar tus respuestas.",
  },
  /**
   * The results page names the answers, so it is for the person who already
   * knows them. The token lives on the device that made the quiz, which is
   * the only place "you" can be established without an account.
   */
  quiz_not_host: {
    en: "Only whoever made this quiz can see its results page — open it on the device you made it with. The quiz link itself still works.",
    zh: "只有出題的人可以看結果頁，請用建立測驗的那台裝置打開。測驗連結本身還是可以用的。",
    pt: "Só quem criou este quiz pode ver a página de resultados — abra no aparelho em que você o criou. O link do quiz continua funcionando.",
    es: "Solo quien creó este quiz puede ver su página de resultados: ábrela en el dispositivo con el que lo creaste. El enlace del quiz sigue funcionando.",
  },
  quiz_board_failed: {
    en: "Couldn't load the results.",
    zh: "讀不到結果。",
    pt: "Não conseguimos carregar os resultados.",
    es: "No pudimos cargar los resultados.",
  },
  rate_limited_quiz_create: {
    en: "Too many quizzes created, please slow down.",
    zh: "建立了太多測驗，請慢一點。",
    pt: "Muitos quizzes criados em pouco tempo. Vá com calma.",
    es: "Demasiados quizzes creados en poco tiempo. Ve más despacio.",
  },

  players_required: {
    en: "Add at least one player.",
    zh: "至少要有一位玩家。",
    pt: "Adicione pelo menos um jogador.",
    es: "Agrega al menos un jugador.",
  },
  // Scores are kept by name, so two rows that spell one name would score as one.
  players_duplicate_name: {
    en: "Two players have the same name. Give one of them a nickname.",
    zh: "有兩位玩家同名，幫其中一位換個暱稱吧。",
    pt: "Dois jogadores têm o mesmo nome. Dê um apelido para um deles.",
    es: "Dos jugadores tienen el mismo nombre. Ponle un apodo a uno de ellos.",
  },
  mixed_min_contributors: {
    en: "Add at least {count} players' playlists to start.",
    zh: "至少要有 {count} 個人的歌單才能開始。",
    pt: "Adicione as playlists de pelo menos {count} jogadores para começar.",
    es: "Agrega las playlists de al menos {count} jugadores para empezar.",
  },
  // "Put them in order" needs cards with different release years. Not a
  // playlist refusal — the same link plays the guess game fine — so it stays
  // out of isDeterministicPlaylistFailure and of lib/playlist-help.ts, and
  // it names the two ways out rather than the link.
  order_too_few_dated: {
    en: "This playlist doesn't have enough songs with different release years to put in order. Pick one that spans a few years, or switch back to Guess the song.",
    zh: "這份歌單裡發行年份不同的歌太少，排不出先後順序。換一份橫跨幾年的歌單，或改回「猜歌」玩法。",
    pt: "Esta playlist não tem músicas suficientes com anos de lançamento diferentes para pôr em ordem. Escolha uma que cubra alguns anos, ou volte para Adivinhe a música.",
    es: "Esta playlist no tiene suficientes canciones con años de lanzamiento distintos para ponerlas en orden. Elige una que abarque varios años, o vuelve a Adivina la canción.",
  },
  // Not the playlist at all: the copy we hold of it was saved before we
  // asked Spotify for release years, and refreshes within a day. Says so,
  // and never tells the host to change the playlist.
  // The playlist could deal rounds; the Number of Songs setting cut it too short.
  order_count_too_small: {
    en: "That number of songs is too few to put in order. Raise Number of Songs in the settings, or pick All.",
    zh: "歌曲數太少，排不出順序。在設定裡把「歌曲數」調高，或選「全部」。",
    pt: "Esse número de músicas é pouco para pôr em ordem. Aumente o Número de músicas nas configurações, ou escolha Todas.",
    es: "Ese número de canciones es muy poco para ponerlas en orden. Sube el Número de canciones en los ajustes, o elige Todas.",
  },
  // The daily challenge's own list (lib/daily.ts) could not deal five songs
  // from five different years today. Ours to fix, never the host's: it names
  // no link and offers the order game they can still play.
  daily_unavailable: {
    en: "Today's challenge couldn't be dealt — that's on us, not you. Pick \"Just me\" above to play the order game in the meantime.",
    zh: "今日挑戰今天發不出牌，是我們這邊的問題，不是你的。可以先在上面選「只有我」（Just me）玩排順序。",
    pt: "Não deu para montar o desafio de hoje — o problema é nosso, não seu. Enquanto isso, escolha \"Só eu\" lá em cima para jogar o Ponha em ordem.",
    es: "No se pudo armar el reto de hoy: el problema es nuestro, no tuyo. Mientras tanto, elige \"Solo yo\" arriba para jugar a Ponlas en orden.",
  },
  order_dates_pending: {
    en: "We don't have release years for this playlist yet — our saved copy is from before this mode existed and refreshes within a day. Play Guess the song for now, or try Put them in order again later.",
    zh: "這份歌單我們還沒有發行年份：我們存的那份是這個玩法推出前存的，一天內會更新。先玩「猜歌」，或晚點再試「排順序」。",
    pt: "Ainda não temos os anos de lançamento desta playlist — nossa cópia salva é de antes deste modo existir e se atualiza em até um dia. Jogue Adivinhe a música por enquanto, ou tente Ponha em ordem de novo mais tarde.",
    es: "Todavía no tenemos los años de lanzamiento de esta playlist: nuestra copia guardada es de antes de que existiera este modo y se actualiza en un día como máximo. Juega Adivina la canción por ahora, o prueba Ponlas en orden más tarde.",
  },

  /*
   * These two say "the browser", and they have to, because the alternative is
   * what this replaced.
   *
   * A host whose browser refuses to store the game used to be told
   * `playlist_load_failed` — "Couldn't load that playlist" — because the write
   * sat inside the same try/catch as the fetch. That is the same mistake as
   * telling a throttled host to check their URL was public: it names the one
   * thing that was fine, so the host swaps playlists, reads the help page and
   * gets nowhere. The reported symptom was exactly that. Neither code may ever
   * mention the playlist.
   */
  storage_blocked: {
    en: "Your browser is blocking this site from saving the game. Turn off private browsing, or allow site data for guessong.app, then try again.",
    zh: "你的瀏覽器不讓這個網站儲存遊戲資料。請關閉無痕模式，或允許 guessong.app 儲存網站資料，然後再試一次。",
    pt: "Seu navegador está impedindo este site de salvar o jogo. Desative a navegação anônima, ou permita dados de site para guessong.app, e tente de novo.",
    es: "Tu navegador no deja que este sitio guarde el juego. Desactiva la navegación privada, o permite los datos del sitio para guessong.app, e inténtalo de nuevo.",
  },
  client_error: {
    en: "The game screen hit an error and stopped. Starting over usually clears it — nothing is lost, the playlist just loads again.",
    zh: "遊戲畫面出錯停住了。重新開始通常就會恢復，不會遺失任何東西，歌單會重新載入一次。",
    pt: "A tela do jogo deu um erro e parou. Começar de novo costuma resolver — nada se perde, a playlist só carrega outra vez.",
    es: "La pantalla del juego tuvo un error y se detuvo. Empezar de nuevo suele arreglarlo: no se pierde nada, la playlist solo se carga otra vez.",
  },

  buzzer_not_configured: {
    en: "Buzzer Mode isn't set up on this deployment.",
    zh: "這個網站沒有啟用搶答器模式。",
    pt: "O Modo Campainha não está configurado neste site.",
    es: "El Modo Timbre no está configurado en este sitio.",
  },
  buzzer_origin_blocked: {
    en: "The buzzer service refused this site.",
    zh: "搶答器服務不接受這個網站。",
    pt: "O serviço da campainha recusou este site.",
    es: "El servicio del timbre rechazó este sitio.",
  },
  buzzer_rate_limited: {
    en: "Too many rooms opened from this network — wait a minute and try again.",
    zh: "這個網路開了太多房間，請等一分鐘再試一次。",
    pt: "Muitas salas abertas a partir desta rede — espere um minuto e tente de novo.",
    es: "Demasiadas salas abiertas desde esta red: espera un minuto e inténtalo de nuevo.",
  },
  buzzer_open_failed: {
    en: "Couldn't open a buzzer room, please try again.",
    zh: "開不了搶答器房間，請再試一次。",
    pt: "Não conseguimos abrir uma sala de campainha. Tente de novo.",
    es: "No pudimos abrir una sala de timbre. Inténtalo de nuevo.",
  },
  buzzer_bad_response: {
    en: "The buzzer service returned something unexpected.",
    zh: "搶答器服務回傳了非預期的內容。",
    pt: "O serviço da campainha respondeu algo inesperado.",
    es: "El servicio del timbre respondió algo inesperado.",
  },
  buzzer_bad_message: {
    en: "The buzzer didn't understand that. Try reloading the page.",
    zh: "搶答器看不懂這個指令，請重新整理頁面。",
    pt: "A campainha não entendeu isso. Tente recarregar a página.",
    es: "El timbre no entendió eso. Prueba a recargar la página.",
  },
  buzzer_not_joined: {
    en: "You're not in this room yet.",
    zh: "你還沒有加入這個房間。",
    pt: "Você ainda não entrou nesta sala.",
    es: "Todavía no entraste a esta sala.",
  },
  buzzer_unreachable: {
    en: "Your phone can't reach the buzzer. Shout your answers — the host still scores by hand.",
    zh: "你的手機連不上搶答器。用喊的吧，主持人一樣會計分。",
    pt: "Seu celular não consegue se conectar à campainha. Gritem as respostas — o anfitrião continua marcando os pontos na mão.",
    es: "Tu celular no puede conectarse al timbre. Griten las respuestas: el anfitrión sigue anotando los puntos a mano.",
  },
  buzzer_no_answer: {
    en: "Couldn't reach the room. Check the code and your connection, then try again.",
    zh: "連不上房間。請確認代碼和網路，然後再試一次。",
    pt: "Não conseguimos falar com a sala. Confira o código e sua conexão, e tente de novo.",
    es: "No pudimos conectar con la sala. Revisa el código y tu conexión, e inténtalo de nuevo.",
  },
  // Host-facing. The player's sentence for an ended room says "ask the host
  // for a new one", which on the host's own screen is nobody; these name the
  // one thing the host can do.
  buzzer_host_unreachable: {
    en: "The buzzer can't be reached from this page — the site's buzzer address needs fixing. The game still plays without Buzzer Mode.",
    zh: "這個頁面連不上搶答器，網站的搶答器位址需要修正。沒有搶答模式，遊戲一樣可以玩。",
    pt: "Esta página não consegue se conectar à campainha — o endereço da campainha do site precisa ser corrigido. O jogo funciona normalmente sem o Modo Campainha.",
    es: "Esta página no puede conectarse al timbre: hay que corregir la dirección del timbre del sitio. El juego funciona igual sin el Modo Timbre.",
  },
  buzzer_host_no_answer: {
    en: "Couldn't reach the room. It keeps trying — check the connection, or tap Reconnect.",
    zh: "連不上房間。會持續嘗試——請確認網路，或按「重新連線」。",
    pt: "Não conseguimos falar com a sala. Continuamos tentando — confira a conexão ou toque em Reconectar.",
    es: "No pudimos conectar con la sala. Seguimos intentando: revisa la conexión o toca Reconectar.",
  },
  buzzer_host_room_expired: {
    en: "This room has ended. End the game and open a new room from setup.",
    zh: "這個房間已經結束。請結束遊戲，回到設定頁重新開一個房間。",
    pt: "Esta sala já acabou. Encerre o jogo e abra uma sala nova na tela de configuração.",
    es: "Esta sala ya terminó. Termina el juego y abre una sala nueva desde la pantalla de inicio.",
  },
  buzzer_host_rejected: {
    en: "The room didn't recognise you as its host. Open a new room from setup.",
    zh: "房間認不出你是主持人。請回到設定頁重新開一個房間。",
    pt: "A sala não reconheceu você como anfitrião. Abra uma sala nova na tela de configuração.",
    es: "La sala no te reconoció como su anfitrión. Abre una sala nueva desde la pantalla de inicio.",
  },
  buzzer_host_name_taken: {
    en: "A player took the host's name while you were reconnecting. Open a new room from setup.",
    zh: "重新連線時有玩家用了主持人的名字。請回到設定頁重新開一個房間。",
    pt: "Um jogador pegou o nome do anfitrião enquanto você reconectava. Abra uma sala nova na tela de configuração.",
    es: "Un jugador tomó el nombre del anfitrión mientras te reconectabas. Abre una sala nueva desde la pantalla de inicio.",
  },
};

/**
 * The Worker's wire codes, mapped onto app codes.
 *
 * Deliberately a mapping rather than a second copy of these strings: a phone
 * that is refused by the Durable Object because the room is full and a phone
 * refused by the mailbox for the same reason are the same sentence to the
 * player, and keeping one entry means they cannot drift into two translations
 * of the same thing. `lib/buzzer-protocol.ts` stays free of any of this — it is
 * shared verbatim with the Worker and must stay dependency-free.
 */
export const BUZZER_ERROR_CODES: Record<BuzzerErrorCode, AppErrorCode> = {
  room_full: "room_full",
  name_taken: "room_name_taken",
  not_host: "room_not_host",
  bad_message: "buzzer_bad_message",
  not_joined: "buzzer_not_joined",
  room_expired: "room_expired",
};

/**
 * Failures the page has before the Worker is ever reached, and so no wire
 * code describes: the Worker URL is unset, or the browser refused to open a
 * socket to it (a `ws://` from an https page, an unparseable value). They
 * used to ride on `bad_message`, whose sentence tells everyone to reload a
 * failure that reloading cannot fix. Kept apart from `BuzzerErrorCode` so
 * lib/buzzer-protocol.ts stays the Worker's own vocabulary and nothing else.
 */
export type BuzzerClientErrorCode = "not_configured" | "unreachable" | "no_answer";

/** The player's reading of the page's own failures. */
export const BUZZER_CLIENT_ERROR_CODES: Record<BuzzerClientErrorCode, AppErrorCode> = {
  not_configured: "buzzer_not_configured",
  unreachable: "buzzer_unreachable",
  no_answer: "buzzer_no_answer",
};

/**
 * The same refusal read from the host's chair. A room that has ended tells a
 * player to ask the host for a new code; the host's own panel saying that is
 * nobody telling anyone anything. Only the codes whose player sentence is
 * wrong for the host are listed — the rest fall through to the player's.
 */
export const BUZZER_HOST_ERROR_CODES: Partial<Record<BuzzerErrorCode | BuzzerClientErrorCode, AppErrorCode>> = {
  room_expired: "buzzer_host_room_expired",
  not_host: "buzzer_host_rejected",
  name_taken: "buzzer_host_name_taken",
  // The player is told to shout; the host is told what to fix.
  unreachable: "buzzer_host_unreachable",
  // The player is told to check the code; the host has no code to check.
  no_answer: "buzzer_host_no_answer",
};

export type BuzzerErrorAudience = "player" | "host";

/** The app code a buzzer refusal renders as, for the screen that is showing it. */
export function buzzerErrorCode(
  code: BuzzerErrorCode | BuzzerClientErrorCode,
  audience: BuzzerErrorAudience
): AppErrorCode {
  const host = audience === "host" ? BUZZER_HOST_ERROR_CODES[code] : undefined;
  if (host) return host;
  if (code in BUZZER_CLIENT_ERROR_CODES) {
    return BUZZER_CLIENT_ERROR_CODES[code as BuzzerClientErrorCode];
  }
  return BUZZER_ERROR_CODES[code as BuzzerErrorCode];
}

/**
 * The one render path for a socket error, on both the phone and the host's
 * panel. `message` is the Worker's English and is only ever a fallback for a
 * code this page is too old to know.
 */
export function buzzerErrorMessage(
  error: { code: BuzzerErrorCode | BuzzerClientErrorCode; message: string },
  locale: ErrorLocale,
  audience: BuzzerErrorAudience
): string {
  return errorMessage(buzzerErrorCode(error.code, audience), locale, { fallback: error.message });
}

export function isAppErrorCode(value: unknown): value is AppErrorCode {
  return typeof value === "string" && value in ERROR_MESSAGES;
}

/**
 * Which language to render errors in.
 *
 * Read from the device rather than from the page: `/zh` is a landing page with
 * no error surfaces, and every screen that *can* fail (setup, `/j/`, `/buzz/`)
 * is reached by a phone whose owner never chose a language on this site. A
 * Taiwanese guest scanning an English host's QR should still be able to read
 * why their playlist was refused.
 *
 * Takes the tag as an argument so it is testable and so callers can override
 * it; falls back to English anywhere `navigator` doesn't exist, which includes
 * every server render.
 */
export function detectErrorLocale(language?: string): ErrorLocale {
  const tag =
    language ?? (typeof navigator === "undefined" ? "" : navigator.language ?? "");
  const lower = tag.toLowerCase();
  if (lower.startsWith("zh")) return "zh";
  // Any Portuguese: pt-BR is the market this was added for, and a pt-PT
  // reader is far better served by Brazilian Portuguese than by English.
  if (lower === "pt" || lower.startsWith("pt-")) return "pt";
  // Any Spanish (2026-12-15): the copy is neutral Latin American.
  if (lower === "es" || lower.startsWith("es-")) return "es";
  return "en";
}

export interface ErrorMessageOptions {
  /** Fills `{name}` placeholders. Numbers are stringified as-is. */
  params?: Record<string, string | number>;
  /**
   * Shown when the code is unknown to this build — i.e. a server that is newer
   * than the page. The server's English `error` string goes here, so a client
   * that has not been redeployed yet degrades to English rather than to
   * "something went wrong".
   */
  fallback?: string;
}

export function errorMessage(
  code: unknown,
  locale: ErrorLocale,
  options: ErrorMessageOptions = {}
): string {
  if (!isAppErrorCode(code)) {
    return options.fallback?.trim() || ERROR_MESSAGES.unknown[locale];
  }
  const template = ERROR_MESSAGES[code][locale];
  if (!options.params) return template;
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => {
    const value = options.params?.[key];
    return value === undefined ? whole : String(value);
  });
}

/**
 * Codes that describe the *link*, not the moment.
 *
 * Resubmitting a byte-identical URL after one of these cannot produce a
 * different answer: `lib/playlist-cache.ts` caches the 404 for
 * NOT_FOUND_TTL_SECONDS (10 minutes), so for that whole window the server is
 * replaying a decision it has already made, and the ones that never reach
 * Spotify at all are pure string checks on the URL.
 *
 * This exists because of what the production logs actually show. A host who
 * pastes a private playlist gets a 404 back in ~100ms — fast enough that the
 * Start button re-enables between mashes — and the observed result is bursts of
 * fourteen identical `POST /api/playlist` calls 150-300ms apart. Every one is a
 * billed function invocation spent re-reading the same cached refusal, and they
 * were 78% of all billed invocations in a two-minute sample.
 *
 * ## What must never be listed here
 *
 * Only failures that are a fact about the URL. Every throttling code is
 * excluded, and must stay excluded: `spotify_rate_limited`, `spotify_cooldown`,
 * `spotify_quota_exhausted`, `spotify_daily_budget_spent` and `spotify_busy`
 * are facts about a shared quota
 * that clears on its own, so
 * suppressing the retry would strand a host whose playlist was always fine —
 * the same class of mistake as the message that used to tell throttled hosts to
 * check their URL was public. `playlist_load_failed`, `unknown` and
 * `server_error` are excluded for the opposite reason: we do not know what went
 * wrong, and "we don't know" must never harden into "don't bother asking".
 *
 * `playlist_shortlink_unavailable` is excluded for both reasons at once. The
 * short link was not followed — we timed out, or the connection dropped — so
 * nothing has been learned about it, and the next attempt may simply work.
 * The two `playlist_link_*` codes beside it in the set are the other
 * outcome of the same request: the link *was* followed, and led to a track.
 *
 * `tests/error-messages.test.ts` pins both halves of that.
 */
const DETERMINISTIC_PLAYLIST_CODES = new Set<AppErrorCode>([
  "missing_playlist_url",
  "playlist_url_required",
  "invalid_playlist_url",
  // What the link *is*, read off the string or off where a short link leads.
  // A track does not become a playlist on the second press.
  "playlist_link_track",
  // A profile stays a profile, Liked Songs stay behind a login.
  "playlist_link_collection",
  "playlist_link_user",
  "playlist_link_spotify_other",
  "playlist_not_found",
  // An album Spotify has not got: nothing the host does to the link changes it.
  "album_not_found",
  // An artist Spotify has not got, or lists nothing for in this market.
  "artist_not_found",
  "artist_empty",
  // That exact spelling has no artist; a day's cache answers it the same.
  "artist_name_not_found",
  "playlist_editorial",
  "playlist_empty",
]);

/**
 * Whether resubmitting the same playlist URL is guaranteed to fail the same
 * way. Callers use it to re-show the error they already have instead of
 * spending a request to be told it again — see the set above.
 */
export function isDeterministicPlaylistFailure(code: unknown): boolean {
  return isAppErrorCode(code) && DETERMINISTIC_PLAYLIST_CODES.has(code);
}

/**
 * An error that already knows which message it is. Thrown by the client-side
 * helpers (`lib/room-client.ts`, `lib/buzzer-client.ts`) and by every `fetch`
 * wrapper, so a `catch` block can localise without re-deriving what went wrong
 * from an English sentence.
 *
 * `message` stays English on purpose: it is what lands in logs and in
 * `console.error`, and it is never what the UI prints — `describeError` is.
 */
export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    readonly params?: Record<string, string | number>,
    /** Server-supplied English text, when it sent something we can't map. */
    readonly fallbackMessage?: string
  ) {
    super(fallbackMessage ?? errorMessage(code, "en", { params }));
    this.name = "AppError";
  }
}

/** The shape every API route's error response has. */
export interface ApiErrorBody {
  /** English, for logs and for clients older than `code`. Never rendered when `code` maps. */
  error: string;
  code: AppErrorCode;
  /** Seconds to wait, on the throttling codes that carry one. */
  retryAfter?: number;
  /**
   * The values a code's placeholders were filled with, so the client can fill
   * them again in its own language. `quiz_too_few_tracks` was the first
   * server-originated code with a placeholder other than `{seconds}`, and
   * without this the phone rendered the literal `{count}`: the server had
   * filled its English `error`, the client re-rendered the template from the
   * code alone. Numbers and strings only — nothing here is user input.
   */
  params?: Record<string, string | number>;
  /**
   * On a recheck's `playlist_not_found` only: the 404 was our cached one,
   * handed back without asking Spotify (lib/playlist-cache.ts
   * `isReplayedRecheck`). The page must not tell the host Spotify still says
   * private when Spotify was not asked.
   */
  replayed?: true;
}

/**
 * Turn a failed `fetch` response body into an `AppError`.
 *
 * `fallback` is the code to use when the body has none — an HTML error page
 * from a proxy, a route that hasn't been migrated, a network-level failure the
 * caller already caught. It should be the "this call failed" code for the
 * calling screen, not `unknown`, so the player still gets a sentence about the
 * thing they were doing.
 */
export function apiError(body: unknown, fallback: AppErrorCode): AppError {
  const data = (body ?? {}) as Partial<ApiErrorBody>;
  const code = isAppErrorCode(data.code) ? data.code : fallback;
  const params: Record<string, string | number> = {};
  if (data.params && typeof data.params === "object") {
    for (const [key, value] of Object.entries(data.params)) {
      if (typeof value === "string" || (typeof value === "number" && Number.isFinite(value))) {
        params[key] = value;
      }
    }
  }
  if (typeof data.retryAfter === "number" && Number.isFinite(data.retryAfter)) {
    params.seconds = Math.ceil(data.retryAfter);
  }
  return new AppError(
    code,
    Object.keys(params).length ? params : undefined,
    typeof data.error === "string" ? data.error : undefined
  );
}

/**
 * What to put on screen for anything a `catch` block caught. Non-`AppError`
 * throws (a dropped connection, a JSON parse failure) have no code to read, so
 * they become `fallback` rather than leaking a browser-generated English
 * string like "Failed to fetch" into a Chinese UI.
 */
export function describeError(
  err: unknown,
  locale: ErrorLocale,
  fallback: AppErrorCode = "unknown"
): string {
  if (err instanceof AppError) {
    return errorMessage(err.code, locale, {
      params: err.params,
      fallback: err.fallbackMessage,
    });
  }
  return errorMessage(fallback, locale);
}

/**
 * Whether a failed playlist submit should be remembered, so that resubmitting
 * the identical URL re-shows the error instead of spending another request.
 *
 * Lives here rather than at the call site for the reason `roomJobs()` does: the
 * suite only reaches `lib/`, and this is the half worth protecting. It is two
 * conditions, and dropping either one is a bug with no symptom in development —
 * lose the `AppError` check and a dropped connection (a `TypeError`, no `code`
 * at all) starts being remembered as though the link were bad, stranding a host
 * behind a button that has stopped asking; lose the code check and every
 * failure is remembered, throttling included.
 */
export function shouldRememberRejection(err: unknown): boolean {
  return err instanceof AppError && isDeterministicPlaylistFailure(err.code);
}

/**
 * The same question for a batch: may this whole submission be written off?
 *
 * Mixed Playlist Mode loads every contributor's playlist at once and reports
 * them as one `mixed_playlists_failed`, which is emphatically NOT a
 * deterministic code — it aggregates whatever went wrong, and a single 500 or
 * dropped socket lands in it alongside genuinely private links. Reading the
 * aggregate as final would strand a whole party on one contributor's transient
 * blip, so the decision has to be made from the individual reasons instead.
 *
 * Requires at least one reason, because `[].every()` is `true` and "nothing
 * failed" must never be read as "everything failed permanently".
 */
export function shouldRememberAllRejections(reasons: unknown[]): boolean {
  return reasons.length > 0 && reasons.every(shouldRememberRejection);
}
