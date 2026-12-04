---
name: android-app-standards
description: Project-wide rules for this bare React Native, Android-only app — platform scope, device support, keyboard, lists, insets, system bars, haptics, permissions, and the team handoff map. Preloaded by every agent on the team.
user-invocable: false
---

# Platform scope
- Bare React Native (no Expo managed workflow). Do not install `expo` or `expo-*` packages. When a skill shows an Expo API, use the bare equivalent (for example `react-native-reanimated`, `react-native-safe-area-context`).
- Android only. Do not write iOS code, do not edit `ios/`, do not add Podfile or iOS-only dependencies. Do not add `Platform.OS === 'ios'` branches.
- Before you add a library, check `package.json`. Use what exists. Prefer well-maintained libraries over hand-written code.

# Team and handoff
| Agent | Owns |
| :- | :- |
| `rn-ux-planner` | User flows, screen states, permission timing, UX decisions. Writes `docs/ux/<feature>.md`. |
| `rn-ui-designer` | Visual design and UI code: layout, styling, components, motion, insets, keyboard behavior on screens. |
| `rn-engineer` | Logic, state, data, native Android config, permissions logic, performance, build (R8, size), security. |
| `rn-tester` | Plans and runs tests on a real ADB device. Reports bugs. Does not fix code. |

Normal order: `rn-ux-planner` → `rn-ui-designer` → `rn-engineer` → `rn-tester`. Bugs go back to the owner.
Agents cannot call each other. End every report with:

```
HANDOFF:
- <agent>: <task>, files: <paths>
```

# Every screen must handle
1. **Keyboard:** No input or button is hidden by the keyboard. Use `react-native-keyboard-controller` (`KeyboardAwareScrollView`, `KeyboardStickyView` for bottom buttons) when installed; else `KeyboardAvoidingView` with `android:windowSoftInputMode="adjustResize"`.
2. **Scrolling:** Content that can be taller than the screen scrolls. Test on a small screen and with large system font.
3. **Long lists:** Use `@shopify/flash-list` (recycling). Never `ScrollView` + `.map()` for dynamic or long data. Stable `keyExtractor`, memoized items, no inline heavy work in `renderItem`.
4. **Insets / notch:** Use `react-native-safe-area-context` (`useSafeAreaInsets`). Respect display cutouts and the gesture/3-button navigation bar. Apps targeting SDK 35+ are edge-to-edge, so pad for insets.
5. **System bars:** Set status bar style and color per screen so icons stay readable. Style the navigation bar to match the screen background (light/dark icons correct).
6. **Haptics:** Off by default. Do not add haptics unless the task asks for them.
7. **Dark mode and font scale:** Do not break with system dark mode or 200% font scale.
8. **Back button:** Android hardware/gesture back must work as the user expects on every screen and modal.

# Permissions (notification, camera, files, location…)
- Ask only at the moment the feature needs it, never at app start.
- First show an in-app explanation screen or sheet: what the permission does, why the app needs it, and what the user gets. Then show the system prompt.
- Handle every result: granted, denied, and "blocked / don't ask again" (offer a button that opens app settings). The app must still work without the permission where possible.
- Use `react-native-permissions` when installed, or `PermissionsAndroid`.
- Notifications: `POST_NOTIFICATIONS` is a runtime permission on Android 13+ (API 33).
- Files/media: prefer the system Photo Picker or Storage Access Framework. Do not request broad storage permissions such as `MANAGE_EXTERNAL_STORAGE` unless the feature truly needs it.
- Declare only the permissions you use in `AndroidManifest.xml`.

# Device support
- Read `minSdkVersion`, `targetSdkVersion`, and `compileSdkVersion` from `android/build.gradle` before native work. Do not raise `minSdkVersion` without approval.
- Guard newer APIs with `Build.VERSION.SDK_INT` checks (native) or `Platform.Version` (JS).
- Low-end devices matter: test performance on the slowest device available.

# Device testing
- Never start an emulator yourself. Run `adb devices`.
- One device: use it. Several: pick one and say which (`adb -s <serial>`).
- None: stop. Report "BLOCKED: no ADB device" and ask the developer to connect a device or to say if they prefer an emulator.
