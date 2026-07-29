import { useObject } from '@ai-sdk/react';
import { useEffect, useCallback } from 'react';
import { TeacherResponseSchema } from '@/lib/schemas';
import { useAppStore } from '@/store/useAppStore';
import { Message } from '@/types';

export function useChatStream() {
  const isStreaming = useAppStore((state) => state.isStreaming);

  const addMessage = useAppStore((state) => state.addMessage);
  const updateStreamingResponse = useAppStore(
    (state) => state.updateStreamingResponse
  );
  const finishStreaming = useAppStore((state) => state.finishStreaming);
  const setError = useAppStore((state) => state.setError);

  const { submit, object, error, isLoading } = useObject({
    api: '/api/chat',
    schema: TeacherResponseSchema,
    onFinish() {
      finishStreaming();
    },
  });

  useEffect(() => {
    if (error) {
      setError(error.message);
    }
  }, [error, setError]);

  useEffect(() => {
    if (object) {
      updateStreamingResponse(object);
    }
  }, [object, updateStreamingResponse]);

  const sendMessage = useCallback(
    (content: string) => {
      if (isStreaming) return;

      const userMessage: Message = { role: 'user', content };
      addMessage(userMessage);

      const currentMessages = useAppStore.getState().messages;
      submit({ messages: currentMessages });
    },
    [isStreaming, addMessage, submit]
  );

  return {
    sendMessage,
    isStreaming: isStreaming || isLoading,
    error,
  };
}
