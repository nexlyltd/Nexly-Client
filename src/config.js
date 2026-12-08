require("dotenv").config();

const required = ["DISCORD_TOKEN", "DISCORD_CLIENT_ID"];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing required environment variable: ${key}`);
    process.exit(1);
  }
}

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.DISCORD_CLIENT_ID,
  guildId: process.env.DISCORD_GUILD_ID || null,
  erlcApiKey: process.env.ERLC_API_KEY || "",
  logChannelId: process.env.LOG_CHANNEL_ID || "",
  ticketCategoryId: process.env.TICKET_CATEGORY_ID || "",
  staffRoleId: process.env.STAFF_ROLE_ID || "",
  verifiedRoleId: process.env.VERIFIED_ROLE_ID || "",
  databasePath: process.env.DATABASE_PATH || "./data/nexly.sqlite"
};