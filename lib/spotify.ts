import { Track } from "@/types";
import { shuffle } from "@/lib/shuffle";
import { errorMessage, type AppErrorCode } from "@/lib/error-messages";
import { isEditorialPlaylistId, playlistIdFromLink } from "@/lib/spotify-link";
import type { Market } from "@/lib/market";

const SPOTIFY_API_BASE = "https://api.spotify.com/v1";
const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";

export interface SpotifyApiErrorOptions {
  /**
   * Seconds from Spotify's Retry-After header on a 429. lib/playlist-cache.ts
   * turns this into a global cooldown, so it has to survive the throw rather
   * than being flattened into the message.
   */
  retryAfterSeconds?: number;
  /** Fills the message's placeholders — `{seconds}` on the cooldown codes. */
  params?: Record<string, string | number>;
  /**
   * Upstream detail worth having in the server log and nowhere else: Spotify's
   * own message, the status line. Appended to `message`, never sent to the
   * client, because the client renders `code` in its own language.
   */
  detail?: string;
}

/**
 * Carries the HTTP status and an app error code alongside the message, so
 * callers can react to 401 vs 404 and the client can render the failure in the
 * reader's language (see lib/error-messages.ts).
 *
 * `message` is derived from the code in English and exists for logs. Route
 * handlers must send `code`, not this string.
 */
export class SpotifyApiError extends Error {
  readonly retryAfterSeconds?: number;
  readonly params?: Record<string, string | number>;

  constructor(
    readonly code: AppErrorCode,
    readonly status: number,
    options: SpotifyApiErrorOptions = {}
  ) {
    const english = errorMessage(code, "en", { params: options.params });
    super(options.detail ? `${english} [${options.detail}]` : english);
    this.name = "SpotifyApiError";
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.params = options.params;
  }
}

/**
 * Spotify sends Retry-After (seconds) on a 429. Read defensively: it is absent
 * on every other status, and a malformed value must not turn a real rate-limit
 * error into a NaN cooldown that never expires.
 */
function parseRetryAfter(response: Response): number | undefined {
  const raw = response.headers?.get?.("retry-after");
  if (!raw) return undefined;
  const seconds = Number(raw);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

/**
 * A 429 here is `QUOTA_EXCEEDED` against the *app's* client id, not the
 * caller's IP — every user of the site shares one quota. The old message said
 * "Make sure the playlist is public", which is not just unhelpful but actively
 * harmful: it reads as "your URL is wrong", so the host edits it and submits
 * again, spending more of the quota that is already exhausted. Both
 * translations of this code are written to that constraint — see
 * lib/error-messages.ts.
 */
const RATE_LIMITED_CODE = "spotify_rate_limited" as const;

/**
 * Client-credentials tokens live for an hour, but every call used to mint a
 * fresh one — doubling upstream requests on the hottest path.
 *
 * Cached at module scope, which on Vercel means per lambda instance rather
 * than globally. A shared Upstash cache would cut token requests further but
 * was rejected deliberately: a token is the one thing with no fallback, so a
 * KV outage on this path would take down playlist loading entirely.
 * Warm-instance savings are worth more than the remainder.
 *
 * lib/playlist-cache.ts does put playlists in KV, which is not a reversal of
 * that call — every KV operation there is wrapped so a failure degrades to a
 * cache miss. This module stays a pure Spotify client with no KV import.
 */
let cachedToken: { value: string; expiresAt: number } | null = null;

/**
 * Shaved off the reported lifetime so a token that is seconds from expiring
 * is never handed to a caller that is about to make several paginated
 * requests with it.
 */
const TOKEN_EXPIRY_BUFFER_SECONDS = 60;

/**
 * Drop the cached token. MUST be called whenever Spotify rejects it (401):
 * without this, a single revoked or clock-skewed token keeps getting replayed
 * by this instance until it expires on its own — up to an hour of every
 * playlist request failing while other instances are fine.
 */
function invalidateClientAccessToken(): void {
  cachedToken = null;
}

/**
 * Get access token using Client Credentials Flow (for public playlists)
 * This doesn't require user authentication
 */
async function getClientAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new SpotifyApiError("spotify_not_configured", 500, {
      detail: "SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET are unset",
    });
  }

  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    console.error("Spotify token error:", response.status, errorText);
    // Leave the cache untouched on failure — an existing (possibly still
    // valid) entry is more useful than clearing it because a refresh blipped.
    throw new SpotifyApiError(
      response.status === 429 ? RATE_LIMITED_CODE : "spotify_auth_failed",
      response.status,
      {
        retryAfterSeconds: parseRetryAfter(response),
        detail: `token endpoint: ${response.status} ${errorText}`,
      }
    );
  }

  const data = await response.json();
  // Spotify reports expires_in in seconds; fall back to the documented 1h
  // default if it's ever missing so we never cache with a NaN expiry.
  const lifetimeSeconds =
    typeof data.expires_in === "number" ? data.expires_in : 3600;
  cachedToken = {
    value: data.access_token,
    expiresAt:
      Date.now() + Math.max(0, lifetimeSeconds - TOKEN_EXPIRY_BUFFER_SECONDS) * 1000,
  };
  return cachedToken.value;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  /** `id` is read off a top-tracks answer to name the artist without a second call. */
  artists: Array<{ name: string; id?: string }>;
  duration_ms: number;
  /** Asked for in TRACK_PAGE_FIELDS; the top-tracks endpoint sends it unasked. */
  explicit?: boolean;
  // No preview_url. Spotify deprecated it in Nov 2024 and it comes back null
  // for every track on Client Credentials — measured 0/20 across four markets.
  // Clips come from lib/preview-cache.ts (iTunes, then Deezer) instead.
  popularity?: number; // 0-100, used by the Mixed Playlist Mode taste card
  album: {
    name: string;
    images: Array<{ url: string }>;
    /**
     * The album's date, not the recording's. A compilation or a remaster
     * carries the reissue's date, which is wrong in exactly the direction a
     * put-them-in-order game notices; the order page shows the album name on
     * its reveal so the host can overrule it.
     */
    release_date?: string;
    release_date_precision?: SpotifyReleaseDatePrecision;
    /** `album`, `single` or `compilation`. A compilation's date is the compilation's. */
    album_type?: string;
  };
}

