import { REST, Routes } from 'discord.js';
import { config } from './config.js';
import { logger } from './utils/logger.js';

async function deployCommands() {
  try {
    logger.info('Deploying slash commands...');

    const commandsPath = new URL('./commands', import.meta.url).pathname;
    const { readdirSync } = await import('fs');
    const { join } = await import('path');
    const categories = readdirSync(commandsPath);

    const commands = [];

    for (const category of categories) {
      const categoryPath = join(commandsPath, category);
      const commandFiles = readdirSync(categoryPath).filter(file => file.endsWith('.ts'));

      for (const file of commandFiles) {
        const filePath = join(categoryPath, file);
        try {
          const { default: command } = await import(filePath) as { default: { data: { toJSON: () => object } } };
          commands.push(command.data.toJSON());
        } catch (error) {
          logger.error({ err: error, file }, 'Failed to load command for deployment');
        }
      }
    }

    const rest = new REST({ version: '10' }).setToken(config.discordToken);

    if (config.guildId) {
      await rest.put(
        Routes.applicationGuildCommands(config.clientId, config.guildId),
        { body: commands }
      );
      logger.info({ count: commands.length, guild: config.guildId }, 'Deployed guild commands');
    } else {
      await rest.put(
        Routes.applicationCommands(config.clientId),
        { body: commands }
      );
      logger.info({ count: commands.length }, 'Deployed global commands');
    }
  } catch (error) {
    logger.error({ err: error }, 'Failed to deploy commands');
    process.exit(1);
  }
}

deployCommands();