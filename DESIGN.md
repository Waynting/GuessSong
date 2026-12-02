---
# gstack: design-md-format=spec
name: GuessSong
description: A dark room with one green light. A party remote control held in one hand, read from across a sofa.
colors:
  background: "#111111"
  surface: "#1a1a1a"
  surface-raised: "#222222"
  border: "#2a2a2a"
  border-hover: "#444444"
  text: "#f0f0f0"
  text-secondary: "#888888"
  text-muted: "#777777"
  text-faint: "#555555"
  primary: "#1DB954"
  primary-hover: "#1ed760"
  primary-dim: "#169c44"
  on-primary: "#000000"
  primary-tint: "rgba(29,185,84,0.08)"
  primary-ring: "rgba(29,185,84,0.12)"
  error: "#ef4444"
  error-text: "#fca5a5"
  error-surface: "#3a1a1a"
  bronze: "#cd7f32"
typography:
  display:
    fontFamily: Bebas Neue
    fontWeight: 400
    fontSize: clamp(36px, 6vw, 72px)
    letterSpacing: 0.04em
  heading:
    fontFamily: Bebas Neue
    fontWeight: 400
    fontSize: clamp(22px, 4vw, 32px)
    letterSpacing: 0.04em
  body:
    fontFamily: Outfit
    fontWeight: 400
    fontSize: 14px
    lineHeight: 1.5
  control:
    fontFamily: Outfit
    fontWeight: 600
    fontSize: 14px
  field:
    fontFamily: Outfit
    fontWeight: 400
    fontSize: 16px
  label:
    fontFamily: Outfit
    fontWeight: 600
    fontSize: 12px
    letterSpacing: 0.1em
  caption:
    fontFamily: Outfit
    fontWeight: 400
    fontSize: 13px
  mono:
    fontFamily: ui-monospace, SFMono-Regular, Menlo, monospace
rounded:
  xs: 2px
  sm: 8px
  md: 10px
  lg: 12px
  xl: 16px
  full: 999px
spacing:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 14px
  2xl: 16px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  pill:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.full}"
  pill-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
---

# GuessSong

This file records the design system the site already ships. It was written on
2026-12-02 by reading the CSS in `components/setup-chrome.tsx`,
`app/setup-page.tsx`, `app/game/page.tsx`, `app/order/page.tsx` and
`app/globals.css`, not by proposing a new direction. Where the code disagrees
with itself, the "Known drift" list at the end says so.

## Overview

**Creative North Star:** A dark room with one green light. The screen is a
remote control for a party, so nothing competes with the one thing to press.
**Product context:** A music guessing party game on the web. No login. Most
games are hosted from a phone, held in one hand, often with the room watching.
**Mode per surface:** `/` setup: Operate. `/game` and `/order`: Operate, at
arm's length. `/quiz`, `/q/*`, `/j/*`, `/buzz/*`: Operate, on a guest's phone.
`/guides`, `/about`, `/privacy`, `/terms`: Read.
**Key characteristics:**
- Near-black everywhere, one saturated green, no second accent.
- Tall condensed capitals (Bebas Neue) for names and numbers, a soft geometric
  sans (Outfit) for everything a person reads or taps.
- One column, 480px wide, centred. The phone layout is the design; desktop is
  the same column with air around it.
- Pressed states are instant. Hover is a desktop extra.

## Colors

**Strategy:** Restrained. Greys carry the hierarchy and green means exactly
one thing: this is the action, or this is selected.
**Light or dark:** Dark only. The use scene is a living room at night with a
phone at full brightness; there is no light theme and `themeColor` in
`app/layout.tsx` matches `public/manifest.json`.

Surfaces step up in lightness, never in hue: `background` for the page,
`surface` for a card, `surface-raised` for a field or pill inside a card,
`border` for the 1px to 1.5px line around all three. Text steps down the same
way: `text` for content, `text-secondary` for supporting lines, `text-muted`
for placeholders and unselected pills, `text-faint` for fine print.

Green is used at full strength as a fill only on the Start button, the active
pill and an award. Everywhere else it is a tint (`primary-tint`, 5% to 15%
alpha) or a border, so the fill stays rare. Text on green is black, never
white. `error` is the only other hue, with `error-text` on `error-surface` for
a refusal under a field. `bronze` exists for third place on a podium and
nowhere else.

The shadcn pages (`/j`, `/buzz`, `/q`, `/quiz`) read the same palette from
HSL variables in `app/globals.css` (`--background: 0 0% 8%`,
`--card: 0 0% 12%`, `--primary: 141 76% 48%`, `--radius: 0.75rem`).

## Typography

Two faces, loaded together from Google Fonts by an `@import` inside each
page's `<style>` block:
`Bebas+Neue&family=Outfit:wght@300;400;500;600;700&display=swap`.

- **Bebas Neue** is the display voice: the wordmark, the hero line, the
  playlist name, scores, round numbers, the answer card. It has one weight
  and no lower case, so it is never used for a sentence or a control.
- **Outfit** is everything else. Weights in use: 600 for controls and labels
  (the most common), 500 for emphasis in a line, 700 for the Start button,
  400 for body, 300 rarely.
- **Monospace** (system stack) appears only for room and quiz codes.

Sizes in use cluster at 12, 13 and 14px for body and captions, 15 to 18px for
controls, and `clamp()` for every Bebas line so a headline scales with the
viewport. Small capitals labels are 11 to 12px with 0.08em to 0.14em tracking.

