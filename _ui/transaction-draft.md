# Transaction draft — Android spec (approved: B, "Sentence + row preview")

Approved on 2026-12-05. Prototype: `_ui/transaction-draft.html`. Phone 1 is live: the "AI got" switch changes the fixture. Phones 2–10 freeze each state. Build it exactly like the prototype. If the prototype and this file disagree, the prototype wins for looks and motion, and this file wins for logic.

Scope: the `transaction-draft` artifact in all three statuses (`draft`, `saved`, `dismissed`). It reuses the sentence pattern from `_ui/debt-draft-missing-fields.md`: `SentenceSlot`, the tray, the counter pill, the date chip, the footer rules, the motion map and the `pop` token. Read that file first. This file covers only what is new.

The data model, API, `useDraftAction`, `toDraftValues` and `toDraftConfirmInput` do not change.

## 1. What changes

| Today (`DraftEditorCard`) | New |
| --- | --- |
| Kind chips, Title, Category dropdown, Amount and Date stacked with the same weight | One sentence: "[Spent] [৳320] on [Lunch], under [Food]" |
| Category hides in a bottom-sheet dropdown | Category = chips in the tray, one tap |
| Gaps = yellow border only. Save greyed out with no reason | Dashed slots with a short question + counter "3 left". Save always pressable, shakes the gaps |
| Label "Add the amount to save this" / "Review and confirm" | Label "New expense" / "New income" / "New entry" + counter pill |
| Nothing shows what will be saved | Live preview: the ledger row it becomes ("Will be saved as") |
| Saved = a different card (`DraftSavedCard`) | Saved = the same card. Everything folds away around the preview row, which stays |
| Light mode: kind track invisible (`paper-200` on a `paper-200` card) | Gone with the kind chips |

## 2. Anatomy

```
ArtifactCard (testID draft-editor, tone warning, icon Pencil)
├─ header: tile · label ("New expense" | "New income" | "New entry") · CountPill ("N left" | "Ready")
├─ body
│  ├─ Sentence:  [Slot kind] [Slot amount] prep [Slot title] ", under" [Slot category]
│  ├─ Original line (only when data.original): Info 14 + "Converted from $12.00"
│  ├─ Tray (one editor at a time): kind | amount | title | category
│  ├─ Caption "WILL BE SAVED AS"
│  ├─ Preview: paper-100 box, radius 16, padding x 14 → LedgerRow (not pressable)
│  └─ DetailChips: [📅 Today ▾]
└─ footer: Discard (ghost) · Save (primary, soft-off while gaps)
```

### Files

| File | Change |
| --- | --- |
| `draft-editor-card.tsx` | New layout above. Keeps `useDraftAction`, the error row and the pending rules |
| `transaction-draft-sentence.tsx` (new) | Sentence with four `SentenceSlot`s, preposition and ", under" |
| `transaction-draft-tray.tsx` (new) | The four editors (section 5). Uses the shared tray container from the loan card |
| `transaction-draft-preview.tsx` (new) | Caption + box + `LedgerRow` built from the current values (section 6) |
| `utils/transaction-draft-slots.ts` (new) | Pure: `missingSlots(values)`, `nextMissingSlot(values)`, `toPreviewTransaction(data, values)` + tests |
| `draft-kind-toggle.tsx` | Deleted (the kind tray replaces it). Check other users first |
| `draft-saved-card.tsx` | Becomes the closed card (section 8) for history render |
| `transaction-draft-artifact.tsx` | Keeps the status switch. Draft → saved is an in-place change, not an `ArtifactStatusFade` swap (section 8) |

## 3. Sentence

- Layout and type: same as the loan card (20 / 28, weight 500, `ink-700` for words between slots; flex-wrap).
- Keep the title slot and ", under" together (one non-breaking group), so a line never starts with a comma.
- Gap order: `kind` → `amount` → `title` → `category`. This is also the tray order.

