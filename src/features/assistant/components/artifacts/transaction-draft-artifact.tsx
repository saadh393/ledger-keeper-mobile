import type { TransactionDraftArtifactData } from '@/features/assistant/schemas/draft-artifact-schemas';
import type { DraftValues } from '@/features/assistant/utils/draft-confirm-input';
import type { Language } from '@/lib/i18n/resources';
import { Check, Pencil } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useDraftAction } from '@/features/assistant/api/use-draft-action';
import { ArtifactCard } from '@/features/assistant/components/artifacts/artifact-card';
import { useAutoOpen } from '@/features/assistant/components/artifacts/artifact-motion';
import { ArtifactTransactionRow } from '@/features/assistant/components/artifacts/artifact-transaction-row';
import { CountPill } from '@/features/assistant/components/artifacts/count-pill';
import { DraftFooter } from '@/features/assistant/components/artifacts/draft-footer';
import { DraftDiscardedLine } from '@/features/assistant/components/artifacts/draft-outcome';
import { TransactionDraftBody } from '@/features/assistant/components/artifacts/transaction-draft-body';
import { TransactionPreviewRow } from '@/features/assistant/components/artifacts/transaction-draft-preview';
import { useSentenceTray } from '@/features/assistant/hooks/use-sentence-tray';
import { transactionDraftArtifactSchema } from '@/features/assistant/schemas/draft-artifact-schemas';
import { toDraftConfirmInput, toDraftValues } from '@/features/assistant/utils/draft-confirm-input';
import { toDraftTransaction } from '@/features/assistant/utils/to-draft-transaction';
import { missingTransactionSlots } from '@/features/assistant/utils/transaction-draft-slots';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { standardEasing } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';

export type TransactionDraftArtifactProps = {
  data: TransactionDraftArtifactData;
  currency: string;
  artifactId: string;
};

/**
 * Transaction draft as one sentence card with a live preview of the ledger
 * row it becomes (`_ui/transaction-draft.md`). On save everything around the
 * preview folds away and the row stays: no card swap.
 */
export function TransactionDraftArtifact({ data, currency, artifactId }: TransactionDraftArtifactProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const [values, setValues] = React.useState(() => toDraftValues(data));
  const [typing, setTyping] = React.useState<'amount' | 'title' | null>(null);
  const action = useDraftAction(artifactId, data, transactionDraftArtifactSchema);
  const [firstStatus] = React.useState(data.status);
  const [live, setLive] = React.useState(false);
  if (!live && data.status !== firstStatus)
    setLive(true);

  const missing = missingTransactionSlots(values);
  const tray = useSentenceTray(missing);
  useAutoOpen(artifactId, firstStatus === 'draft', () => tray.open(missing[0] ?? null));

  if (data.status === 'saved') {
    const row = toDraftTransaction(data);
    return (
      <ArtifactCard
        testID="draft-saved"
        morph
        label={t(row.kind === 'income' ? 'assistant.draft.incomeSaved' : 'assistant.draft.expenseSaved')}
        icon={Check}
        tone={row.deleted ? 'info' : 'income'}
      >
        <SavedRow data={data} values={values} currency={currency} artifactId={artifactId} locale={locale} live={live} />
      </ArtifactCard>
    );
  }

  if (data.status === 'dismissed') {
    return (
      <ArtifactCard testID="draft-dismissed" morph labelDown label={values.title.trim() || t('assistant.draft.untitled')} icon={Pencil} tone="muted">
        <DraftDiscardedLine action={action} live={live} />
      </ArtifactCard>
    );
  }

  const input = toDraftConfirmInput(values);
  const disabled = Boolean(action.pending);
  return (
    <ArtifactCard
      testID="draft-editor"
      morph
      label={t(values.kind === 'income' ? 'assistant.draft.newIncome' : values.kind === 'expense' ? 'assistant.draft.newExpense' : 'assistant.draft.newEntry')}
      icon={Pencil}
      tone="warning"
      meta={<CountPill testID="draft-count" text={missing.length ? t('assistant.draft.left', { count: missing.length }) : t('assistant.draft.ready')} tone={missing.length ? 'gaps' : 'ready'} />}
      footer={(
        <DraftFooter
          testIDPrefix="draft"
          action={action}
          gaps={!input}
          saving={action.pending === 'confirm'}
          saveLabel={t('assistant.draft.save')}
          savingLabel={t('assistant.draft.saving')}
          onSave={() => input && action.run({ type: 'confirm', input })}
          onBlocked={tray.blocked}
        />
      )}
    >
      <View pointerEvents={disabled ? 'none' : 'auto'} className="pt-2">
        <TransactionDraftBody
          data={data}
          values={values}
          set={(next, typed) => {
            setValues(next);
            setTyping(typed ?? null);
          }}
          typing={typing}
          tray={tray}
          currency={currency}
          locale={locale}
          disabled={disabled}
        />
      </View>
    </ArtifactCard>
  );
}

type SavedRowProps = {
  data: TransactionDraftArtifactData;
  values: DraftValues;
  currency: string;
  artifactId: string;
  locale: Language;
  live: boolean;
};

const foldMs = 600;

/**
 * Saved body. Live: the preview box loses its fill and side padding (600 ms)
 * while the card folds around it, then the real row (expand, copy, delete)
 * takes its place with the same layout. History: the real row at once.
 */
function SavedRow({ data, values, currency, artifactId, locale, live }: SavedRowProps) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const [folded, setFolded] = React.useState(!live || reducedMotion);
  const progress = useSharedValue(folded ? 1 : 0);
  const fill = colors['paper-100'];
  const clear = withAlpha(fill, 0);

  React.useEffect(() => {
    if (folded)
      return;
    progress.set(withTiming(1, { duration: foldMs, easing: standardEasing }, (finished) => {
      if (finished)
        scheduleOnRN(setFolded, true);
    }));
  }, [folded, progress]);

  const box = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.get(), [0, 1], [fill, clear]),
    paddingHorizontal: 14 * (1 - progress.get()),
  }));

  if (folded) {
    return (
      <View className="-mx-4 -mb-2">
        <ArtifactTransactionRow row={toDraftTransaction(data)} currency={currency} artifactId={artifactId} />
      </View>
    );
  }
  return (
    <Animated.View style={box} className="-mb-2 rounded-2xl">
      <TransactionPreviewRow values={values} original={data.original} currency={currency} locale={locale} typing={null} />
    </Animated.View>
  );
}
