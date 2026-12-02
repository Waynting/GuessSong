import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  NAMED_LINK_CODES,
  SPOTIFY_OTHER_KINDS,
  SPOTIFY_SHORTLINK_HOSTS,
  UNPLAYABLE_KINDS,
  UNPLAYABLE_MATCHERS,
  albumUrlFromId,
  artistUrlFromId,
  checkPlaylistLink,
  classifySpotifyLink,
  isEditorialPlaylistId,
  isEditorialPlaylistLink,
  isNamedLinkKind,
  isSpotifyShortlinkHost,
  isSubmittablePlaylistLink,
  playableLinkFrom,
  playableUrl,
  playlistIdFromLink,
  playlistUrlFromId,
  unplayableKind,
  unplayableLinkCode,
  type UnplayableKind,
} from "@/lib/spotify-link";
import { isSpotifyEditorial, parsePlaylistUrl } from "@/lib/spotify";
import { parseSharedText } from "@/lib/share-target";
import { ERROR_MESSAGES, isAppErrorCode, isDeterministicPlaylistFailure } from "@/lib/error-messages";

const ID = "3cEYpjA9oz9GiPac4AsH4n"; // 22 base62 characters
const EDITORIAL = "37i9dQZF1DXcBWIGoYBM5M";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
/** Source with its comments removed, so a rule can be quoted in prose. */
const code = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("what the server has always loaded still loads", () => {
  // Every shape here reached the old unanchored regex and produced a game.
  // The classifier is stricter about hosts and ids, and none of that
  // strictness may cost a link that was working.
  const accepted: Array<[string, string]> = [
    ["the plain web link", `https://open.spotify.com/playlist/${ID}`],
    ["a ?si= share token", `https://open.spotify.com/playlist/${ID}?si=abc123def456`],
    ["any other query string", `https://open.spotify.com/playlist/${ID}?utm_source=copy&nd=1`],
    ["a fragment", `https://open.spotify.com/playlist/${ID}#top`],
    ["a trailing slash", `https://open.spotify.com/playlist/${ID}/`],
    ["a locale prefix", `https://open.spotify.com/intl-ja/playlist/${ID}`],
    ["a regional locale prefix", `https://open.spotify.com/intl-zh-tw/playlist/${ID}?si=x`],
    ["the pre-2018 user path", `https://open.spotify.com/user/spotify_taiwan/playlist/${ID}`],
    ["a user path with an encoded name", `https://open.spotify.com/user/j%C3%B8rgen.b/playlist/${ID}`],
    ["the embed player", `https://open.spotify.com/embed/playlist/${ID}`],
    ["the old web player's host", `https://play.spotify.com/user/someone/playlist/${ID}`],
    ["no scheme", `open.spotify.com/playlist/${ID}`],
    ["plain http", `http://open.spotify.com/playlist/${ID}`],
    ["a keyboard that capitalised it", `Https://Open.Spotify.com/playlist/${ID}`],
    ["the URI", `spotify:playlist:${ID}`],
    ["the pre-2018 URI", `spotify:user:someone:playlist:${ID}`],
    ["whitespace around it", `  \n https://open.spotify.com/playlist/${ID}?si=x \t`],
    ["a sentence around it", `來聽聽這個歌單！ https://open.spotify.com/playlist/${ID}?si=x 超讚`],
    ["a link wrapped by a redirector", `https://l.example.com/?u=https://open.spotify.com/playlist/${ID}&h=1`],
  ];

  for (const [name, pasted] of accepted) {
    it(`reads ${name}`, () => {
      expect(classifySpotifyLink(pasted)).toEqual({ kind: "playlist", id: ID });
      expect(isSubmittablePlaylistLink(pasted)).toBe(true);
    });
  }

  it("keeps the id's case, which is part of the id", () => {
    const mixed = "aBcDeFgHiJkLmNoPqRsTuV";
    expect(playlistIdFromLink(`HTTPS://OPEN.SPOTIFY.COM/playlist/${mixed}`)).toBe(mixed);
  });
});

