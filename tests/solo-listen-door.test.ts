// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The "hear the songs instead" fake door under "Just me"
 * (lib/solo-listen-door.ts), up 2026-12-01. KV is mocked: a test that wrote
 * these keys to production would move the one number the door exists to
 * produce.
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

const { recordSoloListenDoor, __resetLivenessForTests } = await import("@/lib/loop-stats");
const { SOLO_LISTEN_DOOR_STAGES, isSoloListenDoorStage, soloListenDoorDrawn } = await import("@/lib/solo-listen-door");
const { parsePulse } = await import("@/lib/pulse");
const { SETUP_COPY, SETUP_LOCALES } = await import("@/lib/setup-copy");

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

const metrics = () => kv.incrs.filter((k) => !k.endsWith(":live")).map((k) => k.replace("loop:stats:2026-12-01:", ""));

beforeEach(() => {
  kv.incrs = [];
  __resetLivenessForTests();
});

describe("the fake door under Just me", () => {
  it("is drawn for someone alone on the single-playlist form, and for nobody else", () => {
    expect(soloListenDoorDrawn({ who: "solo", singleMode: true })).toBe(true);
    expect(soloListenDoorDrawn({ who: "group", singleMode: true })).toBe(false);
    expect(soloListenDoorDrawn({ who: "mixed", singleMode: false })).toBe(false);
    expect(soloListenDoorDrawn({ who: "solo", singleMode: false })).toBe(false);
  });

  it("counts each stage under its own key, and nothing else", async () => {
    for (const stage of SOLO_LISTEN_DOOR_STAGES) {
      kv.incrs = [];
      __resetLivenessForTests();
      await recordSoloListenDoor(stage);
      expect(metrics()).toEqual([`solo_listen_door:${stage}`]);
    }
    kv.incrs = [];
    __resetLivenessForTests();
    // A key tail from a request body: an undeclared stage writes nothing.
    await recordSoloListenDoor("opened" as never);
    expect(metrics()).toEqual([]);
  });

  it("is a pulse with a closed set of stages", () => {
    expect(parsePulse({ kind: "solo_listen_door", stage: "tapped" })).toEqual({ kind: "solo_listen_door", stage: "tapped" });
    expect(parsePulse({ kind: "solo_listen_door", stage: "opened" })).toBeNull();
    expect(parsePulse({ kind: "solo_listen_door" })).toBeNull();
    expect(isSoloListenDoorStage("shown")).toBe(true);
    expect(isSoloListenDoorStage(1)).toBe(false);
  });

  it("is wired from the page to the counter to the report", () => {
    expect(read("app/api/pulse/route.ts")).toMatch(/case "solo_listen_door":\s*await recordSoloListenDoor\(event\.stage\);/);
    const page = read("app/setup-page.tsx");
    expect(page).toMatch(/reportSoloListenDoor\("shown"\)/);
    expect(page).toMatch(/reportSoloListenDoor\("tapped"\)/);
    const script = read("scripts/loop-stats.mjs");
    // Its own line, and the prefix claimed: a key under a claimed prefix with
    // no line is printed nowhere.
    expect(script).toContain('"solo_listen_door:"');
    expect(script).toMatch(/get\("solo_listen_door:shown"\)/);
    expect(script).toMatch(/get\("solo_listen_door:tapped"\)/);
  });

  it("says in every setup language that it is not built and that the tap was counted, and promises no date", () => {
    for (const locale of SETUP_LOCALES) {
      const { ask, note } = SETUP_COPY[locale].soloListenDoor;
      expect(ask, locale).toBeTruthy();
      expect(note.length, locale).toBeGreaterThan(ask.length);
      expect(note, locale).not.toMatch(/soon|coming|em breve|logo/i);
    }
    expect(SETUP_COPY.en.soloListenDoor.note).toMatch(/isn't built yet/);
    expect(SETUP_COPY.en.soloListenDoor.note).toMatch(/counted/);
    expect(SETUP_COPY.pt.soloListenDoor.note).toMatch(/ainda não existe/);
    expect(SETUP_COPY.pt.soloListenDoor.note).not.toBe(SETUP_COPY.en.soloListenDoor.note);
  });
});