export type SpotifyReleaseDatePrecision = "year" | "month" | "day";

/**
 * A track as `GET /albums/{id}` lists it — Spotify's "simplified" track: no
 * `album` of its own (it is inside one) and no `popularity`. `id` is null for
 * a local file, which an album never has, but the shape allows it.
 */
export interface SpotifyAlbumTrack {
  id: string | null;
  name: string;
  artists: Array<{ name: string }>;
  duration_ms: number;
  explicit?: boolean;
}

/**
 * `GET /albums/{id}`. There is no `fields` projection on this endpoint, so
 * the whole object comes back; an album is small enough that this is fine.
 * The first page of tracks is embedded, like a playlist's, at Spotify's own
 * page size (`ALBUM_TRACKS_PAGE_LIMIT`).
 */
export interface SpotifyAlbum {
  id: string;
  name: string;
  images: Array<{ url: string }>;
  release_date?: string;
  release_date_precision?: SpotifyReleaseDatePrecision;
  /** `album`, `single` or `compilation`. */
  album_type?: string;
  tracks: {
    items: Array<SpotifyAlbumTrack | null>;
    total: number;
    next?: string | null;
  };
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  owner?: {
    id: string;
    display_name?: string;
  };
  tracks: {
    items: Array<{
      track: SpotifyTrack | null;
    }>;
    total: number;
    /**
     * Spotify returns the first page of tracks inside the playlist object, as
     * a full paging object. Declared here because fetchPlaylistHead reads it
     * instead of spending a second request re-fetching the same page.
     */
    next?: string | null;
  };
}

/**
 * Whether a playlist id is one of Spotify's own. The rule is
 * `isEditorialPlaylistId` in lib/spotify-link.ts; this is the name the server
 * has always called it by.
 */
export function isSpotifyEditorial(playlistId: string): boolean {
  return isEditorialPlaylistId(playlistId);
}

/**
 * The playlist id in a pasted link, or null.
 *
 * A name for `classifySpotifyLink`, not a parser of its own. This used to be
 * two unanchored regexes — `playlist/<anything>` — while the forms ran a second
 * rule and the share target a third, so a link could be valid on one side of
 * the wire and refused on the other. There is one reading now and it lives in
 * lib/spotify-link.ts; a regex added here is that bug coming back.
 *
 * Never follows a short link: this module stays a pure Spotify client, and
 * `loadPlaylist` has resolved one to an id before anything reaches here.
 */
export function parsePlaylistUrl(url: string): string | null {
  return playlistIdFromLink(url);
}

/**
 * Spotify allows up to 100 items per page here. This asked for 50, which meant
 * every playlist cost exactly twice the upstream requests it needed to — the
 * single cheapest thing to change when the app's shared quota is the bottleneck.
 */
const TRACKS_PAGE_LIMIT = 100;

/**
 * Hard stop on how deep we paginate. The loop used to follow Spotify's `next`
 * cursor with no bound at all, so one 4,000-track playlist was 40 upstream
 * requests — for a game that then shuffles and plays at most 50 of them
 * (SONG_COUNTS in app/setup-page.tsx), or samples 8 per player in Mixed mode.
 *
 * 500 covers "All" for any playlist a party would realistically use while
 * bounding the worst case at 5 upstream calls — the merged head is one of
 * them, so the whole read is 5, not 5 plus a metadata call. Beyond it we take
 * the first 500 and report `truncated`, rather than silently pretending we
 * read the whole thing.
 */
