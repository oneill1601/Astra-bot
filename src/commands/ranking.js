const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { getTop } = require("../services/reputation");
module.exports = {
  data: new SlashCommandBuilder().setName("ranking").setDescription("Muestra el top 10 de reputación de Astra."),
  async execute(interaction) {
    const rows = getTop(10);
    if (!rows.length) return interaction.reply("Todavía no hay reputación registrada. ¡Sean los primeros en participar!");
    const lines = rows.map((row, i) => `**${i + 1}.** <@${row.user_id}> — **${row.reputation}** pts`);
    const embed = new EmbedBuilder().setColor(0x9b72cf).setTitle("🌙 Ranking de Astra").setDescription(lines.join("\n"));
    await interaction.reply({ embeds: [embed] });
  }
};