'use client';

import { useAppStore } from '@/store/useAppStore';

export function Board() {
  const streamingResponse = useAppStore((state) => state.streamingResponse);
  const lastCodeBlock = useAppStore((state) => state.lastCodeBlock);
  const codeBlock = streamingResponse?.codeBlock ?? lastCodeBlock;

  return (
    <div className="flex flex-col h-full p-4">
      <h2 className="text-lg font-semibold mb-2 text-zinc-700 dark:text-zinc-300">
        Доска
      </h2>
      <div className="flex-1 rounded-lg bg-zinc-900 p-4 overflow-auto">
        {codeBlock ? (
          <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
            <code>{codeBlock}</code>
          </pre>
        ) : (
          <p className="text-zinc-500 italic">Здесь будет код</p>
        )}
      </div>
    </div>
  );
}
