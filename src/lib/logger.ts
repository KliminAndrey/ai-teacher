import pino from 'pino';

export const getLogger = (context?: Record<string, unknown>) => {
  const level = process.env.NODE_ENV === 'production' ? 'info' : 'debug';

  const logger = pino({
    level,
    transport:
      process.env.NODE_ENV !== 'production'
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:standard',
              ignore: 'pid,hostname',
            },
          }
        : undefined,
    base: {
      environment: process.env.NODE_ENV || 'development',
    },
  });

  if (context) {
    return logger.child(context);
  }

  return logger;
};

export const logger = getLogger();
