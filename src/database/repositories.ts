import { db } from '../database.js';

export const warningsRepo = {
  add(guildId: string, userId: string, moderatorId: string, reason: string) {
    const stmt = db.prepare(`
      INSERT INTO warnings (guild_id, user_id, moderator_id, reason)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(guildId, userId, moderatorId, reason);
  },

  get(guildId: string, userId: string) {
    const stmt = db.prepare(`
      SELECT * FROM warnings 
      WHERE guild_id = ? AND user_id = ?
      ORDER BY created_at DESC
    `);
    return stmt.all(guildId, userId);
  },

  count(guildId: string, userId: string) {
    const stmt = db.prepare(`
      SELECT COUNT(*) as count FROM warnings 
      WHERE guild_id = ? AND user_id = ?
    `);
    return stmt.get(guildId, userId) as { count: number };
  },

  delete(guildId: string, userId: string, warningId?: number) {
    if (warningId) {
      const stmt = db.prepare(`
        DELETE FROM warnings WHERE guild_id = ? AND user_id = ? AND id = ?
      `);
      return stmt.run(guildId, userId, warningId);
    }
    const stmt = db.prepare(`
      DELETE FROM warnings WHERE guild_id = ? AND user_id = ?
    `);
    return stmt.run(guildId, userId);
  },
};

export const settingsRepo = {
  get(guildId: string, key: string) {
    const stmt = db.prepare(`
      SELECT value FROM guild_settings WHERE guild_id = ? AND key = ?
    `);
    const row = stmt.get(guildId, key) as { value: string } | undefined;
    return row?.value;
  },

  set(guildId: string, key: string, value: string) {
    const stmt = db.prepare(`
      INSERT INTO guild_settings (guild_id, key, value, updated_at)
      VALUES (?, ?, ?, strftime('%s', 'now'))
      ON CONFLICT(guild_id, key) DO UPDATE SET
        value = excluded.value,
        updated_at = excluded.updated_at
    `);
    return stmt.run(guildId, key, value);
  },

  getAll(guildId: string) {
    const stmt = db.prepare(`
      SELECT key, value FROM guild_settings WHERE guild_id = ?
    `);
    return stmt.all(guildId) as { key: string; value: string }[];
  },

  delete(guildId: string, key: string) {
    const stmt = db.prepare(`
      DELETE FROM guild_settings WHERE guild_id = ? AND key = ?
    `);
    return stmt.run(guildId, key);
  },
};

export const usersRepo = {
  upsert(user: { id: string; username: string; discriminator?: string; avatar?: string; bot?: boolean; system?: boolean }) {
    const stmt = db.prepare(`
      INSERT INTO users (id, username, discriminator, avatar, bot, system, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, strftime('%s', 'now'))
      ON CONFLICT(id) DO UPDATE SET
        username = excluded.username,
        discriminator = excluded.discriminator,
        avatar = excluded.avatar,
        bot = excluded.bot,
        system = excluded.system,
        updated_at = excluded.updated_at
    `);
    return stmt.run(user.id, user.username, user.discriminator || null, user.avatar || null, user.bot ? 1 : 0, user.system ? 1 : 0);
  },

  get(userId: string) {
    const stmt = db.prepare(`SELECT * FROM users WHERE id = ?`);
    return stmt.get(userId);
  },
};

export const guildsRepo = {
  upsert(guild: { id: string; name: string; icon?: string; ownerId: string; memberCount: number }) {
    const stmt = db.prepare(`
      INSERT INTO guilds (id, name, icon, owner_id, member_count, updated_at)
      VALUES (?, ?, ?, ?, ?, strftime('%s', 'now'))
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        icon = excluded.icon,
        owner_id = excluded.owner_id,
        member_count = excluded.member_count,
        updated_at = excluded.updated_at
    `);
    return stmt.run(guild.id, guild.name, guild.icon || null, guild.ownerId, guild.memberCount);
  },

  get(guildId: string) {
    const stmt = db.prepare(`SELECT * FROM guilds WHERE id = ?`);
    return stmt.get(guildId);
  },
};

export const modLogsRepo = {
  add(log: { guildId: string; userId: string; moderatorId: string; action: string; reason?: string; duration?: number }) {
    const stmt = db.prepare(`
      INSERT INTO mod_logs (guild_id, user_id, moderator_id, action, reason, duration)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(log.guildId, log.userId, log.moderatorId, log.action, log.reason || null, log.duration || null);
  },

  get(guildId: string, userId: string, limit = 10) {
    const stmt = db.prepare(`
      SELECT * FROM mod_logs 
      WHERE guild_id = ? AND user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(guildId, userId, limit);
  },
};