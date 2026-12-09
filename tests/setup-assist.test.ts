// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SETUP_SOURCES } from "@/lib/loop-stats";
import { parsePulse } from "@/lib/pulse";

const pulse = vi.hoisted(() => ({ sent: [] as unknown[] }));

vi.mock("@/lib/pulse-client", () => ({
  sendPulse: (event: unknown) => {
    pulse.sent.push(event);
    return true;
  },
}));

const { reportGameStart } = await import("@/lib/loop-client");

/**
 * The setup page's memory, help and chips, as far as the suite can see the
 * page that wires them.
 *
 * The rules are in `lib/` and tested there (`setup-memory`, `playlist-help`,
 * `starter-playlists`, `playlist-ref`). What is left in `app/setup-page.tsx` is
 * wiring, and each line of it pinned here is one that fails silently if it is
 * undone: the form would still render, the build would still pass, and a
 * returning host would be back to an empty form, or a half-typed name would be
 * remembered as a player, or the second press of Start on a dead link would
 * lose the way to the guide. Read the source, the way
 * tests/setup-pages.test.ts does.
 */

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

/** The source with its comments removed, so a rule named in prose does not pass for one in code. */
function code(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
}

const HOME = "app/setup-page.tsx";
const ASSIST = "components/setup-assist.tsx";

/** Every index at which `needle` starts in `haystack`. */
function positions(haystack: string, needle: string): number[] {
  const found: number[] = [];
  for (let at = haystack.indexOf(needle); at !== -1; at = haystack.indexOf(needle, at + 1)) {
    found.push(at);
  }
  return found;
}

beforeEach(() => {
  pulse.sent = [];
});

describe("reportGameStart carries the setup source", () => {
  it("sends it beside the index, and the server reads it back as the same source", () => {
    for (const source of SETUP_SOURCES) {
      pulse.sent = [];
      reportGameStart(2, { source });
      expect(pulse.sent).toEqual([{ kind: "game_started", hostGameIndex: 2, source }]);
      // Through a JSON round trip, which is what the beacon is.
      expect(parsePulse(JSON.parse(JSON.stringify(pulse.sent[0])))).toEqual({
        kind: "game_started",
        hostGameIndex: 2,
        source,
      });
    }
  });

  it("sends a mixed game's sub-mode and source together", () => {
    reportGameStart(1, { mixed: "room", source: "mixed" });
    expect(pulse.sent).toEqual([{ kind: "game_started", hostGameIndex: 1, mixed: "room", source: "mixed" }]);
  });

  it("omits both rather than sending a sentinel, so an old caller's beacon is unchanged", () => {
    reportGameStart(4);
    expect(pulse.sent).toEqual([{ kind: "game_started", hostGameIndex: 4 }]);
    expect(Object.keys(pulse.sent[0] as object)).toEqual(["kind", "hostGameIndex"]);
    pulse.sent = [];
    reportGameStart(4, { mixed: "phone" });
    expect(pulse.sent).toEqual([{ kind: "game_started", hostGameIndex: 4, mixed: "phone" }]);
  });

  it("carries which starter list was played, when the setup page found one", () => {
    reportGameStart(3, { source: "restored", mode: "order", players: "p1", starter: "decades" });
    expect(pulse.sent).toEqual([
      { kind: "game_started", hostGameIndex: 3, source: "restored", mode: "order", players: "p1", starter: "decades" },
    ]);
    expect(parsePulse(JSON.parse(JSON.stringify(pulse.sent[0])))).toMatchObject({ starter: "decades" });
  });
});

