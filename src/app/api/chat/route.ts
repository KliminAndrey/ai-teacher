import { NextRequest } from 'next/server';
import { createTextStreamResponse } from 'ai';
import { callGroq } from '@/lib/llm-client';
import { SYSTEM_PROMPT } from '@/lib/prompts';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages } = body;

    if (!Array.isArray(messages)) {
      return new Response('Invalid request: messages must be an array', {
        status: 400,
      });
    }

    const stream = await callGroq(messages, SYSTEM_PROMPT);
    return createTextStreamResponse({ stream });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Internal server error';
    return new Response(message, { status: 500 });
  }
}
