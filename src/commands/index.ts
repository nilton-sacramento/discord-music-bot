import { SlashCommandBuilder } from 'discord.js';

export const commands = [
  new SlashCommandBuilder().setName('ping').setDescription('Verifica a conexão com o bot.'),
  new SlashCommandBuilder().setName('help').setDescription('Mostra os comandos disponíveis.'),
  new SlashCommandBuilder().setName('join').setDescription('Entra no seu canal de voz.'),
  new SlashCommandBuilder().setName('leave').setDescription('Sai do canal de voz.'),
] as const;