**No focusable field is smaller than 16px.** iOS Safari zooms into a smaller
one and does not zoom back. `tests/mobile.test.ts` pins it.

## Layout

- One column. `max-width: 480px` on the setup form and its panels; 540px for
  the wider result surfaces.
- One real breakpoint: `@media (max-width: 768px)` is the phone layout, and
  `PHONE_MEDIA_QUERY` in `lib/game-over.ts` must equal it. `max-height: 700px`
  tightens short phones; `max-width: 420px` handles the narrowest.
- Spacing is a tight, uneven scale (4, 6, 8, 10, 12, 14, 16px). Gaps inside a
  row are 6 to 8px, between rows 12 to 14px. There is no large rhythm because
  there are no sections: the whole form has to keep Start on a 390×844 screen.
- The game column is `minmax(0, 1fr)`, never a bare `1fr`.
- Safe-area insets are padded once, on `body` in `app/globals.css`.

## Elevation & Depth

Flat. Depth is the three surface greys and a 1px border. Two shadows exist:
the album art's `0 24px 80px rgba(0,0,0,0.6)`, and a green glow under the
things that are lit (Start: `0 4px 24px rgba(29,185,84,0.3)`, active pill:
`0 0 16px rgba(29,185,84,0.4)`). The glow is the "one green light" and is
deliberate; it is not a general elevation tool and nothing grey gets one.
Focus on a field is a green border plus a 3px `primary-ring`.

## Shapes

- `full` (999px): pills and chips, the choice controls.
- `lg` (12px): buttons and the game and order pages' `--radius`.
- `md` (10px) and `sm` (8px): fields, the playlist field being the larger.
- `xl` (16px): cards, the outermost container.
- `xs` (2px): progress bars and waveform bars.

The rule is outer larger than inner: a 16px card holds 10px fields.

## Components

- **Start button** (`.start-btn`): full width, green fill, black 18px/700
  Outfit. Hover lifts 1px and brightens to `primary-hover`. Active scales to
  0.985 with `transition: none`. Disabled is 60% opacity.
- **Pill** (`.pill`): 40px min height, 14px/600, `surface-raised` with a
  1.5px border and muted text. Active is the green fill with black text and
  the glow. Pressed scales to 0.96.
- **Field** (`.url-input`, `.player-input`, `.count-input`): `surface-raised`,
  1.5px border, 16px text. Focus turns the border green; a valid link keeps
  it green.
- **Card** (`.card`): `surface`, 1px border, 16px radius.
- **Link button** (`.link-btn`): green border and tint, no fill.
- **Elsewhere**: shadcn `button`, `card`, `input`, `label` in
  `components/ui/`, themed by the HSL variables above.

State rules that hold on every control, pinned by `tests/mobile.test.ts`:
every `:hover` sits behind `@media (hover: hover)`; every control has an
`:active`; every `:active` carries `transition: none` so the press lands on
touchstart.

## Do's and Don'ts

- Do keep green for the action and the selection. A second green fill on a
  screen means one of them is wrong.
- Do put black text on green.
- Do write new setup and game styles in the page's `<style>` block with the
  existing class names, and new styles elsewhere in Tailwind.
- Do size every field at 16px or more.
- Don't add a second accent hue, a gradient, or a light theme.
- Don't set a sentence or a button label in Bebas Neue.
- Don't give a grey surface a shadow or a glow.
- Don't write a bare `:hover`, or an `:active` that eases in.
- Don't add a timer-driven animation to teach an interaction; cues are
  derived from state (`showDragCue`).

## Motion

- **Approach:** minimal-functional. Motion confirms a press or marks one
  event; nothing loops for decoration except the waveform while a clip plays.
- **Easing:** plain `ease` for fades and colour, and one overshoot curve,
  `cubic-bezier(0.175, 0.885, 0.32, 1.275)`, reserved for things that arrive
  with a score (`pop-in` 0.3s, `score-pop` 0.5s). `linear` for the spinner
  and the clip progress bar.
- **Duration:** 0.1s transform on press, 0.15s for colour, border and
  background, 0.2s for field focus, 0.3s to 0.5s for an entrance
  (`fade-in` 0.4s, `fadeUp` 0.5s), 0.4s `shake` for a refusal.
- **Reduced motion:** the order game's `beckon` only runs under
  `prefers-reduced-motion: no-preference`; the quiz shell and the changelog
  dialog switch theirs off under `reduce`.
- **The one authored moment:** the score pop when the host awards a point.

## Known drift

What the code does that this file does not bless. Each is a cleanup, not a
rule:

- `app/globals.css` sets `body` to Inter, which is never loaded; the inline
  pages override it with Outfit, the shadcn pages fall through to the system
  sans.
- Secondary text is spread over `#555`, `#666`, `#777`, `#888`, `#999` and
  `#aaa` with no fixed role per step. The four tokens above are the intended
  set.
- Green tints run at eleven different alphas between 0.05 and 0.5.
- Radii of 3, 4, 6, 14 and 18px each appear once or twice outside the scale.
- The font `@import` is repeated in eight pages' `<style>` blocks.

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-12-02 | DESIGN.md written from the shipped CSS | TODOS.md P4: every design review was re-deriving the palette from CLAUDE.md's prose. Documented as it is, with drift listed rather than fixed. |
