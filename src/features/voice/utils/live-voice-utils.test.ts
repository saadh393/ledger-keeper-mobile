import { base64ToBytes } from '@/features/voice/utils/base64-to-bytes';
import { pcmToLevel } from '@/features/voice/utils/pcm-to-level';
import { readSonioxTokens } from '@/features/voice/utils/read-soniox-tokens';
import { tailLiveText } from '@/features/voice/utils/tail-live-text';
import { toFileUri } from '@/features/voice/utils/to-file-uri';

describe('readSonioxTokens', () => {
  it('appends final tokens and keeps the rest as a preview', () => {
    const text = readSonioxTokens('আম ', [
      { text: 'কিনেছি', is_final: true },
      { text: ' ৫০০', is_final: false },
    ]);
    expect(text).toEqual({ final: 'আম কিনেছি', interim: ' ৫০০' });
  });

  it('drops control tokens', () => {
    expect(readSonioxTokens('Lunch', [{ text: '<fin>', is_final: true }]).final).toBe('Lunch');
  });
});

describe('pcmToLevel', () => {
  it('is silent for zero samples and loud for a full-scale signal', () => {
    expect(pcmToLevel(new Uint8Array(320))).toBe(0);
    const loud = new Int16Array(160).fill(32767);
    expect(pcmToLevel(new Uint8Array(loud.buffer))).toBeCloseTo(1, 2);
  });
});

describe('base64ToBytes', () => {
  it('decodes base64 into bytes', () => {
    expect([...base64ToBytes('AQID')]).toEqual([1, 2, 3]);
  });
});

describe('toFileUri', () => {
  it('turns Java and bare paths into file URIs', () => {
    expect(toFileUri('file:/data/note.wav')).toBe('file:///data/note.wav');
    expect(toFileUri('/data/note.wav')).toBe('file:///data/note.wav');
    expect(toFileUri('file:///data/note.wav')).toBe('file:///data/note.wav');
  });
});

describe('tailLiveText', () => {
  it('keeps short text as it is', () => {
    expect(tailLiveText({ final: 'lunch 250', interim: ' and' }, 40)).toEqual({ final: 'lunch 250', interim: ' and' });
  });

  it('keeps the newest whole words and the interim part', () => {
    expect(tailLiveText({ final: 'rice 500 oil 300 eggs 120', interim: ' milk' }, 16)).toEqual({ final: '…eggs 120', interim: ' milk' });
  });
});
