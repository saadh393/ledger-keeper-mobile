import type { TFunction } from 'i18next';
import type { ClarificationArtifactData } from '@/features/assistant/schemas/draft-artifact-schemas';
import { Check, Sparkles } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useOpenConversation } from '@/features/assistant/api/use-open-conversation';
import { useSendMessage } from '@/features/assistant/api/use-send-message';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { sentenceMotion, useAutoOpen } from '@/features/assistant/components/artifacts/artifact-motion';
import { ArtifactTray } from '@/features/assistant/components/artifacts/artifact-tray';
import { ClarificationControl } from '@/features/assistant/components/artifacts/clarification-control';
import { CountPill } from '@/features/assistant/components/artifacts/count-pill';
import { Sentence } from '@/features/assistant/components/artifacts/sentence';
import { SentenceSlot } from '@/features/assistant/components/artifacts/sentence-slot';
import { useSentenceTray } from '@/features/assistant/hooks/use-sentence-tray';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { findClarificationAnswer } from '@/features/assistant/utils/find-clarification-answer';
import { formatClarificationAnswer } from '@/features/assistant/utils/format-clarification-answer';
import { useActiveBook } from '@/features/books/hooks/use-active-book';
import { getChatCredits, useRateCard } from '@/features/credits';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';
import { currencySymbol } from '@/lib/format/currency';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type ClarificationArtifactProps = {
  data: ClarificationArtifactData;
  currency: string;
  artifactId: string;
};

const order = ['answer'] as const;

/**
 * A question from the AI as a sentence with one blank (`_ui/clarification.md`).
 * Answering sends the value as a chat message; the same card then closes
 * with a green check.
 */
export function ClarificationArtifact({ data, currency, artifactId }: ClarificationArtifactProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const conversation = useOpenConversation(useActiveBook().activeBookId);
  const rateCard = useRateCard();
  const { send } = useSendMessage();
  const pending = useAssistantStore(state => state.pending);
  const isChatOff = rateCard.data ? getChatCredits(rateCard.data) === null : false;
  const answer = data.state.status === 'answered' ? data.state.value : findClarificationAnswer(conversation.data?.messages ?? [], artifactId);
  const { control } = data;

  const [value, setValue] = React.useState('');
  const [typing, setTyping] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const hold = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(hold.current), []);
  // A failed send unlocks the tray and keeps the value.
  const failed = Boolean(pending && pending.failure !== null);
  const sending = sent && !failed && answer === null;
  const valid = control.type === 'amount' ? parseAmount(value) > 0 : Boolean(value.trim());
  const issues = valid ? [] : order;
  const tray = useSentenceTray<'answer'>(issues);
  useAutoOpen(artifactId, answer === null, () => tray.open('answer'));

  const submit = (next: string) => {
    if (sending || isChatOff || pending?.failure === null)
      return;
    setSent(true);
    send(next.trim());
  };
  const onSend = () => (valid ? submit(value) : tray.shakeTray());
  const onPick = (next: string) => {
    if (sending)
      return;
    setValue(next);
    setTyping(false);
    clearTimeout(hold.current);
    hold.current = setTimeout(() => submit(next), sentenceMotion.answerHoldMs);
  };

  const answered = answer !== null;
  const shown = answered ? answer : value;
  const placeholder = slotPlaceholder(control, t, currencySymbol(currency, locale).trim());
  const filled = answered || valid;
  const slotText = filled ? formatClarificationAnswer(control, shown, { locale, currency }) : placeholder;
  const context = data.summary || data.question;
  const count = sending ? t('assistant.clarification.sending') : valid ? t('assistant.clarification.ready') : t('assistant.clarification.left');

  return (
    <ArtifactCard
      testID={answered ? 'clarification-answered' : 'clarification-artifact'}
      morph
      summary={answered ? `${data.question} ${slotText}` : undefined}
      label={t(answered ? 'assistant.clarification.answered' : 'assistant.clarification.title')}
      icon={answered ? Check : Sparkles}
      tone={answered ? 'income' : 'warning'}
      meta={answered ? null : <CountPill testID="clarification-count" text={count} tone={valid || sending ? 'ready' : 'gaps'} />}
    >
      <View className="pt-2">
        <Sentence
          template={`${context.replace(/\[/g, '(').replace(/\]/g, ')')} [answer]`}
          parts={{
            answer: (
              <SentenceSlot
                testID="clarification-slot"
                text={slotText}
                state={answered ? 'filled' : tray.active ? 'active' : filled ? 'filled' : 'empty'}
                wasEmpty={!filled}
                live={typing}
                lines={2}
                numeric={control.type === 'amount'}
                shake={tray.slotShake}
                onPress={answered ? undefined : () => tray.toggle('answer')}
                accessibilityLabel={`${data.question}, ${filled ? slotText : t('assistant.draft.notSet')}`}
                accessibilityHint={answered ? undefined : t('assistant.draft.slotHint')}
              />
            ),
          }}
        />
        <ArtifactTray
          testID="clarification-tray"
          active={answered ? null : tray.active}
          order={order}
          shake={tray.trayShake}
          locked={sending || isChatOff}
          below={isChatOff ? <Text testID="clarification-unavailable" className="mt-2 text-meta text-clay-500">{t('assistant.clarification.unavailable')}</Text> : null}
        >
          <ClarificationControl
            control={control}
            caption={data.summary ? data.question : null}
            value={value}
            valid={valid}
            onChange={(next) => {
              setValue(next);
              setTyping(true);
            }}
            onSend={onSend}
            onPick={onPick}
            sending={sending}
            locked={isChatOff}
            currency={currency}
            locale={locale}
          />
        </ArtifactTray>
      </View>
    </ArtifactCard>
  );
}

/** The empty blank: "৳ how much", "your answer", "choose one", or the toggle choices ("income / expense"). */
function slotPlaceholder(control: ClarificationArtifactData['control'], t: TFunction, symbol: string) {
  if (control.type === 'amount')
    return t('assistant.clarification.slotAmount', { symbol });
  if (control.type === 'text')
    return t('assistant.clarification.slotText');
  if (control.type === 'select')
    return t('assistant.clarification.slotSelect');
  return control.options.map(option => option.label.toLowerCase()).join(' / ');
}
