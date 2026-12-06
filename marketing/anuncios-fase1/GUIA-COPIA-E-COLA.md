# Guia Copia-e-Cola — Meta Ads Fase 1 (Protocolo Reiniciar 40+)

Use este guia se quiser subir os 6 criativos manualmente no **Gerenciador de Anúncios da Meta** (leva cerca de 5 minutos), ou execute `node automation/criar-campanha-ads.mjs` para criar tudo automaticamente em modo **`PAUSED`**.

---

## 1. Configuração da Campanha (Nível 1)
- **Nome da Campanha:** `[R40+] FASE 1 · TESTE ABO · QUIZ vs VSL`
- **Objetivo:** **Vendas** (`OUTCOME_SALES`)
- **Orçamento Advantage+ da campanha (CBO):** **Desativado** (vamos usar ABO na Fase 1 para testar Quiz vs VSL com entrega igual).

---

## 2. Conjuntos de Anúncios (Nível 2 — 2 Conjuntos)

### Conjunto 01 — `[FUNIL A · QUIZ] Aberto M 40-58 BR`
- **Localização da conversão:** Site
- **Pixel:** `1882575883121552` · **Evento de conversão:** `Comprar` (`Purchase`)
- **Orçamento diário:** `R$ 30,00` *(ou `R$ 50,00`)*
- **Público:** Brasil · **Mulheres** · **40 a 58 anos** · Idioma: Português (Brasil) · **Sem interesses** (público aberto / Broad)
- **Posicionamentos:** Posicionamentos Advantage+ *(ou manual: Feed IG/FB + Stories IG/FB + Reels IG/FB)*
- **Anúncios dentro deste conjunto:** `AD-V01`, `AD-V03`, `AD-E01`

### Conjunto 02 — `[FUNIL B · VSL] Aberto M 40-58 BR`
- **Mesma configuração do Conjunto 01** (mesmo orçamento, mesmo público, mesmo Pixel + `Purchase`).
- **Anúncios dentro deste conjunto:** `AD-V02`, `AD-E02`, `AD-E03`

---

## 3. Os 6 Anúncios (Nível 3 — Copia e Cola)

### Conjunto 01 (Destino: `/quiz`)

- **URL de Destino (todos do Conjunto 01):**
  ```text
  https://protocoloreiniciar40plus.web.app/quiz?utm_source=meta&utm_medium=cpc&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}
  ```
- **Arquivos deste conjunto:**
  1. `AD-V01-sono-3h-quiz.mp4` *(Vídeo 9:16 — Sono 3h)*
  2. `AD-V03-3-sinais-app-quiz.mp4` *(Vídeo 9:16 — 3 Sinais + App)*
  3. `AD-E01-quiz-3-eixos.jpg` *(Estático 4:5 — Checklist 3 Eixos)*
- **Texto Principal:**
  ```text
  Depois dos 40, muitas mulheres continuam fazendo tudo "certo" — dormem cedo, tentam comer leve, evitam exageros — e mesmo assim acordam cansadas, inchadas ou despertam às 3h da manhã com a mente acelerada.

  Na maioria das vezes, não é falta de disciplina: é o desalinhamento silencioso entre Progesterona, Cortisol e Insulina.

  Preparamos um Diagnóstico Hormonal 40+ Gratuito que leva menos de 90 segundos e identifica qual desses 3 eixos está pedindo atenção primeiro — já com um plano prático de rotina para os próximos 7 dias.

  👇 Toque em Saiba mais para fazer seu diagnóstico gratuito agora.
  ```
- **Título:** `Diagnóstico Hormonal 40+ Gratuito (90s)`
- **Descrição:** `Descubra qual dos 3 eixos está drenando sua energia`
- **Botão CTA:** `Saiba mais`

---

### Conjunto 02 (Destino: `/vsl`)

- **URL de Destino (todos do Conjunto 02):**
  ```text
  https://protocoloreiniciar40plus.web.app/vsl?utm_source=meta&utm_medium=cpc&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}
  ```

#### Anúncios `AD-V02-cortisol-metabolismo-vsl.mp4` e `AD-E02-erro-cafe-cortisol.jpg`
- **Texto Principal:**
  ```text
  Dietas restritivas depois dos 40 costumam gerar o efeito contrário: elevam o cortisol, pioram a qualidade do sono e aumentam a retenção.

  O Protocolo Reiniciar 40+ foi desenhado para a biologia real da mulher 40+: uma rotina guiada de 15 minutos por dia com cardápio anti-inflamatório de 7 dias, ritual circadiano do sono e movimentos regenerativos em casa — sem academia e sem passar fome.

  ✨ Acesso ao Workbook + Web App completo a partir de R$ 8 (ou versão VIP completa por R$ 17).

  👇 Toque em Saiba mais para assistir à apresentação e conhecer o método por dentro.
  ```
- **Título:** `Protocolo Reiniciar 40+ · Rotina Guiada`
- **Descrição:** `Sono profundo, leveza e energia em 15 min/dia`
- **Botão CTA:** `Saiba mais`

#### Anúncio `AD-E03-vitrine-app-r17.jpg` *(também usar no Remarketing 7 dias)*
- **Texto Principal:**
  ```text
  Se você busca uma rotina clara e prática para dormir melhor, desinchar e recuperar sua energia depois dos 40, o Protocolo Reiniciar 40+ está liberado na condição especial de lançamento:

  ✅ Web App interativo + Workbook completo
  ✅ Cardápio anti-inflamatório prático de 7 dias
  ✅ Ritual noturno para noites de sono reparador
  ✅ Movimentos regenerativos de 10–15 min em casa
  ✅ Garantia incondicional de 7 dias

  Tudo isso por R$ 17 no Plano VIP Completo (ou R$ 8 no Workbook básico), com acesso imediato no celular.

  👇 Toque em Comprar agora para liberar seu acesso hoje.
  ```
- **Título:** `Libere seu acesso ao Protocolo 40+ (R$ 17)`
- **Descrição:** `Acesso imediato no celular · Garantia 7 dias`
- **Botão CTA:** `Comprar agora`

---

## 4. Regras de Ouro (Primeiros 4 Dias)
1. **72 horas sem mexer** na estrutura para não reiniciar a fase de aprendizado.
2. No **Dia 4 à noite**: pausar qualquer criativo com gasto > R$ 35 sem venda ou CPA > R$ 25.
3. No **Dia 5**: ativar **Remarketing 7 dias** (R$ 10–15/dia) com `AD-E03` para quem visitou `/quiz`, `/vsl` ou disparou `InitiateCheckout` (excluindo `Purchase 180d`).
4. **Escala Vertical:** aumentar orçamento dos vencedores em **+20% a cada 48h** (nunca dobrar de uma vez).
