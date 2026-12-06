/**
 * Gerador do Kit de Fundação do Perfil Instagram — Protocolo Reiniciar 40+ (@protocoloreiniciar40mais)
 * Gera em alta resolução (Chrome Headless + SVG vetorial + Playfair Display & Plus Jakarta Sans):
 *   - 2 opções de Foto de Perfil 1080x1080 (seguras para recorte circular e leitura em miniatura)
 *   - 4 Capas de Destaques 1080x1920 (ícones vetoriais dourados centralizados)
 *   - 4 Stories editoriais 1080x1920 prontos para fixar dentro de cada Destaque
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'marketing', 'kit-perfil');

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
  throw new Error('Chrome ou Edge não encontrado.');
}

function loadDataUri(relPath, mime) {
  const abs = path.resolve(ROOT_DIR, relPath);
  if (!fs.existsSync(abs)) return '';
  return `data:${mime};base64,${fs.readFileSync(abs).toString('base64')}`;
}

function renderToPng(chromePath, html, outPath, width, height, tmpDir, name) {
  const htmlPath = path.join(tmpDir, `${name}.html`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  execFileSync(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--virtual-time-budget=5000',
      `--window-size=${width},${height}`,
      '--force-device-scale-factor=1',
      `--screenshot=${outPath}`,
      fileUrl,
    ],
    { stdio: 'pipe' }
  );
  console.log(`   ✅ ${path.basename(outPath)} (${width}x${height})`);
}

const FONT_HEAD = `
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
`;

const COMPASS_SVG = `
<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gGold" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F6EBC0"/>
      <stop offset="50%" stop-color="#E5C07B"/>
      <stop offset="100%" stop-color="#C6994B"/>
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="54" stroke="url(#gGold)" stroke-width="2.5"/>
  <circle cx="60" cy="60" r="45" stroke="url(#gGold)" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.75"/>
  <polygon points="60,12 67,52 60,47" fill="#F3E5AB"/>
  <polygon points="60,12 53,52 60,47" fill="#DFB76C"/>
  <polygon points="60,108 67,68 60,73" fill="#C6994B"/>
  <polygon points="60,108 53,68 60,73" fill="#9D6B7D"/>
  <polygon points="12,60 52,53 47,60" fill="#DFB76C"/>
  <polygon points="12,60 52,67 47,60" fill="#E5C07B"/>
  <polygon points="108,60 68,53 73,60" fill="#F3E5AB"/>
  <polygon points="108,60 68,67 73,60" fill="#C6994B"/>
  <circle cx="60" cy="60" r="7.5" fill="url(#gGold)" stroke="#2E111D" stroke-width="2.5"/>
  <circle cx="60" cy="60" r="2.5" fill="#2E111D"/>
</svg>
`;

function profileOptionAHtml() {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/>${FONT_HEAD}
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{
      width:1080px;height:1080px;overflow:hidden;
      background: radial-gradient(circle at 50% 38%, #4A1D2F 0%, #2E111D 52%, #19070F 100%);
      display:flex;align-items:center;justify-content:center;
      font-family:'Plus Jakarta Sans',sans-serif;
    }
    .ring-outer{
      width:870px;height:870px;border-radius:999px;
      border:4px solid rgba(229,192,123,0.78);
      display:flex;align-items:center;justify-content:center;
      box-shadow: 0 0 90px rgba(229,192,123,0.16), inset 0 0 60px rgba(229,192,123,0.08);
      position:relative;
    }
    .ring-inner{
      width:816px;height:816px;border-radius:999px;
      border:2px dashed rgba(243,229,171,0.36);
      display:flex;flex-direction:column;align-items:center;justify-content:center;
      gap:22px;padding:40px;
    }
    .mini-compass{width:116px;height:116px;margin-bottom:-6px;}
    .monogram{
      font-family:'Playfair Display',Georgia,serif;
      font-size:245px;font-weight:700;line-height:0.95;letter-spacing:-0.03em;
      background: linear-gradient(135deg, #FFF6D6 0%, #E5C07B 48%, #C6994B 100%);
      -webkit-background-clip:text;-webkit-text-fill-color:transparent;
      filter: drop-shadow(0 12px 26px rgba(0,0,0,0.45));
    }
    .monogram .plus{
      font-style:italic;font-weight:600;font-size:190px;vertical-align:top;margin-left:4px;
    }
    .divider{
      width:240px;height:2px;
      background: linear-gradient(90deg, transparent, #E5C07B, transparent);
    }
    .sub{
      font-size:31px;font-weight:700;letter-spacing:0.32em;
      color:#F3E5AB;text-transform:uppercase;text-align:center;
      margin-left:0.32em;
    }
  </style></head><body>
    <div class="ring-outer">
      <div class="ring-inner">
        <div class="mini-compass">${COMPASS_SVG}</div>
        <div class="monogram">R40<span class="plus">+</span></div>
        <div class="divider"></div>
        <div class="sub">PROTOCOLO REINICIAR</div>
      </div>
    </div>
  </body></html>`;
}

function profileOptionBHtml() {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/>${FONT_HEAD}
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{
      width:1080px;height:1080px;overflow:hidden;
      background: radial-gradient(circle at 50% 45%, #FFF8F8 0%, #F5EDE2 72%, #EBDCC9 100%);
      display:flex;align-items:center;justify-content:center;
      font-family:'Plus Jakarta Sans',sans-serif;
    }
    .seal{
      width:860px;height:860px;border-radius:999px;
      background: linear-gradient(155deg, #351321 0%, #240B15 100%);
      border:8px solid #E5C07B;
      box-shadow: 0 24px 65px rgba(46,17,29,0.28);
      display:flex;flex-direction:column;align-items:center;justify-content:center;
      gap:24px;position:relative;
    }
    .seal::after{
      content:'';position:absolute;inset:20px;border-radius:999px;
      border:2px solid rgba(243,229,171,0.34);
    }
    .compass{width:270px;height:270px;}
    .title{
      font-family:'Playfair Display',Georgia,serif;
      font-size:108px;font-weight:700;line-height:1;letter-spacing:-0.015em;
      color:#FFF8F8;
    }
    .title em{
      font-style:italic;color:#E5C07B;font-weight:600;
    }
    .tag{
      font-size:28px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;
      color:#F3E5AB;margin-left:0.28em;
    }
  </style></head><body>
    <div class="seal">
      <div class="compass">${COMPASS_SVG}</div>
      <div class="title">Reiniciar <em>40+</em></div>
      <div class="tag">PROTOCOLO HORMONAL</div>
    </div>
  </body></html>`;
}

function highlightCoverHtml(iconSvg, label) {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/>${FONT_HEAD}
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{
      width:1080px;height:1920px;overflow:hidden;
      background: radial-gradient(circle at 50% 50%, #4A1D2F 0%, #2E111D 48%, #1A0710 100%);
      display:flex;flex-direction:column;align-items:center;justify-content:center;
      font-family:'Plus Jakarta Sans',sans-serif;
    }
    .circle-safe{
      width:680px;height:680px;border-radius:999px;
      background: radial-gradient(circle at 50% 40%, rgba(229,192,123,0.16), rgba(46,17,29,0.2) 68%);
      border:4px solid rgba(229,192,123,0.75);
      display:flex;align-items:center;justify-content:center;
      position:relative;
      box-shadow: 0 0 110px rgba(229,192,123,0.18);
    }
    .circle-safe::after{
      content:'';position:absolute;inset:24px;border-radius:999px;
      border:2px dashed rgba(243,229,171,0.34);
    }
    .icon-box{width:300px;height:300px;display:flex;align-items:center;justify-content:center;}
    .icon-box svg{width:100%;height:100%;}
    .hint{
      position:absolute;bottom:140px;
      font-size:28px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;
      color:rgba(243,229,171,0.45);
    }
  </style></head><body>
    <div class="circle-safe"><div class="icon-box">${iconSvg}</div></div>
    <div class="hint">${label}</div>
  </body></html>`;
}

const ICONS = {
  comeceAqui: COMPASS_SVG,
  quiz90s: `
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g1" x1="15" y1="15" x2="105" y2="105" gradientUnits="userSpaceOnUse"><stop stop-color="#F6EBC0"/><stop offset="1" stop-color="#C6994B"/></linearGradient></defs>
    <rect x="24" y="16" width="72" height="88" rx="14" stroke="url(#g1)" stroke-width="4"/>
    <path d="M44 16V12C44 9.8 45.8 8 48 8H72C74.2 8 76 9.8 76 12V16" stroke="url(#g1)" stroke-width="4" stroke-linecap="round"/>
    <path d="M38 46L44 52L55 40" stroke="#F3E5AB" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="63" y1="46" x2="82" y2="46" stroke="url(#g1)" stroke-width="4" stroke-linecap="round"/>
    <path d="M38 68L44 74L55 62" stroke="#F3E5AB" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="63" y1="68" x2="82" y2="68" stroke="url(#g1)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="46" cy="88" r="3.5" fill="#E5C07B"/>
    <line x1="63" y1="88" x2="78" y2="88" stroke="url(#g1)" stroke-width="4" stroke-linecap="round"/>
  </svg>`,
  porDentro: `
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g2" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse"><stop stop-color="#F6EBC0"/><stop offset="1" stop-color="#C6994B"/></linearGradient></defs>
    <rect x="30" y="12" width="60" height="96" rx="14" stroke="url(#g2)" stroke-width="4"/>
    <line x1="50" y1="22" x2="70" y2="22" stroke="url(#g2)" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="40" y="34" width="40" height="24" rx="6" stroke="#F3E5AB" stroke-width="3"/>
    <line x1="42" y1="70" x2="78" y2="70" stroke="url(#g2)" stroke-width="3.5" stroke-linecap="round"/>
    <line x1="42" y1="82" x2="68" y2="82" stroke="url(#g2)" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="60" cy="97" r="3" fill="#E5C07B"/>
  </svg>`,
  duvidas: `
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g3" x1="15" y1="15" x2="105" y2="105" gradientUnits="userSpaceOnUse"><stop stop-color="#F6EBC0"/><stop offset="1" stop-color="#C6994B"/></linearGradient></defs>
    <path d="M60 12L98 28V58C98 82.5 81.5 101.8 60 109C38.5 101.8 22 82.5 22 58V28L60 12Z" stroke="url(#g3)" stroke-width="4" stroke-linejoin="round"/>
    <path d="M44 60L55 71L78 48" stroke="#F3E5AB" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
};

function storyBaseHtml(contentHtml, badge, handle = '@protocoloreiniciar40mais') {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/>${FONT_HEAD}
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{
      width:1080px;height:1920px;overflow:hidden;
      background: radial-gradient(circle at 86% 12%, rgba(229,192,123,0.18), transparent 40%),
                  radial-gradient(circle at 12% 86%, rgba(132,78,97,0.28), transparent 44%),
                  linear-gradient(165deg, #2E111D 0%, #3E1728 52%, #1D0912 100%);
      color:#FFF8F8;
      font-family:'Plus Jakarta Sans',sans-serif;
      padding:160px 76px 140px;
      display:flex;flex-direction:column;justify-content:space-between;
      position:relative;
    }
    .border{
      position:absolute;inset:32px;border-radius:36px;
      border:1.5px solid rgba(229,192,123,0.25);pointer-events:none;
    }
    .eyebrow{
      display:inline-flex;align-items:center;gap:12px;width:fit-content;
      padding:12px 26px;border-radius:999px;
      background:rgba(229,192,123,0.16);border:1.5px solid rgba(229,192,123,0.52);
      color:#F3E5AB;font-size:20px;font-weight:800;letter-spacing:0.13em;text-transform:uppercase;
    }
    .title{
      font-family:'Playfair Display',Georgia,serif;
      font-size:66px;font-weight:700;line-height:1.12;letter-spacing:-0.015em;color:#FFF8F8;
    }
    .title em{font-style:italic;color:#E5C07B;font-weight:600;}
    .sub{font-size:30px;line-height:1.45;color:rgba(255,248,248,0.86);}
    .card{
      background:rgba(255,248,248,0.07);
      border:1.5px solid rgba(229,192,123,0.32);
      border-radius:26px;padding:30px 34px;
    }
    .card-title{
      font-family:'Playfair Display',Georgia,serif;
      font-size:32px;font-weight:700;color:#F3E5AB;margin-bottom:8px;
    }
    .card-text{font-size:25px;line-height:1.45;color:rgba(255,248,248,0.90);}
    .stack{display:flex;flex-direction:column;gap:28px;margin:auto 0;}
    .gold-cta{
      padding:26px 34px;border-radius:22px;text-align:center;
      background:linear-gradient(90deg, #E5C07B 0%, #F3E5AB 50%, #DFB76C 100%);
      color:#2E111D;font-size:28px;font-weight:800;
      box-shadow:0 16px 40px rgba(229,192,123,0.32);
    }
    .sticker-slot{
      border:2px dashed rgba(243,229,171,0.55);border-radius:24px;
      padding:36px 28px;text-align:center;
      background:rgba(229,192,123,0.08);
      font-size:24px;font-weight:700;color:#F3E5AB;
    }
    .mockup-box{
      border-radius:26px;overflow:hidden;border:2px solid rgba(229,192,123,0.5);
      background:#FAF8F5;padding:16px;box-shadow:0 24px 55px rgba(0,0,0,0.4);
    }
    .mockup-box img{width:100%;height:auto;display:block;border-radius:16px;}
    .footer{
      display:flex;align-items:center;justify-content:space-between;
      font-size:22px;font-weight:600;color:rgba(243,229,171,0.75);
      padding-top:16px;border-top:1px solid rgba(229,192,123,0.2);
    }
  </style></head><body>
    <div class="border"></div>
    <div class="stack">
      <div class="eyebrow">✦ ${badge}</div>
      ${contentHtml}
    </div>
    <div class="footer">
      <span>Protocolo Reiniciar 40+</span>
      <span>${handle}</span>
    </div>
  </body></html>`;
}

function main() {
  const chromePath = findChromePath();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tmpDir = path.join(__dirname, '.tmp-kit-perfil');
  fs.mkdirSync(tmpDir, { recursive: true });

  console.log('🎨 Gerando Kit de Fundação do Perfil (@protocoloreiniciar40mais)...');

  // 1. Duas opções de Foto de Perfil (1080x1080)
  renderToPng(chromePath, profileOptionAHtml(), path.join(OUT_DIR, 'foto-perfil-A-monograma.png'), 1080, 1080, tmpDir, 'pf-a');
  renderToPng(chromePath, profileOptionBHtml(), path.join(OUT_DIR, 'foto-perfil-B-bussola.png'), 1080, 1080, tmpDir, 'pf-b');

  // 2. Quatro Capas de Destaques (1080x1920)
  renderToPng(chromePath, highlightCoverHtml(ICONS.comeceAqui, 'COMECE AQUI'), path.join(OUT_DIR, 'capa-destaque-01-comece-aqui.png'), 1080, 1920, tmpDir, 'cap-1');
  renderToPng(chromePath, highlightCoverHtml(ICONS.quiz90s, 'QUIZ 90s'), path.join(OUT_DIR, 'capa-destaque-02-quiz-90s.png'), 1080, 1920, tmpDir, 'cap-2');
  renderToPng(chromePath, highlightCoverHtml(ICONS.porDentro, 'POR DENTRO'), path.join(OUT_DIR, 'capa-destaque-03-por-dentro.png'), 1080, 1920, tmpDir, 'cap-3');
  renderToPng(chromePath, highlightCoverHtml(ICONS.duvidas, 'DÚVIDAS'), path.join(OUT_DIR, 'capa-destaque-04-duvidas.png'), 1080, 1920, tmpDir, 'cap-4');

  // 3. Quatro Stories prontos para fixar dentro de cada Destaque (1080x1920)
  const mockupUri = loadDataUri('web/mulher40mais/images/mockup_webapp_real.webp', 'image/webp');

  renderToPng(
    chromePath,
    storyBaseHtml(
      `
      <h1 class="title">Bem-vinda ao <em>Protocolo Reiniciar 40+</em></h1>
      <p class="sub">Um método clínico, prático e acolhedor para mulheres 40+ recuperarem sono profundo, leveza e energia em 15 minutos por dia — sem dietas restritivas.</p>
      <div class="card"><div class="card-title">01 · Alimentação Hormonal</div><div class="card-text">Os 12 alimentos aliados + Cardápio Anti-Inflamatório de 7 dias pronto.</div></div>
      <div class="card"><div class="card-title">02 · Movimento Regenerativo</div><div class="card-text">Força leve e caminhada anti-cortisol — sem precisar de academia.</div></div>
      <div class="card"><div class="card-title">03 · Rotinas Circadianas</div><div class="card-text">Rituais simples de luz solar e sono profundo para sentir diferença já na 1ª semana.</div></div>
      <div class="gold-cta">RESPONDA "REINICIAR" PARA FAZER O QUIZ GRATUITO</div>
      `,
      'COMECE AQUI'
    ),
    path.join(OUT_DIR, 'story-destaque-01-comece-aqui.png'),
    1080,
    1920,
    tmpDir,
    'st-1'
  );

  renderToPng(
    chromePath,
    storyBaseHtml(
      `
      <h1 class="title">Qual hormônio está <em>travando sua energia</em> hoje?</h1>
      <p class="sub">Responda 7 perguntas rápidas e descubra se o seu foco prioritário está na Progesterona, no Cortisol, na Insulina — ou nos 3 eixos juntos.</p>
      <div class="card">
        <div class="card-title">✓ Gratuito · 90 segundos · Sem cadastro</div>
        <div class="card-text">Resultado imediato no seu celular com seu plano prioritário de 7 dias.</div>
      </div>
      <div class="sticker-slot">👇 TOQUE NO LINK ABAIXO PARA COMEÇAR<br/><span style="font-size:20px;opacity:0.85;">Diagnóstico Hormonal Gratuito · 90 segundos</span></div>
      <div class="gold-cta">OU RESPONDA "REINICIAR" NESTE STORY</div>
      `,
      'QUIZ HORMONAL · 90 SEGUNDOS'
    ),
    path.join(OUT_DIR, 'story-destaque-02-quiz-90s.png'),
    1080,
    1920,
    tmpDir,
    'st-2'
  );

  renderToPng(
    chromePath,
    storyBaseHtml(
      `
      <h1 class="title">Você não compra um PDF. <em>Você acessa uma plataforma.</em></h1>
      ${mockupUri ? `<div class="mockup-box"><img src="${mockupUri}" alt="Web App Protocolo Reiniciar 40+"/></div>` : ''}
      <div class="card">
        <div class="card-title">📱 Web App + Livro Digital no navegador</div>
        <div class="card-text">• Filtro interativo de alimentos no mercado (Estrogênio, Sono, Tireoide)<br/>• Cronograma diário de 7 dias passo a passo<br/>• Não ocupa memória no celular</div>
      </div>
      <div class="gold-cta">RESPONDA "REINICIAR" PARA CONHECER</div>
      `,
      'POR DENTRO DO PROTOCOLO'
    ),
    path.join(OUT_DIR, 'story-destaque-03-por-dentro.png'),
    1080,
    1920,
    tmpDir,
    'st-3'
  );

  renderToPng(
    chromePath,
    storyBaseHtml(
      `
      <h1 class="title">Dúvidas mais <em>frequentes</em></h1>
      <div class="card"><div class="card-title">Preciso ir para academia?</div><div class="card-text">Não! Todo o protocolo de movimento foi pensado para 10 a 20 min em casa ou caminhadas leves.</div></div>
      <div class="card"><div class="card-title">É uma dieta restritiva?</div><div class="card-text">Zero radicalismo. Comida de verdade, combinações inteligentes e um cardápio prático de 7 dias.</div></div>
      <div class="card"><div class="card-title">Quanto custa e qual a garantia?</div><div class="card-text">Acesso completo (Web App + Livro + Cardápio) por R$ 17 com garantia blindada de 7 dias: se não sentir melhora no sono ou energia, devolvemos 100%.</div></div>
      <div class="gold-cta">RESPONDA "REINICIAR" PARA COMEÇAR PELO QUIZ</div>
      `,
      'DÚVIDAS & GARANTIA'
    ),
    path.join(OUT_DIR, 'story-destaque-04-duvidas.png'),
    1080,
    1920,
    tmpDir,
    'st-4'
  );

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`\n✨ Kit completo salvo em: ${OUT_DIR}`);
}

main();
