import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, User } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription("Get a user's avatar")
    .addUserOption(option =>
      option.setName('member')
        .setDescription('User to get avatar for')
        .setRequired(false)
    ),

  category: 'Utility',
  cooldown: 3,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser('member') || interaction.user;

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`🖼️ ${target.tag}'s Avatar`)
      .setImage(target.displayAvatarURL({ size: 512, extension: 'png' }))
      .addFields(
        { name: 'PNG', value: `[Link](${target.displayAvatarURL({ extension: 'png', size: 512 })})`, inline: true },
        { name: 'JPG', value: `[Link](${target.displayAvatarURL({ extension: 'jpg', size: 512 })})`, inline: true },
        { name: 'WebP', value: `[Link](${target.displayAvatarURL({ extension: 'webp', size: 512 })})`, inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    logger.debug({ target: target.id }, 'Avatar command executed');
  },
};