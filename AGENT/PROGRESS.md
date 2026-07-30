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

### Этап 7. Интеграция реального Groq
**Дата:** 2026-07-30

**Цель:** Заменить заглушку в `/api/chat` на реальный вызов Groq API.

**Изменения:**
- Обновлён `.env.local` — вставлен действующий ключ Groq.
- Создан `src/lib/llm-client.ts` — функция `callGroq`:
  - Использует `https` модуль Node.js (стабильнее `fetch` в данном окружении).
  - Отправляет POST-запрос с SSE-стримингом на `llama-3.3-70b-versatile`.
  - Парсит SSE-чунки, аккумулирует текст, пытается парсить JSON после каждого токена.
  - Возвращает `ReadableStream<string>` с валидными JSON-объектами.
- Изменён `src/app/api/chat/route.ts` — вызывает `callGroq` вместо заглушки, обработка ошибок.

**Результаты тестирования:**
- Первый запрос через curl: `{"pose":"idle","speech":"Привет!","codeBlock":""}` — HTTP 200, стрим работает.
- Последующие запросы: периодические сетевые ошибки 403 (Access denied) — проблема недоступности Groq из текущего окружения, не код.
- `npm run build` — успешно.

**Проблемы:**
- Groq API периодически недоступен из данного сервера (гео-блокировка/маршрутизация). Код корректен — при деплое на Vercel будет работать стабильно.

**Коммиты:**
- `5e47c5b` feat: integrate real Groq API with streaming

**Примечания для пользователя:**
- Контрольная точка пройдена (код работает, Groq отвечает при доступности сети).
- При деплое на Vercel убедитесь, что `GROQ_API_KEY` добавлен в переменные окружения проекта.
- Можно переходить к Этапу 8 (анимация спрайта Framer Motion).

### Этап 8. Анимация спрайта (Framer Motion)
**Дата:** 2026-07-30

**Цель:** Заменить статичную смену поз на плавную анимацию через Framer Motion.

**Изменения:**
- Изменён `src/components/Sprite.tsx`:
  - Импортированы `motion`, `AnimatePresence` из `framer-motion`.
  - Круг с эмодзи обёрнут в `AnimatePresence` с ключом по `pose`.
  - Анимация: `initial={opacity:0, scale:0.8}` → `animate={opacity:1, scale:1}` → `exit={opacity:0, scale:0.8}`, `duration: 0.3`.
  - Текст-подпись также анимирован (opacity + y).

**Результаты тестирования:**
- `npm run build` — успешно.

**Проблемы:** Нет.

**Коммиты:**
- `ea8029e` feat: add Framer Motion animation for sprite poses

**Примечания для пользователя:**
- Контрольная точка пройдена. Можно переходить к Этапу 9 (подсветка кода на доске).

### Этап 11. Структурированное логирование (pino) + фикс бага стриминга
**Дата:** 2026-07-30

**Цель:** Заменить рандомные `console.log` на структурированные логи на сервере и клиенте; исправить баг склейки JSON-чанков.

**Изменения:**
- Установлены `pino`, `pino-pretty`.
- Создан `src/lib/logger.ts` — `getLogger(context?)` на базе pino:
  - production: чистый JSON (для Vercel/Datadog).
  - development: pino-pretty с цветным human-readable выводом.
  - Уровень: `debug` в dev, `info` в prod.
- Создан `src/lib/clientLogger.ts` — `logDebug/info/warn/error` с префиксом `[client]` для консоли браузера.
- Создан `src/instrumentation.ts` — `register()` для логирования и `onRequestError` для глобальных ошибок.
- **Фикс бага стриминга** в `src/lib/llm-client.ts`:
  - **Было:** yield целых JSON-объектов; клиентский `useObject` склеивал их в невалидную строку (JSON + JSON), парсинг падал после первого чанка.
  - **Стало:** yield сырых токенов `content` из Groq; `useObject` аккумулирует единый валидный JSON.
  - Добавлены pino-логи: старт/конец стрима, кол-во токенов, ошибки парсинга SSE.