export const MAX_PLAYLIST_TRACKS = 500;

/** How many pages MAX_PLAYLIST_TRACKS works out to. */
const MAX_TRACK_PAGES = Math.ceil(MAX_PLAYLIST_TRACKS / TRACKS_PAGE_LIMIT);

/**
 * How many track pages are drawn from a playlist too big to read whole, on
 * top of the head. Two, so a sampled playlist is ~300 songs for 3 requests
 * rather than 500 for 5.
 *
 * It was `MAX_TRACK_PAGES - 1` — the full 500 — until 2026-11-12, when a
 * sample of the production cache put one loaded playlist in seven over 500
 * tracks, and the average cold load at 2.36 Spotify requests against the
 * ~1.2 the daily ceiling in lib/playlist-cache.ts had been reasoned from.
 * Those playlists were 14% of loads and about 30% of requests. A game plays
 * at most 50 songs, so 300 is six games' worth, and the draw rotates every
 * `SAMPLED_TTL_SECONDS` regardless. Exported for the test that pins the
 * request count; raise it only with the requests line in `npm run stats`
 * in hand.
 */
export const SAMPLED_TRACK_PAGES = 2;

/**
 * `GET /albums/{id}/tracks` allows at most 50 per page, and the page embedded
 * in the album object is 50 too. An ordinary album fits in that first page;
 * a box set spends one more request per fifty, up to `MAX_ALBUM_TRACK_PAGES`.
 */
const ALBUM_TRACKS_PAGE_LIMIT = 50;

/**
 * The album's own bound, in requests. Ten pages is a 500-track box set — the
 * same `MAX_PLAYLIST_TRACKS` ceiling as a playlist's, reached with smaller
 * pages. An album is never sampled: it is read in order, and anything past
 * the cap is reported as `truncated`, as a playlist's overflow is.
 */
const MAX_ALBUM_TRACK_PAGES = Math.ceil(MAX_PLAYLIST_TRACKS / ALBUM_TRACKS_PAGE_LIMIT);

/**
 * What we ask Spotify to serialise for one page of tracks.
 *
 * Everything listed is read by convertSpotifyTrack or by lib/playlist-cache.ts.
 * Anything not listed is bytes we parse and drop, and on a 500-track playlist
 * the default response is mostly fields nothing here has ever looked at.
 */
const TRACK_PAGE_FIELDS =
  "total,next,items(track(id,name,duration_ms,explicit,popularity,artists(name),album(name,images(url),release_date,release_date_precision,album_type)))";

/**
 * The same projection, reached through the playlist object.
 *
 * `GET /playlists/{id}` returns the first page of tracks embedded in its reply
 * whether we ask for it or not. The app used to fetch that, parse it, throw it
 * away, and then spend a second request on `/playlists/{id}/tracks?offset=0`
 * for the identical page. On the Spotify dashboard that duplicate was ~45% of
 * every request the site made: ~1.75k metadata calls against ~2.1k track
 * pages, i.e. about 1.2 pages per playlist, so for the great majority of
 * playlists the embedded page was the whole job and the second request bought
 * nothing. Naming `tracks` here is what lets fetchPlaylistTracks start at page
 * two, and it saves exactly one upstream call on every cold load.
 */
const PLAYLIST_FIELDS = `id,name,tracks(${TRACK_PAGE_FIELDS})`;

interface TrackPage {
  tracks: SpotifyTrack[];
  /** Length of the whole playlist, not of this page. */
  total: number;
  /**
   * Offset to read next, or null when this was the last page.
   *
   * This used to be Spotify's raw `next` URL, but the only question the caller
   * ever asked it was "is there another page" — it then derived the offset
   * itself from TRACKS_PAGE_LIMIT. That arithmetic is wrong the moment a page
   * comes back a different size than the constant says, which is exactly what
   * the embedded first page can do: it arrives with the playlist object and
   * there is no `limit` to send it. Derive the offset from the page we were
   * actually handed.
   */
  nextOffset: number | null;
  /**
   * Entries Spotify sent on this page, before nulls were filtered out of
   * `tracks`. Zero means the page itself was absent, which is a different
   * thing from a page whose every entry was a local file — and the only
   * signal that separates them.
   */
  rawCount: number;
}

/**
 * Reads Spotify's paging shape, which is identical on the playlist object and
 * on the tracks endpoint — so the merged first page and every page after it
 * are interpreted by the same code rather than by two rules that can drift.
 */
