---
name: Saxofón Paso a Paso
world: letterpress gig poster (afiche de imprenta), own world
mode: read
---

# Design

## Direction

The rioplatense letterpress gig poster. Every page is billed like a show on a Buenos Aires street poster: the title printed in black wood type on fluorescent poster paper, framed by thick/thin printer's rules ("filetes"). The world owns the frame (header, the per-page `.bill`, level bands, pressed keys); the reading column stays calm on white stock. Full contract: `.impeccable/surfaces/web-src-app-layout-tsx.md`.

## Color (Committed: one fluor carries the frame)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--fluor` | #FF5AA5 | #FF5AA5 | Poster paper: bill, level bands, pressed keys, current-nav underline, selection |
| `--fluor-ink` / `--fluor-muted` | #121110 / #3E1428 | same | Type printed on fluor |
| `--ink` / `--rule` | #121110 | #F2F0EA | Type and printer's rules |
| `--paper` / `--bg` | #FFFFFF / #F6F6F3 | #1B1A17 / #131210 | Stock and ground |
| `--muted` / `--line` | #55524C / #CFCCC4 | #A9A49A / #3A3833 | Secondary text, hairlines |
| `--press` | #B3105F | #FF7DB8 | Fluor-family colour safe for text and notation (current note) |
| `--good` / `--bad` | #1D6B42 / #B0282F | #6CCB94 / #F08080 | Quiz and status |

Fluor is never used as small text on white (contrast). The 3D sax presses keys in `#ff3d97` (`Sax3D.tsx`).

## Type

- Display: Big Shoulders 800/900, uppercase, as wood type (h1 clamp 3–5.5rem, h2, nav, note names, level bands).
- Reading: Libre Franklin, 16px / 1.55, lede measure ≤ 38em.
- Notation: Noto Music.
- `h2.h3` keeps document outline correct while looking like a body-face subhead.

## Components

- `.bill`: full-bleed fluor block with a light print grain (SVG turbulence, multiply) under the sticky header; closed by a thick rule plus a thin rule.
- `.card`: no box. A 4px top rule with a 1px rule beneath it on paper; square corners, no shadows.
- Buttons and toggles: 2px ink borders, square; primary is black with fluor text, turning fluor on hover. Segmented controls are printed cells divided by hairlines.
- Levels: `.lvl` is a fluor band; the current song is marked with a printed pointer and a double rule (state as a mark, not only a hue).
- Icons: `components/Icon.tsx` (play, pause, prev, next, rewind), drawn SVG.

## Do not

Rounded pills, soft shadows, gradients, black boxes with hard offset shadows, fluor body text on white.
