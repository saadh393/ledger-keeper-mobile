# Ledger Keeper Android app: UX, visual and motion audit (December 2026)

Device: Samsung SM-G950F, 1080 × 2280 px, density 420 (2.625 px per dp), 411 dp wide, system font scale 1.1, dark theme.
Measurements: screenshot pixels on the 1080 px image ÷ 2.625 = dp. Text sizes come from the code tokens × 1.1 (font scale), because pixel-measuring glyphs is not reliable.

Anti-pattern verdict: Clean. No deceptive or manipulative patterns found. The problems are consistency, scale and motion quality.

What the developer feels ("animation and UI scaling feel off") has two causes. They are not one bad screen:

1. Sizes are not shared. The same component has different sizes on different screens: stat tiles, chips, list insets, title position and title weight. Each time you change section from the drawer, things jump by 4–9 dp. The eye reads this as "not professional" even if each screen looks fine alone.
2. Motion uses two systems. The newest parts use springs (ExpandableCard, AI dock, search morph). The surfaces that people use most (bottom sheets, drawer, ledger row expand, form fields, toasts) still use fixed-time fades and `LinearTransition`. When the two systems sit next to each other, the timed parts feel cheap.

---

## 1. Top 10 issues, ranked by impact on "feels professional"

### 1. Shared components have different sizes on each screen — Critical

- Screens: 01-ledger, 04-loans, 05-loans-expanded, 07-installments, 10-credits, 11-ledger-row-expanded.
- What is wrong:
  - Stat tiles. On Ledger they are 63 dp tall (165 px), and the value font is computed 12–20 sp with line-height 1.3 (`ledger-stats.tsx` → `getSummaryFontSize`). On Loans and Credits they are 72 dp tall (189 px), and the value is fixed `text-title` 20 sp with no line-height. The same component differs by 9 dp in height and has two value sizes.
  - Filter chips. On Ledger they are 36 dp (`ledger-toolbar.tsx` sets `h-9`). On Loans and Installments they are 32 dp (Chip default `min-h-[32px]`).
  - List left edge. Ledger rows start their tone tile at 16 dp (42 px). Loans and Installments rows start at 32 dp (84 px), because `ExpandableCard` adds `mx-4` and the row header adds `px-4` again. So collapsed rows are not on the 16 dp gutter that the tiles and chips above them use.
  - Screen title. On Ledger the month title starts at x = 69 dp and is semibold 600 (`month-switcher.tsx`). On Loans, Installments, Settings and Credits it starts at x = 60 dp and is medium 500 (`section-top-bar.tsx`). The title moves 9 dp and changes weight when you change section.
  - Tone tiles. Ledger rows use a neutral `paper-200` square (`ledger-row.tsx`, `ledger-row-tone`). Loans and Installments use the tinted `ToneTile`. design.md §6 says Ledger rows use the tone tile (income green / expense red).
  - Drawer. The active nav pill is inset 12 dp (`px-3`). The book switcher and logo row above it are inset 16 dp (`px-4`).
- Principle violated: consistency and standards; aesthetic and minimalist design (alignment grid).
- Fix in design terms:
  - One `StatTile` spec: fixed min-height 64 dp, padding 12 × 10, label Meta 12/16, value `stat` token 18/24 semibold tabular. Shrink-to-fit is allowed down to 14. Put it inside StatTile and use it everywhere. Remove the per-screen `fontSize` prop. Keep the "stack the tiles when the value can't fit" rule from design.md.
  - One chip height: 32 dp for all filter chips and icon chips. Use hit slop to make the touch target 48 dp. Remove the `h-9` override on Ledger.
  - One list gutter: row content always starts at 16 dp. In `ExpandableCard`, put the content at 16 dp in both states. Draw the expanded card surface 8 dp outside the content (surface inset −8 dp, so the card edge is 8 dp from the screen edge). Then the text does not move when the card opens.
  - One title slot: every top bar title starts at x = 60 dp, uses the `title` token, and uses one weight (600). The month switcher keeps its chevron but loses its extra left padding.
  - Ledger rows use `ToneTile` 40 dp (income / expense tint), the same as Loans and Installments.
  - Drawer nav rows use a 16 dp inset, the same as the switcher.

### 2. Bottom sheets move on a fixed timer, and their scrim does not follow the sheet — Critical

