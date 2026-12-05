# Guia de Automação Instagram 100% na Nuvem — Protocolo Reiniciar 40+

Esta pasta replica e aprimora toda a arquitetura de custo **R$ 0,00** do projeto Turbo Grana, adaptada à identidade editorial do **Protocolo Reiniciar 40+**.

---

## 1. Criar o repositório no GitHub (1 vez)

1. Acesse **https://github.com/new** (logado em `professoredribeiro1`).
2. Nome do repositório: **`reiniciar40-auto`**
3. Visibilidade: **Private** (recomendado).
4. **Não** marque README, `.gitignore` ou licença (o projeto local já está pronto com o primeiro commit).
5. Clique em **Create repository**.
6. Depois, basta enviar tudo para o GitHub com:
   ```powershell
   git push -u origin main
   ```

---

## 2. Configurar os Secrets no GitHub Actions (1 vez)

No repositório `professoredribeiro1/reiniciar40-auto`, acesse:
**Settings → Secrets and variables → Actions → New repository secret**

Cadastre:

| Secret | O que colocar |
|---|---|
| `META_ACCESS_TOKEN` | Token de acesso de longa duração (60 dias ou permanente via System User) da Meta Graph API |
| `META_IG_USER_ID` | ID numérico da conta Instagram Business (`instagram_business_account.id`) |
| `IG_USERNAME` | O `@` do perfil sem arroba (ex: `protocoloreiniciar40mais`) |

### Permissões recomendadas no token da Meta
- `instagram_basic`
- `instagram_content_publish`
- `instagram_manage_comments` (para responder comentários `REINICIAR` no Direct e no público)
- `instagram_manage_messages` (para responder quem mandar `REINICIAR` respondendo a um Story no Direct)
- `pages_show_list` e `pages_read_engagement`

---

## 3. Fluxo diário / semanal de produção

```powershell
# 1. Gerar slides editoriais 1080x1350 (4:5) de um post ou da fila inteira
npm run ig:artes

# 2. Gerar vídeo 9:16 animado (Story ou Reel) com voz feminina pt-BR-FranciscaNeural
npm run ig:video -- automation/reels-roteiros/story-01-reiniciar.json

# 3. Converter PNG -> JPEG, copiar mídias para web/auto-media/, preencher hostedUrls e subir no Firebase Hosting
npm run ig:preparar

# 4. Enviar a fila atualizada para o GitHub (o GitHub Actions publica sozinho no horário!)
git add automation/fila-posts.json automation/reels-roteiros/
git commit -m "feat(ig): agenda novos posts e stories"
git push
```

> **Obs.:** O workflow `.github/workflows/auto-instagram.yml` roda automaticamente nos minutos `:07`, `:23`, `:37` e `:53` de cada hora, publicando tudo que tiver `"status": "pending"` com `scheduledDate` vencida e respondendo todos os gatilhos **`REINICIAR`** com o link do Quiz (`https://protocoloreiniciar40plus.web.app/quiz`).
