/**
 * Firebase Authentication Service — Leves para Servir PWA
 *
 * Gerencia: Login, Cadastro, Google OAuth, Logout, Recuperação de senha
 * Cada usuária tem ambiente completamente isolado via Firebase Auth UID
 */

import { FEATURES } from '../config/app.config.js';
import { firebaseConfig, isFirebaseConfigured } from '../config/firebase.config.js';

// Estado global de autenticação
let _auth = null;
let _currentUser = null;
let _authListeners = [];

// ── Inicialização ──────────────────────────────────────────

/**
 * Inicializa o Firebase Auth
 * @returns {Promise<boolean>} - true se inicializado com sucesso
 */
export async function initAuth() {
  if (!FEATURES.FIREBASE_AUTH || !isFirebaseConfigured()) {
    console.warn('[Auth] Firebase não configurado. Usando modo offline.');
    return false;
  }

  try {
    const { initializeApp, getApps } = await import(
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js'
    );
    const { getAuth, onAuthStateChanged } = await import(
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js'
    );

    // Evita inicializar duas vezes
    const app = getApps().length === 0
      ? initializeApp(firebaseConfig)
      : getApps()[0];

    _auth = getAuth(app);

    // Observa mudanças no estado de autenticação
    onAuthStateChanged(_auth, (user) => {
      _currentUser = user;
      _authListeners.forEach(cb => cb(user));
    });

    return true;
  } catch (err) {
    console.error('[Auth] Erro ao inicializar:', err);
    return false;
  }
}

// ── Observadores ───────────────────────────────────────────

/**
 * Registra um listener para mudanças no estado de auth
 * @param {Function} callback - (user | null) => void
 * @returns {Function} - unsubscribe function
 */
export function onAuthChange(callback) {
  _authListeners.push(callback);
  // Dispara imediatamente com o estado atual
  callback(_currentUser);
  return () => {
    _authListeners = _authListeners.filter(cb => cb !== callback);
  };
}

/** Retorna o usuário atual ou null */
export function getCurrentUser() {
  return _currentUser;
}

/** Retorna o UID do usuário atual ou null */
export function getCurrentUID() {
  return _currentUser?.uid || null;
}

/** Retorna true se há usuário autenticado */
export function isAuthenticated() {
  return _currentUser !== null;
}

// ── Login com Email/Senha ──────────────────────────────────

/**
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{success: boolean, user?: Object, error?: string}>}
 */
export async function loginWithEmail(email, password) {
  if (!_auth) return mockLogin(email);

  try {
    const { signInWithEmailAndPassword } = await import(
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js'
    );
    const credential = await signInWithEmailAndPassword(_auth, email, password);
    return { success: true, user: credential.user };
  } catch (err) {
    return { success: false, error: translateAuthError(err.code) };
  }
}

// ── Cadastro ───────────────────────────────────────────────

/**
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{success: boolean, user?: Object, error?: string}>}
 */
export async function registerWithEmail(name, email, password) {
  if (!_auth) return mockLogin(email, name);

  try {
    const {
      createUserWithEmailAndPassword,
      updateProfile,
      sendEmailVerification,
    } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');

    const credential = await createUserWithEmailAndPassword(_auth, email, password);
    const user = credential.user;

    // Atualiza nome no perfil
    await updateProfile(user, { displayName: name });

    // Envia email de verificação
    try { await sendEmailVerification(user); } catch (_) {}

    return { success: true, user };
  } catch (err) {
    return { success: false, error: translateAuthError(err.code) };
  }
}

// ── Google Sign-In ─────────────────────────────────────────

/**
 * @returns {Promise<{success: boolean, user?: Object, isNew?: boolean, error?: string}>}
 */
