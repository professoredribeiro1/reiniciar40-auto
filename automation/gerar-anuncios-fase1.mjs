/**
 * Gerador do Pacote de Criativos Meta Ads — Fase 1 (Protocolo Reiniciar 40+)
 * Produz em marketing/anuncios-fase1/:
 *   - 3 Artes Estáticas 4:5 (1080x1350 PNG + JPG): AD-E01, AD-E02, AD-E03
 *   - 3 Vídeos Animados 9:16 Nativos (1080x1920 MP4 H.264+AAC com narração neural pt-BR): AD-V01, AD-V02, AD-V03
 *   - manifesto-anuncios.json com copies blindadas, UTMs e metadados para Meta Ads API ou subida manual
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
const OUT_DIR = path.join(ROOT_DIR, 'marketing', 'anuncios-fase1');
const FRAMES_DIR = path.join(OUT_DIR, 'frames');

function findChromePath() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chrome ou Edge não encontrado no sistema.');
}

function resolveFfmpegPath() {
  const candidates = ['ffmpeg'];
  try {
    const staticPath = require('ffmpeg-static');
    if (staticPath) candidates.unshift(staticPath);
  } catch {}
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['-version'], { stdio: 'pipe' });
      return bin;
    } catch {}
  }
  throw new Error('FFmpeg funcional não encontrado.');
}

function dataUri(relPath) {
  const abs = path.resolve(ROOT_DIR, relPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Asset não encontrado: ${abs}`);
  }
  const ext = path.extname(abs).toLowerCase();
  const mime =
    ext === '.svg'
      ? 'image/svg+xml'
      : ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(abs).toString('base64')}`;
}

function screenshotHtml(chromePath, html, outPng, width, height) {
  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  const tmpHtml = outPng.replace(/\.png$/i, '.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');
  const fileUrl = `file:///${tmpHtml.replace(/\\/g, '/')}`;
  execFileSync(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${width},${height}`,
      `--screenshot=${outPng}`,
      '--virtual-time-budget=3500',
      fileUrl,
    ],
    { stdio: 'pipe' }
  );
  try {
    fs.unlinkSync(tmpHtml);
  } catch {}
}

function convertPngToJpg(ffmpegPath, pngPath, jpgPath) {
  execFileSync(
    ffmpegPath,
    ['-y', '-i', pngPath, '-q:v', '2', jpgPath],
    { stdio: 'pipe' }
  );
}

function getAudioDurationSec(ffmpegPath, mp3Path) {
  try {
    execFileSync(ffmpegPath, ['-i', mp3Path], { stdio: 'pipe' });
  } catch (err) {
    const stderr = String(err.stderr || '');
    const m = stderr.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
    if (m) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  return 4.5;
}

async function generateSpeechMp3(text, outMp3, voice = 'pt-BR-FranciscaNeural', rate = '+6%') {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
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
      if (fs.existsSync(outMp3) && fs.statSync(outMp3).size > 1000) return;
    } catch (err) {
      lastErr = err;
      console.warn(`   ↻ Retry TTS (${attempt}/4): ${err.message}`);
      await new Promise((r) => setTimeout(r, 1800 * attempt));
    }
  }
  throw lastErr || new Error('Falha ao gerar narração TTS.');
}

function baseCss(width, height) {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .canvas {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .theme-dark {
      background:
        radial-gradient(circle at 82% 14%, rgba(229, 192, 123, 0.22), transparent 46%),
        radial-gradient(circle at 14% 88%, rgba(122, 40, 74, 0.42), transparent 52%),
        linear-gradient(162deg, #210B14 0%, #2E111D 52%, #1B0911 100%);
      color: #FFF9F5;
    }
    .theme-cream {
      background:
        radial-gradient(circle at 90% 8%, rgba(229, 192, 123, 0.22), transparent 44%),
        radial-gradient(circle at 8% 92%, rgba(74, 29, 47, 0.08), transparent 45%),
        linear-gradient(180deg, #FFF8F8 0%, #FAFAF7 100%);
      color: #24181D;
    }
    .gold-text { color: #E5C07B; font-style: italic; }
    .plum-text { color: #4A1D2F; }
    .gold-deep { color: #7C5C14; font-style: italic; }
    .brand-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand-left img {
      width: 42px;
      height: 42px;
      display: block;
    }
    .brand-name {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0.01em;
    }
    .pill-gold {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 12px 24px;
      border-radius: 999px;
      background: rgba(229, 192, 123, 0.16);
      border: 1.5px solid rgba(229, 192, 123, 0.52);
      color: #F3DFB4;
      font-size: 19px;
      font-weight: 800;
      letter-spacing: 0.11em;
      text-transform: uppercase;
    }
    .pill-plum {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 11px 22px;
      border-radius: 999px;
      background: rgba(46, 17, 29, 0.09);
      border: 1.5px solid rgba(46, 17, 29, 0.2);
      color: #4A1D2F;
      font-size: 19px;
      font-weight: 800;
      letter-spacing: 0.11em;
      text-transform: uppercase;
    }
    .cta-gold-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding: 26px 32px;
      border-radius: 22px;
      background: linear-gradient(135deg, #F2D69B 0%, #DFB363 100%);
      color: #210B14;
      font-size: 26px;
      font-weight: 800;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.34);
    }
    .cta-plum-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding: 26px 32px;
      border-radius: 22px;
      background: linear-gradient(135deg, #3A1525 0%, #240B16 100%);
      color: #F3DFB4;
      font-size: 25px;
      font-weight: 800;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      box-shadow: 0 16px 36px rgba(46, 17, 29, 0.28);
      border: 1.5px solid rgba(229, 192, 123, 0.45);
    }
  `;
}

function buildStaticAds(assets) {
  // AD-E01: Checklist dos 3 Eixos (4:5 Feed — Quiz 90s)
  const adE01 = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"/><style>
    ${baseCss(1080, 1350)}
    .canvas { padding: 66px 72px 62px; }
    .headline {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 52px;
      line-height: 1.14;
      font-weight: 700;
      color: #FFF9F5;
      margin-top: 24px;
    }
    .sub {
      font-size: 24px;
      line-height: 1.42;
      color: rgba(255, 245, 240, 0.84);
      margin-top: 18px;
    }
    .panel {
      background: #FFFBF8;
      border-radius: 30px;
      padding: 34px 36px;
      color: #24181D;
      box-shadow: 0 26px 60px rgba(0, 0, 0, 0.35);
      border: 2px solid rgba(229, 192, 123, 0.55);
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .panel-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1.5px solid #EFE4DF;
      padding-bottom: 16px;
    }
    .panel-label {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #7C5C14;
    }
    .panel-free {
      background: rgba(43, 110, 79, 0.13);
      color: #1F5B3F;
      font-size: 17px;
      font-weight: 800;
      padding: 7px 16px;
      border-radius: 999px;
    }
    .check-row {
      display: flex;
      align-items: flex-start;
      gap: 20px;
      padding: 20px 22px;
      border-radius: 20px;
      background: #F9F2F0;
      border: 1px solid rgba(74, 29, 47, 0.08);
    }
    .check-box {
      flex: 0 0 46px;
      height: 46px;
      border-radius: 14px;
      background: linear-gradient(135deg, #3A1525, #240B16);
      color: #E5C07B;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
      font-weight: 800;
    }
    .check-title {
      font-size: 25px;
      font-weight: 800;
      color: #2E111D;
      margin-bottom: 5px;
    }
    .check-desc {
      font-size: 21px;
      line-height: 1.35;
      color: #54434A;
      font-weight: 500;
    }
    .foot-note {
      text-align: center;
      margin-top: 16px;
      font-size: 19px;
      color: rgba(255, 240, 232, 0.72);
      font-weight: 600;
    }
  </style></head><body>
    <div class="canvas theme-dark">
      <div>
        <div class="brand-bar">
          <div class="brand-left">
            <img src="${assets.compass}" alt="" />
            <span class="brand-name" style="color:#F3DFB4;">Protocolo Reiniciar 40+</span>
          </div>
          <span class="pill-gold">90 SEGUNDOS</span>
        </div>
        <h1 class="headline">Depois dos 40, o cansaço constante quase sempre nasce em <span class="gold-text">1 destes 3 eixos.</span></h1>
        <p class="sub">Identifique gratuitamente qual desequilíbrio está drenando seu sono, sua leveza e sua energia hoje:</p>
      </div>

      <div class="panel">
        <div class="panel-top">
          <span class="panel-label">CHECKLIST HORMONAL 40+</span>
          <span class="panel-free">✦ TESTE GRATUITO</span>
        </div>
        <div class="check-row">
          <div class="check-box">✓</div>
          <div>
            <div class="check-title">Eixo 01 · Progesterona</div>
            <div class="check-desc">Acorda às 3h da manhã, sono leve ou mente acelerada à noite.</div>
          </div>
        </div>
        <div class="check-row">
          <div class="check-box">✓</div>
          <div>
            <div class="check-title">Eixo 02 · Cortisol</div>
            <div class="check-desc">Cansaço acumulado, inchaço e gordura abdominal resistente.</div>
          </div>
        </div>
        <div class="check-row">
          <div class="check-box">✓</div>
          <div>
            <div class="check-title">Eixo 03 · Insulina</div>
            <div class="check-desc">Queda de energia após o almoço e vontade de doce às 15h.</div>
          </div>
        </div>
      </div>

      <div>
        <div class="cta-gold-btn">FAZER DIAGNÓSTICO GRATUITO (90s) <span>→</span></div>
        <div class="foot-note">100% online · Resultado imediato com plano prático para os próximos 7 dias</div>
      </div>
    </div>
  </body></html>`;

  // AD-E02: Erro no Café da Manhã / Cortisol (4:5 Feed — VSL)
  const adE02 = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"/><style>
    ${baseCss(1080, 1350)}
    .canvas { padding: 62px 70px 58px; }
    .headline {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 52px;
      line-height: 1.14;
      font-weight: 700;
      color: #2E111D;
      margin-top: 22px;
    }
    .compare-stack {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }
    .card-bad {
      background: #FFF1F0;
      border: 2px solid #E2B3B0;
      border-radius: 28px;
      padding: 28px 34px;
    }
    .card-good {
      background: #FFFFFF;
      border: 2.5px solid #C89F53;
      border-radius: 28px;
      padding: 30px 34px;
      box-shadow: 0 20px 44px rgba(46, 17, 29, 0.10);
    }
    .tag-bad {
      display: inline-block;
      background: #9E2A2B;
      color: #FFFFFF;
      font-size: 17px;
      font-weight: 800;
      letter-spacing: 0.1em;
      padding: 7px 16px;
      border-radius: 999px;
      text-transform: uppercase;
      margin-bottom: 14px;
    }
    .tag-good {
      display: inline-block;
      background: #2B6E4F;
      color: #FFFFFF;
      font-size: 17px;
      font-weight: 800;
      letter-spacing: 0.1em;
      padding: 7px 16px;
      border-radius: 999px;
      text-transform: uppercase;
      margin-bottom: 14px;
    }
    .card-h {
      font-size: 29px;
      font-weight: 800;
      color: #24181D;
      margin-bottom: 8px;
    }
    .card-p {
      font-size: 21px;
      line-height: 1.4;
      color: #54434A;
      font-weight: 500;
    }
    .foods-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-top: 22px;
    }
    .food-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      background: #FAF6F0;
      padding: 12px 10px 14px;
      border-radius: 18px;
      border: 1px solid rgba(200, 159, 83, 0.35);
    }
    .food-item img {
      width: 112px;
      height: 112px;
      object-fit: cover;
      border-radius: 14px;
    }
    .food-item span {
      font-size: 17px;
      font-weight: 700;
      color: #2E111D;
      text-align: center;
    }
    .foot-note {
      text-align: center;
      margin-top: 14px;
      font-size: 19px;
      color: #5D4B52;
      font-weight: 600;
    }
  </style></head><body>
    <div class="canvas theme-cream">
      <div>
        <div class="brand-bar">
          <div class="brand-left">
            <img src="${assets.compass}" alt="" />
            <span class="brand-name" style="color:#2E111D;">Protocolo Reiniciar 40+</span>
          </div>
          <span class="pill-plum">FISIOLOGIA 40+</span>
        </div>
        <h1 class="headline">O erro no café da manhã que dispara <span class="gold-deep">cortisol e inchaço</span> após os 40.</h1>
      </div>

      <div class="compare-stack">
        <div class="card-bad">
          <span class="tag-bad">✕ O PADRÃO QUE TRAVA O DIA</span>
          <div class="card-h">Café forte em jejum + pão branco ou jejum forçado</div>
          <div class="card-p">Eleva o cortisol logo cedo, provoca pico de glicose e dispara cansaço + vontade de doce no meio da tarde.</div>
        </div>

        <div class="card-good">
          <span class="tag-good">✓ O AJUSTE REINICIAR 40+</span>
          <div class="card-h">Ordem inteligente: proteína + gordura boa + fibras primeiro</div>
          <div class="card-p">Sinaliza segurança hormonal, estabiliza a insulina e devolve leveza sem passar fome:</div>
          <div class="foods-row">
            <div class="food-item"><img src="${assets.ovos}" alt=""/><span>Ovos</span></div>
            <div class="food-item"><img src="${assets.abacate}" alt=""/><span>Abacate</span></div>
            <div class="food-item"><img src="${assets.linhaca}" alt=""/><span>Linhaça</span></div>
            <div class="food-item"><img src="${assets.curcuma}" alt=""/><span>Cúrcuma</span></div>
          </div>
        </div>
      </div>

      <div>
        <div class="cta-plum-btn">CONHECER O CARDÁPIO DE 7 DIAS <span>→</span></div>
        <div class="foot-note">Rotina prática de 15 min/dia · Sem dieta radical · Acesso imediato</div>
      </div>
    </div>
  </body></html>`;

  // AD-E03: Vitrine Oferta App + Workbook R$ 17 (4:5 Feed — VSL & Remarketing)
  const adE03 = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"/><style>
    ${baseCss(1080, 1350)}
    .canvas { padding: 60px 68px 56px; }
    .headline {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 52px;
      line-height: 1.12;
      font-weight: 700;
      color: #FFF9F5;
      margin-top: 20px;
    }
    .showcase {
      display: grid;
      grid-template-columns: 420px 1fr;
      gap: 32px;
      align-items: center;
      background: rgba(255, 250, 246, 0.06);
      border: 1.5px solid rgba(229, 192, 123, 0.34);
      border-radius: 32px;
      padding: 30px;
    }
    .mockup-box {
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle, rgba(229,192,123,0.22), transparent 68%);
      border-radius: 24px;
      padding: 8px;
    }
    .mockup-box img {
      width: 390px;
      height: 550px;
      object-fit: contain;
      filter: drop-shadow(0 24px 36px rgba(0, 0, 0, 0.5));
    }
    .benefits {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .ben-card {
      background: rgba(255, 250, 246, 0.09);
      border: 1px solid rgba(229, 192, 123, 0.26);
      border-radius: 20px;
      padding: 18px 22px;
    }
    .ben-title {
      font-size: 22px;
      font-weight: 800;
      color: #F3DFB4;
      margin-bottom: 4px;
    }
    .ben-desc {
      font-size: 18px;
      line-height: 1.35;
      color: rgba(255, 245, 240, 0.86);
    }
    .price-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: rgba(229, 192, 123, 0.14);
      border: 1.5px solid rgba(229, 192, 123, 0.55);
      border-radius: 22px;
      padding: 20px 28px;
      margin-bottom: 18px;
    }
    .price-left {
      font-size: 21px;
      color: #FFF4EC;
      font-weight: 600;
    }
    .price-left strong {
      display: block;
      font-size: 32px;
      color: #F3DFB4;
      font-weight: 800;
      margin-top: 2px;
    }
    .price-badge {
      background: #2B6E4F;
      color: #FFFFFF;
      font-size: 18px;
      font-weight: 800;
      padding: 10px 18px;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
  </style></head><body>
    <div class="canvas theme-dark">
      <div>
        <div class="brand-bar">
          <div class="brand-left">
            <img src="${assets.compass}" alt="" />
            <span class="brand-name" style="color:#F3DFB4;">Protocolo Reiniciar 40+</span>
          </div>
          <span class="pill-gold">ACESSO IMEDIATO</span>
        </div>
        <h1 class="headline">Tudo organizado no seu celular para reiniciar <span class="gold-text">sono, leveza e energia.</span></h1>
      </div>

      <div class="showcase">
        <div class="mockup-box">
          <img src="${assets.mockup}" alt="Web App Protocolo Reiniciar 40+" />
        </div>
        <div class="benefits">
          <div class="ben-card">
            <div class="ben-title">✦ Cardápio Anti-Inflamatório 7 Dias</div>
            <div class="ben-desc">Pratos simples e lista de compras pronta para desinchar sem passar fome.</div>
          </div>
          <div class="ben-card">
            <div class="ben-title">✦ Ritual do Sono Reparador</div>
            <div class="ben-desc">Passo a passo noturno de 20 min para desligar a mente acelerada.</div>
          </div>
          <div class="ben-card">
            <div class="ben-title">✦ Movimentos de 15 Min em Casa</div>
            <div class="ben-desc">Treinos regenerativos que ativam o metabolismo sem disparar cortisol.</div>
          </div>
          <div class="ben-card">
            <div class="ben-title">✦ Web App + Workbook PDF</div>
            <div class="ben-desc">Checklist diário interativo para acompanhar sua evolução.</div>
          </div>
        </div>
      </div>

      <div>
        <div class="price-strip">
          <div class="price-left">
            Condição de Lançamento (ou Workbook R$ 8)
            <strong>Plano VIP Completo · R$ 17</strong>
          </div>
          <span class="price-badge">✓ Garantia 7 dias</span>
        </div>
        <div class="cta-gold-btn">LIBERAR MEU ACESSO AGORA <span>→</span></div>
      </div>
    </div>
  </body></html>`;

  return [
    { id: 'AD-E01-quiz-3-eixos', html: adE01 },
    { id: 'AD-E02-erro-cafe-cortisol', html: adE02 },
    { id: 'AD-E03-vitrine-app-r17', html: adE03 },
  ];
}

// Helper for native 9:16 video ad frames with strict Meta Reels/Stories safe zones:
// Top safe: 185px | Bottom safe: 315px | Left: 72px | Right: 120px (clears Reels action icons)
function wrap916(theme, brandText, badgeText, innerHtml, bottomHint) {
  const isDark = theme === 'dark';
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"/><style>
    ${baseCss(1080, 1920)}
    .canvas {
      padding: 185px 115px 315px 76px;
      justify-content: space-between;
    }
    .v-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .v-brand {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 26px;
      font-weight: 700;
      color: ${isDark ? '#F3DFB4' : '#2E111D'};
    }
    .v-badge {
      padding: 10px 20px;
      border-radius: 999px;
      background: ${isDark ? 'rgba(229,192,123,0.18)' : 'rgba(46,17,29,0.10)'};
      border: 1.5px solid ${isDark ? 'rgba(229,192,123,0.55)' : 'rgba(46,17,29,0.22)'};
      color: ${isDark ? '#F3DFB4' : '#4A1D2F'};
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .v-body {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 28px;
      flex: 1;
      padding: 28px 0;
    }
    .v-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 66px;
      line-height: 1.12;
      font-weight: 700;
      color: ${isDark ? '#FFF9F5' : '#2E111D'};
    }
    .v-sub {
      font-size: 31px;
      line-height: 1.38;
      color: ${isDark ? 'rgba(255,245,240,0.88)' : '#4A3A40'};
      font-weight: 500;
    }
    .v-hint {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 22px 28px;
      border-radius: 20px;
      background: ${isDark ? 'linear-gradient(135deg,#F2D69B,#DFB363)' : 'linear-gradient(135deg,#3A1525,#240B16)'};
      color: ${isDark ? '#210B14' : '#F3DFB4'};
      font-size: 25px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      box-shadow: 0 18px 40px rgba(0,0,0,0.28);
    }
    .clock-hero {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 168px;
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1;
      color: #E5C07B;
      text-shadow: 0 16px 46px rgba(229,192,123,0.32);
    }
    .clock-label {
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: rgba(255,240,232,0.68);
      margin-bottom: -14px;
    }
    .photo-card {
      width: 100%;
      height: 410px;
      border-radius: 28px;
      overflow: hidden;
      border: 2px solid rgba(229,192,123,0.45);
      box-shadow: 0 24px 50px rgba(0,0,0,0.36);
    }
    .photo-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 20%;
    }
    .stat-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    .stat-box {
      padding: 28px 26px;
      border-radius: 24px;
      background: rgba(255,250,246,0.09);
      border: 1.5px solid rgba(229,192,123,0.35);
    }
    .stat-k {
      font-size: 19px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #E5C07B;
      margin-bottom: 8px;
    }
    .stat-v {
      font-size: 30px;
      font-weight: 800;
      color: #FFF9F5;
      line-height: 1.2;
    }
    .glass-list {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .glass-item {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 24px 26px;
      border-radius: 22px;
      background: ${isDark ? 'rgba(255,250,246,0.10)' : '#FFFFFF'};
      border: 1.5px solid ${isDark ? 'rgba(229,192,123,0.32)' : 'rgba(74,29,47,0.14)'};
      box-shadow: ${isDark ? 'none' : '0 14px 30px rgba(46,17,29,0.08)'};
    }
    .glass-num {
      flex: 0 0 58px;
      height: 58px;
      border-radius: 16px;
      background: linear-gradient(135deg,#F2D69B,#DFB363);
      color: #210B14;
      font-size: 26px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .glass-text {
      font-size: 27px;
      font-weight: 700;
      line-height: 1.28;
      color: ${isDark ? '#FFF9F5' : '#2E111D'};
    }
    .mockup-hero {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 12px;
    }
    .mockup-hero img {
      height: 540px;
      object-fit: contain;
      filter: drop-shadow(0 28px 46px rgba(0,0,0,0.48));
    }
    .foods-grid-6 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }
    .fg-item {
      background: #FFFFFF;
      border-radius: 20px;
      padding: 12px;
      text-align: center;
      border: 1.5px solid rgba(200,159,83,0.4);
      box-shadow: 0 12px 26px rgba(46,17,29,0.08);
    }
    .fg-item img {
      width: 100%;
      height: 168px;
      object-fit: cover;
      border-radius: 14px;
      margin-bottom: 10px;
    }
    .fg-item span {
      font-size: 21px;
      font-weight: 800;
      color: #2E111D;
    }
    .compare-box-bad {
      background: #FFF0EE;
      border: 2px solid #DFA9A5;
      border-radius: 24px;
      padding: 28px 30px;
    }
    .compare-box-good {
      background: #EEF8F2;
      border: 2px solid #59A37E;
      border-radius: 24px;
      padding: 28px 30px;
    }
  </style></head><body>
    <div class="canvas theme-${theme}">
      <div class="v-top">
        <span class="v-brand">${brandText}</span>
        <span class="v-badge">${badgeText}</span>
      </div>
      <div class="v-body">${innerHtml}</div>
      <div class="v-hint">${bottomHint}</div>
    </div>
  </body></html>`;
}

function buildVideoAds(assets) {
  return [
    {
      id: 'AD-V01-sono-3h-quiz',
      funil: 'QUIZ',
      scenes: [
        {
          narration: 'Acordar às três da manhã depois dos quarenta não é só estresse nem falta de cansaço.',
          html: wrap916(
            'dark',
            'Protocolo Reiniciar 40+',
            'ALERTA DO SONO 40+',
            `
              <div class="clock-label">MADRUGADA · MENTE ACELERADA</div>
              <div class="clock-hero">03:14</div>
              <h1 class="v-title">Acordar às 3h da manhã depois dos 40 <span class="gold-text">não é "só estresse".</span></h1>
              <p class="v-sub">Mesmo indo dormir cedo, o corpo desperta em alerta no meio da noite.</p>
            `,
            'ENTENDA O MOTIVO REAL →'
          ),
        },
        {
          narration: 'A partir dos quarenta, a progesterona, seu freio calmante natural, cai primeiro. O cortisol dispara de madrugada e você já acorda esgotada.',
          html: wrap916(
            'dark',
            'Protocolo Reiniciar 40+',
            'O MECANISMO HORMONAL',
            `
              <div class="photo-card"><img src="${assets.img2}" alt=""/></div>
              <h2 class="v-title" style="font-size:54px;">Seu freio calmante natural <span class="gold-text">cai primeiro.</span></h2>
              <div class="stat-row">
                <div class="stat-box">
                  <div class="stat-k">PROGESTERONA ↓</div>
                  <div class="stat-v">Sono fica leve e fragmentado</div>
                </div>
                <div class="stat-box">
                  <div class="stat-k">CORTISOL ↑</div>
                  <div class="stat-v">Mente dispara de madrugada</div>
                </div>
              </div>
            `,
            'EXISTE UM AJUSTE SIMPLES →'
          ),
        },
        {
          narration: 'Mas existe um protocolo simples de rotina guiada que ajuda a acalmar esse ciclo já na primeira semana, sem remédios nem dietas malucas.',
          html: wrap916(
            'cream',
            'Protocolo Reiniciar 40+',
            'ROTINA GUIADA · 15 MIN/DIA',
            `
              <h2 class="v-title" style="font-size:56px;">Acalme o eixo hormonal em <span class="gold-deep">3 pilares simples:</span></h2>
              <div class="glass-list">
                <div class="glass-item">
                  <div class="glass-num">01</div>
                  <div class="glass-text">Ritual circadiano noturno de 20 min para sono profundo</div>
                </div>
                <div class="glass-item">
                  <div class="glass-num">02</div>
                  <div class="glass-text">Cardápio anti-inflamatório de 7 dias sem passar fome</div>
                </div>
                <div class="glass-item">
                  <div class="glass-num">03</div>
                  <div class="glass-text">Movimentos regenerativos de 15 min em casa</div>
                </div>
              </div>
            `,
            'DESCUBRA SEU PERFIL GRÁTIS →'
          ),
        },
        {
          narration: 'Toque em Saiba Mais aqui embaixo e faça o Diagnóstico Gratuito de noventa segundos para descobrir qual eixo hormonal está ativo hoje.',
          html: wrap916(
            'dark',
            'Protocolo Reiniciar 40+',
            'DIAGNÓSTICO GRATUITO',
            `
              <div class="mockup-hero"><img src="${assets.mockup}" alt=""/></div>
              <h2 class="v-title" style="font-size:54px;text-align:center;">Descubra seu perfil hormonal em <span class="gold-text">90 segundos.</span></h2>
              <p class="v-sub" style="text-align:center;font-size:28px;">Progesterona, Cortisol ou Insulina? Veja seu resultado imediato e seu plano de 7 dias.</p>
            `,
            'TOQUE EM SAIBA MAIS AQUI EMBAIXO ↓'
          ),
        },
      ],
    },
    {
      id: 'AD-V02-cortisol-metabolismo-vsl',
      funil: 'VSL',
      scenes: [
        {
          narration: 'Se você come cada vez menos depois dos quarenta e mesmo assim sente inchaço e cansaço, preste atenção nisso.',
          html: wrap916(
            'cream',
            'Protocolo Reiniciar 40+',
            'METABOLISMO 40+',
            `
              <h1 class="v-title" style="font-size:64px;">Por que <span class="gold-deep">comer menos</span> depois dos 40 trava o metabolismo e aumenta o inchaço.</h1>
              <div class="photo-card" style="height:430px;border-color:rgba(74,29,47,0.22);"><img src="${assets.img5}" alt=""/></div>
              <p class="v-sub">O problema não é falta de esforço. É biologia hormonal.</p>
            `,
            'VEJA O QUE ACONTECE NO CORPO →'
          ),
        },
        {
          narration: 'Cortar calorias demais eleva o cortisol. E com o cortisol alto, o corpo feminino entra em modo de defesa, protegendo energia no abdômen.',
          html: wrap916(
            'cream',
            'Protocolo Reiniciar 40+',
            'DIETA × SINALIZAÇÃO',
            `
              <h2 class="v-title" style="font-size:54px;">Restrição severa dispara o <span class="gold-deep">modo de defesa.</span></h2>
              <div class="compare-box-bad">
                <div style="font-size:20px;font-weight:800;color:#9E2A2B;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">✕ CORTAR CALORIAS DEMAIS</div>
                <div style="font-size:30px;font-weight:800;color:#24181D;line-height:1.25;">Eleva cortisol, piora o sono e trava a gordura abdominal.</div>
              </div>
              <div class="compare-box-good">
                <div style="font-size:20px;font-weight:800;color:#1F5B3F;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">✓ SINALIZAÇÃO HORMONAL 40+</div>
                <div style="font-size:30px;font-weight:800;color:#24181D;line-height:1.25;">Acalma o cortisol, desincha e reativa sua energia natural.</div>
              </div>
            `,
            'COMO APLICAR EM 7 DIAS →'
          ),
        },
        {
          narration: 'A saída não é passar fome, é sinalizar segurança hormonal com os alimentos certos, sono reparador e quinze minutos de movimento leve em casa.',
          html: wrap916(
            'cream',
            'Protocolo Reiniciar 40+',
            'CARDÁPIO ANTI-INFLAMATÓRIO',
            `
              <h2 class="v-title" style="font-size:52px;">Comida de verdade que <span class="gold-deep">desincha</span> sem restrição radical:</h2>
              <div class="foods-grid-6">
                <div class="fg-item"><img src="${assets.salmao}" alt=""/><span>Salmão</span></div>
                <div class="fg-item"><img src="${assets.ovos}" alt=""/><span>Ovos</span></div>
                <div class="fg-item"><img src="${assets.abacate}" alt=""/><span>Abacate</span></div>
                <div class="fg-item"><img src="${assets.brocolis}" alt=""/><span>Brócolis</span></div>
                <div class="fg-item"><img src="${assets.curcuma}" alt=""/><span>Cúrcuma</span></div>
                <div class="fg-item"><img src="${assets.linhaca}" alt=""/><span>Linhaça</span></div>
              </div>
              <p class="v-sub" style="font-size:26px;">+ Cardápio pronto de 7 dias + 15 min de movimento leve em casa.</p>
            `,
            'CONHEÇA O MÉTODO COMPLETO →'
          ),
        },
        {
          narration: 'Toque em Saiba Mais agora para assistir à apresentação rápida e conhecer o Protocolo Reiniciar Quarenta Mais por dentro.',
          html: wrap916(
            'dark',
            'Protocolo Reiniciar 40+',
            'CONDIÇÃO DE LANÇAMENTO',
            `
              <div class="mockup-hero"><img src="${assets.mockup}" alt=""/></div>
              <h2 class="v-title" style="font-size:52px;text-align:center;">Protocolo Reiniciar 40+ <span class="gold-text">no seu celular.</span></h2>
              <p class="v-sub" style="text-align:center;font-size:28px;">Workbook PDF por R$ 8 ou Web App VIP Completo por <strong style="color:#E5C07B;">R$ 17</strong> · Garantia 7 dias.</p>
            `,
            'TOQUE EM SAIBA MAIS AGORA ↓'
          ),
        },
      ],
    },
    {
      id: 'AD-V03-3-sinais-app-quiz',
      funil: 'QUIZ',
      scenes: [
        {
          narration: 'Três sinais silenciosos de que seus hormônios entraram em desequilíbrio depois dos quarenta.',
          html: wrap916(
            'dark',
            'Protocolo Reiniciar 40+',
            'AUTOAVALIAÇÃO 40+',
            `
              <div class="pill-gold" style="align-self:flex-start;">FAÇA O TESTE MENTAL</div>
              <h1 class="v-title" style="font-size:68px;"><span class="gold-text">3 sinais silenciosos</span> de desequilíbrio hormonal depois dos 40.</h1>
              <p class="v-sub">Conte com quantos você se identifica hoje — a resposta explica muita coisa.</p>
            `,
            'CONFIRA OS 3 SINAIS →'
          ),
        },
        {
          narration: 'Primeiro: dormir sete horas e já acordar cansada. Segundo: inchaço e vontade forte de doce à tarde. Terceiro: mente nebulosa e roupas apertando na cintura.',
          html: wrap916(
            'dark',
            'Protocolo Reiniciar 40+',
            'OS 3 SINAIS CLÁSSICOS',
            `
              <h2 class="v-title" style="font-size:52px;">Quantos destes acontecem na <span class="gold-text">sua semana?</span></h2>
              <div class="glass-list">
                <div class="glass-item">
                  <div class="glass-num">01</div>
                  <div class="glass-text">Dormir 7–8h e já acordar cansada ou acordar às 3h</div>
                </div>
                <div class="glass-item">
                  <div class="glass-num">02</div>
                  <div class="glass-text">Inchaço constante e vontade forte de doce às 15h</div>
                </div>
                <div class="glass-item">
                  <div class="glass-num">03</div>
                  <div class="glass-text">Névoa mental e roupas apertando na cintura</div>
                </div>
              </div>
            `,
            'SE MARCOU 2 OU MAIS →'
          ),
        },
        {
          narration: 'Se você se identificou com dois ou mais, nós criamos um Diagnóstico Gratuito de noventa segundos que mostra exatamente por onde começar no Protocolo Reiniciar Quarenta Mais.',
          html: wrap916(
            'dark',
            'Protocolo Reiniciar 40+',
            'POR DENTRO DO PROTOCOLO',
            `
              <div class="mockup-hero"><img src="${assets.mockup}" alt=""/></div>
              <h2 class="v-title" style="font-size:50px;text-align:center;">Seu plano guiado passo a passo em <span class="gold-text">15 min por dia.</span></h2>
              <p class="v-sub" style="text-align:center;font-size:26px;">Cardápio 7 Dias · Ritual do Sono · Treinos Regenerativos · Checklist</p>
            `,
            'FAÇA O DIAGNÓSTICO DE 90s →'
          ),
        },
        {
          narration: 'Toque em Saiba Mais aqui embaixo, descubra seu perfil hormonal em noventa segundos e receba seu plano guiado.',
          html: wrap916(
            'cream',
            'Protocolo Reiniciar 40+',
            'RESULTADO IMEDIATO',
            `
              <div class="pill-plum" style="align-self:flex-start;">100% ONLINE · GRATUITO</div>
              <h2 class="v-title" style="font-size:60px;">Descubra seu eixo hormonal em <span class="gold-deep">90 segundos.</span></h2>
              <div class="glass-list">
                <div class="glass-item">
                  <div class="glass-num">✓</div>
                  <div class="glass-text">Diagnóstico gratuito personalizado na hora</div>
                </div>
                <div class="glass-item">
                  <div class="glass-num">✓</div>
                  <div class="glass-text">Acesso opcional ao App VIP completo por R$ 17</div>
                </div>
              </div>
            `,
            'TOQUE EM SAIBA MAIS AQUI EMBAIXO ↓'
          ),
        },
      ],
    },
  ];
}

async function compileVideoAd(ffmpegPath, chromePath, ad) {
  const workDir = path.join(FRAMES_DIR, ad.id);
  fs.mkdirSync(workDir, { recursive: true });
  const fps = 25;
  const clipPaths = [];

  for (let i = 0; i < ad.scenes.length; i++) {
    const sc = ad.scenes[i];
    const pngPath = path.join(workDir, `scene-0${i + 1}.png`);
    const mp3Path = path.join(workDir, `scene-0${i + 1}.mp3`);
    const clipPath = path.join(workDir, `clip-0${i + 1}.mp4`);

    screenshotHtml(chromePath, sc.html, pngPath, 1080, 1920);
    await generateSpeechMp3(sc.narration, mp3Path);
    const dur = Math.max(3.6, Number((getAudioDurationSec(ffmpegPath, mp3Path) + 0.45).toFixed(2)));
    const totalFrames = Math.ceil(dur * fps);
    const zoomDir = i % 2 === 0 ? 'in' : 'out';
    const zoomExpr =
      zoomDir === 'in'
        ? `1+0.045*(on/${totalFrames})`
        : `1.045-0.045*(on/${totalFrames})`;

    const vf =
      `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,` +
      `zoompan=z='${zoomExpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${totalFrames}:s=1080x1920:fps=${fps},` +
      `format=yuv420p`;

    execFileSync(
      ffmpegPath,
      [
        '-y',
        '-loop', '1',
        '-i', pngPath,
        '-i', mp3Path,
        '-vf', vf,
        '-af', `apad=whole_dur=${dur}`,
        '-t', String(dur),
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '21',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-ar', '44100',
        '-ac', '2',
        '-shortest',
        clipPath,
      ],
      { stdio: 'pipe' }
    );
    clipPaths.push(clipPath);
  }

  const concatList = path.join(workDir, 'concat.txt');
  fs.writeFileSync(
    concatList,
    clipPaths.map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'),
    'utf8'
  );

  const outMp4 = path.join(OUT_DIR, `${ad.id}.mp4`);
  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', concatList,
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '21',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      outMp4,
    ],
    { stdio: 'pipe' }
  );

  const sizeMb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`✓ Vídeo gerado: ${ad.id}.mp4 (${sizeMb} MB)`);
  return outMp4;
}

function buildManifest() {
  const UTM = 'utm_source=meta&utm_medium=cpc&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}';
  const URL_QUIZ = `https://protocoloreiniciar40plus.web.app/quiz?${UTM}`;
  const URL_VSL = `https://protocoloreiniciar40plus.web.app/vsl?${UTM}`;

  const COPY_QUIZ = {
    primaryText:
      'Depois dos 40, muitas mulheres continuam fazendo tudo "certo" — dormem cedo, tentam comer leve, evitam exageros — e mesmo assim acordam cansadas, inchadas ou despertam às 3h da manhã com a mente acelerada.\n\nNa maioria das vezes, não é falta de disciplina: é o desalinhamento silencioso entre Progesterona, Cortisol e Insulina.\n\nPreparamos um Diagnóstico Hormonal 40+ Gratuito que leva menos de 90 segundos e identifica qual desses 3 eixos está pedindo atenção primeiro — já com um plano prático de rotina para os próximos 7 dias.\n\n👇 Toque em Saiba mais para fazer seu diagnóstico gratuito agora.',
    headline: 'Diagnóstico Hormonal 40+ Gratuito (90s)',
    description: 'Descubra qual dos 3 eixos está drenando sua energia',
    callToAction: 'LEARN_MORE',
    ctaLabelPt: 'Saiba mais',
  };

  const COPY_VSL = {
    primaryText:
      'Dietas restritivas depois dos 40 costumam gerar o efeito contrário: elevam o cortisol, pioram a qualidade do sono e aumentam a retenção.\n\nO Protocolo Reiniciar 40+ foi desenhado para a biologia real da mulher 40+: uma rotina guiada de 15 minutos por dia com cardápio anti-inflamatório de 7 dias, ritual circadiano do sono e movimentos regenerativos em casa — sem academia e sem passar fome.\n\n✨ Acesso ao Workbook + Web App completo a partir de R$ 8 (ou versão VIP completa por R$ 17).\n\n👇 Toque em Saiba mais para assistir à apresentação e conhecer o método por dentro.',
    headline: 'Protocolo Reiniciar 40+ · Rotina Guiada',
    description: 'Sono profundo, leveza e energia em 15 min/dia',
    callToAction: 'LEARN_MORE',
    ctaLabelPt: 'Saiba mais',
  };

  const COPY_OFERTA = {
    primaryText:
      'Se você busca uma rotina clara e prática para dormir melhor, desinchar e recuperar sua energia depois dos 40, o Protocolo Reiniciar 40+ está liberado na condição especial de lançamento:\n\n✅ Web App interativo + Workbook completo\n✅ Cardápio anti-inflamatório prático de 7 dias\n✅ Ritual noturno para noites de sono reparador\n✅ Movimentos regenerativos de 10–15 min em casa\n✅ Garantia incondicional de 7 dias\n\nTudo isso por R$ 17 no Plano VIP Completo (ou R$ 8 no Workbook básico), com acesso imediato no celular.\n\n👇 Toque em Comprar agora para liberar seu acesso hoje.',
    headline: 'Libere seu acesso ao Protocolo 40+ (R$ 17)',
    description: 'Acesso imediato no celular · Garantia 7 dias',
    callToAction: 'SHOP_NOW',
    ctaLabelPt: 'Comprar agora',
  };

  return {
    generatedAt: new Date().toISOString(),
    campaignName: '[R40+] FASE 1 · TESTE ABO · QUIZ vs VSL',
    pixelId: '1882575883121552',
    igUserId: '17841480710520322',
    targeting: {
      countries: ['BR'],
      genders: [2], // 2 = Feminino na Meta Marketing API
      ageMin: 40,
      ageMax: 58,
      locales: [31], // Português (Brasil)
    },
    adSets: [
      {
        id: 'ADSET-01-QUIZ',
        name: '[FUNIL A · QUIZ] Aberto M 40-58 BR',
        destinationUrl: URL_QUIZ,
        ads: [
          {
            id: 'AD-V01',
            name: 'AD-V01 · Video 9:16 · Sono 3h (Quiz)',
            type: 'video',
            file: 'marketing/anuncios-fase1/AD-V01-sono-3h-quiz.mp4',
            thumbnail: 'marketing/anuncios-fase1/frames/AD-V01-sono-3h-quiz/scene-01.png',
            destinationUrl: URL_QUIZ,
            ...COPY_QUIZ,
          },
          {
            id: 'AD-V03',
            name: 'AD-V03 · Video 9:16 · 3 Sinais + App (Quiz)',
            type: 'video',
            file: 'marketing/anuncios-fase1/AD-V03-3-sinais-app-quiz.mp4',
            thumbnail: 'marketing/anuncios-fase1/frames/AD-V03-3-sinais-app-quiz/scene-01.png',
            destinationUrl: URL_QUIZ,
            ...COPY_QUIZ,
          },
          {
            id: 'AD-E01',
            name: 'AD-E01 · Estatico 4:5 · Checklist 3 Eixos (Quiz)',
            type: 'image',
            file: 'marketing/anuncios-fase1/AD-E01-quiz-3-eixos.jpg',
            destinationUrl: URL_QUIZ,
            ...COPY_QUIZ,
          },
        ],
      },
      {
        id: 'ADSET-02-VSL',
        name: '[FUNIL B · VSL] Aberto M 40-58 BR',
        destinationUrl: URL_VSL,
        ads: [
          {
            id: 'AD-V02',
            name: 'AD-V02 · Video 9:16 · Cortisol Metabolismo (VSL)',
            type: 'video',
            file: 'marketing/anuncios-fase1/AD-V02-cortisol-metabolismo-vsl.mp4',
            thumbnail: 'marketing/anuncios-fase1/frames/AD-V02-cortisol-metabolismo-vsl/scene-01.png',
            destinationUrl: URL_VSL,
            ...COPY_VSL,
          },
          {
            id: 'AD-E02',
            name: 'AD-E02 · Estatico 4:5 · Erro Cafe Cortisol (VSL)',
            type: 'image',
            file: 'marketing/anuncios-fase1/AD-E02-erro-cafe-cortisol.jpg',
            destinationUrl: URL_VSL,
            ...COPY_VSL,
          },
          {
            id: 'AD-E03',
            name: 'AD-E03 · Estatico 4:5 · Vitrine App R$17 (VSL)',
            type: 'image',
            file: 'marketing/anuncios-fase1/AD-E03-vitrine-app-r17.jpg',
            destinationUrl: URL_VSL,
            ...COPY_OFERTA,
          },
        ],
      },
    ],
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });

  const chromePath = findChromePath();
  const ffmpegPath = resolveFfmpegPath();

  const assets = {
    compass: dataUri('web/mulher40mais/favicon.svg'),
    mockup: dataUri('web/mulher40mais/images/mockup_webapp_real.webp'),
    img2: dataUri('web/mulher40mais/images/img_2.jpg'),
    img5: dataUri('web/mulher40mais/images/img_5.jpg'),
    ovos: dataUri('web/assets/foods/04_ovos.jpg'),
    abacate: dataUri('web/assets/foods/10_abacate.jpg'),
    linhaca: dataUri('web/assets/foods/01_linhaca.jpg'),
    curcuma: dataUri('web/assets/foods/05_curcuma.jpg'),
    salmao: dataUri('web/assets/foods/02_salmao.jpg'),
    brocolis: dataUri('web/assets/foods/03_brocolis.jpg'),
  };

  console.log('1/3 Gerando 3 artes estáticas 4:5 (1080x1350)...');
  const staticAds = buildStaticAds(assets);
  for (const ad of staticAds) {
    const pngPath = path.join(OUT_DIR, `${ad.id}.png`);
    const jpgPath = path.join(OUT_DIR, `${ad.id}.jpg`);
    screenshotHtml(chromePath, ad.html, pngPath, 1080, 1350);
    convertPngToJpg(ffmpegPath, pngPath, jpgPath);
    console.log(`✓ Arte estática gerada: ${ad.id}.png + .jpg`);
  }

  console.log('\n2/3 Renderizando 3 vídeos nativos 9:16 (1080x1920 MP4 + narração neural)...');
  const videoAds = buildVideoAds(assets);
  for (const ad of videoAds) {
    await compileVideoAd(ffmpegPath, chromePath, ad);
  }

  console.log('\n3/3 Salvando manifesto-anuncios.json...');
  const manifest = buildManifest();
  fs.writeFileSync(
    path.join(OUT_DIR, 'manifesto-anuncios.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );
  console.log('✅ Pacote de 6 criativos Meta Ads Fase 1 concluído em marketing/anuncios-fase1/!');
}

main().catch((err) => {
  console.error('❌ Erro ao gerar anúncios:', err);
  process.exit(1);
});
