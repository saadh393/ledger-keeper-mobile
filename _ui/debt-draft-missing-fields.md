# Debt draft · missing fields — Android spec (approved: A, "Fill the sentence")

Approved on 2026-12-05. Prototype: `_ui/debt-draft-missing-fields.html` (phone 1 is live, phones 2–9 freeze each state). Build it exactly like the prototype. If the prototype and this file disagree, the prototype wins for looks and motion, and this file wins for logic.

Scope: the `debt-draft` artifact with `operation: 'open'`, in the `draft` status. Repayment (`operation: 'repay'`) has its own design file. Rules shared by all artifacts are in `_ui/DESIGN_SYSTEM.md`.

## 1. What changes

| Today (`DebtDraftOpenFields`) | New |
| --- | --- |
| Six stacked fields with the same weight | One sentence: "I [lent] [৳5,000] to [Rahim]" |
| Missing = yellow border only | Missing = dashed yellow slot with a question ("who?") + counter "3 left" |
| Save greyed out, no reason | Save always tappable. With gaps: missing slots shake, the tray opens on the first gap |
| Date, due date, note always visible | Small chips under the sentence. Note opens in the tray |
| Label "Complete this loan" | Same label + counter pill in the header |

The data model, API, `toDebtDraftValues`, `toDebtDraftConfirmInput`, `useDraftAction` and `suggestCounterparties` do not change.

## 2. Anatomy

```
ArtifactCard (testID debt-draft, tone warning, icon HandCoins)
├─ header: tile · "Complete this loan" · CountPill ("3 left" | "Ready")
├─ body
│  ├─ Sentence:  I  [Slot dir]  [Slot amount]  prep  [Slot person]
│  ├─ Tray (height springs open/closed; one editor at a time)
│  │   dir | amount | person | note
│  └─ DetailChips: [📅 Today ▾]  [+ Due date | 🕒 Due 20 Dec ✕]  [+ Note | ✎ Note]
└─ footer: Discard (ghost) · Save loan (primary, "soft off" while gaps)
```

### New files

| File | Owns |
| --- | --- |
| `assistant/components/artifacts/debt-draft-sentence.tsx` | Sentence row with three `SentenceSlot`s and the preposition |
| `assistant/components/artifacts/sentence-slot.tsx` | One pressable slot (states: empty, filled, active) |
| `assistant/components/artifacts/debt-draft-tray.tsx` | Tray container + the four editors |
| `assistant/components/artifacts/debt-draft-detail-chips.tsx` | Date, due date, note chips |
| `assistant/utils/debt-draft-slots.ts` | Pure helpers: `missingSlots(values)`, `nextMissingSlot(values)` + tests |

`debt-draft-open-fields.tsx` is replaced by the sentence + tray + chips. `DraftDateChip` (in `draft-date-field.tsx`) is reused for the date chip. The due chip reuses the same `DraftDateSheet` with `allowFuture`.

## 3. Sentence

- Layout: `flex-row flex-wrap items-center`, gap 4 horizontal, 6 vertical. Text "I" and the preposition use 20 / 28, weight 500, `ink-700` (the `hero` size with weight 500).
- Order: `I` · dir slot · amount slot · prep · person slot.
- Preposition: `lent` → "to", `borrowed` → "from", none → "to / from" in `ink-500` at 16 sp.

### SentenceSlot

| State | Background | Border 1.5 dp | Text |
| --- | --- | --- | --- |
| filled | `paper-100` (not `paper-200`: in light mode that equals the card colour) | transparent | `ink-900`, 20 sp, weight 600 |
| empty (missing) | `wheat-200` | dashed, `wheat-700` at 55 % | `wheat-700`, weight 500 |
| active (editor open) | `selected` | solid `accent` | `on-selected` |

- Size: min height 34, padding x 10, radius 12. Hit slop to reach 44 dp.
- Text per slot:
  - dir: "lent" / "borrowed" / placeholder "lent / borrowed"
  - amount: `formatCurrency(amount)` / placeholder "৳ how much" (use `currencySymbol(currency)`)
  - person: trimmed name / placeholder "who?"
- Amount uses `tabular-nums`.
- Tap: opens that slot's editor; tap the active slot again closes the tray.
- a11y: `accessibilityRole="button"`, label "Direction, not set" / "Amount, 5,000 taka" / "Person, Rahim", hint "Edit".

## 4. Tray

- Container: `paper-100`, radius 16, padding 12, margin bottom 12. Clips its content (`overflow: hidden`).
- Each editor starts with a caption: 12 / 16, weight 600, `ink-500`, letter spacing 0.02, uppercase in English only (Bangla keeps case).
- Only one editor is open. `active: 'dir' | 'amount' | 'person' | 'note' | null` lives in the artifact component (local state, not persisted).

