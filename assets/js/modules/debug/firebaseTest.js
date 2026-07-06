import { setDocument, getCollection } from '../../../../src/js/firebase/firestore.service.js';
import { isFirebaseConfigured } from '../../../../src/js/config/firebase.config.js';

export async function runFirebaseTest() {
  console.log('%c🔄 [Firebase Test] Iniciando auditoria de gravação...', 'color: #7E7975; font-weight: bold;');

  if (!isFirebaseConfigured()) {
    console.error('❌ [Firebase Test] Falha: Credenciais ausentes em firebase.config.js.');
    console.warn('%c⚠️ AVISO: O Firebase está rodando em modo Offline/Fallback (LocalStorage).', 'color: #C05C36; font-weight: bold; font-size: 14px;');
    console.log('%cPara habilitar o Firestore Real-time, abra o arquivo src/js/config/firebase.config.js e preencha as chaves "REPLACE_WITH_YOUR_...".', 'color: #6A8267;');
    return false;
  }

  try {
    const testDocId = 'test_doc_' + Date.now();
    const testData = {
      peso: 82,
      cintura: 94,
      energia: 7,
      humor: 8,
      createdAt: Date.now()
    };

    console.log('🔄 [Firebase Test] Tentando gravar documento no Firestore...', testData);
    
    // Tentativa de escrita direta sem depender do LocalStorage fallback
    const writeSuccess = await setDocument('test_audit', testDocId, testData);

    if (!writeSuccess) {
      console.error('❌ [Firebase Test] Erro ao gravar. Possível falha nas regras de segurança do Firebase ou Auth.');
      return false;
    }

    console.log('🔄 [Firebase Test] Documento gravado com sucesso. Efetuando leitura...');
    const data = await getCollection('test_audit');
    const readSuccess = data.find(d => d.id === testDocId);

    if (readSuccess) {
      console.log('%c✅ [Firebase Test] Firebase funcionando corretamente! Leitura e gravação validadas.', 'color: #6A8267; font-weight: bold; font-size: 14px;');
      return true;
    } else {
      console.error('❌ [Firebase Test] Falha na leitura. O documento foi salvo mas a query retornou vazia.');
      return false;
    }
  } catch (error) {
    console.error('❌ [Firebase Test] Exceção fatal durante o teste:', error.message);
    return false;
  }
}
