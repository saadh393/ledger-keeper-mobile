# Voice: append in review, credit-capped recording, premium paywall, dock input shape

Status: UX plan, ready for UI design. No app code here.
Scope: AI dock voice input (`src/features/assistant/components/ai-bar.tsx`, `hooks/use-ai-bar.ts`, `src/features/voice/*`, `src/features/credits/components/out-of-credits-sheet.tsx`, `ai-dock-slot.tsx`).

## Goal, users, success

- Goal: users finish one voice note with all the details they meant to say, without losing words, and a user without enough credit meets a clear, attractive way to get more.
- Users: daily trackers who speak short notes one-handed ("lunch 250, rickshaw 60"), often remember a second item after the mic stops. First-time users who run out of free credits mid-habit.
- Success signals (for `/measure` later): share of review sessions that use Add more; send rate after a credit-cap stop (target: most still send); paywall CTA tap rate; fewer "Record again → Discard" loops.

## 1. Append in review ("Add more")

### Decisions

| Topic | Decision |
| :- | :- |
| Centre button in Review | Keeps the mic. Label (and accessibility label) changes from "Record again" to "Add more". Visual: same glass orb slot with mic, plus a small "+" mark so it does not read as "start over". |
| What it does | Starts a continuation. New speech is added to the end of the current draft, including any edits. |
| Join rule | `draft.trim() + " " + newText.trim()`. If the draft is empty (user deleted it all), the result is only the new text. No added punctuation. Same rule for Bangla. |
| Edits | Kept exactly as left. If the keyboard is open when the user taps Add more, the edit is committed, the keyboard closes, then listening starts. |
| Text while recording the continuation | Existing text stays in place in the panel, read-only, in `ink-700` (slightly quieter than final words, but clearly not the grey `ink-500` used for interim words). New live words appear after it on the same line flow, with the normal word-by-word rise. The panel keeps the newest line in view; older lines slide under the top fade, as today. |
| Tap the text during continuation | Same as today: stops listening, opens Review with the combined text, keyboard up. |
| Left X during continuation | Means "Stop adding": ends the continuation, throws away only the new part, returns to Review with the earlier text unchanged. Accessibility label "Stop adding". |
| Left X in Review | Discards the whole note (all parts and edits). Because one tap now can lose much more work, show a snackbar "Note discarded" with "Undo" for 4 s. Undo restores the draft in Review. |
| Starting over | X in Review (discard all), then tap the mic. No separate "Start over" control. |
| Send | Sends the combined text as one message. |
| Hold-to-talk on Add more | Works as a continuation. On release, return to Review with the combined text. Do not auto-send, because the user is still building the note. |
| Live text off (draft is null, audio-only note) | Append is not possible (audio parts cannot be joined on the phone). Centre button stays "Record again" with today's behaviour. |

### Limits

- Time: the note has one time budget, `maxVoiceSeconds`, shared by all parts. Continuation time left = `maxVoiceSeconds − seconds already used by this note`. The orb's time limit stop works on that remaining time and shows "Time limit reached" as today.
- If less than 3 s of note time is left, Add more stays visible; tapping it shows the dock notice "This note is at its time limit. Send it or start over." and does not start.
- Text: the combined text uses the existing counter and `maxMessageChars` rule (counter shows near the limit, Send disabled when over). If the live combined text reaches `maxMessageChars` during a continuation, stop like the time limit, go to Review, status "Text limit reached".
- Credits: see section 2. The credit check for a continuation uses the whole note (earlier parts + new part), because the server charges the whole note.

### Continuation outcomes

| Outcome | Result |
| :- | :- |
| Speech heard, silence stop | Review with combined text. Cursor not focused. |
| No speech heard | Review with the earlier text unchanged. Status line: "Nothing new heard. Your text is kept." |
| Too short (< 1 s) | Same as no speech. |
| Recording or live-text failure | Review with earlier text unchanged. Notice: "Couldn't add more. Try again." |
| Live text drops (offline) mid-continuation | Review with earlier text unchanged. Notice: "Live text is off, so this part wasn't added." |
| App goes to background / phone call | Stop (as today) and go to Review with everything heard so far appended. |
| Credit cap or time cap | Stop, keep all text, Review (section 2 copy). |

