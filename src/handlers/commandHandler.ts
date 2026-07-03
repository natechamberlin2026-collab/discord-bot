import { readdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { ExtendedClient } from '../client.js';
import { Command } from '../types/index.js';
import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, '..');

export async function loadCommands(client: ExtendedClient) {
  const commandsPath = join(__dirname, 'commands');
  const categories = readdirSync(commandsPath);

  let totalCommands = 0;

  for (const category of categories) {
    const categoryPath = join(commandsPath, category);
    const commandFiles = readdirSync(categoryPath).filter(file => file.endsWith('.ts'));

    for (const file of commandFiles) {
      const filePath = join(categoryPath, file);
      try {
        const { default: command } = await import(filePath) as { default: Command };
        
        if (!command.data || !command.execute) {
          logger.warn({ file }, 'Command missing data or execute');
          continue;
        }

        client.commands.set(command.data.name, command);
        totalCommands++;
        logger.debug({ command: command.data.name, category }, 'Loaded command');
      } catch (error) {
        logger.error({ err: error, file }, 'Failed to load command');
      }
    }
  }

  logger.info({ count: totalCommands }, 'Loaded all commands');
}