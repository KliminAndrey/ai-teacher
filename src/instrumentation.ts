import { logger } from '@/lib/logger';

export async function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: Record<string, unknown>
) {
  logger.error({ err, request, context }, 'Unhandled server error');
}

export async function register() {
  try {
    const { writeFileSync } = await import('fs');
    writeFileSync('/tmp/ai-teacher.log', '');
    logger.info('Log file /tmp/ai-teacher.log cleared for new session');
  } catch {
    logger.warn('Could not clear /tmp/ai-teacher.log');
  }
  logger.info('Instrumentation registered');
}
