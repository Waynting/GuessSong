// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The "hear the songs instead" fake door under "Just me", retired 2026-12-09:
 * it read 8.4% against a 10% bar, so no solo listening game was built. Its
 * counters stay readable — recorder, pulse and stats line — and nothing on
 * the site sends them. KV is mocked: a test that wrote these keys to
 * production would move the history it keeps.
 */
const kv = vi.hoisted(() => ({ incrs: [] as string[] }));

vi.mock("@/lib/kv", () => ({
  dayBucket: () => "2026-12-01",
  getKvStore: async () => ({
    async incr(key: string) {
      kv.incrs.push(key);
      return 1;
    },
  }),
}));

const { recordSoloListenDoor, SOLO_LISTEN_DOOR_STAGES, __resetLivenessForTests } = await import("@/lib/loop-stats");
const { parsePulse } = await import("@/lib/pulse");

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
const metrics = () => kv.incrs.filter((k) => !k.endsWith(":live")).map((k) => k.replace("loop:stats:2026-12-01:", ""));

beforeEach(() => {
  kv.incrs = [];
  __resetLivenessForTests();
});

describe("the retired listening fake door under Just me", () => {
  it("is gone from the page: no module, no copy, no link, no report", () => {
    expect(existsSync(join(process.cwd(), "lib/solo-listen-door.ts"))).toBe(false);
    expect(code(read("app/setup-page.tsx"))).not.toMatch(/soloListen|SoloListen|solo-listen-door/);
    expect(read("lib/setup-copy.ts")).not.toMatch(/soloListenDoor/);
    expect(code(read("lib/loop-client.ts"))).not.toMatch(/reportSoloListenDoor|kind: "solo_listen_door"/);
  });

  it("still records and parses its closed set, so the history stays readable", async () => {
    expect(SOLO_LISTEN_DOOR_STAGES).toEqual(["shown", "tapped"]);
    for (const stage of SOLO_LISTEN_DOOR_STAGES) {
      kv.incrs = [];
      await recordSoloListenDoor(stage);
      expect(metrics()).toEqual([`solo_listen_door:${stage}`]);
    }
    kv.incrs = [];
    await recordSoloListenDoor("opened" as never);
    expect(metrics()).toEqual([]);
    expect(parsePulse({ kind: "solo_listen_door", stage: "tapped" })).toEqual({ kind: "solo_listen_door", stage: "tapped" });
    expect(parsePulse({ kind: "solo_listen_door", stage: "opened" })).toBeNull();
    expect(parsePulse({ kind: "solo_listen_door" })).toBeNull();
  });

  it("routes the pulse to its recorder and is printed by npm run stats, marked retired", () => {
    expect(read("app/api/pulse/route.ts")).toMatch(/case "solo_listen_door":\s*await recordSoloListenDoor\(event\.stage\);/);
    const script = read("scripts/loop-stats.mjs");
    const rendered = script.match(/const RENDERED_PREFIXES = \[([^\]]*)\]/)?.[1] ?? "";
    expect(rendered).toContain('"solo_listen_door:"');
    expect(script).toMatch(/fake door under "Just me", retired 2026-12-09/);
  });
});
