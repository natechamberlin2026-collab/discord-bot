import { Client, GatewayIntentBits, Collection, REST, Routes } from 'discord.js';
import { config } from './config.js';
import { Command } from './types/index.js';
import { logger } from './utils/logger.js';

export interface ExtendedClient extends Client {
  commands: Collection<string, Command>;
  cooldowns: Collection<string, Collection<string, number>>;
}

export function createClient(): ExtendedClient {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildModeration,
    ],
  }) as ExtendedClient;

  client.commands = new Collection();
  client.cooldowns = new Collection();

  // Register commands on ready
  client.once('ready', async () => {
    if (!client.user) return;
    
    logger.info({ user: client.user.tag }, 'Bot is ready');
    
    try {
      const rest = new REST({ version: '10' }).setToken(config.discordToken);
      
      const commands = Array.from(client.commands.values()).map(cmd => cmd.data.toJSON());
      
      if (config.guildId) {
        // Guild-specific registration (instant)
        await rest.put(
          Routes.applicationGuildCommands(config.clientId, config.guildId),
          { body: commands }
        );
        logger.info({ count: commands.length, guild: config.guildId }, 'Registered guild commands');
      } else {
        // Global registration (up to 1 hour)
        await rest.put(
          Routes.applicationCommands(config.clientId),
          { body: commands }
        );
        logger.info({ count: commands.length }, 'Registered global commands');
      }
    } catch (error) {
      logger.error({ err: error }, 'Failed to register commands');
    }
  });

  return client;
}