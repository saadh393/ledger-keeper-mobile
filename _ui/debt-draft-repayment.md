# Debt draft · repayment — Android spec (approved: C, "Sentence + before → after")

Approved on 2026-12-05. Prototype: `_ui/debt-draft-repayment.html` (phone 1 is live with scenario switches, phones 2–12 freeze each state). Build it exactly like the prototype. If the prototype and this file disagree, the prototype wins for looks and motion, and this file wins for logic.

Scope: the `debt-draft` artifact with `operation: 'repay'`, in the `draft` status. It reuses everything from the approved loan card (`_ui/debt-draft-missing-fields.md`): `SentenceSlot`, the tray, the counter pill, the detail chips, the outcome motion and the `pop` motion token. Read that file first. This file covers only what is new.

## 1. What changes

| Today (`DebtDraftRepayFields`) | New |
| --- | --- |
| Loan dropdown, amount field, date field | Sentence: "[Rahim] paid me back [৳1,000]" |
| Nothing says how much is still owed | Before → after row: "NOW ~~৳3,000~~ → AFTER ৳2,000" |
| "Full amount" is only a placeholder | Empty amount shows "৳3,000 in full", After ৳0, Settled badge |
| Too much = red error under the field | Amount slot, After value and counter turn red; Full chip fixes it in one tap |
| No open loans = "No open loans" and a dead Save | New mode: **Record as settled** — adds the loan and repays it in one step (needs backend work, section 9) |

## 2. Two modes, one card

`settleMode = data.openLoans.length === 0`.

| | Repay mode (open loans exist) | Settle mode (no open loans) |
| --- | --- | --- |
| Header label | "Record repayment" | "Record as settled loan" |
| Slots | `loan`, `amount` | `person`, `amount` |
| Amount empty | Valid. Means the full outstanding | Missing. Required |
| Amount check | > 0 and ≤ outstanding | > 0 |
| Before → after | NOW = outstanding, AFTER = outstanding − paid | LOAN = amount, AFTER = ৳0 |
| Extra line | — | Info note (section 5) |
| Primary button | "Record repayment" | "Record as settled" |
| Confirm input | `{ operation: 'repay', debtId, amount: number \| null, dateIso }` (today) | `{ operation: 'settle', direction, counterparty, amount, dateIso }` (new, section 9) |

Add the settle branch to `toDebtDraftConfirmInput` and `DebtDraftConfirmInput`. Keep `findLoanId` as it is.

## 3. Sentence

Built from one translated template per direction, with slot markers (Bangla order differs):

| Direction | Template (en) |
| --- | --- |
| `lent` | `{{who}} paid me back {{amount}}` |
| `borrowed` | `I paid {{who}} back {{amount}}` |
| unknown (repay mode, no loan picked yet) | `{{amount}} paid back on {{who}}` |

- Direction = picked loan's direction in repay mode, `data.direction ?? 'lent'` in settle mode.
- When the direction changes (a loan is picked), the whole sentence crossfades: height on `morph`, new sentence rises 6 dp with fade (no scale).
- Slot texts:
  - `loan`: loan's counterparty / placeholder "which loan?" (empty style)
  - `person`: trimmed name / "who?" (empty style)
  - `amount`: typed amount → `formatCurrency`. Empty in repay mode with a loan → outstanding + a small "in full" suffix (13 sp, 500, `ink-500`; `on-selected` at 70 % when active). Empty with no loan → "৳ full amount". Empty in settle mode → "৳ how much" (empty style).
- Amount slot "bad" style (amount ≤ 0 or more than outstanding): `clay-100` fill, solid `clay-500` 60 % border, `clay-500` text.

## 4. Before → after row

