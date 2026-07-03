import { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';

export interface Command {
  data: SlashCommandBuilder | Omit<SlashCommandBuilder, 'addSubcommand' | 'addSubcommandGroup'>;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
  cooldown?: number; // seconds
  permissions?: bigint[]; // Permission flags required
  ownerOnly?: boolean;
}

export interface Event {
  name: string;
  once?: boolean;
  execute: (...args: unknown[]) => Promise<void>;
}

export interface DatabaseUser {
  id: string;
  username: string;
  discriminator: string;
  created_at: number;
  updated_at: number;
}

export interface DatabaseGuild {
  id: string;
  name: string;
  icon: string | null;
  owner_id: string;
  created_at: number;
  updated_at: number;
}

export interface DatabaseWarning {
  id: number;
  guild_id: string;
  user_id: string;
  moderator_id: string;
  reason: string;
  created_at: number;
}

export interface DatabaseSettings {
  guild_id: string;
  key: string;
  value: string;
  updated_at: number;
}