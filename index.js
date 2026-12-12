const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits,
} = require('discord.js');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.GuildMember],
});

// ===== CONFIGURAÇÕES — VERIFICAÇÃO =====
const VERIFIED_ROLE_NAME = 'Membro Verificado'; // nome EXATO do cargo que será dado
// ==========================

// ===== CONFIGURAÇÕES — TICKETS =====
const TICKET_CATEGORY_NAME = 'Tickets';     // categoria onde os canais de ticket serão criados
const TICKET_STAFF_ROLE_NAME = 'Staff';     // cargo que pode ver e responder os tickets
// ==========================

client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

// Procura um cargo pelo nome EXATO (case-insensitive)
function findRoleByName(guild, name) {
  return guild.roles.cache.find(
    (r) => r.name.trim().toLowerCase() === name.trim().toLowerCase()
  );
}

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  // ===== !setup-verify =====
  if (message.content === '!setup-verify') {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('Você precisa ser Administrador pra usar esse comando.');
    }

    const embed = new EmbedBuilder()
      .setTitle('✅ Verificação do Servidor')
      .setDescription('Clique no botão abaixo para se verificar e ter acesso completo ao servidor.')
      .setColor(0x57f287);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('verify_button')
        .setLabel('Verificar-me')
        .setStyle(ButtonStyle.Success)
        .setEmoji('✅')
    );

    await message.channel.send({ embeds: [embed], components: [row] });
    await message.delete().catch(() => {});
  }

  // ===== !regras =====
  if (message.content === '!regras') {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('Você precisa ser Administrador pra usar esse comando.');
    }

    const regrasEmbed = new EmbedBuilder()
      .setTitle('📜 Regras do Servidor')
      .setDescription('Liberdade com responsabilidade.')
      .setImage('https://i.imgur.com/SUA-IMAGEM-AQUI.png')
      .addFields(
        {
          name: '01 · Respeito e convivência',
          value:
            'Racismo, homofobia, transfobia e outras formas de discriminação não são permitidas, contra membros ou terceiros. Discordar de uma ideia faz parte; atacar, perseguir, ameaçar ou humilhar alguém, não.',
        },
        {
          name: '02 · Sem spam ou flood',
          value: 'Evite mandar a mesma mensagem várias vezes ou poluir os canais com conteúdo sem relevância.',
        },
        {
          name: '03 · Conteúdo adequado',
          value: 'Proibido conteúdo NSFW, gore ou qualquer coisa ilegal nos canais do servidor.',
        },
        {
          name: '04 · Siga a staff',
          value: 'As decisões da equipe de moderação devem ser respeitadas. Discordou de algo? Procure a staff no privado.',
        }
      )
      .setColor(0x2b2d31)
      .setFooter({ text: 'Ao permanecer no servidor, você concorda com essas regras.' });

    await message.channel.send({ embeds: [regrasEmbed] });
    await message.delete().catch(() => {});
  }

  // ===== !setup-ticket =====
  if (message.content === '!setup-ticket') {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('Você precisa ser Administrador pra usar esse comando.');
    }

    const embed = new EmbedBuilder()
      .setTitle('🎫 Central de Atendimento')
      .setDescription('Precisa de ajuda ou tem alguma dúvida? Clique no botão abaixo para abrir um ticket privado com a staff.')
      .setColor(0x5865f2);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('open_ticket')
        .setLabel('Abrir Ticket')
        .setStyle(ButtonStyle.Primary)
        .setEmoji('📩')
    );

    await message.channel.send({ embeds: [embed], components: [row] });
    await message.delete().catch(() => {});
  }
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;
  const guild = interaction.guild;
  const member = interaction.member;

  // ===== Botão de verificação =====
  if (interaction.customId === 'verify_button') {
    const role = findRoleByName(guild, VERIFIED_ROLE_NAME);

    if (!role) {
      return interaction.reply({
        content: 'Erro: cargo de verificação não encontrado. Avise um admin.',
        ephemeral: true,
      });
    }

    if (member.roles.cache.has(role.id)) {
      return interaction.reply({ content: 'Você já está verificado! ✅', ephemeral: true });
    }

    try {
      await member.roles.add(role);
      await interaction.reply({
        content: 'Verificação concluída! Bem-vindo(a) ao servidor 🎉',
        ephemeral: true,
      });
    } catch (err) {
      console.error(err);
      await interaction.reply({
        content: 'Não consegui te dar o cargo. Verifique se o cargo do bot está ACIMA do cargo de verificado na hierarquia.',
        ephemeral: true,
      });
    }
    return;
  }

  // ===== Abrir ticket =====
  if (interaction.customId === 'open_ticket') {
    await interaction.deferReply({ ephemeral: true });

    const channelName = `ticket-${member.user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, '');

    const existing = guild.channels.cache.find(
      (c) => c.name === channelName && c.parent?.name === TICKET_CATEGORY_NAME
    );
    if (existing) {
      return interaction.editReply({ content: `Você já tem um ticket aberto: ${existing}` });
    }

    let category = guild.channels.cache.find(
      (c) => c.type === ChannelType.GuildCategory && c.name === TICKET_CATEGORY_NAME
    );
    if (!category) {
      try {
        category = await guild.channels.create({
          name: TICKET_CATEGORY_NAME,
          type: ChannelType.GuildCategory,
        });
      } catch (err) {
        console.error(err);
        return interaction.editReply({
          content: 'Não consegui criar a categoria de tickets. Verifique a permissão "Gerenciar Canais" do bot.',
        });
      }
    }

    const staffRole = findRoleByName(guild, TICKET_STAFF_ROLE_NAME);

    const permissionOverwrites = [
      { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
      {
        id: member.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
        ],
      },
    ];
    if (staffRole) {
      permissionOverwrites.push({
        id: staffRole.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
        ],
      });
    }

    let ticketChannel;
    try {
      ticketChannel = await guild.channels.create({
        name: channelName,
        type: ChannelType.GuildText,
        parent: category.id,
        permissionOverwrites,
      });
    } catch (err) {
      console.error(err);
      return interaction.editReply({
        content: 'Não consegui criar o canal do ticket. Verifique a permissão "Gerenciar Canais" do bot.',
      });
    }

    const welcomeEmbed = new EmbedBuilder()
      .setTitle('🎫 Novo Ticket')
      .setDescription(`Olá ${member}, a staff vai te atender em breve.\nDescreva seu problema ou dúvida aqui embaixo.`)
      .setColor(0x5865f2);

    const closeRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('close_ticket')
        .setLabel('Fechar Ticket')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('🔒')
    );

    await ticketChannel.send({
      content: staffRole ? `${member} | ${staffRole}` : `${member}`,
      embeds: [welcomeEmbed],
      components: [closeRow],
    });

    return interaction.editReply({ content: `Ticket criado: ${ticketChannel}` });
  }

  // ===== Fechar ticket =====
  if (interaction.customId === 'close_ticket') {
    await interaction.reply({ content: 'Fechando o ticket em 5 segundos...' });
    setTimeout(() => {
      interaction.channel.delete().catch(() => {});
    }, 5000);
  }
});

client.login(process.env.DISCORD_TOKEN);
