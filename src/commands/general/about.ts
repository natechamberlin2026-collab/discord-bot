import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('about')
    .setDescription('Information about the bot'),

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🤖 About This Bot')
      .setDescription('A production-ready Discord.js v14 TypeScript bot template')
      .addFields(
        { name: 'Version', value: '1.0.0', inline: true },
        { name: 'Library', value: 'Discord.js v14', inline: true },
        { name: 'Language', value: 'TypeScript', inline: true },
        { name: 'Database', value: 'better-sqlite3', inline: true },
        { name: 'Logger', value: 'Pino', inline: true },
        { name: 'Guilds', value: `${client.guilds.cache.size}`, inline: true },
        { name: 'Users', value: `${client.guilds.cache.reduce((a, g) => a + g.memberCount, 0)}`, inline: true },
        { name: 'Uptime', value: `<t:${Math.floor((Date.now() - client.uptime!) / 1000)}:R>`, inline: true },
        { name: 'Source', value: '[GitHub](https://github.com/yourusername/discord-bot)', inline: true },
        { name: 'Template by', value: 'Alfredo 🤷', inline: true },
      )
      .setThumbnail(client.user?.displayAvatarURL() || '')
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};