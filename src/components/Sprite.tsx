'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';

const poseColors: Record<string, string> = {
  idle: 'bg-zinc-400',
  thinking: 'bg-amber-400',
  pointing: 'bg-sky-500',
};

const poseEmoji: Record<string, string> = {
  idle: '😊',
  thinking: '🤔',
  pointing: '👆',
};

const poseLabel: Record<string, string> = {
  idle: 'Слушаю...',
  thinking: 'Думаю...',
  pointing: 'Смотри на доску!',
};

export function Sprite() {
  const streamingResponse = useAppStore((state) => state.streamingResponse);
  const isStreaming = useAppStore((state) => state.isStreaming);

  const pose = isStreaming && streamingResponse ? streamingResponse.pose : 'idle';

  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 p-4">
      <AnimatePresence mode="wait">
        <motion.div
          key={pose}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
          className={`w-48 h-48 rounded-full ${poseColors[pose]} flex items-center justify-center text-white text-3xl font-bold`}
        >
          {poseEmoji[pose]}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.p
          key={pose}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.25 }}
          className="text-sm text-zinc-500 dark:text-zinc-400"
        >
          {poseLabel[pose]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
