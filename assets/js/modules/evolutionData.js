/**
 * Módulo de Gerenciamento de Dados — Evolução Corporal
 * Leves para Servir — Sistema de Avatar Dinâmico
 *
 * Armazenamento atual: LocalStorage
 * Preparado para: Firebase Firestore (futura integração via firebase-service.js)
 */

const STORAGE_KEY = 'lps_evolution_records';
const JOURNEY_START_KEY = 'lps_journey_start_date';

// ─── Estrutura de um Registro ──────────────────────────────────────────────
/**
 * @typedef {Object} BodyMeasurements
 * @property {number} waist   - Cintura em cm
 * @property {number} hips    - Quadril em cm
 * @property {number} arm     - Braço (circunferência) em cm
 * @property {number} belly   - Barriga (abdômen) em cm
 * @property {number} thigh   - Coxa em cm
 */

/**
 * @typedef {Object} EvolutionRecord
 * @property {string} id          - ID único (timestamp)
 * @property {string} date        - Data ISO (YYYY-MM-DD)
 * @property {number} day         - Dia da jornada (1-40+)
 * @property {number} weight      - Peso em kg
 * @property {number} height      - Altura em cm
 * @property {BodyMeasurements} measurements - Medidas corporais
 * @property {string} notes       - Observações opcionais
 * @property {number} createdAt   - Timestamp de criação
 */

// ─── API Principal ─────────────────────────────────────────────────────────

/**
 * Retorna todos os registros ordenados por data (mais antigo primeiro)
 * @returns {EvolutionRecord[]}
 */
export function getAllRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const records = raw ? JSON.parse(raw) : [];
    return records.sort((a, b) => new Date(a.date) - new Date(b.date));
  } catch (e) {
    console.error('[EvolutionData] Erro ao ler registros:', e);
    return [];
  }
}

/**
 * Salva um novo registro de medidas
 * @param {Object} data - Dados do formulário
 * @returns {{ success: boolean, record?: EvolutionRecord, error?: string }}
 */
export function saveRecord(data) {
  try {
    const records = getAllRecords();

    // Determina o dia da jornada
    const journeyDay = calculateJourneyDay(data.date);

    // Verifica se já existe um registro para essa data (substitui)
    const existingIndex = records.findIndex(r => r.date === data.date);

    const record = {
      id: data.date, // Data como ID único (um registro por dia)
      date: data.date,
      day: journeyDay,
      weight: parseFloat(data.weight) || 0,
      height: parseFloat(data.height) || 165,
      measurements: {
        waist: parseFloat(data.waist) || 0,
        hips: parseFloat(data.hips) || 0,
        arm: parseFloat(data.arm) || 0,
        belly: parseFloat(data.belly) || 0,
        thigh: parseFloat(data.thigh) || 0,
      },
      notes: data.notes || '',
      createdAt: Date.now(),
    };

    if (existingIndex !== -1) {
      records[existingIndex] = record;
    } else {
      records.push(record);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));

    // Garante que a data de início da jornada seja registrada
    if (!getJourneyStartDate()) {
      setJourneyStartDate(data.date);
    }

    return { success: true, record };
  } catch (e) {
    console.error('[EvolutionData] Erro ao salvar registro:', e);
    return { success: false, error: e.message };
  }
}

/**
 * Deleta um registro por ID (data)
 * @param {string} id
 * @returns {boolean}
 */
