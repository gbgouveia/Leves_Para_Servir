/**
 * Firebase Configuration — Leves para Servir PWA
 *
 * ⚠️  IMPORTANTE: Substitua os valores abaixo pelas credenciais
 *     reais do seu projeto Firebase.
 *
 * Como obter:
 *   1. Acesse https://console.firebase.google.com
 *   2. Selecione (ou crie) o projeto "leves-para-servir"
 *   3. Configurações do projeto → Seus apps → Web app
 *   4. Copie o objeto firebaseConfig
 *   5. Cole substituindo os valores PLACEHOLDER abaixo
 *
 * Serviços necessários (ativar no console Firebase):
 *   ✅ Authentication (Email/Password + Google)
 *   ✅ Firestore Database
 *   ✅ Storage
 *   ✅ Hosting
 *   🔜 Cloud Messaging (futuro — notificações)
 *   🔜 Analytics (futuro)
 */

// ── Firebase Config Object ─────────────────────────────────
export const firebaseConfig = {
  apiKey:            "REPLACE_WITH_YOUR_API_KEY",
  authDomain:        "REPLACE_WITH_YOUR_AUTH_DOMAIN",
  projectId:         "REPLACE_WITH_YOUR_PROJECT_ID",
  storageBucket:     "REPLACE_WITH_YOUR_STORAGE_BUCKET",
  messagingSenderId: "REPLACE_WITH_YOUR_MESSAGING_SENDER_ID",
  appId:             "REPLACE_WITH_YOUR_APP_ID",
  measurementId:     "REPLACE_WITH_YOUR_MEASUREMENT_ID", // Opcional (Analytics)
};

// ── Coleções Firestore ─────────────────────────────────────
export const COLLECTIONS = {
  USERS:           'users',
  PROFILE:         'profile',
  MEASUREMENTS:    'measurements',
  CHECKINS:        'checkins',
  JOURNEY:         'journey',
  ACHIEVEMENTS:    'achievements',
  FAVORITES:       'favorites',
  CART:            'cart',
  PRODUCTS:        'products',
  JOURNEY_CONTENT: 'journey_content',
  VERSES:          'verses',
  CHALLENGES:      'challenges',
  CONFIG:          'config',
  ANALYTICS:       'analytics',
};

// ── Firebase CDN URLs ──────────────────────────────────────
export const FIREBASE_SDK = {
  // Usar a mesma versão em todos os imports
  VERSION: '10.7.1',
  BASE:    'https://www.gstatic.com/firebasejs/10.7.1',
};

export const FIREBASE_URLS = {
  app:       `${FIREBASE_SDK.BASE}/firebase-app.js`,
  auth:      `${FIREBASE_SDK.BASE}/firebase-auth.js`,
  firestore: `${FIREBASE_SDK.BASE}/firebase-firestore.js`,
  storage:   `${FIREBASE_SDK.BASE}/firebase-storage.js`,
  analytics: `${FIREBASE_SDK.BASE}/firebase-analytics.js`,
};

// ── Verificação de Configuração ────────────────────────────
export function isFirebaseConfigured() {
  return !Object.values(firebaseConfig).some(v => v.startsWith('REPLACE_WITH'));
}
