import pino from 'pino';
import { config } from '../config.js';

const isProduction = config.nodeEnv === 'production';

export const logger = pino({
  level: config.logLevel,
  transport: isProduction ? undefined : {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'HH:MM:ss Z',
      ignore: 'pid,hostname',
    },
  },
  base: {
    service: 'discord-bot',
    env: config.nodeEnv,
  },
});

export function createChildLogger(bindings: Record<string, unknown>) {
  return logger.child(bindings);
}