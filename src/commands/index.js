const {
  SlashCommandBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder,
  TextInputStyle, PermissionsBitField, AttachmentBuilder
} = require("discord.js");
const db = require("../db");
const erlc = require("../services/erlc");
const config = require("../config");

const BRAND = 0x5865f2;
const commands = [
  new SlashCommandBuilder().setName("ping").setDescription("Check Nexly's response time"),
  new SlashCommandBuilder().setName("help").setDescription("Show Nexly's command guide"),
  new SlashCommandBuilder().setName("botinfo").setDescription("Show information about Nexly"),
  new SlashCommandBuilder().setName("status").setDescription("Show your ERLC server status"),
  new SlashCommandBuilder().setName("players").setDescription("List players in your ERLC server"),
  new SlashCommandBuilder().setName("queue").setDescription("Show the ERLC server queue"),
  new SlashCommandBuilder().setName("serverinfo").setDescription("Show ERLC server information"),
  new SlashCommandBuilder().setName("erlc-command").setDescription("Run an ERLC server command").addStringOption(o=>o.setName("command").setDescription("Command to send to the ERLC server").setRequired(true)),
  new SlashCommandBuilder().setName("warn").setDescription("Warn a member").addUserOption(o=>o.setName("user").setDescription("Member to warn").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(true)),
  new SlashCommandBuilder().setName("warnings").setDescription("View a member's warnings").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)),
  new SlashCommandBuilder().setName("clearwarnings").setDescription("Clear a member's warnings").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)),
  new SlashCommandBuilder().setName("kick").setDescription("Kick a member").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(false)),
  new SlashCommandBuilder().setName("ban").setDescription("Ban a member").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(false)),
  new SlashCommandBuilder().setName("timeout").setDescription("Timeout a member").addUserOption(o=>o.setName("user").setDescription("Member").setRequired(true)).addIntegerOption(o=>o.setName("minutes").setDescription("Duration in minutes (1-40320)").setMinValue(1).setMaxValue(40320).setRequired(true)).addStringOption(o=>o.setName("reason").setDescription("Reason").setRequired(false)),
  new SlashCommandBuilder().setName("purge").setDescription("Delete recent messages").addIntegerOption(o=>o.setName("amount").setDescription("Number of messages (1-100)").setMinValue(1).setMaxValue(100).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  new SlashCommandBuilder().setName("lock").setDescription("Lock the current channel").setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  new SlashCommandBuilder().setName("unlock").setDescription("Unlock the current channel").setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  new SlashCommandBuilder().setName("slowmode").setDescription("Set channel slowmode").addIntegerOption(o=>o.setName("seconds").setDescription("0-21600 seconds").setMinValue(0).setMaxValue(21600).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  new SlashCommandBuilder().setName("ticket").setDescription("Open a private support ticket"),
  new SlashCommandBuilder().setName("ticket-panel").setDescription("Post the Nexly support ticket panel").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("set-ticket-category").setDescription("Set the category where tickets are created").addChannelOption(o=>o.setName("category").setDescription("Ticket category").addChannelTypes(ChannelType.GuildCategory).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("set-ticket-transcripts").setDescription("Choose where closed ticket transcripts are sent").addChannelOption(o=>o.setName("channel").setDescription("Transcript archive channel").addChannelTypes(ChannelType.GuildText).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("staff-stats").setDescription("View staff activity statistics").addUserOption(o=>o.setName("user").setDescription("Staff member to view").setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("server-stats-panel").setDescription("Post a live ERLC server stats panel").addChannelOption(o=>o.setName("channel").setDescription("Channel for the live stats panel").addChannelTypes(ChannelType.GuildText).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("close").setDescription("Close the current ticket"),
  new SlashCommandBuilder().setName("suggest").setDescription("Submit a server suggestion").addStringOption(o=>o.setName("idea").setDescription("Your suggestion").setRequired(true)),
  new SlashCommandBuilder().setName("suggestion-panel").setDescription("Post a suggestion guide").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("verify").setDescription("Verify a member").addUserOption(o=>o.setName("user").setDescription("Member to verify").setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  new SlashCommandBuilder().setName("verify-panel").setDescription("Post the self-verification panel").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("set-welcome").setDescription("Set the welcome channel").addChannelOption(o=>o.setName("channel").setDescription("Welcome channel").addChannelTypes(ChannelType.GuildText).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("set-autorole").setDescription("Set the role given to new members").addRoleOption(o=>o.setName("role").setDescription("Auto role").setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("set-logs").setDescription("Set the moderation log channel").addChannelOption(o=>o.setName("channel").setDescription("Log channel").addChannelTypes(ChannelType.GuildText).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("set-applications").setDescription("Choose where staff applications are sent").addChannelOption(o=>o.setName("channel").setDescription("Private staff application inbox").addChannelTypes(ChannelType.GuildText).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("memberinfo").setDescription("View information about a server member").addUserOption(o=>o.setName("user").setDescription("Member to inspect").setRequired(true)),
  new SlashCommandBuilder().setName("embed").setDescription("Create a custom embed").addStringOption(o=>o.setName("title").setDescription("Embed title").setRequired(true)).addStringOption(o=>o.setName("description").setDescription("Embed text").setRequired(true)).addStringOption(o=>o.setName("color").setDescription("Hex colour, e.g. #5865F2").setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  new SlashCommandBuilder().setName("apply").setDescription("Open the staff application form"),
  new SlashCommandBuilder().setName("application-panel").setDescription("Post the staff application panel").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("session-panel").setDescription("Post the session hosting panel").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("session-end").setDescription("End a hosted session").addIntegerOption(o=>o.setName("id").setDescription("Session ID").setRequired(true)),
  new SlashCommandBuilder().setName("giveaway").setDescription("Start a giveaway").addStringOption(o=>o.setName("prize").setDescription("What are you giving away?").setRequired(true)).addIntegerOption(o=>o.setName("minutes").setDescription("Duration in minutes (1-10080)").setMinValue(1).setMaxValue(10080).setRequired(true)).addIntegerOption(o=>o.setName("winners").setDescription("Number of winners (1-10)").setMinValue(1).setMaxValue(10).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("giveaway-end").setDescription("End a giveaway early").addIntegerOption(o=>o.setName("id").setDescription("Giveaway ID").setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder().setName("staff-leaderboard").setDescription("Rank staff by recorded activity").addStringOption(o=>o.setName("period").setDescription("Activity period").addChoices({name:"7 days",value:"7"},{name:"30 days",value:"30"},{name:"All time",value:"all"}).setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("staff-profile").setDescription("View a staff member's full activity profile").addUserOption(o=>o.setName("user").setDescription("Staff member").setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("staff-activity").setDescription("View a staff member's recent actions").addUserOption(o=>o.setName("user").setDescription("Staff member").setRequired(true)).addIntegerOption(o=>o.setName("limit").setDescription("Number of actions (1-20)").setMinValue(1).setMaxValue(20).setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("staff-report").setDescription("Generate a staff activity report").addStringOption(o=>o.setName("period").setDescription("Report period").addChoices({name:"7 days",value:"7"},{name:"30 days",value:"30"}).setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("staff-monitor-setup").setDescription("Set the private staff activity log channel").addChannelOption(o=>o.setName("channel").setDescription("Private staff monitoring channel").addChannelTypes(ChannelType.GuildText).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName("application-review").setDescription("Accept or reject an application").addIntegerOption(o=>o.setName("id").setDescription("Application ID").setRequired(true)).addStringOption(o=>o.setName("decision").setDescription("Decision").addChoices({name:"Accept",value:"accepted"},{name:"Reject",value:"rejected"}).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map(c=>c);

const embed = (title, description, color=BRAND) => new EmbedBuilder().setColor(color).setTitle(title).setDescription(description).setTimestamp();
function giveawayPanel(giveaway, host, entries=0, ended=false, resultText=null) {
  return new EmbedBuilder()
    .setColor(ended ? 0x747f8d : 0x8b5cf6)
    .setAuthor({name:"NEXLY • COMMUNITY GIVEAWAY"})
    .setTitle(ended ? "Giveaway completed" : "🎉 "+giveaway.prize)
    .setDescription(ended ? "This giveaway has finished. Thank you to everyone who entered!" : "Enter below for your chance to win. Good luck!")
    .addFields(
      {name:"Hosted by",value:host?String(host):"<@"+giveaway.host_id+">",inline:true},
      {name:"Winner slots",value:String(giveaway.winner_count),inline:true},
      {name:"Entries",value:String(entries),inline:true},
      {name:ended?"Result":"Time remaining",value:ended?(resultText||"No valid entries"):"<t:"+giveaway.ends_at+":R>",inline:false}
    )
    .setFooter({text:"Nexly Giveaways • Giveaway #"+giveaway.id})
    .setTimestamp();
}
async function log(guild, title, description, color=BRAND) {
  const channelId = await db.getSetting(guild.id,"log_channel") || config.logChannelId;
  if (!channelId) return;
  const channel = await guild.channels.fetch(channelId).catch(()=>null);
  if (channel && channel.isTextBased()) await channel.send({embeds:[embed(title,description,color)]}).catch(()=>{});
}
async function recordStaffActivity(interaction, action, target=null, reason=null, category="general") {
  await db.addStaffActivity(interaction.guildId,interaction.user.id,action,target,reason,category);
  const channelId=await db.getSetting(interaction.guildId,"staff_monitor_channel");
  if(channelId) {
    const channel=await interaction.guild.channels.fetch(channelId).catch(()=>null);
    if(channel && channel.isTextBased()) await channel.send({embeds:[embed("Staff activity recorded","**Staff:** "+interaction.user+"\\n**Action:** "+action+"\\n**Target:** "+(target||"Not specified")+"\\n**Details:** "+(reason||"—"),0x8b5cf6)]}).catch(()=>{});
  }
}
function staff(interaction) {
  return interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) ||
    (config.staffRoleId && interaction.member?.roles?.cache?.has(config.staffRoleId));
}
async function createTicket(interaction) {
  const existing = await db.getTicket(interaction.guildId,interaction.user.id);
  if (existing) return interaction.reply({content:"You already have an open ticket: <#"+existing.channel_id+">",ephemeral:true});
  const channel = await interaction.guild.channels.create({
    name:"ticket-"+interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,16),
    type:ChannelType.GuildText,
    parent:await db.getSetting(interaction.guildId,"ticket_category") || config.ticketCategoryId || undefined,
    permissionOverwrites:[
      {id:interaction.guild.roles.everyone.id,deny:[PermissionFlagsBits.ViewChannel]},
      {id:interaction.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.AttachFiles]},
      ...(config.staffRoleId ? [{id:config.staffRoleId,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]}] : [])
    ]
  });
  await db.openTicket(interaction.guildId,interaction.user.id,channel.id);
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("ticket:claim").setLabel("Claim ticket").setEmoji("🙋").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("ticket:close").setLabel("Close ticket").setEmoji("🔒").setStyle(ButtonStyle.Danger)
  );
  const welcome = new EmbedBuilder().setColor(0x8b5cf6).setAuthor({name:"NEXLY • SUPPORT"}).setTitle("Support ticket opened")
    .setDescription("Welcome "+interaction.user+"! Please describe your issue below. A member of our team will be with you shortly.")
    .addFields({name:"Ticket owner",value:interaction.user.toString(),inline:true},{name:"Status",value:"🟢 Open",inline:true})
    .setFooter({text:"Nexly Support • Please be patient"}).setTimestamp();
  await channel.send({content:config.staffRoleId?"<@&"+config.staffRoleId+">":undefined,embeds:[welcome],components:[row],allowedMentions:{roles:config.staffRoleId?[config.staffRoleId]:[]}});
  await interaction.reply({content:"Your ticket has been created: "+channel,ephemeral:true});
}
async function closeTicket(interaction) {
  const ticket=await db.getTicketByChannel(interaction.guildId,interaction.channelId);
  if (!ticket) return interaction.reply({content:"This channel is not an open Nexly ticket.",ephemeral:true});
  if (ticket.user_id!==interaction.user.id && !staff(interaction)) return interaction.reply({content:"Only the ticket opener or staff can close this ticket.",ephemeral:true});
  await interaction.deferReply();
  const transcriptChannelId=await db.getSetting(interaction.guildId,"ticket_transcript_channel")||await db.getSetting(interaction.guildId,"log_channel")||config.logChannelId;
  if(transcriptChannelId) {
    const archive=await interaction.guild.channels.fetch(transcriptChannelId).catch(()=>null);
    if(archive && archive.isTextBased()) {
      const collected=[]; let before;
      for(let page=0;page<10;page++) {
        const batch=await interaction.channel.messages.fetch({limit:100,before}).catch(()=>null);
        if(!batch || !batch.size) break;
        collected.push(...batch.values());
        before=batch.last().id;
        if(batch.size<100) break;
      }
      collected.sort((a,b)=>a.createdTimestamp-b.createdTimestamp);
      const lines=collected.map(m=>{
        const stamp=new Date(m.createdTimestamp).toISOString();
        const body=(m.content||"").replace(/\n/g," ");
        const files=[...m.attachments.values()].map(a=>a.url).join(" ");
        const embeds=m.embeds.map(e=>e.title||e.description||"[embed]").join(" ");
        return "["+stamp+"] "+m.author.tag+": "+body+(files?" [Files: "+files+"]":"")+(embeds?" [Embed: "+embeds+"]":"");
      });
      const transcript="# Nexly Ticket Transcript\nGuild: "+interaction.guild.name+" ("+interaction.guildId+")\nChannel: "+interaction.channel.name+"\nTicket owner: "+ticket.user_id+"\nClosed by: "+interaction.user.tag+"\n\n"+lines.join("\n");
      const file=new AttachmentBuilder(Buffer.from(transcript,"utf8"),{name:"ticket-"+interaction.channelId+"-transcript.txt"});
      await archive.send({embeds:[embed("Ticket transcript","**Channel:** #"+interaction.channel.name+"\n**Opened by:** <@"+ticket.user_id+">\n**Closed by:** "+interaction.user+"\n**Messages:** "+collected.length,0x8b5cf6)],files:[file]}).catch(error=>console.error("Transcript archive failed:",error));
    }
  }
  await db.closeTicket(interaction.channelId,interaction.user.id);\n  await recordStaffActivity(interaction,"Closed support ticket",ticket.user_id,null,"ticket");
  await interaction.editReply("Ticket closed. A transcript has been archived when a transcript channel is configured. This channel will be deleted in 5 seconds.");
  setTimeout(()=>interaction.channel.delete("Ticket closed").catch(()=>{}),5000);
}
async function finishGiveaway(client,giveaway) {
  if (!await db.endGiveaway(giveaway.id)) return false;
  const entrants=await db.getGiveawayEntries(giveaway.id), pool=[...entrants], winners=[];
  while(pool.length && winners.length<giveaway.winner_count) winners.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  const channel=await client.channels.fetch(giveaway.channel_id).catch(()=>null);
  if(channel) {
    const message=await channel.messages.fetch(giveaway.message_id).catch(()=>null);
    if(message) {
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("giveaway:ended:"+giveaway.id).setLabel("Giveaway ended").setStyle(ButtonStyle.Secondary).setDisabled(true));
      const result=winners.length?winners.map(id=>"<@"+id+">").join(", "):"No valid entries";
      await message.edit({embeds:[giveawayPanel(giveaway,null,entrants.length,true,result)],components:[row]}).catch(()=>{});
      if(winners.length) await channel.send("Congratulations "+result+"! You won **"+giveaway.prize+"** (giveaway #"+giveaway.id+").").catch(()=>{});
      else await channel.send("Giveaway #"+giveaway.id+" ended with no entries.").catch(()=>{});
    }
  }
  return true;
}
async function processExpiredGiveaways(client) {
  for(const giveaway of await db.getExpiredGiveaways(Math.floor(Date.now()/1000))) await finishGiveaway(client,giveaway);
}
async function buildServerStatsEmbed() {
  const [server,players,queue]=await Promise.all([erlc.getServerStatus(),erlc.getPlayers(),erlc.getQueue()]);
  const online=Array.isArray(players)?players.length:Number(server?.Players??server?.players??0);
  const max=Number(server?.MaxPlayers??server?.maxPlayers??server?.MaxPlayersCount??0);
  const queued=Array.isArray(queue)?queue.length:Number(queue?.length??queue?.Queue??queue?.queue??0);
  const serverName=server?.Name||server?.name||server?.ServerName||"ERLC Server";
  return new EmbedBuilder().setColor(0x8b5cf6).setAuthor({name:"NEXLY • LIVE SERVER MONITOR"})
    .setTitle("🚓 "+serverName).setDescription("Live statistics from your Emergency Response: Liberty County server.")
    .addFields(
      {name:"🟢 Players online",value:String(online)+(max>0?" / "+max:""),inline:true},
      {name:"⏳ Queue",value:String(queued),inline:true},
      {name:"📡 Status",value:"Online",inline:true}
    ).setFooter({text:"Nexly Live Stats • Auto-refreshes every 60 seconds"}).setTimestamp();
}
async function updateServerStatsPanels(client) {
  for(const guild of client.guilds.cache.values()) {
    const channelId=await db.getSetting(guild.id,"server_stats_channel");
    const messageId=await db.getSetting(guild.id,"server_stats_message");
    if(!channelId||!messageId) continue;
    try {
      const channel=await guild.channels.fetch(channelId);
      const message=await channel.messages.fetch(messageId);
      await message.edit({embeds:[await buildServerStatsEmbed()]});
    } catch(error) { console.warn("Live server stats refresh failed for guild "+guild.id+":",error.message||error); }
  }
}
async function execute(interaction) {
  try {
    if (interaction.isButton()) {
      if (interaction.customId==="ticket:open") return createTicket(interaction);
      if (interaction.customId==="session:host") {
        const modal=new ModalBuilder().setCustomId("session:create").setTitle("Host an ERLC session");
        modal.addComponents(
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("title").setLabel("Session name").setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(80)),
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("time").setLabel("Start time (include timezone)").setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(80)),
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("details").setLabel("Session details / requirements").setStyle(TextInputStyle.Paragraph).setRequired(false).setMaxLength(1000))
        );
        return interaction.showModal(modal);
      }
      if (interaction.customId.startsWith("session:join:")) {
        const id=Number(interaction.customId.split(":")[2]), session=await db.getSession(id);
        if(!session || session.status!=="open") return interaction.reply({content:"This session is no longer open.",ephemeral:true});
        if(!await db.joinSession(id,interaction.user.id)) return interaction.reply({content:"You have already joined this session.",ephemeral:true});
        return interaction.reply({content:"You're on the attendee list for **"+session.title+"**.",ephemeral:true});
      }
      if (interaction.customId.startsWith("giveaway:enter:")) {
        const id=Number(interaction.customId.split(":")[2]), giveaway=await db.getGiveaway(id);
        if(!giveaway || giveaway.status!=="open" || giveaway.ends_at<=Math.floor(Date.now()/1000)) return interaction.reply({content:"This giveaway has ended.",ephemeral:true});
        if(!await db.joinGiveaway(id,interaction.user.id)) return interaction.reply({content:"You have already entered this giveaway.",ephemeral:true});
        return interaction.reply({content:"You're entered in giveaway #"+id+"! Good luck.",ephemeral:true});
      }
      if (interaction.customId==="ticket:close") return closeTicket(interaction);
      if (interaction.customId==="ticket:claim") {
        if(!staff(interaction)) return interaction.reply({content:"Only authorised staff can claim tickets.",ephemeral:true});
        const ticket=await db.getTicketByChannel(interaction.guildId,interaction.channelId);
        if(!ticket) return interaction.reply({content:"This ticket is no longer open.",ephemeral:true});
        const claimed=EmbedBuilder.from(interaction.message.embeds[0]||embed("Support ticket",""))
          .addFields({name:"Claimed by",value:interaction.user.toString(),inline:true});
        await interaction.message.edit({embeds:[claimed]});
        await recordStaffActivity(interaction,"Claimed support ticket",ticket.user_id,null,"ticket");
        return interaction.reply({content:"You have claimed this ticket.",ephemeral:true});
      }
      if (interaction.customId==="verify:self") {
        if (!config.verifiedRoleId) return interaction.reply({content:"Verification role is not configured. Please contact staff.",ephemeral:true});
        const role=await interaction.guild.roles.fetch(config.verifiedRoleId).catch(()=>null);
        if (!role) return interaction.reply({content:"The configured verification role could not be found.",ephemeral:true});
        await interaction.member.roles.add(role,"Self verification");
        return interaction.reply({content:"You are now verified. Welcome!",ephemeral:true});
      }
      if (interaction.customId.startsWith("suggest:")) {
        const parts=interaction.customId.split(":"); const id=Number(parts[1]); const vote=parts[2];
        if (!await db.voteSuggestion(id,interaction.user.id,vote)) return interaction.reply({content:"You have already voted on this suggestion.",ephemeral:true});
        return interaction.reply({content:"Your vote has been counted.",ephemeral:true});
      }
      if (interaction.customId.startsWith("application:review:")) {
        if (!staff(interaction)) return interaction.reply({content:"Only authorised staff can review applications.",ephemeral:true});
        const [, , decision, rawId] = interaction.customId.split(":");
        const id=Number(rawId);
        if (!Number.isSafeInteger(id) || !["accepted","rejected"].includes(decision)) return interaction.reply({content:"This review button is invalid.",ephemeral:true});
        const app=await db.reviewApplication(id,interaction.guildId,decision,interaction.user.id);\n        await recordStaffActivity(interaction,"Reviewed staff application", "Application #"+id,decision,"application");
        if (!app) return interaction.reply({content:"This application has already been reviewed or could not be found.",ephemeral:true});
        const label=decision==="accepted"?"ACCEPTED":"DENIED";
        const reviewed=EmbedBuilder.from(interaction.message.embeds[0]).setColor(decision==="accepted"?0x2ecc71:0xe74c3c)
          .addFields({name:"Decision",value:label+" by "+interaction.user.tag})
          .setFooter({text:"Application #"+id+" • Reviewed"});
        await interaction.message.edit({embeds:[reviewed],components:[new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId("application:reviewed:"+id).setLabel(label).setStyle(decision==="accepted"?ButtonStyle.Success:ButtonStyle.Danger).setDisabled(true)
        )]});
        const applicant=await interaction.client.users.fetch(app.user_id).catch(()=>null);
        if(applicant) await applicant.send("Your staff application in **"+interaction.guild.name+"** has been **"+label.toLowerCase()+"**.").catch(()=>{});
        return interaction.reply({content:"Application #"+id+" "+label.toLowerCase()+".",ephemeral:true});
      }
      if (interaction.customId==="application:start") {
        const modal=new ModalBuilder().setCustomId("application:submit").setTitle("Nexly Staff Application");
        modal.addComponents(
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("age").setLabel("Your age").setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(3)),
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("experience").setLabel("Previous staff experience").setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(1000)),
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("why").setLabel("Why do you want to join our team?").setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(1000))
        );
        return interaction.showModal(modal);
      }
    }
    if (interaction.isModalSubmit() && interaction.customId==="session:create") {
      const title=interaction.fields.getTextInputValue("title"), time=interaction.fields.getTextInputValue("time"), details=interaction.fields.getTextInputValue("details")||"No extra details provided.";
      const id=await db.addSession(interaction.guildId,interaction.channelId,interaction.user.id,title,time,details);
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("session:join:"+id).setLabel("Join session").setStyle(ButtonStyle.Success));
      const message=await interaction.channel.send({embeds:[embed("📅 "+title,"**Session ID:** #"+id+"\\n**Host:** "+interaction.user+"\\n**Starts:** "+time+"\\n\\n"+details)],components:[row]});
      await db.setSessionMessage(id,message.id);
      return interaction.reply({content:"Your session has been posted. Session ID: #"+id,ephemeral:true});
    }
    if (interaction.isModalSubmit() && interaction.customId==="application:submit") {
      const age=interaction.fields.getTextInputValue("age");
      const experience=interaction.fields.getTextInputValue("experience");
      const why=interaction.fields.getTextInputValue("why");
      const id=await db.addApplication(interaction.guildId,interaction.user.id,age,experience,why);
      const channelId=await db.getSetting(interaction.guildId,"application_channel")||config.applicationChannelId;
      const channel=channelId?await interaction.guild.channels.fetch(channelId).catch(()=>null):null;
      if(!channel || !channel.isTextBased()) return interaction.reply({content:"Your application was saved, but the staff inbox is not configured. Ask an administrator to run /set-applications.",ephemeral:true});
      const card=new EmbedBuilder().setColor(0xf0b44d).setAuthor({name:"NEXLY • STAFF RECRUITMENT"})
        .setTitle("New staff application • #"+id)
        .setDescription("A new application has been submitted and is awaiting review.")
        .addFields(
          {name:"Applicant",value:interaction.user.tag+" ("+interaction.user+")"},
          {name:"Age",value:age,inline:true},
          {name:"Previous experience",value:experience.slice(0,1024)},
          {name:"Why Nexly?",value:why.slice(0,1024)},
          {name:"Status",value:"PENDING REVIEW",inline:true}
        ).setThumbnail(interaction.user.displayAvatarURL({size:256}))
        .setFooter({text:"Application #"+id+" • Nexly Recruitment"}).setTimestamp();
      const row=new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("application:review:accepted:"+id).setLabel("Accept").setEmoji("✅").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("application:review:rejected:"+id).setLabel("Deny").setEmoji("✖️").setStyle(ButtonStyle.Danger)
      );
      await channel.send({embeds:[card],components:[row]});
      return interaction.reply({content:"Your application has been submitted successfully. Reference: #"+id,ephemeral:true});
    }
    if (!interaction.isChatInputCommand()) return;
    const name=interaction.commandName;
    if (name==="session-panel") {
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("session:host").setLabel("Host a session").setStyle(ButtonStyle.Primary));
      return interaction.reply({embeds:[embed("ERLC Session Hosting","Organising a patrol, public session or event? Click below to publish a session with its start time and details.")],components:[row]});
    }
    if (name==="session-end") {
      const id=interaction.options.getInteger("id"), session=await db.getSession(id);
      if(!session || session.guild_id!==interaction.guildId || session.status!=="open") return interaction.reply({content:"Open session not found.",ephemeral:true});
      if(session.host_id!==interaction.user.id && !staff(interaction)) return interaction.reply({content:"Only the host or staff can end this session.",ephemeral:true});
      await db.endSession(id,interaction.user.id);\n      await recordStaffActivity(interaction,"Ended hosted session",session.title,null,"session");
      const channel=await interaction.guild.channels.fetch(session.channel_id).catch(()=>null);
      if(channel) { const msg=await channel.messages.fetch(session.message_id).catch(()=>null); if(msg) await msg.edit({embeds:[embed("Session ended: "+session.title,"Hosted by <@"+session.host_id+">\\nThis session has now ended.")],components:[]}).catch(()=>{}); }
      return interaction.reply({content:"Session #"+id+" has been ended.",ephemeral:true});
    }
    if (name==="giveaway") {
      const prize=interaction.options.getString("prize"), minutes=interaction.options.getInteger("minutes"), winners=interaction.options.getInteger("winners");
      const ends=Math.floor(Date.now()/1000)+minutes*60, id=await db.addGiveaway(interaction.guildId,interaction.channelId,interaction.user.id,prize,ends,winners);
      const giveaway={id,prize,host_id:interaction.user.id,winner_count:winners,ends_at:ends};
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("giveaway:enter:"+id).setLabel("Enter giveaway").setEmoji("🎉").setStyle(ButtonStyle.Success));
      await interaction.reply({embeds:[giveawayPanel(giveaway,interaction.user,0,false)],components:[row]});
      const message=await interaction.fetchReply(); await db.setGiveawayMessage(id,message.id);
      return;
    }
    if (name==="giveaway-end") {
      const id=interaction.options.getInteger("id"), giveaway=await db.getGiveaway(id);
      if(!giveaway || giveaway.guild_id!==interaction.guildId || giveaway.status!=="open") return interaction.reply({content:"Open giveaway not found.",ephemeral:true});
      await interaction.deferReply({ephemeral:true});
      await finishGiveaway(interaction.client,giveaway);
      return interaction.editReply("Giveaway #"+id+" has been ended.");
    }
    if (name==="ping") return interaction.reply({content:"Pong! "+interaction.client.ws.ping+"ms",ephemeral:true});
    if (name==="help") return interaction.reply({embeds:[embed("Nexly commands","**ERLC**\n/status · /players · /queue · /serverinfo · /erlc-command\n\n**Moderation**\n/warn · /warnings · /clearwarnings · /kick · /ban · /timeout · /purge · /lock · /unlock · /slowmode · /memberinfo\n\n**Community & tickets**\n/ticket · /ticket-panel · /close · /set-ticket-category · /set-ticket-transcripts · /suggest · /suggestion-panel · /verify · /verify-panel · /apply · /application-panel · /application-review\n/staff-stats · /server-stats-panel\n\n**Sessions & giveaways**\n/session-panel · /session-end · /giveaway · /giveaway-end\n\n**Server setup**\n/set-welcome · /set-autorole · /set-logs · /set-applications · /embed\n\nUse /help any time to see this list.")],ephemeral:true});
    if (name==="botinfo") return interaction.reply({embeds:[embed("Nexly","An ERLC community management bot.\nBuilt with Discord.js and MongoDB.\nVersion 1.1.0")] ,ephemeral:true});
    if (["status","players","queue","serverinfo","erlc-command"].includes(name)) {
      await interaction.deferReply({ephemeral:name==="erlc-command"});
      let data;
      if (name==="status") data=await erlc.getServerStatus();
      if (name==="players") data=await erlc.getPlayers();
      if (name==="queue") data=await erlc.getQueue();
      if (name==="serverinfo") data=await erlc.getServerInfo();
      if (name==="erlc-command") {
        if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild)) return interaction.editReply("You need Manage Server to run ERLC commands.");
        await erlc.runCommand(interaction.options.getString("command"));
        return interaction.editReply("Command sent to the ERLC server.");
      }
      const text=JSON.stringify(data,null,2);
      return interaction.editReply({embeds:[embed("ERLC "+name,text.length>3800?text.slice(0,3800):text)]});
    }
    if (name==="warn") {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ModerateMembers)) return interaction.reply({content:"You need Moderate Members permission.",ephemeral:true});
      const user=interaction.options.getUser("user"); const reason=interaction.options.getString("reason");
      const id=await db.addWarning(interaction.guildId,user.id,interaction.user.id,reason);\n      await recordStaffActivity(interaction,"Issued warning",user.tag,reason,"moderation");
      await interaction.reply({content:"Warned "+user.tag+". Warning ID: #"+id});
      await log(interaction.guild,"Member warned",user.tag+" was warned by "+interaction.user.tag+". Reason: "+reason,0xf1c40f);
      return;
    }
    if (name==="warnings") {
      const user=interaction.options.getUser("user"); const rows=await db.getWarnings(interaction.guildId,user.id);
      return interaction.reply({embeds:[embed("Warnings for "+user.tag,rows.length?rows.map(w=>"#"+w.id+" — "+w.reason+" (by <@"+w.moderator_id+">)").join("\n"):"No warnings found.")],ephemeral:true});
    }
    if (name==="clearwarnings") {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ModerateMembers)) return interaction.reply({content:"You need Moderate Members permission.",ephemeral:true});
      const user=interaction.options.getUser("user"); const count=await db.clearWarnings(interaction.guildId,user.id);
      await interaction.reply("Cleared "+count+" warning(s) for "+user.tag+".");
      return log(interaction.guild,"Warnings cleared",interaction.user.tag+" cleared "+count+" warning(s) for "+user.tag);
    }
    if (["kick","ban","timeout"].includes(name)) {
      const required=name==="ban"?PermissionFlagsBits.BanMembers:name==="kick"?PermissionFlagsBits.KickMembers:PermissionFlagsBits.ModerateMembers;
      if (!interaction.memberPermissions.has(required)) return interaction.reply({content:"You do not have permission to do that.",ephemeral:true});
      const user=interaction.options.getUser("user"); const reason=interaction.options.getString("reason")||"No reason provided";
      const member=await interaction.guild.members.fetch(user.id).catch(()=>null);
      if (!member) return interaction.reply({content:"That member is not in this server.",ephemeral:true});
      if (!member.manageable) return interaction.reply({content:"I cannot moderate that member. Check my role position and permissions.",ephemeral:true});
      if (name==="kick") await member.kick(reason);
      if (name==="ban") await interaction.guild.members.ban(user,{reason});
      if (name==="timeout") await member.timeout(interaction.options.getInteger("minutes")*60000,reason);
      await recordStaffActivity(interaction,name+" member",user.tag,reason,"moderation");
      await interaction.reply(user.tag+" has been "+(name==="timeout"?"timed out":name+"ed")+". Reason: "+reason);
      return log(interaction.guild,"Member "+name, user.tag+" was "+name+"ed by "+interaction.user.tag+". Reason: "+reason,0xe74c3c);
    }
    if (name==="purge") {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({content:"You need Manage Messages permission.",ephemeral:true});
      const amount=interaction.options.getInteger("amount"); const deleted=await interaction.channel.bulkDelete(amount,true);
      return interaction.reply({content:"Deleted "+deleted.size+" message(s).",ephemeral:true});
    }
    if (name==="lock"||name==="unlock") {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageChannels)) return interaction.reply({content:"You need Manage Channels permission.",ephemeral:true});
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone,{SendMessages:name==="unlock"?null:false});
      return interaction.reply("Channel "+(name==="lock"?"locked":"unlocked")+".");
    }
    if (name==="slowmode") {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageChannels)) return interaction.reply({content:"You need Manage Channels permission.",ephemeral:true});
      await interaction.channel.setRateLimitPerUser(interaction.options.getInteger("seconds"));
      return interaction.reply("Slowmode updated.");
    }
    if (name==="ticket") return createTicket(interaction);
    if (name==="ticket-panel") {
      const panel=new EmbedBuilder().setColor(0x8b5cf6).setAuthor({name:"NEXLY • CUSTOMER SUPPORT"})
        .setTitle("How can we help you?")
        .setDescription("Need assistance? Open a private ticket and our team will help you as soon as possible.\n\n**Before opening a ticket**\n• Please explain your issue clearly\n• Include relevant screenshots or evidence\n• Please do not open multiple tickets for the same issue")
        .addFields({name:"🛠️ Support",value:"Private help from the Nexly team",inline:true},{name:"🔒 Private",value:"Only you and staff can see your ticket",inline:true})
        .setFooter({text:"Nexly Support • We appreciate your patience"});
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("ticket:open").setLabel("Create support ticket").setEmoji("🎫").setStyle(ButtonStyle.Primary));
      return interaction.reply({embeds:[panel],components:[row]});
    }
    if (name==="close") return closeTicket(interaction);
    if(name==="set-ticket-category") { const category=interaction.options.getChannel("category"); await db.setSetting(interaction.guildId,"ticket_category",category.id); return interaction.reply({content:"New tickets will be created in "+category+".",ephemeral:true}); }
    if(name==="set-ticket-transcripts") { const channel=interaction.options.getChannel("channel"); await db.setSetting(interaction.guildId,"ticket_transcript_channel",channel.id); return interaction.reply({content:"Closed ticket transcripts will be archived in "+channel+".",ephemeral:true}); }
    if(name==="staff-stats") {
      const user=interaction.options.getUser("user"), stats=await db.getStaffProfile(interaction.guildId,user.id);
      const card=new EmbedBuilder().setColor(0x8b5cf6).setAuthor({name:"NEXLY • STAFF INSIGHTS",iconURL:user.displayAvatarURL()}).setTitle("Staff activity")
        .setThumbnail(user.displayAvatarURL({size:256})).addFields(
          {name:"Staff member",value:user.tag,inline:false},
          {name:"Total actions",value:String(stats.total),inline:true},
          {name:"Tickets closed",value:String(stats.tickets),inline:true},
          {name:"Moderation",value:String(stats.moderation),inline:true},
          {name:"Applications",value:String(stats.applications),inline:true},
          {name:"Sessions",value:String(stats.sessions),inline:true}
        ).setFooter({text:"Nexly Staff Monitoring"}).setTimestamp();
      return interaction.reply({embeds:[card],ephemeral:true});
    }

    if(name==="staff-leaderboard") {
      const period=interaction.options.getString("period")||"7";
      const rows=await db.getStaffLeaderboard(interaction.guildId,period==="all"?null:Number(period));
      const body=rows.length?rows.slice(0,10).map((r,i)=>"**"+(i+1)+".** <@"+r.staff_id+"> — **"+r.total+"** actions ("+r.tickets+" tickets, "+r.moderation+" moderation, "+r.applications+" applications, "+r.sessions+" sessions)").join("\\n"):"No staff activity has been recorded for this period yet.";
      return interaction.reply({embeds:[embed("Staff leaderboard • "+(period==="all"?"All time":period+" days"),body,0x8b5cf6)],ephemeral:true});
    }
    if(name==="staff-profile") {
      const user=interaction.options.getUser("user"), stats=await db.getStaffProfile(interaction.guildId,user.id);
      const card=embed("Staff profile • "+user.tag,"**Total actions:** "+stats.total+"\\n**Tickets closed:** "+stats.tickets+"\\n**Moderation actions:** "+stats.moderation+"\\n**Applications reviewed:** "+stats.applications+"\\n**Sessions hosted/ended:** "+stats.sessions+"\\n**Last recorded activity:** "+(stats.last_activity?"<t:"+Math.floor(new Date(stats.last_activity).getTime()/1000)+":R>":"No activity recorded"),0x8b5cf6).setThumbnail(user.displayAvatarURL({size:256}));
      return interaction.reply({embeds:[card],ephemeral:true});
    }
    if(name==="staff-activity") {
      const user=interaction.options.getUser("user"), limit=interaction.options.getInteger("limit")||10;
      const rows=await db.getStaffActivity(interaction.guildId,user.id,limit);
      const body=rows.length?rows.map(r=>"<t:"+Math.floor(new Date(r.created_at).getTime()/1000)+":R> — **"+r.action+"**"+(r.target?" • "+r.target:"")+(r.reason?"\\n└ "+r.reason.slice(0,180):"")).join("\\n"):"No recorded activity found.";
      return interaction.reply({embeds:[embed("Recent staff activity • "+user.tag,body,0x8b5cf6)],ephemeral:true});
    }
    if(name==="staff-report") {
      const days=Number(interaction.options.getString("period")||"7"), rows=await db.getStaffLeaderboard(interaction.guildId,days);
      const total=rows.reduce((sum,r)=>sum+r.total,0);
      const body="**Period:** Last "+days+" days\\n**Total recorded actions:** "+total+"\\n**Active staff:** "+rows.length+"\\n\\n"+(rows.length?rows.slice(0,10).map((r,i)=>"**"+(i+1)+".** <@"+r.staff_id+"> — "+r.total+" actions").join("\\n"):"No activity recorded in this period.");
      return interaction.reply({embeds:[embed("Staff activity report",body,0x8b5cf6)],ephemeral:true});
    }
    if(name==="staff-monitor-setup") {
      const channel=interaction.options.getChannel("channel");
      await db.setSetting(interaction.guildId,"staff_monitor_channel",channel.id);
      return interaction.reply({content:"Staff activity notifications will be sent to "+channel+". Keep this channel private to management.",ephemeral:true});
    }
    if(name==="server-stats-panel") {
      const channel=interaction.options.getChannel("channel");
      await interaction.deferReply({ephemeral:true});
      const stats=await buildServerStatsEmbed();
      const message=await channel.send({embeds:[stats]});
      await db.setSetting(interaction.guildId,"server_stats_channel",channel.id);
      await db.setSetting(interaction.guildId,"server_stats_message",message.id);
      return interaction.editReply("Live ERLC server statistics panel posted in "+channel+". It refreshes automatically.");
    }
    if (name==="suggestion-panel") return interaction.reply({embeds:[embed("Suggestions","Use /suggest to share an idea with the community. You can vote on suggestions using the buttons below each post.")]});
    if (name==="suggest") {
      const idea=interaction.options.getString("idea"); const id=await db.addSuggestion(interaction.guildId,interaction.user.id,idea);
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("suggest:"+id+":up").setLabel("👍 0").setStyle(ButtonStyle.Success),new ButtonBuilder().setCustomId("suggest:"+id+":down").setLabel("👎 0").setStyle(ButtonStyle.Danger));
      await interaction.reply({embeds:[embed("Suggestion #"+id,idea).setFooter({text:"Submitted by "+interaction.user.tag})],components:[row]});
      const msg=await interaction.fetchReply(); await db.setSuggestionMessage(id,msg.id);
      return log(interaction.guild,"New suggestion","#"+id+" from "+interaction.user.tag+": "+idea);
    }
    if (name==="verify") {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageRoles)) return interaction.reply({content:"You need Manage Roles permission.",ephemeral:true});
      if (!config.verifiedRoleId) return interaction.reply({content:"Set VERIFIED_ROLE_ID in your environment first.",ephemeral:true});
      const member=await interaction.guild.members.fetch(interaction.options.getUser("user").id);
      await member.roles.add(config.verifiedRoleId);
      return interaction.reply(member.user.tag+" has been verified.");
    }
    if (name==="verify-panel") {
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("verify:self").setLabel("Verify").setStyle(ButtonStyle.Success));
      return interaction.reply({embeds:[embed("Server verification","Click below to receive the verified role and access the server.")],components:[row]});
    }
    if (name==="memberinfo") {
      const user=interaction.options.getUser("user");
      const member=await interaction.guild.members.fetch(user.id).catch(()=>null);
      if(!member) return interaction.reply({content:"That member is not in this server.",ephemeral:true});
      const roles=member.roles.cache.filter(role=>role.id!==interaction.guild.id).map(role=>role.toString()).slice(0,15);
      const card=new EmbedBuilder().setColor(BRAND).setAuthor({name:user.tag,iconURL:user.displayAvatarURL()})
        .setTitle("Member information").setThumbnail(user.displayAvatarURL({size:512}))
        .addFields(
          {name:"Account created",value:"<t:"+Math.floor(user.createdTimestamp/1000)+":R>",inline:true},
          {name:"Joined server",value:member.joinedTimestamp?"<t:"+Math.floor(member.joinedTimestamp/1000)+":R>":"Unknown",inline:true},
          {name:"Highest role",value:member.roles.highest.toString(),inline:true},
          {name:"Roles",value:roles.length?roles.join(", "):"No additional roles"}
        ).setFooter({text:"User ID: "+user.id}).setTimestamp();
      return interaction.reply({embeds:[card],ephemeral:true});
    }
    if (name==="set-applications") {
      const channel=interaction.options.getChannel("channel");
      await db.setSetting(interaction.guildId,"application_channel",channel.id);
      return interaction.reply({content:"Staff applications will now be sent to "+channel+".",ephemeral:true});
    }
    if (name==="set-welcome"||name==="set-autorole"||name==="set-logs") {
      const key=name==="set-welcome"?"welcome_channel":name==="set-autorole"?"auto_role":"log_channel";
      const value=name==="set-autorole"?interaction.options.getRole("role").id:interaction.options.getChannel("channel").id;
      await db.setSetting(interaction.guildId,key,value);
      return interaction.reply({content:"Saved "+key.replace("_"," ")+".",ephemeral:true});
    }
    if (name==="embed") {
      const title=interaction.options.getString("title"), description=interaction.options.getString("description");
      const raw=interaction.options.getString("color")||"#5865F2";
      const color=/^#?[0-9a-fA-F]{6}$/.test(raw)?parseInt(raw.replace("#",""),16):BRAND;
      return interaction.reply({embeds:[embed(title,description,color)]});
    }
    if (name==="apply") {
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("application:start").setLabel("Start application").setStyle(ButtonStyle.Primary));
      return interaction.reply({content:"Open the staff application form below.",components:[row],ephemeral:true});
    }
    if (name==="application-panel") {
      const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("application:start").setLabel("Apply for staff").setStyle(ButtonStyle.Primary));
      return interaction.reply({embeds:[embed("Staff applications","Interested in joining the team? Submit an application using the button below.")],components:[row]});
    }
    if (name==="application-review") {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({content:"You need Manage Server permission.",ephemeral:true});
      const id=interaction.options.getInteger("id"), decision=interaction.options.getString("decision");
      const app=await db.reviewApplication(id,interaction.guildId,decision,interaction.user.id);\n      await recordStaffActivity(interaction,"Reviewed staff application","Application #"+id,decision,"application");
      if (!app) return interaction.reply({content:"Application not found or already reviewed.",ephemeral:true});
      const applicant=await interaction.client.users.fetch(app.user_id).catch(()=>null);
      if (applicant) await applicant.send("Your staff application in "+interaction.guild.name+" has been "+decision+".").catch(()=>{});
      return interaction.reply("Application #"+id+" marked "+decision+".");
    }
  } catch (error) {
    console.error("Nexly command error:",error);
    const message="Something went wrong: "+(error.message||"Unknown error");
    if (interaction.deferred||interaction.replied) await interaction.followUp({content:message,ephemeral:true}).catch(()=>{});
    else await interaction.reply({content:message,ephemeral:true}).catch(()=>{});
  }
}
module.exports={commands,execute,log,processExpiredGiveaways,updateServerStatsPanels};
