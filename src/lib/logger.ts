import pino from 'pino';
import pretty from 'pino-pretty';

let loggerInstance: ReturnType<typeof createLogger> | null = null;

function createLogger() {
  const isDev = process.env.NODE_ENV !== 'production';

  const fileDestination = pino.destination({
    dest: '/tmp/ai-teacher.log',
    sync: true,
  });

  const streams: pino.StreamEntry[] = [
    { stream: fileDestination, level: 'debug' },
  ];

  if (isDev) {
    streams.push({
      stream: pretty({
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      }),
      level: 'debug',
    });
  } else {
    const { stdout } = require('node:process');
    streams.push({ stream: stdout, level: 'info' });
  }

  return pino(
    {
      level: 'debug',
      base: { environment: process.env.NODE_ENV || 'development' },
    },
    pino.multistream(streams)
  );
}

export function getLogger(context?: Record<string, unknown>) {
  if (!loggerInstance) {
    loggerInstance = createLogger();
  }
  if (context) return loggerInstance.child(context);
  return loggerInstance;
}

export const logger = getLogger();
