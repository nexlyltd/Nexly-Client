const { REST, Routes } = require("discord.js");
const config = require("./config");
const { commands } = require("./commands");

const rest = new REST({ version: "10" }).setToken(config.token);
(async () => {
  const body = commands.map(command => command.toJSON());
  const route = config.guildId
    ? Routes.applicationGuildCommands(config.clientId, config.guildId)
    : Routes.applicationCommands(config.clientId);
  await rest.put(route, { body });
  console.log(`Deployed ${body.length} slash commands ${config.guildId ? "to test guild" : "globally"}.`);
})().catch(error => {
  console.error("Command deployment failed:", error);
  process.exit(1);
});