# Clarification — Android spec (approved: A, "One blank in the sentence")

Approved on 2026-12-05. Prototype: `_ui/clarification.html` (phones 1–4 are live, one per control type; phones 5–8 freeze the shared states). Build it exactly like the prototype. If the prototype and this file disagree, the prototype wins for looks and motion, and this file wins for logic.

Scope: the `clarification` artifact, all four control types (`amount`, `text`, `toggle`, `select`) and both states (`pending`, `answered`). It reuses the sentence pattern from `_ui/debt-draft-missing-fields.md`: `SentenceSlot`, the tray, the counter pill, the motion map and the `pop` token. Read that file first. This file covers only what is new.

The data model, `useSendMessage`, `findClarificationAnswer` and `formatClarificationAnswer` do not change. Answering still sends the value as a chat message.

## 1. What changes

| Today | New |
| --- | --- |
| Question, summary, input and chips stacked with the same weight | One sentence: summary + one blank ("Lunch at Star Kabab [৳ how much]") |
| Toggle = two small chips; select = dropdown sheet | Toggle = two big buttons; select = radio rows in the tray. One tap answers |
| Answered swaps to a different, flat row | Same card, closed: green check, "Answered", the blank keeps the answer |
| No sending state | Counter "Sending", spinner in Send, tray locked |

## 2. Anatomy

```
ArtifactCard (testID clarification-artifact, tone warning, icon Sparkles)
├─ header: tile · "Needs one more detail" · CountPill ("1 left" | "Ready" | "Sending")
└─ body
   ├─ Sentence:  {context}  [Slot answer]
   └─ Tray (open on arrival after 450 ms): caption + editor for control.type
```

No footer. Sending happens from the tray (Send button, chip, option or row).

- `context` = `data.summary` when not empty, else `data.question`.
- Tray caption = `data.question` (uppercase in English) only when there is a summary. Without a summary the question is already the sentence, so the caption is dropped.

### Files

| File | Change |
| --- | --- |
| `clarification-artifact.tsx` | New layout: `ArtifactCard` + sentence + tray. Keeps the credit and sending logic |
| `clarification-control.tsx` | Becomes the tray editor: one branch per type (section 4) |
| `clarification-input.tsx` | Replaced by the tray field row (amount uses the big borderless input; text uses `Input`) |
| `clarification-answered.tsx` | Deleted. Answered is the same card in its closed state (section 6) |
| `clarification-chips.tsx` | Kept for amount/text suggestions |
| `debt-draft` components | Reuse `SentenceSlot` and the tray container from the loan card. Do not copy them |

## 3. The blank (slot)

Same `SentenceSlot` as the loan card (states: empty, filled, active; filled uses `paper-100`).

| Type | Placeholder (empty) | Filled text |
| --- | --- | --- |
| amount | `control.placeholder` is for the field, the slot shows "{{symbol}} how much" | `formatCurrency` |
| text | "your answer" | the typed text, or the suggestion's label |
| toggle | option labels joined, lower case: "income / expense" | option label |
| select | "choose one" | option label |

- The slot updates live while typing, without animation. A tap on a chip / option / row fills it with the text swap.
- Long answers wrap to their own line and truncate at 2 lines; the full value is in the a11y label.
- Tap the slot: open / close the tray (same as the loan card).

## 4. Tray editors

| Type | Editor | Sends when |
| --- | --- | --- |
| amount | Row: currency symbol 24 sp 600 `ink-500` · big borderless `decimal-pad` input 24/32 600 `tabular-nums` (placeholder `control.placeholder` or "0") · tonal "Send" (min width 64, disabled until > 0). Below: `ClarificationChips` with `formatCurrency(suggestion)` | Send, keyboard submit, or a chip |
| text | Row: `Input` (placeholder `control.placeholder` or "Type your answer…", max 200) · tonal "Send" (disabled until non-empty). Below: suggestion chips | Send, submit, or a chip (sends `option.value`) |
| toggle | 2-column grid of big buttons: min 48, radius 14, `paper-200`, label 15/20 600 centered. Pressed: `selected` fill + `accent` border | One tap |
| select | Radio rows (same as the repayment loan list, without avatar): min 48, radius 14, `paper-200`, label 15/20 500, 20 dp radio at the end; selected = `selected` fill, `accent` border, dot scales in on `indicator`. More than 4 rows: the list scrolls inside the tray (max height 236) | One tap |

