### Этап 0. Инициализация проекта и настройка окружения
**Дата:** 2026-07-30

**Цель:** Создать пустой проект Next.js с выбранным стеком, установить все необходимые пакеты, убедиться, что сборка проходит без ошибок.

**Изменения:**
- Создан проект Next.js (v16.2.12) с параметрами: TypeScript, Tailwind CSS, App Router, `@/*` alias.
- Установлены пакеты: `ai`, `@ai-sdk/react`, `zod`, `zustand`, `framer-motion`, `react-syntax-highlighter`, `@types/react-syntax-highlighter`.
- Создан `.env.local` с заглушкой `GROQ_API_KEY` (добавлен в `.gitignore`).
- Очищена стартовая страница: заменена на "Hello, AI Teacher".
- Удалены дефолтные SVG-иконки из `public/`.
- Создана пустая папка `public/sprites/`.
- Обновлён `layout.tsx` (title: "AI Teacher", lang: "ru").
- `AGENT/` документация возвращена в корень проекта.

**Результаты тестирования:**
- `npm run dev` успешно запущен, страница `http://localhost:3000` возвращает "Hello, AI Teacher" (HTTP 200).

**Проблемы:**
- Node.js не был установлен в системе — пришлось установить через nvm (v24.18.1).
- Папка `AGENT/` мешала `create-next-app` — временно перемещена и возвращена после создания проекта.

**Коммиты:**
- `cc3a324` chore: init Next.js project with Tailwind, TypeScript, App Router

**Примечания для пользователя:**
- Этап 0 завершён. Проект инициализирован, все пакеты установлены, страница открывается.
- Перед этапом 7 (интеграция Groq) нужно будет заменить `your_groq_api_key_here` в `.env.local` на реальный ключ.
- Можно переходить к Этапу 1 (создание структуры папок и базовых типов).

### Этап 1. Создание структуры папок и базовых типов
**Дата:** 2026-07-30

**Цель:** Создать каркас проекта — типы данных, Zod-схему валидации и системный промпт.

**Изменения:**
- Созданы папки: `components/`, `hooks/`, `lib/`, `store/`, `types/`, `utils/` в `src/`.
- Создан `src/types/index.ts` с типами `Pose`, `Message`, `TeacherResponse`.
- Создан `src/lib/schemas.ts` с Zod-схемой `TeacherResponseSchema`.
- Создан `src/lib/prompts.ts` с системным промптом-заглушкой.

**Результаты тестирования:**
- `npm run build` — успешно, TypeScript ошибок нет.

**Проблемы:** Нет.

**Коммиты:**
- `b945015` feat: add types, Zod schema, system prompt placeholder

**Примечания для пользователя:**
- Контрольная точка пройдена. Можно переходить к Этапу 2 (Zustand-стор).

### Этап 2. Zustand-стор (глобальное состояние)
**Дата:** 2026-07-30

**Цель:** Создать единое хранилище состояния всего приложения.

**Изменения:**
- Создан `src/store/useAppStore.ts`:
  - Состояние: `messages`, `streamingResponse`, `isStreaming`, `error`
  - Действия: `addMessage`, `updateStreamingResponse`, `finishStreaming`, `setError`, `clearError`, `resetChat`

**Результаты тестирования:**
- `npm run build` — успешно, TypeScript ошибок нет.

**Проблемы:** Нет.

**Коммиты:**
- `e4beb04` feat: implement Zustand store with messages and streaming state

**Примечания для пользователя:**
- Контрольная точка пройдена. Можно переходить к Этапу 3 (бэкенд-роут `/api/chat` с заглушкой стриминга).

### Этап 3. Бэкенд-роут `/api/chat` с заглушкой
**Дата:** 2026-07-30

**Цель:** Создать API-эндпоинт, который принимает массив сообщений и возвращает стриминг JSON-объектов (пока заглушка).

**Изменения:**
- Создан `src/app/api/chat/route.ts`:
  - POST-обработчик с валидацией массива `messages`.
  - `ReadableStream` с 3 чанками (задержка 500 мс):
    - `{ pose: 'thinking', speech: 'Привет', codeBlock: '' }`
    - `{ pose: 'thinking', speech: 'Привет, я', codeBlock: '' }`
    - `{ pose: 'pointing', speech: 'Привет, я учитель', codeBlock: 'console.log("Hello")' }`
  - Использован `createTextStreamResponse` из пакета `ai`.

