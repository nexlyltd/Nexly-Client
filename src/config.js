require("dotenv").config();

const required = ["DISCORD_TOKEN", "DISCORD_CLIENT_ID"];
const missing = required.filter((key) => !process.env[key]);

if (missing.length) {
  console.error("Missing required environment variable(s): " + missing.join(", "));
  process.exit(1);
}

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.DISCORD_CLIENT_ID,
  guildId: process.env.DISCORD_GUILD_ID || null,
  erlcApiKey: process.env.ERLC_API_KEY || "",
  logChannelId: process.env.LOG_CHANNEL_ID || "",
  applicationChannelId: process.env.APPLICATION_CHANNEL_ID || "",
  ticketCategoryId: process.env.TICKET_CATEGORY_ID || "",
  staffRoleId: process.env.STAFF_ROLE_ID || "",
  verifiedRoleId: process.env.VERIFIED_ROLE_ID || "",
  welcomeChannelId: process.env.WELCOME_CHANNEL_ID || "",
  mongoUri: process.env.MONGODB_URI || "",
  mongoDbName: process.env.MONGODB_DB_NAME || "nexly"
};