function readTrackPage(
  paging:
    | {
        items?: Array<{ track: SpotifyTrack | null }> | null;
        total?: number;
        next?: string | null;
      }
    | null
    | undefined,
  offset: number
): TrackPage {
  const rawItems = Array.isArray(paging?.items) ? paging.items : [];
  const tracks = rawItems
    .map((item) => item?.track)
    .filter((track): track is SpotifyTrack => track != null);
  const total =
    typeof paging?.total === "number" ? paging.total : offset + rawItems.length;
  const consumed = offset + rawItems.length;

  // `next` decides it whenever Spotify sends one. The arithmetic is a fallback
  // rather than the rule because `total` counts entries — local files and
  // unavailable tracks included — that get filtered out of `tracks` above, so
  // comparing it against what we kept would read pages that aren't there.
  // Against the *raw* page length it is exact, and erring towards one extra
  // request is the right way round: stopping early shortens someone's game and
  // says nothing about it.
  const hasMore =
    rawItems.length > 0 && (paging?.next != null || consumed < total);

  return {
    tracks,
    total,
    nextOffset: hasMore ? consumed : null,
    rawCount: rawItems.length,
  };
}

/** One page of playlist tracks. All the upstream error handling lives here. */
async function fetchTrackPage(
  playlistId: string,
  accessToken: string,
  offset: number
): Promise<TrackPage> {
  // Don't specify market when using user token - let Spotify use user's country
  const url = `${SPOTIFY_API_BASE}/playlists/${playlistId}/tracks?limit=${TRACKS_PAGE_LIMIT}&offset=${offset}&fields=${TRACK_PAGE_FIELDS}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: { message: response.statusText } }));
    console.error("Spotify tracks fetch error:", response.status, errorData, "URL:", url);

    if (response.status === 404) {
      throw new SpotifyApiError("playlist_not_found", 404);
    }

    if (response.status === 429) {
      throw new SpotifyApiError(RATE_LIMITED_CODE, 429, {
        retryAfterSeconds: parseRetryAfter(response),
      });
    }

    throw new SpotifyApiError("playlist_load_failed", response.status, {
      detail: `tracks: ${response.status} ${errorData.error?.message || response.statusText}`,
    });
  }

  return readTrackPage(await response.json(), offset);
}

/**
 * The playlist's name and its first page of tracks, in one request.
 *
 * This is the call that used to be two. See PLAYLIST_FIELDS for the measured
 * cost of the duplicate; the shape here is the fix. Errors are handled exactly
 * as fetchTrackPage handles them, because from a caller's point of view this
 * *is* the first track page — it just brings the playlist name with it.
 */
export async function fetchPlaylistHead(
  playlistId: string,
  accessToken: string
): Promise<{ playlist: SpotifyPlaylist; firstPage: TrackPage }> {
  const response = await fetch(
    `${SPOTIFY_API_BASE}/playlists/${playlistId}?fields=${PLAYLIST_FIELDS}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ error: { message: response.statusText } }));
    console.error("Spotify playlist fetch error:", response.status, errorData);

    if (response.status === 404) {
      throw new SpotifyApiError("playlist_not_found", 404);
    }

    if (response.status === 429) {
      throw new SpotifyApiError(RATE_LIMITED_CODE, 429, {
        retryAfterSeconds: parseRetryAfter(response),
      });
    }

    throw new SpotifyApiError("playlist_load_failed", response.status, {
      detail: `playlist: ${response.status} ${errorData.error?.message || response.statusText}`,
    });
  }

  const playlist = (await response.json()) as SpotifyPlaylist;
  return { playlist, firstPage: readTrackPage(playlist.tracks, 0) };
}

/** `count` distinct values drawn from [min, max] without replacement. */
function samplePageIndices(min: number, max: number, count: number): number[] {
  const available = [];
  for (let i = min; i <= max; i++) available.push(i);
  return shuffle(available).slice(0, count);
}

/**
 * Fetch tracks from a playlist, reading at most MAX_PLAYLIST_TRACKS of them.
 *
 * Playlists that fit are read in full, in order. Playlists that don't are
 * *sampled*: the first page tells us the real length, and the rest of the
 * budget goes on randomly chosen pages spread across the playlist rather than
 * on pages 2-5. Taking the first 500 of a 4,000-track playlist would mean the
 * same songs every single game, and whatever the owner happened to add first.
 *
 * The sample is by page, not by track — a page is what a request buys, so
 * sampling any finer would cost more requests, which is the one thing this
 * whole change exists to avoid. Page 0 arrives with the playlist object, so it
 * is always in hand, and keeping all of it made the first 100 tracks the
 * likeliest on the site: on a 4,000-track playlist each of them was in every
 * sample, against 4 in 39 for any other track — about 10× as likely to be
 * played, the "it always opens with the same songs" effect lib/shuffle.ts
 * was written to remove. So the head is thinned to the same odds every
 * sampled page has: each of its tracks is kept with probability
 * pages-sampled ÷ pages-to-choose-from. That costs no request (the page is
 * already here) and a sample of about 400 rather than 500, which is still
 * eight times the longest game.
 *
 * Takes the first page rather than fetching it: it arrives with the playlist
 * object (see PLAYLIST_FIELDS), so page zero costs nothing here. That also
 * deleted the AbortSignal this function used to thread through every page.
 * The signal existed because this ran concurrently with the metadata call
 * under a Promise.all, which rejects on the *first* failure while the losing
 * half keeps paginating against Spotify long after the HTTP response has gone
 * out. There is no second half to lose now — a failed head means pagination
 * never starts — so the failure mode is gone rather than managed.
 */
