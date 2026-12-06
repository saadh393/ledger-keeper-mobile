# Onboarding: Android spec (approved: story + colour pages)

Approved on 2026-12-06. Prototype: `_ui/onboarding.html`. Phone 1 is live. Phones 2–7 show each state frozen. Build it exactly like the prototype. If the prototype and this file disagree, the prototype wins for looks and motion, and this file wins for logic. Section 12 lists the places where this file knowingly differs from the prototype.

Scope: the signed-out start of the app (route `(auth)/auth`). It has three swipe pages, and the last page has the Google sign-in. Sign-in logic, the auth store, the route guard and the currency step after sign-in do not change.

## 1. What changes

| Today (`AuthScreen`) | New (`OnboardingScreen`) |
| --- | --- |
| Opens on a sign-in form: logo, headline, Google, email + password | Three pages with one promise each, a big picture and few words. Sign-in is on page 3 |
| No reason to trust the app before the form | Page 1: say it, it is in your books. Page 2: nothing saves without your tap. Page 3: your money stays yours (no bank login, no ads, never sold) |
| Plain `paper-100` page | Each page has a full colour that carries its meaning: blue = you act, wheat = draft, forest = done and safe |
| Google button is always visible | The round "next" button grows into "Continue with Google" on page 3 |

Every claim on the pages is in `_docs/data-safety.md` (AI drafts need the user's Save; the app is a ledger only, with no bank login; no ads; no data sales). Do not add a claim that is not in that file.

## 2. Anatomy

```
OnboardingScreen (testID onboarding-screen, full bleed, background = page tone)
├─ TopBar (min height 44, padding left 24 / right 12)
│  ├─ Logo 24 + "Ledger Keeper" (14 / 700, colour fg)
│  └─ Skip (text button, 14 / 600, colour fg2, min 44 × 44, padding x 12)  — hidden on page 3
├─ Pager (flex 1, clips its children)
│  └─ Track: 3 pages side by side, each one screen wide → Picture (section 5)
├─ TextBlock (padding x 24, min height 132)
│  ├─ Headline (28 / 36, 700, letter spacing −0.4, colour fg, accessibilityRole header)
│  └─ Sub (15 / 22, 400, colour fg2, margin top 8)
├─ Footer (height 56, margin top 12, margin x 24)
│  ├─ Dots (left): 3 × button, each dot 8 × 8 (current: 26 × 8), gap 6, colour fg, other dots at 32 % opacity
│  └─ NextButton (right): 56 × 56 circle → on page 3 full width "Continue with Google"
└─ Legal (margin top 10, margin x 24, 12 / 16, centre, colour fg2): "By continuing you agree to the Privacy policy." Shown on page 3 only
```

- Safe areas: the page colour goes edge to edge (behind the status bar and the navigation bar). TopBar starts under the status bar inset + 14. Legal ends at the bottom inset + 18.
- Status bar icons: light on blue and forest, dark on wheat. They change when the current page changes.
- The Text block is outside the pager. It does not slide. Its text swaps (section 7).

## 3. Page tones

These are not new colours. They are the existing light and dark values from `src/lib/theme/colors.ts`, fixed per page. Put them in `src/features/onboarding/onboarding-tones.ts`.

| Token | Page 1 blue: light | Page 1 blue: dark | Page 2 wheat (both themes) | Page 3 forest (both themes) |
| --- | --- | --- | --- | --- |
| `bg` | `#1a73e8` | `#1f3760` | `#f9ab00` | `#188038` |
| `fg` (headline, brand, dots) | `#ffffff` | `#e3e3e3` | `#1f1f1f` | `#ffffff` |
| `fg2` (sub, Skip, legal) | white 86 % | `#d3e3fd` 80 % | `#1f1f1f` 78 % | white 86 % |
| `nextBg` / `nextFg` | `#ffffff` / `#1a73e8` | `#8ab4f8` / `#062e6f` | `#1f1f1f` / `#f9ab00` | `#ffffff` / `#188038` |
| Google button bg / text / border | — | — | — | `#ffffff` / `#1f1f1f` / none |

Picture colours (they belong to the page, so a page keeps its look while it slides away):

| Token | Page 1 light | Page 1 dark | Page 2 (both) |
| --- | --- | --- | --- |
| `slab` / `slabInk` / `slabInk2` | `#ffffff` / `#1f1f1f` / `#575b5f` | `#282a2c` / `#e3e3e3` / `#a8abaf` | `#ffffff` / `#1f1f1f` / `#575b5f` |
| `micBg` / `micFg` | `#ffffff` / `#1a73e8` | `#8ab4f8` / `#062e6f` | — |
| `line` (rings, wave) | `#ffffff` | `#d3e3fd` | — |
| `ext` (3D side) | — | — | `#b06000` |

Wheat and forest keep their light look in dark mode on purpose: the deep versions looked muddy (developer decision).

## 4. Pager and gestures

- Build it with `react-native-gesture-handler` `Gesture.Pan` and a Reanimated shared value `position` (0 … 2, in pages). Do not use `PagerView`: it has its own physics and the page colour must follow the finger.
- Pan: `activeOffsetX([-10, 10])`, `failOffsetY([-12, 12])`. The track follows the finger 1 : 1. Past the first or last page, it follows at 30 % (edge resistance).
- Release: move one page when `|dx| > 22 %` of the width, or when `|vx| > 450 dp/s` and `|dx| > 12`. Otherwise snap back. Snap with `withSpring(target, { ...motion.morph, velocity })`.
- Put the decision in a pure function with tests: `utils/next-page.ts` → `nextPage({ index, dx, vx, width, count })`.
- Dots: tap → go to that page. Skip: go to page 3. NextButton on page 1 or 2: next page.
- Android back: on page 2 or 3, go to the previous page. On page 1, exit the app (today's `BackHandler` rule).
- While sign-in is pending, the pager does not take gestures and the dots and Skip do nothing.

## 5. Pictures

The picture area is the pager height (about 400 dp on a 720 dp tall screen). The positions below are for a 344 dp wide area. Centre them horizontally on wider screens. Do not scale them.

### Page 1: say it (blue)

| Part | Spec |
| --- | --- |
| Bubble | Right 24, top 92, 236 × 52. Corner radius 22, bottom-right 6 (a chat bubble from the user). `slab` fill, `slabInk` text 16 / 22 500, padding x 18. Shadow: y 12, blur 28, black 40 % (Android: `elevation 8` + `shadowColor #000`) |
| Mic | 64 dp circle, centred, top 190. `micBg` fill, Mic icon 26 (stroke 2) in `micFg`. Same shadow |
| Rings | 2 circles, the size of the mic, 2 dp stroke in `line`. Scale 1 → 1.8, opacity 0.7 → 0, 1200 ms ease-out. Delays 200 and 600 ms. They play 2 times, then stop |
| Wave | 22 bars, 4 × 40 dp, radius 4, gap 4, centred, top 282, `line` at 90 %. Bar j rests at scaleY `0.3 + |sin(1.7 j)| × 0.7` |

Sequence each time page 1 becomes current: mic rises (8 dp + fade, `motion.morph`, delay 60, start scale 0.94). Bubble rises (10 dp, delay 140). After 380 ms, type "spent 320 on lunch" at 34 ms per letter with a blinking caret (1 s), then remove the caret. Wave: each bar loops scaleY 0.2 → rest value → 0.2, 700 ms ease-in-out, delay 40 ms × j, while the page is current.

### Page 2: nothing saves without your tap (wheat)

Three app pieces drawn as solid 3D blocks on a tilted plane.

Plane: 220 × 220, its centre 32 dp below the centre of the picture area. View it as `perspective 1100`, `rotateX 46°`, `rotateZ −28°`.

Pieces (x, y and size are on the plane; z is the height above it):

| Piece | x, y | Size | z | Look |
| --- | --- | --- | --- | --- |
| Draft card | −10, 10 | 240 × 168, radius 24 | 22 | `slab` face. Header: 24 dp tile (radius 8, `wheat-200` / `wheat-700`, Pencil 13) + "New expense" 12 / 600 `slabInk2`, padding 14 16 0. Sentence 17 / 30 500, padding 14 16: `[spent] [৳ how much] on [what?]` |
| Save | 110, 160 | 118 × 50, pill | 58 | `#1a73e8` face, "Save" 16 / 700 white |
| Tick | 176, −30 | 74 × 74, circle | 112 | `#1f1f1f` face, Check 36 (stroke 3) in `#f9ab00`. Side colour `#000000` |

- Slot in the sentence: empty = 1.5 dp dashed `#f9ab00` border, radius 9, padding x 8, line height 26, `slabInk2` text. Filled = no border, `#f0f4f9` fill, `slabInk` text.
- Thickness: under each face, draw 2 copies of its shape in `ext`, 5 and 10 dp lower (z − 5, z − 10).
- Ground shadow under the plane: ellipse of black 28 %, blur 22 (Android: a radial-gradient SVG ellipse).
- Float: the whole picture moves up and down 4 dp, 3200 ms ease-in-out, alternate, endless.

How to build the 3D in React Native (RN has no `preserve-3d` and no `translateZ` for children):

1. Each piece (and each of its two side copies) is its own absolute view that fills the picture area. All of them have the same plane transform, so they share one origin.
2. Height: wrap each piece in a view with a screen-space `translateY = −0.72 × z` (0.72 = sin 46°). Animate z through a shared value.
3. Paint order = z, low to high: card sides, card, Save sides, Save, tick sides, tick.

Never fade a 3D piece in or out. In the prototype, opacity flattened the block and its side painted over its face. Pieces enter by movement only.

Sequence each time page 2 becomes current:

1. Reset: slots empty, tick hidden.
2. Card: z 70 → 22, scale 0.94 → 1, `motion.pop`. Save: z 10 → 58, delay 140.
3. After 560 ms, fill the slots one at a time, 260 ms apart: "Spent", "৳320", "Lunch". Each one swaps its text and pops (scale 0.94 → 1, `motion.pop`).
4. After 200 ms, press Save: z 58 → 44 → 58 in 500 ms (the low point at 30 %, `standardEasing`).
5. After 220 ms, the tick drops from z 300 to 112 on `motion.pop`. It comes in from above the picture area, which clips it.

### Page 3: your money stays yours (forest)

- Lottie: `_ui/assets/onboarding-phone.json` → copy it to `src/assets/lottie/onboarding-phone.json`. It is 1080 × 1080, 25 fps, 125 frames, and loops without a jump. It has no expressions and no images.
- Size 360 × 360, centred in the picture area (it may go past the side edges; the pager clips it).
- When page 3 becomes current: play from frame 0 and loop. When it is not current: pause. Do not keep 3 animations running.
- Dependency: `lottie-react-native` (native, autolinked; use a version that supports RN 0.81). This is a new package: add it in its own commit.

## 6. Next button → Google button

| State | Spec |
| --- | --- |
| Pages 1–2 | 56 × 56 circle, `nextBg`, ArrowRight 22 (stroke 2.2) in `nextFg`. a11y label "Next" |
| Page 3 | Full footer width, height 56, pill, Google bg/text. Google "G" 18 + "Continue with Google" 15 / 600, gap 10. a11y label "Continue with Google" |
| Pending | Spinner + "Signing in…". Does not take a second tap. Pager locked |
| Error | Today's `GoogleAuthErrorMessage` under the footer (same copy, `clay-100` box) |

- Use today's sign-in logic: export `useGoogleSignIn` from `google-sign-in-button.tsx` and call it here. Do not copy it.
- Morph to page 3: width 56 → full on `motion.morph`. Colours change with the page (section 7). The arrow leaves: opacity 1 → 0 in 150 ms, translateX 0 → 14, scale 1 → 0.94. The Google content enters after 140 ms: opacity 150 ms, scale 0.94 → 1 on `motion.indicator`.
- At the same time, Dots fade out (160 ms) and move 10 dp left, Skip fades out (160 ms), and Legal fades in (160 ms, delay 200).
- Back to page 2: the same motion in reverse.
- Press: scale 0.96 on `motion.press`.

## 7. Motion

| Moment | Reanimated |
| --- | --- |
| Track position (drag, snap, tap) | `withSpring(motion.morph)` with the release velocity |
| Page background, fg, next button colours | `interpolateColor(position, [0, 1, 2], tones)`. They follow the finger (see section 12) |
| Headline swap | Out: 120 ms ease-in, opacity → 0, translateY −4 (forward) / +4 (back). In: translateY ±4 → 0 on `motion.indicator`, opacity 200 ms ease-out |
| Sub swap | Same, 45 ms after the headline |
| Dots | Current dot width 8 → 26 on `motion.indicator`, opacity 160 ms |
| First appearance | TopBar, headline, sub and footer rise 10 dp + fade (`riseIn`), delay 80 ms, stagger 45 ms |
| Pictures | Section 5. Each page replays its picture every time it becomes current. A page that leaves stops its timers (use a token per page visit, as in the prototype) |

Reduce motion (Reanimated `ReduceMotion.System`): no typing (the full text shows), still wave at rest values, no rings, 3D pieces at their final z with the tick shown, Lottie still at frame 80 (progress 0.64), and page changes with no spring.

## 8. After sign-in

No change. `router.replace('/')`, then today's `CurrencyPickerSheet` on home. (The prototype shows a full-page currency list only as a stand-in.)

## 9. Copy (en + bn, `onboarding.*`)

| Key | en |
| --- | --- |
| `skip` | Skip |
| `next` | Next |
| `page` | Page {{n}} of {{count}} |
| `sayItTitle` | Say it. It is in your books. |
| `sayItSub` | Speak or type like you talk. Ledger Keeper writes it down for you. |
| `sayItExample` | spent 320 on lunch |
| `draftTitle` | Nothing saves without your tap. |
| `draftSub` | The AI writes a draft. You check it, then you save it. Or you do not. |
| `draftNew`, `draftSlots`, `draftValues`, `save` | New expense; spent / ৳ how much / what?; Spent / ৳320 / Lunch; Save |
| `safeTitle` | Your money stays yours. |
| `safeSub` | No bank login. No ads. We never sell your data. |
| `legal` | By continuing you agree to the <link>Privacy policy</link>. |

Reuse: `auth.continueWithGoogle`, `auth.signingIn` (or the key the Google button uses today), `auth.errors.*`. In Bangla, use a Bangla example in the bubble (for example, "দুপুরের খাবারে ৩২০ খরচ"). Long Bangla headlines may take 3 lines: the text block grows and the picture area gets smaller. Never cut the text.

## 10. testIDs

`onboarding-screen`, `onboarding-skip`, `onboarding-pager`, `onboarding-page-{1|2|3}`, `onboarding-dot-{1|2|3}`, `onboarding-next` (on page 3 it is also the Google button: keep `google-sign-in-button` as its testID there, so existing E2E tests still work), `onboarding-headline`, `onboarding-sub`, `onboarding-legal`, `onboarding-lottie`. Keep `google-auth-error`, `google-button-loading`, `auth-session-notice`.

## 11. Edge cases

- Session expired (`useAuthSessionNotice` is set): open on page 3 and show today's notice box above the headline.
- Offline: today's Google rule (`auth.errors.offline`) under the button.
- Small screens (height < 640 dp): the picture area shrinks. Scale page 2's plane and the Lottie down to fit (never below 70 %). Page 1 positions are measured from the top of the area, so keep the bubble, mic and wave in one group and centre it.
- Large font scale: the text block grows. The footer and legal never move off screen. The pager takes what is left.
- Tablet or landscape: the content column has a maximum width of 420 dp and is centred. The page colour fills the whole screen.
- Fast swipes during a picture sequence: the old page's timers stop (token check). There are no late state changes on a page that has left.
- Release build: the Lottie JSON is bundled (about 117 KB). Check that the APK size changes by less than 150 KB.

## 12. Where this file differs from the prototype

1. Page colours follow the finger (`interpolateColor` on position). The prototype changes them in 520 ms after the index changes, because the HTML pager does not track progress.
2. The wave is centred. In the prototype it is 22 dp right of centre.
3. 3D is built from screen-space offsets (section 5), not CSS 3D. It must look the same as the frozen phone "Page 2 · Draft saved".

## 13. Open questions

1. Email sign-in. The prototype has only Google, but the app today also has email + password, "Create account" and "Forgot password". Proposal: on page 3, add a text button "Use email instead" under the Google button that opens today's email form on its own screen. Until you decide, do not remove email sign-in.
2. Show the pages only once? Proposal: save `onboarding.seen` (MMKV, a device key in `DEVICE_PREFERENCE_KEYS`, so it stays after sign-out) when the user reaches page 3. After that, open on page 3. The user can still swipe back.
3. Currency symbol in the pictures before sign-in: always "৳", or the device region's currency?
4. Haptic: a light tick when a page changes by swipe?
