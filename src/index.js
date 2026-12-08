const {Client,GatewayIntentBits,Events,ActivityType}=require("discord.js");
const config=require("./config"),db=require("./db"),{execute,processExpiredGiveaways}=require("./commands"),{attachEvents}=require("./events");
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages]});

attachEvents(client);

client.once(Events.ClientReady,ready=>{
  console.log("Nexly is online as "+ready.user.tag);
  ready.user.setActivity("ERLC communities",{type:ActivityType.Watching});
  processExpiredGiveaways(client).catch(error=>console.error("Giveaway startup check failed:",error));
  setInterval(()=>processExpiredGiveaways(client).catch(error=>console.error("Giveaway check failed:",error)),30000);
});

client.on(Events.InteractionCreate,async interaction=>{
  console.log("Interaction received:",interaction.type,interaction.isChatInputCommand()?"/"+interaction.commandName:interaction.customId||"other");
  try {
    // Keep this health-check independent of MongoDB and the other command handlers.
    if(interaction.isChatInputCommand() && interaction.commandName==="ping") {
      return await interaction.reply({content:"Pong! "+client.ws.ping+"ms",ephemeral:true});
    }
    await execute(interaction);
  } catch(error) {
    console.error("Interaction handler failed:",error);
    if(!interaction.isRepliable()) return;
    const response={content:"Nexly hit an error while handling that interaction. Please contact an administrator.",ephemeral:true};
    if(interaction.deferred||interaction.replied) await interaction.followUp(response).catch(console.error);
    else await interaction.reply(response).catch(console.error);
  }
});

client.on(Events.Error,error=>console.error("Discord client error:",error));
process.on("unhandledRejection",error=>console.error("Unhandled rejection:",error));
process.on("uncaughtException",error=>console.error("Uncaught exception:",error));

db.connect()
  .then(()=>{console.log("Connected to MongoDB database:",config.mongoDbName);return client.login(config.token);})
  .catch(error=>{console.error("Startup failed:",error);process.exit(1);});
