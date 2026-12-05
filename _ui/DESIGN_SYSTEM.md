# _ui design system

Working rules for the artifact redesign loop. Every HTML file in `_ui/` follows this file. When the developer picks a direction or gives feedback, add it to the decision log at the bottom and update the rules above it. The app (`src/`) is updated only after a design is approved.

## Process

1. The developer names an artifact (for example `debt-draft missing fields`).
2. Make one standalone HTML file: `_ui/<artifact-name>.html`. No build step, no shared files, opens by double-click.
3. Column 1 is the current app design, rebuilt faithfully from `src/` (same copy, tokens, layout). The next columns are alternatives A, B, C.
4. Each alternative is interactive: fill the fields, save, discard, undo. Each column has a Replay button.
5. Page controls: Dark / Light theme (dark first, like the app), Slow motion ×4, data toggles that change the fixture (for example open loans on / off), Reset all.
6. Each column says in 2–3 lines what changes and why.
7. After feedback, update this file, then iterate on the same HTML.

## Tokens

Use the app tokens only (`src/lib/theme/colors.ts`, `src/global.css`). No new colours.

- Surfaces: `paper-100` screen and fields, `paper-200` tracks and chips, `surface-container` cards.
- Text: `ink-900` primary, `ink-700` secondary, `ink-500` meta.
- Meaning: blue `accent` = action and focus, `forest` = done and income, `clay` = error and expense, `wheat` = needs attention and drafts. Colour is never decoration.
- Type: Manrope. Use the app scale: display 32/40, headline 24/32, title 18/24, hero 20/28, body-l 16/24, body 14/20, row-title 15/20, label 13/18, meta 12/16, caption 11/14. Money, dates and counts use tabular figures.
- Shape: fields 12, rows 16, cards 24, sheets 28, buttons and chips full.
- Touch targets 44 × 44 minimum (36 for compact chips with a hit slop).

## Motion

Movement uses springs. In HTML, a spring is a CSS `linear()` curve sampled from the app spring (mass 1, stiffness ω², damping 2ζω). The same names as `src/lib/theme/motion.ts`:

| Token | ω / ζ | HTML duration | Use |
| --- | --- | --- | --- |
| `morph` | 16 / 0.76 | 600 ms | Card height change, tray open, page slide, outcome swap |
| `indicator` | 24 / 0.70 | 380 ms | Segmented pill, chip pill, text swap rise, progress fill |
| `press` | 30 / 0.75 | 260 ms | Press scale 0.97 → 1 |
| `pop` | 20 / 0.55 | 500 ms | One-off emphasis: Save becomes ready, success tile |

Rules (from `emil-design-eng`, `transitions-dev`, `transitions-polish`):

- Only animate `transform`, `opacity`, `filter`, and `height` for card resize. Colour changes use 160 ms `cubic-bezier(0.2, 0, 0, 1)`.
- Enter: rise 8 px + blur 2 px + scale 0.98 → rest. Exit: faster (120–150 ms), no bounce, no travel bigger than 4 px.
- Text that changes in place (labels, counts): swap with 4 px rise and 2 px blur. Never animate text while the user types.
- Never animate from `scale(0)`. Smallest start scale 0.94.
- Bounce is for entrances and confirmations only. Closes and exits never overshoot.
- Stagger 40–50 ms, at most 6 items.
- Every pressable scales to 0.97 on press.
- Invalid action (Save with missing fields): shake the missing items 6 px, then move focus to the first one. No modal, no toast.
- Reduced motion: every value jumps to its end state.
- Use WAAPI (`element.animate`) for programmatic motion so it can be interrupted; use CSS transitions for state classes.

## Artifact card rules

- Shell: `surface-container` card, radius 24, header row (28 px tone tile, 13 px label, optional meta at the end), body, footer with actions at the end.
- Draft cards use the `wheat` tone. Saved cards switch to `forest` with a check.
- Show what is missing in words, not only with a border colour.
- Required fields first. Optional fields (due date, note) stay folded until the user asks for them.
- Save never looks dead without a reason: say what is still needed.

## Decision log

| Date | Artifact | Decision |
| --- | --- | --- |
| 2026-12-05 | debt-draft missing fields | First round: current + A (sentence), B (one question at a time), C (checklist). Waiting for feedback. |
