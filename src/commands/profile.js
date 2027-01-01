const { SlashCommandBuilder, AttachmentBuilder } = require("discord.js");
const { getUser } = require("../db/database");
const { getTop } = require("../services/reputation");
const { createProfileCard } = require("../utils/profileCard");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("perfil")
    .setDescription("Muestra tu perfil de Astra o el de otro miembro.")
    .addUserOption(o => o.setName("usuario").setDescription("Miembro que querés ver")),
  async execute(interaction) {
    const user = interaction.options.getUser("usuario") || interaction.user;
    const stats = getUser(user.id);
    const top = getTop(10000);
    const index = top.findIndex(row => row.user_id === user.id);

    await interaction.deferReply();
    const buffer = await createProfileCard(user, stats, index >= 0 ? index + 1 : null);
    await interaction.editReply({
      files: [new AttachmentBuilder(buffer, { name: "perfil-astra.png" })]
    });
  }
};
