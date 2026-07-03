/**
 * SPA Router — Leves para Servir PWA
 * Roteamento client-side com hash (#/route)
 * Sem dependências externas — puro JavaScript ES6+
 */

// ── State ──────────────────────────────────────────────────
const _routes = new Map();
let _currentRoute = null;
let _beforeEachGuard = null;
let _notFoundHandler = null;
let _transitionDuration = 200;

// ── Registro de Rotas ──────────────────────────────────────

/**
 * Registra uma rota
 * @param {string} path - ex: '/', '/dashboard', '/avatar'
 * @param {Function} handler - async ({ params, query }) => void
 * @param {{ requiresAuth?: boolean, meta?: Object }} [options]
 */
export function route(path, handler, options = {}) {
  _routes.set(path, { handler, ...options });
}

/**
 * Guard global executado antes de cada navegação
 * @param {Function} guard - async (to, from) => string|void
 * to.path, to.requiresAuth — retorne path para redirecionar, void para continuar
 */
export function beforeEach(guard) {
  _beforeEachGuard = guard;
}

/** Define o handler para rota não encontrada */
export function onNotFound(handler) {
  _notFoundHandler = handler;
}

// ── Navegação ──────────────────────────────────────────────

/**
 * Navega para uma rota
 * @param {string} path
 * @param {{ replace?: boolean, data?: Object }} [options]
 */
export function navigate(path, options = {}) {
  const { replace = false } = options;

  if (replace) {
    history.replaceState(null, '', `#${path}`);
  } else {
    history.pushState(null, '', `#${path}`);
  }

  _handleRoute(path);
}

/** Volta para a rota anterior */
export function back() {
  history.back();
}

/** Retorna a rota atual */
export function currentRoute() {
  return _currentRoute;
}

/** Retorna true se a rota atual corresponde ao padrão */
export function isActive(path) {
  return _currentRoute?.path === path;
}

// ── Inicialização ──────────────────────────────────────────

export function initRouter() {
  // Escuta o evento popstate (back/forward)
  window.addEventListener('popstate', () => {
    const path = _getHashPath();
    _handleRoute(path);
  });

  // Intercepta clicks em links com href="#/..."
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-route]');
    if (!link) return;
    e.preventDefault();
    navigate(link.dataset.route);
  });

  // Rota inicial
  const initial = _getHashPath();
  _handleRoute(initial || '/');
}

// ── Engine de Roteamento ───────────────────────────────────

async function _handleRoute(requestedPath) {
  const parsed = _parsePath(requestedPath);

  // Encontra a rota correspondente
  let match = _findRoute(parsed.path);

  if (!match) {
    if (_notFoundHandler) {
      _notFoundHandler(parsed);
    }
    return;
  }

  const to = {
    path: parsed.path,
    params: match.params,
    query: parsed.query,
    requiresAuth: match.route.requiresAuth,
    meta: match.route.meta || {},
  };

  const from = _currentRoute;

  // Guard global
  if (_beforeEachGuard) {
    const redirect = await _beforeEachGuard(to, from);
    if (typeof redirect === 'string') {
      navigate(redirect, { replace: true });
      return;
    }
  }

  _currentRoute = to;

  // Executa o handler da rota
  try {
    await match.route.handler(to);
  } catch (err) {
    console.error('[Router] Erro na rota:', requestedPath, err);
  }

  // Atualiza navegação ativa
  _updateActiveLinks(parsed.path);
}

function _findRoute(path) {
  // Match exato primeiro
  if (_routes.has(path)) {
    return { route: _routes.get(path), params: {} };
  }

  // Match com parâmetros dinâmicos (:param)
  for (const [routePath, routeConfig] of _routes) {
    const params = _matchDynamic(routePath, path);
    if (params !== null) {
      return { route: routeConfig, params };
    }
  }

  return null;
}

function _matchDynamic(routePath, actualPath) {
  const routeParts = routePath.split('/');
  const actualParts = actualPath.split('/');

  if (routeParts.length !== actualParts.length) return null;

  const params = {};

  for (let i = 0; i < routeParts.length; i++) {
    if (routeParts[i].startsWith(':')) {
      params[routeParts[i].slice(1)] = decodeURIComponent(actualParts[i]);
    } else if (routeParts[i] !== actualParts[i]) {
      return null;
    }
  }

  return params;
}

function _parsePath(hashPath) {
  const [pathPart, queryString] = (hashPath || '/').split('?');
  const query = {};

  if (queryString) {
    queryString.split('&').forEach(pair => {
      const [key, val] = pair.split('=');
      if (key) query[decodeURIComponent(key)] = decodeURIComponent(val || '');
    });
  }

  return { path: pathPart || '/', query };
}

function _getHashPath() {
  const hash = window.location.hash;
  return hash.startsWith('#') ? hash.slice(1) : '/';
}

function _updateActiveLinks(path) {
  document.querySelectorAll('[data-route]').forEach(el => {
    el.classList.toggle('active', el.dataset.route === path);
  });

  document.querySelectorAll('[data-route-starts]').forEach(el => {
    el.classList.toggle('active', path.startsWith(el.dataset.routeStarts));
  });
}
