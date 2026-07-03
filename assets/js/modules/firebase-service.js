// Módulo de Serviço Firebase (Hosting, Firestore, Auth) com Fallback Local Resiliente
// Carregamento dinâmico do SDK para evitar travamento da aplicação caso offline ou sob bloqueio de CORS

// Credenciais do Firebase ofuscadas (criptografia Base64 para proteção contra bots e crawlers públicos)
const obfuscatedConfig = {
  apiKey: "QUl6YVN5Q3lTYXctVEZfQW1FM2dmMmVuVS1GWXd6d3RWYnoyb2RB",
  authDomain: "bGV2ZXNwYXJhc2VydmlyLmZpcmViYXNlYXBwLmNvbQ==",
  projectId: "bGV2ZXNwYXJhc2Vydmly",
  storageBucket: "bGV2ZXNwYXJhc2VydmlyLmZpcmViYXNlc3RvcmFnZS5hcHA=",
  messagingSenderId: "MTE4NDQ2OTkzNzky",
  appId: "MToxMTg0NDY5OTM3OTI6d2ViOmZlOGYxMWI2NWY2MGViNjhhZjkxNjU="
};

// Decodificação das credenciais em tempo de execução
const firebaseConfig = {
  apiKey: atob(obfuscatedConfig.apiKey),
  authDomain: atob(obfuscatedConfig.authDomain),
  projectId: atob(obfuscatedConfig.projectId),
  storageBucket: atob(obfuscatedConfig.storageBucket),
  messagingSenderId: atob(obfuscatedConfig.messagingSenderId),
  appId: atob(obfuscatedConfig.appId)
};

export let isFirebaseActive = false;
let db = null;
let auth = null;
let currentUserId = null;

// Referências dinâmicas para as funções do SDK
let firestoreSDK = null;
let authSDK = null;

// Inicialização Assíncrona via CDN Dinâmico
async function initFirebase() {
  if (firebaseConfig.apiKey === "YOUR_API_KEY_HERE" || !firebaseConfig.apiKey) {
    console.info("%c[Firebase] Usando armazenamento LocalStorage (Chaves de API não configuradas).", "color: #adb593; font-weight: bold;");
    return;
  }

  try {
    console.log("[Firebase] Tentando carregar módulos da nuvem...");
    
    // Importações dinâmicas assíncronas
    const appModule = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
    const firestoreModule = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const authModule = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");

    const app = appModule.initializeApp(firebaseConfig);
    db = firestoreModule.getFirestore(app);
    auth = authModule.getAuth(app);
    
    firestoreSDK = firestoreModule;
    authSDK = authModule;
    
    isFirebaseActive = true;
    console.info("%c[Firebase] Inicializado com sucesso. Conectando em nuvem...", "color: #879f84; font-weight: bold;");
    
    // Login Anônimo
    await authSDK.signInAnonymously(auth);

    authSDK.onAuthStateChanged(auth, (user) => {
      if (user) {
        currentUserId = user.uid;
        document.dispatchEvent(new CustomEvent('firebase-user-ready', { detail: user.uid }));
      }
    });
  } catch (error) {
    console.warn("[Firebase] Erro de rede ou restrição de CORS ao carregar SDK. Ativando fallback local.", error);
    isFirebaseActive = false;
  }
}

// Dispara a inicialização em segundo plano
initFirebase();

/* ==========================================================================
   MÉTODOS DE CHECK-IN DIÁRIO (FIRESTORE / FALLBACK LOCALSTORAGE)
   ========================================================================== */

// Salvar Check-in
export async function saveDailyCheckin(date, data) {
  if (isFirebaseActive && currentUserId && db && firestoreSDK) {
    try {
      const { doc, setDoc } = firestoreSDK;
      const docRef = doc(db, "checkins", `${currentUserId}_${date}`);
      await setDoc(docRef, {
        userId: currentUserId,
        date: date,
        updatedAt: new Date().toISOString(),
        ...data
      }, { merge: true });
      return true;
    } catch (e) {
      console.error("[Firebase Firestore] Erro ao salvar check-in:", e);
      saveToLocalStorage(date, data);
      return false;
    }
  } else {
    saveToLocalStorage(date, data);
    return true;
  }
}

// Carregar Check-in
export async function loadDailyCheckin(date) {
  if (isFirebaseActive && currentUserId && db && firestoreSDK) {
    try {
      const { doc, getDoc } = firestoreSDK;
      const docRef = doc(db, "checkins", `${currentUserId}_${date}`);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data();
      }
    } catch (e) {
      console.error("[Firebase Firestore] Erro ao carregar check-in:", e);
    }
  }
  return loadFromLocalStorage(date);
}

// Métodos auxiliares de LocalStorage
function saveToLocalStorage(date, data) {
  localStorage.setItem(`leves_checkin_${date}`, JSON.stringify(data));
}

function loadFromLocalStorage(date) {
  const saved = localStorage.getItem(`leves_checkin_${date}`);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch (e) {
    return null;
  }
}

/* ==========================================================================
   MÉTODOS DE REGISTRO E HISTÓRICO DE PESO
   ========================================================================== */

// Salvar Entrada de Peso
export async function saveWeightEntryFirebase(weightVal, dateStr) {
  if (isFirebaseActive && currentUserId && db && firestoreSDK) {
    try {
      const { collection, addDoc } = firestoreSDK;
      const colRef = collection(db, "weights");
      await addDoc(colRef, {
        userId: currentUserId,
        weight: weightVal,
        date: dateStr,
        timestamp: new Date().toISOString()
      });
      return true;
    } catch (e) {
      console.error("[Firebase Firestore] Erro ao registrar peso:", e);
      return false;
    }
  }
  return false;
}

// Carregar Histórico de Peso (4 últimos)
export async function loadWeightHistoryFirebase() {
  if (isFirebaseActive && currentUserId && db && firestoreSDK) {
    try {
      const { collection, query, where, orderBy, limit, getDocs } = firestoreSDK;
      const colRef = collection(db, "weights");
      const q = query(
        colRef,
        where("userId", "==", currentUserId),
        orderBy("timestamp", "desc"),
        limit(4)
      );
      
      const querySnapshot = await getDocs(q);
      const history = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        history.push({
          date: data.date,
          weight: data.weight
        });
      });
      return history.reverse();
    } catch (e) {
      console.error("[Firebase Firestore] Erro ao carregar histórico de peso:", e);
    }
  }
  return null;
}
