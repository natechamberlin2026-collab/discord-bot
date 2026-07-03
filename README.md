# Discord Bot Portfolio Piece

## Overview
Production-ready Discord bot template showcasing modern Discord.js v14 patterns, slash commands, TypeScript, and modular architecture.

## Features
- **Slash Commands** - Modern Discord.js v14 slash command handler with auto-registration
- **TypeScript** - Full type safety with strict config
- **Modular Command Handler** - Auto-load commands from folders
- **Event Handler** - Clean event registration system
- **SQLite Database** - Better-sqlite3 for persistence
- **Error Handling** - Centralized error handling with user-friendly messages
- **Cooldown System** - Per-user command cooldowns
- **Permission System** - Role/permission based command access
- **Logging** - Pino logger with pretty printing
- **Environment Config** - dotenv with validation

## Structure
```
discord-bot/
├── src/
│   ├── index.ts           # Entry point
│   ├── config.ts          # Config validation
│   ├── client.ts          # Extended Discord client
│   ├── handlers/
│   │   ├── commandHandler.ts
│   │   ├── eventHandler.ts
│   │   └── interactionHandler.ts
│   ├── commands/
│   │   ├── general/
│   │   │   ├── ping.ts
│   │   │   ├── help.ts
│   │   │   └── about.ts
│   │   ├── moderation/
│   │   │   ├── kick.ts
│   │   │   ├── ban.ts
│   │   │   ├── mute.ts
│   │   │   ├── warn.ts
│   │   │   └── purge.ts
│   │   ├── utility/
│   │   │   ├── userinfo.ts
│   │   │   ├── serverinfo.ts
│   │   │   └── avatar.ts
│   │   └── fun/
│   │       ├── coinflip.ts
│   │       ├── dice.ts
│   │       └── 8ball.ts
│   ├── events/
│   │   ├── ready.ts
│   │   ├── interactionCreate.ts
│   │   ├── guildMemberAdd.ts
│   │   └── messageCreate.ts
│   ├── database/
│   │   ├── database.ts
│   │   ├── schema.sql
│   │   └── repositories/
│   │       ├── warnings.ts
│   │       ├── settings.ts
│   │       └── users.ts
│   ├── utils/
│   │   ├── embedBuilder.ts
│   │   ├── permissions.ts
│   │   ├── cooldowns.ts
│   │   └── formatters.ts
│   └── types/
│       └── index.ts
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Quick Start
```bash
npm install
cp .env.example .env
# Edit .env with your bot token and client ID
npm run dev
```

## Commands Included

### General
- `/ping` - Bot latency
- `/help` - Command list with categories
- `/about` - Bot info and stats

### Moderation
- `/kick` - Kick member
- `/ban` - Ban member
- `/mute` - Timeout member
- `/warn` - Warn member
- `/purge` - Bulk delete messages

### Utility
- `/userinfo` - User info
- `/serverinfo` - Server info
- `/avatar` - User avatar

### Fun
- `/coinflip` - Coin flip
- `/dice` - Roll dice
- `/8ball` - Magic 8-ball

## Deployment
See `DEPLOYMENT.md` for Docker, PM2, and VPS deployment guides.

## Portfolio Talking Points
- **TypeScript strict mode** with strict null checks
- **Discord.js v14** with REST API for command registration
- **SQLite with better-sqlite3** for zero-config persistence
- **Modular architecture** - easy to add commands/events
- **Proper error boundaries** - no crashes on command errors
- **Rate limit handling** - respects Discord API limits
- **Type-safe database** - TypeScript interfaces for all tables
- **Deploy-ready** - Dockerfile, PM2 ecosystem, systemd service included