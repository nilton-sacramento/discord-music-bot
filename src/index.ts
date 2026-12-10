import { Client, Events, GatewayIntentBits, MessageFlags } from 'discord.js';
import { joinVoiceChannel, getVoiceConnection } from '@discordjs/voice';
import { commands } from './commands/index.js';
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
      await interaction.reply({ content: 'Comandos: /ping, /help, /join e /leave. Reprodução musical em desenvolvimento.', flags: MessageFlags.Ephemeral });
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
