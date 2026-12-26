/**
 * The day-by-day block of `npm run stats`: one row per UTC day KV still
 * holds, whatever window was asked for, and a week-over-week line above it.
 *
 * It exists because a window's totals hide a step. On 2026-12-15 games fell
 * 40% in one day and first-time hosts from Google 50%, and the default 7-day
 * report read as an ordinary week for eleven days: every line in it is a sum,
 * and a sum over days that are all low is just a smaller number with nothing
 * beside it to be smaller than. It was found by running the report thirty
 * times and subtracting. The counters are held 30 days, so the rows before a
 * step are gone a month after it — the comparison has to be on the page while
 * they still exist.
 *
 * Pure, and apart from `loop-stats.mjs` for `stats-window.mjs`'s reason: that
 * script reads credentials and the network at import, so nothing in it can be
 * tested. `tests/daily-trend.test.ts`.
 */

/** The metrics a row is built from — the only keys the script keeps per day. */
export const TREND_METRICS = ["games", "repeat_host", "host_index:1", "new_host_from:google"];

/** A week against the week before it has to move this much to be called out. */
export const STEP_RATIO = 0.2;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * @param {Map<string, Map<string, number>>} perDay day -> metric -> count
 * @param {string[]} days UTC days, any order
 * @returns rows oldest first, starting at the first day that recorded a game
 */
export function dailyRows(perDay, days) {
  const rows = [...days].sort().map((day) => {
    const m = perDay.get(day) ?? new Map();
    const firstTime = m.get("host_index:1") ?? 0;
    const google = m.get("new_host_from:google") ?? 0;
    return {
      day,
      games: m.get("games") ?? 0,
      repeat: m.get("repeat_host") ?? 0,
      firstTime,
      google,
      // Every other first-time host, including those whose page sent no arrival.
      other: Math.max(0, firstTime - google),
    };
  });
  const first = rows.findIndex((r) => r.games > 0);
  return first === -1 ? [] : rows.slice(first);
}

/**
 * The last seven complete days against the seven before them. Today is left
 * out of both — it is partial, and a partial day in the later week reads as a
 * drop every morning. Null until fourteen complete days are held.
 */
export function weekOverWeek(rows, today) {
  const complete = rows.filter((r) => r.day < today);
  if (complete.length < 14) return null;
  const after = complete.slice(-7);
  const before = complete.slice(-14, -7);
  const compare = (field) => {
    const sum = (list) => list.reduce((t, r) => t + r[field], 0);
    const was = sum(before) / 7;
    const now = sum(after) / 7;
    return { was, now, change: was > 0 ? (now - was) / was : null };
  };
  return {
    from: before[0].day,
    split: after[0].day,
    games: compare("games"),
    google: compare("google"),
    other: compare("other"),
  };
}

const signed = (ratio) => (ratio === null ? "—" : `${ratio >= 0 ? "+" : ""}${(ratio * 100).toFixed(0)}%`);

/** The whole block as lines, so the caller only prints. */
export function formatDailyTrend(rows, today) {
  if (rows.length === 0) return [];
  const out = [];
  const wow = weekOverWeek(rows, today);
  if (wow) {
    const part = (label, c) => `${label} ${Math.round(c.was)} → ${Math.round(c.now)} a day (${signed(c.change)})`;
    out.push(`Last 7 full days against the 7 before (from ${wow.from}, split at ${wow.split})`);
    out.push(`  ${part("games", wow.games)} · ${part("first-timers from google", wow.google)} · ${part("other first-timers", wow.other)}`);
    const moved = [wow.games, wow.google, wow.other].filter((c) => c.change !== null && Math.abs(c.change) >= STEP_RATIO);
    if (moved.length > 0) {
      out.push(
        `  ← moved ${Math.round(STEP_RATIO * 100)}% or more. Find the day in the rows below: a step on one day is a release or a\n` +
          "    search update, a slope is a season. One arrival row moving alone is that source; all of\n" +
          "    them moving is the site."
      );
    }
    out.push("");
  }
  out.push(`Day by day — every day KV still holds (${rows.length}), not only this window`);
  out.push("day              games   repeat   first-time   google    other");
  out.push("─".repeat(63));
  for (const r of rows) {
    const weekday = WEEKDAYS[new Date(`${r.day}T00:00:00Z`).getUTCDay()];
    out.push(
      `${r.day} ${weekday}${String(r.games).padStart(8)}${String(r.repeat).padStart(9)}` +
        `${String(r.firstTime).padStart(13)}${String(r.google).padStart(9)}${String(r.other).padStart(9)}` +
        (r.day === today ? "   ← today, partial" : "")
    );
  }
  out.push(
    "  how to read it: counters live 30 days, so the oldest row here is gone tomorrow —\n" +
      "  a step is only visible while the days before it are still held."
  );
  return out;
}