describe("an id is 22 base62 characters, and not one more", () => {
  // A malformed id used to go upstream to be told it was nothing: one call
  // against a quota every visitor shares, answered with a 400 that is neither
  // cached nor deterministic, so each retry spent another.
  it("refuses an id that is too short", () => {
    expect(classifySpotifyLink("https://open.spotify.com/playlist/abc123")).toEqual({ kind: "unknown" });
    expect(classifySpotifyLink(`https://open.spotify.com/playlist/${ID.slice(0, 21)}`)).toEqual({
      kind: "unknown",
    });
  });

  it("refuses an id that runs on, rather than reading its first 22", () => {
    // The first 22 characters of a 23-character id are somebody else's
    // playlist, or nobody's. Loading them would be a wrong answer, not a lenient one.
    expect(classifySpotifyLink(`https://open.spotify.com/playlist/${ID}x`)).toEqual({ kind: "unknown" });
    expect(classifySpotifyLink(`spotify:playlist:${ID}0`)).toEqual({ kind: "unknown" });
  });

  it("refuses characters that are not base62", () => {
    expect(classifySpotifyLink("https://open.spotify.com/playlist/3cEYpjA9oz9GiPac4As-4n")).toEqual({
      kind: "unknown",
    });
  });

  it("refuses a bare id — nothing says it is a playlist's", () => {
    // Tracks, albums and artists are 22 base62 characters too.
    expect(classifySpotifyLink(ID)).toEqual({ kind: "unknown" });
  });
});

describe("the host is checked, because the path alone proves nothing", () => {
  it("refuses a playlist path on somebody else's site", () => {
    for (const pasted of [
      `https://example.com/playlist/${ID}`,
      `https://open.spotify.com.example.com/playlist/${ID}`,
      `https://notopen.spotify.com/playlist/${ID}`,
      `https://fake-open.spotify.com/playlist/${ID}`,
      `https://music.apple.com/playlist/${ID}`,
    ]) {
      expect(classifySpotifyLink(pasted), pasted).toEqual({ kind: "unknown" });
    }
  });

  it("refuses a short link on a host that only ends like Spotify's", () => {
    for (const pasted of [
      "https://notspotify.link/AbCdEfG",
      "https://spotify.link.example.com/AbCdEfG",
      "https://open.spotify.link/AbCdEfG",
      "https://spotify.links/AbCdEfG",
    ]) {
      expect(classifySpotifyLink(pasted), pasted).toEqual({ kind: "unknown" });
    }
  });
});

describe("short links", () => {
  it("recognises each of Spotify's short-link hosts", () => {
    expect(classifySpotifyLink("https://spotify.link/AbCdEfG")).toEqual({
      kind: "shortlink",
      url: "https://spotify.link/AbCdEfG",
    });
    expect(classifySpotifyLink("https://spotify.app.link/AbCdEfG")).toEqual({
      kind: "shortlink",
      url: "https://spotify.app.link/AbCdEfG",
    });
    for (const host of SPOTIFY_SHORTLINK_HOSTS) {
      expect(isSpotifyShortlinkHost(host)).toBe(true);
      expect(isSpotifyShortlinkHost(host.toUpperCase())).toBe(true);
    }
    expect(isSpotifyShortlinkHost("open.spotify.com")).toBe(false);
    expect(isSpotifyShortlinkHost("evil.spotify.link")).toBe(false);
  });

  it("rebuilds the address rather than passing the paste along", () => {
    // What lib/spotify-shortlink.ts requests is this string. Query, fragment,
    // credentials and anything after the slug never reach it; the host is
    // lower-cased and the slug keeps its case.
    expect(classifySpotifyLink("see HTTP://Spotify.Link/AbC-d_9?si=x#y ok")).toEqual({
      kind: "shortlink",
      url: "https://spotify.link/AbC-d_9",
    });
    expect(classifySpotifyLink("spotify.link/AbCdEfG/../../etc")).toEqual({
      kind: "shortlink",
      url: "https://spotify.link/AbCdEfG",
    });
  });

  it("is submittable, because the server follows it and the page cannot", () => {
    expect(isSubmittablePlaylistLink("https://spotify.link/AbCdEfG")).toBe(true);
    expect(checkPlaylistLink("https://spotify.link/AbCdEfG")).toEqual({
      submittable: true,
      problem: null,
      named: null,
    });
  });

  it("is never read as a playlist id without being followed", () => {
    expect(playlistIdFromLink("https://spotify.link/AbCdEfG")).toBeNull();
    expect(parsePlaylistUrl("https://spotify.link/AbCdEfG")).toBeNull();
  });
});

