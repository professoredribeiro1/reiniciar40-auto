/**
 * Prepara e converte todas as mídias pendentes da fila (`automation/fila-posts.json`)
 * para JPEG/MP4 em `web/auto-media/<id>/`, grava `hostedUrls` no JSON e faz
 * 1 único deploy no Firebase Hosting (`protocoloreiniciar40plus.web.app`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const QUEUE_FILE = path.join(__dirname, 'fila-posts.json');
const FIREBASE_PROJECT = 'protocoloreiniciar40plus';
const HOSTING_BASE_URL = 'https://protocoloreiniciar40plus.web.app';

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
    throw new Error(`Diretório de mídia não encontrado para "${post.id}": ${slideDir}`);
  }

  return fs
    .readdirSync(slideDir)
    .filter((f) => /\.(jpe?g|png|mp4)$/i.test(f))
    .sort()
    .map((f) => path.join(slideDir, f));
}

function main() {
  const includeDrafts = process.argv.includes('--include-drafts');
  const skipDeploy = process.argv.includes('--no-deploy');
  const queue = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'));
  let preparedCount = 0;

  for (const post of queue) {
    if (post.status !== 'pending' && !(includeDrafts && post.status === 'draft')) continue;

    const files = resolvePostFiles(post);
    if (files.length === 0) continue;

    const webDir = path.join(ROOT_DIR, 'web', 'auto-media', post.id);
    fs.mkdirSync(webDir, { recursive: true });

    const urls = [];
    files.forEach((filePath, idx) => {
      if (!fs.existsSync(filePath)) {
        throw new Error(`Arquivo não encontrado: ${filePath}`);
      }
      const ext = path.extname(filePath).toLowerCase();
      if (ext === '.mp4') {
        const cleanName = `video-${String(idx + 1).padStart(2, '0')}.mp4`;
        fs.copyFileSync(filePath, path.join(webDir, cleanName));
        urls.push(`${HOSTING_BASE_URL}/auto-media/${post.id}/${cleanName}`);
      } else {
        const cleanName = `item-${String(idx + 1).padStart(2, '0')}.jpg`;
        convertToJpgIfNeeded(filePath, path.join(webDir, cleanName));
        urls.push(`${HOSTING_BASE_URL}/auto-media/${post.id}/${cleanName}`);
      }
    });

    post.hostedUrls = urls;
    preparedCount++;
    console.log(`✅ Pré-hospedado: ${post.id} (${urls.length} arquivo(s))`);
  }

  fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2), 'utf8');

  if (preparedCount > 0 && !skipDeploy) {
    console.log('\n☁️ Enviando mídias para o Firebase Hosting...');
    execSync(`npx firebase deploy --only hosting --project ${FIREBASE_PROJECT}`, {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    });
    console.log(`\n🚀 Mídias online em HTTPS (${HOSTING_BASE_URL}/auto-media/)!`);
  } else if (preparedCount === 0) {
    console.log('Nenhum post pendente para preparar.');
  }
}

main();