| Slot | Filled | Empty (placeholder) |
| --- | --- | --- |
| kind | "Spent" (expense) / "Got" (income) | "spent / got" |
| amount | `formatCurrency(amount)` | "৳ how much" (currency symbol from the user's currency) |
| title | trimmed title, 1 line, ellipsis at 60 % of the card width | "what?" |
| category | category name | "category?" |

- Preposition after the amount: expense "on", income "from", none "on / from" (16 sp, `ink-500`).
- A slot is "empty" when its value is missing, not only when the AI listed it in `data.missing`.

## 4. Header

- Label: "New expense" / "New income" / "New entry" (kind unknown). Text swap when the kind changes.
- Counter: as the loan card ("3 left" `wheat` → "Ready" `forest`).

## 5. Tray editors

Auto-open 450 ms after the card arrives, on the first gap. If there is no gap, the tray stays closed.

| Editor | Caption | Content | Done when |
| --- | --- | --- | --- |
| kind | "WAS THIS MONEY OUT OR IN?" | Two option tiles (same as the loan dir tiles): `ArrowUpRight` "Spent" / sub "Expense"; `ArrowDownLeft` "Got" / sub "Income" | Tap → advance after 220 ms |
| amount | "HOW MUCH?" | Loan amount row (symbol, big `decimal-pad` input, tonal "Next"). With `data.original`: under the row, Info 14 + "Converted from $12.00. Change it if your bank charged more." (12 / 16 `ink-500`) | Next / submit with amount > 0, else shake the tray page |
| title | "WHAT WAS IT?" | `Input` (placeholder "Lunch, rent, salary…", max 200) + tonal "Next" | Next / submit with a non-empty title, else shake |
| category | "WHICH CATEGORY?" | Wrapping chips, min height 40, 14 sp, with `getCategoryIcon(name)` 16. Selected chip = `selected` fill. List = `names(kind)` from today's code (plus the current value). More than 3 rows: scroll inside the tray (max height 236) | Tap → advance after 240 ms |

- Changing the kind clears the category when it is not in the new kind's list (today's `setKind` rule). The category slot turns empty again and the counter goes up.
- Focus the input 120 ms after the tray opens (amount, title).

## 6. Row preview

- Caption: 11 / 14, 600, letter spacing 0.04, uppercase, `ink-500`, margin bottom 6: "Will be saved as".
- Box: `paper-100`, radius 16, padding x 14, margin bottom 12. Inside: the real `LedgerRow` look (40 dp `ToneTile`, title 15 / 20 600, meta 12 / 16 `ink-500`, amount 16 / 24 600 tabular). Not pressable, no menu.
- Values come from `toPreviewTransaction(data, values)`:

