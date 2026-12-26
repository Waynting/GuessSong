# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **`npm run stats` opens with a day-by-day block** — one row per UTC day KV
  still holds (games, repeat hosts, first-time hosts, Google's share of them),
  whatever window was asked for, under a line comparing the last seven
  complete days with the seven before and flagging a move of 20% or more.
  A window's totals hid the 2026-12-15 step (games −40%, Google first-timers
  −50% in one day) for eleven days. `scripts/daily-trend.mjs`, pure, with
  `tests/daily-trend.test.ts`; `docs/viral-loop.md` §5.
- **The site in four languages: English, Traditional Chinese, Brazilian
  Portuguese and Spanish.** Every copy table in `lib/` carries all four, typed
  so a missing line does not compile:
  - **Quiz** (`QUIZ_COPY`, `QUIZ_ABOUT`): `pt` and `es` beside en/zh, with
    their own plurals, dates and relative times. `SITE_LOCALES` is the closed
    set a quiz can be stored in, and `siteLocale()` is a guard over it.
  - **Join pages** — new `lib/join-copy.ts` for `/j/[code]`, `/buzz/[code]`,
    the phone's buzzer and its order round, by the phone's language.
    `describeBuzzer` takes the copy.
  - **Setup page**: `/zh/play` and `/es` beside `/pt`, served at `/` by
    `middleware.ts` on the top Accept-Language (rewrite, `noindex`, canonical
    `/`). `/zh` stays the natively written landing page.
    `host_locale:<pt|zh|es>` counts the games each hosts.
  - **Game pages**: `/order` in zh and es; `/game` in all four through the new
    `lib/game-copy.ts`, following the payload's `locale` like `/order`, with
    the host's buzzer panel taking its words from the page.
  - Errors (`ERROR_MESSAGES.es`, 92 codes), playlist help, the site notice,
    the crash screen, the footer, the loop labels, `/share/unsupported`, and
    the challenge, music-age, streak, daily and leftover lines.
  - `en` is byte-identical throughout. `tests/spanish.test.ts`,
    `tests/game-copy.test.ts`, `tests/join-copy.test.ts`.

- **The content pages in all four languages, each at its own address.**
  `/about`, `/contact`, `/privacy`, `/terms`, `/guides` and the fourteen guides
  now exist under `/zh`, `/pt` and `/es` (42 translated articles, 9 policy and
  contact pages, 3 about pages, 3 indexes).
  - `lib/content-locale.ts` derives every path, hreflang tag and cluster;
    every content page's metadata goes through `contentMetadata`, and
    `app/sitemap.ts`'s `languageCluster` builds from the same function.
  - `/about` and the guides index became components over copy tables
    (`lib/about-copy.ts`, `lib/guides-copy.ts`); `en` is what the pages said.
  - Guide titles per language in `lib/guides-{zh,pt,es}.ts`, joined in the
    server-only `lib/guides-i18n.ts` so the setup page's bundle stays at 193 kB.
  - The setup page, the playlist help links, the quiz explainer and the
    footers point at the reader's language, and no longer say "(in English)".
- **"What's new" in Portuguese and Spanish** — `lib/changelog-pt.ts`,
  `lib/changelog-es.ts`, every release change for change.
- **The saved result image and the Taste Card follow the game's language.**

### Fixed

- **`/` no longer answers a Portuguese, Spanish or Chinese request with
  `noindex`.** `/pt` (since 2026-11-17), `/es` and `/zh/play` (since
  2026-12-15) carried `robots: { index: false, follow: true }`, and
  `middleware.ts` serves their HTML under the address `/` — so the home page
  itself said `noindex, follow` to any crawl whose top Accept-Language was one
  of the three (verified on production 2026-12-26; English and header-less
  requests, Googlebot's default, got `index, follow`). The canonical on `/`
  already folds the twins into `/`; the three `robots` lines are gone and
  `tests/setup-copy.test.ts` pins their absence. Shipped as a correctness fix:
  games fell ~40% and first-time hosts from Google ~50% in one step on
  2026-12-15, but `/pt` ran for four weeks with this tag and no drop, so it is
  not shown to be the cause — Search Console is what can say.

### Known gaps

- The pt and es text — and the zh guides — were machine-translated with no
  native review. The policy pages in particular should be read before they
  are relied on; the English ones remain the reference.
- The contact pages in pt and es still say mail is read in English or Chinese.
- `/zh` (the landing page) and the Chinese policy pages call the mode
  混合歌單模式; the Chinese setup page and the new pages call it 每個人的歌單.
- Video-call menu labels in the three translated video-call guides were
  written from memory of those apps, not checked against them.
- Vercel's edge does **not** pass `Vary: Accept-Language` on `/` (checked
  2026-12-26: the response varies on the RSC headers and `accept-encoding`
  only). Each header still got its own language, so the rewrite is decided
  before the cache; a shared cache downstream of Vercel is not told.

## [1.28.0] - 2026-12-09

From the stats read of 2026-12-09: ~3,300 games a day, Spotify at 1,078
loads / 1,903 requests in 24h (1.77 a load, none refused), playlist cache
74.1%, preview cache 88.8%.

### Removed

- **The "hear the songs instead" fake door under "Just me"** — it read 8.4%
  tapped (3,263 of 39,058, 2026-12-01 → 12-09) against its 10% bar, so no
  solo listening game is built and D13 stands. `lib/solo-listen-door.ts`,
  the link, its copy and `reportSoloListenDoor` are gone; the recorder, the
  pulse kind and the stats line stay (marked retired), the `daily_door`
  pattern.

### Added

- **Typing an artist's name where the link goes plays that artist's top
  ten** (`lib/artist-name.ts`, `resolveArtistName` in
  `lib/playlist-cache.ts`, `searchArtists` in `lib/spotify.ts`). Text with
  no link in it was the largest refusal bucket (1,141 of 3,644 in the week
  to 2026-12-09) while artist links had become the most-played lift. Played
  only when Spotify's first artist result has exactly that name (one fold:
  case, width, spacing, punctuation, Latin accents, a leading "the",
  Traditional/Simplified) and popularity ≥ 20 — checked live on 2026-12-09:
  "beyonce", "Anitta", "bad bunny", "queen" play; "bohemian rhapsody",
  "despacito", "80s" and "my party mix" are refused with the new
  `artist_name_not_found` (en/zh/pt, deterministic, `wrong_link` help).
  A search claims both Spotify budgets and is written to the requests line;
  under pressure it is not asked and the old refusal stands. Cached as
  `artistname:v1:<key>` (a month found, a day not). The response carries
  `resolvedUrl`, and the setup page remembers that link, not the text. The
  setup field's placeholder says it. Counted as
  `playlist_name_search:<found|none|skipped>`.

### Changed

- **`/quiz` opens on the duel again** (`QUIZ_CREATE_DEFAULT_KIND = "title"`).
  Nine days on the lyric pill read 0.8 opens and 0.3 finishers per quiz for
  lyric (183 quizzes) against 1.2 and 0.4 for the duel (166); the rule set
  with the flip on 2026-12-01 puts it back. Small sample, noted.

### Known gaps

- A name Spotify credits in another language is not found: 周杰倫 is "Jay
  Chou" there, and no fold bridges a translation.
- A small artist ranked under a bigger, similarly named one, or under
  popularity 20, is refused; the sentence sends the host to paste the link.
- `/quiz` takes a name too (it shares `loadPlaylist`), but its field's
  placeholder still shows only a link.

## [1.27.2] - 2026-12-07

From a player report: "the game won't play the versions of the song we have
in our playlists... we aren't sure if it's a censorship issue".

### Fixed

- **Every explicit song played its clean edit.** iTunes' Search API does
  not return explicit recordings: "HUMBLE. Kendrick Lamar", "WAP Cardi B"
  and "Rap God Eminem" came back `cleaned` in every row on 2026-12-07 (0
  explicit in 52), with `explicit=Yes` or without, in any `country`. The
  artist lookup (`lookup?id=<artistId>&entity=song`) lists both edits with
  a preview each. `explicit` now rides Spotify's track projection
  (`TRACK_PAGE_FIELDS`; albums and top tracks send it unasked) onto
  `Track.explicit` (present only when true), through `previewTrackOf` in
  `lib/preview-client.ts` and both preview routes onto
  `PreviewQuery.explicit`. When it is set and iTunes' pick is `cleaned`,
  `preferUncensored` (`lib/preview-cache.ts`) spends one artist lookup and
  takes the explicit edit of the same song — same `songKey`, running time
  within `DURATION_TOLERANCE_MS` — and otherwise keeps the clean clip.
  `pickCandidate` breaks a tie between two edits of the drift winner by
  rating (`preferRating`), which is what reaches Deezer's
  `explicit_lyrics`. Verified live on six tracks: the five explicit ones
  switched to the explicit `DAMN.`/etc. preview, "bad guy" was unchanged.
- **Clean clips already cached are upgraded once.** `explicitChecked` on
  the record; a hit missing it under an explicit query takes the existing
  recheck path and budget (`needsRecheck` is per query now).
  `PICKER_GENERATION` is not bumped, so non-explicit entries are not
  rechecked. A refused artist lookup keeps the clean clip and leaves the
  flag off, so a later game asks again.

### Known gaps

- Playlists cached before this release carry no `explicit` until they
  refresh (24h freshness), and play clean until then.
- The Taste Quiz hint does not send the flag (its stored question track
  has no `explicit`), so a hint is still the clean edit.
- The artist lookup reads at most 200 songs; an explicit edit beyond that
  for a very prolific act is not found, and the clean clip plays.
- Deezer could not be reached from the development machine (empty `data`
  for every query), so the Deezer tie-break is tested against fixtures only.

## [1.27.1] - 2026-12-06

A clip-picker fix, from a player report that the song playing and the name
on the answer card disagreed.

### Fixed

- **The clip could be a different song by the same artist** — reported as
  "most of the songs we guessed correctly but they say the wrong name".
  `pickCandidate`'s artist-alone tier (`lib/preview-cache.ts`) accepted any
  title once the credit matched, and the running-time tie-break then chose
  among the artist's own tracks: "Hot N Cold" (MITCH DB) played "Low",
  "Mirame" played "Pose", "Guatauba" played "Guatagato". Measured against
  live iTunes on the two starter playlists, 2026-12-06: 5 of 52 clips
  before, 0 of 85 after (one track went silent instead). `titlesContradict`
  now vetoes a Latin-script title that shares nothing with the one asked
  for, in the artist tier, the clock tier and the take-anything tier;
  translated and CJK titles are untouched. `normalizeName` folds Latin
  accents, so "Cuándo" meets "Cuando" in the title tiers.
- **Clips already cached are rechecked once.** A `found` entry lives a year,
  so the fix above would not have reached the starter playlists. A hit
  without the `picker` stamp spends one `lookup?id=` call to confirm the
  stored recording's title (ten a game, thirty a minute site-wide, on a
  budget of its own), and only a refused one is searched for again.

### Known gaps

- Deezer-sourced and pre-Phase-1 entries carry no iTunes id and are not
  rechecked; a wrong one of those plays until it expires.
- A cover with the exact title and no verifiable artist is still accepted
  on an artist-carrying query ("Chulin Culin Chunfly" resolved to a Perreo
  Boys cover): the name on the card is right, the voice is not.

## [1.27.0] - 2026-12-02

Clears `TODOS.md`, on the stats read of 2026-12-02: ~3,400 games a day,
Spotify at 1,079 loads / 1,956 requests in 24h (1.81 a load, none refused),
playlist cache 75.2%, and the listening fake door at 8.5% two days in,
against a bar of 10% after a week.

### Changed

- **Liked Songs and profile links are refused in their own words**
  (`playlist_link_collection`, `playlist_link_user` in
  `lib/error-messages.ts`, en/zh/pt; chosen by `unplayableLinkCode` in
  `lib/spotify-link.ts`, so the server and the four room forms say the same
  thing). The split of 2026-11-10 read Liked Songs 67 · profile 31 · another
  Spotify page 49 · podcast 0 in the week to 2026-12-02; the first two are
  two thirds of the Spotify-other refusals and the two with a remedy to
  name. Liked Songs is told it is behind the host's login and to put the
  songs in a playlist; a profile is sent to one of the host's own public
  playlists. Both are deterministic and under the `wrong_link` help.
  `playlist_invalid:<kind>` is counted exactly as before. Read: the
  `not a playlist link` row of "After a refusal on setup" against 62.8%.
- **The order style offers a second starter list**, "One anthem a year"
  (`classics` in `STARTER_KEYS`, `lib/starter-playlists.ts`; en and pt copy in
  `lib/setup-copy.ts`): 48 songs on the owner's account, 1966 to 2024, 41 of
  them dealable (seven are on compilations). It is second, so a "Just me"
  Start on an empty field still plays `decades`. Counted as
  `host_setup_starter:classics`. No theme row: neither order starter carries
  a `theme`.
- **`DESIGN.md`** records the design system the site already uses — tokens,
  type, spacing, motion — so a design review stops re-deriving it from
  `CLAUDE.md`'s prose.

## [1.26.0] - 2026-12-01

PR #94, cut from the stats read of 2026-12-01: ~3,500 games a day, Spotify at
896 loads / 1,622 requests in 24h (36% of the ceiling), playlist cache 74.6%,
and of 1.25.0's three changes two confirmed (lyric lookups "could not ask"
39% → 0.8%; share `failed` 13 → 0) and one not (order games over before any
reveal 32.7% → 35.6%, 85% untouched).

### Added

- **A fake door under "Just me"** (`lib/solo-listen-door.ts`, copy in
  `lib/setup-copy.ts` as `soloListenDoor`, en and pt). 4,201 of 11,806 order
  games in the five days to 2026-12-01 ended before a round was revealed and
  the "Reveal anyway" line did not move it, which by `docs/viral-loop.md`'s
  own rule is a visitor who did not want this game. A text link under the
  "No sound" line asks whether they wanted to hear songs; tapped, it says the
  game is not built and that the tap was counted. Counted as
  `solo_listen_door:<shown|tapped>` once each per page load (pulse kind
  `solo_listen_door`, GA4 event of the same name), printed by
  `npm run stats`. Bar: tapped ÷ shown ≥ 10% after a week.

### Changed

