import https from 'https';
import { Message } from '@/types';

export async function callGroq(
  messages: Message[],
  systemPrompt: string
): Promise<ReadableStream<string>> {
  const body = JSON.stringify({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'system', content: systemPrompt }, ...messages],
    temperature: 0.7,
    max_tokens: 2048,
    stream: true,
  });

  const response = await new Promise<{ status: number; body: NodeJS.ReadableStream }>(
    (resolve, reject) => {
      const req = https.request(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          },
          timeout: 30000,
        },
        (res) => {
          resolve({
            status: res.statusCode ?? 500,
            body: res,
          });
        }
      );
      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Groq request timed out'));
      });
      req.write(body);
      req.end();
    }
  );

  if (response.status !== 200) {
    let errorText = '';
    for await (const chunk of response.body) {
      errorText += chunk.toString();
    }
    throw new Error(`Groq API error ${response.status}: ${errorText}`);
  }

  const decoder = new TextDecoder();
  const reader = response.body[Symbol.asyncIterator]();

  let lineBuffer = '';
  let jsonBuffer = '';
  let lastParsedJson = '';

  return new ReadableStream<string>({
    async start(controller) {
      try {
        while (true) {
          const { value, done } = await reader.next();
          if (done) break;

          lineBuffer += decoder.decode(
            typeof value === 'string' ? new TextEncoder().encode(value) : value,
            { stream: true }
          );

          const lines = lineBuffer.split('\n');
          lineBuffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith('data: ')) continue;

            const data = trimmed.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content ?? '';
              if (!content) continue;

              jsonBuffer += content;

              const parsedJson = tryParseJson(jsonBuffer);
              if (parsedJson && jsonBuffer !== lastParsedJson) {
                lastParsedJson = jsonBuffer;
                controller.enqueue(jsonBuffer);
              }
            } catch {
              // skip malformed SSE lines
            }
          }
        }

        if (jsonBuffer && jsonBuffer !== lastParsedJson) {
          controller.enqueue(jsonBuffer);
        }

        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}

function tryParseJson(text: string): object | null {
  try {
    const obj = JSON.parse(text);
    if (typeof obj === 'object' && obj !== null) return obj;
    return null;
  } catch {
    return null;
  }
}
