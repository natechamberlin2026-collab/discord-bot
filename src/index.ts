import 'dotenv/config';
import { config } from './config.js';
import { createClient } from './client.js';
import { loadCommands } from './handlers/commandHandler.js';
import { loadEvents } from './handlers/eventHandler.js';
import { setupInteractionHandler } from './handlers/interactionHandler.js';
import { initializeDatabase } from './database/database.js';
import { logger } from './utils/logger.js';

async function main() {
  try {
    logger.info('Starting bot...');
    
    // Initialize database
    initializeDatabase();
    
    const client = createClient();
    
    // Load handlers
    await loadCommands(client);
    await loadEvents(client);
    
    // Setup interaction handler
    setupInteractionHandler(client);
    
    // Login
    await client.login(config.discordToken);
    
    logger.info('Bot started successfully');
  } catch (error) {
    logger.fatal({ err: error }, 'Failed to start bot');
    process.exit(1);
  }
}

main();