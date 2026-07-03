/**
 * Auth Page — Leves para Servir PWA
 * Login, Cadastro, Google Sign-In, Recuperação de senha
 */

import { loginWithEmail, registerWithEmail, loginWithGoogle, sendPasswordReset } from '../firebase/auth.service.js';
import { navigate } from '../utils/router.js';
import { showToast } from '../components/toast.js';
import { setLoading } from '../components/loader.js';
import { validateEmail, validatePassword, validateName } from '../utils/validators.js';

// ── Template HTML da Página Auth ──────────────────────────

export function renderAuthPage() {
  return `
  <div class="auth-view" id="auth-view">
    <div class="auth-container">

      <!-- Painel de Marca (Desktop) -->
      <aside class="auth-brand-panel">
        <div class="deco-circle"></div>
        <div class="deco-circle"></div>

        <div class="auth-brand-logo">
          <img src="assets/images/logo.png" alt="Logo Leves para Servir" onerror="this.style.display='none'">
          <span>Leves para Servir</span>
        </div>

        <div class="auth-brand-tagline">
          <h1>Cuide do templo que Deus lhe confiou.</h1>
          <p>Uma jornada de 40 dias de autocuidado, saúde e espiritualidade para mulheres que amam e servem ao Senhor.</p>
        </div>

        <div class="auth-brand-verse">
          <blockquote>"Não sabeis que o vosso corpo é o templo do Espírito Santo, que está em vós?"</blockquote>
          <cite>1 Coríntios 6:19</cite>
        </div>
      </aside>

      <!-- Painel do Formulário -->
      <main class="auth-form-panel">
        <!-- Logo Mobile -->
        <div class="auth-mobile-header">
          <div class="auth-mobile-logo">
            <img src="assets/images/logo.png" alt="Logo" onerror="this.style.display='none'">
            <span>Leves para Servir</span>
          </div>
          <p class="caption">Mordomia e autocuidado cristão</p>
        </div>

        <!-- Tabs -->
        <div class="auth-tabs" role="tablist" aria-label="Modo de acesso">
          <button class="auth-tab active" id="tab-login" role="tab" aria-selected="true"
                  onclick="switchAuthTab('login')">
            Entrar
          </button>
          <button class="auth-tab" id="tab-register" role="tab" aria-selected="false"
                  onclick="switchAuthTab('register')">
            Criar Conta
          </button>
        </div>

        <!-- Formulário de Login -->
        <div id="login-form-container">
          <div class="auth-form-header">
            <h2>Bem-vinda de volta! 🌿</h2>
            <p>Entre na sua conta para continuar sua jornada.</p>
          </div>
          <form class="auth-form" id="login-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="login-email">E-mail</label>
              <div class="form-input-wrapper has-icon">
                <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
                <input type="email" id="login-email" class="form-input" placeholder="seu@email.com"
                       autocomplete="email" inputmode="email" required>
              </div>
              <span class="form-error" id="login-email-error" hidden></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="login-password">Senha</label>
              <div class="form-input-wrapper has-icon">
                <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input type="password" id="login-password" class="form-input" placeholder="Sua senha"
                       autocomplete="current-password" required>
                <button type="button" class="input-toggle" onclick="togglePasswordVisibility('login-password')" aria-label="Mostrar senha">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
              </div>
              <span class="form-error" id="login-password-error" hidden></span>
            </div>

            <div class="auth-forgot-line">
              <button type="button" class="auth-forgot-link" onclick="showForgotPassword()">
                Esqueci minha senha
              </button>
            </div>

            <button type="submit" class="btn btn-primary btn-full btn-lg" id="login-btn">
              Entrar na minha jornada
            </button>

            <div class="auth-divider">
              <span>ou continue com</span>
            </div>

            <button type="button" class="btn-google" id="google-login-btn" onclick="handleGoogleLogin()">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continuar com Google
            </button>
          </form>
        </div>

        <!-- Formulário de Cadastro -->
        <div id="register-form-container" hidden>
          <div class="auth-form-header">
            <h2>Comece sua jornada! ✨</h2>
            <p>Crie sua conta gratuita e inicie os 40 dias.</p>
          </div>
          <form class="auth-form" id="register-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="register-name">Seu nome</label>
              <div class="form-input-wrapper has-icon">
                <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>
                </svg>
                <input type="text" id="register-name" class="form-input" placeholder="Maria Silva"
                       autocomplete="name" required>
              </div>
              <span class="form-error" id="register-name-error" hidden></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="register-email">E-mail</label>
              <div class="form-input-wrapper has-icon">
                <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
                <input type="email" id="register-email" class="form-input" placeholder="seu@email.com"
                       autocomplete="email" inputmode="email" required>
              </div>
              <span class="form-error" id="register-email-error" hidden></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="register-password">Senha</label>
              <div class="form-input-wrapper has-icon">
                <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input type="password" id="register-password" class="form-input" placeholder="Mínimo 6 caracteres"
                       autocomplete="new-password" required>
                <button type="button" class="input-toggle" onclick="togglePasswordVisibility('register-password')" aria-label="Mostrar senha">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
              </div>
              <div class="password-strength" id="strength-bars">
                <div class="strength-bar" id="str-1"></div>
                <div class="strength-bar" id="str-2"></div>
                <div class="strength-bar" id="str-3"></div>
                <div class="strength-bar" id="str-4"></div>
              </div>
              <span class="form-error" id="register-password-error" hidden></span>
            </div>

            <p class="auth-terms">
              Ao criar conta, você concorda com os
              <a href="#/termos">Termos de Uso</a> e
              <a href="#/privacidade">Política de Privacidade</a>.
            </p>

            <button type="submit" class="btn btn-primary btn-full btn-lg" id="register-btn">
              Criar minha conta
            </button>

            <div class="auth-divider"><span>ou</span></div>

            <button type="button" class="btn-google" onclick="handleGoogleLogin()">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Cadastrar com Google
            </button>
          </form>
        </div>

        <!-- Tela de Recuperação de Senha -->
        <div id="forgot-form-container" hidden>
          <button class="auth-back-btn" onclick="showLoginForm()">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
            </svg>
            Voltar
          </button>
          <div class="auth-form-header">
            <h2>Recuperar senha 🔑</h2>
            <p>Digite seu e-mail e enviaremos um link para redefinir sua senha.</p>
          </div>
          <form class="auth-form" id="forgot-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="forgot-email">E-mail</label>
              <div class="form-input-wrapper has-icon">
                <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
                <input type="email" id="forgot-email" class="form-input" placeholder="seu@email.com"
                       autocomplete="email" inputmode="email">
              </div>
              <span class="form-error" id="forgot-email-error" hidden></span>
            </div>
            <button type="submit" class="btn btn-primary btn-full btn-lg" id="forgot-btn">
              Enviar link de recuperação
            </button>
          </form>
        </div>
      </main>
    </div>
  </div>
  `;
}

