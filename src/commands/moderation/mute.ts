import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits, EmbedBuilder, GuildMember, GuildMemberTimeoutManager } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';
import { modLogsRepo } from '../database/repositories.js';

export default {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Timeout a member')
    .addUserOption(option =>
      option.setName('member')
        .setDescription('Member to timeout')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('duration')
        .setDescription('Duration in minutes (max 40320 = 28 days)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(40320)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for timeout')
        .setRequired(false)
        .setMaxLength(500)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  category: 'Moderation',
  cooldown: 5,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember('member') as GuildMember;
    const duration = interaction.options.getInteger('duration', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const moderator = interaction.member as GuildMember;

    if (!target) {
      await interaction.reply({ content: '❌ Member not found.', ephemeral: true });
      return;
    }

    if (target.id === interaction.user.id) {
      await interaction.reply({ content: '❌ You cannot timeout yourself.', ephemeral: true });
      return;
    }

    if (target.id === client.user?.id) {
      await interaction.reply({ content: '❌ You cannot timeout me.', ephemeral: true });
      return;
    }

    if (!target.moderatable) {
      await interaction.reply({ content: '❌ I cannot timeout this member (higher role).', ephemeral: true });
      return;
    }

    if (moderator.roles.highest.position <= target.roles.highest.position) {
      await interaction.reply({ content: '❌ You cannot timeout this member (same/higher role).', ephemeral: true });
      return;
    }

    if (target.isCommunicationDisabled()) {
      await interaction.reply({ content: '❌ This member is already timed out.', ephemeral: true });
      return;
    }

    const ms = duration * 60 * 1000;

    try {
      await target.timeout(ms, reason);
    } catch (error) {
      logger.error({ err: error }, 'Failed to timeout member');
      await interaction.reply({ content: '❌ Failed to timeout member.', ephemeral: true });
      return;
    }

    modLogsRepo.add({
      guildId: interaction.guildId!,
      action: 'MUTE',
      userId: target.id,
      moderatorId: interaction.user.id,
      reason,
      duration,
    });

    const embed = new EmbedBuilder()
      .setColor(0xFF8C00)
      .setTitle('🔇 Member Timed Out')
      .addFields(
        { name: 'Member', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: `${moderator.user.tag}`, inline: true },
        { name: 'Duration', value: `${duration} minute(s)`, inline: true },
        { name: 'Reason', value: reason, inline: false }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    logger.info({ target: target.id, moderator: interaction.user.id, duration }, 'Member timed out');
  },
};