export async function loginWithGoogle() {
  if (!_auth) return { success: false, error: 'Firebase não configurado.' };

  try {
    const {
      GoogleAuthProvider,
      signInWithPopup,
      getAdditionalUserInfo,
    } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');

    const provider = new GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');
    provider.setCustomParameters({ prompt: 'select_account' });

    const credential = await signInWithPopup(_auth, provider);
    const isNew = getAdditionalUserInfo(credential)?.isNewUser;

    return { success: true, user: credential.user, isNew };
  } catch (err) {
    if (err.code === 'auth/popup-closed-by-user') {
      return { success: false, error: null }; // Usuária cancelou — sem mensagem de erro
    }
    return { success: false, error: translateAuthError(err.code) };
  }
}

// ── Recuperação de Senha ───────────────────────────────────

/**
 * @param {string} email
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function sendPasswordReset(email) {
  if (!_auth) return { success: false, error: 'Firebase não configurado.' };

  try {
    const { sendPasswordResetEmail } = await import(
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js'
    );
    await sendPasswordResetEmail(_auth, email);
    return { success: true };
  } catch (err) {
    return { success: false, error: translateAuthError(err.code) };
  }
}

// ── Logout ────────────────────────────────────────────────

/**
 * @returns {Promise<boolean>}
 */
export async function logout() {
  if (!_auth) {
    _currentUser = null;
    _authListeners.forEach(cb => cb(null));
    return true;
  }

  try {
    const { signOut } = await import(
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js'
    );
    await signOut(_auth);
    return true;
  } catch (err) {
    console.error('[Auth] Erro ao sair:', err);
    return false;
  }
}

// ── Atualizar Perfil ───────────────────────────────────────

/**
 * @param {{ displayName?: string, photoURL?: string }} updates
 * @returns {Promise<boolean>}
 */
export async function updateUserProfile(updates) {
  if (!_currentUser) return false;
  if (!_auth) return false;

  try {
    const { updateProfile } = await import(
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js'
    );
    await updateProfile(_currentUser, updates);
    return true;
  } catch (err) {
    console.error('[Auth] Erro ao atualizar perfil:', err);
    return false;
  }
}

// ── Mock Login (sem Firebase) ──────────────────────────────
// Usado quando FEATURES.FIREBASE_AUTH = false

function mockLogin(email, name = null) {
  const mockUser = {
    uid: 'local-user-' + Date.now(),
    email,
    displayName: name || email.split('@')[0],
    photoURL: null,
    emailVerified: true,
    isAnonymous: false,
  };

  _currentUser = mockUser;
  localStorage.setItem('lps_mock_user', JSON.stringify(mockUser));
  _authListeners.forEach(cb => cb(mockUser));

  return { success: true, user: mockUser };
}

/** Restaura mock user do localStorage (desenvolvimento) */
export function restoreMockSession() {
  if (FEATURES.FIREBASE_AUTH) return;
  try {
    const saved = localStorage.getItem('lps_mock_user');
    if (saved) {
      _currentUser = JSON.parse(saved);
      _authListeners.forEach(cb => cb(_currentUser));
    }
  } catch { /* ignore */ }
}

// ── Tradução de Erros Firebase ─────────────────────────────

function translateAuthError(code) {
  const errors = {
    'auth/user-not-found':        'Nenhuma conta encontrada com este e-mail.',
    'auth/wrong-password':        'Senha incorreta. Tente novamente.',
    'auth/email-already-in-use':  'Este e-mail já está cadastrado.',
    'auth/weak-password':         'A senha deve ter pelo menos 6 caracteres.',
    'auth/invalid-email':         'Endereço de e-mail inválido.',
    'auth/too-many-requests':     'Muitas tentativas. Tente novamente em alguns minutos.',
    'auth/network-request-failed':'Verifique sua conexão com a internet.',
    'auth/popup-blocked':         'Popup bloqueado. Permita popups para login com Google.',
    'auth/account-exists-with-different-credential':
                                  'Este e-mail já está cadastrado com outro método de login.',
    'auth/user-disabled':         'Esta conta foi desativada. Entre em contato com o suporte.',
    'auth/expired-action-code':   'O link expirou. Solicite um novo.',
    'auth/invalid-action-code':   'O link é inválido. Solicite um novo.',
  };

  return errors[code] || 'Ocorreu um erro inesperado. Tente novamente.';
}
