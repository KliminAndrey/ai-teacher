import { NextRequest } from 'next/server';
import { createTextStreamResponse } from 'ai';

const mockChunks: Array<Record<string, string>> = [
  { pose: 'thinking', speech: 'Привет', codeBlock: '' },
  { pose: 'thinking', speech: 'Привет, я', codeBlock: '' },
  { pose: 'pointing', speech: 'Привет, я учитель', codeBlock: 'console.log("Hello")' },
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages } = body;

    if (!Array.isArray(messages)) {
      return new Response('Invalid request: messages must be an array', { status: 400 });
    }

    let chunkIndex = 0;

    const stream = new ReadableStream<string>({
      async start(controller) {
        for (const chunk of mockChunks) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          controller.enqueue(JSON.stringify(chunk));
          chunkIndex++;
        }
        controller.close();
      },
    });

    return createTextStreamResponse({ stream });
  } catch (error) {
    return new Response('Internal server error', { status: 500 });
  }
}
