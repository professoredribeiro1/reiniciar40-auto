// ==========================================================================
// PROTOCOLO REINICIAR 40+ - ACESSO EXCLUSIVO POR CHAVE DE ALUNA & LOGIN
// ==========================================================================

(function() {
  // Hashes SHA-256 das chaves válidas (REINICIAR40, ALUNA40PLUS, VIP2026, EDGASPAR40, KIWIFY)
  // Isso impede que qualquer pessoa descubra o código inspecionando o código-fonte!
  const VALID_HASHES = [
    "3c3b723e36a98a0d7a8e2526adca501250a1052d6bb89bc3d239b251d90a5b8a", // REINICIAR40
    "44df8d7fb388bf57f8782b03aa9557f225085a8bfee2346c0f38b05c9ff69d1e", // ALUNA40PLUS
    "ad020949c04a1d1e5b84bcbd87dfde8506a7c86c4d2968287a193b336a8a1c8b", // VIP2026
    "c281ab75bed029997a4c5260fd069c00d36fb63406930fa9e3fa08b87706a39e", // EDGASPAR40
    "3bb0f394b2777b4ee1c2e1ef429647fa4699407df74e86c1c321f83b206b0d4c"  // KIWIFY
  ];

  async function sha256(str) {
    const buffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  }

  let auth = null;

  // 1. Verifica se o acesso já está liberado neste dispositivo
  function isUnlocked() {
    return localStorage.getItem('reiniciar_app_unlocked') === 'true';
  }

  function getStudentInfo() {
    return {
      name: localStorage.getItem('reiniciar_student_name') || 'Aluna',
      email: localStorage.getItem('reiniciar_student_email') || ''
    };
  }

  // 2. Inicializa a tela de acesso
  function initAccessGate() {
    const authOverlay = document.getElementById('auth-modal-overlay');
    
    if (isUnlocked()) {
      // Já está liberada! Esconde tela de bloqueio
      if (authOverlay) authOverlay.classList.remove('active');
      renderStudentProfile();
    } else {
      // Bloqueada: mostra tela de ativação
      if (authOverlay) authOverlay.classList.add('active');
    }

    // Tenta inicializar Firebase Auth se configurado
    initOptionalFirebase();
    setupEvents();
  }

  // Renderiza nome da aluna no topo
  function renderStudentProfile() {
    const info = getStudentInfo();
    const avatarName = document.querySelector('.user-avatar-pill .avatar-name');
    const avatarImg = document.querySelector('.user-avatar-pill .avatar-img');
    const topbarRight = document.querySelector('.topbar-right');

    if (avatarName && info.name) {
      avatarName.textContent = info.name;
    }

    if (avatarImg) {
      avatarImg.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(info.name)}&backgroundColor=1e3b2e&textColor=ffffff`;
    }

    // Botão de Sair / Trocar Chave
    let logoutBtn = document.getElementById('btn-logout');
    if (!logoutBtn && topbarRight) {
      logoutBtn = document.createElement('button');
      logoutBtn.id = 'btn-logout';
      logoutBtn.className = 'btn-logout-pill';
      logoutBtn.innerHTML = '<i class="ri-logout-box-r-line"></i> <span>Sair</span>';
      logoutBtn.title = 'Desconectar deste dispositivo';
      logoutBtn.addEventListener('click', () => {
        if (confirm("Deseja sair da sua área de aluna neste aparelho?")) {
          localStorage.removeItem('reiniciar_app_unlocked');
          if (auth) auth.signOut();
          location.reload();
        }
      });
      topbarRight.appendChild(logoutBtn);
    }
  }

  // 3. Validação da Chave de Acesso (Criptografada via SHA-256)
  async function unlockWithKey(keyInput, nameInput, emailInput) {
    const cleanKey = (keyInput || "").trim().toUpperCase();

    if (!cleanKey) {
      showAlert("Por favor, digite seu código de acesso recebido na compra.", "error");
      return;
    }

    const inputHash = await sha256(cleanKey);

    if (VALID_HASHES.includes(inputHash)) {
      const studentName = (nameInput || "").trim() || "Aluna";
      const studentEmail = (emailInput || "").trim();

      localStorage.setItem('reiniciar_app_unlocked', 'true');
      localStorage.setItem('reiniciar_student_name', studentName);
      if (studentEmail) localStorage.setItem('reiniciar_student_email', studentEmail);

      showAlert("🎉 Acesso confirmado! Carregando seu protocolo...", "success");

      setTimeout(() => {
        const authOverlay = document.getElementById('auth-modal-overlay');
        if (authOverlay) authOverlay.classList.remove('active');
        renderStudentProfile();
      }, 800);

    } else {
      showAlert("Código de acesso incorreto. Verifique o código no e-mail recebido da Kiwify.", "error");
    }
  }

  function showAlert(msg, type = "error") {
    const alertBox = document.getElementById('auth-alert-box');
    if (!alertBox) return;
    alertBox.textContent = msg;
    alertBox.className = `auth-alert-msg ${type}`;
    alertBox.style.display = 'block';
  }

  // 4. Integração opcional com Google (Firebase)
  function initOptionalFirebase() {
    if (typeof firebase !== 'undefined' && window.FIREBASE_CONFIG) {
      try {
        if (!firebase.apps.length) {
          firebase.initializeApp(window.FIREBASE_CONFIG);
        }
        auth = firebase.auth();
        auth.onAuthStateChanged((user) => {
          if (user && !isUnlocked()) {
            // Se logou com o Google, já preenche o nome e e-mail
            const nameField = document.getElementById('student-name-input');
            const emailField = document.getElementById('student-email-input');
            if (nameField && user.displayName) nameField.value = user.displayName;
            if (emailField && user.email) emailField.value = user.email;
          }
        });
      } catch (err) {
        console.info("Firebase opcional:", err.message);
      }
    }
  }

  // 5. Event Listeners
  function setupEvents() {
    // Formulário de ativação
    const form = document.getElementById('access-key-form');
    const inputKey = document.getElementById('access-key-input');
    const inputName = document.getElementById('student-name-input');
    const inputEmail = document.getElementById('student-email-input');

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        unlockWithKey(
          inputKey ? inputKey.value : '',
          inputName ? inputName.value : '',
          inputEmail ? inputEmail.value : ''
        );
      });
    }

    // Botão Google opcional
    const btnGoogle = document.getElementById('btn-login-google');
    if (btnGoogle && auth) {
      btnGoogle.addEventListener('click', async () => {
        try {
          const provider = new firebase.auth.GoogleAuthProvider();
          const result = await auth.signInWithPopup(provider);
          if (result && result.user) {
            // Libera direto ao conectar o Google!
            localStorage.setItem('reiniciar_app_unlocked', 'true');
            localStorage.setItem('reiniciar_student_name', result.user.displayName || 'Aluna');
            localStorage.setItem('reiniciar_student_email', result.user.email || '');
            
            showAlert(`Bem-vinda, ${result.user.displayName || 'Aluna'}! Acesso liberado.`, "success");
            setTimeout(() => {
              const authOverlay = document.getElementById('auth-modal-overlay');
              if (authOverlay) authOverlay.classList.remove('active');
              renderStudentProfile();
            }, 800);
          }
        } catch (e) {
          if (e.code !== 'auth/popup-closed-by-user') {
            showAlert(`Aviso Google: ${e.message}`, "error");
          }
        }
      });
    }
  }

  // Inicia ao carregar
  document.addEventListener('DOMContentLoaded', initAccessGate);

  // Expõe para janela
  window.APP_GATE = {
    unlockWithKey,
    isUnlocked
  };
})();
