const { Client, GatewayIntentBits, Events, ActivityType } = require("discord.js");
const config = require("./config");
const { execute } = require("./commands");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, ready => {
  console.log(`Nexly is online as ${ready.user.tag}`);
  ready.user.setActivity("ERLC communities", { type: ActivityType.Watching });
});

client.on(Events.InteractionCreate, async interaction => {
  if (interaction.isChatInputCommand()) await execute(interaction);
});

client.on(Events.Error, error => console.error("Discord client error:", error));
process.on("unhandledRejection", error => console.error("Unhandled rejection:", error));
client.login(config.token);