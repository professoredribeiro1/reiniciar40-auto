/**
 * Mini-ManyChat Próprio — Protocolo Reiniciar 40+ (Custo R$ 0,00 · Meta Graph API v21.0)
 *
 * Atua em duas frentes automáticas quando alguém escreve a palavra-chave "REINICIAR":
 *   1. COMENTÁRIOS (Posts, Carrosséis e Reels):
 *      - Envia mensagem privada no Direct via Private Replies API com o link do Quiz Hormonal 40+.
 *      - Responde o comentário público para aumentar o engajamento do post.
 *   2. RESPOSTAS DE STORY / DIRECT:
 *      - Verifica mensagens recebidas nas últimas 24h com "REINICIAR" e responde no Direct
 *        com o link do Quiz (requer permissão instagram_manage_messages no token).
 *
 * Registra todos os IDs respondidos em `automation/comentarios-respondidos.json` para nunca duplicar.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const LOG_FILE = path.join(__dirname, 'comentarios-respondidos.json');
const GRAPH_VERSION = 'v21.0';

const TRIGGER_REGEX = /\breiniciar\b/i;
const QUIZ_URL = 'https://protocoloreiniciar40plus.web.app/quiz';

const DM_TEXT =
  'Oi! ✨ Vi que você enviou REINICIAR.\n\n' +
  'Aqui está o link do nosso Diagnóstico Hormonal 40+ Gratuito (leva só 90 segundos, sem cadastro e sem instalar nada).\n\n' +
  'Ele mostra na hora qual dos 3 hormônios (Progesterona, Cortisol ou Insulina) está mais desalinhado hoje e o seu foco prioritário de 7 dias:\n' +
  `👉 ${QUIZ_URL}\n\n` +
  'Faz lá e depois me conta qual foi o seu resultado! 💛';

const PUBLIC_REPLIES = [
  'Te mandei o link do Quiz no Direct agora mesmo! Dá uma olhada lá ✨',
  'Acabei de enviar seu Diagnóstico Gratuito no Direct! Confere lá 💛',
  'Enviado no seu Direct! Faz o teste de 90 segundos e me conta o que deu ✨',
];

function loadEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  const out = { ...process.env };
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !out[m[1]]) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  return out;
}

function loadRepliedIds() {
  try {
    if (fs.existsSync(LOG_FILE)) {
      return new Set(JSON.parse(fs.readFileSync(LOG_FILE, 'utf8')));
    }
  } catch {
    // ignore
  }
  return new Set();
}

function saveRepliedIds(set) {
  fs.writeFileSync(LOG_FILE, JSON.stringify([...set], null, 2), 'utf8');
}

async function sendPrivateReplyToComment(igUserId, commentId, token) {
  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${igUserId}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recipient: { comment_id: commentId },
      message: { text: DM_TEXT },
      access_token: token,
    }),
  });
  const data = await res.json();
  return { ok: res.ok && !data.error, data };
}

async function sendDirectMessageToUser(igUserId, recipientIgsid, token) {
  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${igUserId}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recipient: { id: recipientIgsid },
      message: { text: DM_TEXT },
      access_token: token,
    }),
  });
  const data = await res.json();
  return { ok: res.ok && !data.error, data };
}

async function sendPublicCommentReply(commentId, message, token) {
  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${commentId}/replies`;
  const body = new URLSearchParams({ message, access_token: token });
  const res = await fetch(url, { method: 'POST', body });
  const data = await res.json();
  return { ok: res.ok && !data.error, data };
}

async function handleComments(igUserId, ownUsername, token, replied) {
  const mediaRes = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${igUserId}/media?fields=id,comments{id,text,username,timestamp}&limit=12&access_token=${encodeURIComponent(token)}`
  );
  const mediaJson = await mediaRes.json();

  if (!mediaRes.ok || mediaJson.error) {
    throw new Error(`Erro ao ler mídias/comentários: ${JSON.stringify(mediaJson.error || mediaJson)}`);
  }

  const nowMs = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  let handled = 0;

  for (const post of mediaJson.data || []) {
    const comments = post.comments?.data || [];
    for (const c of comments) {
      if (!c.id || replied.has(c.id)) continue;
      if (ownUsername && String(c.username || '').toLowerCase() === ownUsername) continue;
      if (!TRIGGER_REGEX.test(String(c.text || ''))) continue;

      const commentAge = c.timestamp ? nowMs - new Date(c.timestamp).getTime() : 0;
      if (commentAge > sevenDaysMs) continue;

      console.log(`💬 Comentário gatilho de @${c.username}: "${c.text}"`);
      const dm = await sendPrivateReplyToComment(igUserId, c.id, token);
      if (dm.ok) {
        console.log(`   ✅ Direct enviado com sucesso para @${c.username}!`);
        const publicText = PUBLIC_REPLIES[handled % PUBLIC_REPLIES.length];
        await sendPublicCommentReply(c.id, publicText, token);
        replied.add(c.id);
        handled++;
      } else {
        console.warn(`   ⚠️ Não foi possível enviar Direct para @${c.username}:`, JSON.stringify(dm.data));
      }
    }
  }
  return handled;
}

async function handleStoryAndDirectReplies(igUserId, ownUsername, token, replied) {
  try {
    const convRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${igUserId}/conversations?platform=instagram&fields=messages.limit(5){id,message,from,created_time}&limit=15&access_token=${encodeURIComponent(token)}`
    );
    const convJson = await convRes.json();
    if (!convRes.ok || convJson.error) {
      console.log(
        'ℹ️ Leitura de respostas de Story/Direct indisponível neste token (verifique permissão instagram_manage_messages).'
      );
      return 0;
    }

    const nowMs = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    let handled = 0;

    for (const conv of convJson.data || []) {
      const msgs = conv.messages?.data || [];
      if (msgs.length === 0) continue;
      const latest = msgs[0]; // mensagem mais recente da conversa
      if (!latest?.id || replied.has(`dm:${latest.id}`)) continue;

      const senderId = String(latest.from?.id || '');
      const senderUser = String(latest.from?.username || '').toLowerCase();
      if (!senderId || senderId === igUserId || (ownUsername && senderUser === ownUsername)) continue;

      if (!TRIGGER_REGEX.test(String(latest.message || ''))) continue;

      const msgAge = latest.created_time ? nowMs - new Date(latest.created_time).getTime() : 0;
      if (msgAge > oneDayMs) continue;

      console.log(`📩 Resposta de Story/DM gatilho de @${senderUser || senderId}: "${latest.message}"`);
      const sent = await sendDirectMessageToUser(igUserId, senderId, token);
      if (sent.ok) {
        console.log(`   ✅ Link do Quiz enviado no Direct para @${senderUser || senderId}!`);
        replied.add(`dm:${latest.id}`);
        handled++;
      } else {
        console.warn(`   ⚠️ Erro ao responder DM:`, JSON.stringify(sent.data));
      }
    }
    return handled;
  } catch (err) {
    console.log('ℹ️ Aviso ao checar respostas de Story/DM:', err.message);
    return 0;
  }
}

async function main() {
  const env = loadEnv();
  const igUserId = String(env.META_IG_USER_ID || '').trim();
  const token = String(env.META_ACCESS_TOKEN || '').trim();
  const ownUsername = String(env.IG_USERNAME || 'protocoloreiniciar40mais').replace(/^@/, '').trim().toLowerCase();

  if (!igUserId || !token) {
    console.error('⚠️ META_IG_USER_ID ou META_ACCESS_TOKEN ausente.');
    process.exit(1);
  }

  const replied = loadRepliedIds();
  const cCount = await handleComments(igUserId, ownUsername, token, replied);
  const dCount = await handleStoryAndDirectReplies(igUserId, ownUsername, token, replied);
  const total = cCount + dCount;

  if (total > 0) {
    saveRepliedIds(replied);
    console.log(`🚀 Total respondido no Direct: ${total} (comentários: ${cCount}, stories/DMs: ${dCount})`);
  } else {
    console.log('💬 Nenhum novo gatilho REINICIAR encontrado em comentários ou Stories.');
  }
}

main().catch((err) => {
  console.error('❌ Erro no Mini-ManyChat:', err.message);
  process.exit(1);
});
