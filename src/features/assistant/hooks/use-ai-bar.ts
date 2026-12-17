import type { SendFailure } from '@/features/assistant/utils/send-retry';
import type { CreditGateCause } from '@/features/credits/components/out-of-credits-sheet';
import type { ReceiptImage } from '@/features/receipts/types';
import type { VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { useIsFocused } from '@react-navigation/native';
import * as React from 'react';
import { Keyboard } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import { useStarterEntries } from '@/features/assistant/hooks/use-starter-entries';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { useStartersStore } from '@/features/assistant/store/use-starters-store';
import { getDockLayout } from '@/features/assistant/utils/get-dock-layout';
import { getDockMode } from '@/features/assistant/utils/get-dock-mode';
import { getMessageLimit } from '@/features/assistant/utils/get-message-limit';
import { getAffordableVoiceSeconds, getChatCredits, getReceiptLimit, getVoiceCredits, getVoiceLimit, useRateCard } from '@/features/credits';
import { useCreditBalance } from '@/features/credits/api/use-credit-balance';
import { useReceiptCapture } from '@/features/receipts/hooks/use-receipt-capture';
import { useVoiceInput } from '@/features/voice/hooks/use-voice-input';
import { getNoteBudget, minStartSeconds } from '@/features/voice/utils/get-voice-budget';

/** A hold keeps going while the finger drifts; only lifting it ends the hold. */
const holdSlop = 10000;

// The dock is one surface: text, voice, receipts and the paywall share its state. Splitting it reads worse.
// eslint-disable-next-line max-lines-per-function
export function useAiBar(onSend: (text: string) => void, onReceipt: (image: ReceiptImage) => void, onRecording: (recording: VoiceRecording) => boolean) {
  const rateCard = useRateCard();
  const text = useAssistantStore(state => state.draft);
  const setText = useAssistantStore(state => state.setDraft);
  const isSending = useAssistantStore(state => state.pending?.failure === null);
  const isVoiceDisabled = useAssistantStore(state => Boolean(state.pending?.voice) && state.pending?.failure?.reason === 'disabled');
  // A voice send the server refused for credits. A new object on every refusal, so each one opens the paywall.
  const creditFailure = useAssistantStore(state => state.pending?.voice && state.pending.failure?.reason === 'credits' ? state.pending.failure : null);
  const isFocused = useIsFocused();
  const [closedFailure, setClosedFailure] = React.useState<SendFailure | null>(null);
  const [upsellCause, setUpsellCause] = React.useState<CreditGateCause | null>(null);
  const creditBalance = useCreditBalance();
  const balance = creditBalance.data?.balance;
  // Unknown balance: let the server decide.
  const affordableSeconds = rateCard.data && balance !== undefined ? getAffordableVoiceSeconds(rateCard.data, balance) : null;
  // The cached balance is not refreshed while the app runs (screens stay mounted), so credits added
  // elsewhere would keep the gate shut until a restart. Each refusal reloads it; the next tap uses the fresh value.
  const askForCredits = (cause: CreditGateCause) => {
    setUpsellCause(cause);
    void creditBalance.refetch();
  };
  const voice = useVoiceInput(onRecording, { affordableSeconds, onNoCredits: askForCredits });
  const receipt = useReceiptCapture(onReceipt);
  const [isTyping, setIsTyping] = React.useState(false);
  const [rowWidth, setRowWidth] = React.useState(0);
  const [inputHeight, setInputHeight] = React.useState(48);
  const entries = useStarterEntries();
  const showStarters = useStartersStore(state => state.showStarters);
  const setShowStarters = useStartersStore(state => state.setShowStarters);
  const [canUndoHide, setCanUndoHide] = React.useState(false);
  // With cards, the message is every card plus anything typed after "Add another".
  const trimmed = entries.hasEntries ? entries.message(text) : text.trim();
  const maxChars = rateCard.data?.limits.maxMessageChars;
  const chatCredits = rateCard.data ? getChatCredits(rateCard.data) : undefined;
  const isChatOff = chatCredits === null;
  const voiceDraft = voice.isReviewing ? voice.draft?.trim() ?? null : null;
  // While reviewing a voice draft, the counter and limit follow the draft instead of the typed text.
  const limit = getMessageLimit((voiceDraft ?? trimmed).length, maxChars);
  const isVoiceOff = isVoiceDisabled || Boolean(rateCard.data && getVoiceLimit(rateCard.data) === null);
  const receiptLimit = getReceiptLimit(rateCard.data);
  const isReceiptOff = Boolean(rateCard.data) && receiptLimit === null;
  // Cost of the shortest note voice lets you start. The paywall shows it; the server still enforces credits.
  const voiceCost = rateCard.data ? getVoiceCredits(rateCard.data, minStartSeconds) : null;
  const mode = getDockMode({ voiceStatus: voice.status, isTyping, isSending });
  const isMicOff = isChatOff || isVoiceOff || isSending;

  // Hold-to-talk lives on the centre slot, not on the button in it: the button is swapped out the moment
  // recording starts, and a removed button never hears the finger lift (the note then ran on to its cap).
  const holdHandlers = React.useRef({ hold: voice.hold, release: voice.release });
  React.useEffect(() => {
    holdHandlers.current = { hold: voice.hold, release: voice.release };
  });
  const canHold = mode === 'recording' || (mode === 'idle' && !isMicOff);
  const holdToTalk = React.useMemo(() => Gesture.LongPress()
    .enabled(canHold)
    .maxDistance(holdSlop)
    .shouldCancelWhenOutside(false)
    .runOnJS(true)
    .onStart(() => holdHandlers.current.hold())
    .onFinalize(() => void holdHandlers.current.release()), [canHold]);

  const closeKeyboard = () => {
    setIsTyping(false);
    Keyboard.dismiss();
  };

  const send = () => {
    onSend(trimmed);
    setText('');
    entries.reset();
    closeKeyboard();
  };

  // × on the starters: off until turned on again (here with Undo, or in Settings).
  React.useEffect(() => {
    if (!canUndoHide)
      return;
    const timer = setTimeout(() => setCanUndoHide(false), 5000);
    return () => clearTimeout(timer);
  }, [canUndoHide]);
  const starters = {
    visible: mode === 'typing' && showStarters && !entries.entry && !text,
    hide: () => {
      setShowStarters(false);
      setCanUndoHide(true);
    },
    canUndo: canUndoHide,
    undo: () => {
      setShowStarters(true);
      setCanUndoHide(false);
    },
  };

  // Home and Assistant both mount a bar; only the one on screen shows the paywall, once per refusal.
  const isCreditRefused = creditFailure !== null && isFocused && creditFailure !== closedFailure;
  const closeUpsell = () => {
    setUpsellCause(null);
    setClosedFailure(creditFailure);
  };
  // What the balance still pays for after the note in Review (a fresh note when it cannot join). Unknown balance: 0, the server refused.
  const creditSeconds = getNoteBudget(voice, voice.maxSeconds, affordableSeconds)?.creditSeconds ?? 0;

  return {
    rateCard: rateCard.data,
    voiceTap: voice.tap,
    holdToTalk,
    /** The "Get credits" link on the credit-limit line in Review. */
    openUpsell: () => askForCredits('note-at-cap'),
    upsell: (upsellCause || isCreditRefused) && voiceCost !== null
      ? {
          balance: balance ?? 0,
          voiceCost,
          affordableSeconds: Number.isFinite(creditSeconds) ? creditSeconds : 0,
          minSeconds: minStartSeconds,
          cause: upsellCause ?? 'server' as const,
          close: closeUpsell,
        }
      : null,
    text,
    trimmed,
    entries,
    starters,
    /** A card still has blanks: the right button moves to the next one instead of sending. */
    needsNext: entries.hasEntries && !entries.isReady,
    setText,
    isSending,
    voice,
    receipt,
    mode,
    layout: getDockLayout(rowWidth, mode, inputHeight),
    rowWidth,
    setRowWidth,
    setInputHeight,
    setIsTyping,
    chatCredits,
    isChatOff,
    maxChars,
    limit,
    canSend: Boolean(trimmed) && (!entries.hasEntries || entries.isReady) && !limit.isOverLimit && !isChatOff && !isSending,
    canSendVoice: voice.status === 'recording' || (voice.isReviewing && (voiceDraft === null || (Boolean(voiceDraft) && !limit.isOverLimit))),
    noticeCount: (voiceDraft ?? trimmed).length,
    isVoiceOff,
    isMicOff,
    voiceNotice: isVoiceOff ? 'voice-unavailable' as const : voice.reason,
    receiptLimit,
    isReceiptOff,
    receiptNotice: receipt.error ?? (isReceiptOff ? 'unavailable' as const : null),
    send,
    closeKeyboard,
  };
}
