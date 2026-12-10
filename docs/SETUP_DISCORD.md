# Configurar o bot no Discord

1. Acesse https://discord.com/developers/applications e crie uma aplicação.
2. Em **Bot**, crie o usuário do bot e gere o token. **Nunca publique o token nem envie em mensagens ou commits.**
3. Em **Installation / OAuth2**, habilite os escopos `bot` e `applications.commands`; conceda apenas as permissões **View Channels**, **Send Messages**, **Connect** e **Speak**.
4. Instale o aplicativo no servidor de testes que você administra.
5. Copie `.env.example` para `.env` em sua máquina ou configure variáveis secretas na hospedagem.
6. Preencha `DISCORD_TOKEN`, opcionalmente `DISCORD_GUILD_ID`, e `AUDIO_ALLOWED_HOSTS` com domínios HTTPS exatos de arquivos de áudio autorizados.
7. Execute `npm install`, `npm run check`, `npm test` e `npm run dev`.
8. Teste `/ping`, `/join` e `/play` com um arquivo de áudio direto e autorizado.

## Observações

O código ainda requer testes reais de conexão de voz e de áudio. Links de páginas Spotify e YouTube não são arquivos de áudio diretos. Não use serviços de streaming em violação aos seus termos. O processo precisa ficar executando numa máquina ou hospedagem para o bot permanecer online.
