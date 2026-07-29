'use client';

import { useAppStore } from '@/store/useAppStore';

const poseColors: Record<string, string> = {
  idle: 'bg-zinc-400',
  thinking: 'bg-amber-400',
  pointing: 'bg-sky-500',
};

export function Sprite() {
  const streamingResponse = useAppStore((state) => state.streamingResponse);
  const isStreaming = useAppStore((state) => state.isStreaming);

  const pose = isStreaming && streamingResponse ? streamingResponse.pose : 'idle';

  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 p-4">
      <div
        className={`w-48 h-48 rounded-full ${poseColors[pose]} flex items-center justify-center text-white text-2xl font-bold transition-colors duration-300`}
      >
        {pose === 'idle' && '😊'}
        {pose === 'thinking' && '🤔'}
        {pose === 'pointing' && '👆'}
      </div>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {pose === 'idle' && 'Слушаю...'}
        {pose === 'thinking' && 'Думаю...'}
        {pose === 'pointing' && 'Смотри на доску!'}
      </p>
    </div>
  );
}