- Screens: 03-add-loan, 06-record-repayment, 08-add-plan. This affects every sheet in the app (about 25 sheets).
- What is wrong:
  - `bottom-sheet.tsx` replaces Gorhom's default spring with `useBottomSheetTimingConfigs({ duration: 240, easing: bezier(0.2,0,0,1) })`. A fling with high speed still takes exactly 240 ms, so a fast swipe-down feels "caught" and then pulled.
  - The scrim (`CustomBackdrop`) is a separate `FadeIn(240)` / `FadeOut(240)` with alpha 0.5. It does not use `animatedIndex`. When you drag the sheet half-way down, the scrim stays fully dark. When you let go, it fades on its own clock. The scrim and the sheet move separately.
  - Content inside the sheets (`use-form-motion.ts`) uses `FadeIn(200)`, `FadeOut(120)` and `LinearTransition(200)`. Opening the date picker, category picker, installment count or reminder field fades a block in while the rest slides on a timer. That is a "fade as a transition" with no source, which the motion rules forbid.
- Principle violated: continuity (no visible source and destination); springs, not fixed timers; follow the gesture velocity.
- Fix in design terms:
  - Sheet open: spring `surface` (ω 14, ζ 0.9). Sheet close: `surfaceClose` (ω 16, ζ 1.0). Start the spring with the pan velocity when the sheet is released (Gorhom `useBottomSheetSpringConfigs`).
  - Scrim opacity = interpolate(`animatedIndex`, [-1, 0], [0, 0.5]), so it follows the finger and the spring. Remove the entering/exiting fades.
  - Inline pickers (date, category, count, reminder) grow out of the control that opens them. Their height and scale go 0.96 → 1, anchored to the top edge of that control, with the `morph` spring. Siblings move with a spring layout (`LinearTransition.springify()` with `morph` values), not `LinearTransition.duration(200)`.

### 3. A Ledger row opens with a 120 ms fade, does not grow, and does not animate when it closes — Critical

- Screens: 11-ledger-row-expanded (compare with 05-loans-expanded and 07b-installments-expanded).
- What is wrong:
  - `ledger-row-details.tsx` mounts a separate card under the row with `FadeIn.duration(120)`. It has no height animation, so every row below jumps down 92 dp (241 px) in one frame. It has no exit animation, so on collapse the card disappears and the list jumps up.
  - The row and its details look like two objects: a flat row, then a separate rounded card under it.
  - Loans and Installments already use `ExpandableCard`. There, one spring drives height, surface, chevron and staggered sections. So the home screen, the most-used screen, has the weakest version of the same pattern.
- Principle violated: consistency; continuity (the details have no source); no fades as transitions.
- Fix in design terms: Use `ExpandableCard` for Ledger rows too. The row header becomes the top of the card. The details are `ExpandItem` sections with a 50 ms stagger. Collapse uses the `settle` spring in reverse. Add a chevron like on Loans, or keep the row chevron-less but use the same card growth.

### 4. The drawer moves on a fixed 240 ms timer and ignores fling speed — Major

- Screens: 02-drawer.
- What is wrong:
  - `react-native-drawer-layout` (used by `@react-navigation/drawer` 7.14) animates with `withTiming(…, { duration: 240, easing: bezier(0.2,0,0,1) })` in `toggleDrawer`. The `velocity` argument is not used. A quick edge swipe and a slow drag both finish in 240 ms, so the drawer feels "on rails".
  - `DRAWER_ANIMATION_DURATION = 240` in `features/navigation/constants.ts` is not used anywhere.
  - When you pick a section, the new screen replaces the old one at once under the closing drawer, with no hand-off. This is acceptable, but the title jump from issue 1 makes it visible.
  - The scrim (0.4) follows the drawer progress correctly. Keep that.
- Principle violated: springs, not timers; follow-through from the gesture.
- Fix in design terms: Drawer open uses the `surface` spring (ω 14, ζ 0.9). Close uses `surfaceClose` (ω 16, ζ 1.0). Both start from the release velocity. Clamp overshoot at the drawer edge, so the drawer never shows a gap. The scrim stays bound to progress. This needs a patch of the library's `toggleDrawer` (`patch-package`), because the library has no option for it. Delete the unused constant.

### 5. The type scale reads one step too big at font scale 1.1, the levels are too close, and there are no line heights — Major

