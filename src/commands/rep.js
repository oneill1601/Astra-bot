const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { giveReputation } = require("../services/reputation");
const { checkTitleUnlocks } = require("../services/titleProgress");
const TITLES = require("../utils/titles");
module.exports = {
  data: new SlashCommandBuilder().setName("rep").setDescription("Transferí 1 REP para reconocer a alguien de la comunidad.")
    .addSubcommand(s => s.setName("dar").setDescription("Transferir 1 punto de reputación")
      .addUserOption(o => o.setName("usuario").setDescription("A quién querés reconocer").setRequired(true))
      .addStringOption(o => o.setName("motivo").setDescription("Por qué se lo merece").setMinLength(5).setMaxLength(180).setRequired(true))),
  async execute(interaction) {
    const target = interaction.options.getUser("usuario", true);
    if (target.bot) return interaction.reply({ content: "Los bots no pueden recibir reputación.", ephemeral: true });
    const reason = interaction.options.getString("motivo", true);
    const result = giveReputation(interaction.user.id, target.id, reason);
    if (!result.ok) return interaction.reply({ content: result.error, ephemeral: true });
    const embed = new EmbedBuilder().setColor(0x9b72cf)
      .setDescription(`✨ **${target}** recibió 1 REP de **${interaction.user}**.\n**${interaction.user.username}** transfirió 1 REP y ahora tiene **${require("../db/database").getUser(interaction.user.id).reputation}**.\n**Motivo:** ${reason}\nTe quedan **${result.remaining}** reconocimientos disponibles.`);
    await interaction.reply({ embeds: [embed] });
    const unlocked = [...checkTitleUnlocks(interaction.user.id), ...checkTitleUnlocks(target.id)];
    for (const titleId of unlocked) {
      const title = TITLES[titleId];
      if (title) await interaction.channel.send({ embeds: [new EmbedBuilder().setColor(parseInt(title.color.slice(1),16)).setDescription(`🏅 **<@${interaction.user.id}>** desbloqueó el título **${title.name}**.`)] });
    }
  }
};
