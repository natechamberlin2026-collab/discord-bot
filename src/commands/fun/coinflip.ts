import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('coinflip')
    .setDescription('Flip a coin')
    .addIntegerOption(option =>
      option.setName('times')
        .setDescription('Number of flips (1-10)')
        .setMinValue(1)
        .setMaxValue(10)
        .setRequired(false)
    ),

  category: 'Fun',
  cooldown: 3,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const times = interaction.options.getInteger('times') || 1;
    
    const results: string[] = [];
    let heads = 0;
    let tails = 0;

    for (let i = 0; i < times; i++) {
      const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
      results.push(result === 'Heads' ? '🦅 Heads' : '🦋 Tails');
      if (result === 'Heads') heads++; else tails++;
    }

    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle('🪙 Coin Flip')
      .setDescription(results.join('\n'))
      .addFields(
        { name: 'Heads', value: heads.toString(), inline: true },
        { name: 'Tails', value: tails.toString(), inline: true },
      )
      .setFooter({ text: `Requested by ${interaction.user.tag}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    logger.debug({ times, heads, tails }, 'Coinflip command used');
  },
};