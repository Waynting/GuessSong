/**
 * Typing an artist's name where a link goes (2026-12-09).
 *
 * `playlist_invalid:other` — text with no link in it at all — was 1,141 of
 * the 3,644 refusals in the week to 2026-12-09, the largest single bucket,
 * while artist links had become the most-played lift (2,512 games that
 * week). Some of that text is an artist's name typed where the link goes.
 * `lib/playlist-cache.ts` asks Spotify's search for it and plays that
 * artist's top ten through the ordinary artist path.
 *
 * Three rules, all here because the suite reaches `lib/`:
 *
 * - **Only an exact name plays.** A search ranks by popularity, so "80s" or
 *   "Bohemian Rhapsody" come back as *some* artist, and a game of the wrong
 *   artist's songs is worse than a refusal that says what to do. A candidate
 *   is taken only when its name keys the same as what was typed
 *   (`artistNameKey`): case, width, spacing, punctuation, Latin accents, a leading
 *   "the" and Traditional/Simplified folded, nothing else — so "acdc" meets "AC/DC"
 *   and "beatles" meets "The Beatles", and a misspelling does not, on
 *   purpose.
 * - **Only Spotify's first answer, and only a known act.** An exact name is
 *   not enough: on 2026-12-09 "bohemian rhapsody" came back as Queen (86)
 *   first and an act literally called "Bohemian Rhapsody" (popularity 7)
 *   third; "despacito" and "80s" the same shape. A name typed on purpose is
 *   ranked first ("beyonce" → Beyoncé, 88); a song title's namesake never
 *   was. So the match must be the first result and at least
 *   `ARTIST_MIN_POPULARITY`, which also keeps "my band" (an act of that
 *   name, 15, 40 followers) from playing a stranger's songs.
 * - **Only what reads as a name is searched** (`looksLikeArtistName`): a
 *   letter in it, at most `ARTIST_NAME_MAX` characters and
 *   `ARTIST_NAME_MAX_WORDS` words, one line, and not a bare 22-character id. A pasted paragraph is not a name and
 *   must not spend a call against the shared quota.
 *
 * Import-light (the CJK fold table only); never in a page bundle.
 */
import { foldHan } from "@/lib/cjk-fold";

export const ARTIST_NAME_MAX = 60;
/** Spotify's 0–100 popularity below which a first-ranked exact name is still not played. */
export const ARTIST_MIN_POPULARITY = 20;
export const ARTIST_NAME_MAX_WORDS = 6;

/** Whether `text` (already known to hold no link) is worth one search. */
export function looksLikeArtistName(text: string): boolean {
  const trimmed = text.normalize("NFKC").trim();
  if (trimmed.length === 0 || [...trimmed].length > ARTIST_NAME_MAX) return false;
  if (!/\p{L}/u.test(trimmed)) return false;
  if (/[\r\n]/.test(trimmed)) return false;
  // A bare Spotify id with no address around it is a cut-off paste, not a name.
  if (/^[A-Za-z0-9]{22}$/.test(trimmed)) return false;
  return trimmed.split(/\s+/).length <= ARTIST_NAME_MAX_WORDS;
}

/**
 * The one place a typed name or a Spotify artist name becomes a comparison
 * key — the `fold()` / `titleKey` rule: two spellings of the fold would let
 * the search succeed under one and the cache key under the other.
 */
export function artistNameKey(text: string): string {
  // Latin accents only (U+0300–U+036F), recomposed after, so "beyonce"
  // meets "Beyoncé" without splitting a Japanese dakuten (U+3099).
  const unaccented = text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").normalize("NFKC");
  const folded = foldHan(unaccented.toLowerCase().trim()).replace(/\s+/g, " ");
  const bare = folded.replace(/^the\s+/, "");
  return bare.replace(/[\s\p{P}\p{S}]+/gu, "");
}

export interface ArtistCandidate {
  id: string;
  name: string;
  /** Spotify's 0–100; absent reads as 0. */
  popularity?: number;
}

/**
 * Spotify's first answer, when its name keys the same as `query` and it is at
 * least `ARTIST_MIN_POPULARITY`; else null. Never a later candidate.
 */
export function pickArtistByName(
  query: string,
  candidates: readonly ArtistCandidate[]
): { id: string; name: string } | null {
  const want = artistNameKey(query);
  const first = candidates[0];
  if (want === "" || !first) return null;
  if (artistNameKey(first.name) !== want) return null;
  if ((first.popularity ?? 0) < ARTIST_MIN_POPULARITY) return null;
  return { id: first.id, name: first.name };
}
