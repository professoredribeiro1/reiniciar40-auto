/**
 * Criador e Agendador de Campanha Meta Ads (Fase 1) — Protocolo Reiniciar 40+
 *
 * SEGURANÇA OBRIGATÓRIA:
 *   - Cria Campanha, Conjuntos de Anúncios e Anúncios SEMPRE em status "PAUSED".
 *   - Nenhum centavo é gasto antes de você revisar no Gerenciador de Anúncios e clicar em "Ativar".
 *
 * Uso:
 *   node automation/criar-campanha-ads.mjs --dry-run
 *   node automation/criar-campanha-ads.mjs --budget-per-adset=30 --start-time="2026-12-08T06:00:00-03:00"
 *   node automation/criar-campanha-ads.mjs --budget-per-adset=50
 *
 * Variáveis no .env (nunca commitar):
 *   META_ADS_ACCESS_TOKEN=... (ou usa META_ACCESS_TOKEN se já tiver ads_management + ads_read)
 *   META_AD_ACCOUNT_ID=act_1234567890
 *   META_PAGE_ID=1234567890          (ID da Página do Facebook vinculada ao @protocoloreiniciar40mais)
 *   META_IG_USER_ID=17841480710520322
 *   META_PIXEL_ID=1882575883121552
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT_DIR, 'marketing', 'anuncios-fase1', 'manifesto-anuncios.json');
const GRAPH_VERSION = 'v21.0';
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;

function loadDotEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    budgetPerAdsetBrl: 30,
    startTime: null,
    endTime: null,
  };
  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg.startsWith('--budget-per-adset=')) {
      const n = Number(arg.split('=')[1]);
      if (!Number.isFinite(n) || n < 10) throw new Error('Orçamento por conjunto inválido (mínimo R$ 10).');
      opts.budgetPerAdsetBrl = n;
    } else if (arg.startsWith('--start-time=')) {
      opts.startTime = arg.split('=')[1];
    } else if (arg.startsWith('--end-time=')) {
      opts.endTime = arg.split('=')[1];
    }
  }
  return opts;
}

async function graphPostForm(endpoint, token, fields) {
  const form = new FormData();
  form.append('access_token', token);
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue;
    if (v instanceof Blob) {
      form.append(k, v, fields.__filename || 'upload.bin');
    } else if (k === '__filename') {
      continue;
    } else if (typeof v === 'object') {
      form.append(k, JSON.stringify(v));
    } else {
      form.append(k, String(v));
    }
  }
  const res = await fetch(`${GRAPH_BASE}/${endpoint}`, { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok || data.error) {
    const msg = data?.error?.error_user_msg || data?.error?.message || `HTTP ${res.status}`;
    throw new Error(`Meta Ads API erro em ${endpoint}: ${msg}`);
  }
  return data;
}

async function uploadImage(adAccountId, token, absPath) {
  const buf = fs.readFileSync(absPath);
  const blob = new Blob([buf], { type: 'image/jpeg' });
  const res = await graphPostForm(`${adAccountId}/adimages`, token, {
    filename: blob,
    __filename: path.basename(absPath),
  });
  const first = Object.values(res.images || {})[0];
  if (!first?.hash) throw new Error(`Upload de imagem não retornou hash para ${absPath}`);
  return first.hash;
}

async function uploadVideo(adAccountId, token, absPath, title) {
  const buf = fs.readFileSync(absPath);
  const blob = new Blob([buf], { type: 'video/mp4' });
  const res = await graphPostForm(`${adAccountId}/advideos`, token, {
    source: blob,
    __filename: path.basename(absPath),
    title,
  });
  if (!res.id) throw new Error(`Upload de vídeo não retornou ID para ${absPath}`);
  return res.id;
}

async function waitVideoReady(videoId, token, maxWaitMs = 90000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const res = await fetch(`${GRAPH_BASE}/${videoId}?fields=status&access_token=${encodeURIComponent(token)}`);
    const data = await res.json();
    const st = data?.status?.video_status;
    if (st === 'ready') return;
    if (st === 'error') throw new Error(`Processamento do vídeo ${videoId} falhou na Meta.`);
    await new Promise((r) => setTimeout(r, 4000));
  }
}

async function main() {
  loadDotEnv();
  const opts = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error('Manifesto não encontrado. Execute primeiro: node automation/gerar-anuncios-fase1.mjs');
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

  const token = process.env.META_ADS_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN || '';
  const rawAccount = process.env.META_AD_ACCOUNT_ID || '';
  const adAccountId = rawAccount ? (rawAccount.startsWith('act_') ? rawAccount : `act_${rawAccount}`) : '';
  const pageId = process.env.META_PAGE_ID || '';
  const igUserId = process.env.META_IG_USER_ID || manifest.igUserId;
  const pixelId = process.env.META_PIXEL_ID || manifest.pixelId;
  const dailyBudgetCents = Math.round(opts.budgetPerAdsetBrl * 100);

  // Valida que todos os 6 arquivos existem no disco
  for (const adSet of manifest.adSets) {
    for (const ad of adSet.ads) {
      const abs = path.resolve(ROOT_DIR, ad.file);
      if (!fs.existsSync(abs)) throw new Error(`Arquivo de criativo ausente: ${ad.file}`);
    }
  }

  console.log('══════════════════════════════════════════════════════════════');
  console.log(`Campanha: ${manifest.campaignName}`);
  console.log(`Modo: ${opts.dryRun ? 'DRY-RUN (simulação sem chamar API)' : 'REAL (criação em modo PAUSED)'}`);
  console.log(`Orçamento: R$ ${opts.budgetPerAdsetBrl}/dia por conjunto (Total: R$ ${opts.budgetPerAdsetBrl * manifest.adSets.length}/dia)`);
  console.log(`Pixel: ${pixelId} | IG: ${igUserId} | Conta: ${adAccountId || '(não configurada)'}`);
  if (opts.startTime) console.log(`Início agendado: ${opts.startTime}`);
  if (opts.endTime) console.log(`Término agendado: ${opts.endTime}`);
  console.log('══════════════════════════════════════════════════════════════');

  if (opts.dryRun) {
    for (const adSet of manifest.adSets) {
      console.log(`\n📁 Conjunto [PAUSED]: ${adSet.name} — R$ ${opts.budgetPerAdsetBrl}/dia`);
      for (const ad of adSet.ads) {
        const sizeMb = (fs.statSync(path.resolve(ROOT_DIR, ad.file)).size / (1024 * 1024)).toFixed(2);
        console.log(`   • [${ad.type.toUpperCase()}] ${ad.name} (${sizeMb} MB) → ${ad.destinationUrl}`);
      }
    }
    console.log('\n✅ Dry-run validado com sucesso! Todos os 6 criativos e configurações estão prontos.');
    return;
  }

  if (!token || !adAccountId || !pageId) {
    throw new Error(
      'Faltam variáveis no .env para subir na Meta Ads API: META_ADS_ACCESS_TOKEN (ou META_ACCESS_TOKEN com ads_management), META_AD_ACCOUNT_ID (ex: act_123456) e META_PAGE_ID.'
    );
  }

  // 1. Criar Campanha ABO sempre PAUSED
  console.log('\n1/3 Criando Campanha (status: PAUSED)...');
  const campaign = await graphPostForm(`${adAccountId}/campaigns`, token, {
    name: manifest.campaignName,
    objective: 'OUTCOME_SALES',
    status: 'PAUSED',
    special_ad_categories: [],
    is_adset_budget_sharing_enabled: false,
  });
  console.log(`✓ Campanha criada: ${campaign.id} (PAUSED)`);

  const createdSummary = { campaignId: campaign.id, status: 'PAUSED', adSets: [] };

  // 2. Criar Conjuntos e Anúncios (sempre PAUSED)
  for (const adSet of manifest.adSets) {
    console.log(`\n2/3 Criando Conjunto: ${adSet.name}...`);
    const adSetPayload = {
      name: adSet.name,
      campaign_id: campaign.id,
      daily_budget: dailyBudgetCents,
      billing_event: 'IMPRESSIONS',
      optimization_goal: 'OFFSITE_CONVERSIONS',
      bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
      promoted_object: {
        pixel_id: pixelId,
        custom_event_type: 'PURCHASE',
      },
      targeting: {
        geo_locations: { countries: manifest.targeting.countries },
        genders: manifest.targeting.genders,
        age_min: manifest.targeting.ageMin,
        age_max: manifest.targeting.ageMax,
        locales: manifest.targeting.locales,
        targeting_automation: { advantage_audience: 0 },
      },
      status: 'PAUSED',
    };
    if (opts.startTime) adSetPayload.start_time = opts.startTime;
    if (opts.endTime) adSetPayload.end_time = opts.endTime;

    const createdAdSet = await graphPostForm(`${adAccountId}/adsets`, token, adSetPayload);
    console.log(`✓ Conjunto criado: ${createdAdSet.id} (PAUSED)`);

    const adSetReport = { id: createdAdSet.id, name: adSet.name, ads: [] };

    for (const ad of adSet.ads) {
      const absPath = path.resolve(ROOT_DIR, ad.file);
      let objectStorySpec;

      if (ad.type === 'image') {
        console.log(`   ↑ Subindo imagem: ${ad.id}...`);
        const imageHash = await uploadImage(adAccountId, token, absPath);
        objectStorySpec = {
          page_id: pageId,
          instagram_actor_id: igUserId,
          link_data: {
            image_hash: imageHash,
            link: ad.destinationUrl,
            message: ad.primaryText,
            name: ad.headline,
            description: ad.description,
            call_to_action: {
              type: ad.callToAction,
              value: { link: ad.destinationUrl },
            },
          },
        };
      } else {
        console.log(`   ↑ Subindo vídeo: ${ad.id}...`);
        const videoId = await uploadVideo(adAccountId, token, absPath, ad.name);
        await waitVideoReady(videoId, token);
        const thumbHash = await uploadImage(adAccountId, token, path.resolve(ROOT_DIR, ad.thumbnail));
        objectStorySpec = {
          page_id: pageId,
          instagram_actor_id: igUserId,
          video_data: {
            video_id: videoId,
            image_hash: thumbHash,
            title: ad.headline,
            message: ad.primaryText,
            link_description: ad.description,
            call_to_action: {
              type: ad.callToAction,
              value: { link: ad.destinationUrl },
            },
          },
        };
      }

      const creative = await graphPostForm(`${adAccountId}/adcreatives`, token, {
        name: `Creative · ${ad.name}`,
        object_story_spec: objectStorySpec,
      });

      const createdAd = await graphPostForm(`${adAccountId}/ads`, token, {
        name: ad.name,
        adset_id: createdAdSet.id,
        creative: { creative_id: creative.id },
        status: 'PAUSED',
      });

      console.log(`   ✓ Anúncio criado: ${createdAd.id} — ${ad.name} (PAUSED)`);
      adSetReport.ads.push({ id: createdAd.id, creativeId: creative.id, name: ad.name });
    }

    createdSummary.adSets.push(adSetReport);
  }

  const outReport = path.join(ROOT_DIR, 'marketing', 'anuncios-fase1', 'campanha-criada.json');
  fs.writeFileSync(outReport, JSON.stringify(createdSummary, null, 2), 'utf8');
  console.log('\n══════════════════════════════════════════════════════════════');
  console.log('✅ TUDO CRIADO EM MODO PAUSED! Nenhum valor será gasto até você ativar.');
  console.log(`📄 Relatório salvo em: marketing/anuncios-fase1/campanha-criada.json`);
  console.log('👉 Abra o Gerenciador de Anúncios da Meta, revise e clique em "Ativar".');
  console.log('══════════════════════════════════════════════════════════════');
}

main().catch((err) => {
  console.error('❌ Erro:', err.message);
  process.exit(1);
});