- Container: `paper-100`, radius 16, padding 12 × 14, gap 10, margin bottom 14.
- Two columns, each: caption 11 / 14, 600, letter spacing 0.04, uppercase, `ink-500` ("Now" or "Loan", and "After"); value 20 / 28, 600, `tabular-nums`.
- Before value: `ink-500` with a 1.5 dp line-through at 60 %. Arrow: `ChevronRight` 18, `ink-500`.
- After value colour: default `ink-900`; `forest-500` when it is ৳0; `clay-500` with text "Too much" when over.
- No loan picked (or settle mode with no amount): both values "—".
- Settled badge at the end of the row when After = ৳0 and the amount is valid: pill 24 dp, `forest-100` / `forest-500`, `Check` 13 + "Settled". Appears with `pop` + scale 0.94 → 1.
- Motion: After changes with the text swap. While typing, it swaps 4 dp in the direction of change (balance goes down → new value comes from below). Before changes only when the loan changes.

## 5. Settle mode note

Under the before → after row: `Info` icon 14 (`wheat-700`) + 12 / 16 `ink-500` text: "No open loan with **Rahim**. Recording adds the loan and marks it paid back in one step." Without a name: "…with this person…". The name is `ink-900`, 600.

## 6. Tray editors

| Editor | Caption | Content | Done when |
| --- | --- | --- | --- |
| loan | "Which loan is this for?" | Radio list. Row: min 52 dp, radius 14, `paper-200`, 32 dp initial avatar (`paper-100`), name 15 / 20 600, sub 12 / 16 `ink-500` "Owes you ৳3,000" / "You owe ৳800", 20 dp radio at the end. Selected: `selected` fill, `accent` border, radio dot scales in on `indicator` | Tap a row → auto-advance after 240 ms |
| person (settle) | "Who paid you back?" / "Who did you pay back?" | Same as the loan card's person editor (no suggestions: there are no open loans) | Next / submit with a name |
| amount | "How much was paid back?" | Same row as the loan card's amount editor (button label "Done"). Placeholder = outstanding. Repay mode only: chips "Full · ৳3,000" (sets amount to empty) and "Half · ৳1,500". The chip that matches the value shows as selected | Done / submit with a valid amount; invalid → shake the tray page |

Auto-open on arrival (450 ms) on the first issue: missing loan, then bad amount. If nothing is wrong, the tray stays closed (state 1).

## 7. Header counter

As the loan card, plus one state: amount over outstanding → `clay-100` / `clay-500`, text "Too much".

## 8. Footer, outcome, copy

- Footer: Discard (ghost) · primary. Same soft-off, shake, `pop` and saving rules as the loan card. Saving label "Recording…".
- Saved (repay): tile → check, label "Repayment recorded" (or "Loan settled" when After was ৳0). Body: "Rahim paid you back **৳1,000**" / "You paid Nadia back **৳800**". Meta: "Today · ৳2,000 still open" or "Today · Loan settled". See open question 1 in the loan spec (summary line vs `DebtArtifact`).
- Saved (settle): label "Loan settled", same body, meta "Today · Added as a settled loan".
- Discarded: `DraftDiscardedCard`, title = loan name or "Repayment".

New i18n keys (`assistant.debtDraft.*`, en + bn): `repaySentenceLent`, `repaySentenceBorrowed`, `repaySentenceUnknown`, `whichLoan` ("which loan?"), `fullAmountSlot` ("৳ full amount"), `inFull` ("in full"), `now` ("Now"), `loanLabel` ("Loan"), `after` ("After"), `settled` ("Settled"), `tooMuch` ("Too much"), `whichLoanFor` ("Which loan is this for?"), `owesYou` ("Owes you {{amount}}"), `youOwe` ("You owe {{amount}}"), `howMuchPaid` ("How much was paid back?"), `fullChip` ("Full · {{amount}}"), `halfChip` ("Half · {{amount}}"), `whoPaidYou` ("Who paid you back?"), `whoYouPaid` ("Who did you pay back?"), `settleTitle` ("Record as settled loan"), `settleNote` ("No open loan with {{name}}. Recording adds the loan and marks it paid back in one step."), `settleSave` ("Record as settled"), `repaymentSaved` ("Repayment recorded"), `loanSettled` ("Loan settled"), `stillOpen` ("{{amount}} still open"), `addedSettled` ("Added as a settled loan"), `paidYouBack` / `youPaidBack`.

