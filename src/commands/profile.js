const {SlashCommandBuilder,AttachmentBuilder}=require("discord.js");
const {getUser,getProfileSettings,setProfileBackground,getUserTitleCount,getEquippedTitle}=require("../db/database");
const TITLES=require("../utils/titles");
const {getTop}=require("../services/reputation");
const {createProfileCard,BACKGROUNDS}=require("../utils/profileCard");
const backgroundChoices=Object.entries(BACKGROUNDS).map(([value,bg])=>({name:value+" — "+bg.name,value}));
module.exports={
 data:new SlashCommandBuilder().setName("perfil").setDescription("Muestra y personaliza tu perfil de Astra.")
 .addUserOption(o=>o.setName("usuario").setDescription("Miembro cuyo perfil querés ver"))
 .addBooleanOption(o=>o.setName("fondos").setDescription("Mostrar los fondos predeterminados disponibles"))
 .addStringOption(o=>o.setName("fondo").setDescription("Equipar un fondo predeterminado").addChoices(...backgroundChoices)),
 async execute(interaction){
  const requested=interaction.options.getString("fondo"),show=interaction.options.getBoolean("fondos"),selected=interaction.options.getUser("usuario");
  if(requested){setProfileBackground(interaction.user.id,requested);return interaction.reply({content:"🌙 Tu fondo ahora es **"+requested+" — "+BACKGROUNDS[requested].name+"**. Usá /perfil para verlo.",ephemeral:true});}
  if(show){const lines=Object.entries(BACKGROUNDS).map(([id,bg])=>"• **"+id+"** — "+bg.name);return interaction.reply({content:"✦ **Fondos predeterminados de Astra**\nElegí uno en la opción fondo de /perfil.\n\n"+lines.join("\n"),ephemeral:true});}
  const user=selected||interaction.user,stats=getUser(user.id),top=getTop(10000),index=top.findIndex(row=>row.user_id===user.id),settings=getProfileSettings(user.id);
  await interaction.deferReply();
  const titleId=getEquippedTitle(user.id),title=TITLES[titleId];
  const buffer=await createProfileCard(user,{...stats,titles:getUserTitleCount(user.id)},index>=0?index+1:null,{backgroundId:settings.background_id,titleName:title?.name||"Member of Astra",titleColor:title?.color||"#d8c0fa"});
  await interaction.editReply({files:[new AttachmentBuilder(buffer,{name:"perfil-astra.png"})]});
 }
};
