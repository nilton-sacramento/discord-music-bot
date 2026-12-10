import { AudioPlayerStatus, createAudioPlayer, createAudioResource, entersState, getVoiceConnection, joinVoiceChannel, VoiceConnectionStatus, type AudioPlayer } from '@discordjs/voice';
import type { VoiceBasedChannel } from 'discord.js';
import { Readable } from 'node:stream';
import { isIP } from 'node:net';

export type Track = { url: string; title: string; requestedBy: string };
type Session = { player: AudioPlayer; tracks: Track[]; current?: Track; channelId: string; stopping: boolean };
const sessions = new Map<string, Session>();

export function validateAudioUrl(raw: string): URL {
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.username || url.password || url.port) throw new Error('Use um link HTTPS direto.');
  const allowed = (process.env.AUDIO_ALLOWED_HOSTS ?? '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  if (isIP(url.hostname) || url.hostname === 'localhost' || url.hostname.endsWith('.localhost') || !allowed.includes(url.hostname.toLowerCase())) throw new Error('Este domínio não está autorizado. Configure AUDIO_ALLOWED_HOSTS.');
  return url;
}

export function queueFor(guildId: string) {
  const s = sessions.get(guildId);
  return { current: s?.current, upcoming: [...(s?.tracks ?? [])] };
}

async function playNext(guildId: string, session: Session): Promise<void> {
  while (!session.stopping) {
  const next = session.tracks.shift();
  if (!next) { session.current = undefined; return; }
  session.current = next;
  try {
    const url = validateAudioUrl(next.url);
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15_000) });
    if (!response.ok || !response.body) throw new Error('Fonte indisponível');
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.startsWith('audio/') && !contentType.includes('application/ogg')) throw new Error('A URL não retornou áudio.');
    const stream = Readable.fromWeb(response.body as import('node:stream/web').ReadableStream);
    session.player.play(createAudioResource(stream));
    return;
  } catch (error) {
    console.error('Falha ao reproduzir:', error);
    session.current = undefined;
  }
  }
}

export async function enqueue(guildId: string, channel: VoiceBasedChannel, track: Track): Promise<number> {
  validateAudioUrl(track.url);
  let session = sessions.get(guildId);
  if (session && session.channelId !== channel.id) throw new Error('O bot já está sendo usado em outro canal de voz.');
  if (!session) {
    const connection = getVoiceConnection(guildId) ?? joinVoiceChannel({ channelId: channel.id, guildId, adapterCreator: channel.guild.voiceAdapterCreator, selfDeaf: true });
    await entersState(connection, VoiceConnectionStatus.Ready, 20_000);
    const player = createAudioPlayer();
    connection.subscribe(player);
    session = { player, tracks: [], channelId: channel.id, stopping: false };
    sessions.set(guildId, session);
    const captured = session;
    player.on(AudioPlayerStatus.Idle, () => { if (!captured.stopping) void playNext(guildId, captured); });
    player.on('error', error => { console.error('Erro de áudio:', error); if (!captured.stopping) void playNext(guildId, captured); });
    connection.on(VoiceConnectionStatus.Destroyed, () => { captured.stopping = true; sessions.delete(guildId); });
  }
  session.tracks.push(track);
  if (session.tracks.length > 100) { session.tracks.pop(); throw new Error('Fila cheia (máximo 100 músicas).'); }
  const position = session.tracks.length;
  if (!session.current && session.player.state.status === AudioPlayerStatus.Idle) await playNext(guildId, session);
  return position;
}

export function pause(guildId: string) { return sessions.get(guildId)?.player.pause() ?? false; }
export function resume(guildId: string) { return sessions.get(guildId)?.player.unpause() ?? false; }
export function skip(guildId: string) { const s = sessions.get(guildId); if (!s?.current) return false; s.player.stop(true); return true; }
export function stop(guildId: string) {
  const s = sessions.get(guildId);
  if (s) { s.stopping = true; s.tracks.length = 0; s.player.stop(true); sessions.delete(guildId); }
  const connection = getVoiceConnection(guildId);
  if (connection) connection.destroy();
  return Boolean(s || connection);
}
