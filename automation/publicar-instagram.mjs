/**
 * Publicador Oficial da Instagram Graph API — Protocolo Reiniciar 40+
 * Suporta: Post Estático (1 imagem), Carrossel (2 a 10 imagens), Reels (.mp4) e Stories (.mp4/.jpg).
 * Custo R$ 0,00 — Converte PNG -> JPEG e hospeda no Firebase Hosting (`protocoloreiniciar40plus.web.app`).
 *
 * Modos de uso:
 *   node automation/publicar-instagram.mjs <id-do-post>          -> Publica um post específico agora
 *   node automation/publicar-instagram.mjs <id-do-post> --dry-run -> Apenas valida sem publicar
 *   node automation/publicar-instagram.mjs --due --cloud         -> Modo GitHub Actions (publica tudo no horário)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const QUEUE_FILE = path.join(__dirname, 'fila-posts.json');
const GRAPH_VERSION = 'v21.0';
const FIREBASE_PROJECT = 'protocoloreiniciar40plus';
const HOSTING_BASE_URL = 'https://protocoloreiniciar40plus.web.app';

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

async function graphPost(endpoint, params, token) {
  const url = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${endpoint}`);
  const body = new URLSearchParams({ ...params, access_token: token });
  const res = await fetch(url, { method: 'POST', body });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(`Meta Graph API Error: ${JSON.stringify(data.error || data)}`);
  }
  return data;
}

async function graphGet(endpoint, token) {
  const sep = endpoint.includes('?') ? '&' : '?';
  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${endpoint}${sep}access_token=${encodeURIComponent(token)}`;
  const res = await fetch(url);
  return res.json();
}

async function waitContainerReady(containerId, token) {
  for (let i = 0; i < 36; i++) {
    const status = await graphGet(`${containerId}?fields=status_code`, token);
    if (!status.status_code || status.status_code === 'FINISHED') return;
    if (status.status_code === 'ERROR') {
      throw new Error(`Meta media container error: ${JSON.stringify(status)}`);
    }
    await new Promise((r) => setTimeout(r, 2500));
  }
}

function convertToJpgIfNeeded(srcFile, destJpgPath) {
  const ext = path.extname(srcFile).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') {
    fs.copyFileSync(srcFile, destJpgPath);
    return;
  }
  const psScript = `
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('${srcFile.replace(/'/g, "''")}')
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$enc = New-Object System.Drawing.Imaging.EncoderParameters(1)
$enc.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 92L)
$img.Save('${destJpgPath.replace(/'/g, "''")}', $codec, $enc)
$img.Dispose()
`;
  execFileSync('powershell.exe', ['-NoProfile', '-Command', psScript], {
    stdio: 'pipe',
  });
}

function resolvePostFiles(post) {
  if (Array.isArray(post.files) && post.files.length > 0) {
    return post.files.map((rel) => path.resolve(ROOT_DIR, rel));
  }
  const slideDir = post.mediaDir
    ? path.resolve(ROOT_DIR, post.mediaDir)
    : path.join(ROOT_DIR, 'marketing', 'gerados-automaticos', post.id);

  if (!fs.existsSync(slideDir)) {
    throw new Error(`Diretório de mídia não encontrado: ${slideDir}`);
  }
  return fs
    .readdirSync(slideDir)
    .filter((f) => /\.(jpe?g|png|mp4)$/i.test(f))
    .sort()
    .map((f) => path.join(slideDir, f));
}

function stageMediaToPublicHosting(slug, localFiles) {
  const webDir = path.join(ROOT_DIR, 'web', 'auto-media', slug);
  fs.mkdirSync(webDir, { recursive: true });

  const hostedNames = [];
  localFiles.forEach((filePath, idx) => {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.mp4') {
      const cleanName = `video-${String(idx + 1).padStart(2, '0')}.mp4`;
      fs.copyFileSync(filePath, path.join(webDir, cleanName));
      hostedNames.push(cleanName);
    } else {
      const cleanName = `item-${String(idx + 1).padStart(2, '0')}.jpg`;
      convertToJpgIfNeeded(filePath, path.join(webDir, cleanName));
      hostedNames.push(cleanName);
    }
  });

  console.log('☁️ Publicando mídias em HTTPS no Firebase Hosting...');
  execSync(`npx firebase deploy --only hosting --project ${FIREBASE_PROJECT}`, {
    cwd: ROOT_DIR,
    stdio: 'pipe',
  });

  return hostedNames.map((name) => `${HOSTING_BASE_URL}/auto-media/${slug}/${name}`);
}

async function publishSingleImage(igUserId, token, imageUrl, caption) {
  const container = await graphPost(`${igUserId}/media`, { image_url: imageUrl, caption }, token);
  console.log('   ↳ Contêiner de imagem criado:', container.id);
  await waitContainerReady(container.id, token);
  const published = await graphPost(`${igUserId}/media_publish`, { creation_id: container.id }, token);
  return published.id;
}

async function publishReel(igUserId, token, videoUrl, caption, coverUrl = null) {
  const payload = { media_type: 'REELS', video_url: videoUrl, caption };
  if (coverUrl) {
    payload.cover_url = coverUrl;
  } else {
    // Fallback seguro: 1,5s dentro do vídeo (evita frame inicial escuro)
    payload.thumb_offset = '1500';
  }
  const container = await graphPost(`${igUserId}/media`, payload, token);
  console.log('   ↳ Contêiner de Reels criado:', container.id, coverUrl ? '(com capa cover_url)' : '(thumb_offset=1500ms)');
  await waitContainerReady(container.id, token);
  const published = await graphPost(`${igUserId}/media_publish`, { creation_id: container.id }, token);
  return published.id;
}

async function publishStory(igUserId, token, mediaUrl) {
  const isVideo = /\.mp4(\?.*)?$/i.test(mediaUrl);
  const payload = isVideo
    ? { media_type: 'STORIES', video_url: mediaUrl }
    : { media_type: 'STORIES', image_url: mediaUrl };
  const container = await graphPost(`${igUserId}/media`, payload, token);
  console.log(`   ↳ Contêiner de Story (${isVideo ? 'vídeo' : 'imagem'}) criado:`, container.id);
  await waitContainerReady(container.id, token);
  const published = await graphPost(`${igUserId}/media_publish`, { creation_id: container.id }, token);
  return published.id;
}

async function publishCarousel(igUserId, token, imageUrls, caption) {
  const childrenIds = [];
  for (const imageUrl of imageUrls) {
    const child = await graphPost(
      `${igUserId}/media`,
      { image_url: imageUrl, is_carousel_item: 'true' },
      token
    );
    await waitContainerReady(child.id, token);
    childrenIds.push(child.id);
    console.log('   ↳ Slide pronto no contêiner:', child.id);
  }

  const carousel = await graphPost(
    `${igUserId}/media`,
    {
      media_type: 'CAROUSEL',
      children: childrenIds.join(','),
      caption,
    },
    token
  );
  console.log('   ↳ Carrossel criado:', carousel.id);
  await waitContainerReady(carousel.id, token);

  const published = await graphPost(`${igUserId}/media_publish`, { creation_id: carousel.id }, token);
  return published.id;
}

async function runPublishForPost(post, queue, igUserId, token, dryRun, cloudMode) {
  let mediaUrls = [];

  if (cloudMode || (Array.isArray(post.hostedUrls) && post.hostedUrls.length > 0)) {
    mediaUrls = post.hostedUrls || [];
    if (mediaUrls.length === 0) {
      throw new Error(
        `Post "${post.id}" não tem hostedUrls! Rode "node automation/preparar-midias-nuvem.mjs" antes.`
      );
    }
    if (dryRun) {
      console.log(`🧪 [DRY-RUN CLOUD] "${post.id}" (${post.type}) válido — ${mediaUrls.length} URL(s) HTTPS prontas.`);
      return;
    }
  } else {
    const localFiles = resolvePostFiles(post);
    for (const f of localFiles) {
      if (!fs.existsSync(f)) throw new Error(`Arquivo não encontrado: ${f}`);
    }
    if (dryRun) {
      console.log(`🧪 [DRY-RUN] "${post.id}" (${post.type}) válido — ${localFiles.length} arquivo(s).`);
      return;
    }
    mediaUrls = stageMediaToPublicHosting(post.id, localFiles);
  }

  console.log(`🚀 Publicando "${post.id}" (${post.type}, ${mediaUrls.length} mídia(s))...`);

  let mediaId;
  if (post.type === 'story') {
    mediaId = await publishStory(igUserId, token, mediaUrls[0]);
  } else if (post.type === 'reel' || mediaUrls[0].endsWith('.mp4')) {
    mediaId = await publishReel(igUserId, token, mediaUrls[0], post.caption || '', post.coverUrl || null);
  } else if (mediaUrls.length === 1) {
    mediaId = await publishSingleImage(igUserId, token, mediaUrls[0], post.caption || '');
  } else {
    mediaId = await publishCarousel(igUserId, token, mediaUrls, post.caption || '');
  }

  post.status = 'published';
  post.publishedAt = new Date().toISOString();
  post.instagramMediaId = mediaId;
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2), 'utf8');

  console.log(`✅ Publicado com sucesso! Media ID: ${mediaId}`);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const dueMode = args.includes('--due');
  const cloudMode = args.includes('--cloud');
  const postId = args.find((a) => !a.startsWith('--'));

  const env = loadEnv();
  const igUserId = String(env.META_IG_USER_ID || '').trim();
  const token = String(env.META_ACCESS_TOKEN || '').trim();

  if (!dryRun && (!igUserId || !token)) {
    console.error('⚠️ META_IG_USER_ID ou META_ACCESS_TOKEN ausente no .env / Secrets.');
    process.exit(1);
  }

  const queue = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'));

  if (dueMode) {
    const now = Date.now();
    const duePosts = queue.filter(
      (p) => p.status === 'pending' && new Date(p.scheduledDate).getTime() <= now
    );
    if (duePosts.length === 0) {
      console.log('⏳ Nenhum post pendente no horário atual.');
      return;
    }
    for (const post of duePosts) {
      await runPublishForPost(post, queue, igUserId, token, dryRun, cloudMode);
    }
    return;
  }

  if (!postId) {
    console.log('Uso: node automation/publicar-instagram.mjs <id-do-post> [--dry-run] [--cloud] | --due [--cloud]');
    process.exit(1);
  }

  const post = queue.find((p) => p.id === postId);
  if (!post) {
    console.error('Post não encontrado em automation/fila-posts.json:', postId);
    process.exit(1);
  }

  await runPublishForPost(post, queue, igUserId, token, dryRun, cloudMode);
}

main().catch((err) => {
  console.error('❌ Falha na publicação:', err.message);
  process.exit(1);
});
