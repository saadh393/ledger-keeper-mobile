import type { ListRenderItem } from 'react-native';
import type { Conversation } from '@/features/assistant/schemas/conversation-schema';
import type { ThreadItem } from '@/features/assistant/utils/group-messages-by-day';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList } from 'react-native';
import { AssistantDayDivider } from '@/features/assistant/components/assistant-day-divider';
import { AssistantLoadEarlier } from '@/features/assistant/components/assistant-load-earlier';
import { AssistantMessage } from '@/features/assistant/components/assistant-message';
import { AssistantPendingMessage } from '@/features/assistant/components/assistant-pending-message';
import { groupMessagesByDay } from '@/features/assistant/utils/group-messages-by-day';
import { formatDayHeader } from '@/lib/format/day-header';
import { toDayKey } from '@/lib/format/day-key';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

const invertedRise = -6;

export function AssistantThread({ conversation }: { conversation: Conversation | null | undefined }) {
  const { i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const today = toDayKey(new Date());
  const currency = conversation?.currency;
  const [seenIds] = React.useState(() => new Set(conversation?.messages.map(message => message.id)));
  const items = React.useMemo(() => groupMessagesByDay(conversation?.messages ?? []).reverse(), [conversation?.messages]);

  const renderItem = React.useCallback<ListRenderItem<ThreadItem>>(
    ({ item }) => (item.type === 'day'
      ? <AssistantDayDivider label={formatDayHeader(item.day, locale, today)} />
      : (
          <AssistantMessage
            message={item.message}
            currency={currency}
            enterOffset={item.message.role === 'ai' && !seenIds.has(item.message.id) ? invertedRise : undefined}
          />
        )),
    [locale, today, currency, seenIds],
  );

  return (
    <FlatList
      inverted
      testID="assistant-thread"
      data={items}
      renderItem={renderItem}
      keyExtractor={item => item.key}
      ListHeaderComponent={AssistantPendingMessage}
      ListFooterComponent={conversation?.hasMore ? <AssistantLoadEarlier conversation={conversation} /> : null}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 8 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      removeClippedSubviews={false}
      initialNumToRender={12}
      windowSize={11}
    />
  );
}
