/**
 * App Configuration — Leves para Servir PWA
 * Constantes globais, feature flags, configurações
 */

// ── Identidade do App ──────────────────────────────────────
export const APP = {
  NAME:        'Leves para Servir',
  SHORT_NAME:  'Leves',
  VERSION:     '2.0.0',
  TAGLINE:     'Mordomia e autocuidado integral para mulheres que servem ao Senhor',
  WEBSITE:     'https://levesparaservir.com.br',
  SUPPORT:     'contato@levesparaservir.com.br',
  INSTAGRAM:   'https://instagram.com/levesparaservir',
  WHATSAPP:    'https://wa.me/5511999999999',
};

// ── Feature Flags ──────────────────────────────────────────
// Controla quais funcionalidades estão ativas
export const FEATURES = {
  FIREBASE_AUTH:    false,  // ← Mude para true após configurar Firebase
  FIREBASE_SYNC:    false,  // ← Mude para true após configurar Firebase
  THREE_AVATAR:     true,   // Avatar 3D Three.js
  PRODUCTS_STORE:   true,   // Loja de produtos
  JOURNEY_CONTENT:  true,   // Jornada 40 dias
  ACHIEVEMENTS:     true,   // Sistema de conquistas
  DARK_MODE:        true,   // Modo escuro
  OFFLINE_CACHE:    true,   // Cache offline (Service Worker)
  NOTIFICATIONS:    false,  // Push notifications (FCM — futuro)
  AI_ANALYSIS:      false,  // IA para análise (futuro)
  STRIPE_PAYMENTS:  false,  // Pagamentos (futuro)
};

// ── Jornada ────────────────────────────────────────────────
export const JOURNEY = {
  TOTAL_DAYS:       40,
  START_DATE_KEY:   'lps_journey_start',
};

// ── Armazenamento Local ────────────────────────────────────
export const STORAGE_KEYS = {
  USER_PROFILE:     'lps_user_profile',
  MEASUREMENTS:     'lps_measurements',
  CHECKINS:         'lps_checkins',
  JOURNEY_DATA:     'lps_journey_data',
  ACHIEVEMENTS:     'lps_achievements',
  CART:             'lps_cart',
  FAVORITES:        'lps_favorites',
  SETTINGS:         'lps_settings',
  THEME:            'lps_theme',
  JOURNEY_START:    'lps_journey_start',
  LAST_SYNC:        'lps_last_sync',
};

// ── Avatar 3D ──────────────────────────────────────────────
export const AVATAR_CONFIG = {
  // Caminho para o modelo GLB
  // IMPORTANTE: forneça um modelo GLB feminino com morph targets:
  //   - waist_expand, waist_reduce
  //   - hips_expand, hips_reduce
  //   - belly_expand, belly_reduce
  //   - arms_expand, arms_reduce
  //   - thighs_expand, thighs_reduce
  // Fontes: ReadyPlayerMe.com, Mixamo, modelo custom Blender
  MODEL_PATH: '/assets/models/avatar-female.glb',

  // Fallback: mostra placeholder geométrico se modelo não existir
  USE_PLACEHOLDER: true,

  // Configurações da câmera
  CAMERA: {
    FOV:      45,
    NEAR:     0.1,
    FAR:      100,
    POSITION: { x: 0, y: 1.2, z: 3.5 },
    TARGET:   { x: 0, y: 1.0, z: 0 },
  },

  // Configurações da cena
  SCENE: {
    BG_COLOR:   0x0D0E0B,
    FOG_COLOR:  0x0D0E0B,
    FOG_NEAR:   5,
    FOG_FAR:    15,
  },

  // Animação de respiração
  BREATHING: {
    AMPLITUDE:  0.012,
    FREQUENCY:  0.8,  // Hz
  },

  // Valores de referência para morph targets (corpo neutro)
  BASE_MEASUREMENTS: {
    weight: 65,
    height: 163,
    waist:  72,
    hips:   98,
    arm:    30,
    belly:  82,
    thigh:  56,
  },
};

// ── Chart.js ───────────────────────────────────────────────
export const CHART_CONFIG = {
  FONT_FAMILY: "'Poppins', sans-serif",
  COLORS: {
    sage:    '#879F84',
    sageDark:'#6A8267',
    gold:    '#C5A059',
    error:   '#E07A5F',
    info:    '#4A90D9',
    purple:  '#9B7EBD',
    grid:    'rgba(135, 159, 132, 0.08)',
  },
};

// ── CDN URLs (Three.js, Chart.js, GSAP) ───────────────────
export const CDN = {
  THREE:          'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  THREE_LOADER:   'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js',
  THREE_CONTROLS: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js',
  CHART_JS:       'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js',
  GSAP:           'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js',
  GSAP_ST:        'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js',
};

// ── Conquistas ─────────────────────────────────────────────
export const ACHIEVEMENTS_LIST = [
  { id: 'first_checkin',   emoji: '🌱', name: 'Primeiro Passo',     desc: 'Realizou seu primeiro check-in',         condition: (s) => s.totalCheckins >= 1 },
  { id: 'day_7',           emoji: '⭐', name: '7 Dias',              desc: 'Completou 7 dias de jornada',            condition: (s) => s.journeyDays >= 7 },
  { id: 'day_15',          emoji: '💪', name: '15 Dias',             desc: 'Metade da jornada concluída!',           condition: (s) => s.journeyDays >= 15 },
  { id: 'day_30',          emoji: '🔥', name: '30 Dias',             desc: 'Mês inteiro de dedicação!',             condition: (s) => s.journeyDays >= 30 },
  { id: 'day_40',          emoji: '🏆', name: 'Jornada Completa',    desc: 'Você completou os 40 dias! Parabéns!',   condition: (s) => s.journeyDays >= 40 },
  { id: 'water_goal',      emoji: '💧', name: 'Sede Saciada',        desc: 'Bateu a meta de água por 7 dias',        condition: (s) => s.waterStreak >= 7 },
  { id: 'first_kg',        emoji: '⚖️', name: 'Primeiro Resultado', desc: 'Perdeu seu primeiro quilograma',         condition: (s) => s.weightLoss >= 1 },
  { id: 'first_prayer',    emoji: '🙏', name: 'Em Oração',           desc: 'Registrou sua primeira oração',          condition: (s) => s.prayers >= 1 },
  { id: 'streak_7',        emoji: '✨', name: 'Consistência',         desc: '7 dias consecutivos de check-in',       condition: (s) => s.currentStreak >= 7 },
  { id: 'measurements_5',  emoji: '📏', name: 'Acompanhando',         desc: 'Registrou medidas 5 vezes',              condition: (s) => s.measurementCount >= 5 },
];

// ── Versículo Padrão (fallback) ────────────────────────────
export const DEFAULT_VERSE = {
  text: 'Tudo posso naquele que me fortalece.',
  reference: 'Filipenses 4:13',
};

// ── Configurações de Performance ───────────────────────────
export const PERFORMANCE = {
  DEBOUNCE_DELAY:   300,   // ms
  THROTTLE_DELAY:   100,   // ms
  LAZY_LOAD_OFFSET: '200px',
  MAX_CACHED_ITEMS: 100,
};
