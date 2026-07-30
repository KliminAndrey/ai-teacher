import { NextRequest } from 'next/server';
import { createTextStreamResponse } from 'ai';
import { callGroq } from '@/lib/llm-client';
import { SYSTEM_PROMPT } from '@/lib/prompts';
import { getLogger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const log = getLogger({ requestId, path: req.nextUrl.pathname, method: req.method });

  log.info('Chat API request received');

  try {
    const body = await req.json();
    const { messages } = body;

    if (!Array.isArray(messages)) {
      log.warn('Invalid request: messages is not an array');
      return new Response('Invalid request: messages must be an array', {
        status: 400,
      });
    }

    log.debug({ messageCount: messages.length }, 'Processing chat request');

    const lastUserMsg = messages.filter((m: { role: string }) => m.role === 'user').pop();
    log.info(
      {
        messageCount: messages.length,
        lastUserMessage: lastUserMsg?.content?.slice(0, 500),
      },
      'Chat request: user message received'
    );

    const stream = await callGroq(messages, SYSTEM_PROMPT);

    log.info('Groq API call successful, returning stream');
    return createTextStreamResponse({ stream });
  } catch (error) {
    log.error({ err: error }, 'Error processing chat API request');
    const message =
      error instanceof Error ? error.message : 'Internal server error';
    return new Response(message, { status: 500 });
  }
}
