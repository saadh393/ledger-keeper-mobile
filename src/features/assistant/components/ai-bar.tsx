import type { ReceiptImage } from '@/features/receipts/types';
import type { VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { ArrowUp, Camera, ChevronDown, ChevronRight, Keyboard as KeyboardIcon, Mic, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUniwind } from 'uniwind';
import { AiBarNotice, AiDockNotice } from '@/features/assistant/components/ai-bar-notice';
import { AiDockIcon } from '@/features/assistant/components/ai-dock-icon';
import { AiDockInput } from '@/features/assistant/components/ai-dock-input';
import { AiDockSlot } from '@/features/assistant/components/ai-dock-slot';
import { AiDockSwap } from '@/features/assistant/components/ai-dock-swap';
import { AiEntryStack } from '@/features/assistant/components/ai-entry-stack';
import { AiSpeakContent } from '@/features/assistant/components/ai-speak-content';
import { AiStarters } from '@/features/assistant/components/ai-starters';
import { AiThinkingContent } from '@/features/assistant/components/ai-thinking-content';
import { SmoothKeyboardStickyView } from '@/features/assistant/components/smooth-keyboard-sticky-view';
import { useAiBar } from '@/features/assistant/hooks/use-ai-bar';
import { getVoiceCredits } from '@/features/credits';
import { OutOfCreditsSheet } from '@/features/credits/components/out-of-credits-sheet';
import { AddByHandButton } from '@/features/ledger/components/add-by-hand/add-by-hand-button';
import { ReceiptEditor } from '@/features/receipts/components/receipt-editor';
import { ReceiptSourceSheet } from '@/features/receipts/components/receipt-source-sheet';
import { VoiceLiquid } from '@/features/voice/components/voice-liquid';
import { VoiceOrbHalo } from '@/features/voice/components/voice-orb-halo';
import { VoicePanel, VoicePanelGlow } from '@/features/voice/components/voice-panel';
import { UndoSnackbar, VoiceUndoSnackbar } from '@/features/voice/components/voice-undo-snackbar';
import { VoiceWaveform } from '@/features/voice/components/voice-waveform';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type AiBarProps = {
  onSend: (text: string) => void;
  onReceipt: (image: ReceiptImage) => void;
  onRecording: (recording: VoiceRecording) => boolean;
  /** Home only: the + button over the dock, and "Add by hand" on the out-of-credits screen. */
  onAddByHand?: () => void;
};

const glass = {
  dark: { fill: 'rgba(255,255,255,0.08)', edge: 'rgba(255,255,255,0.16)' },
  light: { fill: 'rgba(255,255,255,0.7)', edge: 'rgba(0,0,0,0.08)' },
};

const transparent = 'rgba(0,0,0,0)';

/** The orb hangs 8 dp below the row, so this leaves a standard 16 dp under it. */
const recordingGap = 24;
/** Lifts a dock notice over the "Note discarded · Undo" snackbar when both show. */
const undoClearance = 64;
/**
 * While recording, the bar's outer view reaches this share of the screen above the dock, without taking
 * layout space, so the floating voice panel sits inside it and receives touches (caret, selection).
 */
const panelRoomShare = 0.6;

// The dock is one surface; its slots, panel and sheets share the bar state. Splitting it reads worse.
// eslint-disable-next-line max-lines-per-function
export function AiBar({ onSend, onReceipt, onRecording, onAddByHand }: AiBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const themeColors = useThemeColors();
  const { theme } = useUniwind();
  const bar = useAiBar(onSend, onReceipt, onRecording);
  const [barHeight, setBarHeight] = React.useState(0);
  const [panelHeight, setPanelHeight] = React.useState(0);
  const panelRoom = Math.round(useWindowDimensions().height * panelRoomShare);
  const { mode, layout, voice, receipt } = bar;
  const glassTone = glass[theme === 'dark' ? 'dark' : 'light'];
  const isRecording = mode === 'recording';
  // Android back first closes what the dock has open, like its own buttons, before it can leave the app:
  // recording → stop and discard (with Undo); typing → back to the idle dock (text and cards are kept).
  const backRef = React.useRef<() => void>(() => {});
  React.useEffect(() => {
    backRef.current = isRecording ? voice.discard : bar.closeKeyboard;
  });
  const isOpen = isRecording || mode === 'typing';
  React.useEffect(() => {
    if (!isOpen)
      return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      backRef.current();
      return true;
    });
    return () => subscription.remove();
  }, [isOpen]);
  const voicePhase = voice.isReviewing ? 'review' : voice.isFinishing ? 'finishing' : voice.liveStatus;
  const showSend = mode === 'typing' && Boolean(bar.trimmed);
  const showNext = mode === 'typing' && bar.needsNext;
  const { entries, starters } = bar;
  const surface = themeColors['surface-container'];
  const ink = themeColors['ink-700'];
  const onAccent = themeColors['on-accent'];
  const notices = { voiceNotice: bar.voiceNotice, receiptNotice: bar.receiptNotice };

  return (
    <SmoothKeyboardStickyView openedOffset={insets.bottom} pointerEvents="box-none" style={isRecording ? { marginTop: -panelRoom, paddingTop: panelRoom } : undefined}>
      <View testID="ai-bar" onLayout={event => setBarHeight(event.nativeEvent.layout.height)}>
        {voice.canUndoDiscard && !isRecording ? <VoiceUndoSnackbar barHeight={barHeight} onUndo={voice.undoDiscard} /> : null}
        {starters.canUndo && !isRecording ? <UndoSnackbar testID="ai-starters-undo" message={t('assistant.starters.hidden')} action={t('assistant.starters.undo')} barHeight={barHeight} onUndo={starters.undo} /> : null}
        {isRecording ? null : <AiDockNotice {...notices} bottom={barHeight + (voice.canUndoDiscard ? undoClearance : 8)} />}
        {onAddByHand && mode === 'idle' && barHeight > 0 && !voice.canUndoDiscard ? <AddByHandButton bottom={barHeight + 12} onPress={onAddByHand} /> : null}
        {/* Cards and starters float over the screen: no dock background behind them. */}
        {mode === 'typing'
          ? (
              <View>
                <AiEntryStack entries={entries} />
                {starters.visible ? <View className="px-3"><AiStarters onPick={entries.start} onHide={starters.hide} /></View> : null}
              </View>
            )
          : null}
        <View testID="ai-dock" className="bg-paper-100 px-3 pt-2" style={{ paddingBottom: insets.bottom + (isRecording ? recordingGap : 8) }}>
          {isRecording ? <VoicePanelGlow voice={voice} panelHeight={panelHeight} /> : null}
          <View testID="ai-dock-row" onLayout={event => bar.setRowWidth(event.nativeEvent.layout.width)} style={{ height: layout.height }}>
            {bar.rowWidth
              ? (
                  <>
                    {voice.status === 'recording' ? <VoiceOrbHalo frame={layout.center} level={voice.level} color={themeColors.accent} /> : null}
                    <AiDockSlot frame={layout.left} color={isRecording ? glassTone.fill : surface} borderColor={isRecording ? glassTone.edge : transparent}>
                      <AiDockSwap key={isRecording || mode === 'typing' ? mode : 'camera'}>
                        {isRecording
                          ? <AiDockIcon testID="voice-discard" icon={X} label={t(voice.isAppending ? 'voice.stopAdding' : 'voice.discard')} color={themeColors['ink-900']} onPress={voice.discard} />
                          : mode === 'typing'
                            ? <AiDockIcon testID="ai-bar-close-keyboard" icon={ChevronDown} label={t('assistant.bar.closeKeyboard')} color={ink} onPress={bar.closeKeyboard} />
                            : (
                                <AiDockIcon
                                  testID="ai-bar-camera"
                                  icon={Camera}
                                  label={t(bar.isReceiptOff ? 'receipts.unavailable' : 'assistant.bar.camera')}
                                  color={ink}
                                  onPress={receipt.open}
                                  disabled={bar.receiptLimit === null || receipt.step !== 'idle' || bar.isSending}
                                />
                              )}
                      </AiDockSwap>
                    </AiDockSlot>
                    <AiDockSlot
                      frame={layout.center}
                      gesture={bar.holdToTalk}
                      color={mode === 'idle' ? themeColors.accent : isRecording ? glassTone.fill : surface}
                      borderColor={mode === 'typing' ? themeColors['border-strong'] : isRecording ? glassTone.edge : transparent}
                    >
                      <AiDockSwap key={voice.isReviewing ? (voice.canAddMore ? 'add-more' : 'record-again') : mode}>
                        {mode === 'idle'
                          ? <AiSpeakContent label={t(bar.isVoiceOff ? 'voice.unavailable' : 'assistant.bar.mic')} disabled={bar.isMicOff} onPress={bar.voiceTap} />
                          : mode === 'typing'
                            ? (
                                <AiDockInput
                                  value={entries.field ? entries.field.value : bar.text}
                                  editable={!bar.isChatOff}
                                  onChangeText={entries.field ? entries.field.onChange : bar.setText}
                                  onHeightChange={bar.setInputHeight}
                                  onBlur={() => !bar.trimmed && !entries.hasEntries && bar.setIsTyping(false)}
                                  placeholder={entries.field ? entries.field.placeholder : entries.hasEntries ? t('assistant.starters.nextPlaceholder') : undefined}
                                  numeric={entries.field?.numeric}
                                  onSubmit={entries.field && entries.entry?.text === null ? entries.next : undefined}
                                />
                              )
                            : voice.isReviewing
                              ? <AiDockIcon testID="voice-record-again" icon={Mic} plusMark={voice.canAddMore} label={t(voice.canAddMore ? 'voice.addMore' : 'voice.recordAgain')} color={themeColors['ink-900']} onPress={bar.voiceTap} />
                              : isRecording
                                ? (
                                    <>
                                      <VoiceLiquid progress={voice.silenceProgress} size={layout.center.width} color={themeColors.accent} />
                                      <VoiceWaveform level={voice.level} color={themeColors.accent} />
                                    </>
                                  )
                                : <AiThinkingContent />}
                      </AiDockSwap>
                    </AiDockSlot>
                    <AiDockSlot frame={layout.right} color={isRecording || showSend || showNext ? themeColors.accent : surface} borderColor={transparent}>
                      <AiDockSwap key={isRecording ? 'send-voice' : showNext ? 'next' : showSend ? 'send' : mode === 'typing' ? 'mic' : 'keyboard'}>
                        {isRecording
                          ? <AiDockIcon testID="voice-send" icon={ArrowUp} label={t('voice.send')} color={onAccent} onPress={voice.send} disabled={!bar.canSendVoice} />
                          : showNext
                            ? <AiDockIcon testID="ai-bar-next" icon={ChevronRight} label={t('assistant.starters.next')} color={onAccent} onPress={entries.next} />
                            : showSend
                              ? <AiDockIcon testID="ai-bar-send" icon={ArrowUp} label={t('assistant.bar.send')} color={onAccent} onPress={bar.send} disabled={!bar.canSend} />
                              : mode === 'typing'
                                ? <AiDockIcon testID="ai-bar-voice" icon={Mic} label={t('assistant.bar.mic')} color={ink} onPress={bar.voiceTap} disabled={bar.isMicOff} />
                                : <AiDockIcon testID="ai-bar-keyboard" icon={KeyboardIcon} label={t('assistant.bar.keyboard')} color={ink} onPress={() => bar.setIsTyping(true)} disabled={bar.isChatOff || bar.isSending} />}
                      </AiDockSwap>
                    </AiDockSlot>
                  </>
                )
              : null}
          </View>
          <AiBarNotice {...notices} chatCredits={bar.chatCredits} count={bar.noticeCount} max={bar.maxChars} showCounter={bar.limit.showCounter} isOverLimit={bar.limit.isOverLimit} />
        </View>
      </View>
      {isRecording
        ? (
            <VoicePanel
              voice={voice}
              barHeight={barHeight}
              phase={voicePhase}
              credits={bar.rateCard ? getVoiceCredits(bar.rateCard, voice.elapsedSeconds) : null}
              onGetCredits={bar.openUpsell}
              notice={<AiDockNotice {...notices} />}
              onHeightChange={setPanelHeight}
            />
          )
        : null}
      {bar.upsell ? <OutOfCreditsSheet balance={bar.upsell.balance} voiceCost={bar.upsell.voiceCost} affordableSeconds={bar.upsell.affordableSeconds} cause={bar.upsell.cause} onDismiss={bar.upsell.close} onAddByHand={onAddByHand} /> : null}
      {receipt.step === 'choosing' ? <ReceiptSourceSheet onSelect={receipt.choose} onDismiss={receipt.dismiss} /> : null}
      {receipt.source && bar.receiptLimit !== null
        ? <ReceiptEditor source={receipt.source} maxBytes={bar.receiptLimit} onReady={receipt.finish} onCancel={receipt.cancel} />
        : null}
    </SmoothKeyboardStickyView>
  );
}
