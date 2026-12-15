import { describe, it, expect } from "vitest";
import {
  AppError,
  BUZZER_ERROR_CODES,
  ERROR_MESSAGES,
  apiError,
  describeError,
  detectErrorLocale,
  errorMessage,
  isAppErrorCode,
  isDeterministicPlaylistFailure,
  shouldRememberAllRejections,
  shouldRememberRejection,
  BUZZER_CLIENT_ERROR_CODES,
  BUZZER_HOST_ERROR_CODES,
  buzzerErrorCode,
  buzzerErrorMessage,
  type AppErrorCode,
  type ErrorLocale,
} from "@/lib/error-messages";
import { errorResponse } from "@/lib/api-error";

const CODES = Object.keys(ERROR_MESSAGES) as AppErrorCode[];
const LOCALES: ErrorLocale[] = ["en", "zh", "pt", "es"];

/** `{seconds}` etc., in the order they appear. */
function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

describe("the message table", () => {
  it("has every code in every language", () => {
    for (const code of CODES) {
      for (const locale of LOCALES) {
        const text = ERROR_MESSAGES[code][locale];
        expect(text, `${code}.${locale}`).toBeTypeOf("string");
        expect(text.trim(), `${code}.${locale} is empty`).not.toBe("");
      }
    }
  });

  it("never ships the English string as the Chinese one", () => {
    // The same defect tests/changelog.test.ts guards on /zh: a fallback that
    // silently reads as English is worse than a missing translation, because
    // nothing fails until a player sees it.
    for (const code of CODES) {
      expect(ERROR_MESSAGES[code].zh, `${code} is not translated`).not.toBe(
        ERROR_MESSAGES[code].en
      );
    }
  });

  it("never ships the English string as the Portuguese one", () => {
    // The same defect one language over: the pt setup page is the one a
    // Brazilian host lands on, and an English sentence in its red box is the
    // seam the translation was added to close.
    for (const code of CODES) {
      expect(ERROR_MESSAGES[code].pt, `${code} is not translated`).not.toBe(
        ERROR_MESSAGES[code].en
      );
    }
  });

  it("keeps the same placeholders in every language", () => {
    // A translation that drops `{seconds}` loses the only number in the
    // sentence; one that invents `{minutes}` renders the braces literally.
    for (const code of CODES) {
      for (const locale of ["zh", "pt"] as const) {
        expect(placeholders(ERROR_MESSAGES[code][locale]), `${code}.${locale}`).toEqual(
          placeholders(ERROR_MESSAGES[code].en)
        );
      }
    }
  });

  /**
   * Guards the other half of the placeholder contract: a code with a
   * placeholder is only correct if every caller passes params, and a caller
   * that forgets prints "{seconds}" at the player. Adding a placeholder to a
   * code outside this list should fail here and make you go find the callers.
   */
  it("has placeholders in exactly the codes whose callers pass params", () => {
    const withParams = CODES.filter((c) => placeholders(ERROR_MESSAGES[c].en).length > 0);
    expect(withParams.sort()).toEqual(
      ["mixed_min_contributors", "mixed_playlists_failed", "quiz_too_few_tracks", "spotify_cooldown"].sort()
    );
  });

  it("carries a server-filled placeholder across the wire so the phone can fill it again", () => {
    // `quiz_too_few_tracks` is filled on the server. Without `params` on the
    // body the client re-rendered the template from the code alone and the
    // host read the literal "{count}".
    const body = {
      error: "That playlist is too short for a quiz — it needs at least 5 different songs.",
      code: "quiz_too_few_tracks",
      params: { count: 5 },
    };
    for (const locale of ["en", "zh", "pt"] as const) {
      const text = describeError(apiError(body, "quiz_create_failed"), locale);
      expect(text).toContain("5");
      expect(text).not.toContain("{");
    }
    // `retryAfter` still wins for `{seconds}`, and junk in params is dropped.
    const throttled = apiError(
      { error: "x", code: "spotify_cooldown", retryAfter: 42.2, params: { seconds: 1, evil: { a: 1 } } },
      "playlist_load_failed"
    );
    expect(throttled.params).toEqual({ seconds: 43 });
  });

  it("never blames the host's playlist for the app's spent quota", () => {
    // lib/spotify.ts's hazard, enforced in both languages: telling a throttled
    // host to check their playlist is public sends them back to editing a URL
    // that was always fine, and to retrying into a quota that is already gone.
    for (const code of [
      "spotify_rate_limited",
      "spotify_cooldown",
      "spotify_quota_exhausted",
      "spotify_daily_budget_spent",
      "spotify_busy",
    ] as const) {
      expect(ERROR_MESSAGES[code].en).not.toMatch(/public/i);
      expect(ERROR_MESSAGES[code].zh).not.toMatch(/公開/);
      expect(ERROR_MESSAGES[code].en).toMatch(/your playlist URL is fine/i);
      expect(ERROR_MESSAGES[code].zh).toMatch(/沒有問題/);
      // Portuguese: no "pública"/"privada", and the same closing clearance.
      expect(ERROR_MESSAGES[code].pt).not.toMatch(/p[úu]blic|privad/i);
      expect(ERROR_MESSAGES[code].pt).toMatch(/o link da sua playlist está certo/i);
    }
  });

  /**
   * The two codes that mean "no new playlists today" have to answer the
   * question a host is actually left with, which is not "how long" — the wait
   * is hours — but "why, and can I do anything". Without the account, the
   * screen reads as neglect or as something money would fix, and neither is
   * true. Pinned in both languages because a translation is exactly where the
   * awkward half of a sentence gets dropped.
   */
  it("says the app is free, that the quota cannot be topped up, and where to go instead", () => {
    for (const code of ["spotify_quota_exhausted", "spotify_daily_budget_spent"] as const) {
      expect(ERROR_MESSAGES[code].en, `${code}.en does not apologise`).toMatch(/sorry/i);
      expect(ERROR_MESSAGES[code].zh, `${code}.zh does not apologise`).toMatch(/抱歉/);

      expect(ERROR_MESSAGES[code].en, `${code}.en does not say it is free`).toMatch(/free/i);
      expect(ERROR_MESSAGES[code].zh, `${code}.zh does not say it is free`).toMatch(/免費/);

      expect(ERROR_MESSAGES[code].en, `${code}.en offers no way out`).toMatch(/open source/i);
      expect(ERROR_MESSAGES[code].zh, `${code}.zh offers no way out`).toMatch(/開源/);

      // The language this was added for, after a Brazilian first-timer read
      // the quota notice as a limit on them personally.
      expect(ERROR_MESSAGES[code].pt, `${code}.pt does not apologise`).toMatch(/desculp/i);
      expect(ERROR_MESSAGES[code].pt, `${code}.pt does not say it is free`).toMatch(/gratuito|grátis/i);
      expect(ERROR_MESSAGES[code].pt, `${code}.pt offers no way out`).toMatch(/open source|código aberto/i);
      expect(ERROR_MESSAGES[code].pt, `${code}.pt does not say it is not the reader`).toMatch(/não é culpa sua/i);
    }
  });

  /**
   * The two codes that are about the *browser*, not the playlist and not the
   * quota. This is the reported bug, pinned: a host whose browser refuses to
   * store the game was shown `playlist_load_failed` — "Couldn't load that
   * playlist" — because the write sat inside the same try/catch as the fetch,
   * so they spent the evening swapping links that were never the problem and
   * reading a help page that could not help them. Same class of mistake as
   * telling a throttled host to check their URL was public, and a translation
   * is exactly where it comes back.
   */
  it("never sends a browser failure looking for a playlist problem", () => {
    for (const code of ["storage_blocked", "client_error"] as const) {
      expect(ERROR_MESSAGES[code].en, `${code}.en blames the playlist`).not.toMatch(
        /playlist (url|link)|public|spotify/i
      );
      expect(ERROR_MESSAGES[code].zh, `${code}.zh blames the playlist`).not.toMatch(
        /公開|連結/
      );
      expect(ERROR_MESSAGES[code].pt, `${code}.pt blames the playlist`).not.toMatch(
        /link|url|p[úu]blic|spotify/i
      );
    }
  });

  /**
   * The two links that are real Spotify links to the wrong thing. Each has
   * to say what the link is and what to paste instead — and the instead has
   * to be something the server will then accept. The share page's artist
   * copy used to say "like a This Is playlist you saved", which is one of
   * Spotify's own and is refused every time: a sentence that walks the
   * reader from one refusal into the next.
   */
  it("names a track link, and sends the reader to a playlist of their own", () => {
    // The artist sentence left on 2026-11-10: an artist page plays as the
    // artist's top ten, so there is nothing to name.
    const names = {
      playlist_link_track: { en: /song|track/i, zh: /歌/ },
    } as const;
    for (const code of Object.keys(names) as (keyof typeof names)[]) {
      const { en, zh } = ERROR_MESSAGES[code];
      expect(en, `${code}.en does not say what the link is`).toMatch(names[code].en);
      expect(zh, `${code}.zh does not say what the link is`).toMatch(names[code].zh);

      // What works: a playlist, the reader's own, pasted here.
      expect(en, `${code}.en offers nothing to paste`).toMatch(/playlist/i);
      expect(en, `${code}.en`).toMatch(/you made|your own/i);
      expect(zh, `${code}.zh offers nothing to paste`).toMatch(/歌單/);
      expect(zh, `${code}.zh`).toMatch(/自己/);

      // What does not: Spotify's own playlists, by any of their names.
      expect(en, `${code}.en sends the reader to an editorial playlist`).not.toMatch(
        /this is|artist's playlist|one of (the|their) playlists|radio|lives in/i
      );
      expect(zh, `${code}.zh sends the reader to an editorial playlist`).not.toMatch(
        /This Is|歌手的歌單|電台|官方/i
      );

      // A refusal that is final carries no placeholder and no wait.
      expect(placeholders(en)).toEqual([]);
      expect(en).not.toMatch(/try again|wait/i);
      expect(zh).not.toMatch(/再試|稍後/);

      // The same three rules in Portuguese.
      const pt = ERROR_MESSAGES[code].pt;
      expect(pt, `${code}.pt does not say what the link is`).toMatch(/música/i);
      expect(pt, `${code}.pt offers nothing to paste`).toMatch(/playlist/i);
      expect(pt, `${code}.pt`).toMatch(/você criou|sua/i);
      expect(pt, `${code}.pt sends the reader to an editorial playlist`).not.toMatch(
        /this is|playlist do artista|rádio|radio|editorial/i
      );
      expect(placeholders(pt)).toEqual([]);
      expect(pt).not.toMatch(/tente de novo|espere/i);
    }
  });

  it("no longer refuses an album, and tells an album Spotify has not got apart from a private playlist", () => {
    // `playlist_invalid:album` was read (~245 a week) and albums load since
    // 2026-10-25. What is left is the 404, and an album has no "make it
    // public", so that sentence must not send anyone to a setting.
    expect(isAppErrorCode("playlist_link_album")).toBe(false);
    const { en, zh } = ERROR_MESSAGES.album_not_found;
    expect(en).toMatch(/album/i);
    expect(zh).toMatch(/專輯/);
    expect(en).not.toMatch(/public|private/i);
    expect(zh).not.toMatch(/公開|私人/);
    // And what works: a playlist.
    expect(en).toMatch(/playlist/i);
    expect(zh).toMatch(/歌單/);
    const pt = ERROR_MESSAGES.album_not_found.pt;
    expect(pt).toMatch(/álbum/i);
    expect(pt).not.toMatch(/p[úu]blic|privad/i);
    expect(pt).toMatch(/playlist/i);
    expect(isDeterministicPlaylistFailure("album_not_found")).toBe(true);
    // The catch-all sentence names both kinds that work.
    expect(ERROR_MESSAGES.invalid_playlist_url.en).toMatch(/album/i);
    expect(ERROR_MESSAGES.invalid_playlist_url.zh).toMatch(/專輯/);
    expect(ERROR_MESSAGES.invalid_playlist_url.pt).toMatch(/álbum/i);
  });

  /**
   * The short link we could not follow is `unavailable`, not `absent` — a
   * fact about us and the moment. So the sentence must not say the link is
   * wrong (the host would go and find another, and theirs was fine), and it
   * has to hand over the one thing that works whether or not we get through
   * next time: the full link.
   */
  it("does not call a short link wrong because we failed to follow it", () => {
    const { en, zh } = ERROR_MESSAGES.playlist_shortlink_unavailable;
    expect(en).not.toMatch(/doesn't look like|not a (spotify )?playlist|invalid|wrong|public|private/i);
    expect(zh).not.toMatch(/不是|無效|錯誤|公開|私人/);
    expect(en).toMatch(/try again/i);
    expect(zh).toMatch(/再試一次/);
    expect(en).toMatch(/full link/i);
    expect(zh).toMatch(/完整連結/);
    expect(placeholders(en)).toEqual([]);
    const pt = ERROR_MESSAGES.playlist_shortlink_unavailable.pt;
    expect(pt).not.toMatch(/não parece|não é uma playlist|inválid|errad|p[úu]blic|privad/i);
    expect(pt).toMatch(/tente de novo/i);
    expect(pt).toMatch(/link completo/i);
  });

  /**
   * `spotify_budget_low` is the one entry here that is not a refusal: it fires
   * while the site still works, so a host can act while acting is still worth
   * something. If it reads like the refusal it predicts, it drives them away
   * from a site that would have worked for them — strictly worse than staying
   * quiet. Both languages have to say the site is still up.
   */
  it("makes the budget warning say nothing is broken yet", () => {
    expect(ERROR_MESSAGES.spotify_budget_low.en).toMatch(/still works/i);
    expect(ERROR_MESSAGES.spotify_budget_low.zh).toMatch(/都還正常/);
    expect(ERROR_MESSAGES.spotify_budget_low.pt).toMatch(/continua funcionando/i);
    // And, in the language of the reader who took the notice personally,
    // that it is the whole site's allowance and not theirs.
    expect(ERROR_MESSAGES.spotify_budget_low.pt).toMatch(/site inteiro/i);
    // A level, not a wait. See the {seconds} placeholder pin above.
    expect(placeholders(ERROR_MESSAGES.spotify_budget_low.en)).toEqual([]);
  });

  it("keeps the daily-quota refusal free of a countdown in every language", () => {
    // A wait measured in hours is a promise the app cannot keep (see the
    // entry's comment); a translation is as able to reintroduce it.
    for (const locale of LOCALES) {
      expect(ERROR_MESSAGES.spotify_quota_exhausted[locale], locale).not.toMatch(/\{seconds\}/);
    }
  });

  it("covers every code the buzzer Worker can send", () => {
    // The Worker ships its own copy of lib/buzzer-protocol.ts and cannot import
    // this table, so nothing but this test connects the two.
    for (const [wire, code] of Object.entries(BUZZER_ERROR_CODES)) {
      expect(isAppErrorCode(code), `${wire} maps to a code that doesn't exist`).toBe(true);
    }
  });

  it("covers the page's own buzzer failures and the host's readings of the Worker's", () => {
    for (const [client, code] of Object.entries(BUZZER_CLIENT_ERROR_CODES)) {
      expect(isAppErrorCode(code), `${client} maps to a code that doesn't exist`).toBe(true);
    }
    for (const [wire, code] of Object.entries(BUZZER_HOST_ERROR_CODES)) {
      expect(isAppErrorCode(code), `host ${wire} maps to a code that doesn't exist`).toBe(true);
      expect(
        wire in BUZZER_ERROR_CODES || wire in BUZZER_CLIENT_ERROR_CODES,
        `host reading of a code that doesn't exist: ${wire}`
      ).toBe(true);
    }
  });

  it("never tells the host to ask the host, in any language", () => {
    // The player's sentence for an ended room says "ask the host for a new
    // one"; on the host panel that used to be the sentence shown. Every code
    // the host's chair can render is checked, the pass-throughs included.
    const hostCodes = [
      ...(Object.keys(BUZZER_ERROR_CODES) as (keyof typeof BUZZER_ERROR_CODES)[]),
      ...(Object.keys(BUZZER_CLIENT_ERROR_CODES) as (keyof typeof BUZZER_CLIENT_ERROR_CODES)[]),
    ].map((code) => buzzerErrorCode(code, "host"));
    for (const code of hostCodes) {
      for (const locale of ["en", "zh", "pt"] as const) {
        const text = ERROR_MESSAGES[code][locale];
        expect(text, `${code}.${locale}`).not.toMatch(/ask the host|only the room's host/i);
        expect(text, `${code}.${locale}`).not.toMatch(/跟主持人|只有主持人/);
        expect(text, `${code}.${locale}`).not.toMatch(/ao anfitrião|só o anfitrião/i);
      }
    }
  });

  it("reads the same refusal differently from each chair where the chairs differ", () => {
    expect(buzzerErrorCode("room_expired", "player")).toBe("room_expired");
    expect(buzzerErrorCode("room_expired", "host")).toBe("buzzer_host_room_expired");
    expect(buzzerErrorCode("not_host", "host")).toBe("buzzer_host_rejected");
    expect(buzzerErrorCode("room_full", "host")).toBe(buzzerErrorCode("room_full", "player"));
    // The player is told to shout; the host is told what to fix.
    expect(buzzerErrorCode("unreachable", "player")).toBe("buzzer_unreachable");
    expect(buzzerErrorCode("unreachable", "host")).toBe("buzzer_host_unreachable");
    expect(buzzerErrorCode("not_configured", "host")).toBe("buzzer_not_configured");
    expect(buzzerErrorCode("no_answer", "player")).toBe("buzzer_no_answer");
    // The player is told to check the code; the host has no code to check.
    expect(buzzerErrorCode("no_answer", "host")).toBe("buzzer_host_no_answer");
    for (const locale of ["en", "zh", "pt"] as const) {
      expect(ERROR_MESSAGES.buzzer_host_no_answer[locale]).not.toMatch(/code|代碼|código/);
    }
  });

  it("addresses the player's sentences to the player, never to whoever runs the site", () => {
    for (const locale of ["en", "zh", "pt"] as const) {
      expect(ERROR_MESSAGES.buzzer_unreachable[locale]).not.toMatch(/address|位址|needs fixing|修正|endereço|corrigid/);
      expect(ERROR_MESSAGES.buzzer_host_rejected[locale]).not.toMatch(/token|憑證/);
    }
  });

  it("renders a known code from the table and keeps the Worker's English only for an unknown one", () => {
    const expired = { code: "room_expired" as const, message: "This room has expired" };
    expect(buzzerErrorMessage(expired, "en", "host")).toBe(ERROR_MESSAGES.buzzer_host_room_expired.en);
    expect(buzzerErrorMessage(expired, "zh", "player")).toBe(ERROR_MESSAGES.room_expired.zh);
    // The socket guard's message is operator-facing and must never reach the
    // screen while its code is one the table knows.
    const unreachable = { code: "unreachable" as const, message: "The buzzer room can't be opened from this page" };
    expect(buzzerErrorMessage(unreachable, "en", "player")).toBe(ERROR_MESSAGES.buzzer_unreachable.en);
    expect(buzzerErrorMessage(unreachable, "en", "player")).not.toBe(unreachable.message);
    // A Worker newer than this page: its own sentence is all there is, on
    // either chair, and an empty one falls to the generic message rather
    // than to a blank line. Pinned because the lookup falls through to
    // `undefined` and a "helpful" `?? "buzzer_bad_message"` would silently
    // replace the Worker's sentence with the wrong one.
    const future = { code: "code_from_the_future" as never, message: "Upstream said no" };
    expect(buzzerErrorMessage(future, "en", "host")).toBe("Upstream said no");
    expect(buzzerErrorMessage(future, "zh", "player")).toBe("Upstream said no");
    expect(buzzerErrorMessage({ ...future, message: "" }, "zh", "player")).toBe(ERROR_MESSAGES.unknown.zh);
  });

  it("renders every buzzer sentence, on either chair, in Portuguese from the same table", () => {
    // buzzerErrorMessage is the one render path for the phone and the host's
    // panel; a pt device must read the Portuguese line on both, never the
    // Worker's English.
    const codes = [
      ...(Object.keys(BUZZER_ERROR_CODES) as (keyof typeof BUZZER_ERROR_CODES)[]),
      ...(Object.keys(BUZZER_CLIENT_ERROR_CODES) as (keyof typeof BUZZER_CLIENT_ERROR_CODES)[]),
    ];
    for (const code of codes) {
      for (const audience of ["player", "host"] as const) {
        const rendered = buzzerErrorMessage({ code, message: "Worker English" }, "pt", audience);
        expect(rendered, `${code}/${audience}`).toBe(ERROR_MESSAGES[buzzerErrorCode(code, audience)].pt);
        expect(rendered, `${code}/${audience}`).not.toBe(ERROR_MESSAGES[buzzerErrorCode(code, audience)].en);
      }
    }
  });
});

describe("an artist link, since 2026-11-10", () => {
  it("has two refusals of its own, final, bilingual, naming no playlist Spotify refuses", () => {
    for (const code of ["artist_not_found", "artist_empty"] as const) {
      const { en, zh } = ERROR_MESSAGES[code];
      expect(en, code).toMatch(/artist/i);
      expect(zh, code).toMatch(/歌手/);
      expect(en, code).toMatch(/playlist/i);
      expect(zh, code).toMatch(/歌單/);
      expect(en, code).not.toMatch(/this is|artist's playlist|one of (the|their) playlists|radio|lives in/i);
      expect(zh, code).not.toMatch(/This Is|歌手的歌單|電台|官方/i);
      expect(placeholders(en), code).toEqual([]);
      expect(en, code).not.toMatch(/public|private|try again|wait/i);
      const pt = ERROR_MESSAGES[code].pt;
      expect(pt, code).toMatch(/artista/i);
      expect(pt, code).toMatch(/playlist/i);
      expect(pt, code).not.toMatch(/this is|playlist do artista|rádio|radio|editorial/i);
      expect(pt, code).not.toMatch(/p[úu]blic|privad|tente de novo|espere/i);
      expect(isDeterministicPlaylistFailure(code), code).toBe(true);
    }
    // The old refusal is gone: the code no longer exists.
    expect(isAppErrorCode("playlist_link_artist")).toBe(false);
    // And the generic sentence names all three playable kinds.
    expect(ERROR_MESSAGES.invalid_playlist_url.en).toMatch(/playlist, album or artist/);
    expect(ERROR_MESSAGES.invalid_playlist_url.zh).toMatch(/歌手/);
    expect(ERROR_MESSAGES.invalid_playlist_url.pt).toMatch(/playlist, álbum ou artista/);
  });
});

describe("playlist_link_spotify_other", () => {
  it("says it is a Spotify link, says what to paste instead, and names no playlist Spotify refuses", () => {
    // Raised for a podcast and any other Spotify page alike (a profile and
    // Liked Songs have their own since 2026-12-02), so it is
    // bucket-neutral: no "open the playlist itself", which has no referent
    // for Liked Songs or a podcast.
    const { en, zh } = ERROR_MESSAGES.playlist_link_spotify_other;
    expect(en).toMatch(/Spotify link/);
    expect(en).toMatch(/not a playlist, album or artist/i);
    expect(en).toMatch(/paste/i);
    expect(zh).toMatch(/Spotify/);
    expect(zh).toMatch(/歌單/);
    const pt = ERROR_MESSAGES.playlist_link_spotify_other.pt;
    expect(pt).toMatch(/link do Spotify/);
    expect(pt).toMatch(/não de uma playlist, álbum ou artista/i);
    expect(pt).toMatch(/cole/i);
    for (const text of [en, zh, pt]) {
      expect(text).not.toMatch(/This Is|artist's|one of the artist|歌手的歌單|the playlist itself|do artista|a própria playlist/i);
      expect(placeholders(text)).toEqual([]);
    }
    expect(isDeterministicPlaylistFailure("playlist_link_spotify_other")).toBe(true);
  });
});

describe("playlist_link_collection and playlist_link_user", () => {
  const FORBIDDEN = /This Is|artist's|one of the artist|歌手的歌單|the playlist itself|do artista|a própria playlist/i;

  it("tells a Liked Songs paste it is behind a login, and never that making it public helps", () => {
    const { en, zh, pt } = ERROR_MESSAGES.playlist_link_collection;
    expect(en).toMatch(/Liked Songs/);
    expect(en).toMatch(/login/i);
    expect(en).toMatch(/playlist of your own/i);
    expect(zh).toMatch(/已按讚的歌曲/);
    expect(zh).toMatch(/登入/);
    expect(zh).toMatch(/歌單/);
    expect(pt).toMatch(/Músicas Curtidas/);
    expect(pt).toMatch(/login/i);
    expect(pt).toMatch(/playlist sua/i);
    for (const text of [en, zh, pt]) {
      // Liked Songs have no public setting; the private help would name one.
      expect(text).not.toMatch(/public|公開|públic/i);
      expect(text).not.toMatch(FORBIDDEN);
      expect(placeholders(text)).toEqual([]);
    }
  });

  it("sends a profile paste to one of the host's own playlists, never to the ones on the profile", () => {
    const { en, zh, pt } = ERROR_MESSAGES.playlist_link_user;
    expect(en).toMatch(/profile/i);
    expect(en).toMatch(/one of your public playlists/i);
    expect(zh).toMatch(/個人檔案/);
    expect(zh).toMatch(/你的/);
    expect(pt).toMatch(/perfil/i);
    expect(pt).toMatch(/suas playlists/i);
    for (const text of [en, zh, pt]) {
      // `user/spotify` is a profile, and every playlist on it is refused.
      expect(text).not.toMatch(/on (that|the|this) profile|檔案上的|do perfil|nesse perfil/i);
      expect(text).not.toMatch(FORBIDDEN);
      expect(placeholders(text)).toEqual([]);
    }
  });

  it("are three different sentences from the coarse one, in every language", () => {
    for (const locale of ["en", "zh", "pt"] as const) {
      const said = new Set([
        ERROR_MESSAGES.playlist_link_collection[locale],
        ERROR_MESSAGES.playlist_link_user[locale],
        ERROR_MESSAGES.playlist_link_spotify_other[locale],
      ]);
      expect(said.size, locale).toBe(3);
    }
  });
});

describe("isDeterministicPlaylistFailure", () => {
  it("suppresses a retry only for failures the URL itself decides", () => {
    // The whole set, not a sample. A member dropped from it silently restores
    // the retry storm this exists to stop, and nothing else would catch that.
    for (const code of [
      "missing_playlist_url",
      "playlist_url_required",
      "invalid_playlist_url",
      "playlist_link_track",
      "playlist_link_collection",
      "playlist_link_user",
      "playlist_link_spotify_other",
      "playlist_not_found",
      "album_not_found",
      "artist_not_found",
      "artist_empty",
      "artist_name_not_found",
      "playlist_editorial",
      "playlist_empty",
    ] as const) {
      expect(isDeterministicPlaylistFailure(code), code).toBe(true);
    }
  });

  it("holds every other code retryable", () => {
    // The complement, derived rather than listed: a code added to the union
    // later defaults to retryable, and if someone makes it deterministic they
    // have to come here and say so deliberately.
    const deterministic = new Set([
      "missing_playlist_url",
      "playlist_url_required",
      "invalid_playlist_url",
      "playlist_link_track",
      "playlist_link_collection",
      "playlist_link_user",
      "playlist_link_spotify_other",
      "playlist_not_found",
      "album_not_found",
      "artist_not_found",
      "artist_empty",
      "artist_name_not_found",
      "playlist_editorial",
      "playlist_empty",
    ]);
    for (const code of CODES) {
      if (deterministic.has(code)) continue;
      expect(isDeterministicPlaylistFailure(code), code).toBe(false);
    }
  });

  it("never suppresses a retry after throttling", () => {
    // The counterpart of "never blames the host's playlist" above, and the same
    // hazard one step later: a spent quota clears by itself, so a host whose
    // link was always fine has to be able to press Start again and succeed.
    // Listing any of these as deterministic would strand them on a dead button.
    for (const code of [
      "spotify_rate_limited",
      "spotify_cooldown",
      "spotify_quota_exhausted",
      "spotify_daily_budget_spent",
      "spotify_busy",
      "rate_limited",
      "rate_limited_playlist",
    ] as const) {
      expect(isDeterministicPlaylistFailure(code), code).toBe(false);
    }
  });

  it("never suppresses a retry after a short link that could not be followed", () => {
    // The third way to strand a host. A short link is followed on the
    // server; when that times out nothing has been learned about the link,
    // and the next press may simply work. The two `playlist_link_*` codes
    // are the *other* outcome of the same request — followed, and it was a
    // track — which is why they are in the set and this is not.
    expect(isDeterministicPlaylistFailure("playlist_shortlink_unavailable")).toBe(false);
    expect(shouldRememberRejection(new AppError("playlist_shortlink_unavailable"))).toBe(false);
    // One contributor's short link timing out must not write off a whole mix.
    expect(
      shouldRememberAllRejections([
        new AppError("playlist_link_track"),
        new AppError("playlist_shortlink_unavailable"),
      ])
    ).toBe(false);
  });

  it("never suppresses a retry after a failure of unknown cause", () => {
    // "We don't know what happened" must not harden into "don't bother asking".
    for (const code of ["playlist_load_failed", "unknown", "server_error"] as const) {
      expect(isDeterministicPlaylistFailure(code), code).toBe(false);
    }
  });

  it("never suppresses a second 'Create quiz link' after a throttle or a transient failure", () => {
    // app/setup-page.tsx's handleCreateQuiz runs its refusal through the same
    // shouldRememberRejection memo as a game start. The quiz added its own
    // throttling code and four "we don't know" codes; listing any of them as
    // deterministic would strand a host whose playlist was always fine behind
    // a button that has quietly stopped asking — the exact hazard the two
    // tests above pin for the game.
    for (const code of [
      "rate_limited_quiz_create",
      "quiz_code_unavailable",
      "quiz_create_failed",
      "quiz_load_failed",
      "quiz_answer_failed",
      "quiz_board_failed",
    ] as const) {
      expect(isDeterministicPlaylistFailure(code), code).toBe(false);
    }
    // And the throttle itself must not read as a playlist problem, in any language.
    expect(ERROR_MESSAGES.rate_limited_quiz_create.en).not.toMatch(/playlist|public|url/i);
    expect(ERROR_MESSAGES.rate_limited_quiz_create.zh).not.toMatch(/歌單|公開|網址/);
    expect(ERROR_MESSAGES.rate_limited_quiz_create.pt).not.toMatch(/playlist|p[úu]blic|url|link/i);
  });

  it("says no to anything that isn't a code at all", () => {
    for (const value of [undefined, null, "", "not_a_code", 7]) {
      expect(isDeterministicPlaylistFailure(value)).toBe(false);
    }
  });
});

describe("shouldRememberRejection", () => {
  it("remembers a playlist that the link itself dooms", () => {
    expect(shouldRememberRejection(new AppError("playlist_not_found"))).toBe(true);
    expect(shouldRememberRejection(new AppError("playlist_editorial"))).toBe(true);
  });

  it("forgets a throttling refusal, so the host can try again", () => {
    expect(shouldRememberRejection(new AppError("spotify_rate_limited"))).toBe(false);
    expect(shouldRememberRejection(new AppError("spotify_cooldown"))).toBe(false);
    expect(shouldRememberRejection(new AppError("rate_limited_playlist"))).toBe(false);
  });

  it("forgets anything that isn't an AppError", () => {
    // The case with no symptom in development: a dropped connection throws a
    // TypeError with no `code`, and remembering it would leave the host tapping
    // a button that had quietly stopped sending anything.
    expect(shouldRememberRejection(new TypeError("Failed to fetch"))).toBe(false);
    expect(shouldRememberRejection(new Error("boom"))).toBe(false);
    expect(shouldRememberRejection(undefined)).toBe(false);
    expect(shouldRememberRejection({ code: "playlist_not_found" })).toBe(false);
  });
});

describe("shouldRememberAllRejections", () => {
  it("writes off a roster only when every contributor is finally doomed", () => {
    expect(
      shouldRememberAllRejections([
        new AppError("playlist_not_found"),
        new AppError("playlist_editorial"),
      ])
    ).toBe(true);
  });

  it("keeps the whole roster retryable if even one failure was transient", () => {
    // The reason the aggregate code cannot be trusted: four private links and
    // one dropped socket still reads as `mixed_playlists_failed`, and writing
    // that off would strand the party on the one contributor who was fine.
    expect(
      shouldRememberAllRejections([
        new AppError("playlist_not_found"),
        new TypeError("Failed to fetch"),
      ])
    ).toBe(false);
    expect(
      shouldRememberAllRejections([
        new AppError("playlist_not_found"),
        new AppError("spotify_rate_limited"),
      ])
    ).toBe(false);
  });

  it("treats no rejections as nothing to write off", () => {
    // `[].every()` is true, so without the length guard a clean run would
    // arm the memo and block the next start outright.
    expect(shouldRememberAllRejections([])).toBe(false);
  });
});


describe("detectErrorLocale", () => {
  it("reads Chinese from any of its tags", () => {
    for (const tag of ["zh", "zh-TW", "zh-Hant-TW", "zh-CN", "ZH-tw"]) {
      expect(detectErrorLocale(tag), tag).toBe("zh");
    }
  });

  it("reads Portuguese from any pt tag, Brazilian or not", () => {
    for (const tag of ["pt", "pt-BR", "pt-PT", "PT-br"]) {
      expect(detectErrorLocale(tag), tag).toBe("pt");
    }
  });

  it("reads Spanish from any es tag (2026-12-15)", () => {
    for (const tag of ["es", "es-MX", "es-419", "es-ES", "ES-ar"]) {
      expect(detectErrorLocale(tag), tag).toBe("es");
    }
  });

  it("falls back to English for everything else, including no tag at all", () => {
    // "ptx" and "pta" are not Portuguese; only `pt` and `pt-*` are.
    for (const tag of ["en", "en-US", "ja", "fr-FR", "esx", "ptx", "", "not-a-tag"]) {
      expect(detectErrorLocale(tag), tag).toBe("en");
    }
    // Server render: `navigator` is undefined and this must not throw.
    expect(detectErrorLocale()).toBe("en");
  });
});

describe("errorMessage", () => {
  it("fills placeholders", () => {
    expect(errorMessage("spotify_cooldown", "en", { params: { seconds: 45 } })).toContain("45");
    expect(errorMessage("spotify_cooldown", "zh", { params: { seconds: 45 } })).toContain("45");
    expect(errorMessage("spotify_cooldown", "pt", { params: { seconds: 45 } })).toContain("45");
  });

  it("leaves an unfilled placeholder visible rather than printing 'undefined'", () => {
    expect(errorMessage("spotify_cooldown", "en")).toContain("{seconds}");
  });

  it("prefers the server's English text over a generic message for a code it doesn't know", () => {
    // A server deployed ahead of the page: the sentence is at least accurate,
    // where "something went wrong" would throw away what the server knew.
    expect(errorMessage("code_from_the_future", "zh", { fallback: "Upstream said no" })).toBe(
      "Upstream said no"
    );
    expect(errorMessage("code_from_the_future", "zh")).toBe(ERROR_MESSAGES.unknown.zh);
    expect(errorMessage(undefined, "en")).toBe(ERROR_MESSAGES.unknown.en);
  });
});

describe("apiError", () => {
  it("reads the code the route sent", () => {
    const err = apiError({ error: "This room is full.", code: "room_full" }, "room_submit_failed");
    expect(err).toBeInstanceOf(AppError);
    expect(err.code).toBe("room_full");
    expect(describeError(err, "zh")).toBe(ERROR_MESSAGES.room_full.zh);
  });

  it("turns retryAfter into the {seconds} the message needs", () => {
    const err = apiError({ error: "…", code: "spotify_cooldown", retryAfter: 42.2 }, "unknown");
    expect(describeError(err, "zh")).toContain("43");
  });

  it("falls back to the caller's code for a body with none", () => {
    // An HTML error page from a proxy, or a route that predates codes. The
    // player still gets a sentence about what they were doing.
    expect(apiError(undefined, "room_submit_failed").code).toBe("room_submit_failed");
    expect(apiError("<html>502</html>", "room_open_failed").code).toBe("room_open_failed");
  });
});

describe("describeError", () => {
  it("never leaks a browser's English string into a Chinese UI", () => {
    // What a dropped connection throws. It has no code, so it must not be
    // shown verbatim the way an AppError's message can be.
    const rendered = describeError(new TypeError("Failed to fetch"), "zh", "playlist_load_failed");
    expect(rendered).toBe(ERROR_MESSAGES.playlist_load_failed.zh);
    expect(rendered).not.toContain("fetch");
  });

  it("defaults to the generic code when the caller names none", () => {
    expect(describeError({ not: "an error" }, "en")).toBe(ERROR_MESSAGES.unknown.en);
  });
});

describe("errorResponse", () => {
  it("sends the code, and English text for the logs", async () => {
    const res = errorResponse("room_full", 409);
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body).toEqual({ error: ERROR_MESSAGES.room_full.en, code: "room_full" });
  });

  it("keeps Retry-After and the sentence's {seconds} in agreement", async () => {
    const res = errorResponse("spotify_cooldown", 429, { retryAfter: 61.4 });
    const body = await res.json();

    expect(res.headers.get("Retry-After")).toBe("62");
    expect(body.retryAfter).toBe(62);
    expect(body.error).toContain("62");
  });

  it("localises nothing — the language is the reader's to choose", async () => {
    const body = await errorResponse("playlist_not_found", 404).json();
    expect(body.error).toBe(ERROR_MESSAGES.playlist_not_found.en);
    expect(body.error).not.toBe(ERROR_MESSAGES.playlist_not_found.zh);
  });
});
