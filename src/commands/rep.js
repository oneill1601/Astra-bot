const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { giveReputation } = require("../services/reputation");
module.exports = {
  data: new SlashCommandBuilder().setName("rep").setDescription("Reconocé a alguien de la comunidad.")
    .addSubcommand(s => s.setName("dar").setDescription("Dar 1 punto de reputación")
      .addUserOption(o => o.setName("usuario").setDescription("A quién querés reconocer").setRequired(true))
      .addStringOption(o => o.setName("motivo").setDescription("Por qué se lo merece").setMinLength(5).setMaxLength(180).setRequired(true))),
  async execute(interaction) {
    const target = interaction.options.getUser("usuario", true);
    if (target.bot) return interaction.reply({ content: "Los bots no pueden recibir reputación.", ephemeral: true });
    const reason = interaction.options.getString("motivo", true);
    const result = giveReputation(interaction.user.id, target.id, reason);
    if (!result.ok) return interaction.reply({ content: result.error, ephemeral: true });
    const embed = new EmbedBuilder().setColor(0x9b72cf)
      .setDescription(`✨ **${target}** recibió 1 punto de reputación de **${interaction.user}**.\n**Motivo:** ${reason}\nTe quedan **${result.remaining}** reconocimientos disponibles.`);
    await interaction.reply({ embeds: [embed] });
  }
};