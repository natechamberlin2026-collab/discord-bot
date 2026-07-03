import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available commands')
    .addStringOption(option =>
      option.setName('command')
        .setDescription('Get detailed help for a specific command')
        .setAutocomplete(true)
    ),

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused();
    const commands = Array.from(interaction.client.commands.values())
      .map(cmd => cmd.data.name)
      .filter(name => name.startsWith(focused))
      .slice(0, 25);
    
    await interaction.respond(commands.map(name => ({ name, value: name })));
  },

  async execute(client: ExtendedClient, interaction: ChatInputCommandInteraction) {
    const commandName = interaction.options.getString('command');

    if (commandName) {
      const command = client.commands.get(commandName);
      if (!command) {
        await interaction.reply({ content: `❌ Command \`${commandName}\` not found.`, ephemeral: true });
        return;
      }

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle(`Help: /${command.data.name}`)
        .setDescription(command.data.description || 'No description')
        .addFields(
          { name: 'Usage', value: `\`/${command.data.name}\``, inline: false }
        )
        .setTimestamp();

      if (command.cooldown) {
        embed.addFields({ name: 'Cooldown', value: `${command.cooldown}s`, inline: true });
      }

      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    // Show all commands by category
    const categories = new Map<string, typeof client.commands.first()[]>();
    
    for (const command of client.commands.values()) {
      const category = (command as any).category || 'General';
      if (!categories.has(category)) categories.set(category, []);
      categories.get(category)!.push(command);
    }

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('📋 Available Commands')
      .setDescription(`Use \`/help <command>\` for detailed help`)
      .setTimestamp();

    for (const [category, commands] of categories) {
      embed.addFields({
        name: category,
        value: commands.map(c => `\`/${c.data.name}\` - ${c.data.description || 'No description'}`).join('\n'),
        inline: false,
      });
    }

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};