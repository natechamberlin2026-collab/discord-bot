import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits, EmbedBuilder, GuildMember } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';
import { modLogsRepo } from '../database/repositories.js';

export default {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Delete multiple messages')
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Number of messages to delete (1-100)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    )
    .addUserOption(option =>
      option.setName('member')
        .setDescription('Only delete messages from this member')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  category: 'Moderation',
  cooldown: 5,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const amount = interaction.options.getInteger('amount', true);
    const target = interaction.options.getMember('member') as GuildMember | null;
    const channel = interaction.channel;

    if (!channel || !channel.isTextBased()) {
      await interaction.reply({ content: '❌ This command can only be used in text channels.', ephemeral: true });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const messages = await channel.messages.fetch({ limit: amount });
    const toDelete = target 
      ? messages.filter(m => m.author.id === target.id).first(amount)
      : messages.first(amount);

    if (toDelete.length === 0) {
      await interaction.editReply({ content: '❌ No messages found to delete.' });
      return;
    }

    try {
      const deleted = await channel.bulkDelete(toDelete, true);
      
      modLogsRepo.add({
        guildId: interaction.guildId!,
        action: 'PURGE',
        userId: target?.id || 'multiple',
        moderatorId: interaction.user.id,
        reason: `Purged ${deleted.size} message(s)${target ? ` from ${target.user.tag}` : ''}`,
      });

      const embed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('🗑️ Messages Purged')
        .addFields(
          { name: 'Deleted', value: `${deleted.size} message(s)`, inline: true },
          { name: 'Channel', value: `<#${channel.id}>`, inline: true },
          { name: 'Target', value: target ? `${target.user.tag}` : 'All users', inline: true }
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
      logger.info({ deleted: deleted.size, channel: channel.id, target: target?.id }, 'Messages purged');
    } catch (error) {
      logger.error({ err: error }, 'Failed to purge messages');
      await interaction.editReply({ content: '❌ Failed to delete messages (messages may be older than 14 days).' });
    }
  },
};