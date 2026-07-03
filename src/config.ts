import dotenv from 'dotenv';
dotenv.config();

interface Config {
  discordToken: string;
  clientId: string;
  guildId?: string;
  nodeEnv: string;
  logLevel: string;
  databasePath: string;
}

function validateConfig(): Config {
  const required = ['DISCORD_TOKEN', 'CLIENT_ID'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  return {
    discordToken: process.env.DISCORD_TOKEN!,
    clientId: process.env.CLIENT_ID!,
    guildId: process.env.GUILD_ID,
    nodeEnv: process.env.NODE_ENV || 'development',
    logLevel: process.env.LOG_LEVEL || 'info',
    databasePath: process.env.DATABASE_PATH || './data/bot.db',
  };
}

export const config = validateConfig();