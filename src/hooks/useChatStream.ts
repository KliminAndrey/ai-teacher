'use client';

import { useCallback, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Message, TeacherResponse } from '@/types';
import { logInfo, logError, logDebug, logWarn } from '@/lib/clientLogger';

export function useChatStream() {
  const isStreaming = useAppStore((state) => state.isStreaming);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (isStreaming) {
        logWarn('sendMessage blocked: already streaming');
        return;
      }

      logInfo('sendMessage called', { contentLength: content.length });

      const userMessage: Message = { role: 'user', content };
      useAppStore.getState().addMessage(userMessage);

      const currentMessages = useAppStore.getState().messages;

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: currentMessages }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || `HTTP ${res.status}`);
        }

        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';
        let parseCount = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          accumulated += decoder.decode(value, { stream: true });

          const jsonStart = accumulated.indexOf('{');
          const jsonEnd = accumulated.lastIndexOf('}') + 1;
          if (jsonStart !== -1 && jsonEnd > jsonStart) {
            try {
              const parsed = JSON.parse(
                accumulated.slice(jsonStart, jsonEnd)
              ) as TeacherResponse;
              parseCount++;
              logDebug('Chat: JSON parsed', {
                count: parseCount,
                speechLen: parsed.speech?.length ?? 0,
              });
              useAppStore.getState().updateStreamingResponse({
                speech: parsed.speech,
                pose: parsed.pose,
                codeBlock: parsed.codeBlock,
              });
            } catch {
              // partial/invalid JSON — ждём следующих токенов
            }
          }
        }

        logInfo('Chat: stream finished', {
          parseCount,
          totalChars: accumulated.length,
        });
        useAppStore.getState().finishStreaming();
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          logWarn('Request aborted');
          return;
        }
        const msg = err instanceof Error ? err.message : 'Unknown error';
        logError('Chat stream error', msg);
        useAppStore.getState().setError(msg);
      }
    },
    [isStreaming]
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { sendMessage, isStreaming, cancel };
}