| Editor | Caption | Content | Done when |
| --- | --- | --- | --- |
| dir | "Which way did the money go?" | 2-column grid of options. Option: radius 14, padding 12, `paper-200`; 28 dp round icon (`ArrowUpRight` / `ArrowDownLeft`), title 15/20 600, sub 12/16 `ink-500` ("They pay me back" / "I pay them back"). Selected: `selected` fill, `accent` 1.5 dp border, icon circle `accent` with `on-accent` icon | Tap an option → auto-advance after 220 ms |
| amount | "How much?" | Row: currency symbol 24 sp 600 `ink-500` · borderless input 24/32 600 `tabular-nums`, `decimal-pad` · tonal "Next" button (sm) | Next or keyboard submit with amount > 0 |
| person | "Who did you lend to?" / "Who did you borrow from?" | Row: `Input` (`personPlaceholder`, max 100) · tonal "Next". Below: suggestion `Chip`s from `suggestCounterparties` — label = name, secondary text "৳3,000 open" | Next/submit with a non-empty name, or tap a chip (fills and advances) |
| note | "Note" | Multiline `Input` (2 lines, max 500, placeholder "What was it for?") · tonal "Done" right-aligned | Done closes the tray |

- Auto-advance: after an editor is done, open `nextMissingSlot(values)` (order dir → amount → person). If nothing is missing, close the tray.
- Next with an invalid value: shake the tray page (do not advance).
- Focus: when the amount, person or note editor opens, focus its input after 120 ms. Keep the keyboard open between amount and person (move focus, do not blur).
- First render: card rises in, then after 450 ms the tray opens on the first missing slot. If nothing is missing, it stays closed. Do not auto-open when restoring after Undo, or when the card is not the newest message.

## 5. Header counter

- Pill: height 24, padding x 10, radius full, 12 sp 600.
- Gaps: `wheat-200` / `wheat-700`, text "{{count}} left". None: `forest-100` / `forest-500`, text "Ready". Colours cross-fade 160 ms.
- Text change uses the text swap (section 8).

## 6. Detail chips

Row under the tray, `flex-wrap`, gap 8, padding bottom 8. Use `Chip` (32 dp, hit slop to 48).

| Chip | Unset | Set |
| --- | --- | --- |
| Date | Always set. `CalendarDays` + "Today" / "Yesterday" / "5 Dec" + `ChevronDown`. Opens the date sheet (no future) | — |
| Due date | `Plus` + "Due date". Opens the date sheet (`allowFuture`, min = date) | `selected` chip: `Clock` + "Due 20 Dec" + 22 dp `X` button that clears it |
| Note | `Plus` + "Note". Opens the note editor in the tray | `selected` chip: `Pencil` + "Note" |

## 7. Footer and actions

- Discard: ghost button, as today (`action.run({ type: 'dismiss' })`).
- Save loan: primary button.
  - Gaps: "soft off" look — fill `ink-900` at 9 % alpha, text `ink-500`, `accessibilityState={{ disabled: true }}` but still pressable.
  - Press with gaps: every missing slot shakes, the tray opens on the first missing slot, haptic `Notification.Warning`. No save call.
  - When the last gap is filled: Save pops once (scale 0.94 → 1 on `pop`) and turns `accent`.
  - Press when ready: `action.run({ type: 'confirm-debt', input })`. Spinner + "Saving…", both buttons disabled.
- Error: keep `DraftActionError` above the buttons, unchanged.

## 8. Motion (map the prototype to Reanimated)

Add one token to `src/lib/theme/motion.ts`: `pop: spring(20, 0.55)` (~12 % overshoot, for one-off emphasis only). All others exist.

| Moment | Prototype | Reanimated |
| --- | --- | --- |
| Card enter | rise 12 + scale 0.98 + blur 2 | existing message rise; no change |
| Tray open / close / editor height change | height on `morph` | `layout={springLayout(motion.morph)}` on the tray container; children `overflow: hidden` |
| Editor swap (slot → slot) | new page from x ±24 (direction = slot order), fade 240 ms | `entering`: translateX ±24 → 0 on `motion.morph`, opacity 0 → 1 `withTiming(240, standardEasing)`. Old editor leaves with `FadeOut.duration(120)` (no travel) |
| First tray open (from closed) | page from y −6 | translateY −6 → 0 on `motion.morph` |
| Slot / prep / counter / label text swap | out: 120 ms up 4 + fade; in: from 4 below on `indicator` | `ArtifactStatusFade` keyed by the text with `distance={artifactMotion.swapRise}` (exists). Never while typing: amount and person slots update without animation |
| Slot colour (empty → filled → active) | 160 ms colour | `withTiming(colorMs, standardEasing)` on background and border, or interpolate from a 0/1 shared value |
| Counter colour | 160 ms | same |
| Press (slot, option, chip, button) | scale 0.97 on `press` | existing pressable scale |
| Save becomes ready | scale 0.94 → 1 on `pop` | `withSequence(withTiming(0.94, 0), withSpring(1, motion.pop))` |
| Shake (gap or invalid Next) | 0, −6, 5, −4, 2, 0 px in 380 ms | `artifactMotion.shake` values, on each missing slot |
| Due chip appears | scale 0.94 + fade | `entering` scale 0.94 → 1 on `motion.indicator` + fade 200 ms |
| Saved | tile icon swap (blur, scale 0.6 → 1 with −20°), label swap, body crossfade, height on `morph` | `successPop` (exists) for the tile, `ArtifactStatusFade` for label and body, `springLayout(motion.morph)` for height |
| Discarded | same as saved, tile muted | `DraftDiscardedCard` (exists) inside `ArtifactStatusFade` |

