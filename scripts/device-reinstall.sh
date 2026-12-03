#!/usr/bin/env bash
# Clean reinstall of the release build on a real device, then sign in to the staging account.
#
# Usage:
#   pnpm device:reinstall                 # build, uninstall, install, sign in
#   pnpm device:reinstall --skip-build    # reuse the last release APK
#   ANDROID_SERIAL=XXXX pnpm device:reinstall
#
# Credentials come from .env.device.local (git-ignored, chmod 600):
#   DEVICE_LOGIN_EMAIL=...
#   DEVICE_LOGIN_PASSWORD=...
# They are typed into the login screen over ADB at runtime. They are never
# built into the APK and never printed.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PACKAGE="com.ledgerkeeper.app"
APK="$ROOT/android/app/build/outputs/apk/release/app-release.apk"
CREDENTIALS="$ROOT/.env.device.local"
export ANDROID_SERIAL="${ANDROID_SERIAL:-R58M44ZWBYJ}"
SKIP_BUILD=false
[[ "${1:-}" == "--skip-build" ]] && SKIP_BUILD=true

step() { printf '\n==> %s\n' "$1"; }
fail() { printf 'ERROR: %s\n' "$1" >&2; exit 1; }

# --- Preflight -------------------------------------------------------------
adb devices | grep -q "^${ANDROID_SERIAL}[[:space:]]*device$" \
  || fail "Device $ANDROID_SERIAL is not connected. Run 'adb devices'."

[[ -f "$CREDENTIALS" ]] || fail "Missing $CREDENTIALS. Create it with DEVICE_LOGIN_EMAIL and DEVICE_LOGIN_PASSWORD."
git -C "$ROOT" check-ignore -q "$CREDENTIALS" || fail "$CREDENTIALS is not git-ignored. Refusing to continue."
if [[ "$(stat -f '%Lp' "$CREDENTIALS" 2>/dev/null || stat -c '%a' "$CREDENTIALS")" != "600" ]]; then
  chmod 600 "$CREDENTIALS"
fi
# shellcheck disable=SC1090
source "$CREDENTIALS"
[[ -n "${DEVICE_LOGIN_EMAIL:-}" && -n "${DEVICE_LOGIN_PASSWORD:-}" ]] || fail "DEVICE_LOGIN_EMAIL or DEVICE_LOGIN_PASSWORD is empty."

# --- Build -----------------------------------------------------------------
if [[ "$SKIP_BUILD" == false ]]; then
  step "Building release APK"
  # Local device builds do not upload source maps to Sentry (no org/token here).
  (cd "$ROOT/android" && SENTRY_DISABLE_AUTO_UPLOAD=true ./gradlew assembleRelease -q)
fi
[[ -f "$APK" ]] || fail "No APK at $APK. Run without --skip-build."

# --- Reinstall ---------------------------------------------------------------
step "Uninstalling $PACKAGE from $ANDROID_SERIAL"
adb uninstall "$PACKAGE" >/dev/null 2>&1 || echo "(not installed)"

step "Installing release APK"
adb install "$APK" | tail -1
# Allow notifications so installment reminders work right away (Android 13+; ignored on older).
adb shell pm grant "$PACKAGE" android.permission.POST_NOTIFICATIONS >/dev/null 2>&1 || true

step "Launching app"
adb shell monkey -p "$PACKAGE" -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1

# --- UI helpers ----------------------------------------------------------------
# Dump straight to stdout so the screen text never stays on the device storage.
dump_ui() { adb exec-out uiautomator dump /dev/tty 2>/dev/null || true; }

# Prints the center "x y" of the view with this testID, or nothing.
center_of() {
  dump_ui | tr '>' '\n' | grep "resource-id=\"$1\"" | head -1 \
    | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/' \
    | awk 'NF==4 { printf "%d %d", ($1+$3)/2, ($2+$4)/2 }'
}

wait_for() {
  local id="$1" timeout="$2" point=""
  for ((i = 0; i < timeout; i += 2)); do
    point="$(center_of "$id")"
    [[ -n "$point" ]] && { echo "$point"; return 0; }
    sleep 2
  done
  return 1
}

# adb "input text" needs spaces as %s; single quotes protect the rest from the device shell.
type_text() {
  local escaped="${1//\'/\'\\\'\'}"
  escaped="${escaped// /%s}"
  adb shell "input text '$escaped'"
}

# Back closes an autofill popup or the keyboard. Only press it when one is open,
# so it never navigates away from the sign-in screen.
dismiss_overlays() {
  for _ in 1 2; do
    if dump_ui | grep -q 'autofill_dataset' \
      || adb shell dumpsys input_method | grep -q 'mInputShown=true'; then
      adb shell input keyevent KEYCODE_BACK
      sleep 0.5
    fi
  done
}

tap_field_and_type() {
  local point
  point="$(wait_for "$1" 20)" || fail "Could not find '$1' on screen."
  # shellcheck disable=SC2086
  adb shell input tap $point
  sleep 0.5
  type_text "$2"
  sleep 0.5
  dismiss_overlays
}

# --- Sign in -----------------------------------------------------------------
step "Waiting for the sign-in screen"
wait_for "email-input" 90 >/dev/null || fail "Sign-in screen did not appear in 90s."

step "Signing in"
tap_field_and_type "email-input" "$DEVICE_LOGIN_EMAIL"
tap_field_and_type "password-input" "$DEVICE_LOGIN_PASSWORD"
unset DEVICE_LOGIN_PASSWORD
submit="$(wait_for "auth-submit-button" 10)" || fail "Could not find the sign-in button."
# shellcheck disable=SC2086
adb shell input tap $submit

for ((i = 0; i < 30; i += 2)); do
  sleep 2
  if [[ -z "$(center_of "email-input")" ]]; then
    step "Signed in. Done."
    exit 0
  fi
  if [[ -n "$(center_of "auth-form-error")" ]]; then
    fail "Sign-in failed: the app showed an error. Check the credentials."
  fi
done
fail "Still on the sign-in screen after 30s."