// ── Inicialização da Página ────────────────────────────────

export function initAuthPage() {
  // Eventos dos formulários
  document.getElementById('login-form')?.addEventListener('submit', handleLogin);
  document.getElementById('register-form')?.addEventListener('submit', handleRegister);
  document.getElementById('forgot-form')?.addEventListener('submit', handleForgotPassword);

  // Indicador de força da senha
  document.getElementById('register-password')?.addEventListener('input', (e) => {
    updatePasswordStrength(e.target.value);
  });

  // Expõe funções globais chamadas inline nos botões
  window.switchAuthTab = switchAuthTab;
  window.togglePasswordVisibility = togglePasswordVisibility;
  window.showForgotPassword = showForgotPassword;
  window.showLoginForm = showLoginForm;
  window.handleGoogleLogin = handleGoogleLogin;
}

// ── Handlers ───────────────────────────────────────────────

async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  // Valida
  let hasError = false;
  if (!validateEmail(email)) {
    showFieldError('login-email-error', 'Digite um e-mail válido.');
    hasError = true;
  } else clearFieldError('login-email-error');

  if (!password) {
    showFieldError('login-password-error', 'Digite sua senha.');
    hasError = true;
  } else clearFieldError('login-password-error');

  if (hasError) return;

  const btn = document.getElementById('login-btn');
  btn.classList.add('loading');

  const result = await loginWithEmail(email, password);

  btn.classList.remove('loading');

  if (result.success) {
    showToast('Bem-vinda de volta! 🌿', 'success');
    navigate('/dashboard', { replace: true });
  } else if (result.error) {
    showToast(result.error, 'error');
  }
}