- Screens: all. This is easiest to see in 01, 04, 07, 09 and 10.
- What is wrong:
  - At font scale 1.1, the tokens render as: title 22 dp, row-title 16.5 dp, body 16.5 dp, label 14.3 dp, meta 13.2 dp. Manrope is a wide face, so 16.5 dp Manrope looks like ~17.5 dp Roboto. On a 411 dp screen, every list title and chip looks large.
  - The levels are too close together. Row-title and body are both 15 (they differ only in weight). Label 13 and meta 12 are 1 sp apart. Headline 28 and title 20 are the only large steps. So screens have no clear hierarchy: everything is "medium-large".
  - `global.css` defines no `--text-*--line-height`, so each text uses the platform default. Vertical rhythm differs between components. This is one reason stat tiles differ in height (issue 1).
  - There are ad-hoc sizes outside the scale: credits balance `text-[40px] leading-[52px]` (44 dp rendered), badge `text-[11px]`, chart labels computed in code.
  - There are no font-scale caps anywhere (no `maxFontSizeMultiplier`). Titles and big numbers grow with no limit. Body text should keep growing (accessibility), but titles and stat values do not need to.
- Principle violated: aesthetic and minimalist design (hierarchy); consistency.
- Fix in design terms: Use the scale in section 2 below: title 20 → 18/24 at weight 600, body 15 → 14/20, a new `stat` token 18/24, a new `display` token for the credits balance, a new `caption` 11/14, and line heights on every token. Cap title, stat and display text at `maxFontSizeMultiplier` 1.3. Body, row and meta text are not capped.

### 6. In dark mode the segmented control looks pressed in, not raised, and it slides on a 120 ms timer — Major

