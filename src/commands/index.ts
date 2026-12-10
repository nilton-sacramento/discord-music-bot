import { SlashCommandBuilder } from 'discord.js';
export const commands = [
new SlashCommandBuilder().setName('ping').setDescription('Verifica conexão.'),
new SlashCommandBuilder().setName('help').setDescription('Lista comandos.'),
new SlashCommandBuilder().setName('join').setDescription('Entra no canal de voz.'),
new SlashCommandBuilder().setName('leave').setDescription('Sai do canal de voz.'),
new SlashCommandBuilder().setName('play').setDescription('Reproduz áudio HTTPS autorizado.').addStringOption(o=>o.setName('url').setDescription('URL direta de áudio').setRequired(true)).addStringOption(o=>o.setName('titulo').setDescription('Título da música')),
new SlashCommandBuilder().setName('queue').setDescription('Mostra a fila.'),
new SlashCommandBuilder().setName('pause').setDescription('Pausa.'),
new SlashCommandBuilder().setName('resume').setDescription('Retoma.'),
new SlashCommandBuilder().setName('skip').setDescription('Pula.'),
new SlashCommandBuilder().setName('stop').setDescription('Para e desconecta.')
] as const;