describe("an album link is playable", () => {
  // Albums were the third named refusal until 2026-10-25, when
  // `playlist_invalid:album` had read ~245 a week and they began to load.
  const albums = [
    `https://open.spotify.com/album/${ID}`,
    `https://open.spotify.com/intl-ja/album/${ID}?si=x`,
    `spotify:album:${ID}`,
  ];

  it("reads the id, like a playlist's, and lets every form send it", () => {
    for (const pasted of albums) {
      expect(classifySpotifyLink(pasted), pasted).toEqual({ kind: "album", id: ID });
      expect(isSubmittablePlaylistLink(pasted), pasted).toBe(true);
      expect(checkPlaylistLink(pasted), pasted).toEqual({
        submittable: true,
        problem: null,
        named: null,
      });
      expect(playableLinkFrom(pasted), pasted).toEqual({ kind: "album", id: ID });
      // Still not a playlist id: the editorial rule is a playlist rule.
      expect(playlistIdFromLink(pasted), pasted).toBeNull();
    }
  });

  it("writes one address per album, and reads it back", () => {
    expect(albumUrlFromId(ID)).toBe(`https://open.spotify.com/album/${ID}`);
    expect(playableUrl({ kind: "album", id: ID })).toBe(albumUrlFromId(ID));
    expect(playableUrl({ kind: "playlist", id: ID })).toBe(playlistUrlFromId(ID));
    expect(classifySpotifyLink(albumUrlFromId(ID))).toEqual({ kind: "album", id: ID });
  });

  it("holds an album to the same id rule as a playlist", () => {
    // `…/album/abc` is not an album link, it is a broken one.
    expect(classifySpotifyLink("https://open.spotify.com/album/abc")).toEqual({ kind: "unknown" });
    expect(classifySpotifyLink(`https://open.spotify.com/album/${ID}x`)).toEqual({ kind: "unknown" });
    expect(playableLinkFrom("https://open.spotify.com/album/abc")).toBeNull();
  });

  it("is no longer a wrong link anywhere", () => {
    expect(Object.keys(NAMED_LINK_CODES)).toEqual(["track"]);
    expect(isAppErrorCode("playlist_link_album")).toBe(false);
  });
});

