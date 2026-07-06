/**
 * Firestore Service — Leves para Servir PWA
 *
 * CRUD genérico para Firestore com fallback para LocalStorage.
 * Cada operação é automaticamente escopada ao UID do usuário autenticado.
 * Dados nunca são compartilhados entre usuárias.
 */

import { FEATURES, STORAGE_KEYS } from '../config/app.config.js';
import { firebaseConfig, COLLECTIONS, isFirebaseConfigured } from '../config/firebase.config.js';
import { getCurrentUID } from './auth.service.js';

// Instâncias do Firestore
let _db = null;
let _firestoreFns = null;

// ── Inicialização ──────────────────────────────────────────

export async function initFirestore() {
  if (!FEATURES.FIREBASE_SYNC || !isFirebaseConfigured()) {
    console.warn('[Firestore] Usando LocalStorage como fallback.');
    return false;
  }

  try {
    const { initializeApp, getApps } = await import(
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js'
    );
    const firestore = await import(
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js'
    );

    const app = getApps().length === 0
      ? initializeApp(firebaseConfig)
      : getApps()[0];

    _db = firestore.getFirestore(app);
    _firestoreFns = firestore;

    // Habilita persistência offline
    try {
      await firestore.enableMultiTabIndexedDbPersistence(_db);
    } catch (err) {
      if (err.code === 'failed-precondition') {
        // Múltiplas abas — usa persistência simples
        await firestore.enableIndexedDbPersistence(_db);
      }
    }

    return true;
  } catch (err) {
    console.error('[Firestore] Erro ao inicializar:', err);
    return false;
  }
}

// ── Caminhos de Coleção ────────────────────────────────────

function userColPath(collection) {
  const uid = getCurrentUID();
  if (!uid) throw new Error('Usuária não autenticada.');
  return `${COLLECTIONS.USERS}/${uid}/${collection}`;
}

// ── CRUD Genérico ──────────────────────────────────────────

/**
 * Cria ou atualiza um documento
 * @param {string} collection
 * @param {string} docId
 * @param {Object} data
 * @returns {Promise<boolean>}
 */
export async function setDocument(collection, docId, data) {
  const payload = {
    ...data,
    updatedAt: Date.now(),
  };

  if (_db) {
    try {
      const { doc, setDoc, serverTimestamp } = _firestoreFns;
      const ref = doc(_db, userColPath(collection), docId);
      await setDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      return true;
    } catch (err) {
      console.error(`[Firestore] setDocument(${collection}/${docId}):`, err);
    }
  }

  // Fallback: LocalStorage
  return localSet(collection, docId, payload);
}

/**
 * Adiciona um documento com ID automático
 * @param {string} collection
 * @param {Object} data
 * @returns {Promise<string|null>} - ID do documento criado
 */
