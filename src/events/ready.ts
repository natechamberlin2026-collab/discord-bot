import { Events } from 'discord.js';
import { ExtendedClient } from '../client.js';
import { logger } from '../utils/logger.js';
import { guildsRepo, usersRepo } from '../database/repositories.js';

export default {
  name: Events.ClientReady,
  once: true,
  async execute(client: ExtendedClient) {
    if (!client.user) return;

    logger.info({ user: client.user.tag, id: client.user.id }, 'Bot is ready');
    logger.info({ guilds: client.guilds.cache.size }, 'Connected to guilds');

    // Cache guilds and users
    for (const guild of client.guilds.cache.values()) {
      guildsRepo.upsert({
        id: guild.id,
        name: guild.name,
        icon: guild.icon,
        ownerId: guild.ownerId,
        memberCount: guild.memberCount,
      });

      for (const member of guild.members.cache.values()) {
        usersRepo.upsert({
          id: member.id,
          username: member.user.username,
          discriminator: member.user.discriminator,
          avatar: member.user.avatar,
          bot: member.user.bot,
          system: member.user.system,
        });
      }
    }

    // Set activity
    client.user.setActivity('with Discord.js v14', { type: 0 }); // 0 = Playing
  },
};