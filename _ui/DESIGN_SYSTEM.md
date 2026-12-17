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

## Draft pattern: fill the sentence (approved 2026-12-05)

Every AI draft card that has missing or editable fields follows the approved debt-draft design (`_ui/debt-draft-missing-fields.md`):

- The body is one sentence that reads like what the user said. Each value is a tappable slot.
- Slot states: filled (`paper-100`, so it shows on the card in both themes), empty (dashed `wheat` with a short question), active (`selected` + `accent` border).
- One tray under the sentence edits one slot at a time. When a slot is done, the tray moves to the next empty slot, then closes.
- The header has a counter pill: "N left" in `wheat`, "Ready" in `forest`.
- Optional values (date, due date, note) are small chips under the tray.
- Save is always pressable. With gaps it shakes the empty slots and opens the tray on the first one. When the last gap fills, Save pops once.
- A balance that changes because of the draft shows as a before → after row (old value crossed out, new value swaps as you type, `Settled` badge at zero).
- When the user cannot do the asked action (no open loan), offer the closest honest action in the primary button instead of a dead card.
- Questions from the AI use the same sentence: context + one blank. One-tap answers (chips, options, rows) fill the blank, hold 260 ms, then send. Answered = the same card closed with a green check, never a different component.
- A draft that becomes a list row shows a live preview of that row ("Will be saved as"). On save, everything around the preview folds away and the row stays: no card swap.
- Keep a slot and the word after it together when a line could start with punctuation (", under").
- Each approved artifact gets `_ui/<artifact>.md`: anatomy, states, tokens, motion mapped to Reanimated, copy, testIDs, edge cases, open questions.

## Trust (money app)

- Earn trust before asking for anything: show why the app is safe before the sign-in button.
- Prove, do not claim. Every promise has a live proof the user can tap (a draft they discard, a voice note whose audio is deleted, a list of what we never ask for). No generic badges ("bank-grade security").
- Every trust claim must match `_docs/data-safety.md`. If a claim is not verified there, do not show it.
- Privacy-sensitive options are off by default and say so in words.
- Show trust with pictures and few words, not long text. One promise per page, at most 2 lines under the headline.

## Onboarding pages (approved 2026-12-06)

- Pictures are built from real app pieces (a ledger row, a draft card, the book logo), not stock art. Do not copy outside illustration styles.
- A full-page colour is allowed only when it carries the page's meaning: blue = you act, wheat = draft, forest = done and safe. Light theme uses the tone-500 page; dark theme uses the deep tone page with ink-900 text. Exception: the wheat and forest pages keep their light look in both themes (the deep versions read as mud).
- Picture colours are set per page, not per screen, so a page keeps its look while it slides away.
- 3D blocks (app pieces with a back layer) enter with transform only. Never fade or blur them: opacity or filter flattens a 3D block and its back layer paints over its face.
- A done mark on a coloured page uses the page's own button colours (ink circle with a wheat tick on wheat), not a second meaning colour.
- A page colour change runs 520 ms with `ease-color`, in step with the page slide.
- The next button grows into the sign-in button on the last page (width on `morph`, content cross-fade 150 ms with a 140 ms delay). Skip and the dots fade out.
- Swipe follows the finger; it moves on past 22 % of the width or a quick flick. The first and last page resist (30 %).

## Decision log

