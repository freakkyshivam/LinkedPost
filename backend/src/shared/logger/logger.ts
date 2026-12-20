import pino, { type LoggerOptions } from 'pino';
import { env } from '../../config/env.js';

const isProd = env.NODE_ENV === 'production';

const loggerOptions: LoggerOptions = {
  level: isProd ? 'info' : 'debug',
  timestamp: pino.stdTimeFunctions.isoTime,
};

if (!isProd) {
  loggerOptions.transport = { target: 'pino-pretty' };
}

const logger = pino(loggerOptions);

export default logger;