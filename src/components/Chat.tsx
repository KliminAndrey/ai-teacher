'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { useChatStream } from '@/hooks/useChatStream';
import { ChatMessage } from '@/components/ChatMessage';
import { logInfo, logDebug } from '@/lib/clientLogger';

export function Chat() {
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  const messages = useAppStore((state) => state.messages);
  const streamingResponse = useAppStore((state) => state.streamingResponse);
  const error = useAppStore((state) => state.error);

  const { sendMessage, isStreaming } = useChatStream();

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, streamingResponse?.speech]);

  useEffect(() => {
    if (streamingResponse?.speech) {
      logDebug('Chat: rendering streaming speech', {
        speechLength: streamingResponse.speech.length,
      });
    }
  }, [streamingResponse?.speech]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    logInfo('Sending message', { content: input.trim().slice(0, 100) });
    sendMessage(input.trim());
    setInput('');
  };

  return (
    <div className="flex flex-col h-full">
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg, i) => (
          <ChatMessage key={i} message={msg} />
        ))}

        {isStreaming && streamingResponse && (
          <ChatMessage
            message={{ role: 'assistant', content: streamingResponse.speech }}
          />
        )}

        {isStreaming && !streamingResponse && (
          <div className="text-zinc-400 italic text-sm px-4">
            Печатает...
          </div>
        )}

        {error && (
          <div className="text-red-500 text-sm p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex gap-2 p-4 border-t border-zinc-200 dark:border-zinc-700"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Спросите учителя..."
          disabled={isStreaming}
          className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="rounded-lg bg-zinc-800 dark:bg-zinc-200 text-white dark:text-zinc-800 px-4 py-2 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 disabled:opacity-50 transition-colors"
        >
          {isStreaming ? '...' : '→'}
        </button>
      </form>
    </div>
  );
}
