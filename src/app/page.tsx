'use client';

import { MainLayout } from '@/components/MainLayout';

export default function Home() {
  return (
    <MainLayout
      sprite={
        <div className="flex items-center justify-center h-full bg-blue-100 dark:bg-blue-900">
          Спрайт
        </div>
      }
      board={
        <div className="flex items-center justify-center h-full bg-green-100 dark:bg-green-900">
          Доска
        </div>
      }
      chat={
        <div className="flex items-center justify-center h-full bg-yellow-100 dark:bg-yellow-900">
          Чат
        </div>
      }
    />
  );
}
