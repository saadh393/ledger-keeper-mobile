export const useAudioRecorder = jest.fn(() => ({
  startRecording: jest.fn(async () => ({ fileUri: 'file:///note.wav', mimeType: 'audio/wav' })),
  stopRecording: jest.fn(async () => ({ fileUri: 'file:///note.wav', durationMs: 0, size: 0, mimeType: 'audio/wav' })),
  isRecording: false,
  durationMs: 0,
}));
