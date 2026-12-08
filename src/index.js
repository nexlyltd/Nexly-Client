const {
  Client,
  GatewayIntentBits,
  Events,
  ActivityType,
  REST,
  Routes
} = require("discord.js");

const config = require("./config");
const db = require("./db");
const { commands, execute, processExpiredGiveaways, updateServerStatsPanels } = require("./commands");
const { attachEvents } = require("./events");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ]
});

attachEvents(client);

async function registerSlashCommands() {
  const rest = new REST({ version: "10" }).setToken(config.token);
  const body = commands.map((command) => command.toJSON());
  const route = config.guildId
    ? Routes.applicationGuildCommands(config.clientId, config.guildId)
    : Routes.applicationCommands(config.clientId);

  console.log(
    "Registering " + body.length + " slash commands " +
    (config.guildId ? "for Discord server " + config.guildId : "globally") + "..."
  );

  await rest.put(route, { body });
  console.log("Slash command registration completed.");
}

client.once(Events.ClientReady, (readyClient) => {
  console.log("Nexly is online as " + readyClient.user.tag);
  readyClient.user.setActivity("ERLC communities", { type: ActivityType.Watching });

  registerSlashCommands().catch((error) => {
    console.error("Slash command registration failed. The bot will stay online:", error);
  });

  processExpiredGiveaways(client).catch((error) => {
    console.error("Giveaway startup check failed:", error);
  });

  setInterval(() => {
    processExpiredGiveaways(client).catch((error) => {
      console.error("Giveaway check failed:", error);
    });
  }, 30000);

  updateServerStatsPanels(client).catch((error) => console.error("Initial live stats refresh failed:", error));
  setInterval(() => {
    updateServerStatsPanels(client).catch((error) => console.error("Live stats refresh failed:", error));
  }, 60000);
});

client.on(Events.InteractionCreate, async (interaction) => {
  console.log(
    "Interaction received:",
    interaction.type,
    interaction.isChatInputCommand()
      ? "/" + interaction.commandName
      : interaction.customId || "other"
  );

  try {
    if (interaction.isChatInputCommand() && interaction.commandName === "ping") {
      return await interaction.reply({
        content: "Pong! " + client.ws.ping + "ms",
        ephemeral: true
      });
    }

    await execute(interaction);
  } catch (error) {
    console.error("Interaction handler failed:", error);
    if (!interaction.isRepliable()) return;

    const response = {
      content: "Nexly hit an error while handling that interaction. Please contact an administrator.",
      ephemeral: true
    };

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(response).catch(console.error);
    } else {
      await interaction.reply(response).catch(console.error);
    }
  }
});

client.on(Events.Error, (error) => console.error("Discord client error:", error));
client.on(Events.ShardError, (error) => console.error("Discord gateway shard error:", error));

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});

async function shutdown(signal) {
  console.log("Received " + signal + ". Shutting Nexly down...");
  try {
    client.destroy();
    await db.close();
  } catch (error) {
    console.error("Shutdown error:", error);
  }
  process.exit(0);
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

console.log("Starting Nexly...");
client.login(config.token).catch((error) => {
  console.error("Discord login failed. Check DISCORD_TOKEN and the bot account:", error);
  process.exit(1);
});

db.connect()
  .then(() => console.log("MongoDB connection successful (database: " + config.mongoDbName + ")."))
  .catch((error) => {
    console.error(
      "MongoDB connection failed. Nexly will remain online, but database-backed commands need a working MONGODB_URI and Atlas Network Access configuration:",
      error
    );
  });
