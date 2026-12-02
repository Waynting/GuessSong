# TODOS

## Completed

### A second order-game starter list

**Completed:** unreleased (2026-12-02). "One anthem a year" (`classics`, playlist `0WPk61S8zY69vjFalobX6C`, the owner's), second in the order style so "Just me" still starts on `decades`. Read `host_setup_starter:classics`.

### Per-bucket refusal sentences for Liked Songs and profile links

**Completed:** unreleased (2026-12-02). `playlist_link_collection` and `playlist_link_user`, chosen by `unplayableLinkCode` in `lib/spotify-link.ts`. Trigger read on 2026-12-02: Liked Songs 67 and profile 31 of the 147 Spotify-other refusals in seven days — the largest and third of the four Spotify kinds, not of all refusals (`not a link` was 1,010). Read `refusal_recovery:*:wrong_link` against 62.8%.

### DESIGN.md for the site

**Completed:** unreleased (2026-12-02). `DESIGN.md` at the repo root, written from the tokens in use rather than proposed anew.

### One-tap "Just me" start from the decades list

**Completed:** 1.25.0 (2026-11-26). "Just me" with an empty field starts the order game on the decades starter (`soloDefaultStarter` in `lib/starter-playlists.ts`); the line under Start names the list. It is an ordinary starter start, so there is no counter of its own — read `host_setup_starter:decades` and the starter column's round-0 leaves.

### "Not sure? Reveal anyway" sub-line on the order game's first round

**Completed:** 1.25.0 (2026-11-26). `ORDER_COPY.*.prompt.unsure`, under Reveal on round one while nothing has moved. Trigger met: `order_bounce:*:untouched` was 86% of round-0 bounces two weeks after the first-screen cues. Read `order_bounce` against 32.7% of `order 1` starts.