Reduced motion: no translate, scale, shake or pop. Keep colour changes and fades at 0–120 ms. The tray still opens (instantly).

## 9. Outcome states

- Saved: tile `forest` + check, label "Loan saved", body one line "You lent **৳5,000** to **Rahim**" (16/24, values 600), meta line 12/16 `ink-500`: "Today · Due 20 Dec · “note”". See open question 1.
- Discarded: as today (`DraftDiscardedCard`: name, "Discarded. Nothing was saved.", Undo). Undo restores the filled values and does not auto-open the tray.

## 10. Copy (new i18n keys, `assistant.debtDraft.*`, en + bn)

| Key | English |
| --- | --- |
| `left` | "{{count}} left" |
| `ready` | "Ready" |
| `slotDirection` | "lent / borrowed" |
| `slotAmount` | "{{symbol}} how much" |
| `slotPerson` | "who?" |
| `prepTo` / `prepFrom` / `prepEither` | "to" / "from" / "to / from" |
| `sentenceStart` | "I" |
| `whichWay` | "Which way did the money go?" |
| `lentSub` / `borrowedSub` | "They pay me back" / "I pay them back" |
| `howMuch` | "How much?" |
| `whoLent` / `whoBorrowed` | "Who did you lend to?" / "Who did you borrow from?" |
| `openAmount` | "{{amount}} open" |
| `next` / `done` | "Next" / "Done" |
| `notePlaceholder` | "What was it for?" |
| `addDueDate` / `dueOn` | "Due date" / "Due {{date}}" |
| `addNote` / `note` | "Note" / "Note" |
| `saveLoan` | "Save loan" |
| `savedTitle` | "Loan saved" |
| `savedLent` / `savedBorrowed` | "You lent {{amount}} to {{name}}" / "You borrowed {{amount}} from {{name}}" |

Bangla word order differs. Build the sentence from one translated template with slot markers (for example `"{{dir}} {{amount}} {{prep}} {{person}}"` in English and the Bangla order in `bn.json`), not by joining English pieces.

## 11. testIDs

`debt-draft`, `debt-draft-count`, `debt-draft-slot-{dir|amount|person}`, `debt-draft-tray`, `debt-draft-direction-{lent|borrowed}`, `debt-draft-amount`, `debt-draft-person`, `debt-draft-person-suggestions`, `debt-draft-next`, `debt-draft-note`, `debt-draft-date`, `debt-draft-due-date`, `debt-draft-due-date-clear`, `debt-draft-note-chip`, `debt-draft-discard`, `debt-draft-save`. Keep the old IDs where the element still exists so current tests keep working.

## 12. Edge cases

- Long names: the person slot wraps to its own line; text truncates at 1 line with ellipsis at ~70 % card width. Full name in the a11y label.
- Big amounts (৳1,00,00,000): slot can take the full line; never shrink the font.
- 200 % font scale: the sentence wraps per slot; slots never overlap. Tray options stack to 1 column below 320 dp content width.
- AI filled some fields: the counter shows the real count; the tray opens on the first missing one.
- Nothing missing on arrival: counter "Ready", tray closed, Save is primary.
- `saving` status from the server: show the saving footer, lock slots and chips.
- Offline / save error: `DraftActionError` with Retry; values stay.
- Keyboard: the tray stays above the keyboard (existing keyboard-aware sheet scroll). Submit on the amount keyboard = Next.
- Bangla digits: format with the current locale, as `formatCurrency` already does.

## 13. Open questions (answer before building)

1. Saved state: the prototype shows a one-line summary. The app today swaps to `DebtArtifact` (with "View in loans"). Keep `DebtArtifact`, or use the summary line plus a "View in loans" link?
2. Haptics: use `expo-haptics` (already in the app for draft actions) for the warning on Save with gaps?
