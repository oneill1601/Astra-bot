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
    )
    .addSubcommand(sub =>
      sub.setName("rep").setDescription("Dar REP a un miembro sin descontarla a nadie.")
        .addUserOption(option => option.setName("usuario").setDescription("Quién recibirá la REP").setRequired(true))
        .addIntegerOption(option => option.setName("cantidad").setDescription("Cantidad de REP a otorgar").setMinValue(1).setMaxValue(1000).setRequired(true))
        .addStringOption(option => option.setName("motivo").setDescription("Motivo del ajuste").setMinLength(3).setMaxLength(180).setRequired(true))
    ),
  async execute(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ content: "No tenés permiso para usar este comando.", ephemeral: true });
    }
    if(interaction.options.getSubcommand()==="rep"){
      const user=interaction.options.getUser("usuario",true);
      const amount=interaction.options.getInteger("cantidad",true);
      const reason=interaction.options.getString("motivo",true);
      if(user.bot)return interaction.reply({content:"No se puede modificar la REP de un bot.",ephemeral:true});
      const result=adjustAdminReputation(user.id,amount);
      if(!result.ok)return interaction.reply({content:result.error,ephemeral:true});
      const embed=new EmbedBuilder().setColor(0x58c9a5).setDescription(`✨ **${user}** recibió **+${amount} REP** por intervención administrativa.\n**Nuevo total:** ${result.reputation} REP\n**Motivo:** ${reason}`);
      return interaction.reply({embeds:[embed]});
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