### Android behaviour

- Back during a continuation: same as X ("Stop adding").
- Back in Review: keyboard open closes the keyboard first; next back discards with the Undo snackbar.
- Process death: the draft is in memory only and is lost. Accepted for now (see open questions).

## 2. Credit gating by seconds

### Rule

- The mic (tap and hold) is always visible and enabled when voice is available. Credit state never hides it.
- Affordable seconds = how many seconds of one voice note the balance pays for, using the rate card (voice base + per-unit + the chat cost that a voice note also takes). For a continuation, subtract the seconds this note already used.
- On tap: start only if affordable seconds >= 10. Else open the paywall (section 3). If the balance is not known yet (loading or failed), start and let the server decide; a server "insufficient credits" reply on start opens the paywall.
- Recording cap = the smaller of affordable seconds and note time left. The orb liquid and stop logic use this cap.
- When the recording reaches the credit cap: stop the mic, keep every word already transcribed (final and the last interim words that firm up), go to Review. The user can edit and send.

### Heads-up before the cap

- When 10 s or less remain before a credit cap, the status line under the text shows a quiet countdown: "10 s left on your credits", ticking down. No colour change, no haptic. This removes the surprise of a sudden stop.
- Time-limit cap keeps today's behaviour (no countdown) unless the designer wants the same pattern; if added, copy "10 s left".

### Stop messages (status line in Review)

| Cause | Copy | Extra |
| :- | :- | :- |
| Time limit | "Time limit reached" (existing) | none |
| Credit cap | "Your credits covered this much. You can still send it." | A small text link "Get credits" after it, opens the paywall. Neutral ink, wallet/coin icon, never red or yellow. |
| Text limit (append) | "Text limit reached" | none |

The credit-cap line differs from the time limit by icon (wallet vs clock), by the reassurance "You can still send it", and by the optional "Get credits" link. Send stays the primary action.

After a credit-cap stop, tapping Add more opens the paywall (the user is below 10 s). The draft stays in Review behind it.

## 3. Paywall (not enough credit for 10 s)

### Form: full-screen modal (recommended)

Recommended over a tall sheet because:
- It is a selling moment and a hard stop. The owner wants it to feel premium; a full canvas gives room for a strong hero, the value story, and packs without crowding.
- A sheet over the dock competes with the dock, the keyboard, and the voice glow; full screen gives one clear focus.
- It scales: when in-app purchase goes live, packs fit in the same screen without a second sheet.
Cost: it hides the ledger. Mitigation: the close X and "Not now" are always visible, back closes it, and the user returns to exactly where they were (draft intact if opened from Review).

It replaces `OutOfCreditsSheet` for the voice gate. The Assistant failure card "Buy credits" can reuse it later.

### Content, top to bottom (priority order)

1. Close X, top-left, 44 dp, always visible.
2. Hero: the mic orb with the voice glow colours behind it (same visual language the user just saw in the dock), so it feels like the feature, not a bill.
3. Headline: "Keep talking to your ledger".
4. Value line: "Say “lunch 250” and it's saved in seconds."
5. Balance vs needed, as one chip:
   - Zero balance: "You have 0 credits · voice needs ≈{cost10} to start"
   - Some balance, under 10 s: "You have {balance} credits · enough for {n} s · voice needs 10 s"
   `cost10` = credits for a 10 s note from the rate card. Numbers tabular.
6. Perks (3, existing): "Speak in Bangla or English", "Scan receipts in one tap", "Ask anything about your money".
7. Packs teaser: only when the store returns real packs (`useStorePacks`). Show up to 3 pack rows, tap = buy. When purchase is not live or packs fail to load, leave this section out. No fake prices (design principle "Honest UI").
8. Reassurance footnote: "Adding transactions by hand is always free."
9. Bottom area, pinned above the navigation bar:
   - Primary: "Get credits".
   - Secondary text button: "Type instead" when the balance covers one typed message (chat cost); closes the paywall and opens the dock keyboard (draft text moved into the input if opened from Review). Else "Not now".
   - "Not now" is always present when "Type instead" shows, as a second text button, or the X covers dismiss; designer decides the exact layout, but the CTA must stay the one strong button.

