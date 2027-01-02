require("dotenv").config();
const fs = require("node:fs");
const path = require("node:path");
const { Client, Collection, GatewayIntentBits, Events, EmbedBuilder } = require("discord.js");
const { recordActivity } = require("./services/reputation");
const { checkTitleUnlocks } = require("./services/titleProgress");
const { setJoinedAt, resetVoiceSessions, startVoiceSession, finishVoiceSession } = require("./db/database");
const TITLES = require("./utils/titles");
if (!process.env.DISCORD_TOKEN) throw new Error("Falta DISCORD_TOKEN en .env");
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildVoiceStates] });
client.commands = new Collection();
const dir = path.join(__dirname, "commands");
for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) {
  const command = require(path.join(dir, file)); client.commands.set(command.data.name, command);
}
async function announceTitles(channel, userId, titleIds) {
  if (!channel?.send) return;
  for (const titleId of titleIds) {
    const title = TITLES[titleId];
    if (!title) continue;
    await channel.send({ embeds: [new EmbedBuilder().setColor(parseInt(title.color.slice(1), 16)).setDescription(`🏅 <@${userId}> desbloqueó el título **${title.name}**.`)] }).catch(console.error);
  }
}
client.once(Events.ClientReady, async c => {
  console.log(`Astra V1 conectado como ${c.user.tag}`);
  // Clear stale sessions so bot downtime is never counted as voice activity.
  resetVoiceSessions();
  // Sync actual server join dates and start tracking members already in voice.
  for (const guild of c.guilds.cache.values()) {
    try {
      const members = await guild.members.fetch();
      for (const member of members.values()) {
        if (!member.user.bot) setJoinedAt(member.id, member.joinedTimestamp || Date.now());
        if (!member.user.bot && member.voice.channelId) startVoiceSession(member.id, Date.now());
      }
    } catch (error) { console.error("No se pudo sincronizar miembros:", error); }
  }
});
client.on(Events.GuildMemberAdd, member => {
  if (!member.user.bot) setJoinedAt(member.id, member.joinedTimestamp || Date.now());
});
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (process.env.GUILD_ID && interaction.guildId !== process.env.GUILD_ID) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try { await command.execute(interaction); }
  catch (error) {
    console.error(error);
    const payload = { content: "Hubo un error al ejecutar el comando.", ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(payload);
    else await interaction.reply(payload);
  }
});
client.on(Events.MessageCreate, message => {
  if (!message.guild || message.author.bot) return;
  if (process.env.GUILD_ID && message.guild.id !== process.env.GUILD_ID) return;
  try {
    if (recordActivity(message.author.id, message)) {
      const unlocked = checkTitleUnlocks(message.author.id);
      if (unlocked.length) announceTitles(message.channel, message.author.id, unlocked);
    }
  } catch (error) { console.error("Error registrando actividad:", error); }
});
client.on(Events.VoiceStateUpdate, (oldState, newState) => {
  if (newState.member?.user.bot) return;
  if (process.env.GUILD_ID && newState.guild.id !== process.env.GUILD_ID) return;
  try {
    if (!oldState.channelId && newState.channelId) {
      startVoiceSession(newState.id, Date.now());
    } else if (oldState.channelId && !newState.channelId) {
      finishVoiceSession(oldState.id, Date.now());
      const unlocked = checkTitleUnlocks(oldState.id);
      if (unlocked.length && newState.guild.systemChannel) announceTitles(newState.guild.systemChannel, oldState.id, unlocked);
    }
  } catch (error) { console.error("Error registrando tiempo de voz:", error); }
});
client.login(process.env.DISCORD_TOKEN);
