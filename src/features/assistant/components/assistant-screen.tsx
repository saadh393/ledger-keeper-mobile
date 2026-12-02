import { useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { openConversationQueryKey, useOpenConversation } from '@/features/assistant/api/use-open-conversation';
import { useSendMessage } from '@/features/assistant/api/use-send-message';
import { AiBar } from '@/features/assistant/components/ai-bar';
import { AssistantBody } from '@/features/assistant/components/assistant-body';
import { AssistantHeader } from '@/features/assistant/components/assistant-header';
import { AssistantHistory } from '@/features/assistant/components/assistant-history';
import { AssistantKeyboardSpacer } from '@/features/assistant/components/assistant-keyboard-spacer';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { useActiveBook } from '@/features/books/hooks/use-active-book';

export function AssistantScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isHistory = useAssistantStore(state => state.view === 'history');
  const activeBook = useActiveBook();
  const conversation = useOpenConversation(activeBook.activeBookId);
  const { send, sendRecording, sendReceipt } = useSendMessage();

  React.useEffect(() => () => {
    const { selection, reset } = useAssistantStore.getState();
    if (selection)
      queryClient.removeQueries({ queryKey: openConversationQueryKey(selection.bookId) });
    reset();
  }, [queryClient]);

  useFocusEffect(React.useCallback(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const { view, setView } = useAssistantStore.getState();
      if (view !== 'history')
        return false;
      setView('thread');
      return true;
    });
    return () => subscription.remove();
  }, []));

  return (
    <View testID="assistant-screen" className="flex-1 bg-paper-100" style={{ paddingTop: insets.top }}>
      <AssistantHeader title={conversation.data?.title ?? t('assistant.sheet.title')} onClose={() => router.back()} />
      <View className="flex-1">
        {isHistory
          ? <AssistantHistory bookId={activeBook.activeBookId} openConversationId={conversation.data?.id ?? null} />
          : <AssistantBody conversation={conversation} />}
      </View>
      {isHistory
        ? <View style={{ height: insets.bottom }} />
        : (
            <>
              <AssistantKeyboardSpacer />
              <AiBar onSend={send} onReceipt={sendReceipt} onRecording={sendRecording} />
            </>
          )}
    </View>
  );
}