export async function fetchPlaylistTracks(
  playlistId: string,
  accessToken: string,
  firstPage: TrackPage
): Promise<{ tracks: SpotifyTrack[]; truncated: boolean; pages: number }> {
  // `pages` is every track-page request this function makes beyond the head
  // it was handed — what the caller adds to its own one to report what the
  // load cost Spotify.
  let pages = 0;
  // Insurance on the one thing this file cannot check for itself: that
  // PLAYLIST_FIELDS still names the embedded page the way Spotify expects. A
  // projection Spotify doesn't recognise doesn't error — it answers without
  // `items`, and every playlist on the site would quietly load as empty.
  //
  // `rawCount` rather than `tracks.length` is what makes this exact. A
  // hundred-track playlist of nothing but local files also yields zero
  // usable tracks, and testing for that would spend an extra request and log
  // a message pointing at the wrong thing — the kind of false lead this
  // file's comments exist to prevent. An absent page has no entries at all.
  let head = firstPage;
  if (head.rawCount === 0 && head.total > 0) {
    console.error(
      "[spotify] playlist object carried no embedded track page — check PLAYLIST_FIELDS"
    );
    head = await fetchTrackPage(playlistId, accessToken, 0);
    pages += 1;
  }

  if (head.total <= MAX_PLAYLIST_TRACKS) {
    const tracks = [...head.tracks];
    let offset = head.nextOffset;

    // Bounded by page count, not just by `tracks.length`. Filtered-out entries
    // (local files, unavailable tracks) never grow `tracks`, so on a playlist
    // made of them the only brake left is upstream telling the truth about
    // `next` — and MAX_TRACK_PAGES is a promise this module makes about the
    // quota, not a hope about Spotify. The head is page one, so the loop gets
    // the rest. A legitimate 500-track playlist needs exactly this many.
    let pagesLeft = MAX_TRACK_PAGES - 1;
    while (offset !== null && pagesLeft > 0 && tracks.length < MAX_PLAYLIST_TRACKS) {
      const page = await fetchTrackPage(playlistId, accessToken, offset);
      pages += 1;
      tracks.push(...page.tracks);
      offset = page.nextOffset;
      pagesLeft -= 1;
    }

    return {
      tracks: tracks.slice(0, MAX_PLAYLIST_TRACKS),
      truncated: tracks.length > MAX_PLAYLIST_TRACKS,
      pages,
    };
  }

  const lastPageIndex = Math.ceil(head.total / TRACKS_PAGE_LIMIT) - 1;
  const sampledPages = samplePageIndices(1, lastPageIndex, SAMPLED_TRACK_PAGES);

  // Each of pages 1..last is drawn with probability sampled ÷ lastPageIndex,
  // so each head track is kept with the same probability.
  const keep = Math.min(1, sampledPages.length / lastPageIndex);
  const tracks = head.tracks.filter(() => Math.random() < keep);
  for (const pageIndex of sampledPages) {
    const page = await fetchTrackPage(
      playlistId,
      accessToken,
      pageIndex * TRACKS_PAGE_LIMIT
    );
    pages += 1;
    tracks.push(...page.tracks);
  }

  // Shuffled before slicing so the cap doesn't systematically favour whichever
  // sampled page happened to be fetched first.
  return { tracks: shuffle(tracks).slice(0, MAX_PLAYLIST_TRACKS), truncated: true, pages };
}

/**
 * Convert Spotify track to our Track format
 */