describe("an artist link is playable", () => {
  // Artists were the second named refusal until 2026-11-10, when
  // `playlist_invalid:artist` had read ~33 a day and they began to load as
  // the artist's top ten in the host's market.
  const artists = [
    `https://open.spotify.com/artist/${ID}`,
    `https://open.spotify.com/intl-ja/artist/${ID}?si=x`,
    `spotify:artist:${ID}`,
  ];

  it("reads the id, like a playlist's, and lets every form send it", () => {
    for (const pasted of artists) {
      expect(classifySpotifyLink(pasted), pasted).toEqual({ kind: "artist", id: ID });
      expect(isSubmittablePlaylistLink(pasted), pasted).toBe(true);
      expect(checkPlaylistLink(pasted), pasted).toEqual({ submittable: true, problem: null, named: null });
      expect(playableLinkFrom(pasted), pasted).toEqual({ kind: "artist", id: ID });
      expect(playlistIdFromLink(pasted), pasted).toBeNull();
    }
  });

  it("writes one address per artist, reads it back, and holds it to the id rule", () => {
    expect(artistUrlFromId(ID)).toBe(`https://open.spotify.com/artist/${ID}`);
    expect(playableUrl({ kind: "artist", id: ID })).toBe(artistUrlFromId(ID));
    expect(classifySpotifyLink(artistUrlFromId(ID))).toEqual({ kind: "artist", id: ID });
    expect(classifySpotifyLink("https://open.spotify.com/artist/abc")).toEqual({ kind: "unknown" });
    expect(classifySpotifyLink(`https://open.spotify.com/artist/${ID}x`)).toEqual({ kind: "unknown" });
  });

  it("wins over a short link and a track beside it, and loses to a playlist or an album", () => {
    expect(classifySpotifyLink(`https://spotify.link/AbCdEfG https://open.spotify.com/artist/${ID}`)).toEqual({
      kind: "artist",
      id: ID,
    });
    expect(classifySpotifyLink(`https://open.spotify.com/track/${ID} https://open.spotify.com/artist/${ID}`)).toEqual({
      kind: "artist",
      id: ID,
    });
    expect(classifySpotifyLink(`https://open.spotify.com/artist/${ID} https://open.spotify.com/album/${ID}`)).toEqual({
      kind: "album",
      id: ID,
    });
  });

  it("is no longer a wrong link anywhere", () => {
    expect(isNamedLinkKind("artist" as never)).toBe(false);
    expect(Object.keys(NAMED_LINK_CODES)).toEqual(["track"]);
    expect(isAppErrorCode("playlist_link_artist")).toBe(false);
  });
});

describe("links to the wrong thing are named", () => {
  const named: Array<["track", string[]]> = [
    [
      "track",
      [
        `https://open.spotify.com/track/${ID}?si=y`,
        `https://open.spotify.com/intl-de/track/${ID}`,
        `spotify:track:${ID}`,
      ],
    ],
  ];

  for (const [kind, links] of named) {
    it(`calls a ${kind} link ${kind}`, () => {
      for (const pasted of links) {
        expect(classifySpotifyLink(pasted), pasted).toEqual({ kind });
        expect(isSubmittablePlaylistLink(pasted), pasted).toBe(false);
        expect(checkPlaylistLink(pasted), pasted).toEqual({
          submittable: false,
          problem: NAMED_LINK_CODES[kind],
          named: kind,
        });
      }
    });
  }

  it("maps every named kind to a code that exists, is final, and has both languages", () => {
    for (const named of Object.values(NAMED_LINK_CODES)) {
      expect(isAppErrorCode(named)).toBe(true);
      // The server throws these and the setup page remembers them; an album
      // does not become a playlist on the second press.
      expect(isDeterministicPlaylistFailure(named)).toBe(true);
      expect(ERROR_MESSAGES[named].en).not.toBe(ERROR_MESSAGES[named].zh);
    }
  });

  it("holds a named link to the same id rule as a playlist", () => {
    // `…/track/abc` is not a track link, it is a broken one.
    expect(classifySpotifyLink("https://open.spotify.com/track/abc")).toEqual({ kind: "unknown" });
  });
});

describe("the order, when a paste holds more than one link", () => {
  it("takes the playlist over everything beside it", () => {
    expect(
      classifySpotifyLink(
        `https://open.spotify.com/album/${ID} and https://open.spotify.com/track/${ID} from https://open.spotify.com/playlist/${EDITORIAL} via https://spotify.link/AbCdEfG`
      )
    ).toEqual({ kind: "playlist", id: EDITORIAL });
  });

  it("takes an album over a short link — it can be played without a request", () => {
    expect(
      classifySpotifyLink(`https://spotify.link/AbCdEfG https://open.spotify.com/album/${ID}`)
    ).toEqual({ kind: "album", id: ID });
  });

  it("takes a short link over a link that certainly cannot be played", () => {
    // The short link may be a playlist or an album. It has to be followed to find out.
    expect(
      classifySpotifyLink(`https://open.spotify.com/track/${ID} https://spotify.link/AbCdEfG`)
    ).toEqual({ kind: "shortlink", url: "https://spotify.link/AbCdEfG" });
  });
});

