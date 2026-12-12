# Bot de Verificação — Guia Rápido

## O que esse bot faz
Posta uma mensagem com um botão "Verificar-me". Quando o membro clica, ele recebe
automaticamente o cargo configurado (ex: "Membro Verificado") e passa a ter acesso
ao restante do servidor.

## Passo a passo para rodar

1. **Instale o Node.js** (versão 18 ou superior) se ainda não tiver: https://nodejs.org

2. **Instale as dependências** (dentro da pasta do projeto):
   ```
   npm install
   ```

3. **Configure o token**:
   - Renomeie o arquivo `.env.example` para `.env`
   - Cole o token do seu bot (pego no Discord Developer Portal) no lugar de
     `cole_aqui_o_token_do_seu_bot`

4. **Ajuste as configurações no topo do `index.js`**:
   - `VERIFIED_ROLE_NAME`: coloque o nome EXATO do cargo que o bot vai dar
     (precisa ser idêntico, incluindo maiúsculas/minúsculas e emojis se tiver)

5. **No Discord, organize a hierarquia de cargos**:
   - Vá em Configurações do Servidor → Cargos
   - Arraste o cargo do BOT para ACIMA do cargo "Membro Verificado"
   - (Um bot só consegue dar cargos que estejam ABAIXO do cargo dele na lista)

6. **Configure as permissões do canal de verificação**:
   - Crie um canal, por exemplo `#verificação`
   - Nas permissões desse canal, o cargo "Membro Verificado" deve ter acesso
     NEGADO, e o cargo @everyone deve ter acesso PERMITIDO
   - Assim, só quem não está verificado consegue ver esse canal

7. **Rode o bot**:
   ```
   npm start
   ```

8. **No canal de verificação, digite** (como Administrador):
   ```
   !setup-verify
   ```
   Isso posta o painel com o botão. O comando usado para postar some automaticamente.

## Deixando o bot online 24/7

Rodando localmente no seu PC, o bot só fica online enquanto o terminal estiver
aberto. Para manter online sempre, você pode hospedar em serviços como:
- Railway
- Render
- Uma VPS própria (ex: Oracle Cloud Free Tier, uma VPS paga, etc.)

Em qualquer um desses, o processo é parecido: subir esses arquivos, configurar a
variável de ambiente `DISCORD_TOKEN` e rodar `npm start`.

## Problemas comuns

- **"Não consegui te dar o cargo"**: o cargo do bot está abaixo do cargo de
  verificado na hierarquia — reordene em Configurações → Cargos.
- **Bot não responde ao `!setup-verify`**: confira se o Intent
  "Message Content Intent" está ativado no Developer Portal, na aba Bot.
- **Botão não aparece**: confira se o bot tem permissão "Enviar Mensagens" e
  "Inserir Links/Embeds" no canal.