export function convertSpotifyTrack(spotifyTrack: SpotifyTrack): Track {
  return {
    id: spotifyTrack.id,
    name: spotifyTrack.name,
    artists: spotifyTrack.artists.map((artist) => artist.name),
    durationMs: spotifyTrack.duration_ms,
    albumName: spotifyTrack.album.name,
    albumImageUrl: spotifyTrack.album.images[0]?.url,
    popularity: spotifyTrack.popularity,
    // Only when Spotify sent one. An `undefined` property survives the spread
    // in normalizeTrack but not JSON, so the stored and the wire shapes would
    // otherwise differ in whether the key exists; a consumer that asks
    // `"releaseDate" in track` must get one answer.
    ...(typeof spotifyTrack.album.release_date === "string"
      ? { releaseDate: spotifyTrack.album.release_date }
      : {}),
    ...(spotifyTrack.album.release_date_precision
      ? { releaseDatePrecision: spotifyTrack.album.release_date_precision }
      : {}),
    // Only the one value anything reads: a compilation's release date is the
    // compilation's, so the order game will not deal it.
    ...(spotifyTrack.album.album_type === "compilation" ? { albumCompilation: true } : {}),
    // Present only when true, for the same key-exists reason as above.
    ...(spotifyTrack.explicit === true ? { explicit: true } : {}),
    rawJson: spotifyTrack as unknown as Record<string, unknown>,
    createdAt: new Date().toISOString(),
  };
}

/**
 * An album's track, in our shape. Everything about the album — its name,
 * art, date and whether it is a compilation — comes from the album object,
 * because the simplified track carries none of it. No `popularity`: the
 * endpoint does not send one, and the Mixed taste card treats a track
 * without it as unranked.
 */
export function convertAlbumTrack(track: SpotifyAlbumTrack, album: SpotifyAlbum): Track {
  return {
    id: track.id as string,
    name: track.name,
    artists: track.artists.map((artist) => artist.name),
    durationMs: track.duration_ms,
    albumName: album.name,
    albumImageUrl: album.images[0]?.url,
    // The same absent-not-undefined rule as convertSpotifyTrack, for the same
    // reason: the stored and the wire shapes must agree on whether the key
    // exists.
    ...(typeof album.release_date === "string" ? { releaseDate: album.release_date } : {}),
    ...(album.release_date_precision
      ? { releaseDatePrecision: album.release_date_precision }
      : {}),
    ...(album.album_type === "compilation" ? { albumCompilation: true } : {}),
    ...(track.explicit === true ? { explicit: true } : {}),
    rawJson: track as unknown as Record<string, unknown>,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Run one upstream read with a client-credentials token, minting a fresh one
 * and trying once more if Spotify rejects it.
 *
 * Two attempts: a cached token can be rejected mid-flight (revoked, clock
 * skew, or expiring between the buffer check and Spotify's own clock). That
 * is transparently recoverable, so drop the bad entry and mint a fresh one
 * rather than surfacing an error the user can do nothing about. Only 401
 * retries — a 404 means the thing genuinely isn't reachable, and a 429 means
 * the quota is spent, where retrying is what caused the problem.
 */
async function withSpotifyToken<T>(read: (token: string) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const token = await getClientAccessToken();
    try {
      return await read(token);
    } catch (err) {
      const isAuthFailure = err instanceof SpotifyApiError && err.status === 401;
      if (!isAuthFailure) throw err;

      invalidateClientAccessToken();
      if (attempt > 0) throw err;
    }
  }
}

/**
 * Get full playlist info including tracks using Client Credentials (no user login required)
 */
export async function getPlaylistWithTracks(
  playlistUrl: string
): Promise<{ playlist: SpotifyPlaylist; tracks: Track[]; truncated: boolean; requests: number }> {
  const playlistId = parsePlaylistUrl(playlistUrl);
  if (!playlistId) {
    throw new SpotifyApiError("invalid_playlist_url", 400);
  }

  if (isSpotifyEditorial(playlistId)) {
    throw new SpotifyApiError("playlist_editorial", 404);
  }

  return withSpotifyToken(async (token) => {
    // Sequential, and that is the whole point. These two used to go out
    // together under a Promise.all with an AbortController threaded into
    // every page, because the metadata call and page zero were separate
    // requests for overlapping data. They are one request now, so the head
    // both costs less and gates the rest: nothing paginates until we know
    // the playlist is readable, and a failed head spends zero track pages.
    const { playlist, firstPage } = await fetchPlaylistHead(playlistId, token);
    const trackPage = await fetchPlaylistTracks(playlistId, token, firstPage);

    const tracks = trackPage.tracks.map(convertSpotifyTrack);

    // The head plus every page after it: what this load cost against the
    // quota Spotify meters, reported so lib/playlist-cache.ts can count it.
    return { playlist, tracks, truncated: trackPage.truncated, requests: 1 + trackPage.pages };
  });
}

/**
 * The album endpoints' errors, mapped the way the playlist ones are. A 404
 * is its own code: an album cannot be made private, so "check that it's
 * public" would send the host to a setting that does not exist.
 */
/**
 * The error for an album or an artist call: a 404 is the entity's own
 * not-found code (an album cannot be private, so it is a dead link; an
 * artist likewise), a 429 is the shared cooldown path, anything else is a
 * load failure with the detail for the log.
 */
function entityError(
  response: Response,
  errorData: { error?: { message?: string } },
  what: string,
  notFound: "album_not_found" | "artist_not_found"
) {
  if (response.status === 404) return new SpotifyApiError(notFound, 404);
  if (response.status === 429) {
    return new SpotifyApiError(RATE_LIMITED_CODE, 429, {
      retryAfterSeconds: parseRetryAfter(response),
    });
  }
  return new SpotifyApiError("playlist_load_failed", response.status, {
    detail: `${what}: ${response.status} ${errorData.error?.message || response.statusText}`,
  });
}

function albumError(response: Response, errorData: { error?: { message?: string } }, what: string) {
  return entityError(response, errorData, what, "album_not_found");
}

interface AlbumTrackPage {
  tracks: SpotifyAlbumTrack[];
  /** Offset to read next, or null when this was the last page. */
  nextOffset: number | null;
}

/**
 * Spotify's paging shape over simplified tracks: the items *are* the tracks,
 * where a playlist page wraps each in `{track}`. Same stopping rule as
 * readTrackPage — `next` when sent, the arithmetic over the raw page as the
 * fallback — so an album never silently ends at its first fifty.
 */
function readAlbumTrackPage(
  paging: SpotifyAlbum["tracks"] | null | undefined,
  offset: number
): AlbumTrackPage {
  const rawItems = Array.isArray(paging?.items) ? paging.items : [];
  const tracks = rawItems.filter(
    (track): track is SpotifyAlbumTrack => track != null && typeof track.id === "string" && track.id !== ""
  );
  const total = typeof paging?.total === "number" ? paging.total : offset + rawItems.length;
  const consumed = offset + rawItems.length;
  const hasMore = rawItems.length > 0 && (paging?.next != null || consumed < total);
  return { tracks, nextOffset: hasMore ? consumed : null };
}

async function fetchAlbum(albumId: string, accessToken: string): Promise<SpotifyAlbum> {
  const response = await fetch(`${SPOTIFY_API_BASE}/albums/${albumId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ error: { message: response.statusText } }));
    console.error("Spotify album fetch error:", response.status, errorData);
    throw albumError(response, errorData, "album");
  }
  return (await response.json()) as SpotifyAlbum;
}

async function fetchAlbumTrackPage(
  albumId: string,
  accessToken: string,
  offset: number
): Promise<AlbumTrackPage> {
  const url = `${SPOTIFY_API_BASE}/albums/${albumId}/tracks?limit=${ALBUM_TRACKS_PAGE_LIMIT}&offset=${offset}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ error: { message: response.statusText } }));
    console.error("Spotify album tracks fetch error:", response.status, errorData, "URL:", url);
    throw albumError(response, errorData, "album tracks");
  }
  return readAlbumTrackPage((await response.json()) as SpotifyAlbum["tracks"], offset);
}