testIDs: `debt-draft`, `debt-draft-count`, `debt-draft-slot-{loan|person|amount}`, `debt-draft-loan-{id}`, `debt-draft-before`, `debt-draft-after`, `debt-draft-settled`, `debt-draft-settle-note`, `debt-draft-amount`, `debt-draft-quick-{full|half}`, `debt-draft-date`, `debt-draft-discard`, `debt-draft-save`.

Edge cases: half of an odd amount keeps 2 decimals (৳600.50); a loan that the server reports as settled mid-flow (`debt_settled`) shows `DraftActionError` and reloads open loans; `repayment_exceeds_debt` from the server puts the card into the Too much state with the server's `outstanding`.

## 9. Backend work for "Record as settled" (for future me)

The app must not fake this with two calls (create, then repay). If the second call fails, the user has an open loan they never meant to keep. Do it on the server, in one database transaction.

Checklist (backend repo, read `backend/AGENTS.md` and `backend/wiki/ai-agent.md`, `artifacts.md`, `api-contract.md` first):

1. **AI agent: still return a repay draft when no loan matches.** In `src/modules/ai-agent/` (the repay path around `agent-tools.ts` → `debtsService.repay`), a repay with no open loan for that person must not end in `debt_not_found`. Return a `debt-draft` with `operation: 'repay'`, `openLoans: []`, and keep `counterparty`, `direction` and `amount` from the message. Check `toDebtDraft` in `debt-draft.ts`: for repay it must not mark `amount` missing in the "has loans" case (null = full), but the app treats it as required in settle mode.
2. **Prompt.** In `src/modules/ai-agent/prompts.ts`, the debt rules say repay needs counterparty and direction. Add: "If '<open_loans>' has no loan with this person, still return the repay action with the direction and amount the message states. The app offers to record it as a settled loan." Add a prompt test in `prompts.test.ts` and a case in `ai-agent.loans.test.ts`.
3. **Confirm input.** In `src/modules/debts/debts.schema.ts` (`confirmDebtDraftSchema`) and `debts.types.ts` (`ConfirmDebtDraftInput`), add `{ operation: 'settle', direction, counterparty, amount (> 0), dateIso? }`.
4. **Service.** In `debt-drafts.service.ts` `confirm`: accept `settle` only when the draft is `operation: 'repay'`. Re-check on the server that there is still no open loan with that person and direction; if one appeared, return 409 `debt_exists` with the loan, so the app can switch back to repay mode. Then, in one `prisma.$transaction`, create the debt (`amount`, `dateIso`, `sourceMessageId`) and its full repayment on the same date. Add `debtsService.createSettled(owner, input)` (or a repository method) so both writes share the transaction. Saved data: `status: 'saved'`, `debt` = the settled loan.
5. **Idempotency and races.** `claimDraftArtifact` already blocks double submit; keep it. A retry after a timeout must return the saved draft, not create a second loan.
6. **Audit and usage.** Audit log `debt.draft.confirmed` with `{ operation: 'settle' }`. No extra AI credits: confirming a draft calls no model.
7. **Artifact contract.** Update `src/modules/ai-agent/artifact-registry.ts` if the saved shape changes, and `backend/wiki/artifacts.md` + `api-contract.md`. Mobile: add the zod branch in `debt-draft-artifact-schema.ts` if the draft gains fields.
8. **Tests.** Service: settle creates exactly one debt with repaid = amount and outstanding 0; rollback when the repayment insert fails; 409 when an open loan exists; double confirm returns the same draft. Route: schema rejects `amount <= 0` and `settle` on an `open` draft.

## 10. Open question

1. Settle mode with an unknown direction (the message did not say who paid whom): show the direction choice from the loan card (dir slot) as a third slot, or default to "lent"? The prototype defaults to `data.direction ?? 'lent'`.
