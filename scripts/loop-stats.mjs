#!/usr/bin/env node
/**
 * Prints the viral-loop counters. `npm run stats`.
 *
 * The counters written by `/r/[surface]` and `/api/pulse` are useless until
 * something reads them, and the thing that reads them cannot be a dashboard:
 * four separate attempts to go and open GA4 did not happen over eight weeks,
 * which makes "and then go look at it" a step with a measured completion rate
 * of zero rather than a step with a cost. A command in this repo is a
 * different proposition — it runs from the terminal that is already open, and
 * a coding agent can run it unprompted at the start of a session, which is the
 * actual delivery mechanism here.
 *
 * ## Keys are discovered, not reconstructed
 *
 * This script does not hold a copy of the metric list. It asks Redis for
 * everything under `loop:stats:` and parses what comes back. Rebuilding the
 * keys from a hardcoded list here would be a second definition of a format
 * that already lives in `lib/loop-stats.ts`, and that class of drift fails
 * silently — the script would read keys nobody writes and print a confident
 * table of zeros. Discovery also means a metric added later shows up here
 * without anyone remembering to update this file — though only as far as the
 * renderers go, which is what the "Other counters" block at the bottom is for.
 *
 * The only shared knowledge is the `loop:stats:` prefix. If that ever changes
 * this prints "no counters found", which is loud rather than wrong.
 *
 * **Discovery uses `SCAN`, not `KEYS`, and that is not a style preference.**
 * `KEYS` matches against every key in the instance rather than every key under
 * the prefix, so this namespace's size was never the relevant number:
 * `lib/preview-cache.ts` writes one key per track and holds positive entries
 * for a year, and when that set crossed Upstash's ceiling the server began
 * refusing the command outright. `npm run stats` then exits 1 and prints
 * nothing, for a reason with no connection to the loop. Anything that walks
 * this namespace must page a cursor.
 *
 * Usage (the full list is `npm run stats -- --help`, from scripts/stats-window.mjs):
 *   npm run stats                       # last 7 UTC days, today included
 *   npm run stats -- 30                 # last 30 (also --month / --all)
 *   npm run stats -- --since 2026-09-30 # only the days after a release
 *
 * Credentials come from `.env.local` or `.env` (both gitignored), or from the
 * environment if you would rather export them.
 */

import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MAX_DAYS, USAGE, parseWindow, utcDay } from "./stats-window.mjs";
import { TREND_METRICS, dailyRows, formatDailyTrend } from "./daily-trend.mjs";

const PREFIX = "loop:stats:";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Same files Next reads, so there is one place to keep these.
 *
 * `process.loadEnvFile` is a Node built-in (20.12+) — no dotenv, which would be
 * a dependency added purely to read a file the runtime already parses.
 *
 * **Order is inverted on purpose.** It does not overwrite a variable that is
 * already set, so first writer wins; loading `.env.local` first is what gives
 * it precedence over `.env`, matching Next. Anything exported in the shell was
 * set before either call and still beats both.
 */
// Read before the credentials, so --help and a mistyped flag answer without them.
const parsed = parseWindow(process.argv.slice(2));
if (parsed.help) {
  console.log(USAGE);
  process.exit(0);
}
if (parsed.error) {
  console.error(`${parsed.error}\n\n${USAGE}`);
  process.exit(1);
}
const { days, since } = parsed;

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(join(repoRoot, file));
  } catch {
    // Absent, or unreadable. Either is fine — the check below is the one that
    // decides whether we actually have what we need.
  }
}

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!url || !token) {
  console.error(
    "Missing UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN.\n" +
      "Looked in .env.local, .env, and the environment.\n\n" +
      "These are the production values — the local fallback in lib/kv.ts is an\n" +
      "in-process Map, so there is nothing to read without them. Copy them from\n" +
      "the Vercel project's environment variables."
  );
  process.exit(1);
}


/**
 * One Upstash REST command.
 *
 * Failures are rewritten before they surface. The raw ones are an undici
 * `TypeError: fetch failed` with a stack into Node internals, which says
 * nothing about the two things actually likely to be wrong here — a typo'd URL
 * or a token from the wrong project.
 */
async function redis(command) {
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
    });
  } catch (cause) {
    throw new Error(
      `Could not reach Upstash at ${url}\n` +
        `  ${cause instanceof Error ? cause.message : String(cause)}\n` +
        "  Check UPSTASH_REDIS_REST_URL — it should be the full https:// REST\n" +
        "  endpoint from the Vercel project, not the redis:// connection string."
    );
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error(
      "Upstash rejected the token.\n" +
        "  UPSTASH_REDIS_REST_TOKEN does not match UPSTASH_REDIS_REST_URL —\n" +
        "  usually a token copied from a different database."
    );
  }
  if (!res.ok) {
    throw new Error(`Upstash ${res.status}: ${await res.text()}`);
  }
  const { result } = await res.json();
  return result;
}