/**
 * An album and its tracks, by id, using Client Credentials.
 *
 * One request for nearly every album: `GET /albums/{id}` carries the first
 * fifty tracks, and the tracks endpoint is asked only for what is left,
 * bounded like a playlist's pagination. The id is checked by the classifier
 * before anything reaches here (`lib/playlist-cache.ts`), so there is no
 * `invalid_playlist_url` branch to spend a call on.
 */
export async function getAlbumWithTracks(
  albumId: string
): Promise<{ album: SpotifyAlbum; tracks: Track[]; truncated: boolean; requests: number }> {
  return withSpotifyToken(async (token) => {
    const album = await fetchAlbum(albumId, token);
    let requests = 1;
    let page = readAlbumTrackPage(album.tracks, 0);
    const raw = [...page.tracks];
    let pagesLeft = MAX_ALBUM_TRACK_PAGES - 1;
    while (page.nextOffset !== null && pagesLeft > 0 && raw.length < MAX_PLAYLIST_TRACKS) {
      page = await fetchAlbumTrackPage(albumId, token, page.nextOffset);
      requests += 1;
      raw.push(...page.tracks);
      pagesLeft -= 1;
    }
    const tracks = raw.slice(0, MAX_PLAYLIST_TRACKS).map((track) => convertAlbumTrack(track, album));
    return {
      album,
      tracks,
      truncated: raw.length > MAX_PLAYLIST_TRACKS || page.nextOffset !== null,
      requests,
    };
  });
}

/** What `getArtistTopTracks` hands back: the credited name, the ten, and the market they were read in. */
export interface ArtistTopTracks {
  /** The artist's name as credited on the first track that names the id, or null for an empty answer. */
  name: string | null;
  tracks: Track[];
  /** Requests spent: one, or two when the market was refused and retried. */
  requests: number;
  /** The market the answer came from — the requested one, or the fallback after a 400. */
  market: Market;
}