describe("everything else is unknown", () => {
  it("says so for text, blanks and things that are not strings", () => {
    for (const pasted of ["just some words", "", "   ", "https://", "open.spotify.com", "spotify:playlist:"]) {
      expect(classifySpotifyLink(pasted), JSON.stringify(pasted)).toEqual({ kind: "unknown" });
    }
    for (const value of [undefined, null, 42, {}, ["https://open.spotify.com/playlist/" + ID]]) {
      expect(classifySpotifyLink(value)).toEqual({ kind: "unknown" });
      expect(isSubmittablePlaylistLink(value)).toBe(false);
    }
  });

  it("says so for Spotify links that are none of the four", () => {
    for (const pasted of [
      `https://open.spotify.com/episode/${ID}`,
      `https://open.spotify.com/show/${ID}`,
      "https://open.spotify.com/user/someone",
      "https://open.spotify.com/",
      "https://www.spotify.com/download",
    ]) {
      expect(classifySpotifyLink(pasted), pasted).toEqual({ kind: "unknown" });
    }
  });

  it("stays linear on a paste built to be slow", () => {
    // The input is unauthenticated and reaches three routes. The cap and the
    // bounded quantifiers are what this measures; a generous ceiling, because
    // the failure it guards against is seconds, not milliseconds.
    const hostile = [
      "open.spotify.com/user/" + "a".repeat(200_000),
      "spotify:user:" + ":".repeat(200_000),
      "/".repeat(200_000) + `open.spotify.com/playlist/${ID}`,
      ("open.spotify.com/intl-" + "-".repeat(40)).repeat(5_000),
    ];
    for (const pasted of hostile) {
      const started = performance.now();
      classifySpotifyLink(pasted);
      expect(performance.now() - started).toBeLessThan(100);
    }
  });

  it("reads only the head of a very long paste", () => {
    // A link with its share text is a couple of hundred characters. One that
    // sits past the cap is not read, which is the cap doing its job.
    expect(classifySpotifyLink(" ".repeat(5_000) + `https://open.spotify.com/playlist/${ID}`)).toEqual({
      kind: "unknown",
    });
  });
});

describe("what a field says about its contents", () => {
  it("says nothing about a blank field — it is not a mistake yet", () => {
    for (const blank of ["", "   ", "\n\t"]) {
      expect(checkPlaylistLink(blank)).toEqual({ submittable: false, problem: null, named: null });
    }
  });

  it("never leaves a disabled button without its reason", () => {
    // The bug this replaced: a greyed-out button and no sentence. For any
    // non-blank value, either it can be sent or there is a code to render.
    for (const pasted of [
      "my party mix",
      "https://open.spotify.com/playlist/abc",
      `https://open.spotify.com/album/${ID}`,
      `https://open.spotify.com/episode/${ID}`,
      "https://example.com",
      `https://open.spotify.com/playlist/${ID}`,
      "https://spotify.link/AbCdEfG",
    ]) {
      const check = checkPlaylistLink(pasted);
      expect(check.submittable || check.problem !== null, pasted).toBe(true);
      expect(check.submittable && check.problem !== null, pasted).toBe(false);
      if (check.problem) expect(isAppErrorCode(check.problem)).toBe(true);
    }
    expect(checkPlaylistLink("my party mix").problem).toBe("invalid_playlist_url");
  });

  it("lets an editorial playlist through to the server, which refuses and counts it", () => {
    // Stopping it in the browser would make `playlist_refused:playlist_editorial`
    // fall for a reason that has nothing to do with what hosts are pasting.
    const pasted = `https://open.spotify.com/playlist/${EDITORIAL}`;
    expect(isSubmittablePlaylistLink(pasted)).toBe(true);
    expect(checkPlaylistLink(pasted).problem).toBeNull();
  });
});

