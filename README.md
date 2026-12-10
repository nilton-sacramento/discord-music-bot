# Discord Music Bot 🎵

Bot modular para Discord, com foco em música. **Status: protótipo em desenvolvimento; reprodução por URL HTTPS direta autorizada, ainda não validada em servidor Discord.**

## Requisitos

- Node.js 22 ou superior
- Aplicativo e bot criados no [Discord Developer Portal](https://discord.com/developers/applications)
- Permissões do bot: View Channels, Send Messages, Connect e Speak; escopo `bot` e `applications.commands`

## Rodando localmente

```bash
npm install
cp .env.example .env
# Configure DISCORD_TOKEN e opcionalmente DISCORD_GUILD_ID no .env
npm run check
npm run dev
```

No Windows PowerShell, use `Copy-Item .env.example .env` no lugar de `cp`.

Comandos disponíveis: `/ping`, `/help`, `/join`, `/leave`, `/play`, `/queue`, `/pause`, `/resume`, `/skip`, `/stop`.

Para `/play`, configure `AUDIO_ALLOWED_HOSTS` no `.env` com os domínios exatos de fontes de áudio que você controla ou tem autorização para transmitir, separados por vírgula. Exemplo: `AUDIO_ALLOWED_HOSTS=audio.exemplo.com`. URLs devem ser HTTPS diretas e responder com tipo `audio/*`. Links comuns de páginas do YouTube e Spotify **não são streams de áudio** e não funcionarão. O bot não contorna proteções de plataformas.

**Atenção:** ainda é necessário testar a compilação, a reprodução real, os casos de desconexão e a hospedagem. Não configure tokens no repositório.

## Roadmap

1. Fundação, permissões e comandos básicos.
2. Player com fontes de áudio permitidas, fila por servidor e tratamento de desconexão.
3. Controles por botões, playlists e configurações persistentes.
4. Recursos adicionais de administração e moderação.

Links de Spotify não dão acesso direto ao áudio. Integrações com plataformas de música devem respeitar seus termos e direitos autorais.

## Organização do Git

`main` para versão estável; `feat/*`, `fix/*` e `docs/*` para alterações; commits no padrão Conventional Commits. Nunca envie `.env` ou tokens ao GitHub.
