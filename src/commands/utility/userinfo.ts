import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Get information about a user')
    .addUserOption(option =>
      option.setName('member')
        .setDescription('User to get info about')
        .setRequired(false)
    ),

  category: 'Utility',
  cooldown: 3,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember('member') as import('discord.js').GuildMember || interaction.member as import('discord.js').GuildMember;
    const user = target.user;

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`👤 User Info: ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'ID', value: user.id, inline: true },
        { name: 'Bot', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: 'Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Joined', value: target.joinedTimestamp ? `<t:${Math.floor(target.joinedTimestamp / 1000)}:R>` : 'Unknown', inline: true },
        { name: 'Roles', value: target.roles.cache.size - 1 > 0 
          ? target.roles.cache.filter(r => r.id !== interaction.guildId).map(r => `<@&${r.id}>`).join(' ') 
          : 'None', inline: false }
      )
      .setTimestamp();

    if (target.premiumSince) {
      embed.addFields({ name: 'Boosting Since', value: `<t:${Math.floor(target.premiumSinceTimestamp / 1000)}:R>`, inline: true });
    }

    await interaction.reply({ embeds: [embed] });
    logger.debug({ target: user.id }, 'Userinfo command executed');
  },
};