require("dotenv").config();
const fs = require("node:fs");
const path = require("node:path");
const { REST, Routes } = require("discord.js");

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("Completá DISCORD_TOKEN, CLIENT_ID y GUILD_ID en .env");
}

const commands = [];
const dir = path.join(__dirname, "commands");

for (const file of fs.readdirSync(dir).filter(file => file.endsWith(".js"))) {
  const command = require(path.join(dir, file));
  commands.push(command.data.toJSON());
}

const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);

async function deploy() {
  // Elimina comandos globales antiguos de ESTA aplicación.
  await rest.put(Routes.applicationCommands(CLIENT_ID), { body: [] });
  console.log("Comandos globales antiguos eliminados.");

  // Reemplaza todos los comandos del servidor por los actuales.
  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
    body: commands
  });

  console.log(`Registrados ${commands.length} comandos actuales en el servidor: ${commands.map(command => "/" + command.name).join(", ")}`);
}

deploy().catch(error => {
  console.error("No se pudieron desplegar los comandos:", error);
  process.exitCode = 1;
});
