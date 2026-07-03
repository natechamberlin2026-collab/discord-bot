import { readdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, '..');

export async function loadEvents(client: ExtendedClient) {
  const eventsPath = join(__dirname, 'events');
  const eventFiles = readdirSync(eventsPath).filter(file => file.endsWith('.ts'));

  for (const file of eventFiles) {
    const filePath = join(eventsPath, file);
    try {
      const { default: event } = await import(filePath) as { default: { name: string; execute: Function; once?: boolean } };
      
      if (!event.name || !event.execute) {
        logger.warn({ file }, 'Event missing name or execute');
        continue;
      }

      if (event.once) {
        client.once(event.name, (...args) => event.execute(client, ...args));
      } else {
        client.on(event.name, (...args) => event.execute(client, ...args));
      }

      logger.debug({ event: event.name }, 'Loaded event');
    } catch (error) {
      logger.error({ err: error, file }, 'Failed to load event');
    }
  }

  logger.info({ count: eventFiles.length }, 'Loaded all events');
}