| Part | Value | Empty |
| --- | --- | --- |
| Tile tone | `kind` (clay / forest) | `wheat` (warning) when kind is null |
| Tile icon | `getCategoryIcon(category)` | Tag icon |
| Title | trimmed title | "What was it?" in `ink-500`, weight 500 |
| Meta | `{category} · {date}` (today's meta format) | "No category · Today" |
| Amount | `formatRowAmount` (− for expense, + for income) in clay / forest | "—" in `ink-500` |

- Updates: while typing (amount, title) set the text without animation. A change from a tap (kind, category, date) uses the text swap. A new category swaps the tile icon: old icon fades and scales to 0.6 in 150 ms, new icon scales 0.6 → 1 on `pop` and fades in 200 ms. Tile and amount colours change in 160 ms.

## 7. Footer

Same as the loan card: Discard (ghost) · Save (primary). "Soft off" while there are gaps. With gaps, Save shakes the empty slots and opens the tray on the first one. When the last gap fills, Save pops once. Saving: spinner + "Saving…", both buttons locked.

## 8. Outcome

### Saved (draft → saved in this session)

One card, no swap:

1. Counter leaves. Tile: `successPop` to a green check (`forest`). Label text swap to "Expense saved" / "Income saved".
2. In one height spring (`morph`): sentence, original line, tray, caption, date chip and footer are removed. The preview box loses its fill (`paper-100` → transparent, 600 ms) and its padding goes to the card padding (16).
3. The row is now the real `ArtifactTransactionRow` (expand, copy, delete menu). Swap the preview row for it with no visible change: same layout, same values.

### Saved (history: first render with `status: 'saved'`)

The same closed card with no animation: check tile, "Expense saved" / "Income saved", `ArtifactTransactionRow`. Deleted row → `ArtifactDeletedRow` as today.

### Discarded

As the loan card (`_ui/debt-draft-missing-fields.md`, section 9): collapse to one line "Discarded. Nothing was saved." + Undo. The label shows the title (or "Transaction"), the tile goes muted. Undo restores the draft with the values as they were.

## 9. Motion

Same map as the loan card, section 8. Specific to this card:

| Moment | Reanimated |
| --- | --- |
| Preview tile colour, amount colour | `withTiming(160, ease)` on the colour |
| Preview tile icon swap | exit: opacity + scale 0.6, 150 ms; enter: scale 0.6 → 1 on `motion.pop`, opacity 200 ms |
| Preview texts (tap changes) | `ArtifactStatusFade`-style text swap |
| Saved fold | `springLayout(motion.morph)` on the card; box fill `withTiming(600)` |

## 10. Copy (en + bn, `assistant.draft.*`)

Keep: `discard`, `discarding`, `save`, `saving`, `discarded`, `undo`, `restoring`, `untitled`, `original`, `errors.*`.
New: `newExpense` ("New expense"), `newIncome` ("New income"), `newEntry` ("New entry"), `left` ("{{count}} left"), `ready` ("Ready"), `spent` ("Spent"), `got` ("Got"), `kindSlot` ("spent / got"), `amountSlot` ("{{symbol}} how much"), `titleSlot` ("what?"), `categorySlot` ("category?"), `on` ("on"), `from` ("from"), `onFrom` ("on / from"), `under` (", under"), `askKind` ("Was this money out or in?"), `askAmount` ("How much?"), `askTitle` ("What was it?"), `askCategory` ("Which category?"), `titleHint` ("Lunch, rent, salary…"), `next` ("Next"), `originalHint` ("Converted from {{original}}. Change it if your bank charged more."), `willSaveAs` ("Will be saved as"), `noCategory` ("No category"), `expenseSaved` ("Expense saved"), `incomeSaved` ("Income saved").
Remove when unused: `addAmount`, `review`, `title`, `titlePlaceholder`, `category`, `categoryPlaceholder`, `amount`, `date`.

Bangla: build the sentence from one translated template per kind with slot markers (word order differs), as in the repayment spec.

## 11. testIDs

Keep: `draft-editor`, `draft-save`, `draft-discard`, `draft-saved`, `draft-discarded`, `draft-undo`, `draft-error`, `draft-retry`, `draft-original`, `draft-amount` (the tray input), `draft-title` (the tray input), `draft-date`.
New: `draft-count`, `draft-slot-{kind|amount|title|category}`, `draft-tray`, `draft-kind-{expense|income}`, `draft-category-{name}`, `draft-preview`.
Gone: `draft-kind` (chips), `draft-category` (dropdown), `draft-kind-missing`.

## 12. Edge cases

- Kind unknown: the category chips show all categories (`data.categories`). Picking a category does not set the kind.
- AI category not in the list: it stays as a chip (today's rule adds the current value).
- Very long title: 1 line with ellipsis in the slot and the row; the full text is in the a11y label.
- Big amounts (৳12,50,000.50): the amount slot may take its own line; the row amount never wraps (`shrink-0`).
- Foreign currency: the amount is already in the user's currency. The original line is information only.
- Date: same chip and sheet as the loan card, no future dates.
- Two drafts in a row: only the newest auto-opens its tray.
- Save fails: footer error row as today, buttons unlock, values stay.

## 13. Open questions

1. Income verb: "Got" (short, used in the prototype) or "Received"?
2. Haptic on Save with gaps (same question as the loan card).
