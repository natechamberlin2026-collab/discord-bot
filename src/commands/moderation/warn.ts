import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits, EmbedBuilder, GuildMember } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';
import { modLogsRepo, warningsRepo } from '../database/repositories.js';

export default {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .addUserOption(option =>
      option.setName('member')
        .setDescription('Member to warn')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for warning')
        .setRequired(true)
        .setMaxLength(500)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  category: 'Moderation',
  cooldown: 3,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember('member') as GuildMember;
    const reason = interaction.options.getString('reason', true);
    const moderator = interaction.member as GuildMember;

    if (!target) {
      await interaction.reply({ content: '❌ Member not found.', ephemeral: true });
      return;
    }

    if (target.id === interaction.user.id) {
      await interaction.reply({ content: '❌ You cannot warn yourself.', ephemeral: true });
      return;
    }

    if (target.id === client.user?.id) {
      await interaction.reply({ content: '❌ You cannot warn me.', ephemeral: true });
      return;
    }

    if (!target.moderatable) {
      await interaction.reply({ content: '❌ I cannot warn this member (higher role).', ephemeral: true });
      return;
    }

    if (moderator.roles.highest.position <= target.roles.highest.position) {
      await interaction.reply({ content: '❌ You cannot warn this member (same/higher role).', ephemeral: true });
      return;
    }

    warningsRepo.add(interaction.guildId!, target.id, interaction.user.id, reason);

    const warningCount = warningsRepo.count(interaction.guildId!, target.id);

    modLogsRepo.add({
      guildId: interaction.guildId!,
      action: 'WARN',
      userId: target.id,
      moderatorId: interaction.user.id,
      reason,
    });

    const embed = new EmbedBuilder()
      .setColor(0xFFFF00)
      .setTitle('⚠️ Member Warned')
      .addFields(
        { name: 'Member', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: `${moderator.user.tag}`, inline: true },
        { name: 'Total Warnings', value: `${warningCount.count}`, inline: true },
        { name: 'Reason', value: reason, inline: false }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    // DM the user
    try {
      await target.send({
        embeds: [new EmbedBuilder()
          .setColor(0xFFFF00)
          .setTitle(`⚠️ Warning in ${interaction.guild?.name}`)
          .addFields({ name: 'Reason', value: reason })
          .setTimestamp()]
      });
    } catch {
      // DMs disabled
    }

    logger.info({ target: target.id, moderator: interaction.user.id, count: warningCount.count }, 'Member warned');
  },
};