import { Client, Events, GatewayIntentBits, MessageFlags } from 'discord.js';
import { joinVoiceChannel, getVoiceConnection } from '@discordjs/voice';
import { commands } from './commands/index.js';
import { enqueue, queueFor, pause, resume, skip, stop } from './services/music.js';
import { requireEnv } from './config/env.js';

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates] });

client.once(Events.ClientReady, async (ready) => {
  console.log(`Bot online: ${ready.user.tag}`);
  const guildId = process.env.DISCORD_GUILD_ID?.trim();
  if (guildId) {
    const guild = await ready.guilds.fetch(guildId);
    await guild.commands.set(commands.map(command => command.toJSON()));
    console.log('Comandos registrados no servidor de testes.');
  } else {
    await ready.application.commands.set(commands.map(command => command.toJSON()));
    console.log('Comandos globais registrados.');
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  try {
    if (interaction.commandName === 'ping') {
      await interaction.reply({ content: `Pong! ${client.ws.ping}ms`, flags: MessageFlags.Ephemeral });
    } else if (interaction.commandName === 'help') {
      await interaction.reply({ content: 'Comandos: /ping, /help, /join, /leave, /play, /queue, /pause, /resume, /skip, /stop. /play requer URL HTTPS de áudio autorizada.', flags: MessageFlags.Ephemeral });
    } else if (interaction.commandName === 'join') {
      if (!interaction.guild || !interaction.guildId) {
        await interaction.reply({ content: 'Use este comando em um servidor.', flags: MessageFlags.Ephemeral }); return;
      }
      const member = await interaction.guild.members.fetch(interaction.user.id);
      const channel = member.voice.channel;
      if (!channel) {
        await interaction.reply({ content: 'Entre em um canal de voz primeiro.', flags: MessageFlags.Ephemeral }); return;
      }
      if (!channel.joinable) {
        await interaction.reply({ content: 'Não tenho permissão para entrar nesse canal.', flags: MessageFlags.Ephemeral }); return;
      }
      const current = getVoiceConnection(interaction.guildId);
      if (current) current.destroy();
      joinVoiceChannel({ channelId: channel.id, guildId: interaction.guildId, adapterCreator: interaction.guild.voiceAdapterCreator, selfDeaf: true });
      await interaction.reply(`Entrei em **${channel.name}**.`);
    } else if (interaction.commandName === 'play') {
      if (!interaction.guild || !interaction.guildId) { await interaction.reply({ content: 'Use em um servidor.', flags: MessageFlags.Ephemeral }); return; }
      const member = await interaction.guild.members.fetch(interaction.user.id);
      const channel = member.voice.channel;
      if (!channel || !channel.joinable) { await interaction.reply({ content: 'Entre em um canal de voz acessível.', flags: MessageFlags.Ephemeral }); return; }
      await interaction.deferReply();
      const url = interaction.options.getString('url', true);
      const title = interaction.options.getString('titulo') ?? 'Áudio solicitado';
      const position = await enqueue(interaction.guildId, channel, { url, title, requestedBy: interaction.user.username });
      await interaction.editReply(`Adicionado: **${title}** (posição ${position}).`);
    } else if (interaction.commandName === 'queue') {
      const q = interaction.guildId ? queueFor(interaction.guildId) : { current: undefined, upcoming: [] };
      await interaction.reply({ content: [`Tocando: ${q.current?.title ?? 'nada'}`, ...q.upcoming.slice(0, 10).map((t, i) => `${i+1}. ${t.title}`)].join('\n'), flags: MessageFlags.Ephemeral });
    } else if (['pause','resume','skip','stop'].includes(interaction.commandName)) {
      if (!interaction.guildId || !interaction.guild) { await interaction.reply({ content: 'Use em um servidor.', flags: MessageFlags.Ephemeral }); return; }
      const member = await interaction.guild.members.fetch(interaction.user.id);
      const connectionChannel = interaction.guild.members.me?.voice.channelId;
      if (!member.voice.channelId || member.voice.channelId !== connectionChannel) { await interaction.reply({ content: 'Entre no mesmo canal de voz que o bot.', flags: MessageFlags.Ephemeral }); return; }
      const actions = { pause, resume, skip, stop };
      const action = interaction.commandName as keyof typeof actions;
      const success = actions[action](interaction.guildId);
      await interaction.reply({ content: success ? 'Comando executado.' : 'Não há reprodução ativa para este comando.', flags: MessageFlags.Ephemeral });
    } else if (interaction.commandName === 'leave') {
      const connection = interaction.guildId ? getVoiceConnection(interaction.guildId) : undefined;
      if (!connection) {
        await interaction.reply({ content: 'Não estou em um canal de voz.', flags: MessageFlags.Ephemeral }); return;
      }
      connection.destroy();
      await interaction.reply('Saí do canal de voz.');
    }
  } catch (error) {
    console.error('Erro ao executar comando:', error);
    const content = 'Não foi possível executar o comando. Verifique minhas permissões.';
    if (interaction.replied || interaction.deferred) await interaction.followUp({ content, flags: MessageFlags.Ephemeral });
    else await interaction.reply({ content, flags: MessageFlags.Ephemeral });
  }
});

client.on(Events.Error, error => console.error('Erro do cliente Discord:', error));
await client.login(requireEnv('DISCORD_TOKEN'));
