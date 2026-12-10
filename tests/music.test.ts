import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { validateAudioUrl, queueFor } from '../src/services/music.js';

afterEach(() => { delete process.env.AUDIO_ALLOWED_HOSTS; });

test('rejects audio URLs when no hosts are configured', () => {
  assert.throws(() => validateAudioUrl('https://audio.example.com/song.mp3'));
});

test('accepts an exact authorized HTTPS hostname', () => {
  process.env.AUDIO_ALLOWED_HOSTS = 'audio.example.com';
  assert.equal(validateAudioUrl('https://audio.example.com/song.mp3').hostname, 'audio.example.com');
});

test('rejects unauthorized subdomains and HTTP', () => {
  process.env.AUDIO_ALLOWED_HOSTS = 'audio.example.com';
  assert.throws(() => validateAudioUrl('https://evil.audio.example.com/song.mp3'));
  assert.throws(() => validateAudioUrl('http://audio.example.com/song.mp3'));
});

test('rejects credentials, ports and IP addresses', () => {
  process.env.AUDIO_ALLOWED_HOSTS = 'audio.example.com,127.0.0.1';
  assert.throws(() => validateAudioUrl('https://user:pass@audio.example.com/song.mp3'));
  assert.throws(() => validateAudioUrl('https://audio.example.com:8443/song.mp3'));
  assert.throws(() => validateAudioUrl('https://127.0.0.1/song.mp3'));
});

test('empty queue returns no current track', () => {
  assert.deepEqual(queueFor('nonexistent-guild'), { current: undefined, upcoming: [] });
});
