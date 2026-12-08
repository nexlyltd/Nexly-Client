const {Client,GatewayIntentBits,Events,ActivityType}=require("discord.js");
const config=require("./config"),db=require("./db"),{execute,processExpiredGiveaways}=require("./commands"),{attachEvents}=require("./events");
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages]});
attachEvents(client);
client.once(Events.ClientReady,ready=>{console.log("Nexly is online as "+ready.user.tag);ready.user.setActivity("ERLC communities",{type:ActivityType.Watching});processExpiredGiveaways(client).catch(console.error);setInterval(()=>processExpiredGiveaways(client).catch(console.error),30000);});
client.on(Events.InteractionCreate,async interaction=>{await execute(interaction);});
client.on(Events.Error,error=>console.error("Discord client error:",error));
process.on("unhandledRejection",error=>console.error("Unhandled rejection:",error));
db.connect().then(()=>{console.log("Connected to MongoDB.");return client.login(config.token);}).catch(error=>{console.error("Startup failed:",error);process.exit(1);});