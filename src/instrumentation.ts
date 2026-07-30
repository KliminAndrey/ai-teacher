import { logger } from '@/lib/logger';

export async function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: Record<string, unknown>
) {
  logger.error({ err, request, context }, 'Unhandled server error');
}

export function register() {
  logger.info('Instrumentation registered');
}
