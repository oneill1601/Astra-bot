const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { giveThanks, getThanksStatus } = require("../db/database");
const { checkTitleUnlocks } = require("../services/titleProgress");
const TITLES = require("../utils/titles");

function thanksCard(status) {
  const moons = Array.from({ length: 3 }, (_, i) => i < status.available ? "🌙" : "☾").join("  ");
  const next = status.available < 3 && status.next_recharge_at
    ? `Próxima carga: <t:${Math.floor(status.next_recharge_at / 1000)}:R>`
    : "Tus agradecimientos están completos.";
  return new EmbedBuilder()
    .setColor(0x9b72cf)
    .setTitle("🌙 Tus agradecimientos")
    .setDescription(`**${status.available}/3 disponibles**\n${moons}\n\n${next}\nSe recupera 1 agradecimiento cada 4 horas.`);
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("gracias")
    .setDescription("Agradecé a alguien y regalale 2 REP.")
    .addUserOption(option => option.setName("usuario").setDescription("La persona a la que querés agradecer").setRequired(true))
    .addStringOption(option => option.setName("motivo").setDescription("¿Por qué querés agradecerle?").setMinLength(5).setMaxLength(180).setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getUser("usuario", true);
    if (target.bot) return interaction.reply({ content: "Los bots no pueden recibir agradecimientos.", ephemeral: true });
    const reason = interaction.options.getString("motivo", true);
    const result = giveThanks(interaction.user.id, target.id, reason);
    if (!result.ok) {
      const status = result.status || getThanksStatus(interaction.user.id);
      const card = thanksCard(status);
      card.setDescription(`${result.error}\n\n${card.data.description}`);
      return interaction.reply({ embeds: [card], ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setColor(0x9b72cf)
      .setTitle("🌙 Un gesto que ilumina Astra")
      .setDescription(`**${target}** recibió **+2 REP** de **${interaction.user}**.\n\n**Agradecimiento:** ${reason}`)
      .addFields({ name: "Agradecimientos disponibles", value: `${result.status.available}/3 · ${["🌙","🌙","🌙"].slice(0,result.status.available).join(" ")}${result.status.available < 3 ? " " + "☾".repeat(3-result.status.available) : ""}\n${result.status.available < 3 ? `Próxima carga <t:${Math.floor(result.status.next_recharge_at/1000)}:R>` : "¡Tenés las 3 cargas!"} `, inline: false })
      .setFooter({ text: "Cada agradecimiento entrega 2 REP · 1 carga cada 4 horas" });
    await interaction.reply({ embeds: [embed] });

    const unlocked = checkTitleUnlocks(target.id);
    for (const titleId of unlocked) {
      const title = TITLES[titleId];
      if (title) await interaction.channel.send({ embeds: [new EmbedBuilder().setColor(parseInt(title.color.slice(1), 16)).setDescription(`🏅 <@${target.id}> desbloqueó el título **${title.name}**.`)] });
    }
  }
};