Content area scrolls on small screens and at 200 % font scale; the bottom buttons stay pinned.

### States

| State | Behaviour |
| :- | :- |
| Purchase not live (today) | "Get credits" shows the flash "Buying credits is coming soon". The paywall stays open (do not close it; closing feels like a failure). |
| Packs loading (purchase live) | 3 placeholder rows in the packs section. CTA enabled; it scrolls to packs / selects the suggested pack. |
| Packs failed | Packs section hidden; "Get credits" opens the existing Buy credits flow, which shows its own error and Retry. |
| Purchasing | CTA label "Purchasing…", X and back disabled until the store returns. |
| Purchase success | Close the paywall, snackbar "{n} credits added". Return to the dock (or Review with draft). Do not auto-start the mic; the mic does one soft pulse to show it is ready. |
| Purchase pending | Message "Your payment is pending. Credits are added when it completes." Paywall can be closed. |
| Offline | CTA tap shows "Check your connection and try again." |
| Balance rises elsewhere | On next mic tap the gate uses the fresh balance. |

### Entrance and exit choreography

- Enter: scrim fades in; the screen rises from the bottom on `motion.surface`. Hero scales from 0.6 to 1 on `motion.morph` while the glow blooms behind it. Then headline, value line, balance chip, perks rise 8 dp with a 50 ms stagger (cap 6 items). The CTA area is visible from the start (no late CTA); it only fades its label in with the first text item.
- Hero glow keeps a slow, quiet loop (like the existing ping rings). Loops stop with reduce motion.
- Exit: `motion.surfaceClose`, all content together, no stagger.
- Reduce motion: plain fade in and out, no loops.

### Back and interruptions

- Back closes the paywall (except while purchasing). Return to the previous dock state.
- If opened from Review, the draft stays as it was.

## 4. Dock text input shape (bug)

- Cause: the slot radius is half of the smaller side, so when the input grows to 2-3 lines the corners grow too and the field turns into an oval.
- Correct shape: the input slot keeps the single-line corner radius at every height, which is half the single-line height (48 dp → radius 24). One line looks the same as today (a full pill). Two or more lines become a rounded rectangle with 24 dp corners.
- Circles stay circles: the side buttons (48) and the recording orb (64) keep radius = half their size. The rule is: a slot taller than the single-line height and wider than tall keeps the single-line radius.
- Growth: the field grows upward from the dock's bottom edge, on the existing `motion.morph` spring for height and radius, so the change from pill to rounded rectangle is one smooth movement. The side buttons stay bottom-aligned with the last line. Maximum height 136 dp; above that the text scrolls inside the field. Shrinks back with the same spring when text is deleted or sent.
- Text alignment: single line centred vertically; multi-line text starts at the top padding, so the first line does not jump when the second line arrives.

## Edge cases

- User reaches the credit cap in the first part, then wants to add more: paywall; dismiss returns to Review with the draft.
- Balance enough for 10 s at start but a continuation leaves less than 10 s: paywall on Add more.
- Rate card missing voice (voice off): today's "Voice notes are unavailable right now" notice wins over all of this.
- User edits the draft to empty and taps Add more: continuation starts; the result is only the new text.
- Very long combined text: panel keeps its height cap; Review input scrolls inside.

## Open questions

1. Billing for appended notes (blocker for section 1). The server bills a voice note by wall-clock time since its session token was issued (capped at `maxVoiceSeconds`) and expires the token after `maxVoiceSeconds` + grace. With append, a note has several sessions and review time in between. Sending only the last token under-bills; sending the first can expire or over-bill. The server needs to accept all part tokens of one note and bill the summed recorded seconds, capped at `maxVoiceSeconds`. Who owns this backend change?
2. Should the server's start check also require 10 s of credit (today it checks 1 s)? The phone gate is a convenience; the server stays the source of truth.
3. Undo for "discard whole note": keep (recommended) or drop for simplicity?
4. Persist the Review draft across process death (MMKV), or accept the loss?