/**
 * One call to `GET /artists/{id}/top-tracks?market=XX`. A 400 is Spotify
 * rejecting the market — Vercel's country header can carry codes such as
 * `XK` or `T1` that pass a two-letter check — and is handed back as a value,
 * so the caller can ask once more with the fallback; every other failure is
 * the entity error path.
 */
async function fetchArtistTopTracks(
  artistId: string,
  market: Market,
  accessToken: string
): Promise<{ tracks: SpotifyTrack[] } | "bad_market"> {
  const url = `${SPOTIFY_API_BASE}/artists/${artistId}/top-tracks?market=${encodeURIComponent(market)}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 400) return "bad_market";
  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ error: { message: response.statusText } }));
    console.error("Spotify artist top-tracks fetch error:", response.status, errorData, "URL:", url);
    throw entityError(response, errorData, "artist top-tracks", "artist_not_found");
  }
  const body = (await response.json()) as { tracks?: unknown };
  return { tracks: Array.isArray(body.tracks) ? (body.tracks as SpotifyTrack[]) : [] };
}

/**
 * An artist's ten most popular songs in `market`, using Client Credentials.
 *
 * One call for the ordinary artist. The endpoint requires a market on
 * Client Credentials and answers differently by it, which is why the market
 * is part of the cache key in lib/playlist-cache.ts. A 400 — Spotify
 * rejecting the market — is retried once with `fallback` and logged, so no
 * country is pinned to a generic error that spends quota on every retry; a
 * second 400 is `playlist_load_failed`, not cached. The artist's name is read
 * off the credits of the first track that names the id, so there is no
 * second call to `/artists/{id}`; an empty answer has no name and no
 * tracks, and the callers raise `artist_empty` for it.
 */
export async function getArtistTopTracks(
  artistId: string,
  market: Market,
  fallback: Market
): Promise<ArtistTopTracks> {
  return withSpotifyToken(async (token) => {
    let used = market;
    let requests = 1;
    let page = await fetchArtistTopTracks(artistId, used, token);
    if (page === "bad_market" && used !== fallback) {
      console.warn(`[spotify] artist top-tracks market=${used} fallback=${fallback}`);
      used = fallback;
      page = await fetchArtistTopTracks(artistId, used, token);
      requests += 1;
    }
    if (page === "bad_market") {
      throw new SpotifyApiError("playlist_load_failed", 400, {
        detail: `artist top-tracks: 400 market=${used}`,
      });
    }
    const raw = page.tracks.filter(
      (track) => track != null && typeof track.id === "string" && track.id !== "" && Array.isArray(track.artists)
    );
    const tracks = raw.map(convertSpotifyTrack);
    const credited =
      raw.flatMap((track) => track.artists).find((artist) => artist.id === artistId)?.name ??
      raw[0]?.artists[0]?.name ??
      null;
    return { name: credited, tracks, market: used, requests };
  });
}

/** How many artists a name search reads: enough for an exact name ranked under a more popular near-miss. */
export const ARTIST_SEARCH_LIMIT = 5;

/**
 * One call to `GET /search?type=artist`: the artists Spotify ranks for
 * `query`, in its order, as `{id, name, popularity}`. Matching the name is the caller's
 * (`pickArtistByName` in lib/artist-name.ts), and so is every budget and
 * cache — this is only ever reached through `lib/playlist-cache.ts`. A 429
 * is the shared cooldown's code, as on every other read; anything else is
 * `playlist_load_failed` with the detail for the log.
 */
export async function searchArtists(
  query: string
): Promise<Array<{ id: string; name: string; popularity: number }>> {
  return withSpotifyToken(async (token) => {
    const url =
      `${SPOTIFY_API_BASE}/search?type=artist&limit=${ARTIST_SEARCH_LIMIT}` + `&q=${encodeURIComponent(query)}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (response.status === 401) throw new SpotifyApiError("playlist_load_failed", 401);
    if (response.status === 429) {
      throw new SpotifyApiError(RATE_LIMITED_CODE, 429, { retryAfterSeconds: parseRetryAfter(response) });
    }
    if (!response.ok) {
      throw new SpotifyApiError("playlist_load_failed", response.status, {
        detail: `artist search: ${response.status} ${response.statusText}`,
      });
    }
    const body = (await response.json().catch(() => null)) as { artists?: { items?: unknown } } | null;
    const items = Array.isArray(body?.artists?.items) ? (body.artists.items as unknown[]) : [];
    return items.flatMap((item) => {
      const a = item as { id?: unknown; name?: unknown; popularity?: unknown } | null;
      return a && typeof a.id === "string" && /^[A-Za-z0-9]{22}$/.test(a.id) && typeof a.name === "string"
        ? [{ id: a.id, name: a.name, popularity: typeof a.popularity === "number" ? a.popularity : 0 }]
        : [];
    });
  });
}
