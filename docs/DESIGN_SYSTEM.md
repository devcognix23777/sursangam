# Design System

**Direction:** a concert hall at the moment before the downbeat — deep obsidian surfaces, a single warm spotlight, colour used like stage lighting: sparingly and with intent.

## Colour
| Token | Hex | Use |
|---|---|---|
| obsidian | #090B12 | Base surface |
| amethyst | #6335A8 | Primary action, selected states |
| orchid | #BD69E8 | Accent text, focus rings, active indicators |
| teal | #39D9C5 | Success, "on air", secondary accent |
| rose | #EF8FAF | Live, dev-mode warnings |
| platinum | #D9D5E2 | Secondary text |
| white | #FFFFFF | Primary text, the Sing disc |

Surfaces step up in violet-tinted blacks: `base #090B12 → raised #11131D → overlay #181A27`, strokes `#262838 / #363950`. Gradients appear only in the brand mark, album covers and the stage hero — never on buttons.

## Type
Sora (display, headline, title) for voice; Inter for reading. Scale: display 34 · headline 24 · title 18 · body 15 · caption 13 · label 13 · overline 11 (+1.6 tracking). `maxFontSizeMultiplier` 1.6 keeps Dynamic Type usable without breaking layouts.

## Space & shape
4pt grid (`hair 2 … stage 64`). Radii 8/14/20/28/pill. Buttons are pills; cards are 20.

## Motion
`quick 140ms · base 220ms · stage 420ms · reveal 900ms`, spring `damping 18 / stiffness 220`. One press behaviour everywhere (0.97 scale + selection haptic). All loops (skeleton shimmer, splash) collapse under reduced-motion.

## Iconography
Custom 24-grid set, 1.75 stroke, round caps/joins: home, discover, sing, studio, profile, bell, search, play, mic, video, duet, live, chevrons, close, check, settings, import, heart, lock.

## Brand mark
A single sung phrase forming an S, gradient orchid → amethyst → teal, with three soundwave bars (rose, platinum, teal) through its spine. Files: `assets/brand/logo-mark.svg`, `assets/brand/app-icon.svg`.

## Signature details
- Tab bar: flat rail, Sing is a raised white mic disc — the one hero action.
- Empty states draw a staff line with a resting waveform instead of stock illustrations.
- Songs without licensed art get deterministic generated covers (amethyst field + coloured phrase line).