export function deleteRecord(id) {
  try {
    const records = getAllRecords().filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (e) {
    console.error('[EvolutionData] Erro ao deletar registro:', e);
    return false;
  }
}

/**
 * Retorna o primeiro registro (Dia 1 / "Antes")
 * @returns {EvolutionRecord|null}
 */
export function getFirstRecord() {
  const records = getAllRecords();
  return records.length > 0 ? records[0] : null;
}

/**
 * Retorna o último registro (estado atual)
 * @returns {EvolutionRecord|null}
 */
export function getLatestRecord() {
  const records = getAllRecords();
  return records.length > 0 ? records[records.length - 1] : null;
}

/**
 * Retorna o registro de um dia específico da jornada
 * @param {number} day
 * @returns {EvolutionRecord|null}
 */
export function getRecordByDay(day) {
  const records = getAllRecords();
  return records.find(r => r.day === day) || null;
}

/**
 * Retorna o registro mais próximo de um dia específico
 * Usado para interpolar o avatar na timeline
 * @param {number} day
 * @returns {EvolutionRecord|null}
 */
export function getClosestRecord(day) {
  const records = getAllRecords();
  if (records.length === 0) return null;

  return records.reduce((closest, current) => {
    const currentDiff = Math.abs(current.day - day);
    const closestDiff = Math.abs(closest.day - day);
    return currentDiff < closestDiff ? current : closest;
  });
}

/**
 * Interpolação entre dois registros para um dado dia
 * Permite mostrar valores estimados entre dois pontos de dados reais
 * @param {number} day
 * @returns {EvolutionRecord|null}
 */
export function interpolateRecord(day) {
  const records = getAllRecords();
  if (records.length === 0) return null;
  if (records.length === 1) return records[0];

  // Encontra o registro anterior e posterior ao dia solicitado
  const before = [...records].reverse().find(r => r.day <= day);
  const after = records.find(r => r.day >= day);

  if (!before) return after;
  if (!after) return before;
  if (before.day === after.day) return before;

  // Fator de interpolação linear [0, 1]
  const t = (day - before.day) / (after.day - before.day);

  const lerp = (a, b) => a + (b - a) * t;

  return {
    ...before,
    day,
    weight: lerp(before.weight, after.weight),
    measurements: {
      waist: lerp(before.measurements.waist, after.measurements.waist),
      hips: lerp(before.measurements.hips, after.measurements.hips),
      arm: lerp(before.measurements.arm, after.measurements.arm),
      belly: lerp(before.measurements.belly, after.measurements.belly),
      thigh: lerp(before.measurements.thigh, after.measurements.thigh),
    },
  };
}

/**
 * Calcula estatísticas de progresso entre início e atualidade
 * @returns {Object|null}
 */
export function getProgressStats() {
  const first = getFirstRecord();
  const latest = getLatestRecord();

  if (!first || first.id === latest.id) return null;

  const diff = (a, b) => parseFloat((a - b).toFixed(1));
  const pct = (a, b) => b !== 0 ? parseFloat(((a - b) / b * 100).toFixed(1)) : 0;

  return {
    weightDiff: diff(latest.weight, first.weight),
    weightPct: pct(latest.weight, first.weight),
    waistDiff: diff(latest.measurements.waist, first.measurements.waist),
    hipsDiff: diff(latest.measurements.hips, first.measurements.hips),
    bellyDiff: diff(latest.measurements.belly, first.measurements.belly),
    thighDiff: diff(latest.measurements.thigh, first.measurements.thigh),
    armDiff: diff(latest.measurements.arm, first.measurements.arm),
    daysElapsed: latest.day - first.day,
  };
}

/**
 * Retorna os dados para o gráfico de evolução
 * @param {'weight'|'waist'|'hips'|'belly'|'thigh'|'arm'} metric
 * @returns {{ days: number[], values: number[], dates: string[] }}
 */
export function getChartData(metric = 'weight') {
  const records = getAllRecords();

  return {
    days: records.map(r => r.day),
    dates: records.map(r => formatDate(r.date)),
    values: records.map(r => {
      if (metric === 'weight') return r.weight;
      return r.measurements[metric] || 0;
    }),
  };
}

// ─── Utilitários ───────────────────────────────────────────────────────────

export function getJourneyStartDate() {
  return localStorage.getItem(JOURNEY_START_KEY);
}

export function setJourneyStartDate(date) {
  localStorage.setItem(JOURNEY_START_KEY, date);
}

export function clearAllData() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(JOURNEY_START_KEY);
}

/**
 * Calcula o dia da jornada com base na data de início
 * @param {string} date - Data no formato YYYY-MM-DD
 * @returns {number}
 */
function calculateJourneyDay(date) {
  const startDate = getJourneyStartDate();
  if (!startDate) return 1;

  const start = new Date(startDate);
  const current = new Date(date);
  const diffMs = current - start;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

/**
 * Formata data YYYY-MM-DD para DD/MM/YYYY
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Retorna a data de hoje no formato YYYY-MM-DD
 * @returns {string}
 */
export function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Gera registros de demonstração para teste
 * Simula uma jornada de 10 dias com evolução progressiva
 */
export function generateDemoData() {
  clearAllData();

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 9); // Começa 9 dias atrás

  const startValues = {
    weight: 72,
    height: 165,
    waist: 82,
    hips: 104,
    arm: 34,
    belly: 94,
    thigh: 62,
  };

  setJourneyStartDate(startDate.toISOString().split('T')[0]);

  for (let i = 0; i < 10; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];

    // Simula redução gradual das medidas
    const factor = i * 0.5;
    saveRecord({
      date: dateStr,
      weight: (startValues.weight - factor * 0.3).toFixed(1),
      height: startValues.height,
      waist: (startValues.waist - factor * 0.4).toFixed(1),
      hips: (startValues.hips - factor * 0.2).toFixed(1),
      arm: (startValues.arm - factor * 0.1).toFixed(1),
      belly: (startValues.belly - factor * 0.5).toFixed(1),
      thigh: (startValues.thigh - factor * 0.2).toFixed(1),
      notes: i === 0 ? 'Início da jornada!' : '',
    });
  }
}
