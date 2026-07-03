// Módulo de Check-in Interativo e Monitoramento de Saúde integrado com Firebase e LocalStorage
import { showToast } from './ui.js';
import { 
  isFirebaseActive, 
  saveDailyCheckin, 
  loadDailyCheckin, 
  saveWeightEntryFirebase, 
  loadWeightHistoryFirebase 
} from './firebase-service.js';

// Retorna a data atual no formato YYYY-MM-DD local
function getTodayDateString() {
  const t = new Date();
  const offset = t.getTimezoneOffset();
  const localDate = new Date(t.getTime() - (offset * 60 * 1000));
  return localDate.toISOString().split('T')[0];
}

export function initCheckIn() {
  const checkinForm = document.getElementById('checkin-form');
  const progressCircle = document.querySelector('.progress-circle-bar');
  const progressText = document.querySelector('.progress-percentage');
  const weightInput = document.getElementById('input-weight');
  const btnSaveWeight = document.getElementById('btn-save-weight');
  const weightHistoryContainer = document.getElementById('weight-history-container');

  if (!checkinForm) return;

  const today = getTodayDateString();

  // Configuração dos Sliders (Sliders de 0 a 10)
  const sliders = ['hunger', 'energy', 'sleep', 'mood'];
  sliders.forEach(id => {
    const slider = document.getElementById(`slider-${id}`);
    const valDisplay = document.getElementById(`val-${id}`);
    if (slider && valDisplay) {
      // Evento de arrastar
      slider.addEventListener('input', () => {
        valDisplay.textContent = slider.value;
      });
    }
  });

  // Carrega inicialmente do LocalStorage (resiliência e rapidez)
  loadDailyDataLocal();
  loadWeightHistoryLocal();
  updateProgress();

  // Escuta o evento de usuário do Firebase pronto (login efetuado) para carregar da nuvem
  document.addEventListener('firebase-user-ready', async () => {
    console.log("[Checkin] Usuário Firebase autenticado. Buscando dados na nuvem...");
    await loadDailyDataCloud();
    await loadWeightHistoryCloud();
  });

  // Escuta alterações nos checkboxes e inputs para salvar e atualizar o progresso
  checkinForm.addEventListener('change', async (e) => {
    updateProgress();
    await triggerSave();
  });

  // Escuta inputs de texto e salva ao desfocar ou mudar
  const textInputs = checkinForm.querySelectorAll('input[type="text"], textarea');
  textInputs.forEach(input => {
    input.addEventListener('change', async () => {
      await triggerSave();
    });
  });

  // Salvar peso semanal
  if (btnSaveWeight && weightInput) {
    btnSaveWeight.addEventListener('click', async () => {
      const weightVal = parseFloat(weightInput.value);
      if (isNaN(weightVal) || weightVal <= 0) {
        showToast('Por favor, insira um peso válido.', 'warning');
        return;
      }
      await saveWeightEntry(weightVal);
    });
  }

  // Coleta dados estruturados do formulário
  function collectFormData() {
    const formData = {};
    
    // Checkboxes
    const checkboxes = checkinForm.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      formData[cb.id] = cb.checked;
    });

    // Textos
    textInputs.forEach(input => {
      formData[input.id] = input.value;
    });

    // Sliders
    sliders.forEach(id => {
      const slider = document.getElementById(`slider-${id}`);
      if (slider) {
        formData[`slider_${id}`] = parseInt(slider.value, 10);
      }
    });

    return formData;
  }

  // Preenche o formulário com dados recuperados
  function fillFormData(data) {
    if (!data) return;

    // Checkboxes
    const checkboxes = checkinForm.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      if (data[cb.id] !== undefined) {
        cb.checked = data[cb.id];
      }
    });

    // Textos
    textInputs.forEach(input => {
      if (data[input.id] !== undefined) {
        input.value = data[input.id];
      }
    });

    // Sliders
    sliders.forEach(id => {
      const slider = document.getElementById(`slider-${id}`);
      const valDisplay = document.getElementById(`val-${id}`);
      const key = `slider_${id}`;
      if (slider && data[key] !== undefined) {
        slider.value = data[key];
        if (valDisplay) {
          valDisplay.textContent = data[key];
        }
      }
    });

    updateProgress();
  }

  // Salva dados diários (Firestore se ativo, senão LocalStorage)
  async function triggerSave() {
    const data = collectFormData();
    await saveDailyCheckin(today, data);
  }

  // Carrega dados locais (síncrono e imediato)
  function loadDailyDataLocal() {
    const saved = localStorage.getItem(`leves_checkin_${today}`);
    if (saved) {
      try {
        fillFormData(JSON.parse(saved));
      } catch (e) {
        console.error('Erro ao ler checkin local:', e);
      }
    }
  }

  // Carrega dados da nuvem do Firebase Firestore (assíncrono)
  async function loadDailyDataCloud() {
    const cloudData = await loadDailyCheckin(today);
    if (cloudData) {
      fillFormData(cloudData);
    }
  }

  // Calcula e atualiza o progresso dos Checkboxes na tela
  function updateProgress() {
    const checkboxes = checkinForm.querySelectorAll('input[type="checkbox"]');
    const total = checkboxes.length;
    let checked = 0;

    checkboxes.forEach(cb => {
      if (cb.checked) checked++;
    });

    const percentage = total > 0 ? Math.round((checked / total) * 100) : 0;

    if (progressText) {
      progressText.textContent = `${percentage}%`;
    }

    if (progressCircle) {
      const radius = parseFloat(progressCircle.getAttribute('r'));
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (percentage / 100) * circumference;
      progressCircle.style.strokeDashoffset = offset;
    }
  }

  // Salvar medição de peso
  async function saveWeightEntry(val) {
    const dateStr = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    let success = false;

    if (isFirebaseActive) {
      success = await saveWeightEntryFirebase(val, dateStr);
    }

    // Salva localmente (como cópia ou fallback caso Firebase offline)
    let history = [];
    const savedHistory = localStorage.getItem('leves_weight_history');
    if (savedHistory) {
      try {
        history = JSON.parse(savedHistory);
      } catch (e) {
        history = [];
      }
    }

    const newEntry = { date: dateStr, weight: val.toFixed(1) };
    const existingIndex = history.findIndex(entry => entry.date === newEntry.date);
    if (existingIndex !== -1) {
      history[existingIndex] = newEntry;
    } else {
      history.push(newEntry);
    }

    if (history.length > 4) {
      history.shift();
    }

    localStorage.setItem('leves_weight_history', JSON.stringify(history));

    if (isFirebaseActive && success) {
      await loadWeightHistoryCloud();
    } else {
      loadWeightHistoryLocal();
    }

    weightInput.value = '';
    showToast('Peso registrado com sucesso!', 'success');
  }

  // Carrega peso do LocalStorage
  function loadWeightHistoryLocal() {
    if (!weightHistoryContainer) return;
    const savedHistory = localStorage.getItem('leves_weight_history');
    renderWeightBadges(savedHistory ? JSON.parse(savedHistory) : []);
  }

  // Carrega peso do Firebase Firestore
  async function loadWeightHistoryCloud() {
    if (!weightHistoryContainer) return;
    const cloudHistory = await loadWeightHistoryFirebase();
    if (cloudHistory) {
      renderWeightBadges(cloudHistory);
    } else {
      loadWeightHistoryLocal();
    }
  }

  // Renderiza os crachás de peso na UI
  function renderWeightBadges(history) {
    weightHistoryContainer.innerHTML = '';
    if (!history || history.length === 0) {
      weightHistoryContainer.innerHTML = '<p style="margin: 0; font-size: 0.88rem; font-style: italic;">Nenhum peso registrado ainda.</p>';
      return;
    }
    history.forEach(entry => {
      const badge = document.createElement('div');
      badge.className = 'weight-history-badge';
      badge.innerHTML = `${entry.date}: <span>${entry.weight} kg</span>`;
      weightHistoryContainer.appendChild(badge);
    });
  }
}