**Результаты тестирования:**
- `curl -X POST http://localhost:3000/api/chat -d '{"messages":[]}'` — получены 3 JSON-чанка с задержкой ~500 мс.
- `npm run build` — успешно, `/api/chat` определён как Dynamic.

**Проблемы:** Нет.

**Коммиты:**
- `bf5212c` feat: add /api/chat endpoint with mock streaming

**Примечания для пользователя:**
- Контрольная точка пройдена. Можно переходить к Этапу 4 (хук `useChatStream`).

### Этап 4. Хук `useChatStream`
**Дата:** 2026-07-30

**Цель:** Создать кастомный хук для отправки сообщений на `/api/chat`, получения стрима и обновления стора.

**Изменения:**
- Создан `src/hooks/useChatStream.ts`:
  - Использует `useObject` из `@ai-sdk/react` с `TeacherResponseSchema`.
  - `sendMessage(content)` — добавляет сообщение пользователя в стор и вызывает `submit` на API.
  - `useEffect` синхронизирует `object` → `updateStreamingResponse` в сторе.
  - `useEffect` синхронизирует `error` → `setError` в сторе.
  - `onFinish` вызывает `finishStreaming()`.
  - Возвращает `{ sendMessage, isStreaming, error }`.

**Результаты тестирования:**
- `npm run build` — успешно, ошибок нет.

**Проблемы:** Нет.

**Коммиты:**
- `cb054c6` feat: add useChatStream hook for sending messages and handling streaming

**Примечания для пользователя:**
- Контрольная точка пройдена. Можно переходить к Этапу 5 (MainLayout и адаптив).

### Этап 5. MainLayout и адаптив
**Дата:** 2026-07-30

**Цель:** Создать сетку из трёх зон для десктопа (3 колонки) и переключаемые вкладки для мобильных устройств.

**Изменения:**
- Создан `src/hooks/useMediaQuery.ts` — хук для определения разрешения экрана (SSR-safe).
- Создан `src/components/MainLayout.tsx`:
  - Десктоп (>=768px): `grid grid-cols-3 h-screen` — все три зоны видны.
  - Мобилка (<768px): табы (Персонаж / Доска / Чат), активная зона на весь экран.
  - Все зоны всегда смонтированы (CSS `hidden`, не conditional render).
  - Активный таб — локальный `useState<'sprite' | 'board' | 'chat'>`.
- Изменён `src/app/page.tsx` (стал `'use client'`): использует `MainLayout` с цветными блоками-заглушками.

**Результаты тестирования:**
- `curl http://localhost:3000` — HTML содержит все три зоны: Спрайт, Доска, Чат.
- `npm run build` — успешно.

**Проблемы:** Нет.

**Коммиты:**
- `5f664c9` feat: add MainLayout with grid and tabs for mobile

**Примечания для пользователя:**
- Контрольная точка пройдена. Можно переходить к Этапу 6 (компоненты Sprite, Board, Chat, ChatMessage).

### Этап 6. Компоненты Sprite, Board, Chat, ChatMessage
**Дата:** 2026-07-30

**Цель:** Создать 4 компонента, подписанные на Zustand-стор, и интегрировать их в page.tsx.

**Изменения:**
- Создан `src/components/Sprite.tsx` — отображает позу (цветной круг/эмодзи, заглушка до этапа 8).
- Создан `src/components/Board.tsx` — отображает `codeBlock` в `<pre><code>` или заглушку.
- Создан `src/components/ChatMessage.tsx` — одно сообщение (пользователь справа, ассистент слева).
- Создан `src/components/Chat.tsx` — список сообщений, поле ввода, кнопка, стриминг-индикатор, ошибки.
- Обновлён `src/app/page.tsx` — использует реальные компоненты вместо заглушек.

**Результаты тестирования:**
- `npm run build` — успешно.

**Проблемы:** Нет.

**Коммиты:**
- `b31ee39` feat: implement Sprite, Board, Chat components with store subscription

**Примечания для пользователя:**
- Контрольная точка пройдена. Можно переходить к Этапу 7 (интеграция реального Groq).
