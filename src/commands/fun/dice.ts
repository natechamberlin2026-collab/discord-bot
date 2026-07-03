import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('dice')
    .setDescription('Roll dice')
    .addStringOption(option =>
      option.setName('notation')
        .setDescription('Dice notation (e.g., 2d6, 1d20, 4d6kh3)')
        .setRequired(false)
    )
    .addIntegerOption(option =>
      option.setName('sides')
        .setDescription('Number of sides (default: 6)')
        .setMinValue(2)
        .setMaxValue(100)
        .setRequired(false)
    )
    .addIntegerOption(option =>
      option.setName('count')
        .setDescription('Number of dice (default: 1)')
        .setMinValue(1)
        .setMaxValue(20)
        .setRequired(false)
    ),

  category: 'Fun',
  cooldown: 3,

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const notation = interaction.options.getString('notation');
    const sides = interaction.options.getInteger('sides') || 6;
    const count = interaction.options.getInteger('count') || 1;

    let rolls: number[] = [];
    let total = 0;
    let notationStr = '';

    if (notation) {
      // Parse dice notation (e.g., "2d6", "1d20", "4d6kh3")
      const match = notation.match(/^(\d*)d(\d+)(?:kh(\d+))?$/i);
      if (!match) {
        await interaction.reply({ content: '❌ Invalid dice notation. Use format like `2d6` or `1d20`.', ephemeral: true });
        return;
      }
      const numDice = parseInt(match[1]) || 1;
      const numSides = parseInt(match[2]);
      const keepHighest = match[3] ? parseInt(match[3]) : numDice;

      if (numDice > 20 || numSides > 100) {
        await interaction.reply({ content: '❌ Too many dice or sides. Max 20 dice, 100 sides.', ephemeral: true });
        return;
      }

      rolls = Array.from({ length: numDice }, () => Math.floor(Math.random() * numSides) + 1);
      rolls.sort((a, b) => b - a);
      const kept = rolls.slice(0, keepHighest);
      total = kept.reduce((a, b) => a + b, 0);
      notationStr = notation;
    } else {
      if (count > 20 || sides > 100) {
        await interaction.reply({ content: '❌ Too many dice or sides. Max 20 dice, 100 sides.', ephemeral: true });
        return;
      }
      rolls = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
      total = rolls.reduce((a, b) => a + b, 0);
      notationStr = `${count}d${sides}`;
    }

    const embed = new EmbedBuilder()
      .setColor(0x00FF7F)
      .setTitle('🎲 Dice Roll')
      .addFields(
        { name: 'Notation', value: notationStr, inline: true },
        { name: 'Rolls', value: rolls.map(r => `\`${r}\``).join(' '), inline: false },
        { name: 'Total', value: `\`${total}\``, inline: true }
      )
      .setFooter({ text: `Rolled by ${interaction.user.tag}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    logger.debug({ notation: notationStr, rolls, total }, 'Dice command used');
  },
};