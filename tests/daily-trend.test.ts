import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STEP_RATIO, TREND_METRICS, dailyRows, formatDailyTrend, weekOverWeek } from "../scripts/daily-trend.mjs";

const day = (n: number) => `2026-12-${String(n).padStart(2, "0")}`;

/** `games` a day with half of them first-timers and `google` of those from Google. */
function held(entries: Array<[number, number, number]>) {
  const perDay = new Map<string, Map<string, number>>();
  for (const [n, games, google] of entries) {
    perDay.set(
      day(n),
      new Map([
        ["games", games],
        ["repeat_host", Math.floor(games / 2)],
        ["host_index:1", Math.ceil(games / 2)],
        ["new_host_from:google", google],
      ])
    );
  }
  return perDay;
}

// The shape of 2026-12-15: a level week, then a step on one day.
const STEP: Array<[number, number, number]> = [
  ...[8, 9, 10, 11, 12, 13, 14].map((n): [number, number, number] => [n, 3500, 1400]),
  ...[15, 16, 17, 18, 19, 20, 21].map((n): [number, number, number] => [n, 2100, 700]),
  [22, 500, 150],
];
const days = STEP.map(([n]) => day(n));
const TODAY = day(22);

describe("npm run stats, day by day", () => {
  it("makes one row per day, oldest first, whatever order it was handed", () => {
    const rows = dailyRows(held(STEP), [...days].reverse());
    expect(rows.map((r) => r.day)).toEqual(days);
    expect(rows[0]).toEqual({ day: day(8), games: 3500, repeat: 1750, firstTime: 1750, google: 1400, other: 350 });
  });

  it("starts at the first day with a game and keeps a silent day after it", () => {
    const perDay = held([[10, 5, 1], [12, 7, 2]]);
    const rows = dailyRows(perDay, [day(8), day(9), day(10), day(11), day(12)]);
    expect(rows.map((r) => r.day)).toEqual([day(10), day(11), day(12)]);
    expect(rows[1].games).toBe(0);
    expect(dailyRows(new Map(), days)).toEqual([]);
  });

  it("compares the last seven complete days with the seven before, leaving today out", () => {
    const wow = weekOverWeek(dailyRows(held(STEP), days), TODAY);
    expect(wow?.split).toBe(day(15));
    expect(wow?.games).toEqual({ was: 3500, now: 2100, change: -0.4 });
    expect(wow?.google.change).toBe(-0.5);
  });

  it("says nothing week over week until fourteen complete days are held", () => {
    const short = STEP.slice(2);
    expect(weekOverWeek(dailyRows(held(short), short.map(([n]) => day(n))), TODAY)).toBeNull();
  });

  it("calls a step out, and stays quiet on a level fortnight", () => {
    const stepped = formatDailyTrend(dailyRows(held(STEP), days), TODAY).join("\n");
    expect(stepped).toMatch(/games 3500 → 2100 a day \(-40%\)/);
    expect(stepped).toMatch(/first-timers from google 1400 → 700 a day \(-50%\)/);
    expect(stepped).toMatch(/← moved 20% or more/);
    expect(stepped).toMatch(new RegExp(`${TODAY} \\w{3}.*← today, partial`));

    const level = STEP.map(([n]): [number, number, number] => [n, 3000, 1200]);
    expect(formatDailyTrend(dailyRows(held(level), days), TODAY).join("\n")).not.toMatch(/← moved/);
    expect(STEP_RATIO).toBe(0.2);
  });

  it("prints nothing at all when no day recorded a game", () => {
    expect(formatDailyTrend([], TODAY)).toEqual([]);
  });

  it("is fed every day the scan returned, before the window filter, and printed above the totals", () => {
    const script = readFileSync(join(__dirname, "..", "scripts", "loop-stats.mjs"), "utf8");
    const keep = script.indexOf("trendMetrics.has(metric)");
    const filter = script.indexOf("if (!window.has(day)) return;");
    expect(keep).toBeGreaterThan(-1);
    expect(keep).toBeLessThan(filter);
    expect(script.indexOf("formatDailyTrend(")).toBeLessThan(script.indexOf('console.log("Surface '));
    expect(script).toMatch(/bucketsFor\(MAX_DAYS\)/);
    expect(TREND_METRICS).toContain("new_host_from:google");
  });
});
