import type { AudioPlayer } from 'expo-audio';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const tickSource = require('../../../assets/sounds/tick.wav');

let player: AudioPlayer | null = null;

/** One shared player, made on first use. Mixes with other audio, so music the user plays never pauses. */
function getPlayer() {
  if (!player) {
    void setAudioModeAsync({ interruptionMode: 'mixWithOthers' }).catch(() => {});
    player = createAudioPlayer(tickSource);
    player.volume = 0.35;
  }
  return player;
}

/**
 * A light "tap" for picking a blank: the keyboard-tap haptic (follows the phone's touch-vibration
 * setting, no vibrate permission) and a soft, short tick. Feedback must never break the tap, so
 * every failure is ignored.
 */
export function tapFeedback() {
  void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Keyboard_Tap).catch(() => {});
  try {
    const tick = getPlayer();
    void tick.seekTo(0).then(() => tick.play()).catch(() => {});
  }
  catch {
    // Audio is optional.
  }
}
