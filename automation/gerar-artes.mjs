import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const QUEUE_FILE = path.join(__dirname, 'fila-posts.json');
const OUTPUT_BASE = path.join(ROOT_DIR, 'marketing', 'gerados-automaticos');

const BRAND_NAME = 'Protocolo Reiniciar 40+';
const BRAND_HANDLE = '@protocoloreiniciar40mais';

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

function loadFileDataUri(relPath, mime) {
  const abs = path.resolve(ROOT_DIR, relPath);
  if (!fs.existsSync(abs)) return '';
  const b64 = fs.readFileSync(abs).toString('base64');
  return `data:${mime};base64,${b64}`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function applyHighlight(text, highlight, isDark) {
  const safeText = escapeHtml(text);
  if (!highlight) return safeText;
  const safeHigh = escapeHtml(highlight);
  const color = isDark ? '#E5C07B' : '#735C00';
  return safeText.replace(
    safeHigh,
    `<em class="hl" style="color:${color};">${safeHigh}</em>`
  );
}

function renderSlideHtml(slide, index, total, compassDataUri, handle = BRAND_HANDLE) {
  const theme = slide.theme || (slide.layout === 'cover' || slide.layout === 'cta' ? 'dark' : 'cream');
  const isDark = theme === 'dark';
  const slideNum = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  const photoDataUri = slide.photo
    ? loadFileDataUri(
        slide.photo,
        slide.photo.toLowerCase().endsWith('.png')
          ? 'image/png'
          : slide.photo.toLowerCase().endsWith('.webp')
            ? 'image/webp'
            : 'image/jpeg'
      )
    : '';

  let bodyHtml = '';

  if (slide.layout === 'cover') {
    bodyHtml = `
      <div class="cover-wrap">
        <div class="eyebrow">${escapeHtml(slide.badge || 'FISIOLOGIA FEMININA 40+')}</div>
        <h1 class="cover-title">${applyHighlight(slide.title, slide.highlight, true)}</h1>
        ${
          photoDataUri
            ? `<div class="cover-photo-frame">
                 <img src="${photoDataUri}" alt="" />
                 <div class="cover-photo-scrim"></div>
                 ${slide.photoCaption ? `<div class="cover-photo-caption">${escapeHtml(slide.photoCaption)}</div>` : ''}
               </div>`
            : ''
        }
        <p class="cover-sub">${escapeHtml(slide.subtitle || '')}</p>
        ${
          slide.ctaPill
            ? `<div class="gold-pill"><span>${escapeHtml(slide.ctaPill)}</span><span class="arrow">→</span></div>`
            : ''
        }
      </div>
    `;
  } else if (slide.layout === 'contrast') {
    const cards = (slide.cards || [])
      .map(
        (c) => `
        <div class="contrast-card ${c.tone === 'bad' ? 'tone-bad' : 'tone-good'}">
          <div class="contrast-tag">${escapeHtml(c.tag)}</div>
          <div class="contrast-heading">${escapeHtml(c.heading)}</div>
          <div class="contrast-text">${escapeHtml(c.text)}</div>
        </div>
      `
      )
      .join('');

    bodyHtml = `
      <div class="content-wrap">
        <div class="eyebrow light-eyebrow">${escapeHtml(slide.badge || '')}</div>
        <h2 class="section-title">${applyHighlight(slide.title, slide.highlight, false)}</h2>
        ${slide.subtitle ? `<p class="section-sub">${escapeHtml(slide.subtitle)}</p>` : ''}
        <div class="contrast-grid">${cards}</div>
        ${slide.note ? `<div class="editorial-note">${escapeHtml(slide.note)}</div>` : ''}
      </div>
    `;
  } else if (slide.layout === 'hormone') {
    const pills = (slide.symptoms || [])
      .map((s) => `<span class="symptom-pill">✦ ${escapeHtml(s)}</span>`)
      .join('');

    bodyHtml = `
      <div class="content-wrap">
        <div class="hormone-head">
          <div class="eyebrow light-eyebrow">${escapeHtml(slide.badge || '')}</div>
          ${slide.number ? `<div class="big-num">${escapeHtml(slide.number)}</div>` : ''}
        </div>
        <h2 class="section-title">${applyHighlight(slide.title, slide.highlight, false)}</h2>
        <div class="white-card">
          <div class="card-kicker">${escapeHtml(slide.kicker || 'O QUE ACONTECE NO SEU CORPO')}</div>
          <p class="card-body">${escapeHtml(slide.body || '')}</p>
        </div>
        ${pills ? `<div class="symptom-block"><div class="symptom-label">Sinais mais comuns após os 40:</div><div class="symptom-list">${pills}</div></div>` : ''}
        ${slide.tip ? `<div class="emerald-tip"><strong>Direção do Protocolo:</strong> ${escapeHtml(slide.tip)}</div>` : ''}
      </div>
    `;
  } else if (slide.layout === 'list') {
    const itemsHtml = (slide.items || [])
      .map((item, idxItem) => {
        const thumbUri = item.photo
          ? loadFileDataUri(
              item.photo,
              item.photo.toLowerCase().endsWith('.png')
                ? 'image/png'
                : item.photo.toLowerCase().endsWith('.webp')
                  ? 'image/webp'
                  : 'image/jpeg'
            )
          : '';
        const leftBox = thumbUri
          ? `<div class="item-thumb"><img src="${thumbUri}" alt="" /></div>`
          : `<div class="item-num">${escapeHtml(item.num || String(idxItem + 1).padStart(2, '0'))}</div>`;
        return `
          <div class="list-card">
            ${leftBox}
            <div class="item-body">
              ${item.tag ? `<div class="item-tag">${escapeHtml(item.tag)}</div>` : ''}
              <div class="item-title">${escapeHtml(item.title || '')}</div>
              <div class="item-text">${escapeHtml(item.text || '')}</div>
            </div>
          </div>
        `;
      })
      .join('');

    bodyHtml = `
      <div class="content-wrap">
        <div class="eyebrow ${isDark ? '' : 'light-eyebrow'}">${escapeHtml(slide.badge || '')}</div>
        <h2 class="section-title" style="${isDark ? 'color:#FFF8F8;' : ''}">${applyHighlight(slide.title, slide.highlight, isDark)}</h2>
        ${slide.subtitle ? `<p class="section-sub" style="${isDark ? 'color:rgba(255,248,248,0.85);' : ''}">${escapeHtml(slide.subtitle)}</p>` : ''}
        <div class="list-stack">${itemsHtml}</div>
        ${slide.tip ? `<div class="emerald-tip"><strong>Dica do Protocolo:</strong> ${escapeHtml(slide.tip)}</div>` : ''}
      </div>
    `;
  } else if (slide.layout === 'showcase') {
    const bulletsHtml = (slide.bullets || [])
      .map((b) => `<div class="show-bullet"><span class="s-check">✓</span><span>${escapeHtml(b)}</span></div>`)
      .join('');

    bodyHtml = `
      <div class="content-wrap">
        <div class="eyebrow ${isDark ? '' : 'light-eyebrow'}">${escapeHtml(slide.badge || 'POR DENTRO DO PROTOCOLO')}</div>
        <h2 class="section-title" style="${isDark ? 'color:#FFF8F8;' : ''}">${applyHighlight(slide.title, slide.highlight, isDark)}</h2>
        ${
          photoDataUri
            ? `<div class="mockup-frame"><img src="${photoDataUri}" alt="" /></div>`
            : ''
        }
        ${bulletsHtml ? `<div class="show-bullets">${bulletsHtml}</div>` : ''}
      </div>
    `;
  } else if (slide.layout === 'cta') {
    bodyHtml = `
      <div class="cta-wrap">
        <div class="eyebrow">${escapeHtml(slide.badge || 'DIAGNÓSTICO GRATUITO · 90 SEGUNDOS')}</div>
        <h2 class="cta-title">${applyHighlight(slide.title, slide.highlight, true)}</h2>
        ${slide.subtitle ? `<p class="cta-sub">${escapeHtml(slide.subtitle)}</p>` : ''}
        <div class="keyword-card">
          <div class="keyword-label">${escapeHtml(slide.keywordLabel || 'COMENTE A PALAVRA ABAIXO NESTE POST')}</div>
          <div class="keyword-word">${escapeHtml(slide.keyword || 'REINICIAR')}</div>
          <div class="keyword-desc">${escapeHtml(slide.keywordDesc || 'e receba o link do nosso Quiz Hormonal Gratuito direto no seu Direct')}</div>
        </div>
        ${
          slide.bullets && slide.bullets.length
            ? `<div class="cta-bullets">${slide.bullets.map((b) => `<div class="cta-bullet"><span class="check">✓</span><span>${escapeHtml(b)}</span></div>`).join('')}</div>`
            : ''
        }
      </div>
    `;
  }

  const bgCss =
    theme === 'dark'
      ? 'radial-gradient(circle at 88% 12%, rgba(229,192,123,0.18), transparent 44%), radial-gradient(circle at 12% 88%, rgba(132,78,97,0.28), transparent 46%), linear-gradient(160deg, #2E111D 0%, #3D1727 52%, #240C16 100%)'
      : theme === 'rose'
        ? 'radial-gradient(circle at 88% 10%, rgba(229,192,123,0.20), transparent 40%), linear-gradient(180deg, #FFF8F8 0%, #FDF0F3 100%)'
        : 'radial-gradient(circle at 88% 10%, rgba(229,192,123,0.22), transparent 42%), linear-gradient(180deg, #FAFAF7 0%, #F5EFE6 100%)';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px;
    height: 1350px;
    overflow: hidden;
    font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif;
    background: ${isDark ? '#2E111D' : '#FAFAF7'};
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative;
    width: 1080px;
    height: 1350px;
    padding: 58px 96px 54px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: ${bgCss};
    color: ${isDark ? '#FFF8F8' : '#24181D'};
  }
  .frame-border {
    position: absolute;
    inset: 22px;
    border-radius: 30px;
    border: 1.5px solid ${isDark ? 'rgba(229,192,123,0.24)' : 'rgba(74,29,47,0.12)'};
    pointer-events: none;
  }
  .topbar, .bottombar {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .brand img {
    width: 54px;
    height: 54px;
    border-radius: 999px;
    box-shadow: 0 6px 18px rgba(46,17,29,0.22);
  }
  .brand-name {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 25px;
    font-weight: 700;
    color: ${isDark ? '#FFF8F8' : '#31081A'};
    letter-spacing: -0.01em;
  }
  .brand-handle {
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: ${isDark ? '#E5C07B' : '#735C00'};
    margin-top: 2px;
  }
  .slide-pill {
    padding: 10px 22px;
    border-radius: 999px;
    background: ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(49,8,26,0.06)'};
    border: 1px solid ${isDark ? 'rgba(229,192,123,0.32)' : 'rgba(49,8,26,0.14)'};
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: ${isDark ? '#F3E5AB' : '#4A1D2F'};
  }
  .main {
    position: relative;
    z-index: 2;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 20px 0;
  }
  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 22px;
    border-radius: 999px;
    background: rgba(229,192,123,0.15);
    border: 1.5px solid rgba(229,192,123,0.48);
    color: #F3E5AB;
    font-size: 17px;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    width: fit-content;
  }
  .light-eyebrow {
    background: #F7EFEF;
    border: 1.5px solid rgba(74,29,47,0.20);
    color: #4A1D2F;
  }
  .hl {
    font-style: italic;
    font-weight: 600;
  }

  /* COVER */
  .cover-wrap {
    display: flex;
    flex-direction: column;
    gap: 28px;
  }
  .cover-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 62px;
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.02em;
    color: #FFF8F8;
  }
  .cover-photo-frame {
    position: relative;
    width: 100%;
    height: 365px;
    border-radius: 26px;
    overflow: hidden;
    border: 2px solid rgba(229,192,123,0.42);
    box-shadow: 0 24px 55px rgba(0,0,0,0.38);
  }
  .cover-photo-frame img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 22%;
  }
  .cover-photo-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(46,17,29,0.82) 0%, rgba(46,17,29,0.12) 55%, transparent 100%);
  }
  .cover-photo-caption {
    position: absolute;
    bottom: 20px;
    left: 26px;
    right: 26px;
    font-size: 20px;
    font-weight: 600;
    color: #F3E5AB;
    letter-spacing: 0.02em;
  }
  .cover-sub {
    font-size: 28px;
    line-height: 1.44;
    color: rgba(255,248,248,0.88);
    font-weight: 400;
  }
  .gold-pill {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    width: fit-content;
    padding: 18px 32px;
    border-radius: 18px;
    background: linear-gradient(90deg, #E5C07B 0%, #F3E5AB 50%, #DFB76C 100%);
    color: #2E111D;
    font-size: 23px;
    font-weight: 800;
    box-shadow: 0 14px 32px rgba(229,192,123,0.34);
  }
  .gold-pill .arrow { font-size: 26px; }

  /* CONTENT SLIDES */
  .content-wrap {
    display: flex;
    flex-direction: column;
    gap: 28px;
  }
  .hormone-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .big-num {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 64px;
    font-weight: 700;
    line-height: 1;
    color: rgba(132,78,97,0.35);
  }
  .section-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 54px;
    font-weight: 700;
    line-height: 1.14;
    letter-spacing: -0.018em;
    color: #31081A;
  }
  .section-sub {
    font-size: 26px;
    line-height: 1.46;
    color: #514347;
  }
  .contrast-grid {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .contrast-card {
    padding: 30px 34px;
    border-radius: 26px;
    background: #FFFFFF;
    box-shadow: 0 12px 30px rgba(74,29,47,0.06);
  }
  .tone-bad {
    border: 1.5px solid rgba(74,29,47,0.16);
    border-left: 8px solid #844E61;
  }
  .tone-good {
    border: 1.5px solid rgba(43,110,79,0.22);
    border-left: 8px solid #2B6E4F;
    background: #FCFEFD;
  }
  .contrast-tag {
    font-size: 16px;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #735C00;
    margin-bottom: 10px;
  }
  .tone-good .contrast-tag { color: #2B6E4F; }
  .contrast-heading {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 30px;
    font-weight: 700;
    color: #31081A;
    margin-bottom: 10px;
  }
  .contrast-text {
    font-size: 23px;
    line-height: 1.45;
    color: #514347;
  }
  .editorial-note {
    padding: 24px 30px;
    border-radius: 22px;
    background: #2E111D;
    color: #F3E5AB;
    font-size: 23px;
    line-height: 1.45;
    font-weight: 600;
    border-left: 6px solid #E5C07B;
  }
  .white-card {
    padding: 34px 36px;
    border-radius: 26px;
    background: #FFFFFF;
    border: 1.5px solid rgba(74,29,47,0.10);
    box-shadow: 0 14px 34px rgba(74,29,47,0.07);
  }
  .card-kicker {
    font-size: 16px;
    font-weight: 800;
    letter-spacing: 0.11em;
    text-transform: uppercase;
    color: #844E61;
    margin-bottom: 14px;
  }
  .card-body {
    font-size: 27px;
    line-height: 1.5;
    color: #24181D;
    font-weight: 400;
  }
  .symptom-block {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .symptom-label {
    font-size: 19px;
    font-weight: 700;
    color: #4A1D2F;
  }
  .symptom-list {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  .symptom-pill {
    padding: 13px 22px;
    border-radius: 999px;
    background: #FFFFFF;
    border: 1.5px solid rgba(229,192,123,0.75);
    color: #31081A;
    font-size: 21px;
    font-weight: 700;
    box-shadow: 0 6px 16px rgba(74,29,47,0.05);
  }
  .emerald-tip {
    padding: 24px 28px;
    border-radius: 20px;
    background: rgba(43,110,79,0.10);
    border-left: 6px solid #2B6E4F;
    font-size: 22px;
    line-height: 1.45;
    color: #1F3D2F;
  }
  .emerald-tip strong { color: #195238; }

  /* LIST & SHOWCASE */
  .list-stack { display: flex; flex-direction: column; gap: 18px; }
  .list-card {
    display: flex;
    align-items: center;
    gap: 22px;
    padding: 24px 26px;
    border-radius: 24px;
    background: ${isDark ? 'rgba(255,248,248,0.07)' : '#FFFFFF'};
    border: 1.5px solid ${isDark ? 'rgba(229,192,123,0.32)' : 'rgba(74,29,47,0.10)'};
    box-shadow: 0 12px 28px rgba(74,29,47,0.06);
  }
  .item-thumb {
    width: 112px;
    height: 112px;
    border-radius: 20px;
    overflow: hidden;
    flex-shrink: 0;
    border: 2px solid rgba(229,192,123,0.65);
  }
  .item-thumb img { width: 100%; height: 100%; object-fit: cover; }
  .item-num {
    width: 66px;
    height: 66px;
    border-radius: 18px;
    background: ${isDark ? 'rgba(229,192,123,0.18)' : '#2E111D'};
    border: 1.5px solid #E5C07B;
    color: #F3E5AB;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 28px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .item-body { flex: 1; }
  .item-tag {
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.10em;
    text-transform: uppercase;
    color: ${isDark ? '#E5C07B' : '#2B6E4F'};
    margin-bottom: 4px;
  }
  .item-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 28px;
    font-weight: 700;
    color: ${isDark ? '#FFF8F8' : '#31081A'};
    line-height: 1.18;
    margin-bottom: 6px;
  }
  .item-text {
    font-size: 21px;
    line-height: 1.4;
    color: ${isDark ? 'rgba(255,248,248,0.85)' : '#514347'};
  }
  .mockup-frame {
    border-radius: 24px;
    overflow: hidden;
    background: #FAF8F5;
    padding: 14px;
    border: 2px solid rgba(229,192,123,0.55);
    box-shadow: 0 20px 45px rgba(0,0,0,0.22);
  }
  .mockup-frame img { width: 100%; height: auto; display: block; border-radius: 14px; }
  .show-bullets { display: flex; flex-direction: column; gap: 14px; }
  .show-bullet {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 20px;
    border-radius: 18px;
    background: ${isDark ? 'rgba(255,248,248,0.08)' : '#FFFFFF'};
    border: 1px solid ${isDark ? 'rgba(229,192,123,0.28)' : 'rgba(74,29,47,0.10)'};
    font-size: 22px;
    font-weight: 600;
    color: ${isDark ? '#FFF8F8' : '#24181D'};
  }
  .s-check {
    width: 30px;
    height: 30px;
    border-radius: 999px;
    background: #2B6E4F;
    color: #FFFFFF;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 16px;
    flex-shrink: 0;
  }

  /* CTA SLIDE */
  .cta-wrap {
    display: flex;
    flex-direction: column;
    gap: 30px;
  }
  .cta-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 58px;
    font-weight: 700;
    line-height: 1.14;
    color: #FFF8F8;
  }
  .cta-sub {
    font-size: 26px;
    line-height: 1.45;
    color: rgba(255,248,248,0.85);
  }
  .keyword-card {
    padding: 38px 36px;
    border-radius: 28px;
    background: rgba(255,248,248,0.06);
    border: 2px solid rgba(229,192,123,0.58);
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    box-shadow: 0 24px 55px rgba(0,0,0,0.28);
  }
  .keyword-label {
    font-size: 17px;
    font-weight: 800;
    letter-spacing: 0.14em;
    color: #F3E5AB;
    text-transform: uppercase;
  }
  .keyword-word {
    padding: 18px 54px;
    border-radius: 18px;
    background: linear-gradient(90deg, #E5C07B 0%, #F3E5AB 50%, #DFB76C 100%);
    color: #2E111D;
    font-size: 46px;
    font-weight: 800;
    letter-spacing: 0.08em;
    box-shadow: 0 12px 30px rgba(229,192,123,0.38);
  }
  .keyword-desc {
    font-size: 24px;
    line-height: 1.4;
    color: #FFF8F8;
    max-width: 760px;
  }
  .cta-bullets {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .cta-bullet {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 22px;
    color: rgba(255,248,248,0.90);
    font-weight: 500;
  }
  .cta-bullet .check {
    width: 30px;
    height: 30px;
    border-radius: 999px;
    background: rgba(229,192,123,0.20);
    border: 1px solid #E5C07B;
    color: #E5C07B;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 17px;
    flex-shrink: 0;
  }

  /* FOOTER */
  .dots { display: flex; gap: 10px; align-items: center; }
  .dot {
    width: 12px;
    height: 12px;
    border-radius: 999px;
    background: ${isDark ? 'rgba(255,248,248,0.22)' : 'rgba(49,8,26,0.18)'};
  }
  .dot.active {
    width: 42px;
    background: ${isDark ? '#E5C07B' : '#4A1D2F'};
  }
  .bottom-cta {
    font-size: 19px;
    font-weight: 600;
    color: ${isDark ? 'rgba(243,229,171,0.85)' : '#6D545E'};
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="frame-border"></div>
    <div class="topbar">
      <div class="brand">
        ${compassDataUri ? `<img src="${compassDataUri}" alt="Protocolo Reiniciar 40+" />` : ''}
        <div>
          <div class="brand-name">${escapeHtml(BRAND_NAME)}</div>
          <div class="brand-handle">${escapeHtml(handle)}</div>
        </div>
      </div>
      <div class="slide-pill">${slideNum}</div>
    </div>

    <div class="main">${bodyHtml}</div>

    <div class="bottombar">
      <div class="dots">
        ${Array.from({ length: total })
          .map((_, i) => `<div class="dot ${i === index ? 'active' : ''}"></div>`)
          .join('')}
      </div>
      <div class="bottom-cta">Salve para ler depois • ${escapeHtml(handle)}</div>
    </div>
  </div>
</body>
</html>`;
}

function main() {
  const targetId = process.argv[2] || null;
  const chromePath = findChromePath();
  const compassDataUri = loadFileDataUri('web/mulher40mais/favicon.svg', 'image/svg+xml');
  const queue = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'));

  const items = queue.filter((p) => Array.isArray(p.slides) && p.slides.length > 0 && (!targetId || p.id === targetId));
  if (items.length === 0) {
    console.error('Nenhum post com slides encontrado para o filtro:', targetId);
    process.exit(1);
  }

  fs.mkdirSync(OUTPUT_BASE, { recursive: true });
  const tempDir = path.join(__dirname, '.tmp-html');
  fs.mkdirSync(tempDir, { recursive: true });

  for (const post of items) {
    const postDir = path.join(OUTPUT_BASE, post.id);
    fs.mkdirSync(postDir, { recursive: true });
    if (post.caption) {
      fs.writeFileSync(path.join(postDir, 'legenda.txt'), post.caption, 'utf8');
    }

    const total = post.slides.length;
    console.log(`\n🎨 Gerando ${total} slides editoriais 1080x1350 para: ${post.id}`);

    post.slides.forEach((slide, idx) => {
      const htmlPath = path.join(tempDir, `${post.id}-slide-${idx + 1}.html`);
      const pngPath = path.join(postDir, `slide-${String(idx + 1).padStart(2, '0')}.png`);
      const html = renderSlideHtml(slide, idx, total, compassDataUri, post.handle || BRAND_HANDLE);
      fs.writeFileSync(htmlPath, html, 'utf8');

      const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
      execFileSync(
        chromePath,
        [
          '--headless=new',
          '--disable-gpu',
          '--hide-scrollbars',
          '--virtual-time-budget=5000',
          '--window-size=1080,1350',
          '--force-device-scale-factor=1',
          `--screenshot=${pngPath}`,
          fileUrl,
        ],
        { stdio: 'pipe' }
      );
      console.log(`   ✅ ${path.basename(pngPath)} gerado`);
    });
  }

  fs.rmSync(tempDir, { recursive: true, force: true });
  console.log(`\n✨ Concluído! Artes salvas em: ${OUTPUT_BASE}`);
}

main();