- One-tap answers (chip, option, row): mark the choice, fill the slot, wait 260 ms so the choice is seen, then send.
- Send with an empty or invalid value: shake the tray page.
- Focus the field 120 ms after the tray opens (amount, text), never when AI replies are off.

## 5. Counter and sending

- Counter: "1 left" (`wheat`) → "Ready" (`forest`) as soon as the field holds a valid value → "Sending" (`forest`) after send.
- On send: `send(value)` (today's `useSendMessage`). The Send button becomes a spinner, the tray page dims to 50 % and stops taking touches. Keep this state while `isSending` is true or until the answer is found in the conversation.
- Send failed (`pending.failure`): unlock the tray, counter back to "Ready", show the existing chat error. Value stays.

## 6. Answered

Trigger: `data.state.status === 'answered'` or `findClarificationAnswer(...)` (unchanged).

- Tray closes (height on `morph`), counter leaves, tile swaps to a green check (`successPop`), label swaps to "Answered".
- The slot keeps `formatClarificationAnswer(...)` as filled text and stops being pressable.
- First render of an already answered card (history): no animation, same closed card.
- a11y: the card is one element, label "{{question}} {{answer}}" (as today).

## 7. AI replies off (no chat credits)

`isChatOff` (unchanged logic): the tray opens but its page is at 50 % and does not take touches; under it, 12/16 `clay-500`: "AI replies are temporarily unavailable" (`assistant.clarification.unavailable`). The slot stays tappable so the user can still read the question.

## 8. Motion

Same map as the loan card spec, section 8. Specific to this card:

| Moment | Reanimated |
| --- | --- |
| Tray auto-open 450 ms after the card arrives | translateY −6 → 0 on `motion.morph`, fade 240 ms; height `springLayout(motion.morph)` |
| Toggle option / select row press | press scale 0.97 / 0.98 on `motion.press`; radio dot `motion.indicator` |
| Counter text (1 left → Ready → Sending) | `ArtifactStatusFade` text swap |
| Answered | `successPop` on the tile, label swap, tray height collapse on `motion.morph` |
| Invalid send | `artifactMotion.shake` on the tray page |

## 9. Copy (en + bn)

Existing: `assistant.clarification.title` ("Needs one more detail"), `amountPlaceholder`, `textPlaceholder`, `send`, `unavailable`.
New (`assistant.clarification.*`): `left` ("1 left"), `ready` ("Ready"), `sending` ("Sending"), `answered` ("Answered"), `slotAmount` ("{{symbol}} how much"), `slotText` ("your answer"), `slotSelect` ("choose one"), `sendShort` ("Send"). Remove `selectPlaceholder` when the dropdown goes.

## 10. testIDs

Keep: `clarification-artifact`, `clarification-input`, `clarification-send`, `clarification-option-{value}`, `clarification-unavailable`. New: `clarification-count`, `clarification-slot`, `clarification-tray`, `clarification-toggle-{value}`, `clarification-row-{value}`. `clarification-answered` now marks the closed card (same element), so existing answered tests keep their ID. `clarification-select` goes away with the dropdown.

## 11. Edge cases

- Many toggle options (the schema allows more than 2): 2 columns, wrap to more rows.
- Very long summary: the sentence wraps; the slot always starts on a new line if it does not fit.
- Amount answered with a value that is not a number (old history): `formatClarificationAnswer` returns the raw text; show it.
- Two clarifications in a row: only the newest auto-opens its tray.
- Keyboard: the tray stays above the keyboard (existing keyboard-aware sheet scroll).
