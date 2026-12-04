import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import { getPermissionDenial } from '@/features/voice/utils/get-permission-denial';

/** Asks only when the user has not granted it yet. Returns why it failed, or null. */
export async function requestMicPermission() {
  const before = await getRecordingPermissionsAsync();
  return getPermissionDenial(before, before.granted ? before : await requestRecordingPermissionsAsync());
}
