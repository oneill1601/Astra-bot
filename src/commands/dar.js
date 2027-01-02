const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { giveTitle, adjustAdminReputation } = require("../db/database");
const TITLES = require("../utils/titles");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("dar")
    .setDescription("Comandos especiales para administradores.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub =>
      sub.setName("titulo")
        .setDescription("Otorgar un título a un miembro.")
        .addUserOption(option =>
          option.setName("usuario").setDescription("Quién recibirá el título").setRequired(true))
        .addStringOption(option =>
          option.setName("titulo").setDescription("Título que querés otorgar").setRequired(true)
            .addChoices(
              { name: "Domador de Onil", value: "domador_onil" },
              { name: "Elegía de Dioso", value: "elegia_dioso" },
              { name: "Panita", value: "panita" }
            ))
    ),
  async execute(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ content: "No tenés permiso para usar este comando.", ephemeral: true });
    }
    const user = interaction.options.getUser("usuario", true);
    const titleId = interaction.options.getString("titulo", true);
    const title = TITLES[titleId];
    if (!title) return interaction.reply({ content: "Ese título no existe.", ephemeral: true });
    const result = giveTitle(user.id, titleId);
    if (!result.added) {
      return interaction.reply({ content: `**${user.username}** ya tiene el título **${title.name}**.`, ephemeral: true });
    }
    const embed = new EmbedBuilder()
      .setColor(parseInt(title.color.slice(1), 16))
      .setDescription(`🏅 **${user}** recibió el título ${title.name}.`);
    return interaction.reply({ embeds: [embed] });
  }
};
