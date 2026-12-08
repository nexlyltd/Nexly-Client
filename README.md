# Nexly — ERLC Discord Bot

Nexly is an original ERLC community Discord bot built with Node.js 20+, Discord.js v14 and MongoDB. It is inspired by modern ERLC community bots; it does not copy Melonly's code, branding or private systems.

## Features
- ERLC integration: server status, player list, queue, server information and server command execution.
- Moderation: warn, warning history, clear warnings, kick, ban, timeout, purge, lock/unlock and slowmode.
- Tickets: private ticket creation, panels and close controls.
- Suggestions: submit ideas and allow one recorded vote per member.
- Verification: staff verification and self-verification panel.
- Community automation: welcome messages, auto roles and member join/leave logs.
- Staff applications: modal form, staff inbox via configured log channel and accept/reject review.
- Session hosting: reusable hosting panel, session posts with host/start time/details, attendee sign-ups and host/staff close controls.
- Giveaways: create timed giveaways with configurable winner counts, one entry per member, automatic expiry and winner announcements.
- Utilities: help, ping, bot info and custom embeds.
- MongoDB persistence for warnings, settings, tickets, suggestions, votes and applications.

## Setup
1. Create a Discord application and bot in the Discord Developer Portal.
2. Invite it with bot and applications.commands scopes. Enable the Server Members Intent in the Developer Portal for welcome and auto-role features.
3. Install Node.js 20+ and run npm install.
4. Copy .env.example to .env and fill in the values.
5. Run npm run deploy:commands, then npm start.

Set DISCORD_GUILD_ID for quick test-server command registration. Remove it for global registration.

## Environment
DISCORD_TOKEN and DISCORD_CLIENT_ID are required. Configure DISCORD_GUILD_ID, ERLC_API_KEY, LOG_CHANNEL_ID, TICKET_CATEGORY_ID, STAFF_ROLE_ID, VERIFIED_ROLE_ID, WELCOME_CHANNEL_ID and MONGODB_URI and MONGODB_DB_NAME as needed. Guild-specific welcome, auto-role and log channels can be set using the setup commands.

## Commands
ERLC: /status, /players, /queue, /serverinfo, /erlc-command
Moderation: /warn, /warnings, /clearwarnings, /kick, /ban, /timeout, /purge, /lock, /unlock, /slowmode
Community: /ticket, /ticket-panel, /close, /suggest, /suggestion-panel, /verify, /verify-panel, /apply, /application-panel, /application-review
Sessions & giveaways: /session-panel, /session-end, /giveaway, /giveaway-end
Setup: /set-welcome, /set-autorole, /set-logs, /embed
Utility: /help, /ping, /botinfo

## Permissions and limitations
Give Nexly only the permissions it needs. Enable the Server Members Intent, keep Nexly's role above roles it assigns or moderates, and set STAFF_ROLE_ID. Staff applications are delivered to the configured log channel; use a private staff channel for that purpose. ERLC API availability, response fields, permissions and rate limits are controlled by the ERLC API.

## Railway
Connect this repository to Railway, add environment variables in the Railway Variables panel and deploy. Railway runs npm start. Create a MongoDB Atlas cluster, copy its connection string into MONGODB_URI, set MONGODB_DB_NAME (for example, nexly), and allow your hosting provider's outbound IP in Atlas Network Access. MongoDB Atlas stores the bot data independently of Railway redeployments. Never commit .env or share bot/API tokens.