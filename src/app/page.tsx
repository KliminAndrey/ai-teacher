'use client';

import { MainLayout } from '@/components/MainLayout';
import { Sprite } from '@/components/Sprite';
import { Board } from '@/components/Board';
import { Chat } from '@/components/Chat';

export default function Home() {
  return (
    <MainLayout
      sprite={<Sprite />}
      board={<Board />}
      chat={<Chat />}
    />
  );
}
