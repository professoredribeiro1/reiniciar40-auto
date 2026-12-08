/**
 * Gerador Automático de Reels e Stories Animados 9:16 (1080x1920 MP4) — Protocolo Reiniciar 40+
 * Custo R$ 0,00 — Funciona localmente (Windows) e 100% na nuvem (GitHub Actions Ubuntu):
 *   - Narração neural feminina acolhedora em pt-BR (Microsoft Edge Neural TTS — pt-BR-FranciscaNeural)
 *   - Enquadramento 9:16 editorial (fundo desfocado elegante + card 4:5 em destaque)
 *   - Movimento Ken Burns suave alternado (zoom in / zoom out)
 *   - Faixa superior (topBadge) Deep Plum + Champagne Gold e botão inferior (bottomCta) dourado
 *   - Exportação H.264 + AAC 25fps com +faststart (100% compatível com Instagram Reels & Stories API)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function resolveFfmpegPath() {
  const candidates = [
    path.join(__dirname, '.bin', 'ffmpeg.exe'),
    'ffmpeg',
  ];
  try {
    const staticPath = require('ffmpeg-static');
    if (staticPath) candidates.push(staticPath);
  } catch {}
  try {
    const installer = require('@ffmpeg-installer/ffmpeg');
    if (installer?.path) candidates.push(installer.path);
  } catch {}

  for (const bin of candidates) {
    try {
      execFileSync(bin, ['-version'], { stdio: 'pipe' });
      return bin;
    } catch {}
  }
  throw new Error('FFmpeg funcional não encontrado.');
}

function resolveBoldFontPath() {
  const candidates = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf',
    'C:/Windows/Fonts/segoeuib.ttf',
    'C:/Windows/Fonts/arialbd.ttf',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function escapeFfmpegFilterPath(p) {
  return p.replace(/\\/g, '/').replace(/:/g, '\\:');
}

function getAudioDurationSec(ffmpegPath, mp3Path) {
  try {
    execFileSync(ffmpegPath, ['-i', mp3Path], { stdio: 'pipe' });
  } catch (err) {
    const stderr = String(err.stderr || '');
    const m = stderr.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
    if (m) {
      return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
    }
  }
  return 4.0;
}

async function resolveSceneImage(scene, idx, tmpDir) {
  if (scene.image) {
    const localPath = path.resolve(ROOT_DIR, scene.image);
    if (fs.existsSync(localPath)) return localPath;
  }
  const url = scene.imageUrl || (scene.image && scene.image.startsWith('http') ? scene.image : null);
  if (!url) {
    throw new Error(`Imagem da cena ${idx + 1} não encontrada localmente nem via imageUrl.`);
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Falha ao baixar imagem da cena ${idx + 1} (${url}): HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const downloadedPath = path.join(tmpDir, `slide-${idx + 1}.jpg`);
  fs.writeFileSync(downloadedPath, buf);
  return downloadedPath;
}

async function generateSpeechMp3(text, outMp3, voice = 'pt-BR-FranciscaNeural', rate = '+4%') {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, { rate });
  await new Promise((resolve, reject) => {
    const ws = fs.createWriteStream(outMp3);
    audioStream.on('error', reject);
    ws.on('error', reject);
    ws.on('finish', resolve);
    audioStream.pipe(ws);
  });
  tts.close();
}

function runFfmpeg(ffmpegPath, args) {
  try {
    execFileSync(ffmpegPath, args, { stdio: 'pipe' });
  } catch (err) {
    const stderr = String(err.stderr || '').slice(-800);
    throw new Error(`FFmpeg falhou: ${stderr || err.message}`);
  }
}

function buildFilterComplex(totalFrames, fps, durationSec, zoomDirection, overlays, tmpDir, idx, useTextOverlay) {
  const zoomExpr =
    zoomDirection === 'in'
      ? `1+0.055*(on/${totalFrames})`
      : `1.055-0.055*(on/${totalFrames})`;

  const fontPath = useTextOverlay ? resolveBoldFontPath() : null;
  const hasTop = Boolean(fontPath && overlays.topBadge);
  const hasBottom = Boolean(fontPath && overlays.bottomCta);
  const isStory = hasTop || hasBottom;

  const fgW = isStory ? 950 : 1010;
  const fgH = isStory ? 1188 : 1262;
  const fgY = isStory ? '(H-h)/2-10' : '(H-h)/2';

  let postOverlay = `[bg][fg]overlay=(W-w)/2:${fgY}`;

  if (hasTop) {
    const topFile = path.join(tmpDir, `top-${idx}.txt`);
    fs.writeFileSync(topFile, overlays.topBadge, 'utf8');
    const fEsc = escapeFfmpegFilterPath(fontPath);
    const tEsc = escapeFfmpegFilterPath(topFile);
    postOverlay +=
      `,drawbox=x=80:y=165:w=920:h=76:color=0x2E111D@0.92:t=fill` +
      `,drawbox=x=80:y=165:w=920:h=76:color=0xE5C07B@0.95:t=3` +
      `,drawtext=fontfile='${fEsc}':textfile='${tEsc}':fontcolor=0xF3E5AB:fontsize=27:x=(w-text_w)/2:y=189`;
  }

  if (hasBottom) {
    const ctaFile = path.join(tmpDir, `cta-${idx}.txt`);
    fs.writeFileSync(ctaFile, overlays.bottomCta, 'utf8');
    const fEsc = escapeFfmpegFilterPath(fontPath);
    const cEsc = escapeFfmpegFilterPath(ctaFile);
    postOverlay +=
      `,drawbox=x=50:y=1615:w=980:h=102:color=0xE5C07B@0.98:t=fill` +
      `,drawbox=x=50:y=1615:w=980:h=102:color=0xF3E5AB@1.0:t=4` +
      `,drawtext=fontfile='${fEsc}':textfile='${cEsc}':fontcolor=0x2E111D:fontsize=27:x=(w-text_w)/2:y=1653`;
  }

  // Na Cena 1 (idx === 0), NÃO aplicar fade-in do preto: garante Frame 0 (0.00s) 100% nítido e brilhante como capa!
  const fadeInPart = idx === 0 ? '' : ',fade=t=in:st=0:d=0.25';
  postOverlay += `${fadeInPart},fade=t=out:st=${Math.max(0.25, durationSec - 0.25).toFixed(2)}:d=0.25,format=yuv420p[vout]`;

  return [
    `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=26,eq=brightness=-0.22:saturation=1.05[bg]`,
    `[0:v]scale=${fgW}:${fgH}:force_original_aspect_ratio=increase,crop=${fgW}:${fgH},zoompan=z='${zoomExpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${totalFrames}:s=${fgW}x${fgH}:fps=${fps}[fg]`,
    postOverlay,
  ].join(';');
}

function renderSceneClip(ffmpegPath, imagePath, audioPath, outClipPath, durationSec, zoomDirection, overlays, tmpDir, idx) {
  const fps = 25;
  const totalFrames = Math.max(40, Math.ceil(durationSec * fps));

  const encode = (useTextOverlay) => {
    const filterComplex = buildFilterComplex(
      totalFrames,
      fps,
      durationSec,
      zoomDirection,
      overlays,
      tmpDir,
      idx,
      useTextOverlay
    );
    runFfmpeg(ffmpegPath, [
      '-y',
      '-loop',
      '1',
      '-i',
      imagePath,
      '-i',
      audioPath,
      '-filter_complex',
      filterComplex,
      '-map',
      '[vout]',
      '-map',
      '1:a',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '22',
      '-r',
      String(fps),
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-ar',
      '44100',
      '-ac',
      '2',
      '-t',
      durationSec.toFixed(2),
      outClipPath,
    ]);
  };

  try {
    encode(true);
  } catch (err) {
    if (overlays.topBadge || overlays.bottomCta) {
      console.warn('   ⚠️ Fallback sem drawtext:', err.message.slice(0, 260));
      encode(false);
    } else {
      throw err;
    }
  }
}

async function main() {
  const configPathArg = process.argv[2];
  if (!configPathArg) {
    console.error('Uso: node automation/gerar-reel-animado.mjs <config.json>');
    process.exit(1);
  }

  const ffmpegPath = resolveFfmpegPath();
  const configPath = path.resolve(ROOT_DIR, configPathArg);
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const outputMp4 = path.resolve(ROOT_DIR, config.output);
  fs.mkdirSync(path.dirname(outputMp4), { recursive: true });

  const tmpDir = path.join(__dirname, '.tmp-reel-' + Date.now());
  fs.mkdirSync(tmpDir, { recursive: true });

  const voice = config.voice || 'pt-BR-FranciscaNeural';
  const rate = config.rate || '+4%';
  const clipPaths = [];

  console.log(`🎬 Montando Vídeo Editorial 9:16 (${config.scenes.length} cenas) com voz ${voice}...`);

  try {
    for (let idx = 0; idx < config.scenes.length; idx++) {
      const scene = config.scenes[idx];
      const imgPath = await resolveSceneImage(scene, idx, tmpDir);

      const mp3Path = path.join(tmpDir, `scene-${idx + 1}.mp3`);
      const clipPath = path.join(tmpDir, `scene-${idx + 1}.mp4`);

      console.log(`   🎙️ Cena ${idx + 1}/${config.scenes.length}: gerando narração feminina pt-BR...`);
      await generateSpeechMp3(scene.narration, mp3Path, voice, rate);
      const dur = getAudioDurationSec(ffmpegPath, mp3Path) + (scene.pauseAfterSec ?? 0.4);

      const overlays = {
        topBadge: scene.topBadge ?? config.topBadge ?? '',
        bottomCta: scene.bottomCta ?? config.bottomCta ?? '',
      };

      console.log(`   ✨ Cena ${idx + 1}/${config.scenes.length}: renderizando 9:16 (${dur.toFixed(1)}s)...`);
      renderSceneClip(
        ffmpegPath,
        imgPath,
        mp3Path,
        clipPath,
        dur,
        idx % 2 === 0 ? 'in' : 'out',
        overlays,
        tmpDir,
        idx
      );
      clipPaths.push(clipPath);
    }

    const concatListPath = path.join(tmpDir, 'concat.txt');
    const concatContent = clipPaths
      .map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`)
      .join('\n');
    fs.writeFileSync(concatListPath, concatContent, 'utf8');

    console.log('🔗 Unindo cenas em MP4 final 1080x1920 (+faststart)...');
    runFfmpeg(ffmpegPath, [
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      concatListPath,
      '-c',
      'copy',
      '-movflags',
      '+faststart',
      outputMp4,
    ]);

    const sizeMb = (fs.statSync(outputMp4).size / (1024 * 1024)).toFixed(2);
    console.log(`\n✨ Vídeo 9:16 pronto! (${sizeMb} MB): ${outputMp4}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('❌ Erro ao gerar vídeo:', err.message || err);
  process.exit(1);
});
