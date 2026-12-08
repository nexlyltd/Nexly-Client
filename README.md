# Nexly — ERLC Discord Bot

Nexly is an ERLC-focused Discord bot starter built with Discord.js v14, Node.js 20+, and SQLite. It is an original implementation inspired by modern ERLC community bots; it does not copy Melonly's code, branding, or private systems.

## Features

- ERLC API: server status, players, queue, server information and server commands
- Moderation: warnings, warning lookup/clearing, kick and ban
- Tickets: private ticket channel creation and closing
- Suggestions and staff-controlled verification
- SQLite warning persistence and optional moderation/suggestion log channel
- Slash-command deployment script and Railway start configuration

## Setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in the values.
4. Create a Discord application and bot in the [Developer Portal](https://discord.com/developers/applications).
5. Invite it with the `bot` and `applications.commands` scopes. Give it only the permissions it needs: View Channels, Send Messages, Embed Links, Read Message History, Manage Channels, Kick Members, Ban Members and Manage Roles.
6. Run `npm run deploy:commands` to register slash commands, then `npm start`.

For fast testing, set `DISCORD_GUILD_ID` to your test server ID. Remove it for global command registration (global commands can take time to appear).

## Environment variables

- `DISCORD_TOKEN`: bot token
- `DISCORD_CLIENT_ID`: application ID
- `DISCORD_GUILD_ID`: optional test server ID
- `ERLC_API_KEY`: ERLC private server API key
- `LOG_CHANNEL_ID`: optional channel for moderation logs and suggestions
- `TICKET_CATEGORY_ID`: optional category for ticket channels
- `STAFF_ROLE_ID`: optional staff role allowed to view/close tickets
- `VERIFIED_ROLE_ID`: role assigned by `/verify`
- `DATABASE_PATH`: optional SQLite file path

## Commands

**ERLC:** `/status`, `/players`, `/queue`, `/serverinfo`, `/erlc-command`

**Moderation:** `/warn`, `/warnings`, `/clearwarnings`, `/kick`, `/ban`

**Community:** `/ticket`, `/close`, `/suggest`, `/verify`

**Utility:** `/ping`, `/help`, `/botinfo`

## Railway deployment

Connect this GitHub repository to Railway, set the environment variables in Railway's Variables panel, and deploy. Railway uses `npm start`. Configure a persistent volume and set `DATABASE_PATH` to a path on that volume if warning data must survive redeployments.

## ERLC API

The client calls `https://api.policeroleplay.community/v1` and sends the key in the `Server-Key` header. ERLC controls API availability, response fields and permitted server commands. Nexly reports API errors rather than inventing data.

## Security

Never commit `.env` or share your bot/API tokens. The ERLC command is restricted to members with Manage Server permission. Moderation commands use Discord permission checks and the bot's role hierarchy still applies.

## License

MIT.
