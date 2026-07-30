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
      useAppStore.getState().clearLastCodeBlock();

      const currentMessages = useAppStore.getState().messages;

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        logInfo('Sending to API', {
          content: content.slice(0, 500),
          messageCount: currentMessages.length,
        });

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

          logDebug('Stream chunk', {
            chunkLength: value.length,
            accumulatedLength: accumulated.length,
          });

          try {
            const parsed = JSON.parse(accumulated) as TeacherResponse;
            parseCount++;
            logInfo('Response JSON parsed', {
              parseCount,
              speech: parsed.speech?.slice(0, 100),
              pose: parsed.pose,
              hasCodeBlock: !!parsed.codeBlock && parsed.codeBlock.length > 0,
              codeBlockLength: parsed.codeBlock?.length ?? 0,
            });
            useAppStore.getState().updateStreamingResponse({
              speech: parsed.speech,
              pose: parsed.pose,
              codeBlock: parsed.codeBlock,
            });
          } catch {
            logWarn('JSON parse failed', {
              accumulatedLength: accumulated.length,
              accumulatedEnd: accumulated.slice(-100),
            });
          }
        }

        logInfo('Stream finished', {
          parseCount,
          totalChars: accumulated.length,
          accumulatedContent: accumulated.slice(0, 500),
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