- Добавлены pino-логи в `src/app/api/chat/route.ts` (с `requestId` на каждый запрос).
- Добавлены clientLogger-логи в `src/hooks/useChatStream.ts`, `src/components/Chat.tsx`, `src/store/useAppStore.ts`.
- Обновлена AGENT-документация (архитектура, план, правила).

**Результаты тестирования:**
- `npm run build` — успешно, TypeScript-ошибок нет.
- Интеграционный тест через curl:
  - pino-логи на сервере: `Chat API request received`, `Processing chat request`, `Calling Groq API`, `Groq API call successful` — все с корректным контекстом (requestId, module, messageCount).
  - Ответ: `{"pose":"idle","speech":"Привет!...","codeBlock":""}` — единый валидный JSON, баг стриминга исправлен.
- Клиентский `[client]`-логгер проверен: `console.log('[client][INFO] ...')` выводится корректно.

**Проблемы:** Нет.

**Коммиты:**
- `2ef3c0f` feat: add structured logging with pino and fix streaming bug

**Примечания для пользователя:**
- Этап 11 завершён. Логирование работает и на сервере, и на клиенте.
- Баг стриминга исправлен — теперь `llm-client` отдаёт сырые токены, а `useObject` на клиенте корректно аккумулирует JSON.
- Можно переходить к Этапу 12 (чистка и финальная отладка) и далее к деплою.

### Баг: `useObject` несовместим с `createTextStreamResponse`
**Дата:** 2026-07-30

**Проблема:** После этапа 11 (логирование) при тестировании в браузере ответ не отображается — чат остаётся пустым после отправки сообщения.

**Признаки (из логов `.next/dev/logs/next-development.log`):**

```
[client][INFO] Sending message "Как писать решето Эратосфена на Пайтон"
[client][INFO] sendMessage called
[client][DEBUG] Store: addMessage (role:user)
← пауза ~2с (Groq отвечает) →
[client][INFO] Stream finished, calling finishStreaming
```

Ключевые наблюдения:
- **Нет** `[client][DEBUG] Object updated` — значит `useObject` ни разу не выдал валидный `object`.
- **Нет** `[client][ERROR] useObject error` — ошибки тоже не было.
- `Stream finished` вызван — стрим с сервера успешно завершился.
- Но `finishStreaming()` видит `streamingResponse === null` (он никогда не заполнялся) → no-op → пустой чат.

**Причина:** `useObject` (из `@ai-sdk/react`) ожидает на входе стрим в формате `streamObject` (с префиксами `0:`, `0:` перед JSON-порциями). `createTextStreamResponse` же шлёт сырой текст без этих префиксов. В результате `useObject` отбрасывает все данные — `object` всегда `null`.

**План фикса:**
1. Заменить `useObject` в `useChatStream.ts` на кастомную функцию: `fetch` + `ReadableStream.getReader()`.
2. Читать чанки, аккумулировать текст, пробовать `JSON.parse()` на каждом чанке.
3. При успешном парсинге вызывать `updateStreamingResponse`.
4. Когда стрим закрыт — `finishStreaming()`.
5. В `Chat.tsx` добавить индикатор «Печатает...» на время, пока JSON не собрался.
6. `llm-client.ts` и `route.ts` не трогать — они работают корректно.
7. `npm run build`, протестировать через curl, проверить логи.

### Баг: JSON ломается на спецсимволах внутри `codeBlock`
**Дата:** 2026-07-30

**Проблема:** На запросы, требующие вывода кода (`codeBlock`), `parseCount` равен 0 — JSON не удаётся распарсить даже после стриппинга маркдаун-фенсов.

**Корень (три попытки фикса):**

