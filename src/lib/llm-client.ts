import https from 'https';
import { Message } from '@/types';
import { getLogger } from '@/lib/logger';

export async function callGroq(
  messages: Message[],
  systemPrompt: string
): Promise<ReadableStream<string>> {
  const log = getLogger({ module: 'llm-client' });
  log.debug({ messageCount: messages.length }, 'Calling Groq API');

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
    log.error({ status: response.status, errorText }, 'Groq API error');
    throw new Error(`Groq API error ${response.status}: ${errorText}`);
  }

  log.debug('Groq API response received, streaming starts');

  const decoder = new TextDecoder();
  const reader = response.body[Symbol.asyncIterator]();

  let lineBuffer = '';
  let tokenCount = 0;
  let fullContent = '';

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
              tokenCount++;
              fullContent += content;
            } catch {
              log.warn({ line: trimmed.slice(0, 100) }, 'Malformed SSE JSON line');
            }
          }
        }

        log.info(
          { tokenCount, rawLength: fullContent.length, rawContent: fullContent.slice(0, 3000) },
          'Groq: raw response accumulated'
        );

        let pose = 'idle';
        let speech = '';
        let codeBlock = '';

        const poseMatch = fullContent.match(/"pose":\s*"(idle|thinking|pointing)"/);
        if (poseMatch) pose = poseMatch[1];

        const speechMatch = fullContent.match(/"speech":\s*"((?:[^"\\]|\\.)*)"/);
        if (speechMatch) {
          speech = speechMatch[1].replace(/\n/g, ' ').replace(/\r/g, '');
        }

        const codeTriple = fullContent.match(/"codeBlock":\s*"""([\s\S]*?)"""/);
        if (codeTriple) {
          codeBlock = codeTriple[1].replace(/\r/g, '');
        } else {
          const codeNormal = fullContent.match(/"codeBlock":\s*"((?:[^"\\]|\\.)*)"/);
          if (codeNormal) codeBlock = codeNormal[1];
        }

        log.info(
          {
            pose,
            speechStart: speech.slice(0, 100),
            speechLength: speech.length,
            codeBlockLength: codeBlock.length,
            codeBlockStart: codeBlock.slice(0, 200),
          },
          'Groq: fields extracted via regex'
        );

        const result = JSON.stringify({ pose, speech, codeBlock });

        log.info({ jsonContent: result.slice(0, 1500) }, 'Groq: final normalized JSON');

        controller.enqueue(result);
        controller.close();
      } catch (error) {
        log.error(
          { err: error, raw: fullContent.slice(0, 2000) },
          'Failed to process Groq response'
        );
        controller.error(error);
      }
    },
  });
}