| Date | Artifact | Decision |
| --- | --- | --- |
| 2026-12-05 | debt-draft missing fields | First round: current + A (sentence), B (one question at a time), C (checklist). Approved A (fill the sentence). B and C removed. Spec in `debt-draft-missing-fields.md`. |
| 2026-12-05 | debt-draft repayment | Approved C (sentence + before → after). Added "Record as settled" for no open loans (needs backend, see spec). Spec in `debt-draft-repayment.md`. |
| 2026-12-05 | clarification | Approved A (one blank in the sentence) for all control types. Spec in `clarification.md`. |
| 2026-12-05 | all sentence cards | Filled slot fill changed from `paper-200` to `paper-100`: in light mode `paper-200` equals the card colour. |
| 2026-12-05 | transaction-draft | Approved B (sentence + live ledger-row preview that stays as the saved row). A and C removed. Spec in `transaction-draft.md`. |
| 2026-12-06 | onboarding | First round: current (sign-in → forced currency sheet) + A (live demo welcome → currency as one blank → first real entry), B (three swipe pages with live pictures), C (logo builds → setup as one sentence with a live home preview). Awaiting a pick. Rule found: a sentence or tray placed on the screen background (not in a card) uses `paper-200` filled slots and a `surface-container` tray. |
| 2026-12-06 | onboarding | Round 1 (demo, carousel, sentence setup) rejected: not creative or engaging enough, and it did not build trust. Round 2, trust first: A (the promise letter, signed by us, with live proofs), B (the glass box: watch a message travel, locked, back as a draft), C (you make the rules: switches with private ones off, one locked on). Awaiting a pick. |
| 2026-12-06 | onboarding | Round 2 (promise letter, glass box, rules) rejected: too much text, not visual. Developer showed an illustrated carousel as a mood reference (bold colour, big pictures, few words) and said not to copy it. Round 3: same three promises in an illustrated swipe carousel; A (colour pages with app pieces as 3D blocks), B (one object that changes shape: words → draft → row in the books), C (big words + stickers you can drag). Awaiting a pick. |
| 2026-12-06 | onboarding | Approved a mix: page 1 = B's story picture on the blue page, page 2 = A's draft in 3D (wheat page the same in both themes, tick changed from green to ink + wheat, entrance flattening bug fixed), page 3 = A as is. Other options removed. |
| 2026-12-06 | onboarding | Page 3 redesigned: the 3D book was replaced by the developer's Lottie (`_ui/assets/onboarding-phone.json`, loops, frame 80 when frozen or reduced motion). The forest page now looks the same in dark and light. |
| 2026-12-06 | onboarding | Spec written: `onboarding.md` (pager, tones, 3D build for RN, Lottie, Google morph, copy, testIDs). Open: email sign-in, show once, currency symbol, haptic. |
| 2026-12-17 | ledger-entry | First round, one tab per request (`_ui/ledger-entry.html`). 1 “Tap to speak” on one line: A label first (example hides), B “Speak” when tight, C label and examples take turns in one line. 2 Help with what to type: A rotating examples in the field, B starter chips with grey completion, C card that checks what / amount / when. 3 Fix voice words (caret bug is a code fix in all): A caret where you tap, B tap a word to replace it with ‹ › word steps, C edit in the type field. 4 Add by hand, free: A + button with the existing form, B + button with a number pad, C AI / By hand switch on the dock. Out of credits offers “Add by hand · free” in A–C. Awaiting picks. |
| 2026-12-17 | ledger-entry | Round 1 picks: (1) A label first, approved. (2) B starters, approved; add × with Undo and a Settings switch “Starter ideas”. Asked for ideas to put result cards on the same field. (3) None of A–C: keep today’s look and fix the caret only (approved). (4) B number pad, rework: organised categories with coloured icons, a note that can be closed, easy Today / Yesterday / any date. Rule: the product never says “free” for adding by hand. Round 2: tab 2 adds A fill-the-sentence card, B live result preview, C starters as mini cards; tab 4 groups the backend categories (Daily, Getting around, Home, Health, Lifestyle, Payments, Other) with one proposed tone per group, 7 most-used + All, a Today / Yesterday / calendar selector, and a note chip with ×. Awaiting picks. |
| 2026-12-17 | ledger-entry | Round 2 picks: starters + Settings switch approved; A fill-the-sentence approved as the result card. Round 3: several entries in one message (finished cards fold into rows, tap to reopen), “Edit as text” to change the whole sentence, “Add another”, Today / Yesterday chips over the field. Field text follows width (body-l 16 from 340 dp, body 14 below); sentence 20 / 18 / 16 by width. Number pad approved; quick categories are user-arranged (Edit: drag to reorder, −/+ or drag to remove/add, max 11), kept in local storage per kind, never on the server. |
