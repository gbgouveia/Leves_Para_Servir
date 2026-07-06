import { getCollection, setDocument, deleteDocument, subscribeCollection } from '../../../src/js/firebase/firestore.service.js';

const JOURNEY_START_KEY = 'lps_journey_start_date';
let _records = [];
let _onUpdateCallback = null;
let _unsubscribe = null;

// ─── Inicialização e Inscrição em Tempo Real ────────────────────────────────
export async function initEvolutionData(onUpdate) {
  _onUpdateCallback = onUpdate;
  
  if (_unsubscribe) _unsubscribe();

  _unsubscribe = subscribeCollection('evolution_records', (records) => {
    _records = records.sort((a, b) => new Date(a.date) - new Date(b.date));
    if (_onUpdateCallback) _onUpdateCallback(_records);
  });

  // Aguarda carregamento inicial
  const initialData = await getCollection('evolution_records');
  _records = initialData.sort((a, b) => new Date(a.date) - new Date(b.date));
  return _records;
}

// ─── API Principal ─────────────────────────────────────────────────────────
export function getAllRecords() {
  return _records;
}

export async function saveRecord(data) {
  try {
    const journeyDay = calculateJourneyDay(data.date);

    const record = {
      id: data.date,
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
    };

    await setDocument('evolution_records', data.date, record);

    if (!getJourneyStartDate()) {
      setJourneyStartDate(data.date);
    }

    const initialData = await getCollection('evolution_records');
    _records = initialData.sort((a, b) => new Date(a.date) - new Date(b.date));
    if (_onUpdateCallback) _onUpdateCallback(_records);

    return { success: true, record };
  } catch (e) {
    console.error('[EvolutionData] Erro ao salvar registro no Firestore:', e);
    return { success: false, error: e.message };
  }
}

export async function deleteRecord(id) {
  try {
    await deleteDocument('evolution_records', id);
    const initialData = await getCollection('evolution_records');
    _records = initialData.sort((a, b) => new Date(a.date) - new Date(b.date));
    if (_onUpdateCallback) _onUpdateCallback(_records);
    return true;
  } catch (e) {
    console.error('[EvolutionData] Erro ao deletar registro no Firestore:', e);
    return false;
  }
}

export function getFirstRecord() {
  return _records.length > 0 ? _records[0] : null;
}

export function getLatestRecord() {
  return _records.length > 0 ? _records[_records.length - 1] : null;
}

export function getRecordByDay(day) {
  return _records.find(r => r.day === day) || null;
}

export function getClosestRecord(day) {
  if (_records.length === 0) return null;
  return _records.reduce((closest, current) => {
    const currentDiff = Math.abs(current.day - day);
    const closestDiff = Math.abs(closest.day - day);
    return currentDiff < closestDiff ? current : closest;
  });
}

export function interpolateRecord(day) {
  if (_records.length === 0) return null;
  if (_records.length === 1) return _records[0];

  const before = [..._records].reverse().find(r => r.day <= day);
  const after = _records.find(r => r.day >= day);

  if (!before) return after;
  if (!after) return before;
  if (before.day === after.day) return before;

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

export function getChartData(metric = 'weight') {
  return {
    days: _records.map(r => r.day),
    dates: _records.map(r => formatDate(r.date)),
    values: _records.map(r => {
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

export async function clearAllData() {
  for (const record of _records) {
    await deleteDocument('evolution_records', record.id);
  }
  localStorage.removeItem(JOURNEY_START_KEY);
}

function calculateJourneyDay(date) {
  const startDate = getJourneyStartDate();
  if (!startDate) return 1;

  const start = new Date(startDate);
  const current = new Date(date);
  const diffMs = current - start;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

export async function generateDemoData() {
  await clearAllData();

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 9);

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

    const factor = i * 0.5;
    await saveRecord({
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
