require("dotenv").config();
const fs = require("node:fs");
const path = require("node:path");
const { Client, Collection, GatewayIntentBits, Events } = require("discord.js");
const { recordActivity } = require("./services/reputation");
if (!process.env.DISCORD_TOKEN) throw new Error("Falta DISCORD_TOKEN en .env");
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });
client.commands = new Collection();
const dir = path.join(__dirname, "commands");
for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) {
  const command = require(path.join(dir, file)); client.commands.set(command.data.name, command);
}
client.once(Events.ClientReady, c => console.log(`Astra V1 conectado como ${c.user.tag}`));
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
  try { recordActivity(message.author.id, message); }
  catch (error) { console.error("Error registrando actividad:", error); }
});
client.login(process.env.DISCORD_TOKEN);