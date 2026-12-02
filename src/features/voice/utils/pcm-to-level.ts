import { meteringToLevel } from '@/features/voice/utils/metering-to-level';

export function pcmToLevel(bytes: Uint8Array): number {
  const samples = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
  if (!samples.length)
    return 0;
  let sum = 0;
  for (const sample of samples)
    sum += sample * sample;
  const rms = Math.sqrt(sum / samples.length) / 32768;
  return meteringToLevel(rms > 0 ? 20 * Math.log10(rms) : undefined);
}
