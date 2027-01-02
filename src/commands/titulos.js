const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { getUserTitles, getEquippedTitle, equipTitle, unequipTitle } = require("../db/database");
const TITLES = require("../utils/titles");

const choices = Object.entries(TITLES).map(([value, title]) => ({ name: title.name, value }));

module.exports = {
  data: new SlashCommandBuilder()
    .setName("titulos")
    .setDescription("Consultá y equipá tus títulos de Astra.")
    .addSubcommand(sub =>
      sub.setName("ver").setDescription("Ver tus títulos desbloqueados."))
    .addSubcommand(sub =>
      sub.setName("equipar").setDescription("Mostrar uno de tus títulos en el perfil.")
        .addStringOption(option => option.setName("titulo").setDescription("Título que querés equipar").setRequired(true).addChoices(...choices)))
    .addSubcommand(sub =>
      sub.setName("quitar").setDescription("Volver al título predeterminado Member of Astra.")),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const owned = getUserTitles(interaction.user.id);
    const equipped = getEquippedTitle(interaction.user.id);
    if (sub === "ver") {
      const lines = ["🌙 **Member of Astra** · Predeterminado"];
      for (const row of owned) {
        const title = TITLES[row.title_id];
        if (title) lines.push((row.title_id === equipped ? "✦ " : "• ") + title.name + (row.title_id === equipped ? "  *(equipado)*" : ""));
      }
      const embed = new EmbedBuilder().setColor(0x9b72cf).setTitle("Tus títulos de Astra").setDescription(lines.join("\n"));
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
    if (sub === "equipar") {
      const titleId = interaction.options.getString("titulo", true);
      const title = TITLES[titleId];
      if (!owned.some(row => row.title_id === titleId)) {
        return interaction.reply({ content: "Todavía no desbloqueaste ese título.", ephemeral: true });
      }
      equipTitle(interaction.user.id, titleId);
      const embed = new EmbedBuilder().setColor(parseInt(title.color.slice(1), 16))
        .setDescription("✦ Ahora llevás equipado el título **" + title.name + "**. Se mostrará en tu tarjeta de perfil.");
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
    unequipTitle(interaction.user.id);
    return interaction.reply({ content: "🌙 Volviste a llevar **Member of Astra** en tu perfil.", ephemeral: true });
  }
};
