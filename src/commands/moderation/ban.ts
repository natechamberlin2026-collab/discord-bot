import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits, EmbedBuilder, GuildMember } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';
import { modLogsRepo } from '../database/repositories.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member')
    .addUserOption(option =>
      option.setName('member')
        .setDescription('Member to ban')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for ban')
        .setRequired(false)
        .setMaxLength(500)
    )
    .addIntegerOption(option =>
      option.setName('delete_messages')
        .setDescription('Days of messages to delete (0-7)')
        .setRequired(false)
        .setMinValue(0)
        .setMaxValue(7)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  category: 'Moderation',
  cooldown: 5,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember('member') as GuildMember;
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const deleteMessages = interaction.options.getInteger('delete_messages') || 0;
    const moderator = interaction.member as GuildMember;

    if (!target) {
      await interaction.reply({ content: '❌ Member not found.', ephemeral: true });
      return;
    }

    if (target.id === interaction.user.id) {
      await interaction.reply({ content: '❌ You cannot ban yourself.', ephemeral: true });
      return;
    }

    if (target.id === client.user?.id) {
      await interaction.reply({ content: '❌ You cannot ban me.', ephemeral: true });
      return;
    }

    if (!target.bannable) {
      await interaction.reply({ content: '❌ I cannot ban this member (higher role).', ephemeral: true });
      return;
    }

    if (moderator.roles.highest.position <= target.roles.highest.position) {
      await interaction.reply({ content: '❌ You cannot ban this member (same/higher role).', ephemeral: true });
      return;
    }

    try {
      await target.ban({ deleteMessageSeconds: deleteMessages * 86400, reason });
    } catch (error) {
      logger.error({ err: error }, 'Failed to ban member');
      await interaction.reply({ content: '❌ Failed to ban member.', ephemeral: true });
      return;
    }

    modLogsRepo.add({
      guildId: interaction.guildId!,
      action: 'BAN',
      userId: target.id,
      moderatorId: interaction.user.id,
      reason,
    });

    const embed = new EmbedBuilder()
      .setColor(0x8B0000)
      .setTitle('🔨 Member Banned')
      .addFields(
        { name: 'Member', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: `${moderator.user.tag}`, inline: true },
        { name: 'Reason', value: reason, inline: false },
        { name: 'Messages Deleted', value: `${deleteMessages} day(s)`, inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    logger.info({ target: target.id, moderator: interaction.user.id }, 'Member banned');
  },
};