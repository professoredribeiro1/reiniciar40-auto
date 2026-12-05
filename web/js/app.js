// ==========================================================================
// PROTOCOLO REINICIAR 40+ - LÓGICA E INTERATIVIDADE
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const data = window.REINICIAR_DATA;
  if (!data) {
    console.error("Dados do protocolo não carregados.");
    return;
  }

  // --- ESTADO DA APLICAÇÃO ---
  let currentView = 'home';
  let activeHormoneId = 1;
  let activeDayNum = 1;
  let pdfCurrentPage = 1;
  const PDF_TOTAL_PAGES = 21;

  // Carregar dados salvos no localStorage
  let completedDays = JSON.parse(localStorage.getItem('reiniciar_days') || '[]');
  let completedMeals = JSON.parse(localStorage.getItem('reiniciar_meals') || '{}');
  let checkedShopping = JSON.parse(localStorage.getItem('reiniciar_shopping') || '[]');

  // --- NAVEGAÇÃO ENTRE SEÇÕES ---
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  const viewSections = document.querySelectorAll('.view-section');
  const pageHeaderTitle = document.getElementById('page-header-title');
  const sidebar = document.getElementById('sidebar');
  const menuToggle = document.getElementById('menu-toggle');

  function switchView(targetId) {
    currentView = targetId;
    
    // Atualiza classes ativas na sidebar
    navItems.forEach(item => {
      if (item.dataset.target === targetId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Atualiza views visíveis
    viewSections.forEach(section => {
      if (section.id === `view-${targetId}`) {
        section.classList.add('active');
      } else {
        section.classList.remove('active');
      }
    });

    // Atualiza título do topo
    const activeNav = document.querySelector(`.sidebar-nav .nav-item[data-target="${targetId}"] span`);
    if (activeNav && pageHeaderTitle) {
      pageHeaderTitle.textContent = activeNav.textContent;
    }

    // Fecha sidebar no mobile ao clicar
    if (window.innerWidth <= 1024 && sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
    }

    // Scroll suave para o topo
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navItems.forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.target));
  });

  // Botões com data-nav em qualquer lugar da tela
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      switchView(navBtn.dataset.nav);
    }
  });

  // Toggle mobile
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }

  // --- MÓDULO 1: HORMÔNIOS ---
  const hormoneBtnList = document.getElementById('hormone-btn-list');
  const hormoneDetailCard = document.getElementById('hormone-detail-card');

  function renderHormones() {
    if (!hormoneBtnList || !hormoneDetailCard) return;

    hormoneBtnList.innerHTML = data.hormonios.map(h => `
      <button class="hormone-btn ${h.id === activeHormoneId ? 'active' : ''}" data-hormone-id="${h.id}">
        <div class="hormone-btn-icon" style="background: ${h.color}15; color: ${h.color};">
          <i class="${h.icon}"></i>
        </div>
        <div class="hormone-btn-info">
          <h4>${h.name}</h4>
          <span>${h.badge}</span>
        </div>
      </button>
    `).join('');

    renderHormoneDetail(activeHormoneId);

    // Eventos de clique nos botões
    hormoneBtnList.querySelectorAll('.hormone-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeHormoneId = parseInt(btn.dataset.hormoneId, 10);
        hormoneBtnList.querySelectorAll('.hormone-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderHormoneDetail(activeHormoneId);
      });
    });
  }

  function renderHormoneDetail(id) {
    const h = data.hormonios.find(item => item.id === id);
    if (!h) return;

    hormoneDetailCard.innerHTML = `
      <div class="hormone-detail-header">
        <div class="hormone-detail-title">
          <span style="color: ${h.color}; font-weight:700; text-transform:uppercase; font-size:0.8rem; letter-spacing:0.05em;">${h.badge}</span>
          <h3>${h.name}</h3>
        </div>
        <div style="font-size:2.5rem; color: ${h.color};">
          <i class="${h.icon}"></i>
        </div>
      </div>

      <div class="hormone-content-body">
        <p class="hormone-desc">${h.descricao}</p>
        
        <div class="hormone-box-grid">
          <div class="hormone-info-box beneficios">
            <h5><i class="ri-check-double-line"></i> Quando Equilibrado</h5>
            <p>${h.beneficios}</p>
          </div>
          <div class="hormone-info-box alerta">
            <h5><i class="ri-alert-line"></i> Alerta & Sintomas de Queda</h5>
            <p>${h.alerta}</p>
          </div>
        </div>

        <div style="background: #ffffff; border-radius: var(--radius-md); padding: 20px; border: 1px solid var(--color-border); margin-top: 6px;">
          <h5 style="color: var(--color-primary); font-size: 0.85rem; text-transform:uppercase; margin-bottom: 6px; display:flex; align-items:center; gap:6px;">
            <i class="ri-compass-3-line"></i> O Que Fazer no Protocolo
          </h5>
          <p style="font-size: 0.94rem; color: var(--color-text-main); line-height: 1.55;">${h.acao}</p>
        </div>
      </div>
    `;
  }

  // --- MÓDULO 2: OS 7 VILÕES ---
  const viloesGrid = document.getElementById('viloes-grid');
  function renderViloes() {
    if (!viloesGrid) return;

    viloesGrid.innerHTML = data.viloes.map(v => `
      <div class="vilao-card">
        <div class="vilao-header">
          <span class="vilao-badge">${v.num}</span>
          <div class="vilao-icon-alert">
            <i class="ri-close-line"></i>
          </div>
        </div>
        <h3>${v.nome}</h3>
        <p class="vilao-impact">${v.efeito}</p>
        
        <div class="vilao-solution-box">
          <div class="vilao-solution-title">
            <i class="ri-arrow-right-circle-line"></i> Como Substituir
          </div>
          <p>${v.substituto}</p>
        </div>

        <div style="margin-top:14px; font-size:0.8rem; color:var(--color-text-light); font-style:italic;">
          💡 ${v.dica}
        </div>
      </div>
    `).join('');
  }

  // --- MÓDULO 3: OS 12 ALIMENTOS ALIADOS ---
  const foodsGrid = document.getElementById('foods-grid');
  const foodsFilterBar = document.getElementById('foods-filter-bar');

  function renderFoods(filter = 'all') {
    if (!foodsGrid) return;

    const filtered = filter === 'all' 
      ? data.alimentos 
      : data.alimentos.filter(a => a.tag.toUpperCase().includes(filter.toUpperCase()) || a.categoria.toUpperCase().includes(filter.toUpperCase()));

    foodsGrid.innerHTML = filtered.map(f => `
      <div class="food-card">
        <div class="food-image-box">
          <img src="${f.image}" alt="${f.nome}" loading="lazy" onerror="this.src='assets/foods/01_linhaca.jpg'">
          <span class="food-tag-badge">${f.tag}</span>
        </div>
        <div class="food-card-body">
          <h3>${f.nome}</h3>
          <div class="food-portion">
            <i class="ri-scales-3-line"></i> ${f.porcao}
          </div>
          <p class="food-prop">${f.propriedades}</p>
          <div class="food-tip-box">
            <strong>Como consumir:</strong> ${f.comoConsumir}
          </div>
        </div>
      </div>
    `).join('');
  }

  if (foodsFilterBar) {
    foodsFilterBar.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        foodsFilterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderFoods(btn.dataset.filter);
      });
    });
  }

  // --- MÓDULO 4: PROTOCOLO DE MOVIMENTO ---
  const movementGrid = document.getElementById('movement-grid');
  function renderMovement() {
    if (!movementGrid) return;

    movementGrid.innerHTML = data.movimento.modalidades.map(m => `
      <div class="movement-card">
        <div class="movement-card-header">
          <div class="movement-icon-box">
            <i class="${m.icon}"></i>
          </div>
          <div>
            <span style="font-size:0.75rem; text-transform:uppercase; color:var(--color-accent); font-weight:700;">${m.destaque}</span>
            <h3>${m.nome}</h3>
          </div>
        </div>

        <span class="movement-freq-pill">${m.frequencia}</span>

        <ul class="movement-benefits-list">
          ${m.beneficios.map(b => `<li><i class="ri-check-line"></i><span>${b}</span></li>`).join('')}
        </ul>

        <div class="movement-how-box">
          <strong>Como praticar:</strong> ${m.comoPraticar}
        </div>
      </div>
    `).join('');
  }

  // --- MÓDULO 5: ROTINAS RESTAURADORAS ---
  const routineSleepSteps = document.getElementById('routine-sleep-steps');
  const routineSunSteps = document.getElementById('routine-sun-steps');

  function renderRoutines() {
    const sleep = data.rotinas.find(r => r.id === 'sono');
    if (routineSleepSteps && sleep) {
      routineSleepSteps.innerHTML = sleep.passos.map((p, idx) => `
        <div class="routine-step-item">
          <h4><i class="ri-checkbox-circle-line" style="color:var(--color-primary);"></i> ${p.titulo}</h4>
          <p>${p.desc}</p>
        </div>
      `).join('');
    }

    const sun = data.rotinas.find(r => r.id === 'luz');
    if (routineSunSteps && sun) {
      routineSunSteps.innerHTML = sun.passos.map((p, idx) => `
        <div class="routine-step-item">
          <h4><i class="ri-sun-fill" style="color:var(--color-gold);"></i> ${p.titulo}</h4>
          <p>${p.desc}</p>
        </div>
      `).join('');
    }
  }

  // --- FERRAMENTA ATIVA: RESPIRAÇÃO 4-7-8 ---
  const btnStartBreathing = document.getElementById('btn-start-breathing');
  const btnStopBreathing = document.getElementById('btn-stop-breathing');
  const pacerCircle = document.getElementById('pacer-circle');
  const pacerText = document.getElementById('pacer-text');
  const pacerTimer = document.getElementById('pacer-timer');

  let breathingInterval = null;
  let breathTimeRemaining = 0;
  let breathPhase = 'idle'; // 'inhale', 'hold', 'exhale'

  function startBreathingCycle() {
    if (breathingInterval) clearInterval(breathingInterval);
    btnStartBreathing.style.display = 'none';
    btnStopBreathing.style.display = 'inline-flex';

    runPhase('inhale');
  }

  function stopBreathingCycle() {
    if (breathingInterval) clearInterval(breathingInterval);
    breathPhase = 'idle';
    btnStartBreathing.style.display = 'inline-flex';
    btnStopBreathing.style.display = 'none';

    if (pacerCircle) {
      pacerCircle.style.transform = 'scale(1)';
      pacerCircle.style.background = 'radial-gradient(circle, #e08257 0%, #c96b43 80%)';
    }
    if (pacerText) pacerText.textContent = 'Iniciar';
    if (pacerTimer) pacerTimer.textContent = '--';
  }

  function runPhase(phase) {
    breathPhase = phase;
    let duration = 0;

    if (phase === 'inhale') {
      duration = 4;
      pacerText.textContent = 'Inspire';
      pacerCircle.style.transform = 'scale(1.4)';
      pacerCircle.style.background = 'radial-gradient(circle, #48bb78 0%, #2f855a 80%)';
    } else if (phase === 'hold') {
      duration = 7;
      pacerText.textContent = 'Segure';
      pacerCircle.style.transform = 'scale(1.4)';
      pacerCircle.style.background = 'radial-gradient(circle, #ecc94b 0%, #b7791f 80%)';
    } else if (phase === 'exhale') {
      duration = 8;
      pacerText.textContent = 'Solte';
      pacerCircle.style.transform = 'scale(0.9)';
      pacerCircle.style.background = 'radial-gradient(circle, #4299e1 0%, #2b6cb0 80%)';
    }

    breathTimeRemaining = duration;
    pacerTimer.textContent = `${breathTimeRemaining}s`;

    breathingInterval = setInterval(() => {
      breathTimeRemaining--;
      if (breathTimeRemaining > 0) {
        pacerTimer.textContent = `${breathTimeRemaining}s`;
      } else {
        clearInterval(breathingInterval);
        if (phase === 'inhale') runPhase('hold');
        else if (phase === 'hold') runPhase('exhale');
        else if (phase === 'exhale') runPhase('inhale');
      }
    }, 1000);
  }

  if (btnStartBreathing) btnStartBreathing.addEventListener('click', startBreathingCycle);
  if (btnStopBreathing) btnStopBreathing.addEventListener('click', stopBreathingCycle);

  // --- FERRAMENTA ATIVA: DIÁRIO DE GRATIDÃO ---
  const btnSaveGratitude = document.getElementById('btn-save-gratitude');
  const gratitudeMsg = document.getElementById('gratitude-status-msg');
  const gInputs = [
    document.getElementById('gratitude-1'),
    document.getElementById('gratitude-2'),
    document.getElementById('gratitude-3')
  ];

  function loadGratitudes() {
    const todayKey = new Date().toISOString().split('T')[0];
    const saved = JSON.parse(localStorage.getItem('reiniciar_gratitudes') || '{}');
    if (saved[todayKey]) {
      gInputs.forEach((input, i) => {
        if (input && saved[todayKey][i]) input.value = saved[todayKey][i];
      });
    }
  }

  if (btnSaveGratitude) {
    btnSaveGratitude.addEventListener('click', () => {
      const todayKey = new Date().toISOString().split('T')[0];
      const saved = JSON.parse(localStorage.getItem('reiniciar_gratitudes') || '{}');
      saved[todayKey] = gInputs.map(input => input ? input.value : '');
      localStorage.setItem('reiniciar_gratitudes', JSON.stringify(saved));

      if (gratitudeMsg) {
        gratitudeMsg.style.display = 'inline-block';
        setTimeout(() => { gratitudeMsg.style.display = 'none'; }, 3000);
      }
    });
  }

  // --- MÓDULO 6: PLANO DE 7 DIAS (CARDÁPIO & TRACKER) ---
  const daysNavContainer = document.getElementById('days-nav-container');
  const dayViewContainer = document.getElementById('day-view-container');

  function renderDaysNav() {
    if (!daysNavContainer) return;

    daysNavContainer.innerHTML = data.plano7Dias.map(d => {
      const isCompleted = completedDays.includes(d.dia);
      return `
        <button class="day-pill-btn ${d.dia === activeDayNum ? 'active' : ''} ${isCompleted ? 'completed' : ''}" data-day="${d.dia}">
          <span class="day-pill-day">Dia ${d.dia}</span>
          <span class="day-pill-name">${d.semana.split('-')[0]}</span>
          <div class="day-status-dot"></div>
        </button>
      `;
    }).join('');

    daysNavContainer.querySelectorAll('.day-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeDayNum = parseInt(btn.dataset.day, 10);
        renderDaysNav();
        renderActiveDay();
      });
    });
  }

  function renderActiveDay() {
    if (!dayViewContainer) return;
    const day = data.plano7Dias.find(d => d.dia === activeDayNum);
    if (!day) return;

    const isDayCompleted = completedDays.includes(day.dia);

    dayViewContainer.innerHTML = `
      <div class="day-view-header">
        <div class="day-view-title">
          <span style="text-transform:uppercase; font-size:0.8rem; font-weight:700; color:var(--color-gold); letter-spacing:0.08em;">${day.semana} — Dia ${day.dia}</span>
          <h3>Foco: ${day.foco}</h3>
        </div>
        <button class="day-complete-toggle ${isDayCompleted ? 'checked' : ''}" id="btn-toggle-day-complete">
          <i class="${isDayCompleted ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'}"></i>
          <span>${isDayCompleted ? 'Dia Concluído! 🎉' : 'Marcar Dia como Concluído'}</span>
        </button>
      </div>

      <div class="day-quote-box">
        <i class="ri-sparkling-fill"></i>
        <span>${day.frase}</span>
      </div>

      <!-- Refeições -->
      <h4 style="font-family:var(--font-serif); font-size:1.4rem; margin-bottom:18px; color:var(--color-primary-dark);">Cardápio Funcional do Dia</h4>
      <div class="meals-grid">
        ${renderMealCard(day.dia, 'cafe', 'Café da Manhã', day.cafe, 'ri-cup-line')}
        ${renderMealCard(day.dia, 'almoco', 'Almoço Nutritivo', day.almoco, 'ri-restaurant-line')}
        ${renderMealCard(day.dia, 'lanche', 'Lanche da Tarde', day.lanche, 'ri-apple-line')}
        ${renderMealCard(day.dia, 'jantar', 'Jantar Reparador', day.jantar, 'ri-bowl-line')}
      </div>

      <!-- Ações do Dia -->
      <h4 style="font-family:var(--font-serif); font-size:1.4rem; margin-bottom:18px; color:var(--color-primary-dark);">Movimento & Noite</h4>
      <div class="day-extra-actions">
        <div class="day-action-card">
          <div class="day-action-icon movement">
            <i class="ri-run-line"></i>
          </div>
          <div class="day-action-info">
            <h5>Movimento Prescrito</h5>
            <p>${day.movimento}</p>
          </div>
        </div>

        <div class="day-action-card">
          <div class="day-action-icon night">
            <i class="ri-moon-line"></i>
          </div>
          <div class="day-action-info">
            <h5>Rotina Noturna Sem Telas</h5>
            <p>${day.noite}</p>
          </div>
        </div>
      </div>
    `;

    // Handler do toggle do dia
    const toggleDayBtn = document.getElementById('btn-toggle-day-complete');
    if (toggleDayBtn) {
      toggleDayBtn.addEventListener('click', () => {
        if (completedDays.includes(day.dia)) {
          completedDays = completedDays.filter(d => d !== day.dia);
        } else {
          completedDays.push(day.dia);
        }
        localStorage.setItem('reiniciar_days', JSON.stringify(completedDays));
        renderDaysNav();
        renderActiveDay();
        updateOverallProgress();
      });
    }

    // Handler dos botões de cada refeição
    dayViewContainer.querySelectorAll('.meal-check-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mealKey = btn.dataset.mealKey;
        completedMeals[mealKey] = !completedMeals[mealKey];
        localStorage.setItem('reiniciar_meals', JSON.stringify(completedMeals));
        btn.classList.toggle('checked');
        btn.innerHTML = completedMeals[mealKey] 
          ? '<i class="ri-check-line"></i> Refeição Realizada' 
          : '<i class="ri-checkbox-blank-line"></i> Marcar como Feito';
        updateOverallProgress();
      });
    });
  }

  function renderMealCard(dayNum, mealType, label, mealObj, icon) {
    const mealKey = `d${dayNum}_${mealType}`;
    const isChecked = !!completedMeals[mealKey];

    return `
      <div class="meal-card">
        <div class="meal-image-container">
          <img src="${mealObj.imagem}" alt="${mealObj.titulo}" loading="lazy" onerror="this.src='assets/foods/04_ovos.jpg'">
          <div class="meal-type-pill">
            <i class="${icon}"></i> ${label}
          </div>
        </div>
        <div class="meal-content">
          <h4>${mealObj.titulo}</h4>
          <p>${mealObj.descricao}</p>
          <button class="meal-check-btn ${isChecked ? 'checked' : ''}" data-meal-key="${mealKey}">
            <i class="${isChecked ? 'ri-check-line' : 'ri-checkbox-blank-line'}"></i>
            ${isChecked ? 'Refeição Realizada' : 'Marcar como Feito'}
          </button>
        </div>
      </div>
    `;
  }

  // --- MÓDULO 8: LISTA DE COMPRAS ---
  const shoppingCategoriesGrid = document.getElementById('shopping-categories-grid');
  const btnClearShopping = document.getElementById('btn-clear-shopping');

  function renderShoppingList() {
    if (!shoppingCategoriesGrid) return;

    shoppingCategoriesGrid.innerHTML = data.listaCompras.map((cat, catIdx) => `
      <div class="shopping-category-card">
        <div class="shopping-cat-title">
          <i class="${cat.icon}"></i> ${cat.setor}
        </div>
        <ul class="shopping-items-list">
          ${cat.itens.map((item, itemIdx) => {
            const itemKey = `cat${catIdx}_item${itemIdx}`;
            const isChecked = checkedShopping.includes(itemKey);
            return `
              <li>
                <label class="shopping-item-label ${isChecked ? 'checked' : ''}">
                  <input type="checkbox" data-item-key="${itemKey}" ${isChecked ? 'checked' : ''}>
                  <span>${item}</span>
                </label>
              </li>
            `;
          }).join('')}
        </ul>
      </div>
    `).join('');

    shoppingCategoriesGrid.querySelectorAll('input[type="checkbox"]').forEach(input => {
      input.addEventListener('change', (e) => {
        const key = e.target.dataset.itemKey;
        if (e.target.checked) {
          if (!checkedShopping.includes(key)) checkedShopping.push(key);
          e.target.closest('.shopping-item-label').classList.add('checked');
        } else {
          checkedShopping = checkedShopping.filter(k => k !== key);
          e.target.closest('.shopping-item-label').classList.remove('checked');
        }
        localStorage.setItem('reiniciar_shopping', JSON.stringify(checkedShopping));
      });
    });
  }

  if (btnClearShopping) {
    btnClearShopping.addEventListener('click', () => {
      checkedShopping = [];
      localStorage.setItem('reiniciar_shopping', JSON.stringify(checkedShopping));
      renderShoppingList();
    });
  }

  // --- MÓDULO 9: AVISO LEGAL & EXAMES ---
  const examsGrid = document.getElementById('exams-grid');
  function renderExams() {
    if (!examsGrid) return;

    examsGrid.innerHTML = data.examesRecomendados.map(ex => `
      <div class="exam-item-card">
        <h4><i class="ri-test-tube-line"></i> ${ex.nome}</h4>
        <p>${ex.motivo}</p>
      </div>
    `).join('');
  }

  // --- PROGRESSO GERAL DA ALUNA ---
  function updateOverallProgress() {
    const totalDays = 7;
    const totalMeals = 28; // 7 dias * 4 refeições
    const completedDaysCount = completedDays.length;
    const completedMealsCount = Object.values(completedMeals).filter(Boolean).length;

    // Ponderação: 50% dias completos + 50% refeições
    const dayProgress = (completedDaysCount / totalDays) * 50;
    const mealProgress = (completedMealsCount / totalMeals) * 50;
    const totalPercent = Math.min(100, Math.round(dayProgress + mealProgress));

    const progressPercentEl = document.getElementById('sidebar-progress-percent');
    const progressBarEl = document.getElementById('sidebar-progress-bar');

    if (progressPercentEl) progressPercentEl.textContent = `${totalPercent}%`;
    if (progressBarEl) progressBarEl.style.width = `${totalPercent}%`;
  }

  // --- MODAL DE LEITOR DO PDF ORIGINAL (21 PÁGINAS) ---
  const btnOpenPdfModal = document.getElementById('btn-open-pdf-modal');
  const btnClosePdfModal = document.getElementById('btn-close-pdf-modal');
  const pdfModalOverlay = document.getElementById('pdf-modal-overlay');
  const pdfPageImage = document.getElementById('pdf-page-image');
  const readerPageIndicator = document.getElementById('reader-page-indicator');
  const btnReaderPrev = document.getElementById('btn-reader-prev');
  const btnReaderNext = document.getElementById('btn-reader-next');

  function updateReaderPage() {
    const pageStr = String(pdfCurrentPage).padStart(2, '0');
    pdfPageImage.src = `assets/pages/page_${pageStr}.jpg`;
    readerPageIndicator.textContent = `Página ${pdfCurrentPage} de ${PDF_TOTAL_PAGES}`;
  }

  if (btnOpenPdfModal) {
    btnOpenPdfModal.addEventListener('click', () => {
      pdfModalOverlay.classList.add('active');
      updateReaderPage();
    });
  }

  if (btnClosePdfModal) {
    btnClosePdfModal.addEventListener('click', () => {
      pdfModalOverlay.classList.remove('active');
    });
  }

  if (pdfModalOverlay) {
    pdfModalOverlay.addEventListener('click', (e) => {
      if (e.target === pdfModalOverlay) {
        pdfModalOverlay.classList.remove('active');
      }
    });
  }

  if (btnReaderPrev) {
    btnReaderPrev.addEventListener('click', () => {
      if (pdfCurrentPage > 1) {
        pdfCurrentPage--;
        updateReaderPage();
      }
    });
  }

  if (btnReaderNext) {
    btnReaderNext.addEventListener('click', () => {
      if (pdfCurrentPage < PDF_TOTAL_PAGES) {
        pdfCurrentPage++;
        updateReaderPage();
      }
    });
  }

  // Teclado para o leitor de PDF
  document.addEventListener('keydown', (e) => {
    if (!pdfModalOverlay.classList.contains('active')) return;
    if (e.key === 'ArrowLeft' && pdfCurrentPage > 1) {
      pdfCurrentPage--;
      updateReaderPage();
    } else if (e.key === 'ArrowRight' && pdfCurrentPage < PDF_TOTAL_PAGES) {
      pdfCurrentPage++;
      updateReaderPage();
    } else if (e.key === 'Escape') {
      pdfModalOverlay.classList.remove('active');
    }
  });

  // --- INICIALIZAÇÃO GERAL ---
  renderHormones();
  renderViloes();
  renderFoods();
  renderMovement();
  renderRoutines();
  loadGratitudes();
  renderDaysNav();
  renderActiveDay();
  renderShoppingList();
  renderExams();
  updateOverallProgress();
});