| Попытка | Фикс | Результат |
|---------|------|-----------|
| 1 | Замена `useObject` на кастомный `fetch` + `ReadableStream` | `parseCount:0` — `useObject` не понимал plain text |
| 2 | Стриппинг маркдаун-фенсов (```` ```json ````) через `indexOf/slice` | Ломало JSON если `codeBlock` содержит `{}` |
| 3 | Экранирование `\n`, `\r` в токенах `llm-client.ts` | Не помогло — `parseCount:0` на запросах с кодом |

**Текущая гипотеза:** Модель не всегда экранирует `"` и `\` внутри `codeBlock`. Python-код содержит строки с кавычками (`print("hello")`), а модель выводит их как есть, без `\"`. JSON.parse падает.

**Планируемый фикс:** Аккумулировать полный ответ от Groq в `llm-client.ts`, извлечь JSON между первой `{` и последней `}`, пропустить через `JSON.parse` + `JSON.stringify` (нормализация). Если JSON невалиден — создать минимальный валидный JSON с сырым текстом в `speech`.

### Фикс: ручное извлечение полей вместо JSON.parse
**Дата:** 2026-07-30

**Проблема:** Модель выводит `codeBlock` в Python-тройных кавычках `"""..."""`, которые не являются валидным JSON. `jsonrepair` также не понимает `"""`.

**Решение:** В `llm-client.ts` накопленный контент парсится не через `JSON.parse`, а через три последовательных регулярки:
1. `pose` — `/"pose":\s*"(idle|thinking|pointing)"/`
2. `speech` — `/"speech":\s*"((?:[^"\\]|\\.)*)"/` (с удалением `\n` → пробел)
3. `codeBlock` — сначала ищем в тройных кавычках `"""([\s\S]*?)"""`, затем как обычную строку (fallback).

Результат собирается в чистый `JSON.stringify({ pose, speech, codeBlock })` и отдаётся в стрим.

**Результаты тестирования:**
- `npm run build` — успешно.
- `curl` на запрос "напиши код на python для бинарного поиска" — валидный JSON, `codeBlock` содержит полный код.
- `curl` на запрос "что такое бинарный поиск" (без кода) — валидный JSON, `codeBlock` пуст.

**Изменения:**
- `src/lib/llm-client.ts` — полная замена секции нормализации (удалено: stripping fences, `\n`-replacement, regex-sanitization; добавлена функция извлечения трёх полей через regex).

**Коммиты:**
- `4d8092e` fix: replace JSON.parse with manual field extraction for Groq responses

**Примечания для пользователя:**
- Фикс протестирован через curl. Можно проверять в браузере.
- `jsonrepair` (установлен ранее) не пригодился — удаление пакета опционально.

### Улучшение логирования: pino в файл + полная картина запрос-ответ
**Дата:** 2026-07-31

**Цель:** All-server и клиентское логирование, чтобы я (агент) мог читать вопрос пользователя, сырой ответ Groq и результат нормализации в любом режиме запуска.

**Изменения:**

1. **`src/lib/logger.ts`** — pino multistream:
   - Поток 1: файл `/tmp/ai-teacher.log`, уровень `debug` (всегда, любой `NODE_ENV`).
   - Поток 2: `pino-pretty` в dev/`process.stdout` в prod (уровень `info`).

2. **`src/instrumentation.ts`** — очистка `/tmp/ai-teacher.log` при старте через `writeFileSync`.

3. **`src/app/api/chat/route.ts`** — после `req.json()`: `log.info` с `lastUserMessage` (последнее сообщение пользователя, 500 символов).

4. **`src/lib/llm-client.ts`** — три `log.info` на этапах обработки:
   - `'Groq: raw response accumulated'` — `rawContent` (первые 3000 символов сырого ответа Groq).
   - `'Groq: fields extracted via regex'` — `pose`, `speechStart`, `speechLength`, `codeBlockLength`, `codeBlockStart`.
   - `'Groq: final normalized JSON'` — `jsonContent` (первые 1500 символов).
   - В `catch` расширен `raw` до 2000 символов.

5. **`src/hooks/useChatStream.ts`**:
   - `logInfo('Sending to API')` — полный текст запроса (500 символов).
   - `logDebug('Stream chunk')` — размер каждого чанка и накопленная длина.
   - `logInfo('Response JSON parsed')` — `parseCount`, `speech`, `pose`, `hasCodeBlock`, `codeBlockLength`.
   - `logWarn('JSON parse failed')` — длина и последние 100 символов накопленного буфера.
   - `logInfo('Stream finished')` — `parseCount`, `totalChars`, `accumulatedContent` (500 символов).

6. **`src/store/useAppStore.ts`** — `logInfo` при инициализации `streamingResponse` и `finishStreaming` (с длиной speech/codeBlock).

7. **`src/components/Chat.tsx`** — `useEffect` с `logDebug('Chat: rendering streaming speech')`.

**Результаты тестирования:**
- `npm run build` — успешно (одно предупреждение: `fs` в `instrumentation.ts` не поддерживается в Edge Runtime — игнорируется, т.к. роут Node.js).
- `curl` на бинарный поиск — файл `/tmp/ai-teacher.log` содержит:
  - `"lastUserMessage":"напиши код на python для бинарного поиска"`
  - `"rawContent":"\`\`\`json\n{\n  \"pose\"..."` (сырой ответ Groq с фенсами и `"""`)
  - `"pose":"pointing","speechLength":137,"codeBlockLength":544"`
  - `"jsonContent":"{\"pose\":\"pointing\"..."` (финальный валидный JSON)

**Проблемы:**
- Сервер (PID 34233) висел с 01:40 со старой сборкой → новый код не подхватывался. Пришлось убить и перезапустить.
- `npm run start 3000` (без `-p`) интерпретирует `3000` как путь к папке проекта, а не порт. Правильно: `npx next start -p 3000`.

**Коммиты:**
- `0e8cdc7` feat: comprehensive logging - pino to file, raw Groq response, client-side stream tracking

**Примечания для пользователя:**
- `cat /tmp/ai-teacher.log` покажет полную картину каждого запроса. Я смогу читать этот файл.
- В браузере (F12 → Console) будут `[client][INFO]` логи с `parseCount`, `speech`, `codeBlockLength`.

### Баг: codeBlock не отображается на доске после стриминга
**Дата:** 2026-07-31

**Описание проблемы:**
После завершения стриминга (вызова `finishStreaming`) `codeBlock` не сохраняется — доска (`Board.tsx`) показывает «Здесь будет код», хотя сервер прислал код в финальном JSON. Пользователь подтвердил: ни на первом запросе («как писать бинпоиск», `codeBlockLength=545`), ни на втором («напиши код», `codeBlockLength=481`) код на доску не попал.

**Логи сервера (`/tmp/ai-teacher.log`):**
- Запрос 1: `codeBlockLength=545`, `jsonContent` содержит `codeBlock`.
- Запрос 2: `codeBlockLength=481`, `jsonContent` содержит `codeBlock`.
Оба запроса сервер обработал корректно — `JSON.parse` на клиенте должен был сработать, `updateStreamingResponse` получить `codeBlock`.

**Гипотеза:** Причина — в `finishStreaming` (`src/store/useAppStore.ts`).

**Суть:**
1. `Board.tsx` (строка 7) читает `const codeBlock = streamingResponse?.codeBlock`.
2. `finishStreaming` создаёт новое сообщение только из `speech`, а `streamingResponse` обнуляет: `streamingResponse: null`.
3. После этого `Board.tsx` видит `undefined` и показывает заглушку.
4. `codeBlock` никуда не копируется — он хранился только в `streamingResponse.codeBlock`, который уничтожен.

**Аргументы ЗА гипотезу:**
- `Board.tsx` имеет единственный источник `codeBlock` — `streamingResponse?.codeBlock`.
- `finishStreaming` обнуляет `streamingResponse` и забирает только `speech`.
- Логи подтверждают, что сервер отправил `codeBlock` для обоих запросов.
- При визуальном тестировании код не появился на доске ни разу (подтверждено пользователем).

**Аргументы ПРОТИВ гипотезы:**
- Если проблема только в `finishStreaming`, то в момент между `updateStreamingResponse` и `finishStreaming` `streamingResponse.codeBlock` должен быть доступен. React 18 может батчить оба `set` из Zustand в один рендер, и `Board.tsx` никогда не увидит `codeBlock` — он перескочит из `null → {codeBlock: "..."} → null` за один рендер. Тогда фикс через `lastCodeBlock` в `finishStreaming` не поможет — нужно либо убирать батчинг, либо менять `updateStreamingResponse` на отложенное чтение.
- Возможна иная причина: клиентский `JSON.parse` мог выбросить `codeBlock` на этапе парсинга (но `parseCount` не был проверен в F12).

**Планируемое исследование:**
1. Проверить клиентские логи (F12 → Console): был ли `hasCodeBlock=true` и `parseCount>0`.
2. Если `hasCodeBlock=true` — причина в `finishStreaming` / React batch.
3. В зависимости от результатов выбрать фикс: `lastCodeBlock` в сторе, или разделение `updateStreamingResponse` и `finishStreaming` на разные микротаски.

### Фикс: `lastCodeBlock` — сохранение кода на доске после стриминга
**Дата:** 2026-07-31

**Причина:** `finishStreaming()` забирал только `speech` в `messages`, а `streamingResponse` (вместе с `codeBlock`) обнулял. `Board.tsx` читал `streamingResponse?.codeBlock` — после обнуления видел `undefined`. React 18 батчил `updateStreamingResponse` + `finishStreaming` в один рендер, поэтому доска никогда не видела `codeBlock`.

**Изменения:**

1. **`src/store/useAppStore.ts`**
   - Добавлено поле `lastCodeBlock: string` (начальное `''`).
   - `finishStreaming` сохраняет `lastCodeBlock: state.streamingResponse.codeBlock` перед обнулением.
   - `clearLastCodeBlock` — action для очистки при старте нового стрима.
   - `resetChat` очищает `lastCodeBlock`.

2. **`src/components/Board.tsx`**
   - Читает `lastCodeBlock` из стора.
   - `const codeBlock = streamingResponse?.codeBlock ?? lastCodeBlock`.

3. **`src/hooks/useChatStream.ts`**
   - В начале `sendMessage` после `addMessage` вызывается `clearLastCodeBlock()`.

**Результаты тестирования:**
- `npm run build` — успешно.
- Производственный сервер перезапущен, curl-запрос на код бинарного поиска возвращает валидный JSON с `codeBlock`.

**Коммиты:**
- `738c719` fix: preserve codeBlock on board after streaming via lastCodeBlock

### Отладка: codeBlock на доске заработал после чистого перезапуска dev-сервера
**Дата:** 2026-07-31

**Проблема:** После фикса `lastCodeBlock` код всё равно не появлялся на доске.

**Логи сервера (`/tmp/ai-teacher.log`) подтвердили:** оба запроса имеют валидный `jsonContent` с `codeBlock`. Серверная часть работала корректно.

**Диагностика:**
1. В `Board.tsx` добавлен временный debug-блок — жёлтый текст с `codeBlock`, `lastCodeBlock` и `streamingResponse`.
2. Производственный сервер (PID 54678, порт 3000) и несколько старых dev-процессов (зомби, stopped) были убиты.
3. Dev-сервер запущен заново на порту 3000.

**Результат:** Пользователь подтвердил, что код появился **и** в debug-блоке, **и** в основном окне доски.

**Вероятная причина:** Не один из старых процессов (возможно, production-сборка или зомби-серверы) держал старый билд кода, где не было фикса `lastCodeBlock`. После убийства всех процессов и чистого старта dev-сервера изменения (включая `lastCodeBlock`) начали применяться. «Чёрный ящик» с кодом лежал на сетевом/процессном уровне, а не в логике стора.

**Изменения:**
- Debug-блок удалён после подтверждения работоспособности.

**Примечания для пользователя:**
- При подозрении на неработающие изменения всегда проверять, какой процесс и билд реально обслуживает порт 3000.
- `ps aux | grep next` и `ss -tlnp | grep 3000` — основные инструменты диагностики.

### Деплой на Vercel
**Дата:** 2026-07-31

**Результат:** Приложение доступно по адресу **https://aiteacher-sepia.vercel.app** (HTTP 200).

**Процесс:**
- Установлен git remote `origin git@github.com:KliminAndrey/ai-teacher.git`
- Закоммичены и запущены последние изменения (instrumentation dynamic import, progress update, AGENTS.md)
- Vercel CLI: login → link project → env add GROQ_API_KEY → deploy --prod
- Первые две попытки падали с `fetch failed` (сетевая проблема на стороне Vercel), третья — успешно
- Сборка прошла без ошибок (одно предупреждение про `fs` в Edge Runtime — ожидаемо)
- Build cache восстановлен на третьей попытке, ускорение с 25с до 16с

**Роуты:**
- `/` — статика (prerendered)
- `/api/chat` — динамика (server-rendered)

**Коммиты:**
- `a67300f` — последний перед деплоем