describe("the page remembers a game when it starts, and at no other time", () => {
  const body = code(read(HOME));

  it("never touches storage itself", () => {
    // Storage throws on the property access in a locked-down browser, and this
    // page's mount effect is where that becomes the crash screen. Everything
    // goes through lib/setup-memory.ts, which goes through lib/host-session.ts.
    expect(body).not.toMatch(/\blocalStorage\b/);
    expect(body).not.toMatch(/\bsessionStorage\b/);
    const memory = code(read("lib/setup-memory.ts"));
    expect(memory).not.toMatch(/\blocalStorage\b/);
    expect(memory).not.toMatch(/\bwindow\b/);
    expect(memory).toMatch(/import \{ readStored, removeStored, writeStored \} from "@\/lib\/host-session"/);
  });

  it("writes the setup on each of the three hosted starts, after the game is stored", () => {
    // The daily challenge's start (`startDaily`) is a fourth hosted start, but
    // it plays the day's list, not the form: it stores and counts and never
    // writes the form's memory. Checked apart, below, and left out here.
    const daily = body.slice(body.indexOf("async function startDaily()"), body.indexOf("async function shareDailyAgain()"));
    const dailyAt = body.indexOf("async function startDaily()");
    const outside = (at: number) => at < dailyAt || at > dailyAt + daily.length;
    const starts = positions(body, "...recordHostedStart(").filter(outside);
    const writes = positions(body, "rememberSetup({");
    // `gameHref` is /game or /order by the play style; neither spelling may
    // appear as a literal, or one path would take an order game to the clips.
    const leaves = positions(body, "router.push(gameHref)");
    expect(body).not.toContain('router.push("/game")');
    expect(body).not.toContain('router.push("/order")');
    const stored = positions(body, "if (!saveGame(payload)) throw").filter(outside);
    expect(daily).not.toMatch(/rememberSetup|rememberPlaylist/);
    const d = (needle: string) => daily.indexOf(needle);
    expect(d("if (!saveGame(payload)) throw")).toBeGreaterThan(-1);
    expect(d("if (!saveGame(payload)) throw")).toBeLessThan(d("...recordHostedStart("));
    expect(d("...recordHostedStart(")).toBeLessThan(d("router.push(DAILY_GAME_HREF)"));
    expect(starts).toHaveLength(3);
    expect(writes).toHaveLength(3);
    expect(leaves).toHaveLength(3);
    expect(stored).toHaveLength(3);
    for (let i = 0; i < 3; i++) {
      // Stored, counted, remembered, gone — in that order, on every path. A
      // write ahead of `saveGame` would remember a game that never started.
      expect(stored[i]).toBeLessThan(starts[i]);
      expect(starts[i]).toBeLessThan(writes[i]);
      expect(writes[i]).toBeLessThan(leaves[i]);
    }
  });

  it("has no other writer: nothing is remembered on a keystroke", () => {
    expect(positions(body, "rememberSetup(")).toHaveLength(3);
    expect(positions(body, "rememberPlaylist(")).toHaveLength(1);
    // No handler on a field reaches the memory.
    for (const handler of body.match(/on(?:Change|Blur|Input)=\{[\s\S]*?\}\}?/g) ?? []) {
      expect(handler).not.toMatch(/remember|forgetSetup|writeStored/);
    }
  });

  it("keeps a playlist only once it has loaded, under the name the response gave it", () => {
    // The link that played: the typed text, or the artist link a typed name
    // was read as (lib/artist-name.ts).
    expect(body).toMatch(/rememberPlaylist\(playedUrl, data\.name\);/);
    expect(body).toMatch(/playlistName: data\.name,/);
    const loaded = body.indexOf('throw apiError(data, "playlist_load_failed");');
    expect(loaded).toBeGreaterThan(-1);
    expect(body.indexOf("rememberPlaylist(")).toBeGreaterThan(loaded);
  });

  it("leaves the roster alone after a buzzer game, and never keeps a Mixed game's contributors", () => {
    // The name fields are hidden in Buzzer Mode, so what they hold is not who
    // played; and a mix's contributors are other people's names.
    expect(body).toMatch(/\.\.\.\(room \? \{\} : \{ players: validPlayers \}\),/);
    const mixedWrites = [...body.matchAll(/rememberSetup\(\{\s*mode: "mixed",[\s\S]*?\}\);/g)].map((m) => m[0]);
    expect(mixedWrites).toHaveLength(2);
    for (const write of mixedWrites) {
      expect(write).not.toMatch(/players|playlistUrl|playlistName|contribut|mixedContributions/);
      expect(write).toMatch(/mixedSubMode: "(room|phone)"/);
    }
    expect(mixedWrites.map((w) => w.match(/mixedSubMode: "(\w+)"/)?.[1]).sort()).toEqual(["phone", "room"]);
  });
});