- **The "I made it public — try again" button counts down before it can be
  pressed** (`RECHECK_HOLD_MS`, 16s, and `recheckHoldSeconds` in
  `lib/auto-recheck.ts`; `PrivateRecheck` in `components/setup-assist.tsx`;
  `holdLabel` in `lib/playlist-help.ts`, en/zh/pt). 712 of 1,199 presses in
  the week were answered from the cached 404 the server replays for
  `RECHECK_MIN_AGE_MS` — a press that asked nobody. The hold starts on every
  answer a request brought back about a private link (the host's own refusal,
  or the page's own check hearing 404), never on the page's memo replay.
- **`/quiz` opens on the lyric pill** (`QUIZ_CREATE_DEFAULT_KIND` in
  `types/quiz.ts`). `DEFAULT_QUIZ_KIND` — how a stored quiz or a request
  naming no kind is read — stays `title`. After the LRCLIB fix a lyric quiz
  read 2.3 opens and 1.4 finishers per quiz against the duel's 0.9 and 0.3,
  on 35 lyric quizzes.

### Known gaps

- **The lyric default is short of its written bar.** The bar was 2× the
  duel's opens per quiz after 100 lyric quizzes; the 30-day window has 263 at
  1.4×, and the 2.6× is 35 quizzes. Lyric finishers per quiz falling to the
  duel's 0.3 puts the constant back to `title`.
- **The quiz `kind` table cannot be read across 2026-12-01**: before it the
  lyric row is makers who chose it, after it everyone who did not choose.
- **The fake door must come down once it has answered**, and its 10% bar is a
  first guess, not a measured one.
- **`pressed` on the recheck line will fall** with the presses that asked
  nobody; read `found`, not the total.
- **Not registered in GA4**: the `solo_listen_door` event's `stage` param
  needs a custom dimension (Admin → Custom definitions, scope Event).

## [1.25.0] - 2026-11-26

Everything merged since 1.24.0 (PRs #77–#92) and the five changes of
2026-11-26, cut from the stats read of that day: ~3.3–4.6k games a day,
played out 38.3%, 5,623 of 17,221 one-player order games over before their
first reveal (86% of those with no card moved), 39% of lyric-quiz lookups
"could not ask".

### Fixed

- **A lyric quiz's lookups honour LRCLIB's `Retry-After` instead of being
  written off by it** (`lib/lyrics.ts`). In the week to 2026-11-26
  `quiz_lyric:*` read found 1,156 · absent 107 · **unavailable 806 (39%)**,
  and eight lyric quizzes were built as the duel. Cause, reproduced against
  the service: a creation asks about up to `LYRIC_LOOKUP_MAX` tracks at
  `LYRIC_LOOKUP_CONCURRENCY`, LRCLIB's limiter is a burst bucket that answers
  429 with `Retry-After: 1` after roughly thirty requests in a couple of
  seconds (60 requests at four workers: 28 answered, 31 refused; the same 60
  one at a time, 350ms apart: none refused), and the cooldown clamped that
  one second up to the preview cache's 30-second floor — so every remaining
  lookup of the same creation returned `unavailable` without asking.
  `MIN_COOLDOWN_SECONDS` is 1; `startCooldown` returns what it parked for;
  and `lookupLyricCandidates` takes `{ waitBudgetMs }`, a wall-clock deadline
  shared by its workers: a cooldown or a 429 that fits inside it is sat out
  (`Retry-After` + 150ms) and the same spelling asked again, anything longer
  is `unavailable` as before. The same deadline paces the call's own
  requests so the refusal is mostly not drawn: the first
  `LYRIC_BURST_REQUESTS` (20, the default quiz's whole sample) go at once,
  each one after starts `LYRIC_PACE_MS` (350ms) after the last, and a request
  whose turn falls past the deadline is not sent — which is what keeps four
  spellings a track from outrunning the function. `POST /api/quiz` passes `LYRIC_CREATE_WAIT_MS`
  (22s) and exports `maxDuration = 45`, so the wait cannot be cut off by a
  ten-second platform default; `GET /api/lyric` passes `LYRIC_LINE_WAIT_MS`
  (2.5s). The per-minute budget, the cache TTLs and the legal bounds are
  unchanged. The same algorithm replayed against the service, sixty cold
  lookups with a 15s budget: 50 answered and 5 refusals drawn, against 28
  answered before (waiting alone, without pacing: 50 answered, 28 refusals).
  The limiter reads as ~30 requests per ten seconds, so sixty lookups cannot
  take under ~20s, hence 22; that figure itself was not replayed.
  Read after deploy: `could not ask` on the `lyric lookups` line, toward a
  few percent.
  - Known gap: a 50-question quiz on a cold cache now takes up to ~22s to
    create and may still lose a few of its sixty lookups; anything up to
    ~28 lookups (18 questions) draws no refusal and costs what it did.

- **A Share button whose share sheet throws now copies instead of doing
  nothing** (`shareLink` in `lib/quiz-share.ts`). `daily_share:failed` read
  14 in a week, 13 of them on 2026-11-25: `navigator.share` existed and
  rejected (an in-app webview, most likely one device pressed again and
  again), `shareLink` returned `failed`, and no caller shows anything for
  `failed`. Only `AbortError` is `dismissed` now; any other rejection falls
  through to the clipboard, and `failed` means both paths refused. Every
  share card is on this helper — the daily grid, music age, the quiz's
  owner/taker/board buttons — so all their `failed` rows should fall and
  `copied` rise by the same taps. `tests/quiz-share.test.ts` is new.

- **Page translation no longer crashes Start** (issue #87, PR #91): every
  page said `lang="en"`, so a phone set to always translate English ran the
  site through Google Translate, whose `<font>` wrappers made React's next
  `removeChild` throw. `translate="no"` and `<meta name="google"
  content="notranslate">` on the root layout and `app/global-error.tsx`, and
  `TRANSLATE_GUARD_SCRIPT` (`lib/translate-guard.ts`) for translators that
  ignore the opt-out. `tests/translate-guard.test.ts`.

- **The daily challenge's grid is on the reveal, not behind "see final
  scores"** (PR #92). 1,197 started and 341 finished (28.5%) in its first
  three days because `finished` — and the card the feature exists for — sat
  behind a second tap on a one-round game. The daily now finishes at its
  reveal and draws the grid under the years; finished ÷ started read 46% /
  40% / 44% on 2026-11-23..25.

### Added

- **"Just me" starts without a link** (`soloDefaultStarter` in
  `lib/starter-playlists.ts`; TODOS.md, CEO 0G E2). Someone alone on the
  order form with an empty field used to get `playlist_url_required`; Start
  now plays the order style's own starter (`decades`), and the line under
  the button says so ("No link? Start plays “Hits from every decade”",
  `status.soloStarter` in `lib/setup-copy.ts`, en + pt, through
  `startState`'s new `soloStarterName`). The start goes **through the
  field**: `startSoloDefault` calls `pickPlaylist(id, "starter")` and an
  effect runs `handleStart` on the render that holds the link, so the source
  (`starter`), `host_setup_starter:decades`, the payload's `playlistRef` and
  the setup memory are exactly a chip tap followed by Start. A group's empty
  field is refused as before, and a typed link always wins.
  - Known gap: no counter of its own, by design (the starter rule: never a
    new pulse kind) — so a one-tap start cannot be told from a chip tap.
    It makes a start cheaper, which by itself raises round-zero bounces; read
    it with the line below, not alone.

- **"Not sure? Reveal anyway — a guess still counts."** on the order game's
  first round (`ORDER_COPY.*.prompt.unsure`, en + pt; TODOS.md, CEO 0G E4),
  while `revealUntouched`. Its trigger was `order_bounce:*:untouched`
  unchanged after the first-screen cues of 1.23.0: it was 82% then and 86%
  now. Drawn under Reveal in the prompt's grey — never over the cards, where
  its leaving on the first drag would move the list under the finger.
  Baseline to read against: 32.7% of `order 1` starts over before any reveal.

- **The order game speaks Portuguese when the setup page did**
  (`lib/order-copy.ts`, `GamePayload.locale`). Since 2026-11-17, 27% of games
  start on the Portuguese setup page (`host_locale:pt`), most of them "Ponha
  em ordem", and pressing "Começar o jogo →" landed them on an English page.
  `app/setup-page.tsx` now writes `locale: gameLocaleFor(pageLocale)` on all
  three start paths (`"pt"` from `/pt`, absent otherwise), and
  `parseGamePayload` reads it through the `GAME_LOCALES` allow-list — absent
  is English, any other value is repaired to absent, so every stored game
  reads as before. `app/order/page.tsx` reads every visible string and aria
  label from `ORDER_COPY[orderLocaleOf(data.locale)]` (`Record<"en" | "pt">`,
  English byte-identical to the old literals), sets `lang="pt-BR"` on its
  layout, and renders buzzer errors in Portuguese for a pt game. The lines
  that live beside their rules take a `locale` argument instead:
  `orderLeftoverLine`, `musicAgeCopy` / `decadeLabel` ("o fim dos anos 80"),
  `streakLine`, and the challenge card's `challengeResultLine` /
  `challengeButtonLabel` / `challengeShareText`. `TeamScoreList`,
  `TeamGameOver` (teams "Time A/B", from `SETUP_COPY.pt`), `OrderChallenge`,
  `MusicAgeCard` take a `locale` prop and `LoopQr` a `caption`, all
  defaulting to English, so `/game` is unchanged. No new counter:
  `host_locale:pt` already marks these starts. `tests/order-copy.test.ts`
  pins the table's shape, the English literals, the payload repair, the three
  start paths and the page's markup for a leftover English literal.
  - Known gaps: the saved result image (`downloadResultImage`,
    `lib/result-image.ts`) stays English; a Mixed game's stored name
    ("3-Player Mix") is data written by the setup page and stays English in
    the top bar; the one-frame "Loading…" before the payload is read is
    English; the guess game page (`/game`) and the phones' order screen
    (`components/order-phone.tsx` on `/buzz/[code]`) are untranslated.

- **The daily challenge** (`lib/daily.ts`, `components/daily-result.tsx`),
  replacing the "Today's challenge" fake door, which read 7.8% of setup loads
  tapped (1,578 / 20,177) against its 3% bar. Five songs, the same for
  everyone each UTC day: day #N counts from 2026-11-19 (#1, the day it shipped), the seed is
  FNV-1a over the date string fed to mulberry32 (`seededRandom`), and the
  source is the `decades` starter through `POST /api/playlist` — one
  `loadPlaylist` cache entry for the whole site. `pickDaily` seeded-shuffles
  the `usableOrderTracks` and takes five greedily with pairwise year gaps of
  `ORDER_PREFERRED_YEAR_GAP`, stepping down to distinct years — the order
  game's ladder restated for a single round, because `buildOrderRounds`
  compares whole multi-round deals. Fewer than five usable distinct years is
  the new `daily_unavailable` code (en/zh/pt) and nothing is stored. The
  setup card (`.quiz-card.daily-card`, copy in `lib/setup-copy.ts` en + pt)
  stores a one-player order payload with the new optional `daily: {day,
  number}` field (repaired by omission in `parseGamePayload`), counted as a
  hosted start with source `starter` and no starter key. `/order` deals the
  stored five as one round (`dailyRound`), scoring unchanged; after the
  reveal its Game Over stores `guesssong_daily` → `{day, grid, score}`
  (host-session helpers, never throws) and replaces the onward offers (QR,
  Mixed link, challenge card) with "Daily #N", five squares, `k/5` and Share
  (`GuessSong Daily #12 🟩🟩⬛🟩🟩 4/5` + newline + `/r/daily`). Music age and
  the streak line stay. Once played, the setup card reads "done: k/5 · Share"
  and "Back tomorrow for #N+1" instead of dealing again. New loop surface
  `daily` (lands on `/?ref=daily`, which scrolls to and lights the card);
  pulses `daily` → `daily:<shown|started|finished|repeat_view>` and
  `daily_score:<0..5>` on finish, `daily_share` →
  `daily_share:<shared|copied|dismissed|failed>`; a "Daily challenge" block
  in `npm run stats`. Known gaps: a reload mid-game restarts the round (the
  payload rule); a day ended before the reveal stores nothing and can be
  dealt again. From the Portuguese setup page the payload carries `locale:
  "pt"` like every other start, the Game Over card reads from
  `ORDER_COPY.pt.daily` (`lib/order-copy.ts`) and the share line is
  `GuessSong Desafio #N … k/5` — grid and `#N k/5` identical across languages.

- **"Your ears live in 1987" on the order game's Game Over**
  (`components/music-age.tsx`, `lib/music-age.ts`). The solo invite card read
  one real send in 2,089 views; people alone share results about themselves,
  not invitations, so this is a result. The year is the mean release year
  (`releaseYear`) of the cards in the rounds the room got right — a round
  called in full at weight 1, oldest-only at 0.5, a missed round not at all —
  with an early/mid/late decade label; no scored round is `null` and nothing
  renders. The verdicts are the ones `closeRound` in `app/order/page.tsx`
  already reports as `order_round:<verdict>`, kept in `closedRounds` state
  (keyed by round index) — no second grading path. "Share my music age"
  ("our" for a room of two or more) shares `/r/music_age` through
  `shareLink`. New loop surface `music_age` (shown on mount, only when the
  card renders; followed from the redirect), pulse kind `music_age` →
  `recordMusicAge` → `music_age:<shared|copied|dismissed|failed>`, GA4
  `music_age_shared`, and a "Music age" line in `npm run stats`. The year is
  never a key tail. Bar: sends (shared + copied) well above the invite card's
  ~0.05% of views, with friend opens following.

- **"Today's challenge" fake door on `/`** (`lib/daily-door.ts`). A card under
  the form, shaped like the Taste Quiz card, offering a daily challenge that
  does not exist yet; tapped, it says so, says the tap was counted, and points
  at "Just me". en/zh by device language, drawn after mount. Counted
  `daily_door:<shown|tapped>` once each per page load, GA4 `daily_door`,
  printed as "Today's challenge (fake door)" in `npm run stats`. Bar agreed
  2026-11-17: tapped ÷ shown ≥ 3% (the online-room door read 0.5% as a text
  link) before a real daily challenge is built; take the card down either way
  once it has answered.

- **Theme packs — the infrastructure; ids pending from the owner.** For a
  new visitor the starter list is the product (`decades` was picked 3,777
  times in a week), so `lib/starter-playlists.ts` now lets a starter carry a
  `theme` (`label`, optional `emoji`, optional `markets` — ISO codes used
  only to order the row, never to hide). Once a play style has two themed
  starters (`THEME_ROW_MIN`), the setup page draws them as a "Pick a theme"
  row (`themeRowFor`) in the one chip row under the field — recents first,
  never a second row, never wrapping — ordered by the browser's language
  region (`regionFromLanguages`, read in an effect so `/` stays static; the
  request country would have made it dynamic). With one starter per style,
  today's state, the page renders exactly as before. Picks still count as
  `host_setup_starter:<key>`; the denominator is one new
  `starter_theme_row:shown:<guess|order>` per page that drew the row (a
  `starter_theme_row` pulse), printed as `theme row shown` in `npm run
  stats`. No playlist or key was added: the owner will create the packs (80s,
  2000s, soundtracks, sertanejo/funk, Polish pop) on their own account, and
  adding one is a single key + entry — steps at the top of the file and in
  `docs/operations.md` §6.

- **A day streak and a personal best on the one-player Game Over**
  (`lib/streak.ts`, `/game` and `/order`). Most games are now one person alone
  and many play about three and leave; with no accounts (D1) the reason to come
  back has to live on the device. Two `localStorage` keys through
  `lib/host-session.ts`: `guesssong_streak` (`{day, count}` — consecutive
  *local* calendar days with a Game Over; same day unchanged, next day +1, a
  gap back to 1, a day earlier than the stored one changes nothing) and
  `guesssong_bests` (best score per `playableRefOf` ref, at most `BESTS_MAX` =
  30, least recently played evicted). Both repaired field by field. The
  payload carries the ref as `playlistRef` (single-link starts only; a Mixed
  pool or a short link has no best). Written once, from `trackGameFinished`'s
  once-per-game guard, for a game of one that played at least a round; the
  line ("🔥 3-day streak · Best on Decades: 9 — new best!", or "Day 1 — come
  back tomorrow to start a streak") sits under the scores. The end beacon
  carries `streak` (`d1|d2|d3_6|d7_plus`) and `best`
  (`new|tied|below|first`); `recordGameEnd` writes `streak:<band>` and
  `personal_best:<outcome>` only for `players: "p1"`. Printed as "Streaks
  (one-player Game Overs)" in `npm run stats`; read the day 2+ share week over
  week.
  - Known gaps: a best compares points regardless of song count or an early
    End Game, so a 10-song game is measured against a 30-song best; a round-0
    End Game writes nothing (deliberate — it is the order bounce, not a day
    played).

- **"Read a lyric instead" in the guess game.** Some tracks have no clip
  anywhere (the "no audio" state, 0.4–3% of first clips), and a round was
  then Reveal or Skip. Now the waiting phase offers one line of the song for
  the host to read aloud — a quiet secondary under Play, the primary over the
  skip row when the track has no clip. The room shouts, the host still judges
  and awards +3/+1 as before; there is no answer checking. `GET /api/lyric`
  (`track`/`name`/`artist`, clamped through `clampPreviewField`, its own
  per-IP limit `LYRIC_LINE_LIMIT` 120 per 10 min, limiter first) reuses
  `lookupLyricCandidates` (`lib/lyrics.ts`) and `pickLyricLine`
  (`lib/lyric-fragment.ts`) — the quiz's LRCLIB path, budget, cooldown and
  `lyrics:v1:<id>` cache, no second path or key shape — and answers one line,
  deterministically the first cached candidate that does not name the title
  (re-checked through `titleKey` against the request's own title, so
  Simplified/Traditional cannot leak it); every candidate naming the title is
  `absent`. **The legal bounds are unchanged**: at most
  `LYRIC_CANDIDATES_MAX` lines cut to `QUIZ_LYRIC_MAX_CHARS` cached, never
  `plainLyrics`, one line handed out per request. The page fetches through
  `lib/lyric-client.ts` (`readLyricForRound`: `begin()` before the await, a
  stale answer dropped from the round but cached by track id, settled answers
  only), shows the line in quotes or `lyric_absent` / `lyric_unavailable`
  (en + zh), and the button goes for the round; `retireRound` clears it.
  Counted as `lyric_line:<found|absent|unavailable>` per tap by the route and
  `lyric_line_round:played` (a `lyric_line_round` pulse, one outcome) at the
  reveal of a round a line was shown on; printed as "Lyric lines (guess
  game)" in `npm run stats`. Pinned by `tests/lyric-line.test.ts`.
  - Known gaps: the cache is keyed by track id and filled from the caller's
    name/artist on a miss — the preview route's exposure, unchanged; the
    line is not shown during `playing`/`guessing` if the host also plays
    the clip; GA4 has no event for it (KV only).

- **Two teams for a big room** (`lib/teams.ts`). Rooms of five or more play
  out 48% of games against 24% for one player, so the big room is the
  audience to make easier to run. From four typed names the setup page's
  roster shows "Split into two teams": on deals A, B, A, B over the names,
  each name gets a letter chip that swaps its side, and the switch reads
  "2 a side needed" when a swap leaves a team under two. Not offered with the
  buzzer, "Just me" or Mixed (none of them shows the typed roster), turned
  off when the names drop under four, and not remembered across visits.
  `GamePlayer.team?: "a" | "b"` rides on the payload; `parseGamePayload`
  repairs it through `normalizeTeams` (a junk side is no side, a teamless
  player joins the smaller team, fewer than two on either side is no teams).
  The host still awards a player; `/game` and `/order` draw each team's
  total with its members under it (`components/team-scoreboard.tsx` — one
  chip strip on a phone, no second row) and Game Over names the winning team
  or the tie. Counted as `game_teams:on` on the start (a literal `true`, only
  for the `p3_4`/`p5_plus` bands) and `game_end_teams:<end>` on the end
  beacon; printed as "Team games" in `npm run stats` beside the 5+ band's
  played-out rate. Bar: a team game plays out at least as often as the 5+
  band.

- **"Beat my score" for the one-player order game** (`lib/challenge.ts`,
  `components/order-challenge.tsx`). A plain invitation converted 1 send in
  2,089; a score to beat might. Every solo order game started from a single
  link now draws both shuffles (`shuffle`, `pickSpread`) from one seeded
  mulberry32 stream (`seededRandom`) with a fresh seed, stored on the payload
  as `seed` beside the link's `playlistRef`; every other game passes no
  stream and shuffles exactly as before. The solo order Game Over offers
  "Challenge a friend: beat my N", sharing `/r/challenge?p=<ref>&c=<seed>.<score>.<max>.<count>`
  — no names. `lib/loop-redirect.ts` forwards a challenge for that surface
  only, every field re-validated (the ref read back through the classifier,
  the seed a uint32, score ≤ max ≤ 1000, count 1–500) and the query rebuilt;
  junk is dropped and the click still redirects and counts. The setup page
  reads `?playlist=&challenge=` (`parseChallengeArrival`), and `initialSetup`
  lets it outrank the memory and the rest of the URL: the playlist in the
  field, "Just me", the order game, the challenger's song count, and a banner
  above Start ("Your friend scored 7 of 12 on this playlist — beat it"). The
  friend's payload carries the seed and `challenge: {score, max}`, so
  `/order` deals the identical rounds and its Game Over reads "You 9 · Your
  friend 7 — you win!", with the button sending the new score back.
  Counters: the `challenge` loop surface (shown/followed),
  `challenge:share:<shared|copied|dismissed|failed>`, `challenge:started` (the
  `game_started` pulse's `challenge: true`, written only for an order game of
  one) and `challenge:<won|lost|tied>` once per friend's game; GA4
  `challenge_shared` / `challenge_finished`. Printed as "Challenge links" in
  `npm run stats`. **Known gap:** the friend's playlist load can differ from
  the challenger's — the owner edited the playlist, or the playlist cache
  refreshed — and then the same seed deals different cards; accepted, not
  built around. The friend's load spends Spotify quota only on a cache miss.
  A challenge arrival is filed under `host_setup:shared` (it is a
  `?playlist=` arrival); `challenge:started` is its own count.
- **Brazilian Portuguese for the setup page and every error message.** Brazil
  is the largest market in the wave since 2026-11-11 (loads peak 22:00–04:00
  Brasília), and a Brazilian first-timer read the site-wide quota notice
  ("today's allowance is gone") as a personal limit and wrote in Portuguese.
  Two halves:
  - *Errors.* `ErrorLocale` is `en | zh | pt`, and `ERROR_MESSAGES` carries a
    `pt` line for every code (placeholders identical), so a missing one is a
    compile error. `detectErrorLocale` / `useErrorLocale` resolve `pt` for any
    `pt` / `pt-*` device. The buzzer sentences go through the same table.
    The two quota codes and `spotify_budget_low` say in Portuguese that it is
    the whole site's allowance, not the reader's ("não é culpa sua", "o site
    inteiro"). Pages that are not translated (the quiz, the game pages) read
    their copy through `siteLocale()`, which folds `pt` into `en`, and their
    errors in Portuguese; `QUIZ_COPY`, `QUIZ_ABOUT`, the quiz's stored
    `locale` and `quiz_locale:<l>` are typed by `SiteLocale` (`en | zh`) and
    did not change. `lib/playlist-help.ts`, `SERVICE_NOTICE_UI` and
    `CRASH_SCREEN_UI` gained their `pt` halves.
  - *The setup page.* Every sentence on `/` (tiles, labels, buttons, helper
    lines, roster placeholders, the status line under Start, the FAQ, the
    room card and pass-the-phone) is in `lib/setup-copy.ts`,
    `Record<SetupLocale, SetupCopy>`, with `en` byte-identical to what
    `app/page.tsx` said. The form moved to `app/setup-page.tsx`
    (`SetupPage({ locale })`); `app/page.tsx` renders it in English and the
    new `app/pt/page.tsx` in Portuguese, both prerendered (○). `middleware.ts`
    (matcher `["/"]` only) rewrites — never redirects — `/` to `/pt` when the
    top Accept-Language preference is Portuguese (`lib/accept-language.ts`),
    and sets `Vary: Accept-Language` on both branches; Googlebot and every
    other reader get today's `/`. `/pt` is `noindex, follow` with its
    canonical on `/`. The hero `<h2>` stays English on both pages and out of
    the table. The footer's "What's new" overlay and `lib/changelog.ts` stay
    en/zh; `/about`, `/guides`, `/zh`, the game pages and the quiz are not
    translated.
  - The setup surfaces that landed beside it carry Portuguese too: the
    "Today's challenge" door (`DAILY_DOOR_COPY.pt`, shown on `/pt` only —
    `/` keeps en/zh, because its note names the English tile), the theme
    row's head and caption, "Split into two teams" with its chips and
    "2 a side needed", and the challenge banner over Start. The lyric-line
    codes (`lyric_absent`, `lyric_unavailable`, `rate_limited_lyric`) have
    `pt` lines. The game and order pages stay English.
  - *Counting.* No per-page-view counter (cost). The `game_started` pulse
    carries `locale: "pt"` from the Portuguese page only, written as
    `host_locale:pt` (closed set `COUNTED_SETUP_LOCALES`, guarded in
    `parsePulse` and in `recordGameStart`); `npm run stats` prints it as
    "setup page language" over `Games started`.
  - This is the `docs/decisions.md` reopen condition for localisation being
    met — the server-side `Accept-Language` hint, with no flash — for one
    language and one page. Full-site localisation stays rejected; the row
    says so.

- **Does a solo try come back as a party?** Since 2026-11-11 most games are
  one person alone from Google (30,701 one-player starts in a week against
  4,435 with two or more), and nothing could say whether that is the step
  before a party or someone looking. `lib/solo-party.ts` keeps two
  `localStorage` marks and sends `soloStep` on the start beacon:
  `solo_party:solo_first` once per device on its first solo game, and
  `solo_party:party_<same_day|week|later>` once on its first game with two or
  more after that. The recorder files a step only when it fits the band.
  Printed as "Played alone, then as a party" in `npm run stats`.
- **An invite card on the one-player Game Over** (`components/solo-invite.tsx`,
  `/game` and `/order`): "Better with friends", one sentence of what the game
  is with a room, and "Send it to the group chat" — the share sheet, or a copy,
  of `/r/solo_invite`. A new loop surface (`solo_invite`, shown/followed)
  plus `solo_invite:<shared|copied|dismissed|failed>` and GA4
  `solo_invite_tapped`. Drawn beside the phone's Mixed link, not instead of it
  — that link read 9.3% of the Game Overs that drew it. Bar: taps well above
  the `game_over` QR's 0.3%, with `solo_party:party_*` moving.

- **Lyric questions on the Taste Quiz** (`quiz_kind: lyric`). The create form
  offers a second question type: one line of a song, two of the playlist's
  own songs, which is it from. Lines come from LRCLIB (`lib/lyrics.ts`),
  looked up once per creation for a bounded sample and cached per track
  (30 days found, a week absent, 90s unavailable); `lib/lyric-fragment.ts`
  picks lines that name neither option and keeps at most five per song, each
  capped at 72 characters — never the full lyric. Too few songs with lines
  builds the duel instead and the panel says so. New counters:
  `quiz_kind:<created|opened|completed>:<kind>`, `quiz_lyric_fallback`,
  `quiz_lyric:<status>`, printed as a per-kind table in `npm run stats`.
  New env var `LYRICS_MAX_LOOKUPS_PER_MINUTE` (default 60).

### Changed

- **"Challenge a friend" is no longer offered on any order Game Over**
  (`components/order-challenge.tsx`). It read zero friends started; the daily
  challenge replaced it as the shared-deal mechanic. Links already sent still
  work end to end — `/r/challenge`, the setup banner, the same deal, and the
  win/lose line with `challenge:<won|lost|tied>` — but the card no longer
  reports a `challenge` impression, so `click:challenge` with no `shown` is
  expected from now on.

- **An oversized playlist costs 3 Spotify requests, not 5** (`SAMPLED_TRACK_PAGES`
  in `lib/spotify.ts`). A playlist over `MAX_PLAYLIST_TRACKS` used to be
  sampled as the head plus four pages — the full 500 — and a sample of the
  production cache on 2026-11-12 put one loaded playlist in seven over 500
  tracks, which made the average cold load **2.36 requests** against the ~1.2
  the daily ceiling had been reasoned from since 1.7.3. Two pages (~300
  songs) is six games' worth for a game that plays at most 50, and the draw
  already rotates every `SAMPLED_TTL_SECONDS`. Playlists under 500 tracks are
  read whole exactly as before.
- **`SPOTIFY_MAX_LOADS_PER_DAY` defaults to 2,500, from 2,000.** The window
  was spent on the evening of 2026-11-12 UTC for the first time since
  October — 621 loads refused between 01:00 and 07:00, a Brazilian evening,
  after a 6,646-game day — and a first-time player wrote in reading the
  notice as a personal daily limit. 2,500 loads at the new ratio is ≈5,200
  requests, under the ~5,800 in the window when Spotify cut the site off in
  August 2026, but not by much: move it in steps, against the requests line
  below.
- **The two quota notices lead with "this isn't about you or your link"**
  (`spotify_quota_exhausted`, `spotify_daily_budget_spent`), in both
  languages. The old first sentence, "today's allowance is gone", read as a
  per-person limit to a Portuguese-speaking first-time player who had never
  played; the sentences that said otherwise came later in the paragraph.

### Added

- **The budget meters requests beside loads** (`recordUpstreamRequests`,
  `spotify:budget:req:<hour>`, in `lib/playlist-cache.ts`). The gate counts
  loads because a load is admitted before its page count is known; Spotify
  meters requests; the two drifted apart unnoticed for three months. Every
  getter in `lib/spotify.ts` now reports the requests it spent, the cache
  records them once per cold load (one `incr`, fail-quiet, a refusal counted
  as one), `getDailyBudgetStatus` sums them, and `npm run stats` prints
  "those loads were N Spotify requests — x.xx per load" under the budget
  block. That ratio, not the load count, is what the ceiling is set against.

### Removed

- **The album/artist cross counters** (`game_kind:*`, `game_end_kind:*`,
  `game_left_kind:*`). They existed to read one bar — `playlist_artist:loaded`
  ≥ 25 a day and an artist game playing out no worse than `party` — and it
  read 58.9% against 29.9% at ~260 starts a day, so the artist lift stays and
  the three commands per album or artist game come off. `recordGameStart`,
  `recordGameEnd` and `recordGameLeft` still accept `playlistKind` (pages
  keep sending it) and write nothing by it; `CROSSED_PLAYLIST_KINDS` and the
  key names stay so the "by what the link was" table in `npm run stats`
  prints the days already written, marked history only.

- **The "Today's challenge" fake door** (`lib/daily-door.ts` deleted, its
  card, `reportDailyDoor` and CSS gone). `daily_door:*` keeps its recorder,
  pulse parse and a "retired" line in `npm run stats` so the history reads.
- **The one-player invite card** ("Better with friends · Send it to the group
  chat", `components/solo-invite.tsx`, `lib/solo-invite-copy.ts`), shipped
  2026-11-15. About 4,000 shown and 5 real sends, against the music-age
  card's 1.1% of shown over the same days: people alone share a result about
  themselves, not an invitation. `gameOverOnward` loses `soloInvite`. The
  `solo_invite` surface, pulse kind and `solo_invite:<outcome>` counters stay,
  so links already sent still redirect and count and the stats line still
  reads the history.


## [1.24.0] - 2026-11-10

### Added

- **An artist link plays** (`{ kind: "artist"; id }` in `lib/spotify-link.ts`,
  `getArtistTopTracks` in `lib/spotify.ts`, `lib/market.ts`). `playlist_invalid:artist`
  read ~33 a day — the next most-pasted unplayable Spotify link after albums,
  whose lift turned 35 refusals a day into 93 plays. An artist page now loads
  as the artist's ten most popular songs in the host's market, through one
  call to `GET /artists/{id}/top-tracks?market=XX`; the loaded name is
  "<Artist> · Top Songs", read off the credits, so there is no second call.
  The market is the request's country (`x-vercel-ip-country`, the first
  platform-specific header in the codebase), validated to two ASCII letters,
  else `SPOTIFY_DEFAULT_MARKET`, else `US` — never `?market=` from the URL,
  which would fan the cache key out. The key is `artist:v1:<id>:<market>`,
  a third id space beside the playlist's and the album's. A 400 — Spotify
  rejecting a country code such as `XK` that passes a two-letter check — is
  retried once with the fallback and logged; a second 400 is
  `playlist_load_failed`, not cached, so no country is pinned to a generic
  error that spends quota on every retry. `artist_not_found` (dead id,
  deterministic, `wrong_link` help) and `artist_empty` (nothing listed in
  this market, counted as `playlist_empty` and `playlist_artist:empty`,
  carrying `params.market`) replace `playlist_link_artist`, which is gone;
  every form accepts the link through the shared classifier, a green status
  line under the field says "An artist link plays their top 10 songs.", the
  section label, placeholders, `invalid_playlist_url`, the `wrong_link` step,
  the guide and `/share/unsupported` all name artists, and a shared artist
  page lands on the setup page. The ten play the guess game (Number of Songs
  keeps the host's value), deal two order rounds when their years allow, and
  make a quiz when ten are usable; a Mixed contributor's artist is their top
  ten. `npm run stats` prints `artist links: played · no songs in that market
  · not on Spotify · refused before artists could play`, the latter read by
  name for a window that reaches back past this day.
- **Every album and artist game is readable by how it ended** (`playlistKind`
  on the `/api/playlist` response, the stored payload and the three beacons;
  `game_kind:<kind>`, `game_end_kind:<kind>:<end>`, `game_left_kind:<kind>:<band>`).
  The album lift had no outcome read. The crosses are written only when the
  link was not a playlist (`CROSSED_PLAYLIST_KINDS`): three more `incr` per
  album or artist game, ~300 commands a day against the Upstash cap, not the
  ~9k a per-game cross would cost; a playlist's games are the existing
  tables, the baseline. `npm run stats` prints "How games ended, by what the
  link was". **Bar, set before shipping:** `playlist_artist:loaded` ≥ 25/day
  and an artist game's played-out rate not below `party`'s 25.9%; below it,
  the lift is reverted to a refusal with an honest sentence. A payload stored
  before this deploy has no kind and reads as a playlist.
### Changed

- **The wrong-link sentences name all three playable kinds.** `invalid_playlist_url`
  reads "playlist, album or artist link" and `playlist_link_spotify_other`
  "not a playlist, album or artist", in both languages; the `wrong_link` help
  step says "or the artist's page". `playlist_invalid:<kind>` loses `artist`
  (its place is `playlist_artist:loaded`), `PLAYLIST_REFUSAL_CODES` gains
  `artist_not_found`, and `ShareType` loses `artist`. A new env var,
  `SPOTIFY_DEFAULT_MARKET`, is documented in `.env.example`, the README,
  `docs/operations.md` and CLAUDE.md.
## [1.23.0] - 2026-11-10

### Added

- **The order game has its own starter list, and the chip reaches the host
  it is for** (`startersFor`, `starterKey`, `starterKeyForId`, `fieldChipRow`
  in `lib/starter-playlists.ts`; `host_setup_starter:<key>`). The starter row
  went from 8 to ~130 round-zero order bounces a day across the 2026-10-26
  picker: the two guess-game lists ("Party Hits 2010–2026", "Reggaetón
  Viejo") were landing in a game where four songs from one decade are not
  orderable by a stranger. Each starter now names its game, the order style
  offers only "Hits from every decade" (375 dated songs, 62 distinct years,
  1961–2026), and three placement rules change for that style only: the
  chip is offered whenever the form is on a single playlist and no refusal
  is up — filled field or not, recent chips or not, because the host it is
  for (`restored`, ~145 round-zero leaves/day) has a filled field — it sits
  in the same sideways row as the recent chips, deduped on id with the
  recent entry winning, and it answers `order_too_few_dated` under the box
  ("pick one that spans a few years": this is the list that does). The guess
  style's rule is byte-for-byte what it was. Which list a game was played
  from is counted as `host_setup_starter:<key>` on the `game_started` pulse
  (a field on the start pulse, never a new kind — the 2026-08-15 rule), for
  **any** source: a recent chip or a restored link whose id is one of ours
  is still our list being played, which is what keeps the chip's read from
  undercounting the returning hosts it is for. Derived once, at the start,
  from the field (`starterKeyForId(currentPlaylistId)`), and only on a
  single-playlist start — a Mixed room's start can still see a starter id in
  the single form. `reportGameStart` / `recordGameStart` take one options
  object instead of a seventh positional optional. GA4 `game_started` gains
  `starter_key` — **register it as a custom dimension (Event scope) on
  release; registration is not retroactive.** `npm run stats` prints `starter
  chips picked` under "Playlist came from". Read a week on: `decades` beside
  `game_left_source:starter:r0` (~130/day) and `order_bounce:*:untouched`
  (~315/day).
- **The order game's first screen says "drag"** (`showDragCue` in
  `lib/order-game.ts`, `components/card-grip.tsx`, `.beckon` in
  `app/globals.css`). 82% of order games over before their first reveal had
  moved nothing, and the only sentence that said "drag" was 13px uppercase
  `#555` on the card (2.3:1) under a full-width green Reveal — the screen
  advertised the button. Four changes, each derived from state and never
  from a timer: the face-down prompt is sentence case at `#9a9a9a` (the
  revealed state keeps its green uppercase: a result, not an instruction); a
  shared six-dot grip sits at the trailing edge of every face-down card,
  where the year goes at the reveal, so the card is the same width face
  down and up (`#666`, green while lifted, `aria-hidden`; an inline SVG, not
  a glyph that falls back to a system font); on round one the **last** card
  lifts toward the top twice and settles — the gesture asked for, never the
  top card, which under "Oldest on top" reads as a hint — until a card
  moves, an arrow key moves one, or (on a phone) an answer is locked
  (`.beckon:not(.lifted)`, once in `app/globals.css` under
  `prefers-reduced-motion: no-preference`, because the phone's list is
  Tailwind with no `<style>` block and the two screens must spell one
  class); and Reveal on round one is a green-bordered ghost with the
  primary's box until the first move, then primary, never disabled. After a
  reveal with nothing moved and nothing scored, one `#888` line: "Left as
  dealt — drag the cards next round to score." — never beside an award,
  because an untouched deal is still graded and the top card is the oldest
  one time in four. The phone (`components/order-phone.tsx`) draws the same
  grip and runs the same cue for its own first round. No new counter: the
  read is `order_bounce:left:untouched` and `order_bounce:ended:untouched`.
- **The "Just me" tile says there is no clip** (`ORDER_BLURB` in
  `lib/order-game.ts`): "Four songs, oldest to newest. No sound — it scores
  itself." — the same fact as a benefit, rendered by the tile and by the
  settings fold's "Game" pill, so the game is described once. The hero
  `<h2>` is untouched. **Pre-registered read for item 1**, a week after
  deploy, per day against the 11-01→09 baseline: `game_mode_players:order:p1`
  starts (~2,020/day) and `order_bounce:*:untouched` (~315/day). Starts
  within ±10% and bounces down → fixed. Starts down >10% with bounces down →
  the copy pushed lookers away at the tile, where no counter sees them →
  revert this copy first. Bounces unchanged → the first screen was not the
  cause; E4 in TODOS.md is next. `host_setup_starter:decades` beside
  `game_left_source:starter:r0` says whether the chip did its part;
  `order_round`'s nobody share says whether the year gap did.
- **"Not a playlist URL" refusals say what the paste was**
  (`unplayableKind`, `UNPLAYABLE_KINDS` in `lib/spotify-link.ts`).
  `playlist_invalid:other` read ~104 a day in the ten days to 2026-11-10,
  three times the artist row, and nothing could say what those pastes were.
  Every refusal the classifier calls `unknown` is now one of ten buckets: a
  cut-off playlist or album link (a `/playlist/` or `/album/` segment with no
  valid 22-character id after it, matched first so a nearly-right link is
  never filed as "another Spotify page"), Liked Songs (`/collection/`, which
  wins over `/user/`), a profile, a podcast, any other Spotify page,
  YouTube, Apple Music, another site, or text with no link in it. Written
  as `playlist_invalid:<kind>` by `playableFor` in `lib/playlist-cache.ts`,
  in the same call as the `invalid_playlist_url` total, so the parts still
  sum to it. One ordered matcher table walked by one loop, exported so
  `tests/spotify-link.test.ts` iterates it: a sample per bucket, table
  exclusivity, a 16k-space timing case, and the contract that only an
  `unknown` ever reaches it. `npm run stats` labels every bucket; `other`
  before this date holds everything that was not a Spotify link, from this
  date only text with no link.
- **One honest sentence for a Spotify link that is not a playlist or album**
  (`playlist_link_spotify_other` in `lib/error-messages.ts`). A host who
  copied Liked Songs, their profile or a podcast from Spotify's own share
  menu was told it "doesn't look like a Spotify playlist or album link". The
  new sentence says it is a Spotify link, says what to paste instead and
  names no referent, because it is raised for Liked Songs and podcasts too;
  per-bucket sentences wait for the split's read (TODOS.md, E3). Mapped to
  the `wrong_link` help and in `DETERMINISTIC_PLAYLIST_CODES` (recovery and
  the setup memo read it), **not** in `PLAYLIST_REFUSAL_CODES`: the refusal
  is counted as `invalid_playlist_url` + `playlist_invalid:<kind>` like a
  track link, and a key there would be a permanent zero.
  `unplayableLinkCode` is the one place the code is chosen, for the server
  and for `checkPlaylistLink`, so the four room forms — which gate in the
  browser and never send the paste — show the same sentence. The response
  carries `params: { kind }`, so a per-bucket sentence or a GA4 dimension can
  read the bucket later without a server change.
- **The quiz panel says when the quiz was built shorter than asked**
  (`builtShorterNote` / `panelBuiltShorter` in `lib/quiz-copy.ts`,
  `requestedCount` on `QuizPanel`). 28 of 251 quizzes in the ten days to
  2026-11-10 were clamped (`quiz_clamped`) and the panel said nothing: the
  maker read "10 questions" where they chose 20 and could not tell why. One
  line under the playlist name — 12px `#888`, informational, not the amber
  of the share-failed line — with the reason and the remedy in both
  languages; the count pills keep the host's chosen value. A quiz recalled
  from an earlier visit has no requested count and gets no line. No new
  counter: `quiz_clamped` is the denominator.
- **An order game over before its first reveal is counted by whether a card
  was moved** (`order_bounce:<left|ended>:<moved|untouched>`, `OrderBounceEnd`
  in `lib/loop-stats.ts`). The 2026-10-31 read of "Who's playing?" found
  round-zero leaves up from ~70 to ~360 a day — about 20% of solo order games
  end with no round revealed — and nothing could say whether the host had
  tried the drag. The order page now sends `arranged` on both beacons (from a
  ref the drag keeps, because the leave runs off `pagehide`); `parsePulse`
  keeps a real boolean only; the recorder writes the key only for
  `mode: "order"` at round zero. The page reads `arranged` from one source
  for both beacons — the `arrangement` state, mirrored into a ref for the
  `pagehide` path — and sends none when a buzzer room is in play, because
  there the phones arrange and the host's screen is not expected to be
  touched (`closeRound`'s rule for a phone round). Both came out of review:
  the first cut kept a second ref the drag wrote and sent the host's drag
  for a phone room too, which would have filed a room that locked in and
  then ended as "a host who did nothing". The predicate itself, `hostArranged`
  in `lib/order-game.ts`, is the one spelling the page's four readers share.
  `npm run stats` prints it under
  "Order rounds" as `before any reveal`, at top level so a window of bounces
  with no revealed round still prints. `untouched` is a first screen that did not
  explain itself, or a tile that promised music; `moved a card` is a host who
  started arranging and stopped — the two call for different fixes, which is
  why the leave is split rather than counted. Read with `--since` the deploy
  day; older pages write nothing here.
- **The buzzer is offered under a group's roster** (`offerBuzzer` and the
  `.buzzer-nudge` row in `app/page.tsx`). 1.22.0 left the toggle in the
  settings fold alone and buzzer games fell from 59 to 23 a day, while a
  buzzer room of two or more plays out 45% of the time, the best of any mode.
  One tap does what the fold's toggle does; the fold still turns it off. No
  counter of its own: the read is `game_mode:buzzer` per day against those
  two figures. One callout at a time: once three names are typed the Mixed
  nudge owns the slot and the row is not drawn (review finding — the solo
  nudge it replaced could never coincide with the Mixed nudge; this one
  could). Measured at 390×844 on the production build: the row is 65px
  (two lines) and A group's Start ends at 1009px, 77px lower than 1.22.0's
  932; Just me is unchanged, since the row sits in the roster block it hides.
  Verified through CDP: the tap turns the buzzer on and opens the Room panel
  with the fold's summary reading "Buzzer on".
- **A desktop Game Over with two or more players gets the Mixed link under
  the QR** (`gameOverOnward(screen, players)` in `lib/game-over.ts`, which now
  returns `{ qr, mixedLink }`). A Mixed room's join link read 35.6% followed
  against 0.9% for the QR, and the "Everyone's playlists" tile took Mixed
  from 11 to 40 starts a day. A host alone still gets no link there. The tap
  now carries its screen: a page that can say its layout writes
  `game_over_tap_screen:<target>:<screen>` *instead of* the bare key (one
  command per tap, as before; the bare key is now an older page's), and
  `npm run stats` sums the three. Each screen's rate gets an exact
  denominator: the end beacon carries `linkDrawn` (what `gameOverOnward`
  decided for that screen) and `recordGameEnd` writes `game_end_link:<screen>`
  only when it is true, so the link's taps divide by the Game Overs that drew
  it, written by the same pages — a window straddling the deploy is clean on
  both sides of the fraction. Three cuts in review: the first wrote the screen
  key *beside* the bare one (~1,000 duplicate commands a day on the
  most-tapped button) and divided desktop taps by every desktop Game Over,
  84% of which are solo and never drew the link; the second crossed screen
  with player band, which an older tab still open after the deploy also
  feeds (it sends screen and players, but can never tap a link it did not
  draw), and wrote eight keys of which the solo half printed nowhere.
  Verified on the production build: a two-player game's desktop Game Over
  draws the QR and the link under it, a one-player game's the QR alone, and
  the tap's beacon carries `screen: "desktop"`; the order page's round-zero
  leave and End Game each carry `arranged` true after one arrow-key move and
  false untouched.

### Changed

- **The order game's deal prefers a gap between the years**
  (`ORDER_PREFERRED_YEAR_GAP = 3`, `buildOrderRounds(tracks, size,
  preferredGap)` in `lib/order-game.ts`). 41.1% of revealed order rounds in
  the ten days to 2026-11-10 scored nobody, and 70% of the rounds left as
  dealt did — 2019 against 2021 against 2022 is not a question a stranger to
  the playlist can answer. The deal now tries rounds whose years are pairwise
  three apart, then two, then merely distinct (the deal as it was), and takes
  the widest gap whose **whole deal** gives nothing up: at least as many
  rounds, as many full rounds and as many cards as the distinct-years deal. A
  whole-deal ladder, not a per-round one (design review F15), and the
  full-round count is in the comparison because seven consecutive years
  ladder into rounds of three at gap 3 — more rounds, smaller ones — and
  `ORDER_ROUND_SIZE` is a decision. Deterministic over the stored array, so
  a reload deals the same game; `usableOrderTracks` and `orderRefusal` are
  unchanged, so every list that dealt before deals the same number of rounds
  or more. `tests/order-game.test.ts` pins the ladder's top equals the
  constant, the whole-deal fixture, the consecutive-years fallback, a
  17-year/50-song fixture (gap 2 wins there — the written expectation for
  the read), and a 300-list property check. The leftover line now says "too
  close in year", the same year being the special case. Read: `order_round`
  nobody share against 41.1% and full-order share against 36.0%, for three
  days before the first-screen work ships.

### Removed

- **The Mixed nudge** (`lib/mixed-nudge.ts`, `mixed_nudge:*`, the
  `mixed_nudge` GA4 event and pulse kind, its block in `npm run stats`).
  Shown 1,172 · tapped 14 (1.2%) · started 3 in the ten days to 2026-11-10:
  the "Everyone's playlists" tile made it redundant, exactly as "Just me"
  made the solo nudge redundant. It also held the slot the buzzer row
  yielded to at three names, and a buzzer room of two or more plays out
  53.9%, the best cell in the mode × players table — so the row now shows
  under every roster size, on `isBuzzerConfigured()` alone. The CSS block
  the two shared stays as `.buzzer-nudge`'s own, and
  `tests/order-page.test.ts` pins its base rule, not only its hover. Keys
  already in KV print under "Other counters" until they expire. **Expect
  `400`s in the function log for a day or two**: a page cached before the
  deploy still sends `mixed_nudge` beacons, `parsePulse` answers null and
  the route 400 with an empty body — harmless to the host, one log row per
  old page load, the `solo_nudge` removal's precedent.
- **The solo nudge** (`lib/solo-nudge.ts`, `solo_nudge:*`, the `solo_nudge`
  GA4 event and pulse kind). "Who's playing? → Just me" does its job: after
  2026-10-26 the nudge was drawn only for hosts who had chosen "A group" and
  typed one name, and its tap rate fell from 3.1% to 1%. Keys already in KV
  print under "Other counters" until they expire, as the fake door's did; a
  cached page's `solo_nudge` beacon is answered 400 and records nothing.

## [1.22.0] - 2026-10-26

### Added

- **"Who's playing?" opens the setup card** (`lib/who-playing.ts`,
  `app/page.tsx`).
  - **The three choices:** Just me → the order game, A group → the guess
    game, Everyone's playlists → Mixed. They replace the "How to play" pills,
    the Mixed header, and the two text links under Start.
  - **Why:** 68% of games in the week to 2026-10-26 had one player and played
    out at 13.6% on the guess game, against 30.4% on the order game, which sat
    behind a pill.
  - **Nothing new is stored.** `whoFromSetup` derives the choice from every
    restore, so remembered setups, `?mode=` and Start fresh need no migration.
  - **Just me** hides the roster and the buzzer, and starts on `soloRoster`:
    the one name the form still holds, else "You".
  - **A room's game** ("Game" pills) moved into the settings fold. The summary
    line now names the game.
  - Both nudges now go through `chooseWho`.
  - **The Taste Quiz** is a card under the form, "Not playing right now?",
    instead of a text link under Start.
  - **Measured at 390×844 on the production build:**
    - Just me: Start ends at 701px, down from 890 on main, and the quiz card
      is above the fold.
    - A group: Start ends at 932px, 42px lower than before.
    - **Read it with** `game_mode_players` (order · 1 vs party · 1),
      `quiz_from:internal` and the `mixed` start count. No tap counter was
      added for the choices.

- **The owner's preview can send the quiz** (`sendable()` and `ownerSend` in
  `app/q/[code]/quiz-client.tsx`). In the week to 2026-10-26, 82.2% of
  quizzes had their maker open `/q/<CODE>` as a preview, but only 13.6%
  tapped Send and 0.6 friends opened each quiz. The preview was the one owner
  screen with no way to send the link: the intro offered only "Start the
  preview" and the result only "See results". Send, Copy and the platform
  row now sit under Start on the intro (Send a step down, `secondary`) and
  are the first thing after the note on the result (Send is the green
  button there). They send the plain `/q/<CODE>` with the panel's sentence
  (`ownerShareText`), never the taker's score line.
  - Counted under a fourth `QuizShareBy`, **`preview`**, not `owner`, so the
    panel's row keeps meaning the panel. `npm run stats` prints
    `preview share` / `preview copy` / `preview social` against `owner
    opened`. Read it beside `owner share` and `opened per quiz`, a week after
    deploy.
  - The quiz page still makes one `reportQuizShare` call and one
    `reportQuizCopy` call. `by` is chosen from `view.owner`, which is the
    server's answer, and `tests/pulse.test.ts` / `tests/social-share.test.ts`
    were updated to pin that shape.

- **An album link plays** (`getAlbumWithTracks` in `lib/spotify.ts`,
  `PlayableLink` in `lib/spotify-link.ts`, `playableFor` in
  `lib/playlist-cache.ts`). `playlist_invalid:album` — the split added on
  2026-09-30 to find out whether albums were worth building — read 245 in the
  week to 2026-10-24, the only refusal the app could choose to lift, with
  "not a playlist link" recovering 52.8%, the lowest row. The classifier
  captures an album's id as it does a playlist's, every form sends it, the
  Android share sheet lands it on `/`, and `loadPlaylist` loads it through
  the same cache, budgets, cooldown and stale grace, under its own key
  (`album:v1:<id>`; a playlist's key is byte for byte unchanged, so nothing
  cold-starts). `GET /albums/{id}` carries the first fifty tracks, so an
  ordinary album is one upstream call; a box set follows `/albums/{id}/tracks`
  fifty at a time to the playlist's 500 ceiling. Every track takes the
  album's name, art, date and compilation flag from the album object (the
  simplified track carries none of them, nor a popularity).
  - An album Spotify has no album for is `album_not_found`: deterministic, the
    fifth `PLAYLIST_REFUSAL_CODES` member, under the `wrong_link` help and
    never the `private` one, because an album has no "make it public".
    `invalid_playlist_url` now says "playlist or album link".
    `playlist_link_album` is gone, with its entry on `/share/unsupported` and
    the guide's "album links fail" bullet (the album moved to the spellings
    that work, with the one thing it cannot do: the order game).
  - The setup memory remembers an album like a playlist: a playable ref is a
    playlist's bare id — the stored format is unchanged — or `album:<id>`
    (`playableRefOf` / `isPlayableRef` / `playableUrlOf` in
    `lib/playlist-ref.ts`), and the recent chips, the restored link and the
    recheck's "open it" address all go through it.
  - `/game` hides the "Album +1" award row when every track in the game
    shares one album; the reveal still names it.
  - Counted: `playlist_album:loaded` on every album load that played (hit or
    miss, every caller, never the page's own recheck) and
    `playlist_refused:album_not_found`; `album` left `PLAYLIST_INVALID_KINDS`.
    `npm run stats` prints `album links: played · not on Spotify · refused
    before albums could play` under the refusals, the last from the legacy
    key so a window across the deploy reads as one story.
  - Not yet in `lib/changelog.ts`: the player-facing entry goes in with the
    next version cut, which rolls this Unreleased block up.
  - Known gaps: an album's tracks share one release year, so the
    put-them-in-order game refuses it (`order_too_few_dated`) — honest, not a
    bug; a Taste Quiz from an album draws its decoys from a one-artist pool,
    so the same-artist tier does most of the work; a short link cached as
    `{kind: "album"}` before this release carried no id and is followed once
    more rather than loaded.

- **A nudge for a host who is alone, and the mode × players cross to read
  it by** (`lib/solo-nudge.ts`, `solo_nudge:<shown|tapped|started>`,
  `game_mode_players:*`, `game_end_mode_players:*`,
  `game_left_mode_players:*`). In the week to 2026-10-24, 68% of games that
  said how many were playing said one, and those played out 11.9% of the time
  against 38.5% for a room of three or four; 4,134 of that week's round 1–2
  leaves had no points on the board and 460 did. The guess game cannot be
  played alone — the host judges, and alone there is nobody to judge — while
  "put them in order" scores a one-player game from the screen and fetches
  no clip. So under the roster, when exactly one name is typed on the guess
  game, a row in the Mixed nudge's shape says so and offers the order game;
  a tap switches the play style (the pill row shows it) and nothing else.
  The hero copy is untouched: it is the sentence Google sends 89% of
  first-time hosts for.
  - Counted like the Mixed nudge, through `/api/pulse` and GA4's
    `solo_nudge`: `shown` once per page load, `tapped` once, and `started`
    for an order game begun after the tap. Printed under "Solo nudge on
    setup".
  - The cross is what makes the read honest: `game_mode_players:<mode>:<band>`
    on the start and the same join on the end and leave beacons, written
    only when the page sent both halves, one command more on each. `npm run
    stats` prints "How games ended, by how they were played and how many were
    playing" with a one-player and a room column per mode — `order 1` against
    `party 1` is whether the game a solo host is sent to keeps them, which the
    mode table and the players table could not say apart. Read with
    `--since 2026-10-25`.
  - What it decides: `order 1` playing out well above `party 1` says a solo
    visitor plays when the game lets them, and the first-visit work is a
    solo path; the two level says they are looking, not playing, and the
    work is the landing. Neither is built on this read.

- **Put them in order, on every phone** (`lib/order-phone.ts`,
  `components/order-phone.tsx`, `lib/use-card-drag.ts`). With a buzzer room
  ("Play on phones" beside the order game on `/`), `/order` deals each round to
  the Durable Object without years (`host:order:deal`, via `orderCardsFor`);
  phones arrange with the drag pulled out of the host screen and send
  `order:lock`, re-sendable until the reveal. The host page grades every seat
  (`gradeArrangement`: full order 3, oldest card 1, every scorer scores) and
  sends `host:order:reveal`; points land on the scoreboard by name. Order frames
  and `RoomSnapshot.order` go only to sockets that joined with
  `caps: ["order"]`, because the old phone reducer had no `default` and crashed
  on an unknown frame (`reduce` has one now). Worker deployed ahead of the app.
  - Counted: `order_phone:<all|some|none>` and
    `order_phone_verdict:<exact|oldest|none>` via the `order_phone` pulse;
    phone rounds still send `order_round` (the room's best answer, no
    `arranged`). Printed under "Order rounds".
  - Known gaps: no per-player score correction on the phone screen; a lock
    that arrives after the host has graded counts as not locked; the join form
    still says "the host's screen shows who buzzed first".

- **A loaded playlist is kept a week, and served past its 24h when Spotify
  cannot be asked** (`lib/playlist-cache.ts`, `STALE_GRACE_SECONDS`). From
  2026-10-07 the site ran ~5,000 games a day against the 2,000-load daily
  ceiling, and on 2026-10-08 the misses came to exactly 2,000 — the gate shut
  that evening. Freshness is unchanged (`freshUntil`, 24h; 1h sampled); the key
  now lives six days longer, and a copy past its freshness is served without a
  call while the cooldown, the spent flag or the warning flag is up, and as the
  fallback when a refresh is refused for any reason but a 404. Otherwise it is
  refreshed. Entries from before carry no `freshUntil` and stay fresh for their
  own TTL, so `CACHE_VERSION` stays `v1`. Storage: ~48KB × ~1,100 entries a day.
  - Counted: `playlist:stats:<day>:stale` (also in `hit`) and `:refreshed`
    (also in `miss` — the misses a longer TTL would have saved, the number to
    decide that on). `npm run stats` prints both under the cache table;
    `getCacheStats()` returns them and now reads its five keys in one `mget`.
- **"I made it public — try again" under a private-playlist refusal**
  (`recheckOffer` in `lib/playlist-help.ts`, `PrivateRecheck` in
  `components/setup-assist.tsx`, `LoadOptions.recheck`). That refusal
  recovered 18.4% of the time on ~460 pages a day, and part of why was ours:
  the help line said to make the playlist public and try again, while the page
  replayed the refusal for an identical link and the server replayed its 404
  for ten minutes. The button goes past both — the server only for a 404 at
  least 15s old, so it cannot become a burst; Start still replays. Beside it,
  "Open it in Spotify" links `open.spotify.com/playlist/<id>`, which a phone
  hands to the app. Bilingual; single-playlist form only.
  - Counted: `playlist_recheck:<found|missing|other>`, printed under "After a
    refusal on setup".
- **Where a first-time host came from** (`lib/arrival.ts`,
  `new_host_from:<arrival>`). The 2026-10-07 step — games ×3.5, first-time
  hosts ×3, sustained — had nothing in KV to explain it. A device's first game
  now carries its referrer reduced to one of a closed set (google, bing, yahoo,
  duckduckgo, naver, facebook, instagram, threads, x, line, reddit, youtube,
  tiktok, chatgpt, perplexity, external, internal, none); the referrer itself
  never leaves the module. `npm run stats` prints it under the host-number
  histogram. One extra command on ~40% of starts.

- **Put them in order: drag the cards, and the reveal marks them**
  (`app/order/page.tsx`, rules in `lib/order-game.ts`: `moveCard`, `dropSlot`,
  `readArrangement`). Face down, a card is picked up anywhere and dragged by
  finger, mouse or pen — pointer events, no library — or moved with the arrow
  keys; each card keeps its dealt letter while it moves. At the reveal every
  card is marked against the slot the room had put it in (`yours #3`), with
  "N of 4 in the right place · oldest ✓/✗" under the list. A one-player game
  (65% of games on 2026-10-11) is scored from the screen — the same +3 for
  the full order and +1 for the oldest — and is shown the outcome rather than
  buttons to award itself; a room keeps the host's two award rows, because the
  screen holds one order and only the room knows whose it was. 69% of
  revealed rounds that day came back "nobody", which is why the answer now
  goes on the screen.
  - Counted: `order_arranged:<moved|untouched>:<verdict>` beside
    `order_round:*`, and `arranged` on GA4's `order_round_resolved`.
    `npm run stats` prints both rows under the order line.

### Changed

- **The prose under the form is shorter.**
  - "What is GuessSong?" is one paragraph.
  - The four FAQ answers are each one or two sentences and fold under their
    questions (`<details>`). They are still in the HTML and still the same
    `FAQS` the FAQPage JSON-LD reads.
  - The guides list is titles only.
  - None of it was removed outright: 88% of first-time hosts arrive from
    Google, and this is most of the page's indexable text.

### Removed

- **The "play online" fake door** (`lib/remote-door.ts`, the link under the
  Mixed and Taste Quiz links on `/`), two weeks after it went up. It asked
  whether online rooms should be built, and the answer is no: from
  2026-10-10 to 2026-10-24 it was shown 109,115 times and tapped 510
  (0.5%), 16–67 taps a day with no rise, against the 3.6% bar agreed when it
  went up (the Mixed nudge's rate, which is shown only to a host with three
  names typed). Buzzer games — the hosts who already put a phone in every
  player's hand — were 1.9% of games in the same window, Mixed 71 a week.
  Recorded under "Rejected and still rejected" in `docs/decisions.md`. A door
  that stays up after the question is settled is a promise, so it comes down
  rather than being left as a link to nowhere.
  - Gone with it: `reportRemoteDoor`, the `remote_door` pulse kind and GA4
    event, `recordRemoteDoor` and the `remote_door:*` key family, the
    `.remote-door` styles, and `tests/remote-door.test.ts`. The counters
    already written stay readable for their 30 days and print under "Other
    counters" in `npm run stats` until they expire; nothing writes them now.

### Fixed

- **A "private" playlist that is public by now gets checked again by itself**
  (`lib/auto-recheck.ts`, `LoadOptions.automatic` in `lib/playlist-cache.ts`,
  `app/page.tsx` `runAutoRecheck`). Watched live for eleven hours on
  2026-10-16: 18 of 38 `playlist_not_found` refusals were already
  `public: true`, tracks and all, within seconds of the 404 we cached, and
  three times the server got a fresh 404 after the playlist had been seen
  public. Spotify's API lags a playlist being made public, and flaps 404/200
  while it does; it is not our ten-minute cache (loads landed 1–3 minutes after
  the refusal, through the button). Two of those hosts never asked again. The
  setup page now asks once more by itself, 30s after a private refusal
  (`recheck: "auto"`), at most once per link per page: held while the tab is hidden and dropped if it
  cannot go out within ten minutes, single-playlist form only, cancelled by the
  button or a Start that sends a request (not by a Start the page answers from
  memory — that host pressed the wrong button after fixing it), its answer
  dropped if the host has moved on, never after a recheck's own refusal, and
  replayed instead of sent upstream while Spotify is under pressure, cached 404
  or not. A check cancelled or dropped before it went out gives the link back
  its turn; one held back under pressure ends in "press the button", not
  silence. At most one extra Spotify call per
  refused link. **It only asks**: a found playlist replaces the refusal with
  "It's public now — press Start Game" (the playlist is cached by then, so that
  Start costs nothing upstream); it never starts a game, validates the form or
  counts a submission.
  - **"Still private" only when Spotify said so.** `/api/playlist` marks a
    recheck's 404 that the cache answered without asking Spotify
    (`replayed: true`, `isReplayedRecheck`); the page says "give Spotify a few
    more seconds" then, for the button as well as the automatic check.
  - The help line's first sentence is for the host who already made it public
    ("Just made it public? Spotify can take a minute to catch up"), `en` and
    `zh`, and promises nothing — it shows on every private refusal; the line
    under the buttons says what the last check did (`RecheckNote`), politely
    (`aria-live`), and names the button it means.
  - Counted: `playlist_autocheck:<outcome>`, apart from the button's
    `playlist_recheck:<outcome>`, and both gain `replayed`. Until now a press
    seconds after the refusal was counted `missing`, as if Spotify had said no.
    An automatic check is not counted in `playlist_refused:*`, and a recheck
    that loads an empty playlist counts `other`, not `found`. `npm run stats`
    says to read both from `--since 2026-10-17` when the window spans it, and
    `docs/viral-loop.md` has rows for the recovery and recheck lines.
  - Refusal recovery is per tab, not per page load (`parseRecovery` /
    `serializeRecovery`, `sessionStorage` for 30 minutes through
    `lib/host-session.ts`, dropped once recovered so the next refusal after
    Play Again still counts). A reload is how most hosts come back from the
    Spotify app; it used to count as a fresh page whose refusal never
    recovered, which is why "private or deleted" read 26% while ~68% of the
    watched playlists ended up loading.
  - Also removed a stray diff3 marker line left in this file by 2360eba.

- **`spreadByAlbum` repairs every back-to-back pair the list allows**
  (`lib/shuffle.ts`). The repair searched forward only, so a clash on the last
  track (~1 game in 2,000) stayed; and it kept a swap only if neither spot
  gained a neighbour, which with one album most of the list refused every
  useful swap and ended a pair worse than possible. It now tries partners
  after the clash, then before it, and keeps a swap that strictly lowers the
  same-album pairs around both spots. Both showed up as a flaky
  `tests/shuffle.test.ts`; the no-pair check now runs 5,000 times, not 300.
  Measured: 0 pairs in 200,000 deals of the fixture, worst case at its optimum
  of 5, all 60 tracks still open a game.

- **Shuffling: albums spread out, big playlists sampled fairly, Mixed keeps
  the better copy.** (`lib/shuffle.ts`, `lib/spotify.ts`,
  `lib/mixed-playlist.ts`)
  - `pickSpread` takes one track per album before a second from any, fair per
    album and uniform inside one, and `spreadByAlbum` spaces each album's
    tracks across the game, then repairs any back-to-back pair the list
    allows. Album identity is the cover URL, then name + primary artist.
    Single-playlist Start and the Mixed pool both use it.
  - A playlist over 500 tracks kept every page-0 track while sampling four
    other pages, so on 4,000 tracks the first 100 were ~10× as likely to be
    played. The head is thinned to the sampled pages' odds: no extra request,
    about 400 tracks sampled instead of 500.
  - Mixed dedupe kept whichever copy was submitted first, so a remaster or a
    compilation could stand in for the original and give the order game the
    wrong year (or drop the song). `preferVersion`: album over compilation,
    dated over undated, earlier over later.
  - Pass-the-phone Mixed in the order game pooled before dropping undated
    songs, which spent each player's quota and shortened the game. It pools
    from dated songs now.
  - `lib/quiz.ts` carried its own Fisher–Yates; it uses the shared one, and
    the random-comparator scan catches `(a, b) =>` and `function` forms.

### Known gaps

- The QR-room Mixed path still filters undated songs after the server pools
  them (`consumeRoomPool` does not know the play style, and the pool is
  consumed once). The order game from a QR room can come out short.
- `RECHECK_SPLIT_DAY` in `scripts/loop-stats.mjs` and the "since 2026-10-17"
  in `docs/viral-loop.md` and above name the day the recheck counters change
  meaning. They were written before the deploy: set them to the actual deploy
  day (UTC) when this ships, or a `--since` window mixes the two meanings.
- A screen reader may announce the refusal box's first recheck line as part
  of the alert; later lines are polite and atomic. Not checked with VoiceOver.
- Under Spotify pressure, an automatic recheck with nothing cached is answered
  `404 playlist_not_found` + `replayed: true` without asking Spotify. The setup
  page reads the mark; another client that ignores it would read "private", and
  the route logs it as a 404. A dedicated "not asked" code would be cleaner.
- `replayed: true` on a button recheck tells a caller who already has a private
  playlist's id that someone looked it up in the last 15 seconds. Accepted.
- Refusal-recovery's 30-minute carry runs from a tab's first refusal and is not
  extended by later ones; and an automatic check's fresh 404 restarts the 15s
  window, so a button press right after it is answered "not asked".

- **Who a game was for, and whether anyone scored, on every start, end and
  leave** (`lib/game-players.ts`). The largest pile in `npm run stats` is games
  left at rounds 1–2, mostly first-time hosts and heaviest on a starter
  playlist (30.6% of starter games gone by round 2, 45% of all round 1–2
  leaves in the week to 2026-10-10). That reads either as one person trying the
  site or as a party the first rounds lost, which call for opposite work, and
  neither the host kind nor the source could tell them apart.
  - `game_players:<p1|p2|p3_4|p5_plus>` on the start, from the same count GA4's
    `player_count` gets (`recordHostedStart` now takes it from all three
    callers); `game_end_players:<band>:<end>` and
    `game_left_players:<band>:<r0|r1_2|r3_plus>` from the scoreboard on
    `/game` and `/order`.
  - `game_end_scored:<scored|unscored>:<end>` and
    `game_left_scored:<s>:<band>`: whether any award had landed. Scores only go
    up, so this is "the host pressed an award at least once".
  - Both are optional on the wire and dropped when unknown, like the source and
    the mode: a page from before this counts exactly as it did. `npm run stats`
    prints two new tables beside the by-source and by-mode ones.
  - Verified on the local production build: an End Game after one award sent
    `players: "p3_4", scored: "scored"`; a one-player game left from the
    waiting screen sent `players: "p1", scored: "unscored"` on `pagehide`.

- **A "play online" fake door under Start** (`lib/remote-door.ts`). Online
  rooms — players in different places, each hearing the clip on their own
  phone — do not exist, and building them is a different product: a clip per
  listener against iTunes/Deezer, an autoplay unlock on every phone, an answer
  that would have to travel to the player without naming itself, and a host
  who can no longer hear the room they judge. So the question is asked before
  it is built. "Friends in different places? Play online →" sits under the
  Mixed and Taste Quiz links; tapped, it says the rooms are not built, that
  the tap was counted, and points at the Taste Quiz, the one thing that works
  at a distance today. No date is promised. Written in English and Traditional
  Chinese, chosen by device language (`useErrorLocale`), and drawn only after
  mount so it never switches language under the reader.
  - Counted as `remote_door:<shown|tapped>` through `/api/pulse`, both once per
    page load, and as GA4's `remote_door`. `npm run stats` prints it beside
    `game_mode:buzzer` and Mixed games. `shown` is every setup page load, so
    the rate is not comparable to the Mixed nudge's (which counts only pages
    with three names typed).
  - First read: a week after deploy, together with the first full week of
    `game_mode:*` from 1.21.0.

### Known gaps

- The door is a question with an expiry. Take it down once it has answered;
  left up, it reads as a promise.

## [1.21.0] - 2026-10-10

### Added

- **"Put them in order" — the party game that plays no audio** (`/order`,
  `app/order/page.tsx`, rules in `lib/order-game.ts`). Four songs from the
  playlist face up — title, artist, cover, album — and the room puts them in
  order of release year; the host reveals the years and awards
  `ORDER_EXACT_POINTS` (3) to whoever called the whole order and
  `ORDER_OLDEST_POINTS` (1) for the oldest song, one award of each per round.
  The host is the judge, as in the guess game. It exists because every round
  of the guess game is an upstream clip against two sources that throttle the
  deployment as one client, 44% of games in the week to 2026-10-09 never
  pressed Play, and the leave pile sat at rounds 1–2. Chosen under **How to
  play** on `/`, remembered with the setup (`RememberedSetup.playStyle`,
  `lib/setup-memory.ts`), and available on all three start paths — a single
  playlist, a Mixed pool, and a Mixed QR room — because `lib/room.ts` stores
  the whole stripped `Track` and the pool spreads it, so the date arrived with
  1.20.1 and nothing on that path had to change. `GameMode` gains `"order"`;
  the payload's track list is the deal's input, and `buildOrderRounds` is
  deterministic over it, so a reload deals the same game.
  - **Every card in a round has a different year, so a round has no ties.**
    `releaseYear` reads the first four characters of `releaseDate` (Spotify's
    precision is often `year`) and refuses anything before `ORDER_MIN_YEAR` or
    after next year — Spotify sends `0000` for some local files. The deal
    defers a same-year track to a later round (the `poolContributions`
    pattern) and keeps a last round down to `ORDER_MIN_ROUND_SIZE` (2); what
    could not be dealt is `leftover`, printed under the cards
    (`orderLeftoverLine`). A list that deals nothing is refused on the setup
    page as `order_too_few_dated` before anything is stored or counted — not
    in `isDeterministicPlaylistFailure`, since the same link plays the guess
    game.
  - **The page never imports `lib/preview-client.ts` and has no `<audio>`.**
    `tests/order-page.test.ts` reads the source for both, and
    `app/game/page.tsx` sends an `order` payload to `/order` with `replace`
    *before* `setTracks`, so its prefetch effect — keyed on `tracks.length` —
    can never spend a batch on a game that will not press Play
    (`tests/game-page.test.ts`). The clip-length pills and the buzzer toggle
    are hidden in this style, and `initialSetup` refuses to restore the
    buzzer beside it.
  - **Counted on both sides, with a denominator.** `game_mode:<mode>` rides
    on `game_started` for all three modes (until now KV could not tell a
    buzzer game from a party), `game_end_mode:<mode>:<end>` and
    `game_left_mode:<mode>:<band>` on the end and leave beacons, and
    `order_round:<exact|partial|none>` once per revealed round
    (`recordOrderRound`, `reportOrderRound`). `npm run stats` prints
    `Played as`, a by-mode outcome table, an `Order rounds` line, and takes
    order games out of the first-clip line's denominator. GA4 gets
    `order_round_resolved` and `game_mode` on `game_left`. Every tail is
    guarded in `parsePulse` and again in `lib/loop-stats.ts`.
  - **The phone layout is the guess game's**: `minmax(0, 1fr)` columns, the
    scoreboard as one sideways strip, every `:hover` behind `(hover: hover)`
    with a `transition: none` `:active`, safe-area padding on the overlay,
    the wake lock for the whole game, `pagehide` for the leave. The Game Over
    screen is the same screen — QR on a desktop, the Mixed link on a phone,
    Save Results with "Order by year" on the card. `tests/mobile.test.ts`
    now scans this sheet too.

- **Found in the pre-landing review and fixed before it shipped.** A QR room's
  pool is consumed by the request that fetches it, so the setup page now holds
  it (`roomPoolRef`) and a refused order start can be retried in either style
  instead of reading `room_already_started`. The style pill keeps a room that
  collects playlists when it turns the buzzer off. A card shows
  `displayTitle(name)` and no album until the reveal ("Remastered 2011", an
  album called "1989"). Compilation tracks are not dealt (`albumCompilation`,
  1.20.1). A list with no dates at all is `order_dates_pending` — our cache,
  not the playlist — rather than `order_too_few_dated`. `/game` now sends its
  mode with the end and leave beacons, so the by-mode table has a `party`
  column. On a short phone Next Round is sticky. `/order` no longer sends
  GA4's `round_completed`, which carries no mode.

### Changed

- **The setup page has a "How to play" row** — two pills, visible in both
  modes and not behind "Change ▾": a choice hidden in the settings is a
  choice nobody finds. The settings line reads "Order by year · 20 songs
  (5 rounds of 4)" in that style. The FAQ stays at four (the rich-result
  rule); the mode is named in the prose under the form instead.
- **`/about` has a "Put them in order" section**, and the round-ideas,
  rules-and-variants and no-clip guides each point to it where they already
  discuss guessing the year or a song with no clip.
- `recordHostedStart` takes the game's mode and passes it to the start
  beacon, so the beacon and the stored payload cannot disagree about which
  game started.

### Known gaps

- **The date is the album's.** Compilations are now skipped, but a remaster
  or a deluxe reissue released as a plain `album` still carries the
  reissue's year. The reveal shows the album name so the host can overrule.
- **GA4's `song_count` and `clip_duration` on an order game's
  `game_started` are approximate**: the first counts dated songs before the
  deal drops same-year ones, the second is a clip length nothing plays. KV's
  `game_mode:order` is the number to read.
- **A Mixed QR room kept through the style switch still acts as a buzzer
  room on its panel** (`components/room-panel.tsx` keys on `room.buzzer`):
  phones that scan in get a buzzer page for a game that has none, and
  turning the buzzer back on resets the room. Only reachable by opening a
  Mixed QR room with the buzzer on and then picking Put them in order.
- **A held room pool ignores a later Songs Per Player change**, and a
  friend who submits after the first attempt is told the room has started
  while the QR is still on screen. The pool cannot be read twice, so holding
  it is right; the panel should say it is fixed.
- **A rollback after hosts have order games open** sends a reload of
  `/order` to a 404; an order payload opened on `/game` plays as the guess
  game. Roll back off-peak.
- **Mixed's taste card is not offered from `/order`.** Its "most obscure"
  award needs the guess game's per-round attribution history, which this
  mode does not produce; Copy the Mix is there.
- **Four cards is fixed.** `ORDER_ROUND_SIZE` moves on the `order_round`
  distribution, not before it: a pile at `exact` is too easy, at `none` too
  hard. Host-configurable sizes are a settings pill away once there is a
  reason.
- **The game chrome is duplicated**, not shared: the top bar, scoreboard,
  Game Over overlay and their CSS exist in both pages. Extracting them from
  the 2,700-line guess page is its own change.
- **No `?mode=order` link.** `/about` and three guides (round ideas, rules and
  variants, songs with no clip) link to `/`, where the host still has to tap
  the pill; a deep link that preselects the style is not built.

## [1.20.1] - 2026-10-09

### Changed

- **Every track carries its album's release date.** `TRACK_PAGE_FIELDS` in
  `lib/spotify.ts` now asks for `album(release_date,release_date_precision)`
  and `convertSpotifyTrack` maps them to `Track.releaseDate` /
  `releaseDatePrecision`, both optional and *absent* rather than `undefined`
  when Spotify sent none, so the cached, stored and wire shapes agree on
  whether the key exists. `normalizeTrack` keeps a string date and drops any
  other type by omission. `album_type` comes along too, kept only as
  `albumCompilation: true` — a compilation's date is the compilation's, and
  the order game skips those tracks. The Mixed room path needs nothing: `lib/room.ts`
  stores the stripped `Track` whole and `poolContributions` spreads it.
- **`CACHE_VERSION` in `lib/playlist-cache.ts` stays at `v1`, on purpose.**
  Adding an optional field is not an incompatible shape. A bump would have
  turned the week's ~20k warm hits into cold loads at once — ~2,900 extra
  Spotify loads a day against a 2,000-a-day ceiling that the ~1,070 real
  misses already half fill — and the daily gate would have refused hosts
  from the first morning. Every entry lives at most `HIT_TTL_SECONDS`, so the
  cache upgrades itself through turnover within a day. That is why this is
  its own release: the mode that reads the field (1.21.0) must deploy at
  least 24h after this one, so no warm entry is still dateless when the mode
  first asks.

### Known gaps

- The date is the *album's*. Compilations are marked (`albumCompilation`)
  and the order game skips them, but a remaster or deluxe reissue released
  as a plain `album` still carries the reissue's year.

## [1.20.0] - 2026-10-03

### Added

- **My quizzes, an owner's dashboard with no account** (`/q/mine`). An owner
  could reach the last quiz they made through the `/quiz` panel and any other
  quiz only by its board URL, which nothing listed. The device already held
  the host tokens for its last `QUIZ_TOKENS_MAX` quizzes; the page sends them
  to the new `POST /api/quiz/mine` (≤ `QUIZ_MINE_MAX`, tokens in the body,
  never the URL) and draws a card per quiz: takers, mean, the top three,
  the last answer's time, days left, and "+N new" since the last visit
  (`guesssong_quiz_seen`, through `withStorage`). `getQuizSummaries` checks
  each token with `isQuizOwner` on its own row, so a stale entry is that row's
  `gone` or `not_host` rather than a 403 for the page. It returns only what
  the public ranking already shows, never the per-question rows. Fetched on
  open, Refresh and tab return, never on a timer: 30 per 10 min per address,
  each up to ten `hgetall`s. Counted as `quiz:owner_dashboard` (printed as
  `owner checks` in `npm run stats`), with `quiz_throttled:mine`. It lives
  under `/q` so the layout's `noindex` covers it; nothing under `app/quiz/`
  may carry one. Linked from the `/quiz` form and every board.
- **`npm run stats` takes a window** (`scripts/stats-window.mjs`):
  `--today`, `--week`, `--month`/`--all`, `<n>`/`--days <n>`, and
  `--since YYYY-MM-DD`, so a feature can be read from its release day. A
  7-day window that starts before a counter existed averages zeros into it:
  the first-clip row read 53% of games pressing Play that way on 2026-10-03,
  and 78% for the days after the release. The header now prints the range.

### Changed

- **`/quiz` has words a search can land on.** The page was a client form,
  so its indexable text was a heading and the field labels. A how-it-works
  list and four FAQs now sit under the form, from `lib/quiz-about.ts` in
  both languages. Like the form, they are prerendered in English and switch
  after mount, and the footer switches with them (`QuizAboutAndFooter`).
  JSON-LD (WebApplication, HowTo, FAQPage) is built from `QUIZ_ABOUT.en`, so
  the schema says what the prerendered page says. The title and description
  target "spotify playlist quiz" and "music taste quiz". `tests/quiz-mine.test.ts`
  pins every rule the copy states (10–50 questions, two options, a week,
  fifty takers) against the constants.
- **Every content page sets its own social card** (`lib/page-metadata.ts`).
  Next merges metadata shallowly. The five policy pages set no `openGraph`
  and so unfurled as the home page: url, title and card. `/about`, `/guides`,
  `/zh` and all fourteen guides set their own `openGraph`, which dropped the
  root image, and their `twitter` tags were the home page's English. Now
  `socialMetadata` always sets both blocks with the url and `/opengraph-image`,
  plus `zh_TW` on the Chinese half. `/quiz` sets the same fields inline.
  Guide `Article` JSON-LD gets the image too.
- **`/about`'s `<h1>` is its topic**, "How to Play the Guess the Song Game".
  It shared the homepage's brand-only h1. The wordmark is unchanged on screen;
  the homepage keeps its brand h1.
- **Guide descriptions are 160 characters or fewer.** All but one ran
  170–212 and were cut off mid-sentence in search results.
  `tests/guides.test.ts` now bounds them at 160 instead of 260.
- **The sitemap's dates are real.** Every entry was the build's own clock,
  which tells a crawler every page changed on every deploy. Each page now has
  its content date (policy pages from `POLICY_LAST_UPDATED_ISO`, `/guides`
  from its newest guide).
- `/quiz` is linked from the site footer (both languages) and from every
  guide's closing call to action; before, three pages linked to it.
- The starter playlists are copies held by the site owner's account. From
  1.18.0 they were third-party, and one had already been renamed by its owner.

### Fixed

- `/zh/privacy` and `/zh/terms` were Chinese text served as `lang="en"`.
  `ArticleShell` now scopes `zh-Hant-TW`, the way `/zh` does.
- `/share`, `/buzz`, `/j` and `/game` inherited the root's `index, follow`
  and a canonical naming the home page. They are already disallowed in
  `robots.ts`, but the pages contradicted that. Their layouts now set
  `noindex` and `canonical: null`.

### Known gaps

- The dashboard is per browser. An owner on a second device, or after iOS
  clears idle storage, sees nothing, by the same rule as the board. A
  cross-device private link was not built.
- `/quiz` is still one English-indexed URL. A Chinese `/zh/quiz` with its own
  hreflang pair would capture Chinese searches; the copy for it now exists in
  `QUIZ_ABOUT.zh`.
- The root `WebApplication` JSON-LD is still emitted on every page.

## [1.19.2] - 2026-10-03

### Fixed

- **A buzz the host's socket missed now stops the music.** The clip is paused
  by the `buzz` frame (`onBuzz` → `pauseClip`), and a buzz that landed while
  the host's socket was down never sent one: the rejoin's `state` replay put
  the winner's name on the host's screen while the song played on under it.
  Reported from a real game as "the name came up but the music didn't stop";
  a host on a phone drops the socket on every app switch and Wi-Fi blip.
  `stateMissedBuzz` (`lib/buzzer-round.ts`) now pauses on a replay whose
  snapshot is `locked` with a head the host has not seen, keyed by
  `floorKey` — the round key plus the head's `order`, which the room never
  reuses within a round — so a replay of the same head leaves music the host
  resumed after a wrong answer alone. `floorRef` in
  `components/buzzer-host-panel.tsx` holds the floor as of the last render;
  the socket hook calls the handler before it folds the message in. Only a
  snapshot overwrites it: "Try again" nulls the snapshot before the replay,
  and a floor reset there paused music the host had resumed (found in
  pre-landing review).
  Reproduced against a local Worker and production build with headless
  Chrome (host socket dropped, phone buzzes): before, the clip ran on for the
  whole window; after, it pauses on the rejoin, about a second later.

### Known gaps

- The pause lands on the rejoin, not on the press: nothing reaches a host
  whose socket is down. The reconnect backoff starts at 1s.
- `wrangler dev` never acknowledges a client-initiated close, so a socket the
  page closes itself sits in CLOSING and never reconnects. Seen only locally;
  the hook closes a socket itself only on unmount, where no reconnect is
  wanted. Unverified against the deployed Worker.

## [1.19.1] - 2026-10-01

### Added

- **Refusal recovery, per setup page load** (`lib/refusal-recovery.ts`).
  `playlist_refused:<code>` counts refusals on the server, retries and replays
  included, and said nothing about whether the host then played — 1,302 a
  week were private or deleted. Now `refusal_recovery:refused:<topic>` is
  counted the first time a page shows a permanent refusal and
  `refusal_recovery:recovered:<topic>` when that page then starts a game,
  with `refusal_recovery_via:<SetupSource>`. Keyed by help topic
  (`PLAYLIST_HELP_TOPIC_NAMES`, new in `lib/playlist-help.ts`), which is what
  the host was told and is browser-safe where `lib/loop-stats.ts` is not.
  Both catch sites on `/` go through `showFailure`; the credit is in
  `recordHostedStart`. GA4 `refusal_recovery`; a block in `npm run stats`.
  Verified on a local build: an invalid link sends
  `{"kind":"refusal_recovery","stage":"refused","topic":"wrong_link"}`.

### Fixed

- The `·` between the two links under Start dangled at the end of the first
  line on phones; hidden under 600px, where the links always wrap.

### Known gaps

- Per page load, not per host: a reload after a refusal is a second page.
  `/quiz` refusals are not counted here.

## [1.19.0] - 2026-10-01

Mixed is the loop arm that converts (`join_submitted` 21.6% in the week to
2026-10-01, several times any other arm) and about 1% of games, reached by a
text link under Start. This puts it in front of the hosts it fits.

### Added

- **Mixed nudge on the setup page** (`lib/mixed-nudge.ts`). Under the
  Single Playlist roster once `MIXED_NUDGE_MIN_PLAYERS` (3) names are typed,
  never with Buzzer Mode on (no roster) or already in Mixed. One tap is
  `chooseMode("mixed")`. Rendered at 390×844: absent at two names, shown at
  three, switches the card to Mixed.
- **`mixed_nudge:<shown|tapped|started>`** through `/api/pulse`
  (`parsePulse`, closed set), GA4 `mixed_nudge`, and a line in `npm run stats`
  after the Game Over taps. `shown` is once per page load; `started` is
  credited in `recordHostedStart` for a Mixed start after a tap on the same
  page, so it is a floor (a host who taps, leaves and comes back is not
  credited).

### Known gaps

- Names typed before the tap are not carried into the Mixed roster, which
  takes contributors instead; they are still there on "← Single playlist".
- Read it after a full week: `started ÷ tapped` is the number, and
  `Playlist came from … mixed` is what share of Mixed it brought.

## [1.18.0] - 2026-10-01

Batch two of the 2026-10-01 bug sweep, plus the first starter playlists.
Each fix carries a test that fails without it; fixes were made by four
worktree agents on top of 1.17.1 and merged here.

### Added

- **Starter playlists** (`lib/starter-playlists.ts`): Party Hits 2010–2026
  (`5xS3Gi0fA3Uo6RScucyct6`) and Reggaetón Viejo (`5omiLK2rcAPMJXVTLZJ9d9`).
  Both are third-party, by the owner's explicit choice, against the file's
  own-account default; the second was already retitled "LOS DE HOTMAIL" by
  its owner when added (contents still old-school reggaetón). Recorded beside
  the list and in CLAUDE.md.

### Fixed

- **A refresh that could not ask overwrote a year-long `found`**
  (`lib/preview-cache.ts` `resolveAndStore`): an `unavailable` re-resolution
  now leaves an existing record alone. A throttled `lookupItunes` now starts
  the iTunes cooldown like the search path.
- **Empty playlists were never cached** (`lib/playlist-cache.ts`): each
  retry spent a Spotify load and a daily-budget slot. Cached for
  `NOT_FOUND_TTL_SECONDS` and counted as a negative hit, like a 404.
- **`consumeRoomPool` stranded the room on a failed `mget`** (`lib/room.ts`):
  the claim is released and the error rethrown, as the empty-pool branch did.
- **Buzzer `host:open` lost during a reconnect**
  (`components/buzzer-host-panel.tsx`, `hostOpenWasLost` in
  `lib/buzzer-round.ts`): the host re-sends it when its own join's `state`
  shows the room idle while the game is playing or guessing.
- **Player's pressed latch outlived its round** (`components/buzzer-button.tsx`):
  keyed to `roundIndex` + `roundOpenedAt`; the label is `describeBuzzer` and
  no longer promises queueing to a player who cannot queue.
- **`room_expired` reconnect loop** (`lib/use-buzzer-socket.ts`): no reconnect
  is scheduled after the Worker says the room expired, and the error is kept;
  `reconnect()` still works.
- **Free replayed quiz hint** (`app/q/[code]/quiz-client.tsx`): both branches
  go through `hintCharge` in `lib/quiz.ts`.
- **Stacked trailing qualifiers** (`displayTitle` in `lib/quiz.ts`): stripped
  until stable, at most three passes, never to empty.
- **Mixed round history** (`closeRoundEntry` in `lib/round-history.ts`): one
  helper for `nextTrack` and `endGame`; entries carry `revealed`, the taste
  card ignores unrevealed rounds, End Game keeps a revealed round on screen.
  Skipped rounds still count in `summarizeRounds` and `round_completed`.
- **Final board collapsed on a short phone** (`.finished-overlay` scrolls
  vertically, `.final-scoreboard` has a 132px floor). Rendered at 375×667:
  board 2px before, 132px after; 390×844 and desktop unchanged.

### Known gaps

- After a quiz reload `heard` is not restored, so a heard-then-refused hint
  replay can still be refunded (needs `lib/quiz-progress.ts` to store it).
- A buzz dropped on a socket that reports open but is dead keeps that
  player's latch for the rest of the round; it clears at the next round.

## [1.17.1] - 2026-10-01

Batch one of a four-way read-only bug sweep (game flow, server and caches,
Taste Quiz, rooms and buzzer). Each fix carries a test that fails without it.

### Fixed

- **Single Playlist shuffle was biased toward the head of the playlist**
  (`app/page.tsx`). `sort(() => Math.random() - 0.5)` then `slice(0, n)`:
  simulated on V8, a 300-track playlist cut to 20 drew its first 50 tracks
  1.48× as often as it should and its last 50 0.54×. One Fisher-Yates now
  lives in `lib/shuffle.ts`, replacing the two private copies in
  `lib/spotify.ts` and `lib/mixed-playlist.ts`; `tests/shuffle.test.ts`
  checks uniformity and reads `app/`, `lib/`, `components/` for a random
  comparator.
- **Awards compared names exactly while the roster merge folded case**
  (`app/game/page.tsx`). A buzz from "amy" against the scoreboard's "Amy" was
  announced as +3, marked the round scored, and changed no score.
  `nameKey` / `scoreboardName` in `lib/game-session.ts` are now the one
  reading, used by `mergeRoomRoster` and all three award functions, which
  award the scoreboard's spelling or nothing.
- **Single mode accepted two players with one name**, and one tap scored both
  rows. `handleStart` refuses with the new `players_duplicate_name` before any
  request (`findDuplicateName`, same fold as the Mixed collector).
- **A Mixed room name race deleted the winner's tracks** (`lib/room.ts`). Both
  attempts wrote one `:t:<folded>` key before `hsetnx`, and the loser's
  cleanup `del` removed it: the winner stayed on the roster, absent from the
  pool. Tracks are keyed per attempt (`:t:<folded>:<tracksId>`, the id stored
  in the roster entry); slots from before the deploy read the old key.
- **Preview ids were keyed verbatim** (`lib/preview-cache.ts`). `id` is the
  one uncapped field on both preview routes and was written under
  `preview:id:` for up to a year. `previewCacheKey` now keys by id only for
  22 base62 characters and falls back to the query key otherwise.
- **A lost opening `expire` made a counter permanent** (`lib/kv.ts`). `incr`
  and `expire` are two commands; on `spotify:budget` a lost second one would
  refuse every new playlist until the key was deleted by hand.
  `shouldRearmExpiry` re-arms with `EXPIRE … NX` each time the count crosses a
  power of two — log₂(n) extra commands a window, swallowed on failure.
- **Quiz replays counted as completions** (`app/api/quiz/[code]/answer`).
  "See my result again" and a lost-reply resend re-POST one `submissionId`;
  the store replayed the row and the route bumped `quiz:completed`, the
  verdict and the length each time. The store marks a replay
  (`SubmittedAnswers.replayed`), the route counts nothing for it and strips
  the marker. The ~2026-10-06 quiz read should start after this deploy.

### Known gaps

- A real, uncached Spotify id can still be cached against the wrong title by
  a caller that sends both. Closing it needs the title in the key, which is a
  cold start of the whole preview cache (CLAUDE.md: the key is unversioned on
  purpose). Left until it is seen.
- Batch two shipped as 1.18.0.

## [1.17.0] - 2026-10-01

From the first full UTC day after 1.16.0: `Short links (spotify.link)` read 6
pasted, 6 `could not be reached`; `owner share` 21 taps of which only 3
opened a share sheet (most quiz makers are on a desktop); `owner copy` 9.

### Fixed

- **Short links resolved nowhere from production** (`lib/spotify-shortlink.ts`).
  Branch.io answers by User-Agent: Node's default `node` is treated as a
  browser and sent via `spotify.app.link` to a 200 "Launching Spotify" page,
  which `follow()` classified as `unavailable` — every time. Every hop now
  sends `SHORTLINK_USER_AGENT` (a declared bot UA, answered with one 307 to
  `open.spotify.com`), and a 200 `text/html` hop is read up to
  `INTERSTITIAL_MAX_BYTES` (64 KB) by `fromInterstitial`, resolving only when
  every music address on the page agrees. A page naming none (a dead link)
  stays `unavailable`, never `unusable`. Host allow-list, `redirect: "manual"`
  and the 3s deadline unchanged.

### Added

- **Platform links on the quiz** (`lib/social-share.ts`,
  `components/quiz-social-links.tsx`): LINE, Threads, X, Facebook, WhatsApp
  intent URLs on the owner panel, the board and the taker result, rendered
  only when `navigator.share` is missing (decided after mount). Counted by
  `reportQuizSocial` → GA4 `quiz_social_tapped` and
  `quiz_social:<owner|taker|board>:<platform>`, both tails closed.
- **Taker Copy link** on the result screen, reporting
  `quiz_copy:taker:<outcome>` — the row that was declared and never written.

### Changed

- The owner panel's Copy link is a solid secondary button (`.quiz-copy-btn`)
  instead of the dashed add-player outline nobody read as a button.

### Known gaps

- Whether Branch answers Vercel's egress the way it answers a laptop is
  unverified; the interstitial reader is the fallback. Read `Short links`
  after deploy — `resolved` should be most of it.
- Dead short links still count as `could not be reached`, deliberately.

## [1.16.0] - 2026-09-30

From the `npm run stats` read of 2026-09-29: 5,027 games, 56.5% repeat
hosts; 37.2% reached Game Over and 3,155 tabs closed mid-game; of 676 early
ends, 213 at round one and 113 at round two; 2,535 playlist links refused
(private 1,261, not a playlist 748, editorial 517); `game_over` 3 followed of
994 shown; 77 quizzes made, 19 owner share taps (17 of them `copied`), 37
opens. A code read the same day found that most of those could not be
explained by the counters, and that several were caused by the code itself.
Built as four parallel workstreams and merged here.

### Added

- **The setup page remembers the last game** (`lib/setup-memory.ts`, two
  localStorage keys, `guesssong_last_setup` and `guesssong_recent_playlists`).
  Restored in the mount effect, repaired field by field, written only at the
  three hosted starts. "Start fresh" forgets both keys and nothing else.
  Recent playlists are the last five that actually loaded, deduplicated by id.
- **`?mode=mixed`** opens `/` on Mixed Playlist Mode (`MIXED_SETUP_HREF` in
  `lib/setup-arrival.ts`, the one declaration). The phone Game Over screen
  links there instead of rendering the `game_over` QR.
- **Starter-playlist slot** (`lib/starter-playlists.ts`). Ships empty; nothing
  renders until the owner adds public playlists of their own.
- **Short links are followed on the server** (`lib/spotify-shortlink.ts`),
  for every `loadPlaylist` caller and the share target.
- **Three refusal codes that name the link**: `playlist_link_album`,
  `playlist_link_track`, `playlist_link_artist`, all deterministic; and
  `playlist_shortlink_unavailable`, which must never be.
- **Quiz owner preview.** The taker page recognises the owner by the host
  token in a header, grades the preview and writes nothing to the board.
- Counters: `game_end_round:0`, `game_end_host:*`, `game_end_early:*`,
  `game_end_screen:*`, `first_clip:*`, `game_left_round:*`,
  `game_left_host:*`, `game_over_tap:*`, `host_setup:*`,
  `playlist_invalid:*`, `playlist_shortlink:*`, `quiz:owner_opened`,
  `quiz:owner_completed`, `quiz_copy:*`, `quiz_share:board:*`, `quiz_from:*`.
  Reading rules in `docs/viral-loop.md` §5.

### Changed

- **One reading of a pasted link** (`lib/spotify-link.ts`). `parsePlaylistUrl`,
  the share target, `loadPlaylist` and all six forms go through it. Ids must be
  exactly 22 base62 characters on an `open.`/`play.spotify.com` host or a URI.
  The four room forms now accept `/intl-xx/` and legacy `/user/…` links and
  say why when they refuse; `/` and `/quiz` never gate on the link.
- **A rejected `play()` is no longer a playing clip.** Timers start on the
  element's `playing` event (`lib/clip-start.ts`, `lib/clip-clock.ts`); a
  refusal returns the host to Play with one line to tap again.
- **`unavailable` is not `absent` on screen**: its own copy and a Try again.
- **Silent upcoming tracks are dropped** once the batch prefetch says nothing
  has a clip (`dropSilentUpcoming`, `lib/track-queue.ts`), making the FAQ true.
- A refused link shows the matching help and a guide link
  (`lib/playlist-help.ts`); the editorial warning reads the id and is definite.
- The quiz panel comes back on a return visit; Copy is counted apart from
  Share; the clipboard gets the sentence; `/quiz`'s form is localized.
- `quiz:opened` no longer counts the result screen's Refresh or the owner.
- Privacy pages (both languages) describe the device-side setup memory.

### Fixed

- `/share/unsupported` sent artist sharers to "This Is" playlists, which are
  editorial and always refused; the guide said `spotify:playlist:` links fail.
- Zero-round games were filed under round one (`parsePulse` clamped to 1).

### Series that broke on this date

`quiz_share:owner:copied`, `quiz:opened`/`started`/`completed`, the verdict
bars and `quiz_len:completed:<n>` lose owners or copy taps; the ten-question
read planned for 2026-10-06 must compare days after 09-30 only.
`game_end_round:1` loses its zeros. `docs/viral-loop.md` has the detail.

### Known gaps

- `spotify.link`'s behaviour towards a datacentre address was not observable
  before deploy. Read `Short links` in `npm run stats`; a quarter or more
  `could not be reached` means the feature does nothing from production.
- The starter-playlist list is empty.
- Phone layouts (Game Over link, Retry row, recent chips, quiz panel) were
  checked by construction and by `tests/mobile.test.ts`, not on a device.
- The guide's `<h2>`s have no ids, so help links land at the top of the page.
- The four room forms' blocked links are in GA4 (`playlist_link_named`) only.
- New GA4 params need registering as event-scoped custom dimensions:
  `path`, `outcome`, `site`, `reason`, `host_kind`, `via`, `target`, `screen`,
  `silent_skipped`, `setup_source`, `viewer`, `quiz_from`, `surface`,
  `link_kind`, and `by` for `quiz_copy_tapped`.

## [1.15.0] - 2026-09-22

The first `npm run stats` read after the quiz's counters had a fortnight of
traffic under them, and the first with 60.7% repeat hosts. Five things it
could not answer, or answered plainly, are fixed here. The reading that
prompted them, for the record: 6,252 games in seven days; every loop arm
under 5% except the two link-shaped ones (`join_submitted` 31%,
`quiz_result` 13%); `share` at 0 followed of 44 shown, 0 of 94 since it
existed; 107 quizzes made and 59 opened; ten-question quizzes finished at
four times the rate of twenty; 952 replays of a cached 404 and no record of
what was dead; and 1,033 tabs on the Game Over screen against 6,252 starts,
with nothing in KV to say where the rest went. No new feature — every
change is either an instrument for a question the stats could not answer,
or the one-line answer the stats already gave.

### Changed

- **The Taste Quiz defaults to ten questions, not twenty.** `quiz_len` had a
  week of finishers per quiz by length: 0.4 at ten, 0.1 at twenty, 0.1 at
  fifty. A friend in a group chat finishes ten taps and drops out of twenty.
  The three presets and the typed field are unchanged
  (`QUIZ_DEFAULT_QUESTION_COUNT` in `types/quiz.ts`, mirrored in
  `scripts/loop-stats.mjs` for the length table's `default` tag).
  `docs/viral-loop.md` §7's own rule for this reading, applied once; the
  same row now says what to read if the ten-row's rate does not rise.
- **The result card prints the address as text; its QR is gone.** The
  `share` arm — a QR into the image, scanned out of whatever chat the
  picture landed in — was shown on 94 parties' cards over eleven weeks and
  followed 0 times, while the surfaces reached by tapping a link converted
  at 13–30%. D9's question is answered: the carrier, not the audience.
  `drawCardFooter` in `lib/result-image.ts` is synchronous now and draws no
  image; `loopQrDataUrl` takes its surface as a required argument, because
  the old `= "share"` default is exactly how the code would grow back.
  `share` stays in `LOOP_SURFACES` so a card saved before this still
  redirects and still counts a click — it is now the one arm allowed to
  show `followed` with no `shown`, and `docs/viral-loop.md` §6–7 say so.
  Nothing calls `reportLoopImpression("share")` any more; `recordCardImpression`
  and its comment block are gone from `app/game/page.tsx`.

### Added — three counters, all in KV, all in `npm run stats`

- **Where the games went.** `game_end:<played_out|ended_early>` and
  `game_end_round:<n>` (early ends only, capped at `GAME_ROUND_CEILING`
  = 20, the default song count), beaconed by `reportGameEnd` from the same
  once-per-game guard that fires GA4's `game_finished`. The stats print
  `Reached Game Over N xx% of games — played out · ended early` under
  `Repeat hosts`, then `the other N closed the tab mid-game`, then a round
  histogram for the early ends. The Game Over screen is where every
  host-side loop surface lives — the QR, the card, the install banner — so
  the difference between `Games started` and this line is the share of
  games the loop never had a chance at. Three floors and a subtraction;
  read the direction.
- **What the share sheet said.** `quiz_share:<owner|taker>:<outcome>`, the
  outcome being `lib/quiz-share.ts`'s verbatim (`shared` / `copied` /
  `dismissed` / `failed`). `reportQuizShare` in `lib/loop-client.ts` sends
  both the GA4 event and the beacon, and `components/quiz-panel.tsx` and the
  taker's result screen go through it rather than calling `trackEvent`
  themselves. The quiz block prints `owner share N xx% of quizzes tapped
  it — shared · copied · dismissed · failed`, and a `taker share` line when
  there is one. `opened ÷ created` read 0.6 with the only explanation in
  GA4's `quiz_share_tapped`; this splits "never tapped" from "sheet
  dismissed" from "sent and nobody opened it", which are three different
  fixes.
- **Why a playlist link was refused.** `playlist_refused:<code>` for the
  four refusals that will never change — `playlist_not_found`,
  `playlist_editorial`, `playlist_empty`, `invalid_playlist_url` — written
  by `loadPlaylist` in `lib/playlist-cache.ts` on the way out, so the party
  form, a Mixed room's submit and the quiz all count, and every replay from
  the negative cache counts too. Found while wiring it: **an editorial
  playlist is refused before the cache is read, so it was in no statistic
  at all** — the 952 replayed 404s never included a single one. The stats
  print `Playlist links refused — N that will never work: private or
  deleted · Spotify's own (editorial) · empty · not a playlist URL` under
  the cache table, with a line when editorial is a quarter or more. Which
  code dominates is a product question the hit rate could not ask.

`/api/pulse` accepts the two new event shapes (`game_finished`,
`quiz_shared`); every field is a key tail from a closed set and
`tests/pulse.test.ts` pins the rejections. `loopStatsKeys` names every new
key and `tests/loop-stats.test.ts` reads the script's source for a renderer
per prefix, so a counter added to the writer and not the script is a red
test rather than a number printed nowhere. `tests/playlist-cache.test.ts`
reads the refusal keys back from the in-process KV after driving each code.

### Known gaps

- **The two new beacons start at this deploy and do not backfill.**
  `Reached Game Over` and `owner share` read from zero on deploy day; a
  window straddling it reads low against `Games started` and `created`,
  which do not. Two weeks of both — about 2026-10-06 — before reading either
  against the numbers above. The ten-question default is the same: the
  length table's ten-row is honest from the same date.
- **Spotify-backed decoys are still deferred, though the trigger fired.**
  Verdicts piled at `soulmate` (10 of 15), which is D9's stated reopen
  condition. Not done, for two reasons written into `docs/viral-loop.md`
  §7: hints ran at 2.3 heard per completed quiz against an allowance of
  1.7, and at two options a hint is a whole point, so that bucket is
  flattered; and a harder quiz that is never sent (0.6 opens per quiz) is
  the wrong end to work on. Reopen once `per quiz` is above 1.
- **The closed-tab remainder has no round to read.** A game whose tab
  closed mid-party sends no end beacon by definition, so the round
  histogram describes only the hosts who pressed End Game. If the
  remainder stays the majority, the answer is to move what the loop wants
  to say into the game, not to instrument the exit further.
- **Nothing here changes `lib/analytics.ts`.** `quiz_share_tapped` and
  `game_finished` keep their GA4 shapes; the KV copies are additive.

## [1.14.0] - 2026-09-22

A host wrote in: "I can't start the game, it always gives an error and asks
me to restart." That is the crash screen — "The game stopped", "Start over" —
and it turned up on every attempt because the first thing Buzzer Mode did on
their phone was call a browser API their browser did not have. The setup page
became the crash screen the moment Buzzer Mode was switched on, `/game` did
the same in a buzzer game, and a player landing on `/buzz/<code>` never saw
the Join form. Party mode was untouched, which is why the funnel looked
healthy while the report said "always". Reproduced against production by
deleting the API from a headless Chrome; the same run showed a second cause
on the same screens (a browser that refuses storage), and the review that
followed found the third unguarded browser call on that path and rebuilt how
the buzzer room handles a phone that comes back under a new identity.

### Fixed

- **Buzzer Mode crashed every phone older than 2022, and every locked-down
  browser.** `getPersistentPlayerId()` in `lib/use-buzzer-socket.ts` called
  `crypto.randomUUID()` unguarded — absent on Safari/iOS before 15.4, Chrome
  before 92, Firefox before 95, Samsung Internet before 16 — inside the
  `useMemo` that runs on the hook's first render, so the `TypeError` reached
  `app/error.tsx`. The same function and the mount effects of the room panel
  and the join page read `window.localStorage` raw, which throws on the
  property access under Safari's "Block All Cookies" and in some webviews.
  `mintPlayerId()` now falls back to a v4 UUID from `getRandomValues` and
  then from `Math.random`, both the shape the Worker is handed, and every
  storage call on the buzzer surfaces goes through `lib/host-session.ts`
  (`readStored` / `writeStored` / `removeStored`); on such a device the seat
  lasts the page rather than the device, and the game plays.
- **A Worker URL the page may not open crashed the same way.** `new
  WebSocket(url)` was the third synchronously-throwing browser call on the
  connect path: a `ws://` from an https page is refused as mixed content, an
  unparseable value the same. `socketUrl()` upgrades `ws://` to `wss://` on
  an https page and the constructor sits in a `try` that reports the page's
  own `unreachable` code, with the operator's half (`NEXT_PUBLIC_BUZZER_WS_URL`)
  on the console.
- **The host's panels were silent when the room refused them.** Neither the
  room panel on `/` nor the game's host panel read the hook's error, so an
  expired room, a rejected token or an unreachable Worker was "Connecting…"
  or a connected count forever, every phone waiting for a clip that never
  opened. Both render it now, in the host's language and addressed to the
  host (`buzzerErrorMessage(…, "host")`), because the player's sentence for
  an ended room tells the host to ask the host.
- **A player refused after three failed connections had no way out.** The
  hook's give-up used to borrow the Worker's `room_expired` ("ask the host
  for a new one") for what is as often a captive portal or a dropped
  network; it is the page's own `no_answer` now, the hook keeps trying at
  its 30s ceiling instead of stopping (stopping ended the host's buzzer for
  the party after a seven-second blip, a reload being round one with the
  scores wiped), both host panels carry a Reconnect and the join page a Try
  again (`reconnect()`, a clean socket), and a refusal no longer flickers
  into a live buzzer for the round trip before the room answers.
- **The host's queue numbered two players "2." after a wrong answer.** The
  Worker numbered a buzz by the queue's length and did not renumber after a
  verdict shifted it; `order` is a per-round counter now (`buzzCount`), the
  arrival order the protocol promises, so the host's list and the
  `buzz_received.buzz_order` figure are honest.
- **A stored player id is validated before it is handed to the room.** A
  value that is not the v4 shape every id was ever minted in is minted over,
  and the Worker refuses an id that is a property of `Object.prototype` —
  `players["__proto__"]` was a truthy record for a player nothing could list,
  count or evict, whose buzz still locked the round.

### Added

- **A phone that comes back under a new identity gets its seat back.** A
  browser that keeps no storage mints a new player id on every page load, so
  a reload mid-room used to be refused by its own empty seat until the room's
  idle alarm, and every retry under a new name burned one of the room's
  twelve. `worker/src/buzzer-room.ts` hands a seat whose owner has no socket
  to a join under the same name — queue place and, on the host's screen,
  score included — under three rules: a connected owner is never displaced
  by a name; the seat remembers the id that opened it (`adoptedFrom`) and
  that id takes it back from any taker, the taker being told the name is
  taken, so two Alexes at one party sort themselves out in favour of the
  phone that was there first; and the host's seat (`hostPlayerId`) is taken
  by nothing but a join carrying the token, which takes it from anyone and
  leaves no opener behind — a guest who joined as "Host" while the host's
  socket was closed for the `/` → `/game` navigation locked the token holder
  out of their own room, and a reclaim that outranked the host's seat brought
  that back one reconnect later as an eviction ping-pong. A takeover that
  re-keys a queued buzz replays the whole queue to the room, because the
  host's screen advances its queue by matching the promoted entry.
  **The Worker deploy is manual (`docs/operations.md` §1) and must go out
  with this release**: a Next deploy without it leaves the reload refused as
  before.
- **On a Mixed·QR room, a re-submit after the "already submitted" flag is
  lost carries on to the buzzer.** The mailbox's 409 `room_name_taken` is,
  most often, its memory of this phone; the join page treats it as the 410 it
  already tolerated, counts it as `room_submission_failed:already_in`, and
  writes nothing — a genuine second Ann who is then refused at the socket
  gets the form back with her playlist still in it.
- **An honest error vocabulary for the buzzer.** `BUZZER_CLIENT_ERROR_CODES`
  (`not_configured`, `unreachable`, `no_answer`) for failures the page has
  before the Worker is reached, `BUZZER_HOST_ERROR_CODES` for the host's
  reading of a refusal whose player sentence is wrong on the host's screen,
  one `buzzerErrorMessage(error, locale, audience)` for every render site,
  all in `lib/error-messages.ts` with en and zh, pinned by
  `tests/error-messages.test.ts` so nothing the host's chair renders says
  "ask the host".

### Changed

- **`tests/helpers/storage.ts` is the one jsdom `localStorage` stub.** Four
  suites carried their own copy; the helper returns the backing map and
  offers `installThrowingStorage` and `installQuotaStorage` for the two ways
  a browser refuses. Each suite keeps its canary.
- **`tests/buzzer.test.ts` reads the source for the rules vitest cannot
  render**: no bare `localStorage` access anywhere under `app/`,
  `components/` or `lib/` (with a canary that the walk reaches the files it
  claims to), the `WebSocket` constructor inside its `try`, and the fallback
  chain, the storage degradation and the stored-id validation of
  `getPersistentPlayerId`. `worker/test/buzzer-room.test.ts` pins seat
  adoption, reclaim, chains of takeovers, the token's authority, the cap,
  and the queue replay.

### Known gaps

- **Liveness is a socket, not a heartbeat.** A phone that loses Wi-Fi
  without a close frame stays "connected" to the room until the TCP timeout,
  so the reload-into-your-own-seat repair is refused as taken in the most
  common way a phone drops. A client `ping` on an interval and a per-seat
  last-seen would let a same-name join take a seat whose holder has been
  silent longer than the interval.
- **A player id is still a broadcast identity, not a credential.** Anyone in
  the room can present another player's id and share their seat (rename it,
  buzz as them); the token protects the host and the rules above protect a
  seat from being *taken*, but not from being ridden. An opaque per-seat
  handle in the broadcast, with the join id kept server-side, is the fix.
- **A manual Reconnect is unpaced.** Each tap is three fresh attempts a
  second or two apart, against a join limiter shared by every phone on the
  venue's Wi-Fi; a player tapping as soon as the button reappears can keep
  the window spent. Carrying the backoff forward across manual attempts is
  the fix.
- **A reload is still round one with the scores wiped**, a landscape phone
  gets the desktop grid, `/j/[code]` and `/buzz/[code]` are in the system
  font, a dropped wake lock is not re-requested until the next hide/show,
  and the chip strip gives no sign of a fifth player — all as in 1.13.0.

## [1.13.0] - 2026-09-19

Most games are hosted from a phone, and the game page had never been measured
on one. On a 390×844 viewport the grid column was 435px wide — End Game half
a button, the scoreboard's numbers off screen, and `html, body { overflow:
hidden }` meaning nothing could be scrolled into view — the reveal ran to
807px in a 648px area so Next Track was below the fold every round, and the
first tap on the setup page zoomed it to 107% because the playlist field was
15px. None of it reproduced on a laptop. This release is the phone layout,
the three bugs, and a test file that reads the rules back out of the source.

### Fixed

- **The game ran 45px past the right edge of a phone.** `.game-layout`'s
  column was a bare `1fr`, which is `minmax(auto, 1fr)`, and `auto` let the
  column grow to the top bar's one-line contents (round badge, playlist name,
  End Game). It is `minmax(0, 1fr)` now in both the two-column and the
  stacked layout, with `min-width: 0` on `.top-bar` and `.playlist-name` so
  the name ellipsizes inside the row instead of the row growing to fit it.
- **Every field under 16px zoomed the page on iOS.** `.url-input` was 15px
  and `.player-input` 14px; iOS Safari zooms into a focused input with a
  smaller computed font-size and does not zoom back out. All three setup
  classes in `components/setup-chrome.tsx` are 16px now, and so is the
  clipboard-fallback `<textarea>` on the finished screen, which selects
  itself on focus. `tests/mobile.test.ts` pins the floor, the cascade order
  that lets `.count-input`'s 16px outrank `.pill`'s 14px, and the shadcn
  `Input`'s `text-base` that the join and quiz pages rely on.
- **`env(safe-area-inset-*)` was 0px on every phone.** The quiz shell had
  been padding by it for a release; without `viewport-fit=cover` the insets
  never resolve. `app/layout.tsx` sets `viewportFit: "cover"`, and because
  that lets every page run under the landscape notch, `app/globals.css` pads
  `body`'s sides by the insets once — outside `@layer`, since the game
  page's own `* { padding: 0 }` reset is unlayered and an unlayered rule
  beats any layered one. The quiz shell keeps only its top and bottom
  insets so the sides are not doubled; the fixed finished overlay pads for
  itself.
- **A long press on the blurred album art previewed the answer.** The blur
  is CSS; iOS's image callout shows the file as stored. `.album-img` takes
  no pointer events and no touch callout, and is `draggable={false}`.
- **`useScreenWakeLock` could orphan a sentinel.** Found by the coverage
  audit before it shipped: a tab hidden and shown inside the mount request's
  few milliseconds made both calls ask, and the cleanup released only the
  last one — the screen stayed on after Play Again. One request in flight at
  a time now, with the regression test.

### Added

- **A phone layout for `/game`**, under `@media (max-width: 768px)` in the
  page's stylesheet, that treats the host's phone as a remote control. The
  art is sized by the viewport's height (`clamp(180px, 42dvh, 340px)`, at
  most full width) while the room is guessing and collapses at the reveal to
  `clamp(140px, 27dvh, 240px)`, 18dvh under 700px tall, so the title, the
  picker and Next Track land on screen
  without a scroll — measured on 390×844, 375×667 and 412×915. The collapse
  is a cut, not a transition: animating width reflows the card every frame
  on top of the un-blur, and a phone GPU drops frames on both. The
  scoreboard is one row of chips, ranked left to right, scroll-snapped,
  scrolling sideways past four players; every control tapped once a round
  is at least 40px tall. The game's desktop layout is unchanged
  (`tests/mobile.test.ts` reads the phone block by matching its braces); on
  the setup page the pills grew to 40px and the remove button to 36px at
  every width, because those are tap targets on a phone and were 36px and
  32px.
- **`lib/wake-lock.ts` keeps the screen on for the whole game.** A phone left
  alone through a long guess locks, and a locked iPhone pauses the clip. The
  browser releases the lock whenever the tab is hidden and never hands it
  back, so the hook re-requests on `visibilitychange`; every failure is
  silent by design. Held through the final scores — that is the screen the
  room scans the QR off. `tests/wake-lock.test.ts` drives the hook under
  jsdom through every branch, the wake lock stubbed.
- **Pressed states for touch.** Every `:hover` on the setup and game
  surfaces, and on the footer, the outage notice and the install banner
  rendered under them, sits behind `@media (hover: hover)` — a tap applies
  `:hover` and leaves it applied until the next tap lands elsewhere — and
  every control has a `:active` carrying `transition: none`, so the press
  lands on touchstart rather than at the end of the base rule's ease. The platform's tap highlight
  is stripped on that basis, `touch-action: manipulation` stops two quick
  taps on Next Track reading as double-tap-to-zoom, and the game page
  refuses Android's pull-to-refresh (`overscroll-behavior-y: none`), which
  would have restarted the game at round one with the scores wiped.
- **The iOS home-screen title and status bar** (`appleWebApp`; the manifest's
  `display: standalone` was already what made it an app), and `themeColor`
  aligned to `public/manifest.json`'s `#111111`: Android painted the address
  bar green on a #111 page and dark once installed.

### Changed

- **Tests: 936 → 994.** `tests/mobile.test.ts` pins every rule above by
  reading the source, the way `tests/setup-pages.test.ts` does, including a
  brace-matched scan that names any `:hover` left outside `(hover: hover)`
  and any hovered control without a `:active`. `tests/wake-lock.test.ts` is
  the first test here to render a hook with `react-dom/client` under jsdom.
- `CLAUDE.md` gains "Phones are the host's screen": the six rules and why
  each fails with the desktop looking fine.

### Known gaps

- **A reload is still round one with the scores wiped.** The sessionStorage
  payload is the setup, not the progress; pull-to-refresh is refused now,
  but a webview evicting the tab or a mis-swiped back gesture still lands
  the host there. Persisting `currentIndex` and the scores is its own change.
- **A landscape phone gets the desktop grid** (every notched phone is over
  768px wide in landscape). The body-level side insets keep it out from
  under the camera, but the 300px sidebar and 24px paddings are the desktop's.
- **`/j/[code]` and `/buzz/[code]` are still in the system font** — the
  shadcn card, not the setup page's Bebas Neue and Outfit. Functional on a
  phone, off-brand.
- **A wake lock the platform drops while the page stays visible is not
  re-requested until the next hide/show.** `lib/wake-lock.ts` listens to
  `visibilitychange`, not to the sentinel's `release` event; a `release`
  listener that re-asks needs a backoff or it loops under battery saver.
- **The chip strip gives no sign that a fifth player is off screen.** The
  scrollbar is hidden and there is no edge fade; a mask would also fade a
  fourth chip that exactly fits. Needs an overflow-aware treatment.

## [1.12.2] - 2026-09-19

A host reported that the game "can't be played at all — I loaded a compatible
playlist but no players join", and that retrying changed nothing. The room
opened, the QR rendered, and every phone that scanned it crashed to "The game
stopped" the moment the player tapped Join Room — on phones that have not had
a browser update since early 2024, and never on the machine the feature was
tested from.

### Fixed

- **Join Room crashed every pre-2024 browser.** Production's
  `NEXT_PUBLIC_BUZZER_WS_URL` is `https://guesssong-buzzer.<subdomain>.workers.dev`
  (read out of the deployed chunk; the README, `.env.example` and the local
  `.env` comment all say `wss://`). `socketUrl()` in `lib/use-buzzer-socket.ts`
  handed that `https://…/rooms/<code>/ws` string straight to `new WebSocket()`.
  Chrome/Edge 125, Firefox 124 and Safari 17.3 fold `https` into `wss`
  inside the constructor themselves; everything older — an iPhone 8 or X on
  iOS 16, Samsung Internet below 27, an Android WebView below 125 inside
  LINE — throws `SyntaxError: The URL's scheme must be either 'ws' or 'wss'`
  from the constructor, inside the connect effect, and the route error
  boundary turns that into the crash screen. The host's own `POST …/rooms`
  went through `fetch`, which accepts `https://` everywhere, so the room
  opened and the QR rendered: the host read "Nobody has scanned yet" while
  every phone read "The game stopped". `socketUrl()` now folds `http(s)://`
  into `ws(s)://` (anchored on `://`, case-insensitive), and `httpOrigin()` in
  `lib/buzzer-client.ts` folds the other way with the same rule, so either
  spelling of the env var works on every browser that has a `WebSocket` at
  all. Verified against the live Worker: the exact URL the fold builds opens
  and returns a `state` snapshot.
- **The env var is read once, trimmed.** `buzzerWorkerUrl()` in
  `lib/buzzer-client.ts` is the one reader — `isBuzzerConfigured`,
  `httpOrigin` and `socketUrl` all go through it — and it trims and drops the
  trailing slash. A leading space pasted into the dashboard field defeated the
  scheme anchor without failing anything visible: the URL parser strips it, so
  a new browser connected and the host's POST succeeded, while the old
  constructor threw on it — the same crash back from one character. A blank
  value now hides the Buzzer Mode toggle instead of opening a room whose POST
  resolved to the page's own `/rooms`.

### Changed

- **Tests: 925 → 936.** `tests/buzzer.test.ts` pins `socketUrl()` against the
  production value, both README spellings in both cases, whitespace, the code's
  URL-encoding, and — through a stubbed `fetch` — that `createBuzzerRoom()`'s
  POST and `socketUrl()` name the same host for every spelling, secure and
  insecure. The new block's `afterEach` deletes the env var when it was unset
  rather than assigning `undefined`, which Node stores as the string
  `"undefined"` and `isBuzzerConfigured()` reads as configured.
- `docs/operations.md` gains "The host opened the room and nobody joined";
  README and `.env.example` say `https://` is accepted, and why the fold must
  stay even after the env var is tidied to `wss://`.

### Known gaps

- **`getPersistentPlayerId()` and `app/buzz/[code]/page.tsx` touch
  `window.localStorage` bare**, and the hook calls `crypto.randomUUID()`.
  Safari with "Block All Cookies" and some embedded webviews *throw* on the
  property access (the hazard `lib/game-storage.ts` exists for), and
  `crypto.randomUUID` is undefined on a non-secure LAN origin — both land a
  phone on the same crash screen at Join Room, and the host's room panel reads
  `localStorage` bare too. Pre-existing, outside this fix; the storage access
  should go through a guarded helper with an in-memory fallback.
- **A protocol-relative `//host` or backslashed `https:\\host` value** passes
  the host's `fetch` (the URL parser tolerates both) but misses the `://`
  anchor, so it reaches the old constructor un-folded. Nobody pastes those;
  documented rather than handled.
- **`new WebSocket(url)` is still unguarded** for a value with a fragment or
  an inner space, deliberately: every such value fails the host's own
  `fetch(…/rooms)` first (`room_open_failed` on the setup page), so no phone
  ever receives a code, and the boundary stays for the throw nobody predicted.
- `worker/src/index.ts` compares the `Upgrade` header case-sensitively;
  browsers send `websocket` lower-case, a proxy canonicalising to `WebSocket`
  would get a 426. Not seen in production.

## [1.12.1] - 2026-09-16

A player reported the Taste Quiz "listing a song as not in the playlist when
it is". It was: the decoy exclusion compared titles folded only for case and
whitespace, and Spotify spells the same song differently from
`lib/quiz-decoys.ts` often enough that 21 of the pool's 257 Chinese and Korean
titles never matched at all. Checking for the same class of bug found a second
one in Mixed Playlist Mode that had been there since the feature shipped.

### Fixed

- **A playlist song could be the quiz's wrong answer.** Spotify lists a
  mainland act's catalogue in Simplified Chinese where the pool is Traditional
  (Joker Xue's 演员/丑八怪/刚刚好/绅士, Mao Buyi's 像我这样的人, Zhou Shen's
  化身孤岛的鲸), closes a qualifier with a full-width bracket
  (光亮（大型紀錄片《紫禁城》主題歌）), spells a title with or without spaces and
  dots (Play我呸, 踩.腳.踏.車) or a curly apostrophe (God’s Menu), and titles
  nearly all K-pop in English (Spring Day, not 봄날). On the old code a
  Simplified Joker Xue playlist got 演員 as the decoy for 演员 — the same song,
  the other script. `titleKey` in `lib/quiz.ts` is now the one place a title
  becomes a key: qualifier strip (full-width brackets and dashes included) →
  NFKC → lowercase → Traditional→Simplified through `lib/cjk-fold.ts` → drop
  whitespace, punctuation and symbols. `songKey`, `bucketPool`, `pickDecoys`
  and `buildQuiz` all go through it. Pool entries gained `aka`, other titles
  Spotify lists the same recording under; they exclude too, and
  `displayDecoyTitle` shows whichever is in the real option's script. Fourteen
  K-pop entries were renamed to Spotify's English titles with the Hangul as
  `aka`; Play我呸, 踩.腳.踏.車 and 姊妹 (aka 姊妹 Jie Mei) corrected. Verified
  against the search API, one query per pool title.
- **`lib/cjk-fold.ts` is generated, and the generator closes the table.**
  OpenCC's raw character tables chain 麼→么→幺 (么 is also listed as a variant
  of 幺), so a first cut keyed 怎麼了 and 怎么了 apart and reopened the bug for
  the most common word in the language. `scripts/gen-cjk-fold.mjs` chases
  every target to a fixpoint; `tests/cjk-fold.test.ts` asserts closure over all
  3,122 pairs. The table lands only in the `/api/quiz` server chunk (verified in
  the build) — by tree-shaking, so `lib/quiz.ts` must never reference
  `titleKey`/`bucketPool` at module scope.
- **Mixed Playlist Mode pooled a Mandopop room to one track per artist.**
  `fingerprint()` in `lib/mixed-playlist.ts` kept `[a-z0-9]` and nothing else,
  which took every Chinese, Japanese and Korean title to the empty string:
  eleven tracks from two contributors pooled to two, and every song by a
  natively credited act (告五人, 吳青峰) merged with every other. The key now
  keeps `\p{L}\p{N}` after NFKC. Silent since the feature shipped — a short
  pool is just a short game.
- **`TRAILING_DASH_QUALIFIER` was cubic** on a title of `x<spaces>-<spaces>y\nz`
  (1.2s at 3,000 characters; inherited from the regex it replaced). `[\s\S]*`
  makes the tail unconditional; the worst case is now the quadratic
  all-space shape the bracket rule shares.

### Changed

- **`foldText` folds an artist credit through the same Traditional→Simplified
  table** (case, whitespace and NFKC otherwise), so a playlist crediting
  周兴哲 reaches the pool's 周興哲 alias and the same-artist tier fires;
  `creditedArtists` keys the two scripts as one act, first spelling seen.
  `foldQuizName` (taker names, the store's hash field) is untouched and
  pinned so.
- `displayDecoyTitle` buckets the shown title, not the raw one, so a Hangul
  guest credit in a qualifier does not put 봄날 beside "Dynamite".
- `BucketedDecoy.script` is gone; the same-script tiers read `scripts`, every
  bucket one of the entry's titles lands in.
- **Tests: 894 → 925.** `tests/quiz.test.ts` drives the production pool
  against fourteen of Spotify's own spellings; `tests/cjk-fold.test.ts` is new;
  `tests/mixed-playlist.test.ts` pins that eleven Mandopop tracks pool to
  eleven.

### Known gaps

- **A Simplified playlist still gets Traditional decoy titles.** The
  exclusion is fixed; the display is not: a 演员 question shows 紳士 beside it.
  A mild script tell, not a wrong answer. Fixing it needs a
  Simplified→Traditional direction the table deliberately does not have, or
  a "playlist is Simplified" heuristic.
- **A playlist over `MAX_PLAYLIST_TRACKS` (500) is sampled**, so the
  exclusion set is the sample's. No code path in this release.
- **`fingerprint()` does not fold Traditional/Simplified** (演员 and 演員 pool
  as two tracks in a Mixed room) — deliberate, to keep the table off the
  setup page. And the setup page now ships a `\p{L}\p{N}` regex: a browser
  without Unicode property escapes (Firefox < 78, Safari < 11.1) throws inside
  the Mixed-mode Start handler and reads as `playlist_load_failed`.
- The `DecoyContext` literal is hand-built eleven times in `tests/quiz.test.ts`;
  one helper would stop it drifting from `buildQuiz`.
- The preview picker sends the full Spotify title (full-width qualifier
  included) to iTunes and Deezer; whether that costs a clip for titles like
  光亮（…主題歌） is unmeasured.

## [1.12.0] - 2026-09-15

The landing page had seven calls to action above the fold and a form that
put three modes, five clip lengths, six song-count controls, a buzzer toggle
and eight Start-button labels in front of every host — for a product where
`npm run stats` says 95% of games are one playlist, Mixed is 3.4% and the
quiz is 1.4% of what the page creates. This release cuts the page down to
the one thing it is for, gives the Taste Quiz its own page, and trims the
game screen and every loop surface to match. One rule throughout: a screen
asks one question; everything with a default goes behind one line.

### Changed

- **Landing page** (`app/page.tsx`). The mode pills are gone; the card opens
  on the single-playlist form. Mixed mode is a text link under Start and the
  quiz is a link to its own page. Clip length, song count and Buzzer Mode
  fold behind one summary line (`15s clips · 20 songs · Buzzer off — Change`).
  The Start button has three states — `Start Game →`, the spinner, disabled —
  and what it is waiting for is a status line under it, not a label on it;
  that ladder is `lib/start-status.ts` (with `MIXED_MIN_CONTRIBUTORS` and
  `SetupMode`), pinned by `tests/start-status.test.ts`. The hero is the
  wordmark, one tagline and a `中文` switch; the FAQ is four questions of two
  sentences; every helper paragraph is one sentence or gone.
- **The setup stylesheet is shared** (`components/setup-chrome.tsx`).
  The 400-line `<style>` block `RoomPanel`, `QuizPanel` and
  `MixedPlaylistCollector` quietly depended on now has a name and two
  callers (`/` and `/quiz`). It is a client module: rendered straight from a
  server component the whole string was serialised into the RSC payload as
  well as the HTML.
- **Install banner** (`components/install-banner.tsx`). Shown only to a
  device that has hosted a game (`getHostGameCount() >= 1`), as one row, under
  the card so its post-hydration arrival moves nothing the host is reading.
  The share-from-Spotify pitch appears only on Android, where the share
  target exists; elsewhere the line is "Open it from your home screen next
  time", and the no-prompt fallback says "Install it from your browser's
  menu" rather than naming a menu item that differs per browser.
- **Game page** (`app/game/page.tsx`). Reveal Answer is the one primary
  button during a round; Stop, Replay and the album-art hint are a compact
  row under it. The album (+1) and whose-playlist (+2) pickers are compact
  rows under the song picker. The three "No one" buttons are gone: pressing
  Next Track with nothing awarded is what nobody-got-it looks like, and in
  Buzzer Mode it still tells the room — `lib/round-outcome.ts`
  (`announcesNoScore`, tested) decides when, and `BuzzerHostPanel.resolve()`
  ignores a round the room never opened so a silent track no longer files
  the previous round's buzz count. Quit is gone; End Game is the one exit,
  and `game_finished` carries `ended_early` so completion rates stay
  readable. Play Again is the finished screen's one primary button.
- **Loop copy is declared once** (`lib/loop-links.ts`): `LOOP_CTA_LABEL`,
  `LOOP_FOOTER_LABEL` ("Made with GuessSong — host your own", keeping the
  imperative so the footer click series stays comparable) and
  `LOOP_QR_CAPTION`, replacing seven phrasings across seven files; the quiz
  result's own line is `makeYourOwn` in `lib/quiz-copy.ts`.
- **Copy trims** on the room panel, the pass-the-phone collector, the quiz
  panel and board, `/j`, `/buzz` and `/about` (nine feature cards to four,
  one Play link, one GitHub link).
- **The "What's new" overlay loads on first tap** (`components/changelog-dialog.tsx`,
  `lib/changelog-ui.ts`). The footer button used to pull every bilingual
  release note into each page's first load — the largest non-framework
  chunk on the site. First Load JS: `/` 164 → 147 kB, `/quiz` 124 kB.
  Both lazy chunks (this and `QuizPanel`) fail soft — a line under the
  button, or the quiz link as plain text — rather than routing a tab from
  before a deploy to the crash screen; the quiz panel shows "Making your
  link…" until it lands, so a re-enabled button never sits over an empty
  space.
- **Tap targets and contrast.** `.text-link` has a 32px hit area and a
  focus ring; the Start status line, mode links and language switch are
  13px `#999`; the compact scoring chips and clip buttons are 32–36px tall;
  End Game on phones is 11px with real padding.

### Added

- **`/quiz`** (`app/quiz/page.tsx`, `app/quiz/quiz-create.tsx`): the Taste
  Quiz's own page — static, self-canonical, in the sitemap, `QuizPanel`
  loaded on demand. `QUIZ_SETUP_HREF` is `/quiz`; `/about` and `/zh` link
  through it; `/r/quiz_result` lands on `/quiz?ref=quiz_result` directly
  (`lib/loop-redirect.ts`), and `quiz_created` carries `arrived_from` so the
  warm arm's conversion is still measured now that it is a quiz, not a
  hosted game. The old `/?mode=quiz` and `/?ref=quiz_result` spellings are
  redirected by `next.config.js` `redirects()` before any HTML is served,
  with the mount-effect redirect in `app/page.tsx` as the fallback.
- **Tests: 816 → 894** across `tests/start-status.test.ts`,
  `tests/round-outcome.test.ts`, `tests/result-image.test.ts`,
  `tests/setup-pages.test.ts` (source pins for every `.tsx` invariant the
  split rests on) and extensions to the arrival, loop-redirect, loop-links,
  guides, site-policy and quiz suites.

### Fixed

- **The expired-quiz screen sent "Make your own quiz" to the party form.**
  `app/q/[code]/quiz-client.tsx` now links `QUIZ_SETUP_HREF`.
- **`parseLastQuiz` accepted any non-empty string as a code** before it went
  into the board href; it now enforces `CODE_SHAPE` like `parseQuizTokens`.
- The settings toggle's `aria-controls` no longer names a panel that is not
  rendered while collapsed.

### Known gaps

- ~~**Quiz creation may drop.**~~ The quiz went from a pill to a text link and
  its own page; read `created` in `npm run stats` two weeks after this
  deploy before deciding whether it needs more prominence. Its conversion
  now reads on `quiz_created.arrived_from` in GA4; `game_started.arrived_from
  = "quiz_result"` is the same person weeks later. **Answered 2026-09-22, the
  other way:** `created` read 107 in the week after this deploy against 3 in
  the fortnight before it. A page of its own was worth eight pills. What did
  not follow was the sending — 0.6 opens per quiz — which is what 1.15.0
  instruments.
- **Two GA4 series break at this deploy:** `game_finished` now includes
  abandoned games (`ended_early` separates them) and the footer surfaces'
  copy changed (the KV click counters keep their names).
- **The suite cannot reach the runtime flows** — Mixed·QR, a buzzer round
  with nothing awarded, creating a quiz on a phone; the manual plan is in
  `~/.gstack/projects/Waynting-GuessSong/*-feat-simplify-ui-ship-test-plan-*.md`.
- **`endGame()` does not send the buzzer room a reveal** (pre-existing).
- **In Buzzer Mode the room stays open while the host works the bonus
  rows.** "No one" used to lock the phones the instant the answer went up;
  now the lock goes out with Next Track, so a buzz that lands during scoring
  makes `announcesNoScore` false and that round gets neither a reveal nor a
  `buzz_round_resolved` — the "nobody knew it" instrument undercounts by
  exactly those rounds. A product call on whether Reveal Answer should lock
  the room when no buzz is pending.
- **Simplification follow-ups skipped:** a shared `PlaylistUrlField`, a
  `SetupShell`, merging `lib/setup-arrival.ts`'s three exports, deduping the
  test helpers, and importing `SpotifyIcon`/`WaveformBg` on `/about` and
  `/zh` from `setup-chrome`.

## [1.11.0] - 2026-09-14

Two changes from the first owner who shared a quiz, the same evening 1.10.0
went out. The card their link drew in the chat was the home page's — the
party-game title over the party-game picture, their name nowhere — and, once
in, they wanted each tap to say right or wrong rather than a list at the end.
`docs/decisions.md` D9 carries both amendments.

### Fixed

- **The quiz link unfurled as the home page** (`app/q/[code]/page.tsx`).
  A nested `generateMetadata` inherits every top-level key it does not set,
  and `alternates` was one of them: the page shipped with the root layout's
  `<link rel="canonical" href="https://www.guessong.app">` and its hreflang
  set, and Facebook resolves a canonical before it reads a card. Confirmed
  on production with `curl`: right `og:title`, wrong `rel=canonical`. The
  found branch now sets a self-canonical and `openGraph.url` from the peek's
  canonical code (`peekQuiz` returns `code`); the fallback branch sets
  `alternates: { canonical: null }` and a quiz-shaped card (`ogFallbackTitle`
  / `ogFallbackDescription` in `lib/quiz-copy.ts`) rather than the party's.
  `app/q/layout.tsx` drops the inherited canonical for the board too.
- **`/q` was disallowed in `app/robots.ts`**, which kept the unfurlers that
  honour robots.txt — Facebook, X — from reading the card at all. Removed;
  `app/q/layout.tsx` applies `noindex` to every `/q/*` page instead, which is
  the control that says "do not list this" while letting an unfurler read
  it. `tests/site-policy.test.ts` now asserts `/q` is *not* in the list and
  that the layout carries the noindex.

### Added

- **A per-quiz card image** (`app/q/[code]/opengraph-image.tsx`): wordmark,
  "Music taste quiz" / 「音樂品味測驗」, the question naming the owner in the
  owner's language, the count under it at a size a chat thumbnail keeps
  (with the playlist's name in front when there is no owner), the rule as a
  pill. Bounded three ways the edge header cannot be — a malformed code and
  a refused render (`quiz:card`, 60 per 10 min, counted as
  `quiz_throttled:card`) are sent to the static site card, a non-canonical
  spelling to the canonical URL (the page does the same) — and the CJK font
  is fetched by the route itself so its outcome can choose the header:
  `next/og`'s own loader fails soft into boxes under the day-long header. This reverses 1.10.0's "the card reuses the static
  image" and the test that pinned it: that decision was about a `ƒ` render
  paid once per unfurler per share, and the route now sets its own
  lower-case `cache-control: public, max-age=0, s-maxage=86400` (60 for a
  quiz that could not be read) so Vercel's edge renders a quiz's card once
  per region per day. `ImageResponse`'s default `immutable, max-age`
  cached it only in a browser, which an unfurler is not; the key is
  lower-case because `Headers` would *append* a capitalised twin to the
  default rather than replace it. Han glyphs are Noto Sans TC, fetched by
  the route itself, subset to the card's text (first written as `next/og`'s
  own fallback; moved into the route in review so the fetch's outcome can
  choose the header), ~140ms a warm render locally; no emoji, each is a
  fetch. Words come from `quizCardCopy` in
  `lib/quiz-copy.ts`, where the suite can reach them. Route table: `ƒ`,
  deliberately; the five build-time images are still `○` / `●`.
  `tests/quiz-unfurl.test.ts` rewritten to pin the self-canonical, the
  `canonical: null` fallback, the absence of `images` in the page's
  metadata (the file convention supplies it and outranks config), the
  header's key and the order of its two lengths, and the no-emoji rule.
- **The verdict on every tap** (`app/q/[code]/quiz-client.tsx`,
  `POST /api/quiz/[code]/check`, `checkQuizAnswer` in `lib/quiz-store.ts`).
  A tap locks the question (`locked` ref for a second finger in the same
  frame, `disabled` after the render), fills the half white, and `reveal()`
  asks the server for that question's answer against the pick; the real
  song goes green with ✓, a wrong pick red with ✗, the seam says
  `revealRight` / `revealWrong`, the progress bar's segment takes the
  colour, and the next question slides in after `REVEAL_MS` (1100). The key
  still never arrives unasked: it is handed over one question at a time,
  for a pick, and the route records nothing — the board is one `hsetnx`
  from the sheet, as before. A check that fails (offline, 429, past
  `CHECK_TIMEOUT_MS` via `AbortSignal.timeout` where present) costs the
  verdict only: the question advances after `FILL_MS` and the sheet is
  graded at the end, so nothing stalls on a round trip. The last question
  advances the same way, straight into grading. The advance timer calls
  `next()` through an `advance` ref re-pointed every render, because the
  closure it was scheduled with predates the tap it is advancing past — on
  the last question that sent a sheet with a `-1` in it (422).
  `tests/quiz-store.test.ts` covers the store; `tests/quiz-routes.test.ts`
  drives the route, its counters and its limiter.
- **`revealed` in `lib/quiz-progress.ts`.** The verdicts shown so far, `-1`
  where none, saved with the rest of the progress so a reload mid-dwell or
  Back shows an answered question locked with its verdict and a Next
  button (`parked` in the client — answered, nothing pending, not
  grading). `parseQuizProgress` tolerates its absence (older entries);
  `fitsQuizProgress` refuses a verdict on an unanswered question, since
  this page never writes one. Hints are disabled once a question is
  answered.
- **`quiz:started`** (`recordQuizStage("started")` on the check for
  question zero) and **`quiz_throttled:check`**. `started` splits
  `opened → completed` into the intro's drop and the quiz's — one number
  before; `npm run stats` prints it with `of opens` and adds `of starts`
  to the completed row, and `docs/viral-loop.md` §5 and §7 say how to read
  both. `QUIZ_CHECK_LIMIT` is 600 per 10 minutes — per question, sized to
  twelve takers through fifty or thirty through twenty behind one address —
  and a refusal is silent on the phone by design, which is why it is
  counted.

### Changed

- **The result screen no longer folds an answer list under the board.**
  Every question said right or wrong as it was answered; the score is the
  end. `reviewTitle` / `reviewRight` / `reviewMissed` are gone from
  `lib/quiz-copy.ts`; `nextButton` is used for the first time (on a parked
  question). `AnswerQuizResponse.key` stays on the wire for older pages.
- **`.q-half.is-on` is white, not green.** Green now means "this is the
  song"; a chosen half waiting on its verdict must not look like one.

### Review, before push

Seven specialists, a red team and a coverage audit ran under `/ship`. What
changed because of them: the check route's out-of-range 400 became the
sheet's 422 `quiz_invalid_answers`; `CheckQuizResponse.correct` was dropped
(the page compares `pick === answer` itself, as it must for a restored
question); the seam's words and tone come from one ladder, and a question
answered whose verdict never came reads "answered — it counts at the end"
(`revealPending`) in a locked tone rather than the pending one; the pending
fill is a mid grey, not white; a wrong segment is a dark red, so the tally
does not depend on hue; a hint still in flight when the half is tapped is
no longer charged or played under the verdict; a lost verdict is
`quiz_check_lost` in GA4, bucketed by reason, since the server only ever
sees the refusals; `of starts` is documented as the ceiling it is
(`completed` counts replays); and 18 tests were added, including
`tests/quiz-reveal.test.ts`, which pins the client's guards by reading the
source.

### Known gaps

- **`quiz:started` began at this deploy.** A stats window straddling it
  reads `started` low against `opened`; wait a week before reading
  `of starts` against the length table.
- **`QUIZ_CHECK_LIMIT` is the largest single-address KV budget on the site**
  (600 × 2 commands per 10 min ≈ 173k a day). Kept knowingly; `refused:
  check` is the instrument, and lowering it is a product call about who
  gets no verdicts.
- **A devtools user can learn an answer from `check` and change theirs
  before submitting.** Same class as the throwaway-name cheat the store's
  header already concedes; the party-toy rule stands. If the board ever
  needs to be honest against that, the check would have to *record* the
  first pick — a hash per taker, its own TTL — which is what was rejected
  here.
- **The card image's non-Latin glyphs depend on Google Fonts at render
  time.** Han is fetched by the route itself, under a timeout; kana, Hangul,
  Thai, Cyrillic and emoji are left to `next/og`'s own untimed loader. A
  card that needed either and did not get it is held a minute at the edge
  rather than a day, and the `og:title` beside the picture still carries
  the name — but under a Google Fonts outage each such render runs to the
  function's own timeout, once a minute per region per quiz, bounded only
  by `quiz:card`. Bundling a subset font is the fix if `s-maxage=60` cards
  show up often in the logs.
- **`checkQuizAnswer` reads the whole hash per tap.** A per-instance memo of
  `{questions, expiresAt}` keyed by code (the token-cache pattern) would
  make a warm tap cost the limiter's `incr` alone; deferred until
  `refused: check` or the Upstash command count says it matters.
- **`/j` still unfurls as the home page**, for the same canonical reason.
  A room link is a QR nine times in ten, so it was left; the fix is the
  same three lines.

## [1.10.0] - 2026-09-14

The Taste Quiz was QA'd end to end on the day it merged — production build,
in-process KV, a real playlist, five takers, three viewports — and the report
(`.gstack/qa-reports/qa-report-taste-quiz-2026-09-14.md`, health 87/100)
found fifteen things, two of them high. Every one is fixed here, and the
feature's second set of counters ships alongside so the next fortnight of
real traffic is readable.

### Added

- **The quiz's length, hints, board opens and refusals reach KV**
  (`lib/loop-stats.ts`). The funnel had `created / opened / completed` and
  the verdict spread; nothing the 10–50 count, the rationed hint, the owner's
  board or the five limiters did was visible to `npm run stats`. Six
  counters, every key tail from a closed set and guarded at the writer:
  `quiz:board` (after the token check; a ceiling like `opened`),
  `quiz_len:<created|completed>:<n>` (finishers per quiz *per length* needs
  no `opened`), `quiz_clamped`, `quiz_locale:<en|zh>`, `quiz_hint:<found|
  absent|unavailable|refresh>`, `quiz_throttled:<route>`. `bump` now claims
  the liveness memo *before* the marker write so the new `Promise.all`
  recorders do not each pay for it. `scripts/loop-stats.mjs` renders all of
  it; `docs/viral-loop.md` §5–§7 say how to read it and §9 names the one
  drift the "Other counters" block cannot catch (a new key under a prefix a
  renderer already claims). `tests/quiz-routes.test.ts` drives the five
  routes against the in-process KV and reads the counters back — and pins
  its env to the Map, because it is the one test that would *pass* against
  production and inflate the numbers decisions are made from. GA4 gets
  `quiz_board_opened` as the cohort twin.
- **A fifth verdict, `guessing`** (`verdictFor`, 50–59%; en "Coin flip", zh
  「用猜的」). With two options chance is 50%, so "Total stranger" had
  covered the band a friend who half-knows the playlist most often lands
  in. `stranger` now means below chance. `QUIZ_VERDICTS` drives the KV keys
  and the reader, so the new bucket appears in `npm run stats` unasked.
- **`lib/quiz-progress.ts`** — a taker's in-progress state and finished
  submissions, per code, in localStorage, pruned by the quiz's own
  `expiresAt`, every access wrapped (the `storage_blocked` rule).
  `tests/quiz-progress.test.ts` covers round-trip, pruning, corrupt JSON
  and a throwing store.
- **`lib/setup-arrival.ts`** — `requestedSetupMode(query)`: `?mode=quiz`,
  and `?ref=quiz_result` (typed against `LoopSurface`, so a rename is a
  compile error), preselect the Taste Quiz tab and scroll the form into
  view; every other arrival is a no-op. `QUIZ_SETUP_HREF` is what `/zh` and
  `/about` link to.
- **`pickBoardTiles`** in `lib/quiz.ts` — "everyone knew" is 100%, "nobody
  could place" is 0%, each needs at least two takers who answered, first
  wins ties. The board page had rendered the *highest* rate as "everyone
  knew" and showed `1 of 2 got it` under that heading.

### Fixed

- **The loop's own call to action landed on the wrong mode** (QA #001,
  high). "Make one for your friends →" → `/r/quiz_result` → `/?ref=
  quiz_result` rendered Single Playlist, scrolled to the hero, the quiz tab
  three screens down and unmarked — on the one link the feature exists to
  measure. Now `lib/setup-arrival.ts`, above.
- **A taken name was refused after twenty questions** (#002, high). The
  intro already rendered every taker's name; `start()` now folds the typed
  name against the board and says so before Start. A taker who reloads
  after finishing gets their name pre-filled and "See my result again",
  which re-POSTs with the stored `submissionId` so the server *replays*
  the row — no second entry on the board. Typing your own stored name does
  the same.
- **Reload or the browser's Back button lost everything** (#005). Progress
  is saved on every change and restored to the same question; one history
  entry is pushed per question, so a phone's swipe-back is the previous
  question (through the same path as the in-page Back — round token bumped,
  clip stopped) and from question one returns to the intro with the answers
  kept. Back from the result screen leaves, as before.
- **Decoy artist spelling gave the answer away** (#003). Spotify credits
  most Mandopop acts romanised (`Ronghao Li`, `JJ Lin`) and a few natively
  (`那英`); `displayArtist` matched the *real option's* script per
  question, so `李榮浩` and `Ronghao Li` appeared in the same quiz and the
  native spelling was never the playlist's. A decoy by an act the playlist
  credits — under any spelling or alias — is now shown with the playlist's
  exact spelling (`creditedArtists`, a folded→first-seen map on
  `DecoyContext`); only an act absent from the playlist falls to the
  target-script rule. Verified on the QA playlist: one spelling per act
  across all twenty questions.
- **The quiz link unfurled without an image** (#004). A nested
  `generateMetadata`'s `openGraph` replaces the root's wholesale, which is
  how `/q/[code]` lost the 1200×630 card `/` ships. It reuses the static
  `/opengraph-image` (zero per-request cost; a per-quiz satori image would
  run per unfurler) with `twitter:card = summary_large_image`.
  `tests/quiz-unfurl.test.ts` pins the image and that nothing under `app/q`
  declares `runtime = "edge"`.
- **A hint whose clip could not start failed silently** (#007). `play()`
  rejecting refunds the hint and now says "The clip couldn't start — tap
  the hint again" in the seam; the element is also `load()`ed synchronously
  inside the tap, before the awaited fetch, so iOS has an unlocked element
  when the URL arrives.
- **Share and copy gave no feedback on failure** (#008) on the panel, the
  result screen and the board. `failed` now says so and points at the URL
  already rendered as text.
- **Touching the form after creating discarded the share panel** (#012).
  The panel stays until the next quiz is made or the mode is left; the
  button under it reads "Create a new link →". The owner name is
  snapshotted at creation so editing the field cannot rewrite the share
  sentence under a link already sent.
- **Neither leaderboard refreshed** (#009): a Refresh control on the board
  and on the result screen's ranking, one fetch per tap, disabled in
  flight, no polling. `quiz_board_opened` / `quiz_opened` fire once.
- **Smaller**: the five count pills fit one row at 375px (#011); the create
  error is `role="alert"` (#015); `/zh` has a native 品味鑒定 section and
  FAQ entry, `/about` a Taste Quiz section (#010); an unknown or expired
  code offers "Make one of your own →" instead of "Try again" (#014a); the
  board sets the tab title (#014b).

### Known gaps

- **The iOS first-tap hint is still unverified on a device.** The
  synchronous `load()` is the documented unlock; the message is the
  fallback if it is not enough.
- **`foldQuizName` is trim + lowercase.** Full-width and half-width
  spellings of the same name are two rows; the early check inherits that.
- **The verdict thresholds moved for the second time in a day.** `guessing`
  is a copy decision as much as a rule; `quiz_verdict:*` will say whether
  the bucket gets used.
- **Version 1.9.0's counters started at deploy and the 1.10.0 ones start
  now**; nothing here is readable before about 2026-10-01
  (`docs/viral-loop.md` §7).

## [1.9.0] - 2026-09-14

**Taste Quiz** — a playlist turned into a link. A friend opens it on their own
phone, answers 10–50 "which of these two songs is really in the playlist"
questions, gets a score and a verdict, and lands on a board of who knows the
owner best.

It is on the setup page as a third mode, but it is not a game mode. It is a
**loop surface**, and it was built because of what `npm run stats` said on
2026-09-14: 4,648 games and 58.2% repeat hosts, so retention is not the
problem; and of six loop surfaces the only one whose carrier leaves the party —
`share`, the QR printed into the result card — had converted **0 of 50**, ever.
Every other arm is a footer or a QR on a television. Nothing link-shaped had
been tried. The quiz is the first surface a friend reaches by *tapping a URL in
a group chat*, and the first off-site arm whose impression happens on a page of
ours — i.e. the first with an honest denominator. Whether a link converts where
a QR did not is the question it exists to answer; the quiz is the reason to
send one.

### Added

- **`lib/quiz.ts` — the rules, pure.** `buildQuiz` picks the tracks, chooses
  one decoy per question (`QUIZ_OPTION_COUNT - 1`) and shuffles the pair under
  an injected RNG (`seededRng`, mulberry32), so every taker gets the same quiz
  and a test can pin one. `gradeAnswers` is tolerant — a short, long or
  out-of-range list grades as wrong rather than throwing. `verdictFor` buckets
  the ratio into four labels at 90 / 75 / 60%; `hintAllowance` is one hint per
  ten questions; `sortScoreboard` ranks by score, then fewer hints, then
  arrival. `tests/quiz.test.ts` pins all of it, including the decoy tier order
  — asked for at three so the fall-through is visible, since at production's
  one only the first tier that has anything ever shows.
- **The question count is any integer from 10 to 50**, with 10 / 20 / 30 / 50
  as one-tap picks and a typed field beside them. The field runs on
  `lib/song-count.ts`'s state machine: every function there now takes a
  `CountControl` (`{presets, min, max}`, defaulting to the game's own), and
  `QUIZ_COUNT_CONTROL` in `lib/quiz.ts` hands it the quiz's bounds, so
  "reject a half-typed number per keystroke, clamp on blur" is written once
  and bounded twice. `tests/song-count.test.ts` pins that the bounds travel
  with the control and that the game's control is untouched.
- **`lib/quiz-decoys.ts` — the decoy pool, ~630 real songs across ~150
  artists** in four script buckets, the Traditional Chinese half first because
  that is where the hosts are. The bucket is *derived* from the strings by
  `scriptBucket`, not hand-tagged, so pool and playlist are bucketed by one
  rule. Decoys are chosen by tier: another song by the same artist, then by any
  artist in the playlist, then same script and similar popularity, then same
  script, then anything — and never a song that is in the playlist, matched on
  a qualifier-stripped title so "Hello - Live" excludes the pool's "Hello".
  `displayTitle` strips the same qualifiers from the real answer so " -
  Remastered 2011" is not a tell.
- **`lib/quiz-store.ts` — one Redis hash per quiz**, `quiz:v1:<CODE>`, six
  characters from the room alphabet (now exported from `types/room.ts`),
  7-day TTL (started at thirty; cut the same day, on the reasoning that a
  group-chat link is answered within days and a week keeps the live set
  small). `meta` and `q` are claimed with `hsetnx` on creation and the
  key is deleted if `expire` fails; each taker's row `s:<folded name>` is one
  `hsetnx` claim — a name is held once per quiz, and that claim never touches
  the TTL. The cap of 50 rows is advisory: a taker past it is graded and shown
  their score but not written. The answer key never leaves the server:
  `getQuizView` strips it, `submitQuizAnswers` grades against the stored copy.
  Which *option* a taker picked is not stored; which questions they got
  (`right`) rides on their row, for the owner's per-question rates.
- **`/q/[code]/board` — the owner's results page**, the shape of rikaido.me's
  results dashboard: how many took it, the mean, the full ranking, and per
  question the real song with how many got it. **Host-token gated**
  (`GET /api/quiz/[code]/board`, `x-host-token` header, 403 `quiz_not_host`
  otherwise)
  because the per-question rows name the answers, and a friend who reads them
  before playing has not played. The token is kept per code in
  `localStorage` by `lib/quiz-session.ts` (`rememberQuizToken`, capped at
  ten), so the page works only on the device that made the quiz — which,
  with no accounts, is the only "you" there is. Reached from the setup
  page's quiz panel ("See results"), and from "your last quiz".
- **Five routes**, each `enforceRateLimit` → handler → `errorResponse`:
  `POST /api/quiz` (through `loadPlaylist(url, "quiz-create")`, the feature's
  only Spotify-bearing step; a `SpotifyApiError` keeps 429 and is otherwise
  normalised to 422, as `lib/room.ts` does), `GET /api/quiz/[code]`, `POST
  /api/quiz/[code]/answer` (limit 60/10min, sized to the read limit — a class
  or office is one egress address), `GET /api/quiz/[code]/hint?q=N[&refresh=1]`
  and `GET /api/quiz/[code]/board` (`x-host-token` header, like the pool
  route). The hint route exists so the phone never names the right answer in a
  request — it resolves the stored track through `getPreview`, clamped through
  `clampPreviewField` so it lands on the same cache key the game page would
  write; `refresh=1`, on its own tighter limit, is the repair path the
  year-long positive cache needs, fired by the page after an `<audio>` error.
  `PlaylistLoadSource` gains `"quiz-create"`.
- **`/q/[code]`** — `page.tsx` is a server component whose `generateMetadata`
  reads `peekQuiz` (fail-soft, shape-checked before KV) so the unfurl in the
  chat says whose taste it is, in the owner's language; `quiz-client.tsx` is
  the taker's flow, Tailwind like `/j`, every string from
  `lib/quiz-copy.ts`'s bilingual table. Hints are fetched only on tap, refunded
  if the clip cannot be found or fails to play, free to replay. The result
  screen carries `<LoopCtaButton surface="quiz_result">`. `/q` joins
  `app/robots.ts`'s disallow list and the page is `noindex`.
- **Setup page: a third `SetupMode`, `"quiz"`.** Shares the playlist box,
  adds an owner name and a 5/10/15/20 pill row (not `lib/song-count.ts` — a
  pill row has none of the states that machine exists for), and ends in
  `components/quiz-panel.tsx`: link, Copy, Send (share sheet, clipboard
  fallback), QR. `lib/quiz-session.ts` remembers the last quiz in
  `localStorage` so "see who knows you best" survives closing the tab. **It
  never calls `recordHostedStart`** — a quiz is not a hosted party, and
  counting it would inflate the one number the loop is judged on.
- **Counters and events.** `quiz_result` in `LOOP_SURFACES`;
  `recordQuizStage("created" | "opened" | "completed")` and
  `recordQuizVerdict(bucket)` in `lib/loop-stats.ts`, written server-side by
  the routes (`opened` by the API, deliberately not by `generateMetadata`,
  which every unfurler fetches). `scripts/loop-stats.mjs` renders the funnel
  and the verdict spread. GA4: `quiz_created`, `quiz_opened`,
  `quiz_completed`, `quiz_share_tapped`, all bucketed.
- **Fourteen `AppErrorCode`s**, `quiz_too_few_tracks` with `{count}` (added to
  the placeholder allow-list in `tests/error-messages.test.ts`), none of them
  in `isDeterministicPlaylistFailure`.
- **`ApiErrorBody.params`.** `quiz_too_few_tracks` was the first
  server-originated code with a placeholder other than `{seconds}`, and the
  wire had nowhere to carry the value: the server filled its English `error`,
  the phone re-rendered the template from the code and printed the literal
  `{count}`. `errorResponse` now sends the params it filled with and
  `apiError` reads them back (numbers and strings only); `retryAfter` still
  owns `{seconds}`.
- **`lib/quiz-share.ts`** — share sheet then clipboard, one outcome
  vocabulary, for the three places a link or a score leaves the phone. Three
  hand-written copies had already drifted (one Copy button reported nothing
  when the clipboard was blocked).

### Changed

- **`next.config.js` pins `outputFileTracingRoot` to the project directory.**
  Next walks up looking for lockfiles and, on a machine with a stray
  `~/package-lock.json`, picked the home directory as the workspace root — a
  warning on every local build and the wrong tracing base for standalone
  output. Vercel was unaffected either way; local builds now say the same thing.
- **`ROOM_CODE_ALPHABET` moved from `lib/room.ts` to `types/room.ts`** so the
  quiz's six-character codes share the one alphabet, and `lib/room.ts`'s
  `timingSafeEqualStrings` is exported for the board's token check.

### Decided (see `docs/decisions.md` D9)

- **Two options, not four, and the three numbers that follow from it.** The
  first build showed four titles in a bordered list and read as a form. At two
  the screen *is* the two answers — one tap, the chosen half fills green, the
  next pair slides in — which is the interaction a cold visitor in a group
  chat will actually finish fifty of. Two options put chance at 50%, so:
  `QUIZ_MIN_QUESTIONS` is ten (a coin lands 7/10 17% of the time, 15/20 2%,
  35/50 0.3%); the lowest passing verdict is 60%, above chance, where 40% had
  been below it; and a hint is a whole point rather than a nudge, so the
  allowance is one per ten questions instead of one per five. The decoy tiers
  are unchanged and bite harder — with one decoy the first tier with anything
  decides the question, so most questions are "another song by the same
  artist".
- **The host side is bilingual where its output leaves the page.** The
  setup form stays English by the site's convention, but the panel that
  appears once the link exists, the sentence sent with it and the share-sheet
  title follow the device language — a Taiwanese host's share text was going
  into their LINE group in English while the page their friends opened
  rendered in Chinese.
- **No audio in the questions; a clip is a rationed hint.** Previews are the
  hottest path in the app and a quiz that played one per question would
  multiply that by the number of friends, with a throttled minute landing as a
  silent quiz on a cold visitor.
- **Decoys from a built-in pool, not a second Spotify call.** The trigger for
  upgrading them is the verdict distribution: a pile at `soulmate` means they
  are too easy to spot.
- **A KV record, not a stateless link.** `/q/<playlistId>?seed=` looked
  storage-free and was not: the playlist cache is 24h, so every active day of
  a quiz would be a cold Spotify load per quiz, the owner editing the playlist
  would change question three under a board comparing scores on different
  quizzes, and the board needs KV anyway.
- **Hints are rationed, not priced.** Half a point for a hinted answer makes
  "8.5 / 10" and invites a hint on every question; an allowance keeps guessing
  the default, which is what "guess first, then hear it" asked for.

### Fixed in review, before the first push

- **A padded code wrote a score into a phantom key.** `loadQuiz` trims and
  upper-cases the route segment; the answer write only upper-cased it, so
  `/api/quiz/%20ABCDEF/answer` read the real quiz and then `hsetnx`'d a row
  into `quiz:v1: ABCDEF` — a fresh hash no `expire` ever touches, i.e. an
  immortal orphan per whitespace variant, while the taker was told their score
  was recorded. Every write now keys off `quiz.meta.code`, and `quizKey` takes
  the canonical code only. Confirmed against the store before the fix;
  `tests/quiz-store.test.ts` pins it.
- **A hint resolving after "Next" played under the next question** — the same
  hazard `lib/round-token.ts` exists for. The quiz page now takes a token
  before the await and keeps the URL but drops the play when the question has
  moved on. A `play()` that rejects (iOS after an `await`) refunds the hint
  like an element `error` does.
- **All-digit codes were pruned first from the host's device.** Tokens were a
  code-keyed object and JavaScript enumerates integer-like keys first, so
  `"234567"` was always "the oldest". Now an array with a timestamp.
- **`right[]` was broadcast to every taker.** The public view and the answer
  response now carry `publicScore` rows; only the token-gated board has it.
- **A lost answer response locked the taker out behind their own name.** The
  row had landed, the reply had not, the page resent — and was told "someone
  has that name". The page now mints a `submissionId` per attempt and the
  store replays the row on a collision whose stored `sid` matches, including
  the case where the first `hsetnx` won a race it never heard about.
- **A hint refund forced a cache-bypassing refresh on a working URL.** The
  `play()` rejection from a lost tap gesture (iOS after an `await`) now refunds
  without marking the question for `refresh=1`; only a media failure does. A
  clip that already started is not refunded, and a `play()` aborted by Next
  gives the hint back without painting anything on the next question's card.
- **The decoy pool was keyed on native artist names Spotify never sends.**
  See the `lib/quiz-decoys.ts` bullet above; found by the red-team pass with
  one artist search per act.

### Known gaps

- **The answer key is inferable for many questions from the pool alone.** Every
  decoy comes from a fixed, open-source pool, so whenever the real track is
  not itself in `QUIZ_DECOY_POOL` the right option is the one title not in the
  pool. "The key never leaves the server" is a property of the wire, not of
  the game. The same upgrade trigger as below (a Spotify-backed decoy source)
  closes it.
- **The decoy pool is hand-written and its coverage is the quality ceiling.**
  A niche playlist gets popularity-matched decoys from the same script at best,
  and an obscure real track next to three well-known decoys is the odd one out.
  `quiz_verdict:*` is how that is measured; the fix, if the median sits at
  `soulmate`, is `artists/{id}/top-tracks` as a second budgeted entry point.
- **The results page is per-device.** A host who made the quiz on a laptop
  cannot open its board on their phone; the token is not synced anywhere,
  because there is nowhere to sync it to without an account. The public
  ranking on the quiz page is the fallback.
- **The hint count is the client's word.** There is no identity to attribute a
  hint fetch to, so `hintsUsed` is sent by the page and clamped to the
  allowance. It only breaks ties.
- **A taker who sees the answers can retake under another name.** Impossible
  to prevent without identity, and not pretended to.
- **Nothing measures the 60-day conversion in KV.** `game_started.arrived_from
  = "quiz_result"` is GA4 only; `recordGameStart` does not yet take a surface.
- **Four new GA4 params need registering on deploy day**: `question_count`,
  `correct`, `hints_used` and `by` exist on no earlier event, and registration
  as event-scoped custom dimensions is not retroactive. `verdict` is now shared
  between `buzz_round_resolved` and `quiz_completed` with disjoint value sets.
- **`quiz:opened` is a ceiling, not a floor.** It is bumped on every successful
  `GET /api/quiz/[code]`, and the page re-fetches on every mount, reload and
  Retry — so `completed ÷ opened` reads low. The other direction from every
  other counter in `docs/viral-loop.md`; read it as such.
- **`generateMetadata` spends one `hgetall` per page hit, unthrottled**, for a
  title from four scalar fields. Unfurlers pay it too. A `hget` on `meta`
  alone, or rendering the view server-side and handing it to the client, would
  halve the per-open command count; deferred until the counters say anyone is
  opening these.
- **The stats block has not rendered real numbers yet** — the counters start
  at deploy. Collect two weeks before reading them (`docs/viral-loop.md` §7).
- **Mixed-pool quizzes ("our group's taste") and a Game Over entry point** are
  deferred until the single-owner numbers arrive.

## [1.8.0] - 2026-08-30

AdSense refused the site a second time under **缺乏價值的內容** (Low value
content) — the same code as 2026-08-21, now with the 1.7.0 compliance work
already live. So compliance was never the gap.

What the live site actually looks like to a reviewer was measured rather than
assumed: 17 indexable URLs, guides rendering 1,130–1,480 words each, policy
pages linked from `components/site-footer.tsx` on every page, `ads.txt`
agreeing with `NEXT_PUBLIC_ADSENSE_CLIENT_ID`, canonicals and `Article`
JSON-LD present, nothing content-shaped in `app/robots.ts`. All of that is
fine and none of it was worth redoing.

The gap is **editorial volume**, and the benchmark that matters is the one for
tool and utility sites rather than for blogs: a tool site is expected to carry
its own supporting library, because a reviewer samples the tool page and will
not accept UI as the site. Eight articles sits below that band. Fourteen is
inside it.

### Added

- **Six guides, taking `lib/guides.ts` from eight to fourteen.** Each is
  1,045–1,373 words of source prose and declared once, as the module's header
  requires — the route, the `/guides` index, `app/sitemap.ts` and the sibling
  "read next" links all derive from the entry rather than being hand-synced.

  | Slug | Category |
  |---|---|
  | `guess-the-song-game-rules` | Playing |
  | `music-quiz-round-ideas` | Hosting |
  | `music-quiz-over-video-call` | Hosting |
  | `music-quiz-for-large-groups` | Hosting |
  | `songs-with-no-preview-clip` | Troubleshooting |
  | `music-quiz-licensing-and-previews` | Troubleshooting |

  Two of them are the ones this project can write and nobody else can.
  `songs-with-no-preview-clip` is `lib/preview-cache.ts`'s hazard list turned
  outward — the remaster suffix, the differently-credited artist, the rotated
  CDN URL, and the `absent`/`unavailable` collapse that marked a slice of the
  catalogue silent for a week — written for the host who sees one quiet track
  and assumes a bug. `music-quiz-over-video-call` is the audio problem stated
  properly: voice processing dismantles music by design, and network delay
  makes first-to-answer a measurement of connection quality, which retires the
  base game's central rule rather than merely inconveniencing it. That is what
  "information gain" has to mean here; eight more listicles would have been
  the thin filler the rejection is about.

### Changed

- **The eight existing guides' `related` arrays were rewired so every new
  article has an inbound link from an established one**, not only from its
  five siblings. `tests/guides.test.ts` asserts each guide has *an* inbound
  link, which the six would have satisfied by pointing at each other — and
  that is exactly the shape Google reaches last. The rewiring keeps the count
  at three per guide, so nothing about the rendered block changes.
- **`HOME_GUIDES` in `app/page.tsx` takes a fourth slot**, and the comment now
  says why: the homepage is the highest-authority page on the site and the
  only inbound link that reliably gets a new article crawled. The count was
  previously written into the comment beside it ("not all eight"), which went
  stale the moment a guide was added — it is stated as a rule now instead of a
  number.
- **`tests/guides.test.ts` now pins that list too.** Nothing covered it, and
  its `.filter(Boolean)` makes a typo indistinguishable from a deliberately
  retired guide: the card just stops rendering. That is the silent-drift class
  every other assertion in the file exists to catch, on the one link that gets
  a new article crawled. Read as source text, because the suite cannot import
  a `.tsx` module here — the same technique the "wires each page to its own
  slug" assertion already uses.

### Known gaps

- **The re-review is still filed by hand**, and this is the second time that
  has been the last mile. AdSense allows a limited number of appeals before
  the cooldown between them lengthens, so this one should not be spent early:
  the research is consistent that publishing and applying the same day is its
  own failure, and the 1.7.0 appeal was filed against pages Google had barely
  seen. Give the six articles two weeks to be crawled — confirm in Search
  Console that they are indexed, not merely submitted — and file after that.
- **A `site:guessong.app` query on 2026-08-30 returned only `/` and `/about`.**
  Search-API `site:` results are not authoritative and this is not proof the
  guides are unindexed, but it is the one signal that would explain a refusal
  of a site whose content is genuinely there. Search Console's Pages report is
  the instrument that answers it, and it is the thing to open before appealing
  again.
- **The tool page itself was left alone.** The tool-site guidance is explicit
  that reviewers sample it directly and that UI-only pages sink an application;
  `/` currently renders ~750 words plus an FAQ, which is adequate rather than
  strong. If a third refusal arrives with fourteen indexed guides behind it,
  the homepage is the next lever, not more articles.

## [1.7.5] - 2026-08-25

A player wrote in: *"it was playing the wrong audio for my playlist."*

Two independent causes, and neither is the one the report sounds like. The
clip and the answer card can disagree because the clip arrived late, or
because the clip was never the right recording in the first place.

### Fixed

- **A preview that resolves after the host has moved on no longer plays**
  (`app/game/page.tsx`). `playClip` captured `tracks[currentIndex]`, awaited
  `fetchPreview`, and then assigned `audio.src` and flipped the phase with no
  re-check — and the "Skip Track" button is rendered *by that very await*, 1500ms
  in. So a host who got bored of "Finding audio…" and skipped got round N's clip
  under round N+1's card, which is the report almost exactly. The generation
  counter behind the fix is `lib/round-token.ts` — in `lib/` because the suite
  reaches there and cannot import a `.tsx` module, and shaped so `begin()` hands
  back its own comparison rather than leaving a caller to write the second half
  of a two-step rule. Anything that comes back to a round that has moved on is
  dropped, though its answer is still cached, because that is keyed by track id. `handleAudioError`'s repair path had the
  same hole — its phase guard was read *before* the await.

  The round does not have to end for this to bite: "Reveal Answer" is rendered
  by the same loading state and only moves the phase, so the clip could start
  underneath an answer card the host had just put up, tearing the scoring
  buttons off screen. `playClip` has one caller, the waiting-phase Play button,
  so a resolution landing in any other phase is now refused outright. The
  repair path takes the same guard, and **Quit** now ends the round properly —
  quitting during "Finding audio…" used to leave the clip playing over the setup
  page with nothing able to stop it, because the element the pause went through
  had already been unmounted.

- **A tribute act is no longer counted as the artist it is imitating**
  (`lib/preview-cache.ts`). `artistMatches` tested whole-token containment, so
  `"Hello Adele Tribute"` read as Adele — and that credit is the *second* result
  the live iTunes API returns for "Hello Adele". A tribute recording carrying
  the exact title therefore landed in the strongest tier and won on running
  time. Credits are now split into the acts they name (`&`, `,`, `feat`, `with`,
  `x`, …) and one has to name every act the other does. `"Marshmello & Noah
  Cyrus"` still matches Marshmello; `"The Beatles"` still matches `"Beatles"`.
  Recorded as a known gap since 1.2.0.

- **A remaster keeps its own recording instead of being left to the clock.**
  Spotify stores `"Karma Police - Remastered 2011"`; iTunes returns the same
  recording as plain `"Karma Police"`. Exact comparison matched neither, the
  pick fell through to the artist tier, and running time alone cannot tell a
  remaster from the album track beside it — it resolved to *Lucky*. A
  qualifier-stripped title tier now sits between "same artist and title" and
  "same artist".

- **An artist-less lookup is held to the running time.** With no artist the
  query degrades to the bare title and the guarded follow-up is skipped as a
  duplicate, which quietly left the *unguarded* half as the only thing that ran:
  a title-only search taking upstream's best-ranked answer with nothing tying it
  to the request, cached as `found` for a year. It now demands the clock when
  the caller sent one, and is unchanged when they sent neither.

### Changed

- **Both preview routes clamp `track` and `artist`** (`PREVIEW_FIELD_MAX`, 300).
  The matching above is regex work on strings that arrive straight off the wire
  from an unauthenticated caller, and two of those regexes are super-linear on
  pathological input — 16k spaces measured at 141ms in a single credit split,
  once per candidate per tier. Spotify's own fields are far under the cap.
  Clamped by code point rather than `slice`, because half a surrogate pair makes
  `encodeURIComponent` throw and that throw is inside the batch's `Promise.all`.
- `pickCandidate` judges each candidate once and the tiers read the verdicts.
  The tier loop re-filters per tier and the same questions appear in several
  tiers, so upstream's strings were being re-parsed for answers that cannot
  change — up to ~150 redundant credit splits per track on the hottest path in
  the app. Behaviour is identical; `tests/preview.test.ts` covers the ordering.

### Known gaps

- **Entries written by the old picker are still served.** Positive results are
  held a year under an unversioned key, and `&refresh=1` re-confirms the stored
  `itunesTrackId` rather than re-picking, so this release reaches only tracks
  nobody has played yet. Worse for this particular bug: a wrong-but-playable URL
  never fires the `<audio>` error that triggers refresh at all. Re-picking them
  needs the picker-generation stamp described at `lib/preview-cache.ts:127`, and
  its admission budget, which is not built.
- **The round guard is tested; its wiring is not.** The rule moved to
  `lib/round-token.ts` for the reason `lib/room-poll.ts` and `lib/song-count.ts`
  did — the suite reaches `lib/` and cannot import a `.tsx` module — and
  `begin()` hands back its own comparison so the two halves cannot be written
  apart. What no test can still reach is whether the component *calls* it:
  `retireRound()` is the single teardown, but a fifth round-ending path that
  forgets it would fail silently.
- **CJK is one signal deep.** For 小幸運 / 田馥甄 the live API translates *both*
  the title and the credit, so running time is the only thing left and the
  correct track sits 768ms from a sibling. It picks correctly today because the
  right recording matches almost exactly, but nothing else is holding it up.

## [1.7.4] - 2026-08-24

A host wrote in: the site loads, they paste a playlist, they press Start, and
the page becomes

> Application error: a client-side exception has occurred while loading
> www.guessong.app (see the browser console for more information).

Chrome and Safari both. Several different public playlists. They read every
troubleshooting page on the site and found nothing, which is the part worth
sitting with — there was nothing to find, because the message names no cause,
offers no action, and its one instruction is to open a developer console.

`POST /api/playlist` was answering 200 with a valid track list throughout. The
failure was entirely on the client, and the reason it could take the whole page
down is that **`app/` had no error boundary anywhere in it**. Any throw, from
any component or effect, unmounted the tree and fell through to Next's default
screen. Nothing recorded it either: the first anyone heard was the email.

So this release does two things — removes the throws that were reachable on the
path from Start to `/game`, and makes sure the next one that is not reachable
today lands somewhere a host can act on.

### Fixed

- **The game payload is validated on the way out of sessionStorage**
  (`lib/game-session.ts`). `parseGamePayload` cast `d.tracks` with
  `as Track[]` — a blind cast, sitting in a module whose every other field goes
  through a guard. `app/game/page.tsx`'s preview-prefetch effect dereferences
  `t.artists[0]` on mount, so a single entry without an `artists` array was a
  `TypeError` inside an effect with no `try` of its own. Reproduced against the
  production build: it renders exactly the reported sentence.

  `normalizeTrack` now repairs what a game can play without and drops only what
  it cannot. `artists` becomes `[]` and `durationMs` becomes `0`; a track with
  no `id` or no `name` is dropped, because nothing can look up a clip for the
  first and there is no answer to reveal for the second. Players get the same
  treatment — a nameless entry is dropped rather than rendered as a blank
  scoreboard row. The repair-or-drop split is the rule `GAME_MODES` and
  `PLAYLIST_SOURCES` already follow, and for the same reason: a payload sitting
  in a host's sessionStorage at deploy time has to keep playing.

- **Every read and write of the payload is guarded** (`lib/game-storage.ts`,
  new). `sessionStorage` *throws* rather than returning null in a locked-down
  browser — Safari with "Block All Cookies", Chrome with site data disallowed,
  several embedded webviews — and it throws on the property access itself, so
  the `try` has to wrap the access and not just the call. `lib/host-session.ts`
  has documented this since it was written and guards everything it owns; the
  game payload was the one path that did not. `app/game/page.tsx:215` read the
  key bare inside a mount effect.

  `saveGameTo` / `loadGameFrom` / `clearGameFrom` take the store as an argument
  so `tests/game-storage.test.ts` can hand them one that throws, which is the
  case no browser on a developer's desk reproduces on demand.

- **A browser that refuses storage is no longer reported as a bad playlist**
  (`app/page.tsx`, `lib/error-messages.ts`). All three `setItem` call sites sat
  inside the same `try` as the playlist fetch, so a `SecurityError` there came
  out of `describeError` as `playlist_load_failed` — "Couldn't load that
  playlist". That is the same mistake as the message that used to tell
  throttled hosts to check their URL was public, and it produces the same
  behaviour: the host swaps playlists all evening, reads the help page, and
  gets nowhere. Exactly what the report describes.

  New code `storage_blocked` names the browser and says what to change.
  Deliberately *not* in `isDeterministicPlaylistFailure`: the same URL will work
  fine once the setting is changed, so the retry has to stay open.

### Added

- **`app/error.tsx` and `app/global-error.tsx`**, rendering
  `components/crash-screen.tsx`. The route boundary catches everything below the
  root layout; the global one catches the root layout itself and supplies its
  own `<html>`/`<body>`, so nothing it renders may depend on anything the layout
  would have loaded.

  The screen says the site broke rather than the playlist, offers **Start over**
  (clears the stored game, returns to setup — the recovery for the whole class
  of causes, since an unreadable payload is gone the moment it is dropped),
  **Try again** (`reset()`, for the transient half such as a chunk that failed
  to load once), a link to the issue tracker, and Next's error `digest` as a
  reference a bug report can quote. Bilingual through `lib/error-messages.ts`
  like every other player-facing string.

- **The `client_error` analytics event** (`lib/analytics.ts`), fired from the
  boundary and bucketed by which boundary caught it — `route` or `root`. No
  message, no stack, no digest: stack frames carry pasted playlist URLs and
  query strings into GA4, which is the cardinality-and-user-input rule the rest
  of that file already keeps. The digest goes to `console.error` on the device,
  which is where the person reading it already is.

- **The site notice now warns before it refuses** (`lib/service-notice.ts`,
  `lib/playlist-cache.ts`, `types/service-status.ts`,
  `components/service-notice.tsx`). 1.7.2 put a notice in front of the host, but
  only once the allowance was already spent — by which point the only thing left
  to tell them is to come back tomorrow.

  `GET /api/status` now answers with `approachingLimit` as well as `throttled`,
  and the notice has two states with two headlines. `warning` fires at
  `SPOTIFY_BUDGET_WARN_RATIO` (new, default `0.8`) of `SPOTIFY_MAX_LOADS_PER_DAY`
  and says the site still works, which is the whole point: a host reading it at
  eight o'clock can load their playlist while there is allowance for it, or pick
  one that is already cached. `blocked` is the existing refusal notice,
  unchanged.

  Three properties this had to have, all tested:

  - **It costs nothing extra.** `claimDailyBudget` already has the day's `used`
    in hand on every cold load, so the threshold is a conditional `set` on the
    crossing loads and nothing on the rest; `getSpotifyServiceStatus` reads the
    flag as one more key in the `mget` it already spends.
    `tests/playlist-cache.test.ts` counts the reads — summing 24 hourly buckets
    in the status route would have made the notice more expensive than the gate
    it reports on, which is the trap `DAILY_SPENT_KEY` was built to avoid one
    step earlier.
  - **A refusal outranks the warning it grew out of.** `throttled` and
    `approachingLimit` are never both true. "You are about to run out" tells
    someone who already has that the site still works.
  - **The two headlines are different sentences.** "New playlists aren't
    loading" is false during a warning, and a host who reads it walks away from
    a site that would have worked for them — strictly worse than staying quiet.
    Dismissal stays keyed by error code, so waving away `spotify_budget_low` at
    eight does not silence `spotify_daily_budget_spent` at ten.

### Documentation

- `CLAUDE.md` gains two sections: **A client-side throw must never be a dead
  end** (why the boundaries exist, and the three rules on the Start → `/game`
  path) and **The site notice warns before it refuses**.
- `README.md`: new **When the client throws** and **The site notice** sections;
  `/api/status` added to the route table, which had never listed it;
  `SPOTIFY_MAX_LOADS_PER_DAY` added to the environment table, which had never
  listed it either; test and file counts corrected (they said 17 files / 273
  cases against an actual 31 / 567).
- `.env.example`: the three Spotify budget knobs and
  `PREVIEW_MAX_LOOKUPS_PER_MINUTE` documented; dropped the note about "the 3
  built-in trial playlists", which have not existed since 1.5.0.

### Known gaps

- **The reported crash is fixed by construction, not by reproduction.** The
  malformed-track path was reproduced against the production build and produces
  the reported sentence exactly; the storage-blocked path was reproduced with
  `sessionStorage` overridden to throw. Which of the two that host hit is not
  known, and a third cause reaching the same screen is not ruled out — a chunk
  that fails to load mid-navigation would look identical. `client_error` is
  there so the next one is a number rather than an email. That the reporter had
  the same failure in Chrome *and* Safari is consistent with iOS, where both are
  WebKit, and no WebKit engine was available here to test against.
- **`app/error.tsx` cannot catch a throw during a server render**, and neither
  boundary catches an unhandled promise rejection. Neither is reachable on the
  path this release is about, but neither is impossible.
- **The warning threshold has never run against real traffic.** 0.8 of 2,000 is
  1,600 loads, and a normal day is ~2,152 cold loads, so it should trip most
  evenings. If it turns out to trip at lunchtime every day it becomes wallpaper;
  `SPOTIFY_BUDGET_WARN_RATIO` is retunable from Vercel without a deploy for
  exactly that reason.

## [1.7.3] - 2026-08-23

1.7.2 put the notice in front of the host before they paste a link. It said the
site was refusing new playlists, it said the Spotify quota was shared, and it
stopped there. A host who reads only that is left with two readings, and both
are wrong: that nobody is looking after the site, or that somebody could fix
this by paying for it.

Neither is true. GuessSong is free, and Spotify's quota is not something a
project this size can buy more of. So the notice now says that, apologises for
it, and ends on the one door that is actually open.

### Changed

- **`spotify_quota_exhausted` and `spotify_daily_budget_spent`**
  (`lib/error-messages.ts`), in both languages. Each now opens with an apology,
  says the app is free and shares one Spotify quota, says Spotify's policy
  leaves no way to buy a bigger one, and closes by pointing at the source for
  anyone who would rather run their own copy on their own credentials.

  Everything 1.7.2 pinned still holds and is still tested: no `{seconds}` on
  either code, neither blames the host's playlist, both still end on "your
  playlist URL is fine" / 「你的歌單連結沒有問題」, and neither joins
  `isDeterministicPlaylistFailure`. `tests/error-messages.test.ts` adds the new
  half — apology, "free", and "open source" present in *both* languages,
  because a translation is exactly where the awkward second half of a sentence
  gets dropped.

  They remain two codes differing in their first sentence, which is the only
  sentence that should differ: one is Spotify refusing us, the other is us
  refusing ourselves before Spotify does.

- **The notice ends on a link, not a sentence** (`components/service-notice.tsx`;
  `SELF_HOST_URL` and `SERVICE_NOTICE_UI.repo` in `lib/service-notice.ts`).
  "You can run your own copy" is only a remedy if it is reachable. The URL is
  chrome on the popup rather than prose inside the message, because the same
  string is also rendered as plain text under the Start button where nothing is
  clickable. The Chinese label carries no ASCII, which `tests/service-notice.test.ts`
  now pins for `repo` alongside the other three strings.

### Fixed

- **The dialog scrolls when it is taller than the phone.** The body roughly
  doubled in length, and `document.body` is `overflow: hidden` for as long as
  the notice is open — so on a short viewport the end of the message, including
  the line saying the host's playlist is fine, was unreachable. `.sn-card` caps
  the height and scrolls.

  It carries `max-height: calc(100vh - 32px)` and then the same in `dvh`, in
  that order. `dvh` is the correct unit because it excludes the mobile URL bar,
  and Safari below 15.4 drops the whole declaration rather than the one value —
  which would have silently restored the unscrollable card on exactly the old
  phones most likely to be short. Two declarations is also why this moved out of
  the inline style: a React style object cannot hold two values for one property.

- **The self-host link has a focus ring.** The dialog traps Tab, and until now
  there was only one thing to trap. A second focusable with no `:focus-visible`
  style is invisible to a keyboard on `#1a1a1a`.

### Known gaps

- The repo URL is now a fifth hand-written copy of the same literal
  (`app/about`, `app/contact`, `app/zh`, `components/site-footer`, and now
  `lib/service-notice`). Following the existing convention was chosen over
  centralising during a copy change; a shared module that all five import is the
  obvious follow-up, and it touches four files that have nothing else to do with
  this release.
- The link's touch target is about 20px tall, next to a 44px button. Fine on a
  desktop, tight on a phone, and left alone rather than redesigned here.

## [1.7.2] - 2026-08-23

1.7.1 made the refusal message honest. It did not make it *early*: the only way
to learn the site was throttled was still to paste a playlist, press Start, and
be turned away. On the morning this shipped Spotify was refusing the app with
`retry-after: 48925` — 13.6 hours — and every host arriving at the setup page
had to spend a request to find that out.

A hand-written banner was the obvious answer and the wrong one. The quota
clears on Spotify's schedule, usually overnight, so a static notice needs
somebody to remember to take it down the next morning. Every mechanism in this
codebase that has depended on somebody remembering has eventually failed
silently, and a stale "the site is down" banner over a working site is a worse
failure than the one it was put up for.

So the notice reads the same KV key the admission gate writes.

### Added

- **`GET /api/status` and `getSpotifyServiceStatus()`** (`app/api/status/route.ts`,
  `lib/playlist-cache.ts`). One KV read — an `mget` of `spotify:cooldown` and
  `spotify:budget:spent`, the two gates below — with no upstream call, no budget
  claimed and no miss recorded; it is outside the admission path entirely. Rate limited like every other route (`STATUS_LIMIT` 120 /
  10 minutes), which is the two commands per call the limit is protecting.

- **`components/service-notice.tsx`**, mounted on `/`, `/zh` and `/j/[code]` —
  the three places somebody is about to hand the app a playlist URL. Deliberately
  *not* on `/game`: a party mid-round already has its tracks and cannot act on
  the news.

  It takes an optional `locale`, the way `SiteFooter` and `ChangelogModal` do,
  and `/zh` passes `"zh"`. Left to `useErrorLocale()` alone it renders the
  *device* language — correct for an error, since one room is read by several
  phones, and wrong for a page written natively in Chinese, where an English
  string is a visible defect rather than a fallback. Caught by loading `/zh` in
  an `en-US` browser, which is exactly what a Taiwanese host on an English
  phone is.

- **`lib/service-notice.ts`** holds `shouldShowNotice` and the UI strings, in
  `lib/` for the reason `lib/song-count.ts` gives — the suite only reaches
  `lib/`, and vitest cannot import a `.tsx` module here.

### Notes on two things that are easy to undo

- **The notice's code comes from `cooldownError`, not from a second threshold.**
  `getSpotifyServiceStatus` builds the error and reads its `code` off it, so the
  banner and the Start button are rendered from one decision. Re-deriving
  "is this a blip or the daily quota" beside the component would let the two
  surfaces disagree about the same fact, and the reader has no way to tell which
  one is lying. `tests/playlist-cache.test.ts` asserts the two codes are equal.

- **The dismissal is keyed by `AppErrorCode`, not a boolean.** A host who waved
  away a 90-second `spotify_cooldown` has not been told that the day's quota is
  now gone; collapsing those into one flag hides the more serious message behind
  a dismissal of the lesser one. It is `sessionStorage`, not `localStorage`, for
  the matching reason — the next visit may be a different outage.

- **`types/service-status.ts` holds the wire type**, not `lib/playlist-cache.ts`,
  so the browser bundle does not pull in `lib/kv.ts` and the Upstash client
  through it. Same split, same reason, as `types/preview.ts`.

- **Everything fails open.** `getSpotifyServiceStatus` returns "not throttled"
  on a KV error and the client returns null on a failed fetch, so a cache outage
  renders no notice rather than a false one.

### The gate the notice reports on

The other half of this release is what decides whether there is anything to put
a notice about.

`SPOTIFY_MAX_LOADS_PER_MINUTE` has never fired in production. `spotify:budget`
was sampled at 0-1 throughout the morning of 2026-08-23 while the site was cut
off, because a day's traffic arriving at one or two loads a minute passes a
40-a-minute ceiling without ever touching it. It bounds a burst — twelve phones
submitting into one QR room — and Spotify meters a day. Nothing bounded the
dimension that actually cuts the app off.

**The window is rolling, not a calendar day.** Measured the same morning: the
app was refused after only 476 cold loads that day, because the previous
evening's 2,152 were still inside Spotify's window, and the `Retry-After`
resolved to 19:53 UTC rather than to any midnight. A `dayBucket` counter reset
at 00:00 UTC would let a busy evening and the following busy morning each pass
their own cap and together exceed anything Spotify allows — the exact failure it
would have been added to prevent. So the counter is twenty-four hourly buckets,
summed on every cold load.

### Added

- **`hourBucket()`** (`lib/kv.ts`), the same clock as `dayBucket` one resolution
  finer, because a rolling window cannot be built out of calendar buckets.

- **`claimDailyBudget()`** (`lib/playlist-cache.ts`) and
  `SPOTIFY_MAX_LOADS_PER_DAY`, default **2000** loads per rolling 24h. Every
  input to that number is an inference — Spotify publishes no figure; the
  dashboard showed ~3,850 requests on the day the quota died; a cold load costs
  ~1.2 requests since 1.7.1 — so 2,000 loads is ~2,400 requests, under the wall
  by a margin and just under a normal day's 2,152 cold loads. It will therefore
  refuse at the margin of a busy day, and that is the trade taken deliberately:
  ours is a counter that rolls forward hour by hour, Spotify's is a penalty box
  with a fixed 13.4-hour sentence.

- **`spotify_daily_budget_spent`** (`lib/error-messages.ts`). Not a reuse of
  `spotify_quota_exhausted`, whose text says Spotify has cut the site off. When
  this gate fires Spotify has done nothing; we refused ourselves. Producing the
  same screen from a false account of who decided is the same class of untruth
  as the message that used to tell throttled hosts to check their playlist was
  public, and it is excluded from `isDeterministicPlaylistFailure` for the same
  reason every other throttling code is.

- **`getDailyBudgetStatus()`**, and an hour-by-hour block in `npm run stats`.
  The limit above is a guess, and the shape of the window is the only evidence
  there is for tuning it — a day spent by lunchtime and a day spent at 11pm need
  opposite changes. `playlist:stats:*:miss` already says how many loads were
  spent; nothing said *when*.

### Changed

- **`getSpotifyServiceStatus` reads both gates**, in the one `mget` it was
  already spending. There are two ways for the playlist path to be shut, and at
  a limit tuned just under a normal day the second is not the rare case — a
  notice blind to it would be confidently wrong on exactly the days it matters.
  Spotify's own refusal outranks ours when both are live: it is the longer wait
  and the one the host can do nothing about.

### Notes on three more things that are easy to undo

- **The daily gate runs after the per-minute one, never before.** A load turned
  away for bursting has not gone upstream, so it must not spend a slot in a
  window that takes a day to give one back; a load turned away by the daily gate
  has spent a minute slot instead, which is back in sixty seconds. Reversing
  them lets one burst permanently shrink the day.

- **It reads, then increments — the opposite of `claimGlobalBudget`.** A minute
  counter that counts its own refusals is self-healing; a 24h one is not.
  Refusals would inflate the very sum that caused them and hold the gate shut
  for a day, so only loads that are actually going upstream may touch
  `spotify:budget:h:*`, and refusals are counted separately under
  `spotify:budget:refused:*`. The cost is that the check is not atomic against
  itself and a burst can overshoot by whatever is in flight — already capped by
  the per-minute gate, and a rounding error against a limit in the thousands.

- **`spotify:budget:spent` exists so the notice does not walk the window.**
  `/api/status` is a page-view-rate path whose whole cost claim is one KV read;
  summing twenty-four buckets there would make the notice more expensive than
  the gate it reports on. The gate leaves a flag with a TTL to the hour
  boundary, which is when the oldest bucket rolls out and the answer can change.

### Known gaps

- **This does not reserve anything for the evening.** It stops the 13.4-hour
  lockout, but a busy afternoon can still fill the window before the parties
  start. Real pacing needs the hourly distribution of traffic, which nothing in
  this repo recorded before today; the `npm run stats` block added here is the
  instrument for deciding it, and it needs a full day of data first.
- **The 2,000 is a guess and should be re-derived from the dashboard.** The
  honest measurement is the request count on a day the quota survives, against
  one where it does not.
- No analytics event. Whether the notice is seen or dismissed is currently
  unmeasured, which is the failure mode this repo keeps rediscovering. Adding
  one means extending the union in `lib/analytics.ts` and registering the params
  as GA4 custom dimensions, and registration is not retroactive.
- `startCooldown` still does not log the `Retry-After` it received, so the logs
  cannot answer "how long did Spotify actually ask for" — diagnosing this on
  2026-08-23 needed a hand-run `curl`.
- The notice is a modal. If throttling turns out to be frequent rather than
  exceptional, an inline banner on the setup form is the less intrusive shape.
- `next dev` cannot render any page in this repo: `tailwind.config.ts:54` calls
  `require("tailwindcss-animate")` under ESM and throws while postcss compiles
  the CSS. API routes still serve, so it fails looking like a component bug —
  no console error, `chrome-error://chromewebdata/`, dev server gone. Unrelated
  to this release; `npm run build && npm run start` is the way to see UI until
  it is fixed.

## [1.7.1] - 2026-08-23

Spotify stopped answering. Not the rolling-window throttle the code was built
for — the daily app quota, spent:

```
HTTP/2 429
retry-after: 52531
{"error":{"status":429,"message":"Too many requests","reason":"QUOTA_EXCEEDED"}}
```

14.6 hours, and reproducible from a laptop on a home IP with the same client
id, which rules out Vercel's shared egress and names the client id as the thing
being throttled. `lib/playlist-cache.ts` clamped that to 900 seconds, and the
clamp was doing two jobs it should never have shared: how long the site backs
off, and what the host is told. Against a 14.6-hour refusal it produced a host
reading "try again in about 780s", waiting thirteen minutes, and being told 780
seconds again — a countdown the app had no way to honour — while one host every
quarter of an hour was spent as a canary re-probing a quota with hours to run.

Why the quota went in the first place is two things, both measurable. The
Spotify dashboard's Endpoints panel showed ~1.75k calls/day to
`/v1/playlists/<id>` against ~2.1k to `/v1/playlists/<id>/tracks`. A ratio of
1.2 pages per playlist means the great majority of playlists fit in one page —
so the metadata call was very nearly pure waste, about 45% of every request the
site made. `GET /playlists/{id}` returns the first 100 tracks embedded in its
own reply; `SpotifyPlaylist` in `lib/spotify.ts` has *declared* `tracks.items`
since the file was written. The app parsed that page, dropped it, and spent a
second request on `/tracks?offset=0` fetching it again.

The other half is the cache. `playlist:stats:*` for 2026-08-22: 1,303 hits
against 2,152 misses, and 413 of those hits were replayed 404s — a real hit
rate of 890/3455, 26%. Only 406 warm keys existed at any moment because
`HIT_TTL_SECONDS` was six hours and parties are nightly, so a playlist first
loaded at 8pm was cold again by 8pm the next day. Neither number was visible
anywhere: `getCacheStats()` had them the whole time and nothing called it.

### Changed

- **`lib/spotify.ts`: the metadata call and page zero are one request.**
  `fetchPlaylistHead` asks `GET /playlists/{id}?fields=id,name,tracks(...)` and
  returns the name *and* the first page; `fetchPlaylistTracks` now takes that
  page instead of fetching it, and starts at page two. Saves exactly one
  upstream call on every cold load — for a sub-100-track playlist that is 2
  calls down to 1.
- **The `Promise.all` and its `AbortController` are gone.** They existed
  because the metadata call and page zero were separate requests for
  overlapping data: `Promise.all` settles on the first rejection while the
  losing half keeps paginating against Spotify long after the response has gone
  out. Merging the two deletes the failure mode instead of managing it — a
  failed head now costs zero track pages, which `tests/spotify.test.ts` pins.
- **`TrackPage.next` became `nextOffset` (plus `rawCount`).** The caller only
  ever asked `next` "is there another page" and then derived the offset from
  `TRACKS_PAGE_LIMIT` — arithmetic that breaks on a page of a different size,
  which is exactly what the embedded first page can be, since there is no
  `limit` to send it. `rawCount` is the page's entry count before nulls are
  filtered, and it is what separates "the page was absent" from "the page was
  100 local files".
- **`HIT_TTL_SECONDS` 6h → 24h.** A day covers tonight-to-tomorrow-night, which
  is the interval that actually repeats here. The cost is that a host who adds
  songs this afternoon may not see them tonight.
- **`MAX_COOLDOWN_SECONDS` 15min → 24h, and the clamp split in two.** The
  honest figure is stored and reported; the old 15 minutes survives as
  `COOLDOWN_PROBE_SECONDS`, which is now the TTL on the key rather than the
  value in it. The gate reopens on schedule, one refused request re-reads a
  fresh `Retry-After` and rewrites the cooldown, and no single bad header can
  park the site for a day.
- **The in-order pagination loop is bounded by `MAX_TRACK_PAGES`, not only by
  `tracks.length`.** Filtered-out entries never grow `tracks`, so on a playlist
  made of local files the only brake left was upstream telling the truth about
  `next`. The 5-call ceiling that comment claims is now enforced.

### Added

- **`spotify_quota_exhausted`** in `lib/error-messages.ts`, deliberately with no
  `{seconds}`. Above `COUNTDOWN_MAX_SECONDS` (10 min) a countdown stops being
  information and becomes a promise; the host gets the facts and the note that
  already-loaded playlists still work. It joins both throttling invariants in
  `tests/error-messages.test.ts` — never blames the playlist, never
  deterministic. `retryAfterSeconds` stays honest, because that is a header.
- **A fallback for a projection that stops working.** If `PLAYLIST_FIELDS` ever
  stops naming the embedded page the way Spotify expects, the reply comes back
  without `items` and no error — every playlist on the site would quietly load
  as empty. `rawCount === 0 && total > 0` catches exactly that, re-fetches page
  zero, and logs which constant to look at. This could not be verified against
  the live API while writing it, because the quota was spent; the fallback is
  the answer to that, not a substitute for checking.
- **`npm run stats` prints the cache table.** Hits, misses and hit rate for the
  playlist and preview caches, with replayed 404s subtracted out of the first
  and `unavailable` broken out of the second — the two subsets that make a
  healthy-looking number and an unhealthy situation read identically. Read by
  constructed key rather than by SCAN: `MATCH` still walks the whole instance,
  and `lib/preview-cache.ts` holds 200k+ keys, so two more namespace scans would
  have been ~400 extra REST round-trips on the one report this project asks
  people to run every session. Both kind sets are closed TypeScript unions, so
  mirroring them is mirroring a compile-checked set.

### Known gaps

- **The `fields` projection is unverified against the live API.** Spotify was
  still refusing every request when this shipped. `fields=name,tracks(total)`
  was confirmed working before the quota went; the `items(track(...))` half was
  not. The fallback above covers it, and the first cold load after the quota
  resets is the real check.
- **`SPOTIFY_MAX_LOADS_PER_MINUTE` is the wrong instrument for a daily quota.**
  A per-minute ceiling cannot stop an evening peak from eating the whole day's
  allowance by 9pm. A daily budget is the shape that matches; this release did
  not add one.
- **Extended Quota Mode has not been applied for.** At ~1,660 games/day the app
  has outgrown Spotify's development-mode allowance, and no amount of caching
  changes that ceiling — it only moves the date.
- **`startCooldown` still does not log the `Retry-After` it was handed.** The
  52531 above came from a manual `curl`; nothing in the logs would have said it.

## [1.7.0] - 2026-08-21

AdSense refused the site under "Low value content" (缺乏價值的內容). This release
is the response: the policy pages the review looks for, and enough editorial
content that the site is something other than a form.

The diagnosis was not subtle. `app/robots.ts` disallows `/game`, `/api`,
`/share`, `/buzz`, `/j` and `/r`, which leaves exactly three indexable URLs —
`/`, `/about`, `/zh`. `/zh` is `/` in another language and `/about` repeats
`/`'s FAQ almost verbatim, so the site's unique indexable surface was closer to
one and a half pages. The homepage's entire prose was the two paragraphs under
"What is GuessSong?" plus six FAQ answers; everything else on it is form
controls. And there was no privacy policy at all, on a site whose
`app/layout.tsx` loads both AdSense and GA4 — that alone is disqualifying, and
it is the item most likely to have triggered the category.

Eight guides is a judgement, not a target: enough that `/guides` reads as a
section rather than a gesture, and few enough that every one of them could be
written from something this project actually knows. Two of them
(`spotify-playlist-not-working`, `why-spotify-previews-disappeared`) are the
measured findings already recorded in this file and in CLAUDE.md — the 0/20
preview result across four markets, the `37i9` 404, the `403`-not-`429`
throttling signal, the `absent`/`unavailable` distinction. That content exists
nowhere else, which is the actual bar the policy is asking about.

### Added

- **`/guides` and eight articles under it.** `app/guides/page.tsx` is the index;
  each article is a real static route at `app/guides/<slug>/page.tsx`. Metadata
  is declared once in `lib/guides.ts` and derived from there by the route, the
  index, `app/sitemap.ts` and the "read next" links — the four-copy hand-sync
  that `lib/loop-links.ts` exists to avoid, and it fails the same silent way
  here (a guide missing from the sitemap is a page Google never returns for).
- **`app/guides/guide-shell.tsx`** — wraps every article: title, canonical,
  dateline, `Article` JSON-LD, related links and closing CTA, all from the slug.
  `requireGuide` *throws* on an unknown slug rather than rendering a page with
  holes in it. The slug is written by us in the same file as the prose, so a bad
  one is a typo that should fail the build, never a visitor's 404. That half —
  `requireGuide`, `guideMetadata`, `formatGuideDate` — lives in `lib/guides.ts`
  rather than beside the component, for the reason `lib/song-count.ts` gives:
  the suite only reaches `lib/`, and a `.tsx` module cannot be imported from it.
  What stayed in the shell is the part that is actually JSX.
- **`/privacy`, `/terms`, `/contact`, `/zh/privacy`, `/zh/terms`.** Written
  against what the code actually does — Client Credentials meaning Spotify is
  never told who is asking, title-and-artist being all that reaches iTunes and
  Deezer, room records carrying an expiry from creation, rate-limit counters
  living for the length of one window. A template would have been faster and
  wrong in ways a reviewer can check.
- **`components/site-footer.tsx`** — one footer for the whole site, and the only
  place the policy pages are linked from. Replaces three hand-rolled `<footer>`
  blocks in `app/page.tsx`, `app/about/page.tsx` and `app/zh/page.tsx`.
- **`components/article-shell.tsx`** — shared prose chrome. Server component
  with no client boundary; these pages are static text and a React state import
  would cost a bundle for nothing.
- **`lib/legal.ts`** — the one "last updated" date the four policy pages print.
  A literal, not a build timestamp: it has to mean "the day the wording changed",
  not "the day this deployed".
- **`tests/guides.test.ts`, `tests/site-policy.test.ts`** — 38 assertions over
  the joins that fail silently. Every slug has a directory and vice versa; every
  article's `SLUG` constant matches its own path (a copy-pasted article that kept
  the source's constant renders the wrong canonical under the right URL); every
  guide has at least one inbound sibling link; the sitemap lists all of them;
  both privacy pages name AdSense, Analytics and cookies and carry the opt-out
  link; the `/zh` footer contains no English label; `robots.ts` does not
  disallow any of the new paths.

### Changed

- `app/sitemap.ts` derives the guide entries from `lib/guides.ts` and adds the
  five policy URLs, with `hreflang` declared on both sides of each language pair.
- `app/page.tsx` gains a three-card guides teaser under the FAQ, resolved through
  `getGuide` rather than retyped, and filtered so a retired slug costs a card
  instead of crashing the homepage.
- `app/about/page.tsx` gains a section listing all eight.

### Not done

- **The guides are English only.** `/zh` is written natively rather than
  translated, so eight translated articles under it would be the one seam in the
  thing that page is for. The policy pages are bilingual because those have to
  be readable by the person they bind; the guides can wait for someone to write
  them in Chinese rather than render them in it.
- **No `dateModified` maintenance.** `guide-shell.tsx` emits `dateModified`
  equal to `datePublished`. Correct today, quietly wrong the first time an
  article is edited. It wants a second field in `lib/guides.ts`, not a build
  timestamp.

### Known gaps

- Nothing verifies that a guide's prose is still about what its `description`
  claims. The tests pin the plumbing, not the writing.
- `GUIDE_CATEGORIES` is ordered by hand. A category added to the union but not
  to that array makes its guides unreachable from `/guides`; the partition test
  in `tests/guides.test.ts` is what catches it, not the compiler.
- The `/zh` footer links to `/guides`, which is English. Labelled in Chinese,
  lands in English. Better than hiding the section from Chinese readers, but it
  is a seam.

### Fixed after release (2026-08-21, follow-up PR)

Shipped hours after 1.7.0 merged, no version bump: the defect is invisible to
players, and the repo ties a `package.json` bump to a `lib/changelog.ts` entry
that the footer overlay prints to them. An entry reading "corrected our hreflang
annotations" fails the bar every existing entry meets.

- **The policy pages' language clusters were annotated on one side only.**
  `app/sitemap.ts` gave `/privacy` and `/terms` the full `en`/`zh-TW`/`x-default`
  set and gave `/zh/privacy` and `/zh/terms` nothing at all. That is precisely
  what the comment at the top of the same file warns against — "a one-sided
  declaration is a weaker signal than none" — broken three entries below the
  line that says it, because the two halves were typed out separately.

  The fix is not the missing values. It is `languageCluster()`: a pair is now
  one call that computes the annotation set once and hands it to both halves, so
  writing one side without the other is impossible rather than discouraged. The
  landing pair goes through it too, which removed the hand-kept
  `LANGUAGE_ALTERNATES` constant.

- **The four policy pages declared `en` and `zh-TW` but no `x-default`,** unlike
  `/` and `/zh`. Same cluster, two annotation depths.

- **Both were invisible to the suite, which is the actual finding.**
  `tests/site-policy.test.ts` asserted that the string `"languages"` appeared in
  each page — true of a two-tag set and a three-tag set alike. It now parses the
  block, requires all three tags, and requires both halves of a pair to name
  identical URLs. `tests/guides.test.ts` gained the property from the other
  direction: every alternate a sitemap entry names must itself be in the
  sitemap, carrying an identical set. Both were confirmed to fail against the
  original defect before being kept.

  A rule stated in a comment did not survive contact with the same file it was
  written in. That is the lesson worth keeping, not the hreflang.

## [1.6.0] - 2026-08-15

Mixed Playlist Mode gets an artifact and an instrument, and the loop counters
learn that it exists at all.

The load-bearing finding is that `npm run stats` could not see Mixed mode.
`join_submitted` — the highest-converting surface in the product at 32.6%
(92 shown, 30 followed), against 12.0% for `buzz_cta` and 0.8% for `game_over`
— is rendered only by `app/j/[code]/page.tsx`, and `roomJoinUrl` sends players
to `/buzz/[code]?p=1` whenever the buzzer is on (`lib/room-client.ts:125-127`).
So that number describes *Mixed·QR with the buzzer off* and nothing else: a QR
room with a buzzer, and the entire `phone` sub-mode, wrote to no counter
anywhere. It was being read as "Mixed converts at a third" when its denominator
excluded the ordinary configuration.

The fix is one optional field, not a new event. `recordHostedStart` in
`app/page.tsx` already beacons `game_started` from all three start paths, so a
mixed game was already reaching KV — only the discriminator was missing. A
separate `mixed_pool_built` event was designed and rejected: it would have
described one occurrence twice and cost a mixed game eight KV commands where
this costs five.

### Added

- **`mixed` on the `game_started` pulse** (`lib/pulse.ts`, `lib/loop-stats.ts`)
  — `"room" | "phone"`, absent on a single-playlist game. `MixedSubMode` and
  `MIXED_SUB_MODES` live in `lib/loop-stats.ts` beside `HOST_INDEX_CEILING`,
  because that module owns the `loop:stats:` key space and these two strings
  become the tail of a key. `parsePulse` drops an unrecognised value rather than
  rejecting the body: the game is real either way, and `mixed_pool:${anything}`
  from an unauthenticated endpoint is how a counter namespace becomes a bill.
- **`lib/round-summary.ts`** — `summarizeRounds` / `describeRounds`, the
  per-round tally printed under the final scores. In `lib/` because the suite
  only reaches `lib/`, the same reason `lib/song-count.ts` and
  `lib/room-poll.ts` live there. Counts, never a rate: the denominator is rounds
  *played*, not rounds possible, so a percentage would invite comparison between
  games of different lengths stopped for different reasons.
- **`lib/mix-export.ts`** — `formatMixList`, the merged tracklist as text.
  **The roster is passed in rather than derived from the tracks.** Deriving it
  would be shorter and would silently erase anybody whose playlist was sampled
  down to nothing — `poolContributions` fills to a target and stops, so with
  enough contributors somebody gets zero, and they queued, scanned, and handed
  over their music. Text rather than a Spotify playlist because creating one
  needs user OAuth, and having no accounts is the product's premise.
- **A generic "Other counters" block in `scripts/loop-stats.mjs`.** `KEYS`
  discovery already found every metric, but every renderer was written against
  one key shape, so a newly added counter was read, summed and silently dropped
  — while the file header promised the opposite. The number then looks like a
  zero rather than like a missing renderer, and zero is a real answer here.
  Closing it generically means the next metric never hits this.

### Fixed

- **The taste card drew an `AWARDS` heading over nothing.** `sharedSectionH`
  was guarded, the awards section was not, so a group with no shared songs and
  no popularity data got a heading and blank space — which is precisely the
  cross-culture case the card is most likely to be saved from.
- **`computeMostObscure` crowned whoever the Map saw first on an all-zero tie.**
  Every rate is 0 when nobody places anybody's music, so `rate < best.rate`
  never fired and the award went to whoever submitted earliest. It now breaks
  the tie on contributed-track count, using the `totals` map the function
  already builds — no signature change, no extra data.
- **`mixedPlaylistMeta` had no reader.** Written by both mixed start paths since
  1.2 and consumed nowhere, so a contributor sampled to zero tracks was
  invisible to everyone including themselves. `formatMixList` is its first
  reader.

### Changed

- **`MixedSubMode` is declared once.** `app/page.tsx` had a local copy with the
  same two members; it is now imported. A second copy of a union whose members
  become part of a KV key drifts silently — the toggle keeps working, the
  counter keeps counting, and they count different things.
- **Five files documented a weekly digest that does not exist.** `lib/kv.ts:74`
  named `lib/digest.ts` specifically; the cron digest was dropped in favour of
  `npm run stats` and the comments never followed. Corrected in `lib/kv.ts`,
  `lib/loop-stats.ts`, `lib/loop-client.ts`, `lib/loop-links.ts` and
  `lib/analytics.ts`. This cost two wrong conclusions during the review that
  produced this release.
- **`loopStatsKeys` gains `mixedPool` and an honest docstring.** It is not the
  reader's contract — `scripts/loop-stats.mjs` uses `KEYS` — it is the writer's
  description of itself, held together by one test that asserts with
  `toContain`, so an omission fails nothing.
- **`scripts/loop-stats.mjs` walks the namespace with `SCAN`, not `KEYS`.**
  Found by running `npm run stats` mid-release and getting nothing but
  `ERR KEYS command is disabled because total number of keys is too large`.
  `KEYS` matches against every key in the instance, so this namespace's size was
  never the number that mattered: `lib/preview-cache.ts` writes one key per
  track and holds positive entries for a year, and that set crossing Upstash's
  ceiling took the whole report down. **It had been degrading silently before it
  failed** — the same seven-day window read 5/7 live days, 4918 games and a
  45.2% `join_submitted` rate under `KEYS`, and 7/7, 6740 and 32.6% under
  `SCAN`. Every figure from a `KEYS`-era run is a partial sum and the script
  gave no sign of it. `MGET` is chunked at 256 for the same class of reason: one
  request body that grows with the namespace.

### Known gaps

- **A room is still single-use.** `consumeRoomPool` claims `consumed` and the
  room is dead (`lib/room.ts:427`), and `ROOM_TTL_SECONDS` counts down from
  creation. A second game at the same party needs everyone to re-scan and
  re-submit. Untouched here; likely to be hit in real use before it is fixed.
- **The `+2` source guess still has no buzzer affordance.** It uses the player
  picker even when `buzzerControls` exists, so the most distinctive mechanic in
  the product is the one part the host must referee by hand.
- **`game_over` is where the loop's volume is** — 936 impressions in seven days,
  more than every other surface combined, converting at 0.9%. Its bottleneck is
  modality, not copy: it is a QR on a TV across the room. Moving it to the
  phones already holding a socket needs one new `ServerMessage`, which is a
  Worker deploy. `lib/loop-links.ts:38-41` already documents why `buzz_cta`
  cannot cover the end of a game.
- **`game_over` impressions are undercounted.** `firstTimeThisSession` keys
  sessionStorage by surface alone (`lib/loop-client.ts:39-52`) and `playAgain`
  is a same-tab `router.push("/")`, so the second game in a tab reports a start
  and no impression. The rate is therefore *overstated*: real `game_over`
  conversion is worse than 0.9%. Deliberately deferred — the fix collides with
  the documented `share`/`game_over` dedupe parity at `app/game/page.tsx:83-85`
  and changes what `share` counts, and no decision turns on it.
- **The retreat headcount is unverified.** `ROOM_MAX_SUBMISSIONS` and
  `BUZZER_MAX_PLAYERS` are both 12, and raising the latter is a Worker deploy
  because the constant is shared verbatim with it.

## [1.5.0] - 2026-08-13

A host-facing control and a deletion, which are the same change seen twice: the
setup page now asks how many songs and accepts any answer, and it no longer
offers to play for you. The built-in trial playlists went with the cards, and
"trial" mode went with them — it had exactly one entry point.

The deletion is the larger half. `lib/builtin-playlists-data.json` was 48 baked
tracks shipped in the browser bundle for a path that ended in a single-player
scoreboard, and `app/game/page.tsx` carried a parallel render tree for it:
its own scoring control, its own finished overlay, its own top-bar counter, its
own grid. Removing the entry point without the branches would have left ~90
lines that nothing could reach and a `GameMode` member nothing could produce.

### Added

- **`lib/song-count.ts`** — the Number of Songs control's whole state machine,
  in `lib/` rather than the component because that is what the suite can reach.
  `SongCountState` is `{count, field}`: the count is the answer, the field is
  what has been typed. They are separate because a number input passes through
  states that are not yet a count (`""`, `"-"`, `"1"` on the way to `"150"`),
  and the game must not follow the field there.
  - `typeCustom` runs per keystroke and **rejects** out-of-range input rather
    than clamping it, so a half-typed number cannot commit.
  - `commitCustom` runs on blur and **clamps** instead, so 999 answers 500.
    Rejecting on commit is what the first draft did, and it left the field
    showing 99 — the last in-range prefix, a number nobody typed, from a rule
    nothing on screen states. Caught in the browser, not by a test.
  - `MAX_SONG_COUNT` mirrors `MAX_PLAYLIST_TRACKS` by copy, not import:
    `lib/spotify.ts` is server code and importing it into the setup page would
    pull the Spotify client into the browser bundle.
- `tests/song-count.test.ts` — 26 cases over the pure layer, including the
  clamp regression, blur idempotency, and an invariant sweep asserting the
  control can never land on a count the game cannot honour.

### Removed

- **The "Try it now — no playlist needed" section and its three cards**
  (`app/page.tsx`), plus `handleQuickStart`, the `.trial-*` CSS, and
  `lib/builtin-playlists.ts` / `-data.json` / `scripts/fetch-builtin-playlists.mjs`
  / `tests/builtin-playlists.test.ts`.
- **`GameMode`'s `"trial"` and `PlaylistSource`'s `"builtin"`**, and every
  branch behind them in `app/game/page.tsx`: `isTrial`, `markTrialCorrect`, the
  Skip button, the "Correct: N" badge, the trial finished overlay, the
  `.game-layout.trial` grid, and the `!isTrial` guard that was hiding the
  sidebar. `correct_count` leaves `game_finished` for the same reason.
- `roundsPlayedRef` in `app/game/page.tsx` — the trial overlay's "You got X / Y"
  was its only reader outside `trackGameFinished`, so it had become a ref that
  carried a value between two adjacent lines.

### Changed

- `parseGamePayload`'s allow-list fallback is now also the retirement path: a
  game sitting in sessionStorage under `mode: "trial"` when this deploys reads
  back as `party` and keeps playing, rather than failing to parse and dumping
  the host at `/`. `tests/game-session.test.ts` pins that.

### Known gaps

- The Number of Songs control is single-playlist only. Mixed mode still offers
  `MIXED_SAMPLE_COUNTS` (5/8/10/12) per player with no custom field; the same
  `lib/song-count.ts` state machine would fit it, and the server-side
  `sampled_per_player_invalid` code already exists to validate the wire value.
- `app/share/unsupported/page.tsx`'s album copy used to point at the built-in
  playlists as the way out. It now suggests opening a playlist instead, which
  is honest but a weaker landing for someone who arrived by sharing an album.

## [1.4.0] - 2026-08-13

Upstash command volume, audited end to end after 1.3.2's outage traced back to
a spent monthly quota. The audit found that rooms were not the main consumer —
they are one of five, and the two largest were an idle browser tab and a log
line. Reviewing the room path for what it actually spent turned up the lost-write
race that `### Fixed` describes, which is the reason this is a minor and not a
patch. Nothing here changes what the app does; a party plays identically.

Rough per-command accounting before and after, for the paths that dominate:

| Path | Before | After |
|---|---|---|
| Roster poll, 30-min lobby, nobody arriving after minute two | 900 | 240 |
| Cold 25-track preview batch, cooldown reads alone | up to 50 | 2 |
| `recordGameStart` (one hosted game) | 6 | 4, then 3 |
| Playlist/preview miss, log line only | 2 extra each | 0 |
| `consumeRoomPool` | 3–15 | 3 |

### Changed

- **The roster poll backs off when nothing is happening** (`pollIntervalMs` in
  `lib/room-poll.ts`). It was a flat 4s for the life of the room, which is two
  Upstash commands a tick whether or not anyone is still scanning — 450 ticks
  over `ROOM_TTL_SECONDS`, almost all of them re-reading a roster that stopped
  changing in minute two. The ladder is 4s → 8s after a minute of silence → 20s
  after five, and **every arrival resets it**, so a room that is filling polls
  exactly as fast as it did before. Returning to a backgrounded tab still polls
  immediately. The existing three bounds (terminal status, deadline, visibility)
  are unchanged; this bounds the *rate* where those bound the total.
- **The per-source preview cooldown is memoized in module scope**
  (`lib/preview-cache.ts`). It is a site-wide, minute-scale signal that
  `askUpstream` consulted once per source *per track*: a cold 25-song game spent
  up to 50 KV reads learning the same two answers, more commands than the
  batch's own writes. A known-future `until` is now trusted without re-reading;
  "not cooling" is held 5s, far below `MIN_COOLDOWN_SECONDS`, because it is the
  answer that spends upstream calls. Concurrent resolutions share one read
  through an in-flight map — without it a batch smaller than `BATCH_CONCURRENCY`
  never benefited at all. `startCooldown` primes the memo, so a 403 parks the
  source for the rest of the batch with no round trip.
- **The loop liveness marker is written once per instance per UTC day**
  (`lib/loop-stats.ts`). Its reader (`scripts/loop-stats.mjs`) only asks whether
  the count is above zero, so bumping it alongside every metric doubled the cost
  of the whole `loop:stats:` namespace — `recordGameStart` spent six commands,
  three of them on the same key. Recorded as written only after the write
  lands, so a single failed request cannot cost the day its marker.
- **Cache miss logs no longer read counters back to compose themselves**
  (`recordMiss`, `recordOutcomes`). Both spent two extra KV reads per miss —
  on the path that is by definition already the expensive one — printing a
  cumulative `rate=` for a log nobody tails. The lines now describe the request
  they belong to; `getCacheStats()` / `getPreviewCacheStats()` / `npm run stats`
  answer the cumulative question when someone asks it. Documented in
  `docs/operations.md` §4 and `CLAUDE.md`.

### Added

- **The `share` surface finally has a denominator.** Every other loop surface is
  a DOM node, so `components/loop-cta.tsx` and `components/loop-qr.tsx` can
  report an impression when it renders. This one is a QR painted into a canvas
  by `drawCardFooter`, so nothing ever fired: `npm run stats` printed `shown=0`
  against a non-zero `followed`, and a rate of `—` for the one arm that reaches
  people who have never seen a page of ours. `recordCardImpression` in
  `app/game/page.tsx` fires it when a card is actually saved. Only `shared` and
  `downloaded` count — a dismissed sheet and a failed render leave no image, so
  no QR entered the world and an impression would be a denominator for a card
  nobody has. The unit is therefore **a party that produced at least one card**,
  not a card, since the per-tab dedup folds the scores card and the taste card
  into one. `docs/viral-loop.md` §2 and §6 now say so, and its troubleshooting
  table gains the `shown=0 but followed>0` row that names this exact shape.

### Fixed

- **Room writes are atomic.** `lib/room.ts` stored the whole room as one JSON
  value, so two players submitting within the same few seconds — the ordinary
  case for a QR everyone scans at once — both read it, both added themselves,
  and the second write dropped the first. There is no CAS on get/set, so the
  code re-read before writing and read *again* afterwards to detect a clobber,
  retrying up to five times: four commands on the happy path, ten under
  contention, and a narrowed window rather than a closed one. A room is now a
  hash and a contribution is a single `hsetnx` on `p:<folded name>` — one
  command that wins or loses, with nothing to verify and nothing to retry.
  `consumeRoomPool` decides its race the same way, on `consumed`.
- **The roster poll no longer carries the pool.** Track lists moved out of the
  room record into `room:v2:<CODE>:t:<folded name>`, so a poll reads names and
  counts instead of dragging every contributor's full playlist across the wire
  every few seconds to render a dozen chips. `consumeRoomPool` collects them
  with one `mget`, once, at kickoff.
- **`createRoom` cannot hand the same code to two hosts.** The check-then-write
  pair became a single `hsetnx` claim. It also deletes the key if the follow-up
  `expire` fails, rather than leaving a room with no TTL holding a code Buzzer
  Mode may be about to reuse.

### Known gaps

- **Rooms open across this deploy will 404.** The key prefix is versioned
  (`room:v2:`) because the old value is a string and every command here is now a
  hash command — an unversioned key would answer `WRONGTYPE`, not a polite 404.
  Old keys are unreachable and age out within `ROOM_TTL_SECONDS`; a host
  mid-lobby at deploy time sees "room not found" and reopens.
- **`ROOM_MAX_SUBMISSIONS` may be exceeded by one under a dead heat.** The cap
  is checked before the playlist fetch and deliberately not re-enforced after
  the claim: rolling a winner back because a simultaneous submit pushed the
  count over would turn away someone who did arrive in time. Thirteen
  contributors instead of twelve is the worse-case outcome, and it is harmless.
- **A cooldown started by another instance is joined up to 5s late.** Bounded by
  `COOLDOWN_MEMO_MS` and far below the 30s floor a cooldown ever lasts, so a
  cooldown is never missed — only entered slightly after it was declared.
- **A submission landing in the same instant as Start may be pooled and still
  told 410.** Claiming `consumed` is what decides the consume race, so it has to
  happen before a simultaneous submit is knowable; if that submit's `hsetnx` won
  first, its tracks are in the pool while its author sees "the game already
  started". The old code had the mirror of this (told 410, *not* pooled) through
  a wider window. Closing it needs a transaction, which get/set/hash cannot
  give; the visible cost is one confusing message on a millisecond boundary.
- **The `share` impression can only ever be a floor.** Its `followed` may arrive
  weeks later from a device that has never seen the site, so numerator and
  denominator are not the same population and the rate is a spread indicator,
  not a conversion. `docs/viral-loop.md` §6 spells this out.

## [1.3.2] - 2026-08-13

A user reported that a public playlist would not load. It loaded fine from
Spotify — the app returned `500` with an empty body on **every** API route, and
the client, having no `code` to render, fell through to `playlist_load_failed`:
"Couldn't load that playlist." The message pointed at the host's URL, so they
re-copied the link from the web player and the desktop app before reporting it.

The cause was Upstash's monthly request cap (500,000 on the free plan) being
spent, which fails every Redis command until the quota rolls over — days, not
the seconds a blip costs. Investigating what spent it turned up a second bug,
and reviewing that turned up a third.

### Fixed

- **`lib/rate-limit.ts` now fails open on a KV error.** It was the only KV
  consumer in the app that did not — `lib/playlist-cache.ts`,
  `lib/preview-cache.ts` and `lib/loop-stats.ts` all wrap their calls, and
  `app/api/pulse/route.ts` even implements the rule locally with a "fail open"
  comment. `enforceRateLimit` runs at the top of all seven API routes *before*
  each handler's own `try`/`catch` (`/api/preview` has no `try` at all), so a
  throwing `incr` escaped the handler and Next answered with a bare 500 and no
  body. A limiter reads like the one place to fail *closed*, which is why this
  survived review; the trade is documented at the callsite and in `CLAUDE.md`.
  Giving up the per-IP ceiling costs little here — the limits mostly blunt
  guessing against `lib/room.ts`'s 4-char code space, and rooms live in the same
  KV that is already unreachable. Failure logging is throttled to one line a
  minute so an exhausted quota is visible without one line per request.
- **`poolContributions` backfills to the length the host asked for.** A song two
  contributors both added spends a slot from each of their quotas, so the pool
  shrank as overlap rose and nothing on the setup screen said so. Measured over
  3,000 pools of two 40-track playlists at 8 per player: 50% overlap returned
  12.5 tracks instead of 16, identical playlists returned 8, and each player's
  *exclusive* tracks fell faster than the total (8 → 4.5 at 50%). The fair pass
  is unchanged and still runs first; `sampledPerPlayer` is now a starting cap
  that rises one notch at a time until the target is met or the pool runs dry,
  raised uniformly so nobody passes `cap` until everyone has reached it. Pool
  size is now exactly `contributors x sampledPerPlayer` at every overlap level,
  bounded by the number of distinct songs — a full-length game that repeats a
  song is worse than an honest short one.
- **The room roster poll can now stop.** `components/room-panel.tsx` ran a bare
  `setInterval` bounded only by the panel staying mounted, at two Upstash
  commands a tick every 4s. A host who opened a room and left the tab parked
  polled at ~15 requests a minute indefinitely, against rooms `ROOM_TTL_SECONDS`
  had already deleted — the 404s were swallowed and retried. That is ~43k
  commands a day per abandoned tab on a 500k-a-month plan. Three bounds now:
  a terminal status (404 gone, 410 already started), a deadline of
  `ROOM_TTL_SECONDS` from mount, and a hidden tab (skips the fetch, polls once
  on return). `setTimeout` replaces `setInterval` so a slow poll cannot stack
  ticks behind it.

### Changed

- **New `lib/room-poll.ts`.** The three bounds above were written inside the
  component, where nothing could test them — `vitest.config.ts` collects only
  `tests/**/*.test.ts` and there is no React testing stack, which is what
  `lib/analytics.ts` means by keeping its param helpers out of the calling
  component. `pollTickAction` and `canPollAgainAfter` are pure and now carry the
  policy; the component keeps only the scheduling. The deadline is checked
  *before* the fetch, so the last tick of a room's life no longer spends a
  request learning what the deadline already knew.

### Known gaps

- The Upstash quota is still spent at the time of this release. The site works,
  but rooms and Mixed Playlist Mode are down until it rolls over, every cache
  misses, and the global Spotify/preview budgets — themselves KV counters that
  fail open — are not enforcing. See `docs/operations.md` §5.
- The scheduling left in `components/room-panel.tsx` (timer wiring, listener
  cleanup) is still untested; only the policy moved to `lib/`.

## [1.3.1] - 2026-08-10

Vercel's Fluid Compute bills Active CPU, and this project was at 79.9% of the
Hobby month's 4 hours. Two things were spending it, and neither was the work the
app exists to do. A two-minute sample of production logs put **42 of 54 billed
invocations (78%) on `POST /api/playlist` returning 404** — one host, one dead
link, tapped over and over. The other 10 were image routes that were supposed to
be built once and were being rendered per request instead.

Neither is visible on the page: the images come out byte-identical, and the
retry loop looked like a working error message. Both are the kind of cost that
only shows up on the bill.

### Fixed

- **The three generated-image routes no longer run per request.** `app/icon.tsx`,
  `app/opengraph-image.tsx` and `app/icons/[size]/route.tsx` each carried
  `export const runtime = "edge"`, which opts a route out of static generation —
  Next says so in a build warning that is easy to read past, and the route table
  showed them as `ƒ` while the logs showed `edge-function` / `cache: MISS`. They
  were satori rasterisations, the most CPU-expensive thing here, and the OG image
  is fetched once per share. Deleting three lines makes them `○`/`●`; the
  prerendered bytes are identical to what production was serving (685 / 125706 /
  3460 / 10094 / 5583). `app/icons/[size]` also gains `generateStaticParams` and
  `dynamicParams = false`, so the three sizes prerender and any other segment
  404s without an invocation at all.
- **A refused playlist is no longer re-requested.** A 404 comes back from
  `lib/playlist-cache.ts`'s negative cache in about 100ms — faster than the Start
  button re-enables — so a host mashing Start produced bursts of fourteen
  identical requests 150–300ms apart, each a billed invocation replaying a
  decision already made. `isDeterministicPlaylistFailure` (`lib/error-messages.ts`)
  names the codes where resubmitting the same URL provably cannot answer
  differently; `app/page.tsx` re-shows the error instead of sending. Measured:
  6 taps → 1 request, and editing the link rearms it.
- **Mixed Playlist Mode gets the same guard, keyed on the whole roster**
  (`mixedRosterKey`, `lib/mixed-playlist.ts`), where a mash cost one request per
  contributor. Measured: 6 taps on a two-contributor roster → 2 requests, and
  swapping a contributor rearms it. `mixed_playlists_failed` is an aggregate and
  is *not* treated as final on its own — `shouldRememberAllRejections` requires
  every individual rejection to be deterministic, so one contributor's transient
  500 cannot write off the whole party.

### Changed

- `/icons/<anything-else>` now returns Next's 404 page rather than a plain-text
  "Not found" body. Same status, no invocation, and nothing reads that body —
  `public/manifest.json` only ever requests the three real sizes.

### Known gaps

- Throttling codes are deliberately excluded from the deterministic set, so a
  host throttled by Spotify's shared quota can still retry. `tests/error-messages.test.ts`
  pins that in both directions, including a complement test that defaults any
  newly added `AppErrorCode` to retryable.
- `app/j/[code]` and `app/buzz/[code]` are still `ƒ` — pure client components
  paying an SSR invocation per QR scan. They did not appear once in the sampled
  logs, and making them static risks rendering the wrong room code before
  hydration, so they were left alone.
- The 78% figure is one two-minute sample, not a 30-day average.

## [1.3.0] - 2026-08-09

Buzzer Mode has been putting a phone in every hand for weeks, and none of those
phones were ever told what they were holding. `app/buzz/[code]/page.tsx` was 264
lines containing zero `<a>` tags and not one occurrence of the string
"GuessSong"; `app/j/[code]/page.tsx` ended at a confirmation card with nowhere
to go; `lib/result-image.ts` printed "Played with GuessSong" on the one artifact
that leaves the party, with no address on it. The expensive half of a viral loop
— rooms, live sockets, share cards — already shipped. This release is the cheap
half nobody had written.

### Added

- **A way back to the product from every player-facing surface.** Five of them,
  each named once in `lib/loop-links.ts` and derived from there everywhere else.
  The name is needed in three places at once — the link's `href`, the analytics
  param, and the server-side validator — and hand-syncing them fails *silently*:
  a renamed href against a stale validator still redirects, the counter just
  stops incrementing, and that arm reads as "nobody clicked it". You would then
  correctly conclude the CTA was useless and delete one that was working. Same
  single-union trick `lib/buzzer-protocol.ts` uses across the Worker boundary.
  - `buzz_footer` on all three of the buzzer page's return paths, including the
    pre-join form — the calmest screen on that phone, and the only moment there
    that is not competing with a song.
  - `buzz_cta`, a full-width button on the live buzzer screen, shown only
    between rounds and never before the first has resolved. Gated on
    `snapshot.roundIndex >= 1 && phase === "idle"`, **not** on a `locked → idle`
    transition: `handleResolve` in `worker/src/buzzer-room.ts` reaches `idle`
    from both `open` and `locked`, so a round nobody buzzed at is
    indistinguishable from one that was answered. `roundIndex` advances only on
    `host:next`, which is exactly "a round finished", and reading it off the
    snapshot means it survives a reconnect where the snapshot is adopted whole.
    Rendered always and hidden when inactive, so appearing between rounds cannot
    shove the buzz button down the screen under someone's thumb.
  - `join_submitted` on the Mixed Playlist confirmation screen, which was a dead
    end and is the one moment on that page where the player has finished the
    task and is still looking.
  - `game_over`, a QR on the host's Game Over screen. The highest-attention
    surface the product has and the only one it never used: the music has
    stopped, every person in the room is looking at a television, and they all
    still have the phone they spent the last half hour buzzing with. The trial
    overlay has shipped "Start a Party Game →" since launch; the party path, the
    one with five other people in it, had nothing.
  - `share`, a QR drawn into the result card itself.
- **`POST /api/pulse`**, for the two facts the browser knows and no existing
  request carries: that a loop surface was rendered, and that a hosted game
  started with the device's game index. Sent with `navigator.sendBeacon`,
  because both fire immediately before a navigation and an in-flight `fetch` is
  cancelled as the document tears down — the measurement would be lost exactly
  in the cases worth measuring, and lost silently. Body validated field by field
  in `lib/pulse.ts`: it is unauthenticated by necessity (the people it measures
  have no accounts), so the body is as trustworthy as a query string, and one of
  its values becomes part of a KV key.
- **`host_game_index`**, a per-device count of hosted games in `localStorage`
  (`lib/host-session.ts`). `>= 2` is the number this whole line of work is
  waiting on — proof that someone came back — and it is deliberately reported as
  a **floor**: iOS evicts script-writable storage after seven days without a
  visit, which is precisely the gap between two parties, private windows start
  empty, and a laptop passed around a room is several hosts wearing one
  identity. Raw integer in GA4, not a bucket: CLAUDE.md's bucketing rule is
  about *failure* params, where the value comes from an upstream string; every
  count param already there (`round_index`, `player_count`, `rounds_played`) is
  raw, and bucketing at collection freezes the boundaries before the
  distribution is known.
- **`arrived_from` on `game_started`**, credited to the last loop touch within
  60 days rather than to the visit that carried the `?ref=`. The conversion is
  not same-session — somebody taps a CTA on a friend's sofa and hosts their own
  party a fortnight later — so attributing only within the pageview would record
  almost every real conversion as organic and report a working loop as dead.
- **Server-side counters** in `lib/loop-stats.ts`, held 30 days rather than the
  7 `lib/playlist-cache.ts` uses. A weekly digest whose window ends a couple of
  days back would expire the oldest day of every report right before reading it,
  and an expired key is indistinguishable from one never written. Also carries a
  **liveness marker**, bumped unconditionally alongside every other counter,
  because `mget` returns null for a key that was never created and that is what
  a genuine zero looks like too — without it, "the CTA does nothing", the single
  most important negative result available here, would render as "no data yet"
  forever.
- **`npm run stats`** (`scripts/loop-stats.mjs`), which prints the counters as a
  table: shown/followed/rate per surface, games started, repeat hosts, the
  distribution by host game number, and how many clicks the limiter dropped.
  Keys are **discovered** (`KEYS loop:stats:*`) rather than rebuilt from a
  hardcoded list, so this file holds no second copy of the metric names — that
  drift would be silent, printing a confident table of zeros for keys nobody
  writes, and discovery also means a metric added later appears here on its own.
  The output leads with the caveats, because every number in it is a floor and
  the failure mode is reading a low one as "the CTA does not work" rather than
  as "we could not see that it did".
- **`dayBucket()` in `lib/kv.ts`**, replacing the copies that had accumulated in
  `lib/playlist-cache.ts` and `lib/preview-cache.ts`. The writer and the reader
  of a day-bucketed counter always live in different modules, so the exact
  string is the contract between them; a divergence throws nothing and simply
  addresses a different key. UTC, so a lambda and a laptop agree. Pinned by a
  test asserting the literal.

### Changed

- **The loop link is a real navigation to `/r/[surface]`, not a click handler.**
  The click being measured is the click that leaves the page, so a background
  report fired at that moment is the report most likely to be cancelled. Routing
  through the server makes the navigation itself the measurement — there is
  nothing left to cancel. Plain `<a>` rather than `next/link`, because
  prefetching a counting endpoint would inflate it with hits nobody made, and
  `/r` is disallowed in `app/robots.ts` for the same reason.
  - **The visitor always reaches the setup page.** Unknown segment, spent rate
    limit, KV unavailable: every branch still redirects, and only the count is
    allowed to be lost. The person clicking is precisely the person the feature
    exists to reach; refusing them to protect an integer would be an own goal.
    Same fail-open contract as `lib/playlist-cache.ts`'s global budget.
  - The limiter is sized for a household rather than a person (120/hour), since
    it is keyed by IP and a party is a dozen phones behind one Wi-Fi address —
    `app/api/room/[code]/status` is the standing lesson on what a per-device
    budget does to a whole room. Throttled clicks are counted separately so the
    undercount appears in the digest instead of quietly depressing the rate.
  - `Cache-Control: no-store`, or an intermediary caches the 302 and every later
    click from that network is served without reaching the counter: the redirect
    would keep working while the measurement silently stopped.
- **The result card footer is a QR, not a line of text.** It used to read
  "Played with GuessSong" — a brand with no address — so anyone who saw it in a
  group chat had to already know the name, which is the audience it does not
  need to reach. Printing the URL as text is barely better; nobody retypes a URL
  off a screenshot. `drawCardFooter` is now async and takes the code, and
  `CARD_FOOTER_HEIGHT` is exported so the two callers that size the canvas
  cannot drift from what the footer draws.
  - **The URL is deliberately not also added to the `navigator.share` payload.**
    iOS drops `url` when a file is attached, and several Android targets drop
    the *file* when a `url` is present. Risking the image, which is the entire
    payload, to add a link one platform throws away is a bad trade.
- `?ref=` is read from `window.location.search` in an effect, **not**
  `useSearchParams`. `app/page.tsx` is a client component that is still
  statically prerendered, carries the FAQ structured data, and takes
  essentially all of the site's traffic; an unsuspended `useSearchParams` either
  fails the Next 15 build or opts the page out of prerendering, and there is no
  Suspense boundary anywhere in this app. Verified against `next build`: `/`
  remains `○ (Static)`.
- `?ref=` is validated through `isLoopSurface` before it can reach a GA4 param.
  `/?ref=` is a public URL, and CLAUDE.md's analytics rule against user input in
  params is the same hazard by a shorter path. Anything unrecognised is
  `organic`.
- Impressions are counted once per surface per tab. `room_join_opened` fires per
  page load — a phone that drops Wi-Fi and reloads counts twice, as this file
  already noted in 1.0.0 — which makes it a floor rather than a denominator.

### Known gaps

- **`arrived_from: "organic"` is a catch-all.** Every lost attribution lands
  there: a PWA launched from the home screen, a stripped query string, a URL
  retyped without its path. Since organic is already effectively all of the
  traffic, the loop's share of starts is a floor and a low number cannot be read
  as "the CTA does not work" without ruling out "we could not see it".
- **The `share` arm is the weakest link and stays that way.** It now depends on
  someone scanning a QR out of a forwarded image rather than typing an address,
  which is a large improvement over nothing but still the only surface whose hit
  does not originate on a page of ours.
- **`npm run stats` is the only reader, and it is a manual command.** A
  scheduled push was designed and then dropped on the maintainer's call, which
  was the right call: a webhook adds a deploy surface, three environment
  variables and another feed to read, and the variable that actually predicts
  whether a number gets looked at is not push-versus-pull but whether reading
  it requires leaving the editor. What makes the command work is the line in
  CLAUDE.md telling an agent to run it — delivery moved from a human habit with
  a 0/4 record to something that happens at the start of a session. If that
  line gets deleted, this reverts to the same defect every release before it
  had.
- `host_game_index` is capped at 10 in KV to bound the key space. Fine for the
  question being asked; it would need revisiting before anyone studies the tail.
- The buzzer wire protocol still has no end-of-game signal (`BuzzerPhase` is
  `idle | open | locked`, `ClientMessage` has no `host:end`), so the player's
  phone cannot react to the game finishing. `buzz_cta` uses "a round has
  resolved" as the nearest available proxy. If its conversion comes in clearly
  below `join_submitted`, that gap is the signal that the protocol change is
  worth making.
- Route handlers still have no unit tests anywhere in this repo. The two added
  here are shells over `lib/loop-redirect.ts` and `lib/pulse.ts`, which are
  tested, but the 302 status, the `Location` header and the `Cache-Control` are
  verified only by reading them.

## [1.2.0] - 2026-08-09

### Fixed

- **A cover, a nursery rhyme, or an unrelated song sharing the title could be played instead of the track on the answer card — and cached as correct for a year.** `pickItunes` took `(results, track)`: the artist was never passed in, let alone checked. Its "exact match" compared `trackName` only, and its fallback was `results.find(r => r.previewUrl)` — literally the first playable result. That fallback is reached constantly, because `askUpstream`'s second iTunes query is the bare title with the artist deliberately stripped, so upstream ranks by popularity alone. Measured against the live API: `Hello` returns Pinkfong's nursery rhyme rather than Adele's, `Alone` returns Heart's 1987 single rather than Marshmello's, `小幸運` returns a cover. The pick was then written to KV as `found` and held for `FOUND_TTL_SECONDS` — a year — and never revisited, since `&refresh=1` repairs rotted URLs, not wrong songs. For a guessing game this is worse than reporting no audio: the clip plays, and then the answer card contradicts it.
  - **`pickCandidate` (replacing `pickItunes`) decides on three signals arranged as a tier list**, because none of them survives every case. Credits are routinely translated — iTunes returns 盧廣仲 as "Crowd Lu" and 田馥甄 as "Hebe Tien" — while a cover shares the original's title by definition, so on a CJK track the only string that lines up frequently belongs to the wrong recording. Running time is translated by nobody: measured against live data the true match agrees with Spotify to within 0–6ms, which is exactly what a re-recording does not do.
    - **The title's two directions are not symmetric**, which is why this is a tier list and not a weighted score. A title *match* is strong evidence (few unrelated recordings share one); a title *miss* is weak evidence (it usually just means "translated"). So the ranking flips on whether the credit is verified: with the artist confirmed a title miss means "different song by the same artist" and the title outranks the clock; with the artist unverifiable a title match means "someone else's cover" and the clock outranks the title. Four tiers, in order: artist+title, artist, duration, then (only when not `requireVerified`) title, then upstream's own first pick. Ties inside a tier go to the closest running time, then to upstream's ranking — which is why a finer "…and the duration agrees" tier above each of the first two would be unreachable code rather than a stricter rule.
    - An earlier cut of this ranked duration above an artist+title match unconditionally, which **regressed 1.1.0**: a remaster sits further off Spotify's clock than a sibling album track does, so asking for `Karma Police` (3s off, exact title) against `Lucky` (500ms off, same artist) played `Lucky`. Caught by the ship coverage audit, pinned by `keeps an exact title outside the window over a sibling track inside it`.
  - **`requireVerified` gates the title-only queries, and only those.** Applying the same check to the queries that already carried the artist upstream looks like an obvious tightening and is a catalogue-wide outage for CJK, where no string matches at all — those rely on upstream's own ranking, which was given the artist. A rejected result is `empty`, not `absent`, so the next source gets its turn and nothing is recorded as a fact about the recording.
  - **`artistMatches` compares on whole-token boundaries**, so "Marshmello" matches iTunes' "Marshmello & Noah Cyrus" but "Sia" does not match "Sian Evans". CJK has no spaces to anchor on and falls back to a plain substring.
  - **`durationMs` is threaded from `Track` through `PreviewBatchTrack`, both preview routes and `PreviewQuery`.** Optional the whole way: an older client, or a track whose length is unknown, matches on names alone exactly as before. It is *not* part of the cache key, so nothing cold-starts. `DURATION_TOLERANCE_MS` is 2s — far wider than the real agreement, to absorb Deezer reporting whole seconds — and therefore wide enough to admit a different song by the same artist (小幸運 and Hebe Tien's Forever Love are 768ms apart), which is why candidates are sorted by drift and the closest wins rather than the first inside the window.
  - **Deezer is picked the same way.** `queryDeezer` previously did `data.find(r => r.preview)` with no title or artist check at all; it now maps onto the same `Candidate` shape (`duration` × 1000) and goes through `pickCandidate`.

- **Every upstream call is bounded by `UPSTREAM_TIMEOUT_MS` (2.5s).** `getPreviews` gates only the *start* of each resolution against its deadline and `fetch` carried no signal, so one stalled socket could take the whole function past the platform limit — and a batch that dies returns nothing at all, dropping every track onto the lazy path. More likely since `requireVerified` makes the iTunes-to-Deezer handover more common.

### Changed

- **iTunes is asked once, not twice, when a track has no artist.** `askUpstream`'s query list was `[\`${track} ${artist}\`.trim(), track]`, and with an empty artist those two strings are byte-identical — every such lookup spent a second upstream call re-asking a question it had just had answered. The title-only follow-up is now appended only when there is an artist to verify the answer against, which is the same condition that makes it safe.

### Removed

- **`Track.previewUrl`, and the three places that read it.** Spotify deprecated `preview_url` in Nov 2024; measured against this app's Client Credentials it is `null` for **0/20** tracks across four markets (none, US, TW, JP). So `convertSpotifyTrack` was writing a permanently-null field into every payload — sessionStorage, the KV playlist cache, `/api/playlist` responses, and 48 baked entries in `lib/builtin-playlists-data.json` — while `app/game/page.tsx` carried two branches that could never be taken: a `.filter(t => !t.previewUrl)` that never filtered anything and a `track.previewUrl ?? cached` whose left side was always null. Removed together with `preview_url` on the `SpotifyTrack` interface. The dead branch was also actively misleading: it reads as though Spotify still supplies the audio, when in fact every clip the app plays comes from iTunes or Deezer.

### Known gaps

- **This fix reaches only tracks nobody has played yet, and that is the largest gap in the release.** `recordToResult` returns `found` for any record holding a URL, positive entries are held a year, the cache key is deliberately unversioned, and `&refresh=1` re-confirms the stored `itunesTrackId` rather than re-picking — so every wrong clip the 1.1.0 picker wrote keeps being served for up to a year. Production was logging `hits=536 misses=505` when this shipped: about half of all preview questions are answered from exactly those entries.
  - A picker-generation stamp on `PreviewRecord` was built during this release's ship review and **backed out**, because an adversarial pass reproduced three ways it made things worse than the stale pick it repaired. Recorded here as the spec for doing it properly:
    1. **A re-pick must not take `resolveAndStore`'s `lookup?id=` shortcut.** Wiring it to `options.refresh` alone means the first `<audio>` error on a pre-1.2.0 track re-confirms the very recording under suspicion and stamps it current — permanently laundering the bug, in the one code path most likely to hit the oldest entries.
    2. **Re-picks need their own admission budget, separate from cold misses.** Superseding the whole positive corpus at once turns a fully-cached 25-track game from 0 upstream calls into 25 budget slots and up to 125 calls. Against `PREVIEW_MAX_LOOKUPS_PER_MINUTE`'s 120 that is under five warm games a minute, site-wide, on deploy day.
    3. **It has to converge under throttling.** Keeping the old URL without stamping it means the next request retries, forever — and the retries are what sustain the throttling.
  - Related and unfixed: a caller with no `durationMs` (an old bundle mid-rollout) writes its weaker name-only pick under the same shared key with the same year-long TTL.

- **A result rejected on verification is cached as `absent`, for a week.** When every candidate fails both checks, `pickCandidate` returns `empty`, which becomes `absent` with `ABSENT_TTL_SECONDS`. But `absent` is documented in this module as a fact about the *recording* — "nothing anywhere has a clip" — and here a clip demonstrably exists; we declined it. That is a new class of week-long false `absent`, and it is invisible in exactly the way the 1.1.0 bug was. Kept deliberately for now: mapping it to `unavailable`'s 90s would re-query, forever and every 90 seconds, every track whose only upstream match is a cover — which is the upstream drain this module exists to prevent. The honest fix is a fourth outcome (`rejected`, cached for hours rather than a week), not a TTL swap.
- `DURATION_TOLERANCE_MS = 2000` is sized for Deezer's whole-second granularity, not for how close the real matches are (0–6ms). A cover mastered to within two seconds of the original still wins if it also outranks the original *and* the credit cannot be verified — rare, and now needs both failures at once rather than either.
- `scripts/fetch-builtin-playlists.mjs` vets bundled tracks with its own stricter artist gate rather than the runtime's `pickCandidate`, and has no Spotify duration on that path to compare against. Comments now say so; the divergence itself is unaddressed.
- **`artistMatches` admits a superset credit, which is the tribute-band naming convention.** Whole-token containment makes `artistMatches("Queen Tribute Band", "Queen")` true, and it is the title-only queries — ranked by popularity, where tribute recordings surface — that rely on the check. Duration does not save it: the clock is only ever a tie-break inside a tier, never a veto, so a single candidate with a wildly wrong running time is accepted unopposed. Closing this wants a credit-separator boundary (`&`, `feat`, `,`, `with`) plus a gross-drift veto.
- **Every admission layer fails open on the same dependency.** `readRecords`, `claimLookupBudget` and `isCoolingDown` each degrade to "allow" on a KV error — individually correct, collectively meaning an Upstash outage removes the cache, the global budget and both cooldowns at the same instant, leaving only per-IP limits against a full five-call fan-out per request. A module-scope fallback counter would blunt it.
- Tracks reaching `/api/preview` without a `durationMs` — an older cached client, or any caller that doesn't pass it — fall back to name matching alone, i.e. to the 1.1.0 behaviour minus the title-only hole.
- `artistMatches` cannot see through translation and is not meant to; the duration signal is what covers that case. A track that is *both* credited under a translated name and has no known duration gets neither signal, and falls through to upstream's ranking.
- The daily counters still record a `&refresh=1` as a miss, so the logged hit rate understates the cache — a refresh is the cheapest upstream path there is (one `lookup?id=`) and is only possible *because* the cache stored the id. Splitting it into its own counter would make `rate=` mean "cold lookups" and give URL rot its own number.

## [1.1.0] - 2026-08-03

### Fixed

- **A throttled preview lookup was cached as "this song has no audio" for a week.** `resolveFromUpstream` in `app/api/preview/route.ts` mapped every failure onto `previewUrl: null` — a 403 from a throttled iTunes, a dropped connection, a 500, all of them — and `writeCache` then stored that for `MISS_TTL_SECONDS`. So one throttled minute at peak marked a slice of the catalogue silent for seven days, on a path where every visitor shares the deploy's egress IP. It never reproduced locally, because a laptop's own IP is never the one being throttled, and it presented as a catalogue gap rather than as throttling — the exact misreading the file's own header comment warned about, reintroduced by the cache write below it.
  - **`lib/preview-cache.ts` (new)** — the resolution and caching logic, extracted from the route so `POST /api/preview/batch` shares it, with three outcomes instead of two. `found` is cached a year, `absent` (upstream answered and has nothing) a week, `unavailable` (we could not ask) **90 seconds**. Only a clean, complete reply may produce `absent`; a source that was skipped, refused us, or failed mid-question makes the whole lookup `unavailable`. The asymmetry is the point: a wrong `absent` lasts a week and is invisible, a wrong `unavailable` costs one retry.
  - **iTunes signals throttling with `403`, not 429**, and **Deezer reports a spent quota in the body of a `200`** (`{error:{code:4}}`). Checking only 429, or only the status, is how the refusal got classified as an empty result set to begin with. A non-OK status of any kind is now `unavailable` too: nothing upstream can say with a 5xx is evidence about a recording.
  - **The client half has the same rule.** `lib/preview-client.ts` (new) resolves every network failure to `unavailable`, never `absent`, and the game page's `previewCache` ref now stores *settled* answers only — it used to write whatever came back, so a failed fetch mid-party left that track silent for the rest of the game.
  - **The cache key is deliberately not versioned.** The stored record is a strict superset of the old `{previewUrl}` shape, so live entries keep reading as hits; bumping a version the way `lib/playlist-cache.ts` does would cold-start every entry in production at once, which is the upstream burst this module exists to prevent. Legacy nulls are read as `absent` for the same reason — some are poisoned by this bug, but re-resolving all of them at once is the stampede that poisoned them, and they age out within the week.

- **`429 QUOTA_EXCEEDED` from Spotify on `/api/playlist`.** Nothing anywhere cached a playlist: `getPlaylistWithTracks` went to the network on every single call, so the same URL re-paginated in full on every host retry, every room submit, and for every player in a room who pasted the same link. Meanwhile Spotify's quota is per *client id* — one budget shared by the whole user base — while every limiter in `lib/rate-limit.ts` is keyed by IP, so N phones each got a fresh allowance against it. Five compounding causes, fixed together:
  - **`lib/playlist-cache.ts` (new)** — KV cache keyed by playlist id, 6h on a hit. A repeat load now costs zero upstream calls. Reads and writes are wrapped so a KV outage degrades to "slower", never "broken", the same contract `app/api/preview/route.ts` follows. This is not a reversal of the token cache's deliberate no-KV decision (`lib/spotify.ts`): a token has no fallback, a playlist does.
  - **In-flight coalescing** in the same module. One Mixed-mode Start fires a request per contributor and a QR room gets a burst of simultaneous submits; duplicate URLs in either used to mean duplicate pagination, because the cache write lands too late to help its own siblings.
  - **A 429 cooldown**, in KV so every lambda instance sees it. Without it a throttled window is self-sustaining — every host sees an error, every host retries, the retries keep the quota pinned. One 429 now parks all *uncached* loads for the duration Spotify asked for (clamped to 30s–15min); cached playlists keep serving, so a party already mid-game is unaffected by someone else's throttling.
  - **A proactive global budget** (`SPOTIFY_MAX_LOADS_PER_MINUTE`, default 40), a KV `incr` counter shared across instances. The cooldown above is reactive — it only helps once Spotify has already refused something. This is the half that stops us getting there: a spike, a scripted client, or a dozen rooms starting at once is refused here rather than spending the quota to find out. Counted in *loads*, not requests; one cold load is 1 metadata call plus up to 5 track pages, so the default works out to roughly 240 upstream requests a minute. Fails **open** on a KV error — losing the safety net has to mean "back to how it was", not "nobody can play".
  - **`limit=50` → `limit=100`** in `fetchPlaylistTracks`, Spotify's documented maximum. Every playlist was costing exactly twice the requests it needed to.
  - **`MAX_PLAYLIST_TRACKS = 500`**, replacing an unbounded `while (data.next)` loop. A 4,000-track playlist was 40 upstream requests for a game that then plays at most 50 of them.

### Added

- **Admission control in front of iTunes and Deezer**, mirroring what `lib/playlist-cache.ts` already does for Spotify, because previews are the hotter path: Spotify is called once per *playlist*, these are called once per *track*, so a cold 50-song game is 50 lookups of up to 5 upstream calls each. Nothing bounded that before — `enforceRateLimit` is per-IP, and every visitor got a fresh allowance against the one egress IP they all share.
  - **A global lookup budget** (`PREVIEW_MAX_LOOKUPS_PER_MINUTE`, default 120), a KV `incr` counter shared across instances. Counted in lookups, not requests: a found track costs one upstream call, one with no preview anywhere costs five. Apple documents roughly 20 calls a minute and in practice allows a good deal more, so the default sits between the two. Fails **open** on a KV error — losing the safety net has to mean "back to how it was", not "nobody hears any music". A refused lookup is *not* cached: the claim is already one cheap atomic op and self-limiting, where a marker per track would spend a KV write during the exact spike being ridden out.
  - **A per-source cooldown**, in KV so every instance sees it, started only when a source *explicitly* refuses us (403/429, or Deezer's quota body). While iTunes is parked the lookup goes straight to Deezer and vice versa, so the saving is the call never made. A dropped connection is `unavailable` but does **not** park the source — one flaky socket is not a rate limit, and parking the better source over it would turn a blip into a site-wide outage.
  - **Daily hit/miss/unavailable counters**, logged on misses only (`[preview-cache] miss hits=… misses=… unavailable=… rate=…`) and readable via `getPreviewCacheStats()`. `unavailable` rising while `misses` stays flat is throttling — the number that used to be silently recorded as a catalogue gap instead.

- **`POST /api/preview/batch`** — resolves a whole game's previews in one request, prefetched by the game page on mount. The reason is the KV bill as much as the upstream one: reading 50 tracks one key at a time is 50 Upstash commands and 50 round trips, where the new `KvStore.mget` is one of each. It also moves the lookup *off* the critical path of every round — resolving lazily meant a throttled minute reached the host as a dead Play button mid-party, the one moment there is nothing to be done about it. Strictly an optimisation: anything the batch defers or is refused comes back `unavailable`, and the per-track `GET` picks it up exactly as before.
  - Bounded three ways, so one cold 50-song start cannot starve every other party on the site: at most 25 tracks resolved upstream per batch, a 6s wall-clock deadline (a serverless function that hits its hard limit returns *nothing*, which is strictly worse than returning what it had), and the same global budget, claimed all-or-nothing so a game defers cleanly rather than stopping halfway through its own playlist. Deferred tracks are not written to KV — nothing refused them, and a marker would suppress the lazy lookup meant to pick them up.
  - `KvStore` gains `mget` and an optional `by` count on `incr`. The second exists so the batch's own stats and budget claims don't spend one command per track and undo the saving the first just made.

- **`&refresh=1` on `GET /api/preview`**, and the `<audio>` `error` handler that fires it. Preview clips sit on a CDN that rotates its URLs, so a cached hit can go dead long before it expires — which is the trade the year-long positive TTL makes, and this is the other half of it. The stored `itunesTrackId` makes the repair one `lookup?id=` call instead of the five-call search fan-out, falling back to a full search if the id has been retired. Once per track per game (a URL that fails twice is not a rotated one), and on its own much tighter rate-limit bucket, since bypassing the cache is the one parameter here that can be turned into an upstream amplifier.

- **Bilingual error messages, everywhere a player can be shown one.** Until now every failure was an English sentence built at the point it was thrown — except the Spotify 404, which was hardcoded *Traditional Chinese* and shown to everyone, so the two languages were already mixed and both were wrong for half the audience. `lib/error-messages.ts` (new) is now the only place an error string exists: one `AppErrorCode` union, one `Record<AppErrorCode, {en, zh}>` table, so a missing translation is a compile error rather than a silent English fallback — the same trick `lib/changelog.ts` uses.
  - **The server sends a code, never a sentence.** A room is read by several devices at once and nothing in a request says what language the *reader* wants: `/api/playlist` is called on behalf of other people's phones in Mixed mode, and `lib/playlist-cache.ts` caches 404s for ten minutes, so localising server-side would freeze whichever language wrote the entry into everyone else's screen. Each client renders the code itself. The English string still rides along in `error` for logs and for any client older than the code it was sent.
  - **The reader's device picks the language** (`detectErrorLocale`, `useErrorLocale`). `/zh` is a landing page with no error surfaces, while every screen that *can* fail is reached by scanning someone else's QR — a Taiwanese guest joining an English host's room still has to be able to read why their playlist was refused. Detected in an effect, not during render, so the server-rendered join pages don't hydrate against a different string.
  - `tests/error-messages.test.ts` enforces what a type cannot: both languages present and different, the same `{placeholders}` in both, placeholders only on the codes whose callers actually pass params, every `BuzzerErrorCode` mapped to a code that exists, and — in both languages — that none of the throttling messages tells the host to check their playlist is public.
- **Random sampling for oversized playlists.** A playlist longer than `MAX_PLAYLIST_TRACKS` is no longer read front-to-back: the first page reports the real length, and the rest of the page budget goes on randomly chosen pages spread across the whole playlist. Taking the first 500 of a 4,000-track playlist would mean the same songs every single game, and whatever the owner happened to add first. Sampling is by *page* rather than by track, because a page is what a request buys and sampling finer would cost more requests — the one thing this whole change exists to avoid. Page 0 is always among the candidates, since reading it is how the length is discovered, so the first 100 tracks are slightly over-represented; everything after them is uniform. Playlists that fit are still read whole and in order.
  - Sampled entries cache for 1h rather than 6h. The TTL is also how long everyone is stuck with the same draw, and six hours of it would undo the point of sampling.
  - `shuffle()` is Fisher-Yates. `Array#sort` with a random comparator, which the setup page still uses for its own shuffle, is not a uniform permutation.
- **Cache hit-rate instrumentation.** Hit/miss counters in KV, bucketed by day, held a week, readable via `getCacheStats()`. The running rate is logged on every *miss* rather than every load: once the cache is working, misses are the rare case, so the instrumentation gets quieter exactly as things get healthier and a sudden run of lines is itself the signal. Previously "did this work" could only be answered by the absence of 429s, which is indistinguishable from a quiet evening.
  - The line names its own caller (`source=playlist-api` / `source=room-submit`, threaded through `loadPlaylist`). Vercel attributes a log line to whichever request its instance happened to be serving, so a miss from `POST /api/room/[code]/submit` can surface against a concurrent `GET .../pool` — a route that never touches this file. Reading the method off the log row then points at a code path that cannot produce the line. `source=unknown` is the default, so a future caller that forgets says so in the logs instead of loading anonymously.
  - Replayed 404s are counted separately (`negative=`) as well as inside `hits`. They are real hits — answered without touching Spotify, which is all the rate claims to measure — but they are the one kind a *broken* input produces on repeat, so a host retrying a playlist they made private used to push the rate up. `hits - negativeHits` is the number that describes real playlists.

### Changed

- `/api/preview` answers `{previewUrl, status}` rather than `{previewUrl}` alone. `previewUrl` is unchanged so an older client keeps working; it just cannot tell "there is no clip" from "we couldn't reach anyone", which is the whole distinction. `preview_miss` in `lib/analytics.ts` carries the same split as a bucketed `reason` param — the two call for opposite responses (curate around a catalogue gap; fix our own throttling), and reading the second as the first is what sent us hunting for songs that were never missing. Needs registering as a GA4 custom dimension before it appears in reports.
- The game page no longer re-asks for a track it already knows has no clip. `previewCache.current[id] ?? track.previewUrl` treated a cached `null` as "not asked", so every press of Play on a silent track re-ran the whole lookup; `undefined` now means "never asked" and `null` means settled.
- `getPlaylistWithTracks` ties its two concurrent calls to an `AbortController`. `Promise.all` rejects on the first failure and the route returns, but the losing half used to keep paginating afterwards — spending quota on a request nobody was waiting for, and emitting `console.error` with no request context. That is the whole explanation for "Spotify tracks fetch error" appearing under `/api/preview` in the production logs; `/api/preview` never called Spotify at all.
- `/api/playlist` returns **429 and 404 as themselves** instead of flattening every upstream failure into `400 + message`, and sets `Retry-After` on a 429. The client could not previously tell "your playlist is wrong" from "we are throttled", so the UI told throttled hosts to check their URL was public — sending them straight back into retrying against a spent quota. The 429 message now says the URL is fine and gives a wait.
- `submitToRoom` runs the duplicate-name and room-full checks against the record it already holds *before* fetching the playlist. Those rejections used to cost a full pagination and then answer 409. The authoritative re-check inside the write loop is unchanged; both now share `assertCanJoin`.
- Mixed mode's Start button loads contributor playlists two at a time (`MIXED_FETCH_CONCURRENCY`) instead of all 12 at once, and reports a 429 as a wait rather than as "remove or fix" the contributor's playlist.
- Every API route answers a failure as `{ error, code }` (and `retryAfter` where there is a wait) through one helper, `errorResponse` in `lib/api-error.ts`. `SpotifyApiError`, `RoomError` and `BuzzerUnavailableError` are constructed from a code rather than a message; their `message` is now the English rendering, kept for `console.error` and never for the UI. `enforceRateLimit` takes a code instead of a sentence.
- `submitToRoom` carries an upstream failure's code and status through instead of flattening every one into `422 + message`. A player submitting during a Spotify cooldown was being told their playlist was the problem — the same mistake `/api/playlist` was fixed for above, in the one place it was still being made.
- `/api/playlist` responses no longer carry `rawJson`. Every consumer already dropped it via `stripTrackForStorage`; keeping it made cache entries and response bodies roughly an order of magnitude larger than they needed to be.

### Known gaps

- `SPOTIFY_MAX_LOADS_PER_MINUTE`'s default of 40 is a guess. The right value depends on which quota tier the Spotify app is on, which the code cannot find out — hence the env var. Watch the hit-rate log for a week and tune.
- The global budget is a fixed window, so it can pass up to 2× the limit across a window boundary, same caveat as `lib/rate-limit.ts`. Acceptable: the cooldown catches the overshoot.
- `MAX_PLAYLIST_TRACKS` makes "All" mean "a random 500". Invisible for any playlist a party would realistically use, but it is a real behaviour change, and `truncated` is returned but not yet surfaced anywhere in the UI — a host with a 4,000-track playlist gets no indication they're playing a sample.
- Hit rate is logged and readable in-process but has no endpoint, so checking it means grepping Vercel logs. Deliberate: an endpoint would need an auth story for what is currently a two-line grep.
- Only *errors* are bilingual. The setup page, the game page and both join pages are still English, so a Chinese-speaking player now reads a Chinese error inside an English screen. That is the right order to do it in — an error is the one string that appears when someone is already stuck — but the rest of the UI is the obvious next piece.
- The language is read from `navigator.language` with no way to override it. Fine while only errors are translated; a real language switcher wants a stored preference, and `detectErrorLocale` takes its tag as an argument so that can be added without touching call sites.
- The buzzer Worker still sends an English `message` alongside its code. Harmless — the client renders the code and uses the message only for a code it doesn't recognise — but it means the Worker's strings are not covered by the translation test, since `lib/buzzer-protocol.ts` is shared verbatim with the Worker and must stay dependency-free.

## [1.0.0] - 2026-07-30

The 1.0 line is drawn here rather than at a feature: the party game, Buzzer Mode,
Mixed Playlist Mode, the PWA and the bilingual site are all shipped and stable,
and this release makes the two things a 1.0 needs — release notes a player can
read, and enough instrumentation to know whether the newest feature actually
works for people who are not us.

### Added

- **Room funnel telemetry.** The room feature shipped in 0.3.0 with only the host side instrumented, which left the funnel without a denominator: `room_submission_received` counts submissions that *landed*, so a room with one submission was indistinguishable from one scan that worked and eight that bounced. The player side had no events at all — `app/j/[code]/page.tsx` did not import `trackEvent`. Six events close it:
  - `room_join_opened` (`join_page`, `wants_playlist`) — fires on every landing at `/buzz/[code]` and `/j/[code]`, including the ones that go no further. This is the denominator; `buzz_player_joined` only ever counted phones that made it.
  - `room_submission_sent` (`submitted_by`, `track_count`) and `room_submission_failed` (`submitted_by`, `reason`) — the phone's own view of submitting, which the host's poll cannot see: a player who hits an error never reaches the mailbox, so host-side counting reads it as "never scanned". `reason: "too_late"` is the 410 specifically, i.e. arrived after the host built the pool — a design question about when the mailbox closes, not a bug, and worth separating from real errors.
  - `room_open_failed` (`room_jobs`, `reason`) — a room that never opens is the one failure the funnel cannot infer, because the host gives up and every downstream event simply never happens. `reason: "buzzer_unavailable"` is split out because it means the Worker is down for everyone rather than that this host did something wrong.
  - `room_start_failed` (`contributor_count`) — a full room whose pool was refused: every playlist in, still no game.
  - `changelog_opened` (`version`) — reads of the panel below, attributed to the release being read.
- **A "What's new" overlay** in the footer of `/`, `/about` and `/zh`, replacing nothing — there was previously no way for a player to find out what changed. An overlay rather than a `/changelog` route on purpose: release notes are a detour, not a destination, and a navigation would discard the half-configured setup form, whose state lives in React. It would also want indexing, sitemap and `hreflang` entries for content with no search value.
  - Content lives in `lib/changelog.ts`, hand-written and deliberately *not* generated from this file. This one is a maintainer's record and includes a todo list; that one is for someone who came to play a party game.
  - Every entry is bilingual, as parallel `text`/`textZh` fields on one object rather than two lists. `/zh` is written natively rather than translated and its footer says 回報問題, so an English-only panel opening off it would undo the one thing that page is for. Parallel fields make a missing translation a type error instead of a silent English fallback.
  - Renders through a portal into `document.body`. The homepage footer sits inside `.fade-in` containers whose finished animation leaves a non-`none` transform behind, which makes them the containing block for `position: fixed` — an inline overlay was clipped to the footer.
  - Escape, backdrop click, body scroll lock, Tab trapped inside the dialog, focus restored to the trigger on close.

### Changed

- `room_created` and `buzz_room_created` now carry `room_jobs` (`"playlists" | "buzzer" | "both"`), previously `Record<string, never>`. A combined room fires *both* events, and without the param GA4's standard reports cannot tell that pair from two unrelated rooms opened in one session.
- Failure reasons on the new events are bucketed enums, never the raw error message. Messages come from upstream APIs and from pasted user input, so forwarding them verbatim would both blow up parameter cardinality and risk carrying a playlist URL into GA4. A test asserts the bucketing.
- `roomJobs()` moved from a module-private helper in `components/room-panel.tsx` to an export of `lib/analytics.ts`, beside the `RoomJobs` type it returns. It decides `room_jobs` on every room-created and room-open-failed event, so getting it wrong mislabels the whole funnel rather than merely dropping an event — and a private function inside a component is unreachable from a suite that covers `lib/` only. Now has tests for all three branches.
- `.link-btn` gained `cursor: pointer` and an explicit `line-height` in all three page styles, since it is now applied to a `<button>` as well as an `<a>` and buttons inherit neither.

### Known gaps

- Every new parameter needs registering as a GA4 custom dimension (event-scoped) before it appears in anything but Realtime and DebugView, and registration is not retroactive. `track_count` wants to be a custom *metric*, not a dimension.
- `trackEvent` no-ops when `NODE_ENV !== "production"`, so none of this can be verified against `next dev` in GA4 itself — only via the `console.debug` line it falls back to. Confirming the real pipeline means deploying and using DebugView.
- `room_join_opened` fires per page load, not per person. A player whose phone drops Wi-Fi and reloads counts twice, so the scan-to-submit rate is a floor rather than an exact figure.
- The overlay's release list is hand-maintained alongside this file. Nothing enforces that a release updates both; the tests only check ordering, non-emptiness and that both languages are present for whatever is there.

## [0.4.0] - 2026-07-29

### Added

- **Traditional Chinese landing page at `/zh`.** The site only ranked for the brand string "guessong" — a query nobody types unless they already know us. English head terms ("guess the song", "guess song") are a red ocean of Heardle clones, but the Chinese equivalents are not, and the audience is already here: the homepage hero has carried a Chinese line since launch. `/zh` is written natively rather than translated, and its `<h1>` is the keyword itself (`猜歌遊戲`) rather than the brand, because unlike `/` it has no brand identity to protect. Carries its own `HowTo` and `FAQPage` JSON-LD in `zh-TW`, and the homepage's Chinese hero line is now the crawl path into it, so the anchor text is the keyword instead of sitting next to it.
- **`hreflang` annotations** across `/` and `/zh` (`en`, `zh-TW`, `x-default`), emitted both as `<link rel="alternate">` tags and in `sitemap.xml`. Both URLs carry the full annotation set — a one-sided declaration is a weaker signal than none — and the visible language switcher on `/zh` points at `/` to match what the annotation claims.
- **`FAQPage` structured data on the homepage** and **`HowTo` on `/about`**, the latter generated from the existing `STEPS` array so the schema cannot drift from what the page actually renders.

### Changed

- **The homepage now has content for a search engine to read.** It was a setup form and roughly 50 words of prose, which left Google nothing to match "guess the song game" against except the brand string. Added a "What is GuessSong?" section and six FAQs — 588 words, all of it useful to a first-time visitor too, not keyword filler. The hero tagline ("Play a clip. Guess the song. Compete.") became an `<h2>` so the phrase people actually search for is a heading; the `<h1>` stays `GuessSong` and the hero is visually unchanged.
- Titles and descriptions across `/` and `/about` lead with the generic phrase instead of the brand. `/about` is now "How to Play the Guess the Song Game".
- Trimmed `keywords` from 22 entries to 11. Google has ignored the tag since 2009; the list is kept only because Bing still weighs it slightly, and a focused list is worth more there than a long one.
- Added an explicit canonical for the homepage. It's a client component and can't export its own metadata, so it lives in the root layout.

### Fixed

- `/buzz` and `/j` are now disallowed in `robots.txt`. They're ephemeral room codes that 404 once the room's TTL expires, so crawling them spent budget on pages guaranteed to rot.

### Known gaps

- The root layout owns `<html lang="en">` and Next.js only lets the root layout render `<html>`, so `/zh` scopes its language with `lang="zh-Hant-TW"` on its `<main>` instead. `hreflang` is what Google keys off, so ranking is unaffected, but a screen reader that only checks the root element will read the page with an English voice. Fixing it properly means moving every route into a `(lang)` route group with per-locale root layouts.
- Only `/` and `/zh` form an `hreflang` cluster. `/about` has no Chinese counterpart of its own — `/zh` covers that content — so it is deliberately left out rather than pointed at a page that isn't its translation.
- `/zh` duplicates about 200 lines of CSS from `app/about/page.tsx`. That matches the project's per-page `<style>` block convention, but a third page in this style is the point where the shared rules should be extracted.

## [0.3.0] - 2026-07-29

### Added

- **Buzzer Mode** — every player gets a buzzer on their own phone, so the host can stop refereeing "who said it first" and play too. Opt-in per game, and only offered when `NEXT_PUBLIC_BUZZER_WS_URL` is set, so merging this ships it dark.
  - Runs as a **Cloudflare Worker + Durable Object** (`worker/`), separate from the Next.js app on Vercel. The whole game hinges on "who pressed first" being one atomic server-side decision; a DO is single-threaded and addressed by room code, so every phone in a party reaches the same instance and the buzz handler runs to completion without another buzz interleaving. No lock, no CAS, no retry loop. Vercel can't host this itself — its WebSocket connections aren't guaranteed to land on the same function instance, so there'd be nothing to broadcast a room to. Reverses Premise 3 ("no realtime layer") of `dev_docs`' 2026-07-29 design doc.
  - Player page at `/buzz/[code]`: live socket, buzz button, queue position. Identity is a `playerId` in localStorage rather than the socket, so a phone that locks, drops Wi-Fi, or backgrounds reconnects into the same seat.
  - The host buzzes too, from the game screen, with **space** as their buzzer — they're already at the keyboard running clips, and making them pick up a second device was the thing this feature exists to stop.
  - Wrong answers pass the question down the buzz queue instead of ending the round.
  - The scoreboard is driven by whoever actually joined the room (`mergeRoomRoster`), additive only, so a player who drops out keeps the points they earned.
  - New telemetry shaped to answer questions that need n≈4000 rather than n=1: `buzz_received`, `buzz_round_resolved`, `buzz_player_joined`, and `peak_phone_count` on `game_finished`.
  - New modules: `lib/buzzer-protocol.ts` (wire types, imported verbatim by both sides of the network boundary), `lib/buzzer-client.ts`, `lib/use-buzzer-socket.ts`, `components/buzzer-button.tsx`, `components/buzzer-host-panel.tsx`.
- **One room, one code, one QR.** Buzzer Mode and Mixed Playlist Mode were two independent room systems, and a game could end up using both — players scanned twice, for two different codes, on two different pages. They now share a single code.
  - Sharing was rejected earlier for a real reason: the playlist code is shown to every player, and the Worker hands its host token to whoever POSTs a code first, so any guest could have claimed the buzzers. That dies if the host claims the Durable Object **first**, opens the Upstash mailbox under that same code second, and only then shows it — the code is never public before the host holds the DO. That ordering lives in `lib/room-client.ts` and a test asserts the call order, not just the result.
  - `createRoom()` takes an optional requested code; a code already in use is a `409`, never a silent join into someone else's mailbox.
  - The join link routes to `/buzz/[code]` when there is a buzzer, with `?p=1` when the room also collects playlists — a hint for the form, not a permission. `/j/[code]` still serves Mixed-without-buzzer unchanged.
  - `components/room-panel.tsx` replaces both former lobbies and merges its roster from the live socket and the mailbox poll.
- **The host can add their own playlist** in Mixed Playlist Mode's QR flow. Everyone else contributes by scanning the code on the host's screen, which the host cannot do — they *are* the screen. Missing since the mode shipped; they either sat out of their own party's pool or had to open the join link on a second device.
- **A clip transport for the host**: buzzing in pauses the music so the room can hear the answer, and `Resume` / `Stop` / `Replay` stay available until `Reveal Answer` ends the round.

### Changed

- The room step moved to the **bottom** of the setup page, after every setting. The code is what turns a configured game into a gathering, and printing it before the clip length was even picked meant people scanned into a room whose settings were still moving.
- Mixed Playlist Mode's start gate counts **playlists**, not players, and the host's own contribution counts toward it — so one guest plus the host is a startable 2-player mix. "Waiting for 1 more player" read as "wait for another guest" when what was missing was the host's own playlist.
- The game page uses **one corner radius** (`--radius`, 12px) for every rectangular surface and control; it had been five values picked per element plus Tailwind's `rounded`/`lg`/`xl`/`2xl` in the host panel. Only the circular avatar and the 2px progress hairline are exempt.
- The buzzer verdict buttons are content-sized and centred. `Correct +3` was `flex: 1`, so beside a content-sized `Wrong` it ballooned across the card and read as a different class of control.
- The early-buzz penalty was removed rather than made reachable — the buzzer is disabled while the round is idle, so it could never fire.

### Fixed

- `parseGamePayload` rewrote any unrecognised `GameMode` to `"party"`, so a buzzer game silently downgraded to a party game on sessionStorage round-trip with no error anywhere. Replaced with an `isGameMode()` allow-list, matching the `isPlaylistSource()` pattern one line above.
- The host held **two** WebSockets and double-counted every buzz. A "closed" flag shared across effect runs raced on remount; the room deduped the sockets by `playerId` so the phone count looked right, while every analytics event fired twice. All three telemetry curves would have been inflated ~2× and looked plausible enough to act on.
- A wrong room code hung on "connecting" forever. Unknown rooms are refused at the WebSocket upgrade (404), so the socket never opens and the server's `room_expired` message has no transport to arrive on. Never-opened closes are now counted instead.
- `reveal()` resolved the room's round, and the room only accepts a verdict while `locked` — so the exact moment the host started scoring was the moment `Correct` and `Wrong` became silent no-ops.
- `Wrong` left the eliminated player on screen: the reducer treated a known buzz entry that isn't at the head as a duplicate replay rather than a queue advance.
- Buzzer players scored nothing. Names typed at setup fed the scoreboard while names typed on each phone fed the room, and `awardPoint` matches by name — two name spaces that silently drifted apart. They now merge, case-insensitively, since the room already refuses a second "amy" while "Amy" is connected.
- `snapshot?.buzzes ?? []` in a hook dependency minted a fresh array every render, an infinite loop in the first second of every buzzer game. Now `useMemo`.
- The join URL was built from `NEXT_PUBLIC_BASE_URL`, which points at production — so a Vercel preview printed a QR code sending every player to a deployment where the room, and on a feature branch the whole route, doesn't exist. Now `window.location.origin`.
- The end-of-clip deadline was a single `setTimeout` against wall clock, so pausing a 15s clip at 8s would have ended it while still paused and resuming would have finished it instantly. Clip time is now accounted in segments.
- `Replay` didn't clear the running timers before restarting, so a replayed clip could be cut short by the deadline from the run before it.
- The clip transport lost buttons as the phase flipped: `Replay` existed only in `guessing`, so resuming took it away, and the clip running out took `Resume`/`Stop` away. Both phases now render one identical row.
- The Worker refused Vercel preview origins. `ALLOWED_ORIGINS` supports `*` globs, anchored at both ends, where `*` cannot span a `/` — so `https://guesssong-*.vercel.app` can't be widened into `https://guesssong-x.vercel.app.evil.com` by a crafted `Origin` header.
- Neither Worker endpoint was rate limited; the `Origin` check was the only thing in front of them, and that is trivially satisfied by a script running on a page the Worker already allows. The WebSocket upgrade was therefore an unmetered oracle for "does this room code exist", and a 4-character code from a 31-character alphabet is only ~923k combinations. Both endpoints now throttle per `CF-Connecting-IP` (Cloudflare's own header, which a client can't forge, unlike `X-Forwarded-For`) via Workers' `ratelimits` bindings: 60 joins/min, enough for a whole party arriving at once behind one Wi-Fi NAT plus reconnect backoff, and 15 room creations/min. The upgrade is checked *before* `getByName()`, so a code-guessing sweep can't instantiate a Durable Object per guess on its way to being refused.

### Known gaps

- **Buzzer Mode has never been tested on a real phone.** The entire value is on phones; `onPointerDown` timing, `navigator.vibrate`, and iOS long-press suppression have only ever been exercised with synthetic pointer events. No game has been played through to the finish screen with buzzers either.
- Host and player on the *same device* share one `playerId` and collide. Harmless in the real setup (host on a laptop, players on their own phones), but a host who opens the player page to test will break their own session.
- The host's space-bar buzzer is ignored while a button has focus, because space is that button's own activation. A host who clicks `Resume` with the mouse and then reaches for space will press `Stop` instead of buzzing.
- Room codes stay 4 characters from a 31-character alphabet (~923k combinations), chosen so a code is still shoutable across a room. Collisions are detected and retried on both backends, and enumeration is now metered per IP rather than lengthened — but a determined attacker with many IPs still has a smaller space to walk here than a 6-character code would give.
- The host's room state still lives only in React state — a page reload before starting the game orphans the room, now including the buzzer half.

## [0.2.0] - 2026-07-12

### Added

- **Mixed Playlist Mode** (v0–v2 of `dev_docs/guessong-mixed-playlist-spec.md`; v3 async quiz mode not started):
  - **v0 — Pass This Phone**: zero-backend flow where players take turns entering their name + Spotify playlist URL on the host's device, with a masked "✓ added" confirmation between turns. Capped at 12 contributors with duplicate-name rejection, matching the server room's limits.
  - **v1 — QR Code / Share Link room**: host creates a room (`POST /api/room`), players submit playlists via `/j/[code]` by scanning a QR code or receiving a shared link (`Share Join Link` button — same URL either way), host polls submission status and pulls the pooled tracks to start (`GET /api/room/[code]/pool`). Rooms are TTL'd (30 min) and gated behind at least 2 contributors. Backed by Upstash Redis in production, in-memory fallback for local dev. All four room routes are rate-limited per IP.
  - **v1.5 — Guess-the-source scoring**: host scoring panel gained a third dimension, "+2 for guessing whose playlist a track came from." Every player is eligible, including the track's own contributor(s) — sampling means a contributor doesn't know which of their tracks made the pool, so they may not recognize their own track any faster than anyone else.
  - **v2 — Group taste card**: a downloadable "Save Taste Card" image (alongside the existing "Save Results") showing shared tracks across playlists, "Most Obscure Taste," and "Most Mainstream" awards.
  - New shared modules: `lib/mixed-playlist.ts` (cross-playlist fingerprint dedupe + fair per-contributor sampling), `lib/room.ts` + `lib/kv.ts` (room lifecycle + KV abstraction), `lib/rate-limit.ts`, `lib/round-history.ts`, `lib/taste-card.ts`, `lib/result-image.ts` (shared canvas card rendering).
  - `Track.contributors` and `Track.popularity` added to the shared track shape; `GamePayload.mixedPlaylistMeta` added for pool provenance.

### Fixed

- `parseGamePayload`'s `playlistSource` fallback used a binary ternary (`"builtin" : "own"`) that would have silently misclassified the new `"mixed"` source as `"own"` on sessionStorage round-trip; replaced with an allow-list check.
- `submitToRoom`/`consumeRoomPool` read-modify-wrote the whole room record with no atomicity — two players submitting close together could silently clobber each other, and a submission racing a host's "Start" could un-consume an already-started room. Both now re-read the record immediately before writing and retry on a lost write instead of failing silently.
- `GET /api/room/[code]/status` and `GET /api/room/[code]/pool` had no rate limiting, unlike the other two room routes — an unthrottled client could enumerate the ~1M possible 4-char room codes and read active rooms' player names. Both now rate-limit per IP.
- Room submissions stored the full raw Spotify API blob (`Track.rawJson`) per track; a full room could approach Upstash's per-value size limit and made every submission's write cost grow with room size. Submissions are now stripped before storage via the same `stripTrackForStorage` helper already used for sessionStorage.
- `computeMostObscure` credited every contributor of a shared (multi-contributor) track whenever any correct source guess was made, even though the game has no record of which specific contributor was named — inflating the "Most Obscure Taste" stat for tracks that appear in multiple playlists. Now only single-contributor tracks count toward this award.
- `downloadTasteCard`'s canvas height was hardcoded assuming both taste-card awards always render; when only one (or neither) applies, the shared image left unexplained blank space. Height now reflects the actual award count.
- Room-full submissions returned `429` (rate-limit's status code) instead of `409` (conflict), making the two failure modes indistinguishable to a client.
- Host-token comparison in `consumeRoomPool` used `!==` instead of a constant-time comparison.

### Known gaps

- The spec's fourth taste-card award, "most often mistaken for someone else," is not implemented — the host-scoring UI only records whether a source guess was *correct*, never who was guessed instead when it was wrong. Would need a new scoring-UI step to compute.
- Manual "add track via search" fallback for non-Spotify users (KKBOX / YT Music / Apple Music) is deferred past v1's initial scope.
- `getClientIp` trusts the client-supplied `X-Forwarded-For` header verbatim; on a deployment where the edge doesn't strip/overwrite it, rate limits could be bypassed by rotating the header per request.
- The host's room state (`roomCode`/`hostToken`) lives only in React state — a page reload before starting the game orphans the room and any submissions already received.