export async function addDocument(collection, data) {
  const id = generateId();
  const payload = {
    ...data,
    id,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  if (_db) {
    try {
      const { collection: col, doc, setDoc, serverTimestamp } = _firestoreFns;
      const colRef = col(_db, userColPath(collection));
      const docRef = doc(colRef, id);
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return id;
    } catch (err) {
      console.error(`[Firestore] addDocument(${collection}):`, err);
    }
  }

  localSet(collection, id, payload);
  return id;
}

/**
 * Lê um documento
 * @param {string} collection
 * @param {string} docId
 * @returns {Promise<Object|null>}
 */
export async function getDocument(collection, docId) {
  if (_db) {
    try {
      const { doc, getDoc } = _firestoreFns;
      const ref = doc(_db, userColPath(collection), docId);
      const snap = await getDoc(ref);
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (err) {
      console.error(`[Firestore] getDocument(${collection}/${docId}):`, err);
    }
  }

  return localGet(collection, docId);
}

/**
 * Lê todos os documentos de uma coleção
 * @param {string} collection
 * @param {{ field: string, op: string, value: any }[]} [filters]
 * @param {{ field: string, dir?: 'asc'|'desc' }} [orderBy]
 * @param {number} [limitN]
 * @returns {Promise<Object[]>}
 */
export async function getCollection(collection, filters = [], orderBy = null, limitN = null) {
  if (_db) {
    try {
      const {
        collection: col, query, where, orderBy: fb_orderBy,
        limit, getDocs
      } = _firestoreFns;

      let q = col(_db, userColPath(collection));
      const constraints = [];

      filters.forEach(f => constraints.push(where(f.field, f.op, f.value)));
      if (orderBy) constraints.push(fb_orderBy(orderBy.field, orderBy.dir || 'asc'));
      if (limitN) constraints.push(limit(limitN));

      if (constraints.length > 0) q = query(q, ...constraints);

      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (err) {
      console.error(`[Firestore] getCollection(${collection}):`, err);
    }
  }

  return localGetAll(collection);
}

/**
 * Deleta um documento
 * @param {string} collection
 * @param {string} docId
 * @returns {Promise<boolean>}
 */
export async function deleteDocument(collection, docId) {
  if (_db) {
    try {
      const { doc, deleteDoc } = _firestoreFns;
      await deleteDoc(doc(_db, userColPath(collection), docId));
      return true;
    } catch (err) {
      console.error(`[Firestore] deleteDocument(${collection}/${docId}):`, err);
    }
  }

  return localDelete(collection, docId);
}

/**
 * Observa em tempo real uma coleção
 * @param {string} collection
 * @param {Function} callback
 * @returns {Function} unsubscribe
 */
export function subscribeCollection(collection, callback) {
  if (!_db) {
    // Fallback: leitura única
    setTimeout(() => callback(localGetAll(collection)), 0);
    return () => {};
  }

  try {
    const { collection: col, onSnapshot } = _firestoreFns;
    const colRef = col(_db, userColPath(collection));
    return onSnapshot(colRef, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  } catch (err) {
    console.error(`[Firestore] subscribeCollection(${collection}):`, err);
    return () => {};
  }
}

// ── Coleção Pública de Produtos ────────────────────────────

export async function getProducts(filters = []) {
  if (_db) {
    try {
      const { collection: col, query, where, getDocs, orderBy } = _firestoreFns;
      let q = col(_db, COLLECTIONS.PRODUCTS);
      const constraints = [];
      filters.forEach(f => constraints.push(where(f.field, f.op, f.value)));
      constraints.push(orderBy('name', 'asc'));
      if (constraints.length) q = query(q, ...constraints);
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (err) {
      console.error('[Firestore] getProducts:', err);
    }
  }

  // Fallback: dados mock
  return getMockProducts();
}

// ── LocalStorage Fallback ──────────────────────────────────

function getLocalKey(collection) {
  const uid = getCurrentUID() || 'local';
  return `lps_db_${uid}_${collection}`;
}

function localSet(collection, id, data) {
  try {
    const key = getLocalKey(collection);
    const store = JSON.parse(localStorage.getItem(key) || '{}');
    store[id] = data;
    localStorage.setItem(key, JSON.stringify(store));
    return true;
  } catch { return false; }
}

function localGet(collection, id) {
  try {
    const store = JSON.parse(localStorage.getItem(getLocalKey(collection)) || '{}');
    return store[id] || null;
  } catch { return null; }
}

function localGetAll(collection) {
  try {
    const store = JSON.parse(localStorage.getItem(getLocalKey(collection)) || '{}');
    return Object.values(store).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  } catch { return []; }
}

function localDelete(collection, id) {
  try {
    const key = getLocalKey(collection);
    const store = JSON.parse(localStorage.getItem(key) || '{}');
    delete store[id];
    localStorage.setItem(key, JSON.stringify(store));
    return true;
  } catch { return false; }
}

// ── Utilitários ────────────────────────────────────────────

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Dados mock de produtos (sem Firebase)
function getMockProducts() {
  return [
    {
      id: 'creatina',
      name: 'Creatina Pura',
      description: 'Creatina monohidratada 100% pura para desempenho e recuperação',
      price: 89.90,
      category: 'Suplementos',
      stock: 50,
      images: ['assets/images/creatina.png'],
      benefits: ['Aumenta força', 'Recuperação muscular', 'Performance'],
      rating: 4.8,
      reviewCount: 124,
    },
    {
      id: 'levedo',
      name: 'Levedo de Cerveja',
      description: 'Rico em vitaminas do complexo B, minerais e aminoácidos essenciais',
      price: 49.90,
      category: 'Vitaminas',
      stock: 80,
      images: ['assets/images/logo.png'],
      benefits: ['Cabelo e unhas', 'Energia', 'Imunidade'],
      rating: 4.6,
      reviewCount: 87,
    },
  ];
}