describe("the page restores on arrival, in an effect", () => {
  const body = code(read(HOME));

  it("opens on the defaults and fills the form after mount, so the prerender matches", () => {
    // The page is statically prerendered. Reading storage in a `useState`
    // initialiser would render a form the server never sent.
    expect(body).toMatch(/const \[playlistUrl, setPlaylistUrl\] = useState\(""\);/);
    expect(body).toMatch(/const \[players, setPlayers\] = useState<string\[\]>\(\["", ""\]\);/);
    expect(body).toMatch(/const \[clipDuration, setClipDuration\] = useState\(DEFAULT_CLIP_DURATION\);/);
    expect(body).toMatch(/const \[recentPlaylists, setRecentPlaylists\] = useState<RecentPlaylist\[\]>\(\[\]\);/);
    expect(body).not.toMatch(/useState\([^)]*recall/);
  });

  it("lets initialSetup decide between the URL and the memory, after the quiz has been sent on its way", () => {
    const redirect = body.indexOf('if (requestedSetupMode(query) === "quiz")');
    const restore = body.indexOf("applySetup(initialSetup(arrival, remembered));");
    expect(redirect).toBeGreaterThan(-1);
    expect(restore).toBeGreaterThan(redirect);
    expect(body).toMatch(
      /const arrival: SetupArrival = \{\s*sharedUrl: query\.get\("playlist"\),\s*requestedMode: requestedSetupMode\(query\),\s*challenge: arrivedChallenge,\s*\};/
    );
    expect(body).toMatch(/const remembered = recallSetup\(\);/);
    expect(body).toMatch(/setRecalled\(remembered !== null\);/);
    expect(body).toMatch(/setRecentPlaylists\(chipsFor\(recallRecentPlaylists\(\), remembered\)\);/);
    // The share target's link is no longer set here on its own: it would be
    // a second rule about who wins, beside the one in lib/.
    expect(body).not.toMatch(/if \(shared\) setPlaylistUrl/);
  });

  it("still remembers the loop's ref before anything else can leave the page", () => {
    const ref = body.indexOf("if (ref) rememberLoopRef(ref);");
    expect(ref).toBeGreaterThan(-1);
    expect(ref).toBeLessThan(body.indexOf('if (requestedSetupMode(query) === "quiz")'));
  });

  it("checks the deployment before it turns a remembered buzzer back on", () => {
    expect(body).toMatch(/setBuzzerEnabled\(form\.buzzer && isBuzzerConfigured\(\)\);/);
  });

  it("reads the clip lengths and the sample counts from where they are validated", () => {
    expect(body).not.toMatch(/const CLIP_DURATIONS\b/);
    expect(body).not.toMatch(/const MIXED_SAMPLE_COUNTS\b/);
    expect(body).toMatch(/maxLength=\{PLAYER_NAME_MAX\}/);
    expect(body).not.toMatch(/maxLength=\{\d+\}/);
  });
});