- Screens: 03-add-loan (Lent / Borrowed), 09-settings (Light / Dark).
- What is wrong:
  - The track is `paper-200` (#282a2c). The active indicator is `surface` (#1e1f20), which is darker than the track. In dark mode the selected segment reads as a hole.
  - Inside a sheet (surface #1e1f20), the indicator is the same colour as the sheet, so the selected item looks "cut out".
  - The indicator moves with `withTiming(120)`. The text colour changes at once and does not follow the indicator.
- Principle violated: visibility of system status (which option is selected); motion continuity.
- Fix in design terms:
  - Dark mode: the active segment is one step lighter than the track. Track `paper-100`/`surface` (#1e1f20 on screens, #131314 in sheets). Indicator `paper-200` (#282a2c) plus a 1 dp `border-strong` hairline. Light mode stays the same: track `paper-200`, indicator white with elevation 1.
  - The indicator moves with the `indicator` spring (ω 24, ζ 0.7, about 4–5 % overshoot).
  - Each label's colour (ink-500 → ink-900) is interpolated from the indicator position, so the text "lights up" as the pill arrives.
  - Use the same sliding-pill treatment for the filter chip rows (All / Income / Expense; Open / Settled / All). Then a filter change has a visible source.

### 7. Forms mix three label layouts and two date controls — Major

- Screens: 03-add-loan, 06-record-repayment, 08-add-plan.
- What is wrong:
  - In one sheet (Add loan) there are three patterns:
    - label above the field ("Lent to", "Note");
    - label on the left with a 176 dp field on the right ("Amount"), with a right-aligned placeholder "0 BDT";
    - label on the left with a pill on the right ("Date", "Due date").
  - Text starts at three different x positions, and the field widths change from row to row.
  - The date control is a filled blue pill in Add loan (`selected` colour used for "has value"). In Record repayment it is a full-width outlined field with a chevron.
  - In Add plan, the empty installment count shows "—" between a disabled "−" and "+". The dash looks like a third minus.
  - In Record repayment the sheet title is centred, but the subtitle "Shakil · ৳2,000 outstanding" is left-aligned under it.
  - The Add loan / Add plan sheets end in a floating button with no divider. Record repayment has a divider bar above the button (two `SheetFooter` variants).
- Principle violated: consistency and standards; recognition rather than recall (control types must look the same everywhere).
- Fix in design terms:
  - One form grammar for all sheets. Use stacked layout for anything you type into: label above, field below, full width, 48 dp. Amount is full width with the currency suffix inside the field, as in Record repayment.
  - Use `FormRow` (label left, control right) only for picks and toggles: dates, counts, reminders.
  - One date control: a neutral pill (`paper-200`, ink-900 text, calendar icon). Never use the `selected` blue for "has a value".
  - Empty stepper shows "Not set" in ink-500, not a dash.
  - Sheet header: title left-aligned 18/24 600, close button right. The subtitle sits under the title, left-aligned.
  - One footer: the floating button variant everywhere.

### 8. The Assistant opens as a full-screen slide-up page with no link to the AI bar — Major

- Screens: 13-assistant (from 01-ledger).
- What is wrong:
  - `app/_layout.tsx` pushes `assistant` as a native stack screen with `animation: 'slide_from_bottom'`. The AI bar on Ledger and the AI bar on Assistant are two different instances. During the transition the whole page, including a second AI bar, slides up from off-screen, while the first bar stays behind it. The user loses the object they tapped.
  - design.md §2 says the Assistant is a bottom sheet (60 % height, drag to full screen). The build is a full page.
  - The empty thread leaves about 520 dp of blank space between the header and the first message.
  - The header title shows the chat title ("December"), which looks like a month label. It can be confused with the Ledger month switcher.
- Principle violated: continuity (the element that was touched must stay the anchor); match with the documented design; recognition (title meaning).
- Fix in design terms:
  - The AI bar stays fixed in place and is the source. The thread surface rises from behind the bar's top edge with the `surface` spring. The header follows 50 ms later with an 8 dp rise. Close reverses this with `surfaceClose`, into the bar.
  - Decision needed first (see the open question below): either a real sheet as design.md says, or a full page driven by a transparent modal with this custom entrance. Both keep one AI bar.
  - The header shows "Assistant" as the title. The chat title becomes a Meta line under it.

### 9. Toasts are unthemed library banners that slide down over the status bar — Major

- Screens: shown after copy, save, purchase, currency change and errors. This is not in the screenshots; see the code.
- What is wrong:
  - `react-native-flash-message` with `position="top"` and its default look (library colours for success and danger, Roboto). It is not tokenised and not in Manrope.
  - It uses its own `Animated.timing` slide from above the status bar. Error toasts read "Error" plus raw server text (`extractError` joins keys with "- key: value").
  - This is the one place where the app looks like a different app.
- Principle violated: consistency; help users recognise and recover from errors (raw server text).
- Fix in design terms:
  - A bottom snackbar that sits 8 dp above the AI bar or FAB. It uses an inverse surface (light ink on dark, dark ink on light), Body 14/20, and one optional action (Undo, Retry).
  - It rises 16 dp from the AI bar with the `morph` spring. It leaves with `settle` toward the same edge. You can swipe it down. It stays 4 s (6 s with an action).
  - Error text is one human sentence, never raw keys.

### 10. Progress bars mislead: an empty loan bar looks full, and installment progress is red — Major

- Screens: 04-loans, 05-loans-expanded, 07-installments, 07b-installments-expanded.
- What is wrong:
  - `Meter` draws the track as the fill colour at 20 % alpha, full width. For "Shakil, ৳2,000 of ৳2,000" (0 % repaid), the row shows a full-width dull-green bar. That reads as "complete" or "fully owed", not "nothing repaid yet".
  - Installments fill with `clay-500` (red). In this app red means expense, error or destructive, so normal payment progress looks like a warning.
  - Meters jump to their new width with no animation after a payment is recorded. The moment of success has no feedback.
- Principle violated: match between system and real world; colours carry meaning (design.md §1.3); visibility of system status.
- Fix in design terms:
  - Track is always neutral `border` (#333537 dark / #e3e6ea light).
  - The fill uses the meaning colour: `forest-500` for repaid / paid, `link` for a neutral plan, `clay-500` only when overdue.
  - After a payment, the fill grows with the `morph` spring from the old value to the new value.
  - The installment fraction "4/28" gets a meta label ("paid") so the number has a meaning.

### Further findings (minor, fix with the batches below)

- 01: The ledger list footer ("Transactions 7 / Income / Expense") stays under the bottom fade and the AI bar at the end of the scroll. `transaction-list.tsx` has `paddingBottom: 24` only. It needs AI bar height + 16.
- 09, 10: Settings and Credits scroll under the 3-button navigation bar with no bar background. "Sign out" and the history rows sit behind the nav icons. Give the navigation bar a `paper-100` background at 90 % on screens without a bottom bar, or end the content above it.
- 01, 13: The AI bar pill is 47 dp tall (123 px). design.md §6 says min 56. The rotating example phrase is cut to "“How much di…". The phrase rotation (`ai-speak-content.tsx`, FadeInDown 260 / FadeOutUp 200) does not check reduced motion. Use 56 dp. Show a short phrase that fits, or show no phrase below 400 dp width. Stop the loop when reduce motion is on.
- 04, 07: The Add loan / Add plan FAB is 43 dp tall (114 px). Use 48 dp (the `button` height token) so it matches the sheet button it opens into.
- 07: Installments has no totals strip. Loans has one, and design.md §7.4 says both do.
- 10: Credits chart. Thirty dashed zero-bars draw a heavy dashed baseline. The single real bar is a 1-day spike. X labels are spaced unevenly ("19 Nov  23 Nov"). The tile label is cut: "Receipts · 0 us…". Draw a hairline baseline, no zero bars, labels at fixed weekly steps. Put the use count on a second line in the tile.
- 09: "Show summary" uses a checkbox. Android settings use a switch for on/off.
- 02: The drawer app title uses the same `title` token as screen titles. That is acceptable, but drop it to Row-title 600 so the book switcher is the first focus.
- Offline banner (`offline-banner.tsx`) appears and disappears without motion. Let it push content down with the `morph` spring.

### Positive findings (protect these)

- `ExpandableCard` is the right model: one spring drives height, surface, chevron and staggered sections, and the close runs in reverse. Extend it to Ledger; do not replace it.
- The Ledger search morph (`ledger-toolbar.tsx`): the chips leave toward the search field and the field grows from the icon. This is real continuity.
- The AI dock slot springs its frame between modes (`ai-dock-slot.tsx`).
- Colour meaning is mostly correct (green income, red expense, blue action). The dark palette is calm and on-token.
- Reduced motion is respected in almost every animated component.
- The installment counter combines a digit slide with a press spring. It feels tactile and is correctly scoped.

---

## 2. App-wide type and size scale

Sizes are in sp/dp before the system font scale. The "at 1.1" column shows what renders on the test device. Change these once in `global.css` and the shared components. Screens must not set sizes themselves.

### Type

| Token | Use | Current | Proposed (size/line-height, weight) | At 1.1 | Max scale |
| --- | --- | --- | --- | --- | --- |
| `display` (new) | Credits balance, single hero number | ad-hoc `text-[40px]` / 52 | 32/40, 600, tabular | 35 | 1.3 |
| `headline` | Auth title, summary net in artifacts | 28, no line-height | 24/32, 500 | 26.4 | 1.3 |
| `title` | Top bar, sheet title | 20, 500 (month switcher 600) | 18/24, 600 everywhere | 19.8 | 1.3 |
| `stat` (new) | Stat tile value (all screens) | 20 fixed or computed 12–20 | 18/24, 600, tabular; shrink to 14 | 19.8 | 1.3 |
| `hero` | Single-transaction amount | 22 | 20/28, 600, tabular | 22 | 1.3 |
| `body-l` | AI bar input | 16 | 16/24, 400 | 17.6 | none |
| `body` | Chat text, card body, snackbar | 15 | 14/20, 400 | 15.4 | none |
| `row-title` | List titles, buttons, menu items | 15, 500 | 15/20, 500 | 16.5 | none |
| `amount` (new) | Row amounts | row-title + semibold, ad hoc | 15/20, 600, tabular | 16.5 | none |
| `label` | Chips, tabs, section headers, field labels | 13, 500 | 13/18, 500 | 14.3 | none |
| `meta` | Secondary lines, captions | 12, 400 | 12/16, 400 | 13.2 | none |
| `caption` (new) | Chart axes, badges | ad-hoc `text-[11px]`, computed | 11/14, 500 | 12.1 | 1.3 |

Rules:
- Each step is at least 1 sp from the next one, with a different weight or line height. Row-title (15/500) and body (14/400) now differ in both size and weight.
- Every token has a line height, so tiles and rows get the same height on every screen.
- Body, row and meta text are never capped, so the app keeps working at 200 % font scale. Title, stat, display and caption are capped at 1.3, so headers and numbers do not push layouts apart.

### Sizes

| Token | Current | Proposed |
| --- | --- | --- |
| Screen gutter | 16, but 32 on collapsed Loans/Installments rows | 16 everywhere; the expanded card surface sits 8 dp outside the content |
| Top bar | 56; title x = 60 or 69 | 56; title x = 60 on every screen |
| Stat tile | 63 (Ledger) / 72 (Loans, Credits) | min-height 64, padding 12 × 10, gap 8 |
| Filter chip | 36 (Ledger) / 32 (others) | 32 visual, 48 touch (hit slop) |
| List row | 61 (two-line), tile 40, neutral tile on Ledger | min 56 single-line / 64 two-line; ToneTile 40 everywhere; gap 12 |
| Primary button | 44 (`default`) | 48 in sheets and as the FAB; compact 40 |
| FAB pill | 43 | 48, same token as the primary button |
| Text field | ~49 (outlined) | 48, radius 12 |
| Icon button | 44 to 47 (mixed) | 40 visual, 48 touch |
| AI bar | 47 | 56 (design.md §6) |
| Segmented control | 52 (44 segment + 4 padding) | 44 (36 segment + 4 padding), 48 touch |
| Sheet header | grabber 48 × 4, centred title row | grabber 32 × 4; 56 dp row with title on the left and close on the right |
| Drawer nav row | 44, inset 12 | 48, inset 16 |
| Icons | 16/18/20/24 | top bar 24; rows, tiles and chips 20; inline with meta 16 |

---

## 3. Motion inventory

### Motion tokens (replace `fluidSpring` and the current `springs` in `src/lib/theme/motion.ts`)

These are mass-1 springs (stiffness = ω², damping = 2ζω). Bigger objects get lower ω.

| Token | ω (rad/s) | ζ | Stiffness / damping | Overshoot | Settles in | Use |
| --- | --- | --- | --- | --- | --- | --- |
| `surface` | 14 | 0.90 | 196 / 25.2 | ~0.2 % | ~320 ms | Sheet, drawer, Assistant open |
| `surfaceClose` | 16 | 1.00 | 256 / 32 | 0 | ~250 ms | Sheet, drawer, Assistant close |
| `morph` | 16 | 0.76 | 256 / 24.3 | ~2.5 % | ~330 ms | Card expand, AI dock, picker growth, meters, snackbar |
| `indicator` | 24 | 0.70 | 576 / 33.6 | ~4.6 % | ~240 ms | Segmented pill, chip pill, chevrons |
| `press` | 30 | 0.75 | 900 / 45 | ~2.8 % | ~180 ms | Press scale (in 0.97, out 1.0) |
| `settle` | 18 | 1.00 | 324 / 36 | 0 | ~220 ms | Collapse, exits, small closes |

Rules:
- Stagger is 50 ms per item (the 40–70 ms range), with a cap of 6 items. Rises use 8 dp of travel.
- Gesture-driven motion starts the spring with the release velocity.
- Colour can still change with timing, at 120 ms on the standard curve. Where possible, interpolate it from the spring's progress.
- Linear motion is allowed only for spinners.
- With reduced motion on, every value jumps to its end state and loops stop.

Current values for comparison:
- `fluidSpring` is ω 16.1, ζ 0.81 (~1.3 %).
- `springs.morph` is ω 15, ζ 0.84 (~0.8 %). Both are below the 2–6 % overshoot target.

### Inventory

| Moment | File and current behaviour | Verdict | Target |
| --- | --- | --- | --- |
| Drawer open/close | `react-native-drawer-layout` `toggleDrawer`: withTiming 240 ms, bezier; fling velocity ignored. Scrim 0.4 follows progress | Fix (issue 4) | `surface` / `surfaceClose` with velocity, overshoot clamped at the edge; scrim stays bound |
| Section change via drawer | Drawer screens swap at once under the closing drawer | OK once issue 1 is fixed | Keep the swap; the title and layout must not shift |
| Stack push (installment payments) | `slide_from_right`, native | OK | Keep (Android standard, back gesture works) |
| Assistant open/close | `slide_from_bottom`, native stack; second AI bar instance | Fix (issue 8) | AI bar fixed; thread rises from the bar with `surface`, header +50 ms; close reverses with `surfaceClose` |
| Bottom sheet open/close | `bottom-sheet.tsx`: timing 240 ms bezier | Fix (issue 2) | `surface` / `surfaceClose`, release velocity |
| Sheet scrim | `CustomBackdrop`: FadeIn/FadeOut 240, not bound to position | Fix (issue 2) | Opacity interpolated from `animatedIndex` [-1 → 0] to [0 → 0.5] |
| Sheet form blocks (date, category, count, reminder) | `use-form-motion.ts`: FadeIn 200, FadeOut 120, LinearTransition 200 | Fix (issue 2) | Grow from the opening control (scaleY / height with `morph`), siblings `LinearTransition.springify()` with `morph`; exit with `settle` |
| Category field chevron | `installment-category-field.tsx`: withTiming 200 | Minor | `indicator` spring, same as `ExpandChevron` |
| Keyboard with forms | `react-native-keyboard-controller` + sheet footer slide | OK | Keep; the footer follows keyboard progress |
| AI bar mode swap (speak / type / record) | `ai-dock-slot.tsx` frame springs (`fluidSpring`); `ai-dock-swap.tsx` content FadeIn 200 + 70 delay / FadeOut 110 | Mostly OK | Frame uses `morph`; content crossfade is acceptable inside a morphing frame; add a 6 dp rise to the incoming content |
| AI bar example phrases | `ai-speak-content.tsx`: FadeInDown 260 / FadeOutUp 200 loop; no reduced-motion check | Fix (minor) | Rise 8 dp with `settle`; stop when reduced motion is on; no truncation |
| Voice glow / live status | `voice-glow.tsx` breathe 1800 ms sine loop; FadeIn 420 / FadeOut 260 | OK (decorative loop, respects reduced motion) | Keep; enter with the recording bar, not on its own fade |
| Voice recording bar | `voice-recording-bar.tsx` FadeInDown 260 / FadeOutDown 160 | Minor | Morph out of the AI bar frame (`morph`), no separate slide |
| Thinking spinner | `ai-thinking-content.tsx` linear 1600 ms loop | OK | Keep (linear is correct for rotation) |
| Chat messages | `rise-in.ts`: timing 200, fade + rise | Minor | Rise 8 dp with `morph`; opacity follows progress (first 40 %) |
| Artifact cards, rows, charts | `artifact-motion.ts`, `artifact-rows.tsx`: delayed timing + `springs.morph` scale; chart draw-in timing | Mostly OK | Switch timings to `morph`; keep the stagger, cap 6 |
| Draft error shake | `draft-action-error.tsx` timed sequence | OK | Keep |
| Ledger filter chips | `Chip`: colour changes at once; no indicator | Fix (issue 6) | Shared sliding pill with `indicator`; label colour follows the pill |
| Loans / Installments status chips | Same as above; `LoanList` is re-keyed on status, so the list remounts | Fix | Sliding pill; list items rise 8 dp with a 50 ms stagger (cap 6) on filter change |
| Ledger search open/close | `ledger-toolbar.tsx` + `ledger-search-morph.tsx`: `fluidSpring` morph | Good | Retune to `morph` |
| Segmented control | `segmented-control.tsx`: withTiming 120 | Fix (issue 6) | `indicator` spring + label colour interpolation |
| Ledger row expand | `ledger-row-details.tsx`: FadeIn 120, no height, no exit | Fix (issue 3) | `ExpandableCard`, `morph` open / `settle` close, 50 ms stagger |
| Loans / Installments row expand | `expandable.tsx`: one spring (morph ω 15 ζ 0.84 / settle) for height, surface, chevron and stagger | Good | Keep; retune to `morph` ζ 0.76; fix the 16 dp gutter (issue 1) |
| Month change (Ledger) | Title text and list swap at once | Minor | List rises 8 dp with a 50 ms stagger (cap 6); title digits slide in the direction of the change with `indicator` |
| Progress meters | `meter.tsx`: no animation; `progress-bar.tsx`: timing | Fix (issue 10) | Fill width springs with `morph` from the old value to the new value |
| Ledger spend bar | `ledger-spend-bar.tsx`: `fluidSpring` scaleX | Good | Retune to `morph` |
| Button press | `button.tsx`: timing 80 ms to scale 0.98 and back | Minor | `press` spring in to 0.97, out to 1.0 (spring release gives the follow-through) |
| Installment counter | `installment-counter.tsx`: digit slide timing + press spring | Good | Digit slide with `indicator` |
| Confirm dialog | `confirm-dialog.tsx`: scrim FadeIn + ZoomIn from 0.94, timing | Minor | Card scale 0.94 → 1 with `morph`; scrim bound to the same progress; exit with `settle` |
| Toasts | `react-native-flash-message`, top, library timing slide | Fix (issue 9) | Bottom snackbar from the AI bar edge, `morph` in, `settle` out, swipe to dismiss |
| Offline banner | `offline-banner.tsx`: appears with no motion | Minor | Pushes content down with `morph` |
| Receipt scanning pulse | `receipt-scanning-overlay.tsx`: opacity loop 800 ms, no easing | Minor | Sine easing; stop when reduced motion is on |

---

## 4. Implementation order (small shippable batches)

Each batch is one commit. It must pass on the device (rn-tester) before the next one starts.

1. Tokens only (rn-ui-designer)
   - Type tokens and line heights in `src/global.css` (section 2).
   - New motion tokens in `src/lib/theme/motion.ts`: replace `fluidSpring` and `springs`, and keep the old export names as aliases for one batch.
   - Font-scale caps for title, stat, display and caption in `src/components/ui/text.tsx`.
   - Update design.md §4 and §5 to match.
   - Visual change: whole-app text tightens; no layout code changes.
2. Shared component sizes (rn-ui-designer)
   - `stat-tile.tsx`: fixed 64 dp, `stat` token, no `fontSize` prop. Simplify `ledger-stats.tsx` to use only the stacking rule.
   - `chip.tsx` and `ledger-toolbar.tsx`: one 32 dp chip.
   - `section-top-bar.tsx` and `month-switcher.tsx`: one title slot, weight 600.
   - `ledger-row.tsx`: `ToneTile`.
   - `drawer-item.tsx` and `drawer-content.tsx`: 16 dp inset, 48 dp rows.
   - `button.tsx`: 48 dp default, `press` spring.
   - `add-transaction-button.tsx`: 48 dp.
3. Segmented control and filter pill (rn-ui-designer)
   - `segmented-control.tsx`: dark-mode colours, `indicator` spring, label colour interpolation.
   - Shared sliding-pill filter row for `ledger-toolbar.tsx`, `loan-status-filter.tsx` and `installment-status-filter.tsx`.
4. Ledger row expand (rn-ui-designer)
   - `expandable.tsx`: gutter fix, `morph` retune.
   - `ledger-row.tsx`, `ledger-row-details.tsx`, `transaction-list.tsx`: move to `ExpandableCard`.
   - `transaction-list.tsx`: footer padding above the AI bar.
5. Bottom sheet physics (rn-engineer for the Gorhom configuration, rn-ui-designer for the header)
   - `bottom-sheet.tsx`: spring configs with velocity, scrim bound to `animatedIndex`, left-aligned header 56 dp, grabber 32 dp.
   - `sheet-footer.tsx`: one floating variant.
6. Form grammar and in-sheet motion (rn-ui-designer)
   - `use-form-motion.ts`: springified layout, grow-from-source entering.
   - `loan-form-fields.tsx`, `loan-date-row.tsx`, `repayment-sheet.tsx`, `installment-form-fields.tsx`, `installment-count-field.tsx`, `installment-category-field.tsx`, `installment-reminder-field.tsx`, `form-row.tsx`: stacked inputs, one date pill, "Not set" stepper state.
7. Drawer spring (rn-engineer)
   - `patch-package` for `react-native-drawer-layout` `toggleDrawer` (spring with release velocity, overshoot clamped).
   - Remove `DRAWER_ANIMATION_DURATION`.
   - Check that the back gesture and the edge swipe still work.
8. Feedback surfaces (rn-ui-designer)
   - Themed bottom snackbar replacing the flash-message look (`src/app/_layout.tsx` provider, `components/ui/utils.tsx`, all `showMessage` call sites keep their API).
   - `meter.tsx`: neutral track, meaning colours, spring fill.
   - `offline-banner.tsx`: push-down motion.
   - `confirm-dialog.tsx`: spring.
9. Assistant continuity (rn-ux-planner decides first, then rn-engineer for navigation and rn-ui-designer for the entrance)
   - Sheet vs full page.
   - One persistent AI bar.
   - Entrance and exit anchored to the bar.
   - Header title "Assistant" with the chat title as meta.
   - Files: `src/app/_layout.tsx`, `src/app/assistant.tsx`, `features/assistant/components/ai-bar.tsx`, `assistant-header.tsx`.
10. Polish (rn-ui-designer)
    - AI bar 56 dp and the phrase loop (`ai-bar.tsx`, `ai-speak-content.tsx`).
    - Nav bar background on Settings and Credits.
    - Credits chart and tile labels (`credits-usage.tsx`, `credits-balance.tsx` → `display` token).
    - Installments totals strip.
    - Settings switch.
    - Month-change motion.

## Open questions

- Assistant: should it become the 60 % bottom sheet that design.md describes, or stay a full page with a custom entrance from the AI bar? The full page gives more room for artifacts. The sheet keeps the ledger visible behind it. Batch 9 cannot start until this is chosen.

## Developer decisions (4 Dec 2026)

- Assistant: stays a full page, but it grows out of the AI bar on a spring and shrinks back into it on close. No bottom sheet.
- Forms keep the label-left / control-right rows (FormRow) for amount, counters and dates. Do not move them back to stacked labels (batch 6 changes motion only).
- Installments has no totals card or strip. It was removed on purpose.
