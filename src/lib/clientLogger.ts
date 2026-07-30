type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export const clientLogger = (level: LogLevel, message: string, data?: unknown) => {
  const prefix = `[client][${level.toUpperCase()}]`;
  console[level](prefix, message, data || '');
};

export const logDebug = (msg: string, data?: unknown) => clientLogger('debug', msg, data);
export const logInfo = (msg: string, data?: unknown) => clientLogger('info', msg, data);
export const logWarn = (msg: string, data?: unknown) => clientLogger('warn', msg, data);
export const logError = (msg: string, data?: unknown) => clientLogger('error', msg, data);