/** UTC, matching `dayBucket()` in lib/kv.ts. */
function bucketsFor(count) {
  const out = [];
  const now = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

function pct(numerator, denominator) {
  if (!denominator) return "     —";
  return `${((numerator / denominator) * 100).toFixed(1).padStart(5)}%`;
}

/**
 * Every key under the prefix, walked with `SCAN` rather than `KEYS`.
 *
 * `KEYS` was correct about this namespace and wrong about the database. The
 * loop counters are a few hundred keys with a 30-day TTL — but `KEYS` matches
 * against *every* key in the instance, and `lib/preview-cache.ts` writes one
 * per track and holds positive entries for a year. That set grows with the
 * catalogue, not with the loop, and when it crossed Upstash's ceiling the
 * server started refusing the command outright:
 *
 *     ERR KEYS command is disabled because total number of keys is too large
 *
 * The failure mode is what makes this worth the extra code. It is not a slow
 * report or a partial one: `npm run stats` exits 1 and prints nothing, and it
 * does so for a reason that has nothing to do with the loop. The one instrument
 * anybody actually reads went dark because a different namespace grew.
 *
 * `SCAN` is O(1) per call and cursor-paged, so it never trips that ceiling.
 * `MATCH` is applied server-side but *after* the per-call sample, so a page may
 * legitimately come back empty while the cursor is still non-zero — stopping on
 * an empty page instead of on cursor 0 is the classic way to read a fraction of
 * a namespace and report it as the whole thing. `COUNT` is a hint, not a limit.
 */
async function scanKeys(match) {
  const found = [];
  let cursor = "0";
  do {
    const [next, batch] = await redis(["SCAN", cursor, "MATCH", match, "COUNT", "1000"]);
    cursor = String(next);
    if (Array.isArray(batch)) found.push(...batch);
  } while (cursor !== "0");
  return found;
}

let keys;
try {
  keys = await scanKeys(`${PREFIX}*`);
} catch (err) {
  console.error(`\n${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
}
if (keys.length === 0) {
  console.log(
    `No counters found under "${PREFIX}".\n\n` +
      "Either nothing has been recorded yet, or the key prefix in\n" +
      "lib/loop-stats.ts changed and this script was not updated."
  );
  process.exit(0);
}

/**
 * Chunked because the REST transport puts the whole command in one request, so
 * a single `MGET` over the namespace grows a request body without bound. 30
 * days times the metric count is already a few hundred keys and the metric
 * count only goes up.
 */
async function mgetAll(wanted) {
  const out = [];
  for (let i = 0; i < wanted.length; i += 256) {
    out.push(...((await redis(["MGET", ...wanted.slice(i, i + 256)])) ?? []));
  }
  return out;
}

const values = await mgetAll(keys);
const window = new Set(bucketsFor(days));

/** metric -> total, and the set of days that recorded anything at all. */
const totals = new Map();
const liveDays = new Set();
/**
 * day -> metric -> count for the day-by-day block, kept for every day the
 * scan returned and not only the window: the scan already read them, and the
 * days outside the window are the ones a step is measured against.
 */
const trendDays = new Map();
const trendMetrics = new Set(TREND_METRICS);

keys.forEach((key, i) => {
  const rest = key.slice(PREFIX.length);
  const firstColon = rest.indexOf(":");
  if (firstColon === -1) return;
  const day = rest.slice(0, firstColon);
  const metric = rest.slice(firstColon + 1);

  const count = Number(values[i] ?? 0);
  if (!Number.isFinite(count)) return;
  if (trendMetrics.has(metric)) {
    if (!trendDays.has(day)) trendDays.set(day, new Map());
    trendDays.get(day).set(metric, count);
  }
  if (!window.has(day)) return;
  if (metric === "live") {
    if (count > 0) liveDays.add(day);
    return;
  }
  totals.set(metric, (totals.get(metric) ?? 0) + count);
});

const get = (metric) => totals.get(metric) ?? 0;

/** Rows for every day KV can still hold, oldest first. */
function dailyRowsFor(perDay) {
  return dailyRows(perDay, bucketsFor(MAX_DAYS));
}

const surfaces = [
  ...new Set(
    [...totals.keys()]
      .filter((m) => m.startsWith("impression:") || m.startsWith("click:"))
      .map((m) => m.slice(m.indexOf(":") + 1))
  ),
].sort();

const games = get("games");
const repeatHost = get("repeat_host");
const throttled = get("throttled");

console.log(`\nGuessSong loop — last ${days} ${days === 1 ? "day" : "days"} (UTC, ${since} → ${utcDay(new Date())}, today partial)`);
console.log(`Days with any activity: ${liveDays.size}/${days}\n`);

if (liveDays.size === 0) {
  console.log(
    "No day in this window recorded anything. That is a plumbing problem,\n" +
      "not a result — a real zero still bumps the liveness marker.\n"
  );
}

// First, above every total: the totals below cannot show a step, only this can.
const trendLines = formatDailyTrend(
  dailyRowsFor(trendDays),
  utcDay(new Date())
);
if (trendLines.length > 0) console.log(`${trendLines.join("\n")}\n`);

console.log("Surface            shown    followed     rate");
console.log("─".repeat(48));
if (surfaces.length === 0) {
  console.log("(nothing recorded)");
} else {
  for (const surface of surfaces) {
    const shown = get(`impression:${surface}`);
    const clicked = get(`click:${surface}`);
    console.log(
      `${surface.padEnd(18)}${String(shown).padStart(5)}` +
        `${String(clicked).padStart(12)}   ${pct(clicked, shown)}`
    );
  }
}

console.log(`\nGames started       ${games}`);
console.log(
  `Repeat hosts        ${repeatHost}   ${pct(repeatHost, games)} of games`
);

/**
 * Which game each start was: `game_mode:<party|buzzer|order>`, riding on the
 * `game_started` pulse since 1.21.0 (`recordGameStart` in lib/loop-stats.ts).
 * Until then KV could not tell a buzzer game from a party, and the order
 * game — four cards, no clip — is the first mode whose games cannot press
 * Play, so the first-clip block below takes them out of its denominator.
 *
 * Floors, like the setup line under it: a page from before the deploy
 * sends no mode and is in `Games started` as it always was, so the three
 * sum to at most `games`. The order mirrors `GAME_MODES`.
 */
const GAME_MODE_ORDER = ["party", "buzzer", "order"];
const gameModes = [...totals.keys()]
  .filter((m) => m.startsWith("game_mode:"))
  .map((m) => m.slice("game_mode:".length))
  .sort((a, b) => {
    const [ia, ib] = [GAME_MODE_ORDER.indexOf(a), GAME_MODE_ORDER.indexOf(b)];
    return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib) || a.localeCompare(b);
  });
const modeSaid = gameModes.reduce((t, m) => t + get(`game_mode:${m}`), 0);
const orderGames = get("game_mode:order");

if (modeSaid > 0) {
  const parts = gameModes.map((m) => `${m} ${get(`game_mode:${m}`)}`).join(" · ");
  console.log(`Played as           ${parts}   (${modeSaid} of ${games} games said)`);
}

/**
 * How the playlist got into the field, for the games that said.
 *
 * `host_setup:<source>` rides on the same beacon as `Games started` and is
 * written by `recordGameStart` in lib/loop-stats.ts. The setup form began
 * remembering the last game on a device because more than half of all games
 * come from a host who has played before and every one of them was retyping
 * an empty form; this line is whether that memory gets used.
 *
 * Reading it: `restored` and `recent` are a returning host who did not
 * retype, and the second line is their share of the games that had a single
 * link at all. Put it beside `Repeat hosts` — a repeat host who still
 * `typed` is one whose storage was evicted (iOS, seven idle days), or who
 * wanted a different playlist tonight, and the two cannot be told apart from
 * here. `starter` is zero until lib/starter-playlists.ts has a list.
 *
 * The denominator is the games that *said*, not `Games started`: a page
 * loaded before this shipped sends no source and is counted above exactly
 * as it always was. So the six sum to at most `games`, and in a window that
 * straddles the deploy the gap is old tabs, not a seventh source. Floors,
 * like the line they hang off.
 *
 * The order mirrors `SETUP_SOURCES` — an .mjs has no path to a TypeScript
 * constant — and only orders: a source this list does not know still prints,
 * after the ones it does.
 */
const SETUP_SOURCE_ORDER = ["typed", "restored", "recent", "starter", "shared", "mixed"];
const setupSources = [...totals.keys()]
  .filter((m) => m.startsWith("host_setup:"))
  .map((m) => m.slice("host_setup:".length))
  .sort((a, b) => {
    const [ia, ib] = [SETUP_SOURCE_ORDER.indexOf(a), SETUP_SOURCE_ORDER.indexOf(b)];
    return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib) || a.localeCompare(b);
  });
const setupSaid = setupSources.reduce((t, s) => t + get(`host_setup:${s}`), 0);

if (setupSaid > 0) {
  const parts = setupSources.map((s) => `${s} ${get(`host_setup:${s}`)}`).join(" · ");
  const remembered = get("host_setup:restored") + get("host_setup:recent");
  // Over the games that had a link to remember. A mixed game has none, so
  // leaving it in the denominator would read the memory as less used the
  // more Mixed is played.
  const withLink = setupSaid - get("host_setup:mixed");
  console.log(`Playlist came from  ${parts}   (${setupSaid} of ${games} games said)`);
  console.log(
    `                    ${pct(remembered, withLink).trim()} of single-playlist games started on a link the form ` +
      "remembered (restored + recent) — read it beside Repeat hosts"
  );
}

/**
 * Which starter list a game was played from: `host_setup_starter:<key>` on
 * the start pulse since 2026-11-10 (STARTER_KEYS in lib/starter-playlists.ts),
 * for any source — a recent chip or a restored link whose id is one of ours
 * is still our list being played, so this does not undercount the returning
 * hosts the order game's chip is for. `decades` is that chip; read it beside
 * `game_left_source:starter:r0` (~130/day before it) and the untouched
 * round-zero bounces. The order mirrors STARTER_KEYS, newest first; a key
 * this list does not know still prints, after the ones it does.
 */
const STARTER_KEY_ORDER = ["decades", "classics", "party_hits", "reggaeton"];
const starterKeys = [...totals.keys()]
  .filter((m) => m.startsWith("host_setup_starter:"))
  .map((m) => m.slice("host_setup_starter:".length))
  .sort((a, b) => {
    const [ia, ib] = [STARTER_KEY_ORDER.indexOf(a), STARTER_KEY_ORDER.indexOf(b)];
    return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib) || a.localeCompare(b);
  });
if (starterKeys.some((k) => get(`host_setup_starter:${k}`) > 0)) {
  const parts = starterKeys.map((k) => `${k} ${get(`host_setup_starter:${k}`)}`).join(" · ");
  console.log(`starter chips picked  ${parts}   (by any route — a recent or restored link that is one of ours counts)`);
}

/**
 * The "Pick a theme" row (`themeRowFor` in lib/starter-playlists.ts):
 * `starter_theme_row:shown:<guess|order>`, once per setup page that drew it.
 * Zero, and so silent, until a style has two themed starters. Read the picks
 * above (that style's keys) over this; picks count by any route, so the
 * ratio is a ceiling on what the row itself converted.
 */
const themeRowShown = ["guess", "order"].map((s) => [s, get(`starter_theme_row:shown:${s}`)]);
if (themeRowShown.some(([, n]) => n > 0)) {
  console.log(
    `theme row shown       ${themeRowShown.map(([s, n]) => `${s} ${n}`).join(" · ")}   (pages that drew "Pick a theme"; picks are the starter keys above)`
  );
}

/**
 * Games started from the Portuguese setup page: `host_locale:pt` on the start
 * pulse since 2026-11-17 (COUNTED_SETUP_LOCALES in lib/setup-copy.ts). Sent
 * only from `/pt`, which middleware.ts serves at `/` to a reader whose top
 * Accept-Language is Portuguese; English sends nothing, so the share is over
 * `Games started`. There is no pt page-view count — that was rejected for its
 * cost — so this says how many games the translation hosted, not how many
 * people saw it. Silent until the first one; a locale this script does not
 * know still prints.
 */
const hostLocales = [...totals.keys()]
  .filter((m) => m.startsWith("host_locale:"))
  .map((m) => m.slice("host_locale:".length))
  .sort();
if (hostLocales.some((l) => get(`host_locale:${l}`) > 0)) {
  const parts = hostLocales.map((l) => `${l} ${get(`host_locale:${l}`)} (${pct(get(`host_locale:${l}`), games).trim()})`).join(" · ");
  console.log(`setup page language  ${parts} of ${games} games   (the rest are the English page)`);
}

/**
 * Where the games went. `Games started` is a beacon from the setup page;
 * these two are beacons from the Game Over screen, so the difference is the
 * tab that closed mid-party — and the Game Over screen is where every
 * host-side loop surface lives, so that difference is the share of games
 * the loop never had a chance at. It was five thousand of six in the week
 * this was added, and nothing in KV could say so.
 *
 * Three floors and a subtraction: a lost end beacon reads as a closed tab,
 * a lost start beacon makes the gap read smaller, and neither can make it
 * read as zero. Direction, not level. The round histogram is early ends
 * only — round one or two is a game that could not play, round fifteen is
 * a room that had enough — capped where the round stops being a question
 * (`GAME_ROUND_CEILING` in lib/loop-stats.ts, mirrored here for the label).
 */
const GAME_ROUND_CEILING = 20;
const playedOut = get("game_end:played_out");
const endedEarly = get("game_end:ended_early");
const reachedEnd = playedOut + endedEarly;

/**
 * The games that did not reach Game Over and said so: `game_left_round:<n>`,
 * a beacon from the game page's `pagehide` (and from its unmount, which is
 * what the back gesture is). Until it existed the line under `Reached Game
 * Over` called the whole remainder "closed the tab", which was a name for
 * what nothing had counted. Now the remainder is only what sent neither
 * beacon, and the line says so.
 *
 * Not a partition of `games`, and the subtraction can go negative: a reload
 * is a leave *and* a game that may still reach Game Over, with one start
 * between them. A window that begins before the leave beacon shipped has
 * starts in it that could not have sent one, so the remainder reads high
 * there; it is a direction, like the gap it replaced.
 */
const leftRounds = [...totals.keys()]
  .filter((m) => m.startsWith("game_left_round:"))
  .map((m) => Number(m.slice("game_left_round:".length)))
  .filter(Number.isFinite)
  .sort((a, b) => a - b);
const leftMidGame = leftRounds.reduce((t, n) => t + get(`game_left_round:${n}`), 0);

if (reachedEnd > 0) {
  console.log(
    `Reached Game Over   ${reachedEnd}   ${pct(reachedEnd, games)} of games — ` +
      `${playedOut} played out · ${endedEarly} ended early`
  );
  if (leftMidGame > 0) {
    const unaccounted = games - reachedEnd - leftMidGame;
    console.log(
      `Left mid-game       ${leftMidGame}   ${pct(leftMidGame, games)} of games — ` +
        "the page was closed, reloaded or navigated away before Game Over"
    );
    if (unaccounted > 0) {
      console.log(
        `                    the other ${unaccounted} sent neither beacon: a tab the phone killed, ` +
          "a beacon that was lost, or a game from before the leave beacon shipped"
      );
    } else if (unaccounted < 0) {
      console.log(
        `                    ${-unaccounted} more ends and leaves than starts: a reloaded game ` +
          "leaves once and can still reach Game Over"
      );
    }
  } else if (games > reachedEnd) {
    console.log(
      `                    the other ${games - reachedEnd} closed the tab mid-game ` +
        "(a floor: a lost beacon lands here too)"
    );
  }
}

const screenPhone = get("game_end_screen:phone");
const screenDesktop = get("game_end_screen:desktop");
/**
 * Ends that drew the Mixed link (`game_end_link:<screen>`, since 2026-11-01):
 * the denominator for the link's taps below, written only by a page that
 * drew it — every phone Game Over, a desktop one with two or more players —
 * and never by a page from before the split, so neither rate is diluted by
 * an end that showed no link or by an older tab.
 */
const linkPhone = get("game_end_link:phone");
const linkDesktop = get("game_end_link:desktop");
if (screenPhone + screenDesktop > 0) {
  console.log(
    `                    Game Over was drawn on a phone ${screenPhone} times ` +
      `(${pct(screenPhone, screenPhone + screenDesktop).trim()}) and on a desktop ${screenDesktop}` +
      (linkPhone + linkDesktop > 0 ? ` — of those, drew the Mixed link: phone ${linkPhone} · desktop ${linkDesktop}` : "")
  );
}

const indices = [...totals.keys()]
  .filter((m) => m.startsWith("host_index:"))
  .map((m) => Number(m.slice("host_index:".length)))
  .filter(Number.isFinite)
  .sort((a, b) => a - b);

if (indices.length > 0) {
  console.log("\nGames by host's game number");
  for (const n of indices) {
    const count = get(`host_index:${n}`);
    const bar = "█".repeat(Math.min(40, Math.round((count / games) * 40)));
    console.log(`  ${String(n).padStart(2)}${n === 10 ? "+" : " "} ${String(count).padStart(5)}  ${bar}`);
  }
}

/**
 * `new_host_from:<arrival>`, lib/arrival.ts — the referrer of a device's first
 * game, bucketed. Written from 1.22.0; the 2026-10-07 step (games ×3.5, first
 * hosts ×3) had nothing to explain it, which is why it exists. Discovered
 * rather than listed, so a bucket added there prints here without an edit.
 */
const arrivals = [...totals.keys()]
  .filter((m) => m.startsWith("new_host_from:"))
  .map((m) => [m.slice("new_host_from:".length), get(m)])
  .filter(([, n]) => n > 0)
  .sort((a, b) => b[1] - a[1]);
if (arrivals.length > 0) {
  const total = arrivals.reduce((t, [, n]) => t + n, 0);
  console.log(`\nFirst-time hosts came from (${total} of ${get("host_index:1")} said)`);
  console.log(`  ${arrivals.map(([a, n]) => `${a} ${n} (${pct(n, total).trim()})`).join(" · ")}`);
  console.log(
    "  how to read it: `none` is typed, bookmarked or a referrer the app or browser\n" +
      "  stripped — chat apps' in-app browsers often do. A jump in games is a jump in\n" +
      "  one of these rows; set it beside the Spotify budget below."
  );
}

const earlyRounds = [...totals.keys()]
  .filter((m) => m.startsWith("game_end_round:"))
  .map((m) => Number(m.slice("game_end_round:".length)))
  .filter(Number.isFinite)
  .sort((a, b) => a - b);

/**
 * Row 0 is not a round. It is End Game (or a leave) before any clip had
 * started, which the page has always reported as 0 and which was clamped up
 * into row 1 until 2026-09-30 — so a window that straddles that date has
 * some of its zeros in row 1. Labelled on the row itself, because a bare
 * "0" at the top of a histogram of rounds reads as one.
 */
const ROUND_ZERO_NOTE = "  ← no clip had started";

if (earlyRounds.length > 0 && endedEarly > 0) {
  console.log("\nEnded early at round");
  for (const n of earlyRounds) {
    const count = get(`game_end_round:${n}`);
    const bar = "█".repeat(Math.min(40, Math.round((count / endedEarly) * 40)));
    console.log(
      `  ${String(n).padStart(2)}${n === GAME_ROUND_CEILING ? "+" : " "} ${String(count).padStart(5)}  ${bar}` +
        (n === 0 ? ROUND_ZERO_NOTE : "")
    );
  }
  console.log(
    "  how to read it: a pile at 0–2 is a game that could not play; a spread through\n" +
      "  the teens is a room that had enough. Row 0 never heard a clip at all."
  );
}

if (leftRounds.length > 0 && leftMidGame > 0) {
  console.log("\nLeft mid-game at round");
  for (const n of leftRounds) {
    const count = get(`game_left_round:${n}`);
    const bar = "█".repeat(Math.min(40, Math.round((count / leftMidGame) * 40)));
    console.log(
      `  ${String(n).padStart(2)}${n === GAME_ROUND_CEILING ? "+" : " "} ${String(count).padStart(5)}  ${bar}` +
        (n === 0 ? ROUND_ZERO_NOTE : "")
    );
  }
  console.log(
    "  how to read it: same rows as the histogram above, for the hosts who left without\n" +
      "  pressing End Game. Once per game — a reload counts where it happened, and the\n" +
      "  restarted game sends no second leave."
  );
}

/**
 * The two histograms above, crossed with whether the device had hosted
 * before — `game_end_host:<kind>:<end>`, `game_end_early:<kind>:<band>` and
 * `game_left_host:<kind>:<band>`, the kind riding on the end and leave
 * beacons. The question it answers is which audience the pile at rounds 0–2
 * is: people trying the site once, or hosts who came back and whose game
 * broke. Banded, because kind × exact round is sixty-three keys a day.
 *
 * `first` is a ceiling and `repeat` a floor, for the reason the repeat-host
 * figure is one: iOS evicts the count after seven idle days, so a returning
 * host can read as a first. `unknown` is a page that asked and was refused.
 * Kinds and bands mirror GAME_HOST_KINDS / EARLY_END_BANDS in
 * lib/loop-stats.ts; tests/loop-stats.test.ts holds the two together.
 */
const hostKinds = ["first", "repeat", "unknown"];
const earlyBands = [
  ["r0", "no clip started"],
  ["r1_2", "rounds 1–2"],
  ["r3_plus", "round 3 or later"],
];
const byHost = (prefix, tail) => hostKinds.map((k) => get(`${prefix}:${k}:${tail}`));
const hostRow = (label, counts) =>
  `  ${label.padEnd(26)}${counts.map((c) => String(c).padStart(9)).join("")}`;
const hostPlayedOut = byHost("game_end_host", "played_out");
const hostEndedEarly = byHost("game_end_host", "ended_early");
const hostLeft = hostKinds.map((k) =>
  earlyBands.reduce((t, [band]) => t + get(`game_left_host:${k}:${band}`), 0)
);

if ([...hostPlayedOut, ...hostEndedEarly, ...hostLeft].some((c) => c > 0)) {
  console.log("\nHow games ended, by whether the device had hosted before");
  console.log(hostRow("", hostKinds));
  console.log(hostRow("played out", hostPlayedOut));
  console.log(hostRow("ended early", hostEndedEarly));
  for (const [band, label] of earlyBands) {
    console.log(hostRow(`  ${label}`, byHost("game_end_early", band)));
  }
  console.log(hostRow("left mid-game", hostLeft));
  for (const [band, label] of earlyBands) {
    console.log(hostRow(`  ${label}`, byHost("game_left_host", band)));
  }
  console.log(
    "  how to read it: compare the 0–2 rows across the first two columns. Heavier under\n" +
      "  `first` is people trying the site; heavier under `repeat` is a game that broke\n" +
      "  for someone who knew how it should go."
  );
}

/**
 * The same outcomes, crossed with how the playlist got into the form —
 * `game_end_source:<source>:<end>` and `game_left_source:<source>:<band>`,
 * the source riding on the stored game payload to the end and leave beacons.
 * Built on 2026-10-05 because the table above put the largest pile at
 * first-time hosts leaving in rounds 1–2, and could not say whether that was
 * someone tapping a starter chip to see what the site does or a host whose
 * own playlist did not work for the room.
 *
 * `started` is `host_setup:<source>`, the denominator, and the percentages
 * are of it. In a window that reaches back before 2026-10-05 the outcome
 * rows are missing every game that was stored without a source, so the
 * percentages read low there: read this with `--since 2026-10-05` or later.
 * Columns print only for a source with any count; the order is
 * SETUP_SOURCE_ORDER's, which mirrors SETUP_SOURCES.
 */
const sourceCols = SETUP_SOURCE_ORDER.filter((s) =>
  [...totals.keys()].some(
    (m) => m.startsWith(`game_end_source:${s}:`) || m.startsWith(`game_left_source:${s}:`)
  )
);
const bySource = (prefix, tail) => sourceCols.map((s) => get(`${prefix}:${s}:${tail}`));
const sourceRow = (label, counts) =>
  `  ${label.padEnd(26)}${counts.map((c) => String(c).padStart(10)).join("")}`;
const sourcePctRow = (label, counts, bases) =>
  `  ${label.padEnd(26)}${counts.map((c, i) => pct(c, bases[i]).trim().padStart(10)).join("")}`;

if (sourceCols.length > 0) {
  const started = sourceCols.map((s) => get(`host_setup:${s}`));
  const playedOut = bySource("game_end_source", "played_out");
  const endedEarly = bySource("game_end_source", "ended_early");
  const leftBands = earlyBands.map(([band]) => bySource("game_left_source", band));
  const left = sourceCols.map((_, i) => leftBands.reduce((t, row) => t + row[i], 0));
  const leftEarly = sourceCols.map((_, i) => leftBands[0][i] + leftBands[1][i]);
  console.log("\nHow games ended, by where the playlist came from");
  console.log(sourceRow("", sourceCols));
  console.log(sourceRow("started", started));
  console.log(sourceRow("played out", playedOut));
  console.log(sourceRow("ended early", endedEarly));
  console.log(sourceRow("left mid-game", left));
  earlyBands.forEach(([, label], i) => console.log(sourceRow(`  ${label}`, leftBands[i])));
  console.log(sourcePctRow("played out, % of started", playedOut, started));
  console.log(sourcePctRow("left by round 2, %", leftEarly, started));
  console.log(
    "  how to read it: set `starter` beside `typed`. If the round 1–2 leaves pile under\n" +
      "  `starter`, the drop in the table above is people trying the site with our\n" +
      "  playlist; if `typed` leaves as early, it is the first rounds that lose them."
  );
}

/**
 * The same outcomes once more, crossed with which game it was —
 * `game_end_mode:<mode>:<end>` and `game_left_mode:<mode>:<band>`, the mode
 * riding on the end and leave beacons since 1.21.0. `started` is
 * `game_mode:<mode>`, the denominator. The question it exists for: does the
 * order game, which has no clip to fail, lose fewer rooms at rounds 1–2
 * than the guess game — and does it get played out at all.
 */
const modeCols = GAME_MODE_ORDER.filter((m) =>
  [...totals.keys()].some(
    (k) => k.startsWith(`game_end_mode:${m}:`) || k.startsWith(`game_left_mode:${m}:`)
  )
);
const byMode = (prefix, tail) => modeCols.map((m) => get(`${prefix}:${m}:${tail}`));

if (modeCols.length > 0) {
  const started = modeCols.map((m) => get(`game_mode:${m}`));
  const playedOut = byMode("game_end_mode", "played_out");
  const endedEarly = byMode("game_end_mode", "ended_early");
  const leftBands = earlyBands.map(([band]) => byMode("game_left_mode", band));
  const left = modeCols.map((_, i) => leftBands.reduce((t, row) => t + row[i], 0));
  const leftEarly = modeCols.map((_, i) => leftBands[0][i] + leftBands[1][i]);
  console.log("\nHow games ended, by how they were played");
  console.log(sourceRow("", modeCols));
  console.log(sourceRow("started", started));
  console.log(sourceRow("played out", playedOut));
  console.log(sourceRow("ended early", endedEarly));
  console.log(sourceRow("left mid-game", left));
  earlyBands.forEach(([, label], i) => console.log(sourceRow(`  ${label}`, leftBands[i])));
  console.log(sourcePctRow("played out, % of started", playedOut, started));
  console.log(sourcePctRow("left by round 2, %", leftEarly, started));
  console.log(
    "  how to read it: `order` has no clip to fail, so its round 1–2 leaves are the\n" +
      "  room not liking the game, not the game not playing. Set its played-out rate\n" +
      "  beside `party`'s. Rounds are rounds of cards there, not songs."
  );
}

/**
 * The same outcomes, crossed with how many were on the scoreboard —
 * `game_players:<band>` on the start (the denominator),
 * `game_end_players:<band>:<end>` and `game_left_players:<band>:<band>` —
 * and then with whether anyone had scored when it ended or was left
 * (`game_end_scored:<s>:<end>`, `game_left_scored:<s>:<band>`). Bands and
 * the reason are in lib/game-players.ts: the pile at rounds 1–2 is either
 * one person trying the site or a party the first rounds lost, and those
 * call for opposite work. Read with `--since` the deploy day; before it no
 * page sent either, so the rows sum to well under the totals.
 */
const PLAYER_BAND_ORDER = [
  ["p1", "1"],
  ["p2", "2"],
  ["p3_4", "3–4"],
  ["p5_plus", "5+"],
];
const playerCols = PLAYER_BAND_ORDER.filter(([b]) =>
  [...totals.keys()].some(
    (k) =>
      k === `game_players:${b}` ||
      k.startsWith(`game_end_players:${b}:`) ||
      k.startsWith(`game_left_players:${b}:`)
  )
);
if (playerCols.length > 0) {
  const byBand = (prefix, tail) => playerCols.map(([b]) => get(`${prefix}:${b}:${tail}`));
  const started = playerCols.map(([b]) => get(`game_players:${b}`));
  const playedOut = byBand("game_end_players", "played_out");
  const endedEarly = byBand("game_end_players", "ended_early");
  const leftBands = earlyBands.map(([band]) => byBand("game_left_players", band));
  const left = playerCols.map((_, i) => leftBands.reduce((t, row) => t + row[i], 0));
  const leftEarly = playerCols.map((_, i) => leftBands[0][i] + leftBands[1][i]);
  console.log("\nHow games ended, by how many were playing");
  console.log(sourceRow("players", playerCols.map(([, label]) => label)));
  console.log(sourceRow("started", started));
  console.log(sourceRow("played out", playedOut));
  console.log(sourceRow("ended early", endedEarly));
  console.log(sourceRow("left mid-game", left));
  earlyBands.forEach(([, label], i) => console.log(sourceRow(`  ${label}`, leftBands[i])));
  console.log(sourcePctRow("played out, % of started", playedOut, started));
  console.log(sourcePctRow("left by round 2, %", leftEarly, started));
  console.log(
    "  how to read it: `1` is nobody to play against — a buzzer room nobody joined\n" +
      "  folds in there too. If the round 1–2 leaves pile under `1`, that drop is people\n" +
      "  trying the site alone; if `3–4` leaves as early, the first rounds are losing rooms."
  );
}

/**
 * Team games (lib/teams.ts, since 2026-11-17): `game_teams:on` on the start of
 * a game whose host split a room of four or more into two teams, and
 * `game_end_teams:<end>` on its end beacon. The 5+ band's played-out rate is
 * printed beside it because that is the room teams are for — the bar is a
 * team game playing out at least as often as the 5+ band does.
 */
const teamsStarted = get("game_teams:on");
const teamsPlayedOut = get("game_end_teams:played_out");
const teamsEndedEarly = get("game_end_teams:ended_early");
if (teamsStarted + teamsPlayedOut + teamsEndedEarly > 0) {
  const bigStarted = get("game_players:p5_plus");
  const bigPlayedOut = get("game_end_players:p5_plus:played_out");
  console.log(
    `\nTeam games  started ${teamsStarted} · played out ${teamsPlayedOut} · ended early ${teamsEndedEarly} · ` +
      `played out ${pct(teamsPlayedOut, teamsStarted).trim()} of started (5+ band: ${pct(bigPlayedOut, bigStarted).trim()})`
  );
  console.log(
    "  how to read it: a team game is a room of four or more, so set its rate against\n" +
      "  the 5+ band beside it, not the site's. Level or above says splitting the room\n" +
      "  costs nothing; well below says the toggle is in the way. Left mid-game is not\n" +
      "  split by teams, so the two counts sum to less than started."
  );
}

/**
 * Mode × players: `game_mode_players:<mode>:<band>` on the start (the
 * denominator), `game_end_mode_players:<mode>:<band>:<end>` and
 * `game_left_mode_players:<mode>:<band>:<rband>` on the beacons, all since
 * 2026-10-25. Two columns per mode — one player, and a room — because that is
 * the question the two tables above cannot answer apart: "Who's playing? →
 * Just me" (lib/who-playing.ts) sends a host who is alone to the order game,
 * and whether that game keeps them is only readable against the solo guess
 * game beside it. Read with `--since` the deploy day.
 */
const ROOM_BANDS = ["p2", "p3_4", "p5_plus"];
const crossCols = [];
for (const mode of GAME_MODE_ORDER) {
  const seen = [...totals.keys()].some(
    (k) =>
      k.startsWith(`game_mode_players:${mode}:`) ||
      k.startsWith(`game_end_mode_players:${mode}:`) ||
      k.startsWith(`game_left_mode_players:${mode}:`)
  );
  if (!seen) continue;
  crossCols.push([mode, ["p1"], `${mode} 1`]);
  crossCols.push([mode, ROOM_BANDS, `${mode} 2+`]);
}
if (crossCols.length > 0) {
  const across = (read) => crossCols.map(([mode, bands]) => bands.reduce((t, b) => t + read(mode, b), 0));
  const started = across((m, b) => get(`game_mode_players:${m}:${b}`));
  const playedOut = across((m, b) => get(`game_end_mode_players:${m}:${b}:played_out`));
  const endedEarly = across((m, b) => get(`game_end_mode_players:${m}:${b}:ended_early`));
  const leftBands = earlyBands.map(([band]) => across((m, b) => get(`game_left_mode_players:${m}:${b}:${band}`)));
  const left = crossCols.map((_, i) => leftBands.reduce((t, row) => t + row[i], 0));
  const leftEarly = crossCols.map((_, i) => leftBands[0][i] + leftBands[1][i]);
  console.log("\nHow games ended, by how they were played and how many were playing");
  console.log(sourceRow("", crossCols.map(([, , label]) => label)));
  console.log(sourceRow("started", started));
  console.log(sourceRow("played out", playedOut));
  console.log(sourceRow("ended early", endedEarly));
  console.log(sourceRow("left mid-game", left));
  earlyBands.forEach(([, label], i) => console.log(sourceRow(`  ${label}`, leftBands[i])));
  console.log(sourcePctRow("played out, % of started", playedOut, started));
  console.log(sourcePctRow("left by round 2, %", leftEarly, started));
  console.log(
    "  how to read it: `party 1` is the guess game with nobody to judge; `order 1` is the\n" +
      "  order game scoring itself for one person, the game `Just me` sends a host alone\n" +
      "  to. `order 1` playing out well above `party 1` says a solo visitor will play\n" +
      "  when the game lets them; the two level says they are looking, not playing, and\n" +
      "  the first-visit work is the landing, not the game."
  );
}

/**
 * The album and artist lifts, read by how their games ended: `game_kind:<kind>`
 * on the start (the denominator), `game_end_kind:<kind>:<end>` and
 * `game_left_kind:<kind>:<band>` on the beacons, written only when the link
 * was not a playlist (CROSSED_PLAYLIST_KINDS in lib/loop-stats.ts) — a
 * playlist's games are the tables above, the baseline. Bar for the artist
 * lift, set before it shipped: `playlist_artist:loaded` ≥ 25/day and an
 * artist game's played-out rate not below `party`'s; below it, the lift is
 * reverted to a refusal with an honest sentence. Read with `--since` the
 * deploy day.
 *
 * Retired 2026-11-26: the bar was read (artist 58.9% played out, ~260 starts
 * a day) and nothing writes these keys now. The table prints the days already
 * written until they expire, then disappears by itself.
 */
const KIND_ORDER = ["album", "artist"];
const kindCols = KIND_ORDER.filter((kind) =>
  [...totals.keys()].some(
    (k) =>
      k === `game_kind:${kind}` ||
      k.startsWith(`game_end_kind:${kind}:`) ||
      k.startsWith(`game_left_kind:${kind}:`)
  )
);
if (kindCols.length > 0) {
  const started = kindCols.map((k) => get(`game_kind:${k}`));
  const playedOut = kindCols.map((k) => get(`game_end_kind:${k}:played_out`));
  const endedEarly = kindCols.map((k) => get(`game_end_kind:${k}:ended_early`));
  const leftBands = earlyBands.map(([band]) => kindCols.map((k) => get(`game_left_kind:${k}:${band}`)));
  const left = kindCols.map((_, i) => leftBands.reduce((t, row) => t + row[i], 0));
  const leftEarly = kindCols.map((_, i) => leftBands[0][i] + leftBands[1][i]);
  console.log("\nHow games ended, by what the link was (retired 2026-11-26 — history only; playlists are the tables above)");
  console.log(sourceRow("", kindCols));
  console.log(sourceRow("started", started));
  console.log(sourceRow("played out", playedOut));
  console.log(sourceRow("ended early", endedEarly));
  console.log(sourceRow("left mid-game", left));
  earlyBands.forEach(([, label], i) => console.log(sourceRow(`  ${label}`, leftBands[i])));
  console.log(sourcePctRow("played out, % of started", playedOut, started));
  console.log(sourcePctRow("left by round 2, %", leftEarly, started));
  console.log(
    "  how to read it: history only. The artist lift cleared its bar (25 played a day,\n" +
      "  a played-out rate no lower than `party`'s) and stays; nothing is written after\n" +
      "  2026-11-26, so a window past that day reads low. An album's ten-song games end\n" +
      "  early by construction, so read rounds, not ends."
  );
}

const scoredCols = [
  ["scored", "scored"],
  ["unscored", "no points"],
].filter(([s]) =>
  [...totals.keys()].some(
    (k) => k.startsWith(`game_end_scored:${s}:`) || k.startsWith(`game_left_scored:${s}:`)
  )
);
if (scoredCols.length > 0) {
  const byScored = (prefix, tail) => scoredCols.map(([s]) => get(`${prefix}:${s}:${tail}`));
  const playedOut = byScored("game_end_scored", "played_out");
  const endedEarly = byScored("game_end_scored", "ended_early");
  const leftBands = earlyBands.map(([band]) => byScored("game_left_scored", band));
  const left = scoredCols.map((_, i) => leftBands.reduce((t, row) => t + row[i], 0));
  console.log("\nHow games ended, by whether anyone had scored");
  console.log(sourceRow("", scoredCols.map(([, label]) => label)));
  console.log(sourceRow("played out", playedOut));
  console.log(sourceRow("ended early", endedEarly));
  console.log(sourceRow("left mid-game", left));
  earlyBands.forEach(([, label], i) => console.log(sourceRow(`  ${label}`, leftBands[i])));
  console.log(
    "  how to read it: a point is the host pressing an award — someone guessed and\n" +
      "  someone judged. A round 1–2 leave with no points is someone looking, not a\n" +
      "  game that lost its room; set the rounds 1–2 row's two columns side by side."
  );
}

/**
 * The order game's rounds: `order_round:<exact|partial|none>`, one per
 * revealed round, as the host scored it (`recordOrderRound`). The difficulty
 * gauge for four cards a round: a pile at `full order` is a game too easy,
 * a pile at `nobody` one too hard — the number that decides whether
 * ORDER_ROUND_SIZE in lib/order-game.ts moves.
 */
const orderVerdicts = [
  ["exact", "full order called"],
  ["partial", "oldest song only"],
  ["none", "nobody"],
];
const orderRounds = orderVerdicts.reduce((t, [v]) => t + get(`order_round:${v}`), 0);
/**
 * Order games over before the first reveal:
 * `order_bounce:<left|ended>:<moved|untouched>`, from the leave and end
 * beacons at round zero. "Just me" sends most solo hosts to this game, and
 * round-zero leaves went from ~70 to ~360 a day when it did (2026-10-26).
 * Pages before 2026-11-01 send nothing, so the line sums to at most the
 * round-0 rows of the two histograms above. Read at top level, not under the
 * revealed-rounds guard: a bounce is by definition a game with no revealed
 * round, so a window of bounces alone must still print.
 */
const bounce = (end) => ({
  moved: get(`order_bounce:${end}:moved`),
  untouched: get(`order_bounce:${end}:untouched`),
});
const bounceLeft = bounce("left");
const bounceEnded = bounce("ended");
const bounced = bounceLeft.moved + bounceLeft.untouched + bounceEnded.moved + bounceEnded.untouched;
if (orderRounds > 0) {
  const parts = orderVerdicts
    .map(([v, label]) => `${label} ${get(`order_round:${v}`)} (${pct(get(`order_round:${v}`), orderRounds).trim()})`)
    .join(" · ");
  console.log(`\nOrder rounds        ${orderRounds} revealed — ${parts}`);
  console.log(
    "  how to read it: the host's two awards, bucketed. Most rounds at `full order` is\n" +
      "  four cards being too easy; most at `nobody` is the years too close together."
  );
  /**
   * Whether the cards were dragged before the reveal, crossed with the
   * verdict: `order_arranged:<moved|untouched>:<verdict>`. Pages before the
   * drag send nothing, so the two rows sum to at most the line above.
   */
  const arrangedRow = (state) => {
    const counts = orderVerdicts.map(([v]) => get(`order_arranged:${state}:${v}`));
    const total = counts.reduce((t, c) => t + c, 0);
    const parts = orderVerdicts.map(([, label], i) => `${label} ${counts[i]}`).join(" · ");
    return { total, line: `${total} — ${parts}` };
  };
  const moved = arrangedRow("moved");
  const untouched = arrangedRow("untouched");
  if (moved.total + untouched.total > 0) {
    console.log(`  dragged first      ${moved.line}`);
    console.log(`  left as dealt      ${untouched.line}`);
    console.log(
      "  how to read it: `dragged first` is a round whose cards were moved on the host's\n" +
        "  screen before the reveal. Few of those and the drag is not being found; set its\n" +
        "  full-order share beside the other row's to see whether it helps."
    );
  }
  /**
   * Rounds played on the phones (the order game with a buzzer room):
   * `order_phone:<all|some|none>` once per revealed round — how many of the
   * phones in play had locked in — and `order_phone_verdict:<verdict>` per
   * locked answer. A seat that never locked is in the first and not the
   * second. These rounds are in the `order_round` line above too, as the best
   * answer in the room, and are not in the two drag rows.
   */
  const phoneCoverage = [
    ["all", "every phone"],
    ["some", "some"],
    ["none", "none"],
  ];
  const phoneRounds = phoneCoverage.reduce((t, [c]) => t + get(`order_phone:${c}`), 0);
  if (phoneRounds > 0) {
    const locked = phoneCoverage
      .map(([c, label]) => `${label} ${get(`order_phone:${c}`)} (${pct(get(`order_phone:${c}`), phoneRounds).trim()})`)
      .join(" · ");
    const phoneVerdicts = [
      ["exact", "full order"],
      ["oldest", "oldest only"],
      ["none", "no points"],
    ];
    const answers = phoneVerdicts.reduce((t, [v]) => t + get(`order_phone_verdict:${v}`), 0);
    const graded = phoneVerdicts
      .map(([v, label]) => `${label} ${get(`order_phone_verdict:${v}`)} (${pct(get(`order_phone_verdict:${v}`), answers).trim()})`)
      .join(" · ");
    console.log(`  on the phones      ${phoneRounds} rounds — locked in: ${locked}`);
    console.log(`  phone answers      ${answers} — ${graded}`);
    console.log(
      "  how to read it: a round on the phones, every player arranging their own. `none`\n" +
        "  locked in, round after round, is a Lock in button nobody finds; set the full-order\n" +
        "  share of phone answers beside `dragged first` above to see whether one answer each\n" +
        "  plays harder or easier than one shared screen."
    );
  }
}
if (bounced > 0) {
  // A window of bounces with no revealed round still gets its heading.
  if (orderRounds === 0) console.log("\nOrder rounds        0 revealed in this window");
    console.log(
      `  before any reveal  ${bounced} games — left ${bounceLeft.moved + bounceLeft.untouched}` +
        ` (moved a card ${bounceLeft.moved} · untouched ${bounceLeft.untouched})` +
        ` · pressed End Game ${bounceEnded.moved + bounceEnded.untouched}` +
        ` (moved a card ${bounceEnded.moved} · untouched ${bounceEnded.untouched})`
    );
    console.log(
      "  how to read it: an order game over with no round revealed. `untouched` is a host who\n" +
        "  saw four cards and did nothing — a first screen that did not explain itself, or a\n" +
        "  tile that promised music; `moved a card` is a host who started arranging and\n" +
        "  stopped. Set the total against `order · 1` started in the mode × players table."
    );
}

/**
 * The first Play press of each game: `first_clip:<path>:<outcome>`.
 *
 * The hypothesis it was built to test is in the two `rejected` cells. On the
 * lazy path the page has to look the clip up before it can play it, so
 * `play()` runs after an await — outside the tap — and a browser may refuse
 * it; round one is when the prefetch is least likely to have landed. Rates
 * are per path, because the paths are different sizes and the comparison is
 * between them. Paths and outcomes mirror FIRST_CLIP_PATHS /
 * FIRST_CLIP_OUTCOMES in lib/loop-stats.ts.
 */
const clipPaths = ["prefetched", "lazy"];
const clipOutcomes = [
  ["played", "played"],
  ["rejected", "refused by the browser"],
  ["no_audio", "no clip anywhere"],
  ["unavailable", "we could not answer"],
  ["error", "would not load"],
  ["abandoned", "host moved on first"],
];
const clipTotals = clipPaths.map((p) =>
  clipOutcomes.reduce((t, [o]) => t + get(`first_clip:${p}:${o}`), 0)
);
const firstClips = clipTotals.reduce((t, c) => t + c, 0);

if (firstClips > 0) {
  console.log("\nFirst clip of the game");
  console.log(`  ${"".padEnd(26)}${clipPaths.map((p) => p.padStart(18)).join("")}`);
  for (const [outcome, label] of clipOutcomes) {
    const cells = clipPaths.map((p, i) => {
      const count = get(`first_clip:${p}:${outcome}`);
      return `${String(count).padStart(9)}  ${pct(count, clipTotals[i])}`;
    });
    console.log(`  ${label.padEnd(26)}${cells.join("")}`);
  }
  // An order game has no Play button. Taken out of the denominator, from
  // the day the mode was counted; a window straddling 1.21.0 reads its first
  // days against every game, as before.
  const playable = games - orderGames;
  console.log(
    `  ${firstClips} games had Play pressed, ${pct(firstClips, playable).trim()} of games started` +
      (orderGames > 0 ? ` (${orderGames} order games, which have no Play, left out)` : "")
  );
  console.log(
    "  how to read it: `refused` much higher under lazy than under prefetched is the\n" +
      "  autoplay policy catching a play() that ran outside the tap. If the two rates are\n" +
      "  level, that is not what is ending games at round one."
  );
}

/**
 * What a host who reached Game Over tapped next. Since 2026-11-01 a page that
 * can say its layout writes `game_over_tap_screen:<target>:<screen>` and the
 * bare `game_over_tap:<target>` is written only by a page that cannot (an
 * older page, a webview with no matchMedia) — one command per tap — so each
 * target's total is the sum of its three keys. `play_again` is against every
 * Game Over. The Mixed link's rate, per screen, is its taps over
 * `game_end_link:<screen>` — the Game Overs that drew it, written by the
 * same pages — so a window straddling the deploy is clean on both sides of
 * the fraction. Every key under both prefixes is read.
 */
const tapAgainBare = get("game_over_tap:play_again");
const tapMixedBare = get("game_over_tap:mixed");
const tapAgainPhone = get("game_over_tap_screen:play_again:phone");
const tapAgainDesktop = get("game_over_tap_screen:play_again:desktop");
const tapMixedPhone = get("game_over_tap_screen:mixed:phone");
const tapMixedDesktop = get("game_over_tap_screen:mixed:desktop");
const tapAgain = tapAgainBare + tapAgainPhone + tapAgainDesktop;
const tapMixed = tapMixedBare + tapMixedPhone + tapMixedDesktop;
if (tapAgain + tapMixed > 0) {
  console.log(
    `\nTapped on Game Over  Play Again ${tapAgain} (${pct(tapAgain, reachedEnd).trim()} of Game Overs; phone ${tapAgainPhone} · desktop ${tapAgainDesktop})` +
      ` · Mixed link ${tapMixed} — on a phone ${tapMixedPhone} (${pct(tapMixedPhone, linkPhone).trim()} of the phone Game Overs that drew it)` +
      ` · on a desktop ${tapMixedDesktop} (${pct(tapMixedDesktop, linkDesktop).trim()} of the desktop ones that drew it)`
  );
  console.log(
    "  how to read it: each rate is the link's taps over the Game Overs that drew it, both\n" +
      "  written only by pages from 2026-11-01 on, so a window straddling that day is clean\n" +
      `  on both sides of the fraction; ${tapAgainBare + tapMixedBare} taps came from pages before it or that\n` +
      "  could not say their screen — in the totals, in neither rate. The phone rate is the\n" +
      "  one to set beside the game_over row above; on a desktop with two or more players\n" +
      "  the QR and the link are drawn together from that day, so read the QR's game_over\n" +
      "  row beside the desktop taps, not against the weeks before."
  );
}

/**
 * The guess game's "Read a lyric instead" (GET /api/lyric). `lyric_line:` is
 * every tap by outcome, written by the route, cache hits included — what the
 * host was handed, not what LRCLIB was asked (that is `quiz_lyric:`, shared
 * by both features). `lyric_line_round:played` is a page pulse at the reveal
 * of a round a line was shown on, so it is a floor (an ad blocker does not
 * stop it, a closed tab before the reveal does).
 */
const lyricLineFound = get("lyric_line:found");
const lyricLineAbsent = get("lyric_line:absent");
const lyricLineUnavailable = get("lyric_line:unavailable");
const lyricLinePlayed = get("lyric_line_round:played");
if (lyricLineFound + lyricLineAbsent + lyricLineUnavailable + lyricLinePlayed > 0) {
  console.log(
    `\nLyric lines (guess game)  tapped ${lyricLineFound + lyricLineAbsent + lyricLineUnavailable} · ` +
      `a line ${lyricLineFound} · nothing to quote ${lyricLineAbsent} · could not ask ${lyricLineUnavailable} · ` +
      `rounds revealed after a line ${lyricLinePlayed} (${pct(lyricLinePlayed, lyricLineFound).trim()} of lines)`
  );
}

/**
 * Does a solo try come back as a party? (lib/solo-party.ts, since 2026-11-15.)
 * `solo_first` is devices whose first one-player game this was; the three
 * `party_*` are devices that later hosted two or more, once each, by the gap.
 * A ratio of the two inside one window understates the later buckets — a
 * device that tried alone on the window's last day has had no time — so read
 * the same-day share early and the rest only after a few weeks. Floors: iOS
 * evicts storage after seven idle days, exactly the `later` gap.
 *
 * The invite card is the `solo_invite` row of the surface table (shown /
 * followed); the tap outcomes here are the step between.
 */
const soloFirst = get("solo_party:solo_first");
const partySameDay = get("solo_party:party_same_day");
const partyWeek = get("solo_party:party_week");
const partyLater = get("solo_party:party_later");
const partyAfterSolo = partySameDay + partyWeek + partyLater;
const inviteOutcomes = ["shared", "copied", "dismissed", "failed"].map((o) => [o, get(`solo_invite:${o}`)]);
const inviteTaps = inviteOutcomes.reduce((n, [, v]) => n + v, 0);
if (soloFirst + partyAfterSolo + inviteTaps > 0) {
  console.log(
    `\nPlayed alone, then as a party  ${soloFirst} devices played alone for the first time · ` +
      `${partyAfterSolo} devices hosted two or more after playing alone (${pct(partyAfterSolo, soloFirst).trim()})`
  );
  console.log(`  by the gap    same day ${partySameDay} · within a week ${partyWeek} · later ${partyLater}`);
  const inviteShown = get("impression:solo_invite");
  console.log(
    `  invite card   tapped ${inviteTaps} (${pct(inviteTaps, inviteShown).trim()} of ${inviteShown} shown) — ` +
      inviteOutcomes.map(([o, v]) => `${o} ${v}`).join(" · ") +
      ` · opened by a friend ${get("click:solo_invite")}`
  );
  console.log(
    "  how to read it: the parties sit in a later window than the solo games they follow,\n" +
      "  so the share reads low in any short window — read `same day` first (the friends\n" +
      "  turning up after the host tried it) and the week bucket only weeks after\n" +
      "  2026-11-15. Near zero after that is someone looking, not a party on the way:\n" +
      "  stop building the party pitch for them. The invite's bar: taps well above the\n" +
      "  0.3% the game_over QR reads, and `party_*` moving with it."
  );
}

/**
 * RETIRED 2026-12-09 — the "hear the songs instead" fake door under "Just
 * me", up 2026-12-01. It read 8.4% tapped (3,263 of 39,058) against a 10%
 * bar, so no solo listening game was built (D13 stands) and the link came
 * down. Nothing sends `solo_listen_door:*` any more; the line stays so a
 * window reaching back before the removal still reads.
 */
const listenShown = get("solo_listen_door:shown");
const listenTapped = get("solo_listen_door:tapped");
if (listenShown + listenTapped > 0) {
  console.log(
    `\nHear the songs instead (fake door under "Just me", retired 2026-12-09)  shown ${listenShown} · tapped ${listenTapped} (${pct(listenTapped, listenShown).trim()})`
  );
  console.log(
    "  how to read it: history only. It missed its 10% bar (8.4% over 2026-12-01 → 12-09),\n" +
      "  so the order game's round-zero bounce is not read as people wanting audio: the next\n" +
      "  look is the landing. Anything after 2026-12-09 is a page cached before the removal."
  );
}

/**
 * RETIRED 2026-11-19 — the setup page's "Today's challenge" fake door. It read
 * 7.8% tapped (1,578 of 20,177) against a 3% bar and the real daily challenge
 * replaced it (the block below). Nothing sends `daily_door:*` any more; the
 * line stays so a window reaching back before the switch still reads.
 */
const doorShown = get("daily_door:shown");
const doorTapped = get("daily_door:tapped");
if (doorShown + doorTapped > 0) {
  console.log(
    `\nToday's challenge (fake door, retired 2026-11-19)  shown ${doorShown} · tapped ${doorTapped} (${pct(doorTapped, doorShown).trim()})`
  );
  console.log(
    "  how to read it: history only. It cleared its 3% bar and the real daily challenge\n" +
      "  replaced it; read the Daily challenge block for anything after 2026-11-19."
  );
}

/**
 * The daily challenge (lib/daily.ts, since 2026-11-19): five songs, the same
 * for everyone each UTC day. `daily:shown` is the startable card drawn on a
 * setup page load and `daily:repeat_view` the card drawn "done today" —
 * exclusive, so `shown` is the denominator `started` is read against and
 * `repeat_view` is people coming back the same day. `finished` is a daily
 * Game Over after the reveal, carrying `daily_score:<0..5>` (cards left in
 * their true slot). Shares come from both cards; the `daily` surface's
 * impression is the Game Over card's mount and its click a friend opening
 * the link.
 */
const dailyShown = get("daily:shown");
const dailyStarted = get("daily:started");
const dailyFinished = get("daily:finished");
const dailyRepeat = get("daily:repeat_view");
const dailyScores = [0, 1, 2, 3, 4, 5].map((n) => [n, get(`daily_score:${n}`)]);
const dailyShares = ["shared", "copied", "dismissed", "failed"].map((o) => [o, get(`daily_share:${o}`)]);
const dailyShareTaps = dailyShares.reduce((n, [, v]) => n + v, 0);
const dailyCardShown = get("impression:daily");
const dailyFollowed = get("click:daily");
if (dailyShown + dailyStarted + dailyFinished + dailyRepeat + dailyShareTaps + dailyFollowed > 0) {
  const dailySent = get("daily_share:shared") + get("daily_share:copied");
  console.log(
    `\nDaily challenge  shown ${dailyShown} → started ${dailyStarted} (${pct(dailyStarted, dailyShown).trim()}) → ` +
      `finished ${dailyFinished} (${pct(dailyFinished, dailyStarted).trim()} of started)`
  );
  console.log(
    `  scores        ` + dailyScores.map(([n, v]) => `${n}/5 ${v}`).join(" · ")
  );
  console.log(
    `  shares        tapped ${dailyShareTaps} — ` +
      dailyShares.map(([o, v]) => `${o} ${v}`).join(" · ") +
      ` · sent ${dailySent} (${pct(dailySent, dailyFinished).trim()} of finished)`
  );
  console.log(
    `  friends       result card shown ${dailyCardShown} · opened by a friend ${dailyFollowed}`
  );
  console.log(`  same day      came back to a done card ${dailyRepeat}`);
  console.log(
    "  how to read it: `started ÷ shown` is the door's 7.8% made real — well under it and\n" +
      "  the card is not what people tapped for. `sent` is shared + copied over finished;\n" +
      "  the music-age card's 1.1% of shown is the bar a result about the player has\n" +
      "  already cleared. Friend opens are floors (ad blockers, stripped refs)."
  );
}

/**
 * "Your ears live in 1987" on the order Game Over (lib/music-age.ts, since
 * 2026-11-17): a result about the player rather than an invitation. Shown is
 * the `music_age` surface's impression — drawn only when a round scored —
 * and the outcomes are `music_age:<outcome>`; a friend opening the link is
 * the surface's click.
 */
const ageOutcomes = ["shared", "copied", "dismissed", "failed"].map((o) => [o, get(`music_age:${o}`)]);
const ageTaps = ageOutcomes.reduce((n, [, v]) => n + v, 0);
const ageShown = get("impression:music_age");
if (ageShown + ageTaps > 0) {
  const ageSent = get("music_age:shared") + get("music_age:copied");
  console.log(
    `\nMusic age  shown ${ageShown} · tapped ${ageTaps} (${pct(ageTaps, ageShown).trim()}) — ` +
      ageOutcomes.map(([o, v]) => `${o} ${v}`).join(" · ") +
      ` · sent ${ageSent} (${pct(ageSent, ageShown).trim()} of shown) · opened by a friend ${get("click:music_age")}`
  );
  console.log(
    "  how to read it: `sent` is shared + copied, the sends that could have left the\n" +
      "  device. The bet is that people alone share a result about themselves where they\n" +
      "  would not send an invitation: the solo invite card read ~0.05% real sends of\n" +
      "  its views. The bar is sends well above that — several times, not a rounding\n" +
      "  error — with friend opens following. Near the invite's rate after a week of\n" +
      "  order Game Overs, and the card comes back out."
  );
}

/**
 * The day streak and personal best on the one-player Game Over
 * (lib/streak.ts, since 2026-11-17). Each is written by the end beacon of a
 * game of one that played at least a round: `streak:<band>` is the device's
 * run of consecutive local days including today, `personal_best:<outcome>`
 * how the score sat against the best stored for that playlist (none for a
 * Mixed pool or a short link, so it sums to at most the streak line). Floors:
 * a device that keeps no storage reads day one and a first score every game,
 * and iOS evicts storage after seven idle days.
 */
const streakBands = [
  ["day 1", "streak:d1"],
  ["day 2", "streak:d2"],
  ["days 3–6", "streak:d3_6"],
  ["7+", "streak:d7_plus"],
].map(([label, key]) => [label, get(key)]);
const streakTotal = streakBands.reduce((n, [, v]) => n + v, 0);
const bestOutcomes = ["first", "new", "tied", "below"].map((o) => [o, get(`personal_best:${o}`)]);
const bestTotal = bestOutcomes.reduce((n, [, v]) => n + v, 0);
if (streakTotal + bestTotal > 0) {
  const returning = streakTotal - streakBands[0][1];
  console.log(
    `\nStreaks (one-player Game Overs)  ${streakTotal} Game Overs · ${returning} on day 2 or later ` +
      `(${pct(returning, streakTotal).trim()})`
  );
  console.log(`  by streak     ` + streakBands.map(([l, v]) => `${l} ${v} (${pct(v, streakTotal).trim()})`).join(" · "));
  console.log(`  personal best ` + bestOutcomes.map(([o, v]) => `${o} ${v} (${pct(v, bestTotal).trim()})`).join(" · "));
  console.log(
    "  how to read it: a Game Over, not a device — a regular counts once per game. The\n" +
      "  day 2+ share rising week over week is people coming back on consecutive days;\n" +
      "  read it against the same window a week earlier, never one day's figure. `first`\n" +
      "  is a playlist this device had not finished alone before; `new` + `tied` over\n" +
      "  `below` says whether replaying a playlist is chasing a score or just replaying."
  );
}

/**
 * "Beat my score" (lib/challenge.ts, since 2026-11-17): a one-player order
 * Game Over sends a friend the same deal. shown and followed are the
 * `challenge` row of the surface table; this block reads the steps between
 * and after. `started` is a friend's game from the link (guarded server-side
 * to an order game of one), and won/lost/tied is that game's Game Over, so
 * the three sum to at most `started`. The friend's playlist can load
 * differently from the challenger's (an edited playlist, a refreshed cache),
 * and then the deal differs — a floor on "same cards", not a defect to chase.
 */
const challengeShares = ["shared", "copied", "dismissed", "failed"].map((o) => [o, get(`challenge:share:${o}`)]);
const challengeTaps = challengeShares.reduce((n, [, v]) => n + v, 0);
const challengeShown = get("impression:challenge");
const challengeFollowed = get("click:challenge");
const challengeStarted = get("challenge:started");
const challengeWon = get("challenge:won");
const challengeLost = get("challenge:lost");
const challengeTied = get("challenge:tied");
if (challengeShown + challengeTaps + challengeFollowed + challengeStarted > 0) {
  console.log(
    `\nChallenge links  shown ${challengeShown} · tapped ${challengeTaps} (${pct(challengeTaps, challengeShown).trim()}) — ` +
      challengeShares.map(([o, v]) => `${o} ${v}`).join(" · ")
  );
  console.log(
    `  friends       followed ${challengeFollowed} · started ${challengeStarted} ` +
      `(${pct(challengeStarted, challengeFollowed).trim()} of followed) · ` +
      `won ${challengeWon} · lost ${challengeLost} · tied ${challengeTied}`
  );
  console.log(
    "  how to read it: followed ÷ (shared + copied) is the link's pull, started ÷ followed\n" +
      "  the landing's. The bar is the plain invite's 1 in 2,089: a challenge that is\n" +
      "  followed at the quiz link's 13% is the carrier working; near zero is the\n" +
      "  score not being the reason."
  );
}

/**
 * The playlist quiz funnel: created → opened → started → completed → board,
 * then the share surface's own row above. Each stage is a server-side count
 * (the route that did the thing bumps it), so unlike the surface table
 * nothing here is lost to a page tearing down; only a spent rate-limit
 * window can drop one — and those are counted too, per route, in the
 * "refused" line.
 *
 * Reading it: opens per quiz below 1 means owners are not sending the link —
 * a share-step problem, not a quiz problem. started ÷ opened is the intro
 * (a friend who read the card and left); completed ÷ started is the quiz
 * itself — below about 40% the default is too long, and the length table is
 * what says *which* lengths. `started` is dated: it is the first question's
 * check, which shipped with the per-question reveal, so a window straddling
 * that deploy reads low against opens. board ÷ created is the owner coming
 * back for the results. The verdict spread is the difficulty gauge: a pile
 * at "soulmate" means the decoys are too easy to spot, and that is the
 * trigger for spending an upstream call on better ones.
 *
 * The hint line is the quiz's only per-question upstream path. `heard per
 * completed` next to the allowance says whether the ration holds;
 * `unavailable` is the quiz spending a throttled minute; `repaired` is the
 * year-long positive cache rotting under it.
 *
 * Four rows were added on 2026-09-30, for the step the funnel could not see
 * into — a quiz made and never sent. `from` is who makes quizzes. `owner
 * opened` / `owner played` are the maker on their own link, which until then
 * were inside opened, started, completed, the verdicts and the length table;
 * they are counted *instead of* those now, so every friend-side row stepped
 * down that day and a window across it is two series. `… copy` is the Copy
 * link button, which until then was filed as a share's `copied`. And `board
 * share` is the results page's share button, which until then reached GA4
 * alone. `opened` also stopped counting the result screen's Refresh.
 */
const quizCreated = get("quiz:created");
const quizOpened = get("quiz:opened");
const quizStarted = get("quiz:started");
const quizCompleted = get("quiz:completed");
const quizBoard = get("quiz:board");
// Under the `quiz:` prefix, which the fallback at the bottom treats as
// rendered: without these two reads and their rows the counters move in KV
// and no line here moves with them.
const quizOwnerOpened = get("quiz:owner_opened");
const quizOwnerCompleted = get("quiz:owner_completed");
const quizOwnerDashboard = get("quiz:owner_dashboard");
// Every tap on a quiz's share or Copy button in the window. In the guard
// below so that a day whose only quiz activity is an owner coming back to
// send a link made earlier still prints the block — the panel is drawn for a
// remembered quiz now, so that day exists.
const quizTaps = [...totals]
  .filter(
    ([m]) => m.startsWith("quiz_share:") || m.startsWith("quiz_copy:") || m.startsWith("quiz_social:")
  )
  .reduce((t, [, c]) => t + c, 0);
const verdicts = [...totals.keys()]
  .filter((m) => m.startsWith("quiz_verdict:"))
  .map((m) => m.slice("quiz_verdict:".length))
  .sort();

/**
 * Mirrors `QUIZ_QUESTION_COUNTS` / `QUIZ_DEFAULT_QUESTION_COUNT` in
 * types/quiz.ts, for the same reason the cache kinds below mirror theirs:
 * this is an .mjs with no path to a TypeScript constant, and the set is small
 * and closed. It only annotates — a wrong mirror mislabels a row as "typed",
 * it never changes a number.
 */
const QUIZ_PRESETS = new Set([10, 20, 30, 50]);
const QUIZ_DEFAULT = 10;

/** `quiz_len:<stage>:<n>` → { n: count } for one stage. */
function lengthsFor(stage) {
  const out = new Map();
  for (const [metric, count] of totals) {
    const prefix = `quiz_len:${stage}:`;
    if (!metric.startsWith(prefix)) continue;
    const n = Number(metric.slice(prefix.length));
    if (Number.isInteger(n)) out.set(n, count);
  }
  return out;
}

if (quizCreated + quizOpened + quizStarted + quizCompleted + quizBoard + quizOwnerOpened + quizOwnerCompleted + quizOwnerDashboard + quizTaps > 0) {
  console.log("\nPlaylist quiz — the link-shaped surface");

  const locales = [...totals.keys()]
    .filter((m) => m.startsWith("quiz_locale:"))
    .map((m) => m.slice("quiz_locale:".length))
    .sort()
    .map((l) => `${l} ${get(`quiz_locale:${l}`)}`)
    .join(" · ");
  console.log(
    `  created     ${String(quizCreated).padStart(6)}${locales ? `   ${locales}` : ""}`
  );

  // Who makes quizzes. `quiz_from:<source>` is written with `created` when
  // the page named a source, so the row's total is at most `created` and the
  // difference is quizzes made by a page from before 2026-09-30 (or by
  // something that is not the page). Discovered by prefix, biggest first: a
  // loop surface added later prints under its own name with no edit here.
  const sources = [...totals.keys()]
    .filter((m) => m.startsWith("quiz_from:"))
    .map((m) => m.slice("quiz_from:".length))
    .sort((a, b) => get(`quiz_from:${b}`) - get(`quiz_from:${a}`) || a.localeCompare(b));
  if (sources.length > 0) {
    const named = sources.reduce((t, s) => t + get(`quiz_from:${s}`), 0);
    console.log(
      `  from        ${String(named).padStart(6)}   ${sources.map((s) => `${s} ${get(`quiz_from:${s}`)}`).join(" · ")}`
    );
    console.log(
      "                       where the maker came from: a surface name followed one of our links, internal is\n" +
        "                       this site, external someone else's, none no referrer (typed, bookmarked, installed)"
    );
    if (quizCreated > named) {
      console.log(
        `                       ${quizCreated - named} of ${quizCreated} quizzes named no source — made by a page from before this was sent`
      );
    }
  }

  console.log(
    `  opened      ${String(quizOpened).padStart(6)}   ${(quizCreated ? quizOpened / quizCreated : 0).toFixed(1)} per quiz`
  );

  // The maker on their own link, recognised by the host token and counted
  // here *instead of* in opened, started, completed, the verdicts and the
  // length table. Floors: the token is in the creating browser's storage, so
  // the same person on another device is a friend in the rows around these.
  if (quizOwnerOpened + quizOwnerCompleted > 0) {
    console.log(
      `  owner opened${String(quizOwnerOpened).padStart(6)}   ${pct(quizOwnerOpened, quizCreated)} of quizzes had their maker open the link — a preview, not in opened`
    );
    console.log(
      `  owner played${String(quizOwnerCompleted).padStart(6)}   ${pct(quizOwnerCompleted, quizOwnerOpened)} of those previews were played to the end — graded, never on the board`
    );
  }

  // The step between the two lines above. `quiz_share:<by>:<outcome>` is
  // every tap on a share button and what the sheet said, so `owner` against
  // `created` is a ceiling (one owner sending twice is two) — but the
  // outcome split is the reading: many `dismissed` is a sheet nobody
  // finishes, `shared` with few opens is a link sent to nobody, and no taps
  // at all is a panel the owner never got to. Printed only once recorded,
  // and each `by` on its own line.
  const shareOutcomes = ["shared", "copied", "dismissed", "failed"];
  // What each `by` is read against: the panel against quizzes made, the
  // result screen against sheets finished, the results page against the
  // times it was opened. All three are taps over a count, so ceilings.
  const tapsAgainst = (by, taps) =>
    by === "owner"
      ? `${pct(taps, quizCreated)} of quizzes`
      : by === "board"
        ? `${pct(taps, quizBoard)} of board opens`
        : by === "preview"
          ? `${pct(taps, quizOwnerOpened)} of previews`
          : `${pct(taps, quizCompleted)} of finishes`;
  for (const by of ["owner", "preview", "taker", "board"]) {
    const counts = shareOutcomes.map((o) => get(`quiz_share:${by}:${o}`));
    const taps = counts.reduce((t, c) => t + c, 0);
    if (taps === 0) continue;
    const parts = shareOutcomes.map((o, i) => `${o} ${counts[i]}`).join(" · ");
    const against = tapsAgainst(by, taps);
    console.log(`  ${`${by} share`.padEnd(12)}${String(taps).padStart(6)}   ${against} tapped it — ${parts}`);
  }

  // The Copy link button, on its own key since 2026-09-30
  // (`quiz_copy:<by>:<copied|failed>`). Read it beside the share row above
  // it: together they are everyone who tried to send the link, and a quiz
  // with neither is one its maker never tried to send.
  const copyOutcomes = ["copied", "failed"];
  let copyTaps = 0;
  for (const by of ["owner", "preview", "taker", "board"]) {
    const counts = copyOutcomes.map((o) => get(`quiz_copy:${by}:${o}`));
    const taps = counts.reduce((t, c) => t + c, 0);
    if (taps === 0) continue;
    copyTaps += taps;
    const parts = copyOutcomes.map((o, i) => `${o} ${counts[i]}`).join(" · ");
    console.log(`  ${`${by} copy`.padEnd(12)}${String(taps).padStart(6)}   ${tapsAgainst(by, taps)} tapped Copy link — ${parts}`);
  }
  if (quizTaps > 0) {
    console.log(
      "                       on a share row, copied is the share button with no share sheet to open; a tap on\n" +
        "                       Copy link is the copy row" +
        (copyTaps > 0 ? "" : " (none yet)") +
        ". Days before 2026-09-30 filed both as a share's copied"
    );
  }

  // The post-to-a-platform links (`quiz_social:<by>:<platform>`), drawn only
  // on a browser with no share sheet — so the population that ever saw them
  // is the share row's `copied`, not its total, and a row here is read
  // against that as much as against the denominator printed. A tap opens the
  // platform's composer in a new tab; whether anything was posted is opened.
  // Platforms mirror SOCIAL_PLATFORMS in lib/social-share.ts.
  const socialPlatforms = ["line", "threads", "x", "facebook", "whatsapp"];
  let socialTaps = 0;
  for (const by of ["owner", "preview", "taker", "board"]) {
    const counts = socialPlatforms.map((p) => get(`quiz_social:${by}:${p}`));
    const taps = counts.reduce((t, c) => t + c, 0);
    if (taps === 0) continue;
    socialTaps += taps;
    const parts = socialPlatforms
      .map((p, i) => [p, counts[i]])
      .filter(([, c]) => c > 0)
      .map(([p, c]) => `${p} ${c}`)
      .join(" · ");
    const sheetless = get(`quiz_share:${by}:copied`);
    console.log(
      `  ${`${by} social`.padEnd(12)}${String(taps).padStart(6)}   ${tapsAgainst(by, taps)} posted to a platform — ${parts}` +
        (sheetless > 0 ? ` (${sheetless} share taps had no sheet)` : "")
    );
  }
  if (quizTaps > 0 && socialTaps === 0) {
    console.log("  social           0   no LINE / Threads / X / Facebook / WhatsApp link tapped (shown only without a share sheet)");
  }
  console.log(`  started     ${String(quizStarted).padStart(6)}   ${pct(quizStarted, quizOpened)} of opens answered a question`);
  console.log(
    `  completed   ${String(quizCompleted).padStart(6)}   ${pct(quizCompleted, quizOpened)} of opens · ${pct(quizCompleted, quizStarted)} of starts`
  );
  console.log(
    `  board       ${String(quizBoard).padStart(6)}   ${pct(quizBoard, quizCreated)} of quizzes had the owner back for results`
  );
  // `/q/mine`, per fetch with at least one live quiz — Refresh and a
  // returning tab each count, so a ceiling like the board row above.
  if (quizOwnerDashboard > 0) {
    console.log(
      `  owner checks${String(quizOwnerDashboard).padStart(6)}   fetches of My quizzes (/q/mine) — a ceiling; an owner watching there may never open a board`
    );
  }
  if (verdicts.length > 0) {
    const most = Math.max(...verdicts.map((v) => get(`quiz_verdict:${v}`)));
    for (const v of verdicts) {
      const count = get(`quiz_verdict:${v}`);
      const bar = "█".repeat(Math.min(30, Math.round((count / most) * 30)));
      console.log(`    ${v.padEnd(13)}${String(count).padStart(5)}  ${bar}`);
    }
  }

  // Length: what hosts chose, and how many friends finished a quiz of each
  // length. `finishers ÷ quizzes` is two floors over each other and needs no
  // `opened`, which is a ceiling. A row that exists only on the `completed`
  // side is a quiz made before this window and finished inside it.
  const made = lengthsFor("created");
  const done = lengthsFor("completed");
  const lengths = [...new Set([...made.keys(), ...done.keys()])].sort((a, b) => a - b);
  if (lengths.length > 0) {
    console.log("\n  questions   quizzes  finishers  per quiz");
    for (const n of lengths) {
      const q = made.get(n) ?? 0;
      const f = done.get(n) ?? 0;
      const tag = n === QUIZ_DEFAULT ? "default" : QUIZ_PRESETS.has(n) ? "preset" : "typed";
      console.log(
        `  ${String(n).padStart(4)} ${tag.padEnd(8)}${String(q).padStart(6)}${String(f).padStart(11)}` +
          `${q ? (f / q).toFixed(1).padStart(10) : "         —"}`
      );
    }
    console.log(
      "  how to read it: the default row is every maker who did not choose, so it reads low against\n" +
        "  any chosen length whichever length is the default — set preset against preset, never\n" +
        "  against `default`, before moving the default"
    );
    const clamped = get("quiz_clamped");
    if (clamped > 0) {
      console.log(
        `  ${clamped} of ${quizCreated} quizzes were built shorter than the host asked for — ` +
          "the playlist had fewer usable tracks; the panel says so (builtShorterNote, since 2026-11-10)"
      );
    }
  }

  // Kind: the duel against the lyric line (`quiz_kind:<stage>:<kind>`), the
  // one table the lyric kind was built to be read in. Opens per quiz is the
  // number — a line of a song as the reason to open a friend's link — and
  // finishers per quiz is the check that the line did not make the quiz
  // harder to finish. Kinds are discovered by key, so a third prints under
  // its own name with no edit here; `created` is the denominator and a kind
  // seen only on `opened` or `completed` is a quiz made before the window.
  const kinds = [
    ...new Set(
      [...totals.keys()]
        .filter((m) => m.startsWith("quiz_kind:"))
        .map((m) => m.split(":")[2])
        .filter(Boolean)
    ),
  ].sort();
  if (kinds.length > 0) {
    console.log("\n  kind         quizzes    opens  per quiz  finishers  per quiz");
    for (const k of kinds) {
      const madeOfKind = get(`quiz_kind:created:${k}`);
      const openedOfKind = get(`quiz_kind:opened:${k}`);
      const doneOfKind = get(`quiz_kind:completed:${k}`);
      const per = (n) => (madeOfKind ? (n / madeOfKind).toFixed(1).padStart(10) : "         —");
      console.log(
        `  ${k.padEnd(10)}${String(madeOfKind).padStart(9)}${String(openedOfKind).padStart(9)}${per(openedOfKind)}` +
          `${String(doneOfKind).padStart(11)}${per(doneOfKind)}`
      );
    }
    console.log(
      "  how to read it: the page opened on title until 2026-12-01, on lyric to 2026-12-09, and on\n" +
        "  title again since; the row the page opens on holds everyone who did not choose. Never read a\n" +
        "  window across a switch. The lyric days read 0.3 finishers per quiz against title's 0.4, and the\n" +
        "  default went back — QUIZ_CREATE_DEFAULT_KIND in types/quiz.ts.\n" +
        "  Both `opens` columns are ceilings (a reload is a second open), as above."
    );
    const fallback = get("quiz_lyric_fallback");
    if (fallback > 0) {
      console.log(
        `  ${fallback} asked for lyric questions and got the duel — too few of the songs had a line to quote;\n` +
          "  the panel says so before the link is sent"
      );
    }
  }
  // Each time the lyrics database was asked, by how it came out. Cache hits
  // are not here: this is what was spent, and `could not ask` piling up is
  // a throttled minute or a spent budget, not the database's coverage.
  const lyricFound = get("quiz_lyric:found");
  const lyricAbsent = get("quiz_lyric:absent");
  const lyricUnavailable = get("quiz_lyric:unavailable");
  if (lyricFound + lyricAbsent + lyricUnavailable > 0) {
    console.log(
      `  lyric lookups  found ${lyricFound} · nothing to quote ${lyricAbsent} · could not ask ${lyricUnavailable}` +
        `   (${pct(lyricFound, lyricFound + lyricAbsent)} of the songs the database answered for had a line)`
    );
  }

  // Hints. `absent` costs nothing upstream (a cached fact about the
  // recording); `unavailable` is the quiz paying for a throttled minute.
  const hintFound = get("quiz_hint:found");
  const hintAbsent = get("quiz_hint:absent");
  const hintUnavailable = get("quiz_hint:unavailable");
  const hintRefresh = get("quiz_hint:refresh");
  if (hintFound + hintAbsent + hintUnavailable + hintRefresh > 0) {
    // The allowance is one per ten questions, so the comparison needs the
    // lengths of the quizzes that were finished, not a flat number.
    let allowance = 0;
    for (const [n, count] of done) allowance += Math.max(1, Math.round(n / 10)) * count;
    console.log(
      `\n  hints       heard ${hintFound} · no clip ${hintAbsent} · unavailable ${hintUnavailable} · repaired ${hintRefresh}`
    );
    if (quizCompleted > 0) {
      console.log(
        `              ${(hintFound / quizCompleted).toFixed(1)} heard per completed quiz, ` +
          `against an allowance of ${(allowance / quizCompleted).toFixed(1)}`
      );
    }
  }

  const refused = [...totals.keys()]
    .filter((m) => m.startsWith("quiz_throttled:"))
    .map((m) => m.slice("quiz_throttled:".length))
    .sort();
  if (refused.length > 0) {
    const parts = refused.map((r) => `${r} ${get(`quiz_throttled:${r}`)}`).join(", ");
    console.log(
      `\n  ⚠  refused by the limiter: ${parts}. Each is a request the funnel above\n` +
        "     never saw — an answer refused is a friend who finished and was\n" +
        "     turned away, which reads as a low completion rate."
    );
  }

  console.log("  the CTA on the result screen is the quiz_result row above");
}

/**
 * Anything discovered under `loop:stats:` that no block above consumed.
 *
 * `KEYS` finds every metric, but every renderer above is written against one
 * specific key shape, so until this existed a newly added counter was read,
 * summed, and then silently dropped — and the header of this file promised the
 * opposite ("a metric added later appears here without anyone editing the
 * script"). It was true of the discovery and false of the output, which is the
 * worst place for that split: the number looks like a zero rather than like a
 * missing renderer, and zero is a real answer here.
 *
 * Printing the leftovers generically costs a few lines and closes the class.
 * A metric that deserves better framing than a raw count gets its own block
 * above and drops out of this one by being consumed.
 */
const RENDERED_EXACT = new Set(["live", "games", "repeat_host", "throttled", "quiz_clamped", "quiz_lyric_fallback"]);
const RENDERED_PREFIXES = [
  "impression:",
  "click:",
  "host_index:",
  "host_setup:",
  "host_setup_starter:",
  "starter_theme_row:",
  "host_locale:",
  "game_end:",
  "game_end_round:",
  "game_end_host:",
  "game_end_early:",
  "game_end_screen:",
  "game_end_link:",
  "game_left_round:",
  "game_left_host:",
  "game_end_source:",
  "game_left_source:",
  "game_mode:",
  "game_end_mode:",
  "game_left_mode:",
  "game_players:",
  "game_end_players:",
  "game_left_players:",
  "game_mode_players:",
  "game_end_mode_players:",
  "game_left_mode_players:",
  "game_end_scored:",
  "game_left_scored:",
  "order_round:",
  "order_arranged:",
  "order_bounce:",
  "order_phone:",
  "order_phone_verdict:",
  "first_clip:",
  "game_over_tap:",
  "game_over_tap_screen:",
  "refusal_recovery:",
  "refusal_recovery_via:",
  "playlist_refused:",
  "playlist_invalid:",
  "playlist_album:",
  "playlist_artist:",
  "playlist_name_search:",
  "game_kind:",
  "game_end_kind:",
  "game_left_kind:",
  "playlist_shortlink:",
  "playlist_recheck:",
  "playlist_autocheck:",
  "new_host_from:",
  "quiz:",
  "quiz_share:",
  "quiz_copy:",
  "quiz_social:",
  "quiz_from:",
  "quiz_verdict:",
  "quiz_len:",
  "quiz_locale:",
  "quiz_hint:",
  "quiz_throttled:",
  "quiz_kind:",
  "quiz_lyric:",
  "solo_party:",
  "solo_invite:",
  "daily_door:",
  "solo_listen_door:",
  "daily:",
  "daily_score:",
  "daily_share:",
  "music_age:",
  "streak:",
  "personal_best:",
  "lyric_line:",
  "lyric_line_round:",
  "game_teams:",
  "game_end_teams:",
  "challenge:",
];

const leftovers = [...totals.keys()]
  .filter(
    (m) =>
      !RENDERED_EXACT.has(m) && !RENDERED_PREFIXES.some((p) => m.startsWith(p))
  )
  .sort();

if (leftovers.length > 0) {
  console.log("\nOther counters");
  for (const metric of leftovers) {
    console.log(`  ${metric.padEnd(24)}${String(get(metric)).padStart(6)}`);
  }
}

if (throttled > 0) {
  console.log(
    `\n⚠  ${throttled} click(s) were dropped by the rate limiter and are NOT in\n` +
      "   the numbers above, so every rate here is understated by that much.\n" +
      "   A party is a dozen phones behind one IP, so this is expected rather\n" +
      "   than hostile."
  );
}

/**
 * Upstream cache health — the other half of "can this keep running".
 *
 * The loop counters say whether the product spreads. These say whether it can
 * afford to. Every playlist miss is a call against Spotify's quota, which is
 * per *app* rather than per visitor, and every preview miss is up to five
 * against iTunes and Deezer, which throttle a serverless deploy's shared
 * egress IPs as one very noisy client. Neither budget grows with the audience.
 *
 * They are printed here for the reason in this file's header. On 2026-08-23
 * Spotify cut the whole app off for fourteen hours — `retry-after: 52531`,
 * `reason: QUOTA_EXCEEDED` — and the playlist hit rate had been sitting at 26%
 * for days beforehand, because a 6h TTL aged out faster than parties recur.
 * `getCacheStats()` had that number the entire time. Nothing called it, so the
 * first anyone knew was the outage.
 *
 * `negative` and `unavailable` are subsets of the columns above them, not
 * extra rows. A replayed 404 is a genuine hit — it answered without going
 * upstream, which is all the rate claims — and an `unavailable` is a genuine
 * miss. They are broken out because each is the case that makes a
 * healthy-looking number and an unhealthy situation read identically: a host
 * hammering a dead link pushes the hit rate *up*.
 *
 * Read by constructed key rather than by SCAN, which is the one place this
 * file departs from its own discovery rule — deliberately.
 *
 * `MATCH` is applied server-side but the scan still walks the whole instance,
 * and lib/preview-cache.ts holds one key per track for a year: 200k+ keys, so
 * a single namespace scan is ~200 REST round-trips. Two more of those on every
 * `npm run stats` would triple the command cost of the one report this project
 * asks people to run at the start of every session — on a KV plan where the
 * roster poll's backoff ladder already exists to protect the same budget.
 *
 * Discovery earns its cost above because loop surface names are open-ended
 * (lib/loop-links.ts adds them). These kinds are not: both are closed unions
 * in TypeScript — `"hit" | "miss" | "negative" | "stale" | "refreshed"` in lib/playlist-cache.ts and
 * `"hit" | "miss" | "unavailable"` in lib/preview-cache.ts — so mirroring them
 * is mirroring a compile-checked set, and widening one without adding it here
 * is the one drift this trades for two commands instead of four hundred.
 */
async function cacheTotals(namespace, kinds, buckets) {
  const wanted = buckets.flatMap((day) =>
    kinds.map((kind) => `${namespace}:stats:${day}:${kind}`)
  );
  const counts = await mgetAll(wanted);

  const byKind = new Map();
  wanted.forEach((key, i) => {
    const kind = key.split(":")[3];
    const count = Number(counts[i] ?? 0);
    if (!Number.isFinite(count)) return;
    byKind.set(kind, (byKind.get(kind) ?? 0) + count);
  });
  return byKind;
}

const caches = [
  { name: "playlist", upstream: "Spotify", subset: "negative", kinds: ["hit", "miss", "negative", "stale", "refreshed"] },
  { name: "preview", upstream: "iTunes/Deezer", subset: "unavailable", kinds: ["hit", "miss", "unavailable"] },
];

const windowDays = bucketsFor(days);
const cacheRows = [];
for (const cache of caches) {
  const byKind = await cacheTotals(cache.name, cache.kinds, windowDays);
  const hits = byKind.get("hit") ?? 0;
  const misses = byKind.get("miss") ?? 0;
  if (hits + misses === 0) continue;
  cacheRows.push({
    ...cache,
    hits,
    misses,
    subset: byKind.get(cache.subset) ?? 0,
    stale: byKind.get("stale") ?? 0,
    refreshed: byKind.get("refreshed") ?? 0,
  });
}

if (cacheRows.length > 0) {
  // Header and rows share the widths so they cannot drift apart.
  const row = (a, b, c, d, e) =>
    `${a.padEnd(13)}${b.padEnd(15)}${c.padStart(8)}${d.padStart(10)}${e.padStart(9)}`;
  console.log("\nUpstream cache — every miss is a call somebody else meters");
  console.log(row("Cache", "upstream", "hits", "misses", "rate"));
  console.log("─".repeat(55));
  for (const c of cacheRows) {
    console.log(
      row(c.name, c.upstream, String(c.hits), String(c.misses), pct(c.hits, c.hits + c.misses).trim())
    );
  }
  for (const c of cacheRows) {
    // STALE_GRACE_SECONDS in lib/playlist-cache.ts, from 1.22.0. `stale` is in
    // the hits, `refreshed` in the misses; the second is what a longer
    // freshness window would have saved, and the number to decide it on.
    if (c.name === "playlist" && c.stale + c.refreshed > 0) {
      console.log(
        `\n  playlist: ${c.stale} hosts were handed a copy past its 24h because Spotify ` +
          `could not be asked · ${c.refreshed} misses had a copy under a week old ` +
          `(${pct(c.refreshed, c.misses).trim()} of misses — what a longer TTL would save)`
      );
    }
    if (c.subset === 0) continue;
    if (c.name === "playlist") {
      // Subtracted rather than merely reported: a host retrying a playlist
      // they made private is the one input that inflates this rate, and it
      // inflates it in exactly the situation you would want it to fall.
      console.log(
        `\n  playlist: ${c.subset} of those hits replayed a cached 404 — ` +
          `real rate ${pct(c.hits - c.subset, c.hits + c.misses).trim()}`
      );
    } else {
      // The distinction lib/preview-cache.ts is built around: `absent` is a
      // fact about the recording and lasts a week, `unavailable` is a fact
      // about us being throttled or out of budget and lasts 90 seconds.
      console.log(
        `  preview:  ${c.subset} of those misses were us, not the catalogue ` +
          "(throttled or out of budget)"
      );
    }
  }
}

/**
 * Why a link was refused, for the refusals that are permanent.
 *
 * The replayed-404 line above says how often a dead link is retried; this
 * says what was dead, from `playlist_refused:<code>` in lib/loop-stats.ts —
 * and it is the only place an editorial playlist is counted at all, since
 * those are refused before the cache is read. Labels are the reader's, not
 * the code's: a code this script does not know prints as itself.
 */
const REFUSAL_LABELS = {
  playlist_not_found: "private or deleted",
  playlist_editorial: "Spotify's own (editorial)",
  playlist_empty: "empty",
  invalid_playlist_url: "not a playlist URL",
  album_not_found: "album not on Spotify",
  artist_not_found: "artist not on Spotify",
};
const refusals = [...totals.keys()]
  .filter((m) => m.startsWith("playlist_refused:"))
  .map((m) => m.slice("playlist_refused:".length))
  .sort((a, b) => get(`playlist_refused:${b}`) - get(`playlist_refused:${a}`));
if (refusals.length > 0) {
  const total = refusals.reduce((t, c) => t + get(`playlist_refused:${c}`), 0);
  const parts = refusals
    .map((c) => `${REFUSAL_LABELS[c] ?? c} ${get(`playlist_refused:${c}`)}`)
    .join(" · ");
  console.log(`\nPlaylist links refused — ${total} that will never work: ${parts}`);
  // What "not a playlist URL" was, from `playlist_invalid:<kind>` — written
  // in the same call as the total it splits, so the parts sum to it. Read by
  // name over the closed set lib/loop-stats.ts declares (PLAYLIST_INVALID_KINDS)
  // and in its order: a kind that was never pasted prints as 0, which is an
  // answer here, where a missing word would be a question.
  // From 2026-11-10 the classifier's `unknown` is split ten ways
  // (UNPLAYABLE_KINDS in lib/spotify-link.ts); before that date `other` held
  // every non-Spotify paste, so a window across it reads `other` by the day.
  const invalidKinds = [
    ["track", "track"],
    ["shortlink", "dead short link"],
    ["spotify_playlist_malformed", "a cut-off playlist link"],
    ["spotify_album_malformed", "a cut-off album link"],
    ["spotify_collection", "Liked Songs"],
    ["spotify_user", "a Spotify profile"],
    ["spotify_show", "a podcast"],
    ["spotify_other", "another Spotify page"],
    ["youtube", "YouTube"],
    ["apple_music", "Apple Music"],
    ["other_url", "another site"],
    ["other", "not a link"],
  ];
  // `album` left the set on 2026-10-25, when albums began to load. The days
  // before still hold the key, and it is the number the line below is read
  // against, so it is read here by name for as long as the window has it.
  const albumsRefusedBefore = get("playlist_invalid:album");
  // And `artist` on 2026-11-10, for the same reason: artist pages load now.
  const artistsRefusedBefore = get("playlist_invalid:artist");
  const invalidTotal = invalidKinds.reduce((t, [k]) => t + get(`playlist_invalid:${k}`), 0);
  if (invalidTotal > 0) {
    const split = invalidKinds.map(([k, label]) => `${label} ${get(`playlist_invalid:${k}`)}`).join(" · ");
    console.log(`  not a playlist URL, by what it was: ${split}`);
    console.log(
      "  the forms that block a wrong link never send it, so this is the party\n" +
        "  form and the quiz only. Liked Songs cannot be lifted (it needs the host's\n" +
        "  login); a Spotify profile has its own sentence; a large YouTube row is\n" +
        "  a reason to open that work. Before 2026-11-10 `not a link` held anything\n" +
        "  that was not a Spotify link."
    );
    const unsplit =
      get("playlist_refused:invalid_playlist_url") - invalidTotal - albumsRefusedBefore - artistsRefusedBefore;
    if (unsplit > 0) {
      console.log(`  (${unsplit} more were refused before the split was counted)`);
    }
  }
  // Album links, both ways up: `playlist_album:loaded` is the ones that
  // played, `playlist_refused:album_not_found` the ones Spotify had no album
  // for. Beside them, the same links as they were counted before 2026-10-25 —
  // refused as "not a playlist URL" — so a window straddling the change
  // reads as one story. An album link has one of these three outcomes.
  const albumsLoaded = get("playlist_album:loaded");
  const albumsMissing = get("playlist_refused:album_not_found");
  if (albumsLoaded + albumsMissing + albumsRefusedBefore > 0) {
    console.log(
      `  album links: played ${albumsLoaded} · not on Spotify ${albumsMissing}` +
        (albumsRefusedBefore > 0
          ? ` · refused before albums could play ${albumsRefusedBefore} (days before 2026-10-25)`
          : "")
    );
  }
  // Artist links, the album's shape one lift on (2026-11-10): the four
  // outcomes an artist link has, so the line sums like the album's. `empty`
  // is also inside `playlist_empty` above — an artist Spotify lists nothing
  // for in the host's market — and `not on Spotify` is the dead id. A jump in
  // the latter across many ids is the endpoint, not the links (a 404 is
  // cached as deterministic); docs/operations.md.
  const artistsLoaded = get("playlist_artist:loaded");
  const artistsEmpty = get("playlist_artist:empty");
  const artistsMissing = get("playlist_refused:artist_not_found");
  if (artistsLoaded + artistsEmpty + artistsMissing + artistsRefusedBefore > 0) {
    console.log(
      `  artist links: played ${artistsLoaded} · no songs in that market ${artistsEmpty}` +
        ` · not on Spotify ${artistsMissing}` +
        (artistsRefusedBefore > 0
          ? ` · refused before artists could play ${artistsRefusedBefore} (days before 2026-11-10)`
          : "")
    );
  }
  // Text that read as a name, looked up as an artist (lib/artist-name.ts,
  // 2026-12-09). `found` is also in `artist links: played` when the load
  // went through; `none` and `skipped` are also in `not a link` above.
  const nameFound = get("playlist_name_search:found");
  const nameNone = get("playlist_name_search:none");
  const nameSkipped = get("playlist_name_search:skipped");
  if (nameFound + nameNone + nameSkipped > 0) {
    console.log(
      `  typed an artist's name: played as that artist ${nameFound} · no exact artist ${nameNone} · not asked (pressure or budget) ${nameSkipped}`
    );
    console.log(
      "  how to read it: `found` over the three is how much of the old `not a link` pile was a name.\n" +
        "  Bar, set 2026-12-09: `found` ≥ 15% of `not a link` after a week. `none` dominant is song\n" +
        "  titles or playlist names typed in the box — a different search, not a looser match."
    );
  }
  const editorial = get("playlist_refused:playlist_editorial");
  if (editorial > 0 && editorial >= total / 4) {
    console.log(
      "  a quarter or more are Spotify's own playlists: hosts want the charts,\n" +
        "  and the app cannot serve them (37i9… returns 404 to new apps)"
    );
  }
}

/**
 * Whether a host shown a permanent refusal went on to play, per setup page
 * load (lib/refusal-recovery.ts): `refusal_recovery:<refused|recovered>:<topic>`
 * and, for a recovery, how — `refusal_recovery_via:<source>`. The topics
 * mirror PLAYLIST_HELP_TOPIC_NAMES in lib/playlist-help.ts.
 */
const RECOVERY_TOPICS = [
  ["private", "private or deleted"],
  ["wrong_link", "not a playlist link"],
  ["editorial", "Spotify's own"],
  ["empty", "empty"],
];
const recRefused = RECOVERY_TOPICS.reduce((t, [k]) => t + get(`refusal_recovery:refused:${k}`), 0);
const recRecovered = RECOVERY_TOPICS.reduce((t, [k]) => t + get(`refusal_recovery:recovered:${k}`), 0);
if (recRefused + recRecovered > 0) {
  console.log(
    `\nAfter a refusal on setup — ${recRecovered} of ${recRefused} pages went on to start a game (${pct(recRecovered, recRefused).trim()})`
  );
  for (const [k, label] of RECOVERY_TOPICS) {
    const r = get(`refusal_recovery:refused:${k}`);
    const ok = get(`refusal_recovery:recovered:${k}`);
    if (r + ok > 0) console.log(`  ${label.padEnd(22)} ${String(ok).padStart(5)} of ${String(r).padStart(5)}  ${pct(ok, r)}`);
  }
  const via = SETUP_SOURCE_ORDER.map((s) => [s, get(`refusal_recovery_via:${s}`)]).filter(([, n]) => n > 0);
  if (via.length) console.log(`  got past it by: ${via.map(([s, n]) => `${s} ${n}`).join(" · ")}`);
  // `playlist_recheck:<outcome>` / `playlist_autocheck:<outcome>`,
  // lib/loop-stats.ts — the private refusal's "I made it public — try again"
  // button, and the setup page's own recheck half a minute after the refusal.
  // `replayed` is our cached 404 handed back without asking Spotify; before
  // 2026-10-17 it was counted in `missing`.
  const RECHECK_OUTCOMES = ["found", "missing", "replayed", "other"];
  const RECHECK_SPLIT_DAY = "2026-10-17";
  for (const [prefix, label, gloss] of [
    ["playlist_recheck", `"made it public" pressed`, "found is a host the button let through"],
    ["playlist_autocheck", "checked again by itself", "found is the playlist public by the time we checked — they still press Start; whether they played is recovery above"],
  ]) {
    const rows = RECHECK_OUTCOMES.map((o) => [o, get(`${prefix}:${o}`)]);
    const total = rows.reduce((t, [, n]) => t + n, 0);
    if (total > 0) {
      console.log(`  ${label} ${total}: ` + rows.map(([o, n]) => `${o} ${n}`).join(" · ") + ` — ${gloss}`);
    }
  }
  if (since < RECHECK_SPLIT_DAY && get("playlist_recheck:missing") > 0) {
    console.log(
      `  days before ${RECHECK_SPLIT_DAY} counted a replayed 404 as missing, and refusal recovery per page —\n` +
        `  read both from \`npm run stats -- --since ${RECHECK_SPLIT_DAY}\``
    );
  }
  console.log(
    "  how to read it: per browser tab — a refusal is carried across a reload since\n" +
      "  2026-10-17, so a host who reloads after fixing it counts as recovered (before\n" +
      "  that each reload was a new, unrecovered page). `starter` here is the chips under\n" +
      "  the error doing their job; a low private-or-deleted rate is the help line not\n" +
      "  getting people unstuck. Spotify keeps answering 404 for a while after a playlist\n" +
      "  is made public, so `missing` on the button is partly Spotify being slow."
  );
}

/**
 * Short links, and whether following them works from where this runs.
 *
 * `playlist_shortlink:<outcome>`, written by `resolveShortlink` in
 * lib/spotify-shortlink.ts for every short link the server was handed — a
 * form or Android's share sheet, a cached answer included. It is printed on
 * its own, outside the refusals above, because its best day has no refusal
 * in it: every link resolved to a playlist and loaded.
 */
const shortlinkOutcomes = [
  ["resolved", "followed"],
  ["unusable", "led nowhere usable"],
  ["unavailable", "could not be reached"],
];
const shortlinkTotal = shortlinkOutcomes.reduce((t, [o]) => t + get(`playlist_shortlink:${o}`), 0);
if (shortlinkTotal > 0) {
  const parts = shortlinkOutcomes
    .map(([o, label]) => `${label} ${get(`playlist_shortlink:${o}`)}`)
    .join(" · ");
  console.log(`\nShort links (spotify.link) — ${shortlinkTotal} pasted or shared: ${parts}`);
  const unreachable = get("playlist_shortlink:unavailable");
  if (unreachable > 0 && unreachable >= shortlinkTotal / 4) {
    console.log(
      "  a quarter or more could not be reached: the redirector is refusing or\n" +
        "  stalling this deployment's address, and those hosts were told to paste\n" +
        "  the full link — lib/spotify-shortlink.ts, not the links"
    );
  }
}

/**
 * Spotify's admission gate, over the window Spotify actually meters.
 *
 * The per-minute ceiling has never fired in production and never will at this
 * traffic shape; the rolling 24h one is the gate that decides whether an
 * evening has any playlist loads left in it. Its limit is a guess — Spotify
 * publishes no number — so the hour-by-hour shape below is the only evidence
 * there is for tuning it. Read it for *when* the window fills, not just
 * whether: a day spent by lunchtime and a day spent at 11pm need opposite
 * changes.
 *
 * The keys are written by `claimDailyBudget` in lib/playlist-cache.ts; the
 * requests line by `recordUpstreamRequests` beside it, since 2026-11-12. The
 * ceiling counts loads and Spotify meters requests, and a load is not one
 * request — a sample of the cache read 2.36 before the sampled pages were
 * cut to two — so the ratio printed here is what SPOTIFY_MAX_LOADS_PER_DAY
 * has to be set against.
 */
const budgetHours = Array.from({ length: 24 }, (_, i) =>
  new Date(Date.now() - i * 60 * 60 * 1000).toISOString().slice(0, 13)
).reverse();
const [budgetUsed, budgetRefused, budgetRequests] = [
  await mgetAll(budgetHours.map((h) => `spotify:budget:h:${h}`)),
  await mgetAll(budgetHours.map((h) => `spotify:budget:refused:${h}`)),
  await mgetAll(budgetHours.map((h) => `spotify:budget:req:${h}`)),
];
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const usedTotal = budgetUsed.reduce((t, v) => t + num(v), 0);
const refusedTotal = budgetRefused.reduce((t, v) => t + num(v), 0);
const requestsTotal = budgetRequests.reduce((t, v) => t + num(v), 0);

if (usedTotal + refusedTotal > 0) {
  const peak = Math.max(...budgetUsed.map(num), 1);
  console.log("\nSpotify upstream budget — rolling 24h, the window that cuts us off");
  console.log(
    `  ${usedTotal} loads sent upstream, ${refusedTotal} refused here before Spotify saw them`
  );
  if (requestsTotal > 0 && usedTotal > 0) {
    console.log(
      `  those loads were ${requestsTotal} Spotify requests — ${(requestsTotal / usedTotal).toFixed(2)} per load`
    );
    console.log(
      "  how to read it: the ceiling (SPOTIFY_MAX_LOADS_PER_DAY) counts loads; Spotify\n" +
        "  meters requests. Multiply the ceiling by this ratio before comparing it with\n" +
        "  the ~5,800 requests in the window when Spotify cut the site off in August 2026.\n" +
        "  Hours with loads and no requests are from before the meter shipped."
    );
  }
  console.log("");
  for (const [i, hour] of budgetHours.entries()) {
    const used = num(budgetUsed[i]);
    const refused = num(budgetRefused[i]);
    // Hours with nothing in them are the finding, not noise — a flat evening
    // after a full afternoon is exactly the shape a daily cap can produce.
    const bar = "█".repeat(Math.round((used / peak) * 32));
    const tail = refused > 0 ? `  (${refused} refused)` : "";
    console.log(
      `  ${hour.slice(11)}:00  ${String(used).padStart(4)}  ${bar}${tail}`
    );
  }
}

console.log(
  "\nRead these as floors, not measurements:\n" +
    "  · Repeat hosts are undercounted — iOS clears localStorage after 7 days\n" +
    "    idle, which is exactly the gap between two parties.\n" +
    "  · Followed counts miss anyone whose click never reached the server.\n" +
    "  · A low number can mean the CTA does not work, or that we could not see\n" +
    "    that it did. Only the direction over time is trustworthy.\n" +
    "  · The cache table is the exception. Those counters are incremented on\n" +
    "    the server, on the path itself, so nothing can drop one — read them\n" +
    "    as the measurement the loop numbers are not.\n"
);
