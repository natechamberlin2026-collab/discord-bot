import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits, EmbedBuilder, GuildMember } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';
import { modLogsRepo } from '../database/repositories.js';

export default {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member')
    .addUserOption(option =>
      option.setName('member')
        .setDescription('Member to kick')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for kick')
        .setRequired(false)
        .setMaxLength(500)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  category: 'Moderation',
  cooldown: 5,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember('member') as GuildMember;
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const moderator = interaction.member as GuildMember;

    if (!target) {
      await interaction.reply({ content: '❌ Member not found.', ephemeral: true });
      return;
    }

    if (target.id === interaction.user.id) {
      await interaction.reply({ content: '❌ You cannot kick yourself.', ephemeral: true });
      return;
    }

    if (target.id === client.user?.id) {
      await interaction.reply({ content: '❌ You cannot kick me.', ephemeral: true });
      return;
    }

    if (!target.kickable) {
      await interaction.reply({ content: '❌ I cannot kick this member (higher role).', ephemeral: true });
      return;
    }

    if (moderator.roles.highest.position <= target.roles.highest.position) {
      await interaction.reply({ content: '❌ You cannot kick this member (same/higher role).', ephemeral: true });
      return;
    }

    try {
      await target.kick(reason);
    } catch (error) {
      logger.error({ err: error }, 'Failed to kick member');
      await interaction.reply({ content: '❌ Failed to kick member.', ephemeral: true });
      return;
    }

    modLogsRepo.add({
      guildId: interaction.guildId!,
      action: 'KICK',
      userId: target.id,
      moderatorId: interaction.user.id,
      reason,
    });

    const embed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle('👢 Member Kicked')
      .addFields(
        { name: 'Member', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: `${moderator.user.tag}`, inline: true },
        { name: 'Reason', value: reason, inline: false }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    logger.info({ target: target.id, moderator: interaction.user.id }, 'Member kicked');
  },
};