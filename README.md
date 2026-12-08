# Nexly — ERLC Discord Bot

Nexly is an original ERLC community Discord bot built with Node.js 20+, Discord.js v14 and MongoDB. It is inspired by modern ERLC community bots; it does not copy Melonly's code, branding or private systems.

## Features
- ERLC integration: server status, player list, queue, server information and server command execution.
- Moderation: warn, warning history, clear warnings, kick, ban, timeout, purge, lock/unlock and slowmode.
- Tickets: branded support panels, private ticket creation, claim/close controls, configurable ticket categories and archived text transcripts.
- Suggestions: submit ideas and allow one recorded vote per member.
- Verification: staff verification and self-verification panel.
- Community automation: welcome messages, auto roles and member join/leave logs.
- Staff applications: modal form, staff inbox via configured log channel and accept/reject review.
- Session hosting: reusable hosting panel, session posts with host/start time/details, attendee sign-ups and host/staff close controls.
- Giveaways: create timed giveaways with configurable winner counts, one entry per member, automatic expiry and winner announcements.
- Staff monitoring: persistent activity history, staff profiles, 7/30-day and all-time leaderboards, activity reports, and a configurable private staff activity log channel. Tracks recorded moderation actions, ticket closures, application reviews and session endings.
- Live ERLC monitoring: Discord-only server statistics panel with automatic 60-second refreshes.
- Utilities: help, ping, bot info and custom embeds.
- MongoDB persistence for warnings, settings, tickets, suggestions, votes, applications, sessions and giveaways.

## Setup
1. Create a Discord application and bot in the Discord Developer Portal.
2. Invite it with the bot and applications.commands scopes.
3. Enable Server Members Intent in the Developer Portal (Bot → Privileged Gateway Intents) for welcome and auto-role features.
4. Install Node.js 20+ and run npm install.
5. Add the environment variables listed below.
6. Run npm start. Nexly now registers its slash commands automatically when it connects to Discord.

Set DISCORD_GUILD_ID to your test server's ID for near-immediate command registration. If it is empty, Nexly registers global commands, which can take longer to appear in Discord.

## Environment
Required:
- DISCORD_TOKEN: the bot token from Discord Developer Portal.
- DISCORD_CLIENT_ID: the Application ID from General Information.

Required for database-backed features:
- MONGODB_URI: the MongoDB Atlas connection string.
- MONGODB_DB_NAME: database name, for example nexly (not the Atlas cluster name).

Optional:
- DISCORD_GUILD_ID: your test Discord server ID, recommended while setting up.
- ERLC_API_KEY: required only for ERLC server commands and live server information.
- LOG_CHANNEL_ID, TICKET_CATEGORY_ID, STAFF_ROLE_ID, VERIFIED_ROLE_ID, WELCOME_CHANNEL_ID: optional server configuration.

Guild-specific welcome, auto-role, log, ticket category, and transcript archive channels can also be set using the setup commands. Run /server-stats-panel to publish an automatically refreshed ERLC stats embed in a Discord channel.

## Commands
ERLC: /status, /players, /queue, /serverinfo, /erlc-command
Moderation: /warn, /warnings, /clearwarnings, /kick, /ban, /timeout, /purge, /lock, /unlock, /slowmode, /memberinfo
Community: /ticket, /ticket-panel, /close, /set-ticket-category, /set-ticket-transcripts, /staff-stats, /staff-leaderboard, /staff-profile, /staff-activity, /staff-report, /staff-monitor-setup, /server-stats-panel, /suggest, /suggestion-panel, /verify, /verify-panel, /apply, /application-panel, /application-review, /set-applications
Sessions & giveaways: /session-panel, /session-end, /giveaway, /giveaway-end
Setup: /set-welcome, /set-autorole, /set-logs, /embed
Utility: /help, /ping, /botinfo

## Permissions and limitations
Give Nexly only the permissions it needs. Keep Nexly's role above roles it assigns or moderates, and set STAFF_ROLE_ID for staff-only controls. Staff applications are delivered to the configured log channel; use a private staff channel for that purpose. ERLC API availability, response fields, permissions and rate limits are controlled by the ERLC API.

## Railway
Connect this repository to Railway, add the environment variables in the Railway Variables panel and deploy. Railway runs npm start. Create a MongoDB Atlas cluster, copy its connection string into MONGODB_URI, set MONGODB_DB_NAME (for example, nexly), and allow your hosting provider's outbound IP in Atlas Network Access. MongoDB Atlas stores the bot data independently of Railway redeployments.

Never commit .env or share bot/API tokens. Do not post your private MONGODB_URI publicly.
