const { Events } = require("discord.js");
const db=require("./db");
const config=require("./config");
const {log}=require("./commands");
function attachEvents(client) {
  client.on(Events.GuildMemberAdd,async member=>{
    const roleId=await db.getSetting(member.guild.id,"auto_role");
    if(roleId) await member.roles.add(roleId,"Nexly auto role").catch(()=>{});
    const channelId=await db.getSetting(member.guild.id,"welcome_channel")||config.welcomeChannelId;
    if(channelId) {
      const channel=await member.guild.channels.fetch(channelId).catch(()=>null);
      if(channel) await channel.send({embeds:[{color:0x5865f2,title:"Welcome to "+member.guild.name,description:"Welcome "+member+"! You are member #"+member.guild.memberCount+".",timestamp:new Date().toISOString()}]}).catch(()=>{});
    }
    await log(member.guild,"Member joined",member.user.tag+" joined the server.");
  });
  client.on(Events.GuildMemberRemove,async member=>log(member.guild,"Member left",member.user.tag+" left the server."));
  client.on(Events.MessageDelete,message=>{
    if(message.guild && !message.author?.bot) log(message.guild,"Message deleted","A message was deleted in <#"+message.channelId+"> by "+(message.author?.tag||"unknown")+".");
  });
}
module.exports={attachEvents};
