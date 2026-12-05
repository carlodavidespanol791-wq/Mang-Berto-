const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const http = require('http');

// This keeps Render alive - DO NOT DELETE
http.createServer((req, res) => { res.writeHead(200); res.end('BKG Bot is online!'); }).listen(process.env.PORT || 3000);

const client = new Client({ 
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers] 
});

const TRADE_CHANNEL_ID = '1560653678845632713';
const STAFF_ROLE_ID = process.env.STAFF_ROLE_ID;
const BOT_TOKEN = process.env.BOT_TOKEN;

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.channel.id !== TRADE_CHANNEL_ID) return;

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`offer_${message.author.id}`).setLabel('🛒 Trade / Offer').setStyle(ButtonStyle.Primary)
  );
  await message.reply({ content: 'Click **Trade / Offer** to start a private trade.', components: [row] });
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;

  if (interaction.customId.startsWith('offer_')) {
    const sellerId = interaction.customId.split('_')[1];
    if (interaction.user.id === sellerId) return interaction.reply({ content: 'You cannot offer on your own trade.', ephemeral: true });

    const thread = await interaction.channel.threads.create({ name: `trade-${interaction.user.username}`, type: ChannelType.PrivateThread, invitable: false, autoArchiveDuration: 1440 });
    await thread.members.add(interaction.user.id).catch(()=>{});
    await thread.members.add(sellerId).catch(()=>{});

    const sosRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`sos_${sellerId}`).setLabel('🚨 SOS Staff').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId(`done_${sellerId}`).setLabel('✅ Trade Done').setStyle(ButtonStyle.Success)
    );

    await thread.send({
      content: `🛡️ **PRIVATE TRADE ROOM - SAFE SPACE**\n\n**Seller:** <@${sellerId}>\n**Buyer:** <@${interaction.user.id}>\n\nThis thread was created so you can trade safely. Only you two + Staff can see this.\n\n**✅ What this thread is for:**\n• Talk about your in-game trade\n• Confirm IGNs, items, and when to meet in-game\n• Send screenshots as proof after you trade\n\n**🚫 What this thread is NOT for:**\n• No RMT / EMT deals\n• No buying / selling for real money, GCash, load, or outside payment\n• No clicking links sent here\n• Staff will NOT hold your items for you\n\n**📌 Safety Reminders:**\n1. Always screenshot your trade in-game as proof.\n2. Double-check IGN and items before you confirm.\n3. If something feels wrong, click **🚨 SOS Staff** below.\n\nThis thread is saved as proof. Trade safe, BKG!`,
      components: [sosRow]
    });
    return interaction.reply({ content: `Private trade thread created: ${thread}`, ephemeral: true });
  }

  if (interaction.customId.startsWith('sos_')) {
    await interaction.reply({ content: 'Staff has been alerted!', ephemeral: true });
    await interaction.channel.send(`🚨 **SOS! STAFF NEEDED!** <@&${STAFF_ROLE_ID}>\n<@${interaction.user.id}> needs help in this trade. Please check this thread immediately.`);
    await interaction.channel.setLocked(true).catch(()=>{});
    return;
  }

  if (interaction.customId.startsWith('done_')) {
    await interaction.channel.send(`✅ <@${interaction.user.id}> marked trade as DONE. Waiting for the other person to also confirm.`);
    return interaction.reply({ content: 'Marked as done. Waiting for other person.', ephemeral: true });
  }
});

client.login(BOT_TOKEN); 