describe("Start fresh", () => {
  const body = code(read(HOME));
  const fresh = body.slice(body.indexOf("function startFresh()"), body.indexOf("function pickPlaylist("));

  it("forgets, and puts back the form this visit would have opened on without the memory", () => {
    expect(fresh).toMatch(/forgetSetup\(\);/);
    expect(fresh).toMatch(/applySetup\(initialSetup\(arrivalRef\.current, null\)\);/);
    expect(fresh).toMatch(/setRecentPlaylists\(\[\]\);/);
    expect(fresh).toMatch(/setRecalled\(false\);/);
    // And the error with it, memo included, or the next Start on the same
    // link replays a refusal from before the form was cleared.
    expect(fresh).toMatch(/setFailure\(null\);/);
    expect(fresh).toMatch(/lastRejectedRef\.current = null;/);
  });

  it("is withheld while a room is open or a start is in flight, without moving the form", () => {
    // It can turn the buzzer off, and a room with phones in it is not
    // something a text link should be able to throw away.
    expect(body).toMatch(
      /\{recalled && \(\s*<RecallNote onStartFresh=\{startFresh\} locked=\{openedRoom !== null \|\| startBusy\} copy=\{copy\.recall\} \/>\s*\)\}/
    );
    // Hidden in place rather than unmounted: taking the line away would move
    // the Start button by its height at the moment it is pressed.
    const note = code(read(ASSIST));
    expect(note).toMatch(/disabled=\{locked\}/);
    expect(note).toMatch(/style=\{locked \? \{ visibility: "hidden" \} : undefined\}/);
  });

  it("leaves the game counter and the loop's attribution alone", () => {
    expect(fresh).not.toMatch(/bumpHostGameCount|rememberLoopRef|removeStored|guesssong_host_games|guesssong_loop_ref/);
    const memory = read("lib/setup-memory.ts");
    const forget = memory.slice(memory.indexOf("export function forgetSetup()"));
    expect(forget.match(/removeStored\(/g) ?? []).toHaveLength(2);
    expect(forget).toMatch(/removeStored\(SETUP_MEMORY_KEY\);/);
    expect(forget).toMatch(/removeStored\(RECENT_PLAYLISTS_KEY\);/);
  });
});

describe("the setup source follows the link into the field", () => {
  const body = code(read(HOME));

  it("is written by every path that writes the field", () => {
    // Three writers: the restore, a chip, and the keyboard. A fourth that set
    // the link and not its source would report the previous one's.
    const writers = positions(body, "setPlaylistUrl(");
    expect(writers).toHaveLength(3);
    for (const at of writers) {
      const next = body.slice(at, at + 160);
      expect(next, next).toMatch(/^setPlaylistUrl\([^)]*\)+;\s*setLinkSource\(/);
    }
    expect(body).toMatch(/setPlaylistUrl\(e\.target\.value\);\s*setLinkSource\("typed"\);/);
    // A chip's id is a playable ref — a playlist's bare id or `album:<id>` —
    // so the field takes whichever address it names (lib/playlist-ref.ts).
    expect(body).toMatch(/setPlaylistUrl\(playableUrlOf\(id\)\);\s*setLinkSource\(source\);/);
    expect(body).toMatch(/setPlaylistUrl\(form\.playlistUrl\);\s*setLinkSource\(form\.linkSource\);/);
  });

  it("names the chip it came from", () => {
    // One row under the field holds recents and, in the order style, the
    // order starter; the pick names its source by which list the chip was
    // in (lib/starter-playlists.ts, fieldChipRow). Under a refusal the
    // starters stand alone and say so.
    expect(body).toMatch(
      /pickPlaylist\(playlist\.id, fieldRow\.starterIds\.has\(playlist\.id\) \? "starter" : "recent"\)/
    );
    expect(body).toMatch(/onPick=\{\(playlist\) => pickPlaylist\(playlist\.id, "starter"\)\}/);
  });

  it("derives which starter list was played at the start, from the field, on a single-playlist start only", () => {
    // By any route — a recent chip or a restored link whose id is one of
    // ours — and never on a Mixed start, whose form can still hold one.
    // The daily start carries no starter key: the field did not hold its link.
    expect(body).toMatch(/const starter = mixed === undefined && !dailyGame \? starterKeyForId\(currentPlaylistId\) : null;/);
    expect(body).toMatch(/\.\.\.\(starter \? \{ starter \} : \{\}\),/);
    expect(body).toMatch(/\.\.\.\(starter \? \{ starter_key: starter \} : \{\}\),/);
    expect(body).not.toMatch(/starterKey\b.*useState|setStarterKey/);
  });

  it("is derived once, and reaches the start beacon, GA4 and the stored game", () => {
    // One rule, so the start and the end beacons cannot file one game under
    // two sources: the payload carries it to the game page's end and leave.
    expect(body).toMatch(/return mixed \? "mixed" : linkSource;/);
    // The daily start is `starter` — its list is ours — on the beacon and the payload alike.
    expect(body).toMatch(/const setupSource: SetupSource = dailyGame \? "starter" : setupSourceFor\(Boolean\(mixed\)\);/);
    expect(body.match(/setupSource: "starter",/g) ?? []).toHaveLength(1);
    expect(body.match(/setupSource: setupSourceFor\(true\),/g) ?? []).toHaveLength(2);
    expect(body.match(/setupSource: setupSourceFor\(false\),/g) ?? []).toHaveLength(1);
    expect(body).toMatch(/reportGameStart\(hostGameIndex, \{\s*mixed,\s*source: setupSource,\s*mode,/);
    expect(body).toMatch(/setup_source: setupSource,/);
    // The three callers still say only which mixed route it was — and,
    // since 1.21.0, which game: the mode the payload is stored with, passed
    // rather than read, so the beacon and the payload cannot disagree.
    expect(body).toMatch(/\.\.\.recordHostedStart\("room", gameMode\(Boolean\(room\)\),/);
    expect(body).toMatch(/\.\.\.recordHostedStart\("phone", gameMode\(Boolean\(room\)\),/);
    expect(body).toMatch(/\.\.\.recordHostedStart\(\s*undefined,\s*gameMode\(Boolean\(room\)\),/);
    expect(body).not.toMatch(/\.\.\.recordHostedStart\(\)/);
  });

  it("types the GA4 param as the same closed union, and the route hands the source on", () => {
    expect(code(read("lib/analytics.ts"))).toMatch(/setup_source\?: SetupSource;/);
    expect(code(read("app/api/pulse/route.ts"))).toMatch(
      /recordGameStart\(event\.hostGameIndex, \{\s*mixed: event\.mixed,\s*source: event\.source,\s*mode: event\.mode,/
    );
  });
});

describe("a refused link says what to do next", () => {
  const body = code(read(HOME));

  it("keeps the code beside the sentence, in state and in the memo", () => {
    expect(body).toMatch(/const \[failure, setFailure\] = useState<SetupFailure \| null>\(null\);/);
    expect(body).toMatch(/useRef<\{ key: string; failure: SetupFailure \} \| null>\(null\)/);
    expect(body).not.toMatch(/\bsetError\(/);
    expect(body).not.toMatch(/const \[error, setError\]/);
  });

  it("replays a remembered refusal whole, so the second press keeps the help", () => {
    expect(positions(body, "setFailure(rejected.failure);")).toHaveLength(2);
    expect(body).toMatch(
      /lastRejectedRef\.current = shouldRememberRejection\(e\)\s*\? \{ key: submissionKey, failure: failed \}\s*: null;/
    );
    expect(body).toMatch(
      /lastRejectedRef\.current = allFailuresFinal\s*\? \{ key: submissionKey, failure: failed \}\s*: null;/
    );
    // The key is still the exact string submitted, so editing the link asks again.
    expect(body).toMatch(/const submissionKey = ownSubmissionKey\(playlistUrl\);/);
  });

  it("renders the help inside the alert, under the sentence", () => {
    expect(body).toMatch(/const help = failure \? playlistHelp\(failure\.code, locale\) : null;/);
    expect(body).toMatch(
      /\{failure && \(\s*<div\s+role="alert"[\s\S]*?<p>\{failure\.message\}<\/p>\s*\{help && <PlaylistHelpLine help=\{help\} \/>\}\s*\{recheck && \([\s\S]*?<PrivateRecheck[\s\S]*?\/>\s*\)\}\s*<\/div>\s*\)\}/
    );
  });

  it("opens the guide in a new tab, because the form is state and Back would empty it", () => {
    const assist = code(read(ASSIST));
    const link = assist.match(/<a className="help-link"[^>]*>/)?.[0] ?? "";
    expect(link).toMatch(/href=\{help\.href\}/);
    expect(link).toMatch(/target="_blank"/);
    expect(link).toMatch(/rel="noopener"/);
    // And no link at all when there is nowhere to send them.
    expect(assist).toMatch(/\{help\.href && \(/);
  });
});

describe("the editorial warning", () => {
  const body = code(read(HOME));

  it("asks whether the id begins 37i9, not whether the text contains it", () => {
    expect(body).toMatch(/const isEditorial = isEditorialLink\(playlistUrl\);/);
    expect(body).not.toMatch(/includes\("37i9"\)/);
    expect(body).not.toContain("37i9");
  });

  it("no longer says these may work", () => {
    expect(body).not.toMatch(/may not work/);
    expect(body).toMatch(/\{isEditorial && <EditorialWarning warning=\{editorialWarning\(locale\)\} \/>\}/);
  });
});

describe("the chips", () => {
  const body = code(read(HOME));
  const assist = read(ASSIST);

  it("shows recent playlists under the field, in Single Playlist mode only", () => {
    const single = body.slice(
      body.indexOf('{setupMode === "single" && ('),
      body.indexOf('{setupMode === "mixed" && mixedSubMode === "phone" && (')
    );
    // One instance, fed by fieldChipRow: the recents, and in the order
    // style the order starter beside them (two instances were two rows).
    // In the page's language (lib/setup-copy.ts): the head by `kind`, the
    // caption only where the row has one, the starters' names and blurbs.
    expect(single).toMatch(/<PlaylistChips\s+label=\{copy\.chipRow\[fieldRow\.kind\]\}\s+caption=\{fieldRow\.caption === null \? undefined : themeRow \? copy\.themeCaption : copy\.starterCaption\(styleStarters\.length\)\}\s+playlists=\{fieldRow\.playlists\.map\(inPageLanguage\)\}/);
    expect(single.indexOf("<PlaylistChips")).toBeGreaterThan(single.indexOf('className={`url-input'));
    // Two calls, one row: a theme row (lib/starter-playlists.ts, themeRowFor)
    // goes through the same fieldChipRow, and without one the call is the
    // one the page always made.
    expect(body).toMatch(
      /const fieldRow = themeRow\s*\?\s*fieldChipRow\(recentPlaylists, themeRow, starterPlace, \{ themed: true \}\)\s*:\s*fieldChipRow\(recentPlaylists, styleStarters, starterPlace\);/
    );
    expect(positions(body, "fieldChipRow(")).toHaveLength(2);
  });

  it("lights the chip whose playlist is in the field", () => {
    expect(body).toMatch(/const currentPlaylistId = playableRefOf\(playlistUrl\);/);
    expect(body).toMatch(/currentId=\{currentPlaylistId\}/);
  });

  it("keeps them to one row, so five cost the Start button what one does", () => {
    // Wrapped, five playlist names are three rows on a 390px phone, and the
    // Start button goes below the fold for the host this was built for.
    const row = assist.match(/^\s*\.chip-row \{([^}]*)\}/m)?.[1] ?? "";
    expect(row).toMatch(/flex-wrap:\s*nowrap/);
    expect(row).toMatch(/overflow-x:\s*auto/);
    const chip = assist.match(/^\s*\.chip \{([^}]*)\}/m)?.[1] ?? "";
    expect(chip).toMatch(/flex:\s*0 0 auto/);
    expect(chip).toMatch(/max-width:\s*\d+px/);
    // The name is cut with an ellipsis rather than allowed to wrap the chip.
    expect(assist).toMatch(/\.chip-name,\s*\.chip-blurb \{[^}]*white-space:\s*nowrap[^}]*\}/);
  });

  it("puts the note above the card in the gap the header already leaves", () => {
    const note = assist.match(/^\s*\.recall-note \{([^}]*)\}/m)?.[1] ?? "";
    // Pulled up into the header's 32px margin: 12px of new height, not a row.
    expect(note).toMatch(/margin:\s*-20px 0 12px/);
    expect(body.indexOf("<RecallNote")).toBeLessThan(body.indexOf('className={`card '));
  });

  it("offers the starters in one of two places, and only through starterPlacement", () => {
    // Under the field through fieldChipRow (above); under a refusal alone.
    expect(body).toMatch(/\{starterPlace === "refusal" && starterChips\}/);
    expect(positions(body, "starterChips}")).toHaveLength(1);
    // This style's list only — the order game never offers the guess lists.
    expect(body).toMatch(/const styleStarters = startersFor\(playStyle\);/);
    expect(body).toMatch(/starters: styleStarters,\s*playStyle,/);
    expect(body).not.toMatch(/STARTER_PLAYLISTS/);
    expect(body).toMatch(/failureCode: failure\?\.code \?\? null,/);
    expect(body).toMatch(/recentCount: recentPlaylists\.length,/);
    // Under the box means after it.
    expect(body.indexOf('{starterPlace === "refusal"')).toBeGreaterThan(body.indexOf('role="alert"'));
  });

  it("renders nothing at all for an empty list", () => {
    expect(code(assist)).toMatch(/if \(playlists\.length === 0\) return null;/);
  });
});

describe("Single mode refuses two rows that would score as one", () => {
  it("checks the typed names for a duplicate before any request is sent", () => {
    const body = code(read(HOME));
    const start = body.indexOf("async function handleStart(");
    const check = body.indexOf('findDuplicateName(validPlayers)', start);
    const fetchAt = body.indexOf('fetch("/api/playlist"', start);
    expect(check).toBeGreaterThan(start);
    expect(check).toBeLessThan(fetchAt);
    expect(body.slice(check, fetchAt)).toContain('"players_duplicate_name"');
  });
});
