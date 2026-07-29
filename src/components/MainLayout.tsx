'use client';

import { useState, ReactNode } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';

type Tab = 'sprite' | 'board' | 'chat';

const tabLabels: Record<Tab, string> = {
  sprite: 'Персонаж',
  board: 'Доска',
  chat: 'Чат',
};

export function MainLayout({
  sprite,
  board,
  chat,
}: {
  sprite: ReactNode;
  board: ReactNode;
  chat: ReactNode;
}) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [activeTab, setActiveTab] = useState<Tab>('chat');

  if (isMobile) {
    return (
      <div className="flex flex-col h-screen">
        <div className="flex border-b border-zinc-200 dark:border-zinc-700">
          {(Object.keys(tabLabels) as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-medium transition-colors
                ${
                  activeTab === tab
                    ? 'border-b-2 border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
            >
              {tabLabels[tab]}
            </button>
          ))}
        </div>
        <div className={activeTab === 'sprite' ? 'flex-1 block' : 'hidden'}>
          {sprite}
        </div>
        <div className={activeTab === 'board' ? 'flex-1 block' : 'hidden'}>
          {board}
        </div>
        <div className={activeTab === 'chat' ? 'flex-1 block' : 'hidden'}>
          {chat}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 h-screen">
      {sprite}
      {board}
      {chat}
    </div>
  );
}
