import { ChatInputCommandInteraction, Interaction } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';
import { db } from '../database/database.js';

export async function handleInteraction(client: ExtendedClient, interaction: Interaction) {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  
  if (!command) {
    logger.warn({ command: interaction.commandName }, 'Unknown command');
    return;
  }

  // Check cooldown
  const cooldownKey = `${command.data.name}_${interaction.user.id}_${interaction.guildId || 'dm'}`;
  const cooldown = client.cooldowns.get(cooldownKey);
  const now = Date.now();

  if (cooldown && cooldown > now) {
    const remaining = Math.ceil((cooldown - now) / 1000);
    await interaction.reply({
      content: `⏱️ Please wait ${remaining}s before using \`/${command.data.name}\` again.`,
      ephemeral: true,
    });
    return;
  }

  // Set cooldown (default 3 seconds)
  const cooldownAmount = (command.cooldown ?? 3) * 1000;
  client.cooldowns.set(cooldownKey, now + cooldownAmount);
  setTimeout(() => client.cooldowns.delete(cooldownKey), cooldownAmount);

  // Check permissions
  if (command.defaultMemberPermissions && interaction.inGuild()) {
    const member = interaction.member;
    if (member && 'permissions' in member && !member.permissions.has(command.defaultMemberPermissions)) {
      await interaction.reply({
        content: '❌ You do not have permission to use this command.',
        ephemeral: true,
      });
      return;
    }
  }

  // Check bot permissions
  if (command.requiredBotPermissions && interaction.inGuild()) {
    const me = interaction.guild?.members.me;
    if (me && !me.permissions.has(command.requiredBotPermissions)) {
      await interaction.reply({
        content: '❌ I do not have the required permissions to execute this command.',
        ephemeral: true,
      });
      return;
    }
  }

  // Execute command
  const childLogger = logger.child({
    command: command.data.name,
    user: interaction.user.tag,
    guild: interaction.guild?.name || 'DM',
  });

  childLogger.debug('Executing command');

  try {
    await command.execute(client, interaction);
    childLogger.info('Command executed successfully');
  } catch (error) {
    childLogger.error({ err: error }, 'Command execution failed');
    
    const errorMessage = '❌ An error occurred while executing this command.';
    
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: errorMessage, ephemeral: true });
    } else {
      await interaction.reply({ content: errorMessage, ephemeral: true });
    }
  }
}

export function setupInteractionHandler(client: ExtendedClient) {
  client.on('interactionCreate', (interaction) => handleInteraction(client, interaction));
}