describe("editorial playlists", () => {
  it("are the ids that begin 37i9", () => {
    expect(isEditorialPlaylistId(EDITORIAL)).toBe(true);
    expect(isEditorialPlaylistId(ID)).toBe(false);
  });

  it("are read off the id, not off the text", () => {
    expect(isEditorialPlaylistLink(`https://open.spotify.com/playlist/${EDITORIAL}?si=x`)).toBe(true);
    expect(isEditorialPlaylistLink(`spotify:playlist:${EDITORIAL}`)).toBe(true);
    // `includes("37i9")` — what the setup page ran — fires on all three of these.
    expect(isEditorialPlaylistLink(`https://open.spotify.com/playlist/${ID}?si=37i9abcdef`)).toBe(false);
    expect(isEditorialPlaylistLink("https://open.spotify.com/playlist/3cEYpjA937i9GiPac4AsH4")).toBe(false);
    expect(isEditorialPlaylistLink(`https://open.spotify.com/album/37i9dQZF1DXcBWIGoYBM5M`)).toBe(false);
    expect(isEditorialPlaylistLink("37i9")).toBe(false);
  });
});

describe("there is one reading, and everything else is a name for it", () => {
  const samples = [
    `https://open.spotify.com/playlist/${ID}?si=x`,
    `https://open.spotify.com/intl-ja/playlist/${ID}`,
    `https://open.spotify.com/user/u/playlist/${ID}`,
    `spotify:playlist:${ID}`,
    `https://open.spotify.com/album/${ID}`,
    "https://spotify.link/AbCdEfG",
    "https://open.spotify.com/playlist/short",
    `https://example.com/playlist/${ID}`,
    "just some words",
  ];

  it("has the server's parser agree with the classifier on every sample", () => {
    for (const pasted of samples) {
      const link = classifySpotifyLink(pasted);
      expect(parsePlaylistUrl(pasted), pasted).toBe(link.kind === "playlist" ? link.id : null);
    }
  });

  it("has the share target agree with the classifier on every sample", () => {
    for (const pasted of samples) {
      expect(parseSharedText(pasted), pasted).toEqual(classifySpotifyLink(pasted));
    }
  });

  it("has the server's editorial check agree with the classifier's", () => {
    for (const id of [EDITORIAL, ID, "", "37i9"]) {
      expect(isSpotifyEditorial(id)).toBe(isEditorialPlaylistId(id));
    }
  });

  it("round-trips an id through the address it writes", () => {
    expect(playlistUrlFromId(ID)).toBe(`https://open.spotify.com/playlist/${ID}`);
    expect(playlistIdFromLink(playlistUrlFromId(ID))).toBe(ID);
  });

  it("keeps the parsers out of the modules that used to have their own", () => {
    // A regex over "playlist" in either file is a second reading of what a
    // playlist link is, which is the bug this module replaced.
    for (const file of ["lib/spotify.ts", "lib/share-target.ts", "lib/playlist-cache.ts"]) {
      const source = code(read(file));
      expect(source, file).not.toMatch(/\/[^/\n]*playlist[^/\n]*\\\/[^/\n]*\//);
      expect(source, file).not.toMatch(/new RegExp\(/);
      expect(source, file).toMatch(/from "@\/lib\/spotify-link"/);
    }
  });
});

describe("what an unplayable paste was", () => {
  // One sample per bucket, and more where a spelling has tripped a matcher
  // before: the URI form, the `intl-` prefix, the old `/user/<name>/` path.
  const samples: Record<UnplayableKind, string[]> = {
    spotify_playlist_malformed: [
      "https://open.spotify.com/playlist/3cEYpjA9oz9GiPac4AsH4", // 21 characters: cut off in a chat
      `https://open.spotify.com/playlist/${ID}x`, // a character glued to the id
      `https://open.spotify.com/user/u/playlist/${ID}abc`,
      "spotify:playlist:",
    ],
    spotify_album_malformed: ["https://open.spotify.com/album/abc", "spotify:album:short"],
    spotify_collection: [
      "https://open.spotify.com/collection/tracks",
      "https://open.spotify.com/user/someone/collection",
      "https://open.spotify.com/intl-ja/collection/tracks",
      "spotify:user:someone:collection",
    ],
    spotify_user: [
      "https://open.spotify.com/user/someone",
      "https://open.spotify.com/user/someone?si=x",
      "spotify:user:someone",
    ],
    spotify_show: [
      `https://open.spotify.com/show/${ID}`,
      `https://open.spotify.com/episode/${ID}`,
      `spotify:show:${ID}`,
      `spotify:episode:${ID}`,
    ],
    spotify_other: [
      "https://open.spotify.com/",
      "https://open.spotify.com/search/hits",
      "https://www.spotify.com/download",
      "https://support.spotify.com/article",
      "open.spotify.com",
      "spotify:",
    ],
    youtube: [
      "https://www.youtube.com/playlist?list=PL123",
      "https://youtu.be/abc",
      "https://music.youtube.com/playlist?list=xyz",
    ],
    apple_music: ["https://music.apple.com/us/playlist/x/pl.u-123"],
    other_url: ["https://example.com", "http://tidal.com/playlist/abc", "https://"],
    other: ["just some words", "", "   ", "my party mix", "spotify.community"],
  };

  it("has a matcher for every kind but the last, in the table's order", () => {
    expect(UNPLAYABLE_MATCHERS.map(([kind]) => kind)).toEqual(UNPLAYABLE_KINDS.filter((k) => k !== "other"));
    expect(UNPLAYABLE_KINDS[UNPLAYABLE_KINDS.length - 1]).toBe("other");
    expect(new Set(UNPLAYABLE_KINDS).size).toBe(UNPLAYABLE_KINDS.length);
  });

  for (const kind of UNPLAYABLE_KINDS) {
    it(`files each ${kind} sample under ${kind}`, () => {
      for (const pasted of samples[kind]) {
        expect(unplayableKind(pasted), pasted).toBe(kind);
      }
    });
  }

  it("only ever sees what the classifier called unknown", () => {
    // The contract: a track, an artist page and a short link have their own
    // names and never reach this function. Every sample here is `unknown`.
    for (const kind of UNPLAYABLE_KINDS) {
      for (const pasted of samples[kind]) {
        expect(classifySpotifyLink(pasted), pasted).toEqual({ kind: "unknown" });
      }
    }
  });

  it("is exclusive: no sample matches a matcher earlier in the table than its own", () => {
    // The order is a decision — malformed before "another Spotify page",
    // `/collection/` before `/user/` — and a sample that also matched an
    // earlier row would be filed there silently.
    UNPLAYABLE_MATCHERS.forEach(([kind], index) => {
      for (const pasted of samples[kind]) {
        for (const [earlier, re] of UNPLAYABLE_MATCHERS.slice(0, index)) {
          expect(re.test(pasted), `${pasted} also matches ${earlier}`).toBe(false);
        }
      }
    });
    for (const pasted of samples.other) {
      for (const [kind, re] of UNPLAYABLE_MATCHERS) {
        expect(re.test(pasted), `${JSON.stringify(pasted)} matches ${kind}`).toBe(false);
      }
    }
  });

  it("calls anything that is not a string text", () => {
    for (const value of [undefined, null, 42, {}, ["https://open.spotify.com/collection/tracks"]]) {
      expect(unplayableKind(value)).toBe("other");
    }
  });

  it("stays linear on a paste built to be slow", () => {
    // The same cap and the same bounded quantifiers as the classifier; the
    // credit split in lib/preview-cache.ts has the same test for the same
    // reason. A generous ceiling: the failure this guards is seconds.
    const hostile = [
      " ".repeat(16_000) + "https://open.spotify.com/collection/tracks",
      "open.spotify.com/user/" + "a".repeat(200_000),
      "a".repeat(200_000) + ".spotify.com",
      ("x.".repeat(1_000) + "spotify.com ").repeat(50),
      "spotify:user:" + ":".repeat(200_000),
    ];
    for (const pasted of hostile) {
      const started = performance.now();
      unplayableKind(pasted);
      expect(performance.now() - started, pasted.slice(0, 40)).toBeLessThan(50);
    }
  });

  it("gives Liked Songs and a profile their own sentence, the other Spotify kinds the coarse one, and everything else today's", () => {
    const own: Partial<Record<(typeof UNPLAYABLE_KINDS)[number], string>> = {
      spotify_collection: "playlist_link_collection",
      spotify_user: "playlist_link_user",
    };
    for (const kind of UNPLAYABLE_KINDS) {
      const expected = SPOTIFY_OTHER_KINDS.includes(kind)
        ? (own[kind] ?? "playlist_link_spotify_other")
        : "invalid_playlist_url";
      expect(unplayableLinkCode(kind), kind).toBe(expected);
    }
    // `/collection/` wins over `/user/`, so a profile's Liked Songs path is
    // told about the login, not sent to a profile it is already on.
    expect(unplayableLinkCode(unplayableKind("https://open.spotify.com/user/someone/collection"))).toBe(
      "playlist_link_collection"
    );
    for (const code of ["playlist_link_collection", "playlist_link_user"] as const) {
      expect(isAppErrorCode(code)).toBe(true);
      expect(isDeterministicPlaylistFailure(code)).toBe(true);
    }
    // The malformed kinds are not Spotify-other: a cut-off link is told the
    // truth about itself, not sent for a different link.
    expect(SPOTIFY_OTHER_KINDS).toEqual(["spotify_collection", "spotify_user", "spotify_show", "spotify_other"]);
    expect(isAppErrorCode("playlist_link_spotify_other")).toBe(true);
    expect(isDeterministicPlaylistFailure("playlist_link_spotify_other")).toBe(true);
    expect(ERROR_MESSAGES.playlist_link_spotify_other.en).not.toBe(ERROR_MESSAGES.playlist_link_spotify_other.zh);
  });

  it("is what a form's field says, so a room form shows the server's sentence", () => {
    for (const kind of UNPLAYABLE_KINDS) {
      for (const pasted of samples[kind]) {
        if (pasted.trim() === "") continue; // blank is silent, see above
        expect(checkPlaylistLink(pasted), pasted).toEqual({
          submittable: false,
          problem: unplayableLinkCode(kind),
          named: null,
        });
      }
    }
  });
});

describe("the module can be loaded by a browser, including an old one", () => {
  const source = read("lib/spotify-link.ts");

  it("imports nothing that reaches KV or the network", () => {
    // It is pulled into the join pages' bundle. `types/preview.ts` exists for
    // the same reason: one import of lib/kv.ts brings the Upstash client along.
    const imports = [...source.matchAll(/^import\s+(type\s+)?[^;]*?from\s+"([^"]+)";/gm)];
    expect(imports.length).toBeGreaterThan(0);
    for (const [, typeOnly, from] of imports) {
      expect(typeOnly, `${from} must be a type-only import`).toBeTruthy();
      expect(from).not.toMatch(/kv|playlist-cache|preview-cache|loop-stats|spotify-shortlink|upstash/);
    }
    expect(code(source)).not.toMatch(/\bfetch\(/);
  });

  it("uses no lookbehind", () => {
    // Safari before 16.4 cannot parse one, and a regex it cannot parse is a
    // SyntaxError for the whole module: the join page would be the crash
    // screen on exactly the phones that scanned a QR to get there.
    expect(code(source)).not.toMatch(/\(\?<[=!]/);
    // Nor a named group, for iOS 11.
    expect(code(source)).not.toMatch(/\(\?<\w/);
  });
});
