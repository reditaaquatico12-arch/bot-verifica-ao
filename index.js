const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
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

// ===== CONFIGURAÇÕES =====
const VERIFIED_ROLE_NAME = 'Membro Verificado'; // nome exato do cargo que será dado
const VERIFY_CHANNEL_NAME = 'verificação'; // canal onde fica o botão
// ==========================

client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

// Comando pra postar o painel de verificação: !setup-verify
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.content === '!setup-verify') {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('Você precisa ser Administrador pra usar esse comando.');
    }

    const embed = new EmbedBuilder()
      .setTitle('✅ Verificação do Servidor')
      .setDescription('Clique no botão abaixo para se verificar e ter acesso completo ao servidor.')
      .setColor(0x57F287);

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

  // Comando pra postar as regras: !regras
  if (message.content === '!regras') {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('Você precisa ser Administrador pra usar esse comando.');
    }

    const regrasEmbed = new EmbedBuilder()
      .setTitle('📜 Regras do Servidor')
      .setDescription('Liberdade com responsabilidade.')
      // Troque pela URL da sua imagem (Imgur, Canva exportado, etc). Pode remover essa linha se não quiser banner.
      .setImage('https://i.imgur.com/SUA-IMAGEM-AQUI.png')
      .addFields(
        {
          name: '01 · Respeito e convivência',
          value: 'Racismo, homofobia, transfobia e outras formas de discriminação não são permitidas, contra membros ou terceiros. Discordar de uma ideia faz parte; atacar, perseguir, ameaçar ou humilhar alguém, não.',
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
      .setColor(0x2B2D31)
      .setFooter({ text: 'Ao permanecer no servidor, você concorda com essas regras.' });

    await message.channel.send({ embeds: [regrasEmbed] });
    await message.delete().catch(() => {});
  }
});

// Lida com o clique no botão
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;
  if (interaction.customId !== 'verify_button') return;

  const guild = interaction.guild;
  const member = interaction.member;

  const role = guild.roles.cache.find((r) =>
    r.name.trim().toLowerCase().includes(VERIFIED_ROLE_NAME.trim().toLowerCase())
  );

  // Log de depuração: mostra todos os cargos que o bot está enxergando
  console.log('Cargos encontrados no servidor:', guild.roles.cache.map((r) => `"${r.name}"`).join(', '));

  if (!role) {
    return interaction.reply({
      content: 'Erro: cargo de verificação não encontrado. Avise um admin.',
      ephemeral: true,
    });
  }

  if (member.roles.cache.has(role.id)) {
    return interaction.reply({
      content: 'Você já está verificado! ✅',
      ephemeral: true,
    });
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
});

client.login(process.env.DISCORD_TOKEN);
