import type { SendFailure } from '@/features/assistant/utils/send-retry';
import type { ReceiptImage } from '@/features/receipts/types';
import type { VoiceRecording } from '@/features/voice/utils/voice-recorder-reducer';
import { useIsFocused } from '@react-navigation/native';
import * as React from 'react';
import { Keyboard } from 'react-native';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { getDockLayout } from '@/features/assistant/utils/get-dock-layout';
import { getDockMode } from '@/features/assistant/utils/get-dock-mode';
import { getMessageLimit } from '@/features/assistant/utils/get-message-limit';
import { getAffordableVoiceSeconds, getChatCredits, getReceiptLimit, getVoiceCredits, getVoiceLimit, useRateCard } from '@/features/credits';
import { useCreditBalance } from '@/features/credits/api/use-credit-balance';
import { useReceiptCapture } from '@/features/receipts/hooks/use-receipt-capture';
import { useVoiceInput } from '@/features/voice/hooks/use-voice-input';
import { minStartSeconds } from '@/features/voice/utils/get-voice-budget';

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
  const [isUpsellOpen, setIsUpsellOpen] = React.useState(false);
  const balance = useCreditBalance().data?.balance;
  // Unknown balance: let the server decide.
  const affordableSeconds = rateCard.data && balance !== undefined ? getAffordableVoiceSeconds(rateCard.data, balance) : null;
  const voice = useVoiceInput(onRecording, { affordableSeconds, onNoCredits: () => setIsUpsellOpen(true) });
  const receipt = useReceiptCapture(onReceipt);
  const [isTyping, setIsTyping] = React.useState(false);
  const [rowWidth, setRowWidth] = React.useState(0);
  const [inputHeight, setInputHeight] = React.useState(48);
  const trimmed = text.trim();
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

  const closeKeyboard = () => {
    setIsTyping(false);
    Keyboard.dismiss();
  };

  const send = () => {
    onSend(trimmed);
    setText('');
    closeKeyboard();
  };

  // Home and Assistant both mount a bar; only the one on screen shows the paywall, once per refusal.
  const isCreditRefused = creditFailure !== null && isFocused && creditFailure !== closedFailure;
  const closeUpsell = () => {
    setIsUpsellOpen(false);
    setClosedFailure(creditFailure);
  };

  return {
    rateCard: rateCard.data,
    voiceTap: voice.tap,
    voiceHold: voice.hold,
    openUpsell: () => setIsUpsellOpen(true),
    upsell: (isUpsellOpen || isCreditRefused) && voiceCost !== null ? { balance: balance ?? 0, voiceCost, close: closeUpsell } : null,
    text,
    trimmed,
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
    canSend: Boolean(trimmed) && !limit.isOverLimit && !isChatOff && !isSending,
    canSendVoice: voice.status === 'recording' || (voice.isReviewing && (voiceDraft === null || (Boolean(voiceDraft) && !limit.isOverLimit))),
    noticeCount: (voiceDraft ?? trimmed).length,
    isVoiceOff,
    isMicOff: isChatOff || isVoiceOff || isSending,
    voiceNotice: isVoiceOff ? 'voice-unavailable' as const : voice.reason,
    receiptLimit,
    isReceiptOff,
    receiptNotice: receipt.error ?? (isReceiptOff ? 'unavailable' as const : null),
    send,
    closeKeyboard,
  };
}
