const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { adjustAdminReputation } = require("../db/database");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("quitar")
    .setDescription("Quitar REP a un miembro (solo administradores).")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub =>
      sub.setName("rep").setDescription("Retirar REP de un miembro.")
        .addUserOption(option => option.setName("usuario").setDescription("A quién se le quitará REP").setRequired(true))
        .addIntegerOption(option => option.setName("cantidad").setDescription("Cantidad de REP a retirar").setMinValue(1).setMaxValue(1000).setRequired(true))
        .addStringOption(option => option.setName("motivo").setDescription("Motivo del ajuste").setMinLength(3).setMaxLength(180).setRequired(true))
    ),
  async execute(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ content: "No tenés permiso para usar este comando.", ephemeral: true });
    }
    const user=interaction.options.getUser("usuario",true);
    const amount=interaction.options.getInteger("cantidad",true);
    const reason=interaction.options.getString("motivo",true);
    if(user.bot)return interaction.reply({content:"No se puede modificar la REP de un bot.",ephemeral:true});
    const result=adjustAdminReputation(user.id,-amount);
    if(!result.ok)return interaction.reply({content:result.error,ephemeral:true});
    const embed=new EmbedBuilder().setColor(0xe87979)
      .setDescription(`➖ A **${user}** se le retiraron **${amount} REP**.\\n**Nuevo total:** ${result.reputation} REP\\n**Motivo:** ${reason}`);
    return interaction.reply({embeds:[embed]});
  }
};
