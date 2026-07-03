/**
 * Service Worker — Leves para Servir PWA
 * Estratégia: Cache-First para assets estáticos, Network-First para dados
 * Versão: 1.0.0
 */

const CACHE_VERSION = 'lps-v1.0.0';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const DYNAMIC_CACHE = `${CACHE_VERSION}-dynamic`;
const API_CACHE = `${CACHE_VERSION}-api`;

// Assets críticos — pré-carregados na instalação
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/src/css/design-system.css',
  '/src/css/app.css',
  '/src/css/auth.css',
  '/src/css/dashboard.css',
  '/src/css/components.css',
  '/src/css/avatar.css',
  '/src/css/checkin.css',
  '/src/css/journey.css',
  '/src/css/products.css',
  '/src/css/achievements.css',
  '/src/js/app.js',
  '/src/js/config/app.config.js',
  '/src/js/utils/router.js',
  '/src/js/utils/formatters.js',
  '/src/js/utils/animations.js',
  '/src/js/utils/bmi.js',
  '/src/js/components/navigation.js',
  '/src/js/components/toast.js',
  '/src/js/components/modal.js',
  '/src/js/components/loader.js',
  '/assets/images/logo.png',
];

// URLs que NUNCA devem ser cacheadas
const NEVER_CACHE = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'googleapis.com/auth',
];

// ── Install ────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  console.log('[SW] Installing v1.0.0...');

  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('[SW] Pre-caching static assets...');
        // Usa addAll com fallback individual para não falhar por um arquivo
        return Promise.allSettled(
          STATIC_ASSETS.map(url =>
            cache.add(url).catch(err => console.warn(`[SW] Failed to cache ${url}:`, err))
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});

// ── Activate ───────────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');

  event.waitUntil(
    Promise.all([
      // Remove caches antigos
      caches.keys().then(keys =>
        Promise.all(
          keys
            .filter(key => !key.startsWith(CACHE_VERSION))
            .map(key => {
              console.log('[SW] Deleting old cache:', key);
              return caches.delete(key);
            })
        )
      ),
      // Assume controle imediato
      self.clients.claim(),
    ])
  );
});

// ── Fetch ──────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignora non-GET
  if (request.method !== 'GET') return;

  // Ignora Chrome extensions e auth/API calls
  if (url.protocol === 'chrome-extension:') return;
  if (NEVER_CACHE.some(domain => url.hostname.includes(domain))) return;

  // Estratégia baseada no tipo de recurso
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request));
  } else if (isNavigationRequest(request)) {
    event.respondWith(networkFirstWithFallback(request));
  } else {
    event.respondWith(networkFirst(request));
  }
});

// ── Estratégias de Cache ───────────────────────────────────────────────────

/** Cache First — para assets estáticos (CSS, JS, imagens) */
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('Recurso não disponível offline.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain' },
    });
  }
}

/** Network First — com fallback para cache */
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || new Response(JSON.stringify({ error: 'Offline' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

/** Network First para navegação, com fallback para /index.html (SPA) */
async function networkFirstWithFallback(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // Fallback para SPA shell
    const cached = await caches.match('/index.html');
    if (cached) return cached;

    return new Response(
      `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Leves para Servir — Offline</title>
      <style>
        body{font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;
             min-height:100svh;margin:0;background:#FAF9F6;color:#4A4643;text-align:center;padding:24px}
        h1{color:#879F84;font-size:1.5rem;margin-bottom:8px}
        p{color:#7E7975;font-size:0.95rem}
        button{margin-top:20px;padding:12px 28px;background:#879F84;color:white;border:none;
               border-radius:100px;font-size:0.95rem;cursor:pointer}
      </style></head><body>
      <div>
        <h1>🌿 Leves para Servir</h1>
        <p>Você está offline. Verifique sua conexão e tente novamente.</p>
        <button onclick="location.reload()">Tentar novamente</button>
      </div>
      </body></html>`,
      { headers: { 'Content-Type': 'text/html' } }
    );
  }
}

// ── Push Notifications (FCM) ───────────────────────────────────────────────
self.addEventListener('push', (event) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body || 'Uma nova mensagem para você! 🌿',
    icon: '/assets/images/icon-192.png',
    badge: '/assets/images/icon-192.png',
    image: data.image,
    data: { url: data.url || '/' },
    actions: [
      { action: 'open', title: 'Abrir', icon: '/assets/images/icon-192.png' },
      { action: 'close', title: 'Fechar' },
    ],
    vibrate: [100, 50, 100],
    requireInteraction: false,
    tag: data.tag || 'lps-notification',
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Leves para Servir', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'close') return;

  const url = event.notification.data?.url || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(clients => {
      const existingClient = clients.find(c => c.url === url && 'focus' in c);
      if (existingClient) return existingClient.focus();
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});

// ── Background Sync (preparado para futura integração) ────────────────────
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-checkin') {
    event.waitUntil(syncPendingData('checkin'));
  } else if (event.tag === 'sync-measurements') {
    event.waitUntil(syncPendingData('measurements'));
  }
});

async function syncPendingData(type) {
  // Recupera dados pendentes do IndexedDB ou localStorage
  const pending = getPendingFromStorage(type);
  if (!pending.length) return;

  // Sincroniza com Firebase quando voltar online
  // Esta lógica será implementada quando o Firebase estiver configurado
  console.log(`[SW] Syncing ${pending.length} pending ${type} records...`);
}

function getPendingFromStorage(type) {
  try {
    // Acessa via postMessage ao cliente para ler localStorage
    // (SW não tem acesso direto ao localStorage)
    return [];
  } catch { return []; }
}

// ── Helpers ────────────────────────────────────────────────────────────────
function isStaticAsset(url) {
  const staticExtensions = ['.css', '.js', '.png', '.jpg', '.jpeg', '.svg',
                             '.webp', '.woff', '.woff2', '.ttf', '.ico', '.glb'];
  return staticExtensions.some(ext => url.pathname.endsWith(ext));
}

function isNavigationRequest(request) {
  return request.mode === 'navigate' ||
    (request.method === 'GET' && request.headers.get('accept')?.includes('text/html'));
}