async function handleRegister(e) {
  e.preventDefault();

  const name     = document.getElementById('register-name').value.trim();
  const email    = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  let hasError = false;

  if (!validateName(name)) {
    showFieldError('register-name-error', 'Digite seu nome completo.');
    hasError = true;
  } else clearFieldError('register-name-error');

  if (!validateEmail(email)) {
    showFieldError('register-email-error', 'Digite um e-mail válido.');
    hasError = true;
  } else clearFieldError('register-email-error');

  const pwdValidation = validatePassword(password);
  if (!pwdValidation.valid) {
    showFieldError('register-password-error', pwdValidation.message);
    hasError = true;
  } else clearFieldError('register-password-error');

  if (hasError) return;

  const btn = document.getElementById('register-btn');
  btn.classList.add('loading');

  const result = await registerWithEmail(name, email, password);
  btn.classList.remove('loading');

  if (result.success) {
    showToast(`Bem-vinda, ${name}! Sua jornada começa agora. ✨`, 'success');
    navigate('/dashboard', { replace: true });
  } else if (result.error) {
    showToast(result.error, 'error');
  }
}

async function handleForgotPassword(e) {
  e.preventDefault();

  const email = document.getElementById('forgot-email').value.trim();

  if (!validateEmail(email)) {
    showFieldError('forgot-email-error', 'Digite um e-mail válido.');
    return;
  }
  clearFieldError('forgot-email-error');

  const btn = document.getElementById('forgot-btn');
  btn.classList.add('loading');

  const result = await sendPasswordReset(email);
  btn.classList.remove('loading');

  if (result.success) {
    showToast('Link enviado! Verifique seu e-mail. 📬', 'success');
    showLoginForm();
  } else {
    showToast(result.error || 'Erro ao enviar. Tente novamente.', 'error');
  }
}

async function handleGoogleLogin() {
  const btn = document.getElementById('google-login-btn') ||
              document.querySelector('.btn-google');
  if (btn) btn.classList.add('loading');

  const result = await loginWithGoogle();
  if (btn) btn.classList.remove('loading');

  if (result.success) {
    const msg = result.isNew
      ? `Bem-vinda, ${result.user.displayName}! Sua jornada começa agora. ✨`
      : `Bem-vinda de volta, ${result.user.displayName}! 🌿`;
    showToast(msg, 'success');
    navigate('/dashboard', { replace: true });
  } else if (result.error) {
    showToast(result.error, 'error');
  }
}

// ── UI Helpers ─────────────────────────────────────────────

function switchAuthTab(tab) {
  const loginContainer    = document.getElementById('login-form-container');
  const registerContainer = document.getElementById('register-form-container');
  const loginTab          = document.getElementById('tab-login');
  const registerTab       = document.getElementById('tab-register');
  const forgotContainer   = document.getElementById('forgot-form-container');

  forgotContainer.hidden = true;

  if (tab === 'login') {
    loginContainer.hidden = false;
    registerContainer.hidden = true;
    loginTab.classList.add('active');
    loginTab.setAttribute('aria-selected', 'true');
    registerTab.classList.remove('active');
    registerTab.setAttribute('aria-selected', 'false');
  } else {
    loginContainer.hidden = true;
    registerContainer.hidden = false;
    registerTab.classList.add('active');
    registerTab.setAttribute('aria-selected', 'true');
    loginTab.classList.remove('active');
    loginTab.setAttribute('aria-selected', 'false');
  }
}

function showForgotPassword() {
  document.getElementById('login-form-container').hidden = true;
  document.getElementById('register-form-container').hidden = true;
  document.getElementById('forgot-form-container').hidden = false;
}

function showLoginForm() {
  document.getElementById('forgot-form-container').hidden = true;
  switchAuthTab('login');
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
}

function showFieldError(errorId, message) {
  const el = document.getElementById(errorId);
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  el.previousElementSibling?.querySelector?.('.form-input')?.classList.add('error');
}

function clearFieldError(errorId) {
  const el = document.getElementById(errorId);
  if (!el) return;
  el.textContent = '';
  el.hidden = true;
}

function updatePasswordStrength(password) {
  const bars = ['str-1', 'str-2', 'str-3', 'str-4'];
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const classes = ['weak', 'fair', 'good', 'strong'];
  bars.forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = 'strength-bar';
    if (i < score) el.classList.add(classes[score - 1] || 'weak');
  });
}
