/**
 * Módulo de Gráficos de Evolução — Leves para Servir
 * Canvas API nativa — Sem dependências externas
 */

// Paleta do design system Leves para Servir
const COLORS = {
  primary: '#879F84',
  primaryDark: '#6A8267',
  gold: '#C5A059',
  goldLight: '#E4C68B',
  beige: '#F5EFEA',
  warm: '#7E7975',
  white: '#FFFFFF',
  grid: 'rgba(135, 159, 132, 0.12)',
  text: '#4A4643',
};

// Configuração das métricas disponíveis
export const METRICS_CONFIG = {
  weight: { label: 'Peso (kg)',    color: '#6A8267', unit: 'kg' },
  waist:  { label: 'Cintura (cm)', color: '#C5A059', unit: 'cm' },
  hips:   { label: 'Quadril (cm)', color: '#879F84', unit: 'cm' },
  belly:  { label: 'Barriga (cm)', color: '#E07A5F', unit: 'cm' },
  thigh:  { label: 'Coxa (cm)',    color: '#9B7EBD', unit: 'cm' },
  arm:    { label: 'Braço (cm)',   color: '#4A90D9', unit: 'cm' },
};

/**
 * Renderiza um gráfico de linha elegante no canvas
 * @param {HTMLCanvasElement} canvas
 * @param {Object} chartData - { days, dates, values }
 * @param {string} metric
 * @param {Object} options
 */
export function renderLineChart(canvas, chartData, metric = 'weight', options = {}) {
  if (!canvas || !chartData || !chartData.values || chartData.values.length === 0) {
    renderEmptyState(canvas);
    return;
  }

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;

  // Ajusta tamanho do canvas para DPI alta (retina)
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const W = rect.width;
  const H = rect.height;

  // Margens
  const margin = { top: 24, right: 24, bottom: 52, left: 52 };
  const plotW = W - margin.left - margin.right;
  const plotH = H - margin.top - margin.bottom;

  const config = METRICS_CONFIG[metric] || METRICS_CONFIG.weight;
  const { values, days, dates } = chartData;

  // Intervalo de valores
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;
  const padding = range * 0.15;

  const yMin = minVal - padding;
  const yMax = maxVal + padding;

  // Funções de projeção
  const xProj = (i) => margin.left + (i / Math.max(values.length - 1, 1)) * plotW;
  const yProj = (v) => margin.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  // ── Limpa canvas ──
  ctx.clearRect(0, 0, W, H);

  // ── Fundo ──
  ctx.fillStyle = COLORS.white;
  ctx.fillRect(0, 0, W, H);

  // ── Grid horizontal ──
  const gridLines = 5;
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);

  for (let i = 0; i <= gridLines; i++) {
    const y = margin.top + (i / gridLines) * plotH;
    ctx.beginPath();
    ctx.moveTo(margin.left, y);
    ctx.lineTo(margin.left + plotW, y);
    ctx.stroke();

    // Label do eixo Y
    const val = yMax - (i / gridLines) * (yMax - yMin);
    ctx.fillStyle = COLORS.warm;
    ctx.font = `400 10px Poppins, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(val.toFixed(1), margin.left - 8, y + 4);
  }
  ctx.setLineDash([]);

  // ── Linha da área (gradiente preenchido abaixo da linha) ──
  const gradient = ctx.createLinearGradient(0, margin.top, 0, margin.top + plotH);
  gradient.addColorStop(0, hexToRgba(config.color, 0.28));
  gradient.addColorStop(1, hexToRgba(config.color, 0.02));

  ctx.beginPath();
  ctx.moveTo(xProj(0), yProj(values[0]));
  for (let i = 1; i < values.length; i++) {
    // Curva suave (bezier)
    const prevX = xProj(i - 1);
    const currX = xProj(i);
    const prevY = yProj(values[i - 1]);
    const currY = yProj(values[i]);
    const cpX1 = prevX + (currX - prevX) * 0.4;
    const cpX2 = prevX + (currX - prevX) * 0.6;
    ctx.bezierCurveTo(cpX1, prevY, cpX2, currY, currX, currY);
  }
  ctx.lineTo(xProj(values.length - 1), margin.top + plotH);
  ctx.lineTo(xProj(0), margin.top + plotH);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  // ── Linha principal ──
  ctx.beginPath();
  ctx.moveTo(xProj(0), yProj(values[0]));
  for (let i = 1; i < values.length; i++) {
    const prevX = xProj(i - 1);
    const currX = xProj(i);
    const prevY = yProj(values[i - 1]);
    const currY = yProj(values[i]);
    const cpX1 = prevX + (currX - prevX) * 0.4;
    const cpX2 = prevX + (currX - prevX) * 0.6;
    ctx.bezierCurveTo(cpX1, prevY, cpX2, currY, currX, currY);
  }
  ctx.strokeStyle = config.color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // ── Pontos nos dados ──
  values.forEach((v, i) => {
    const x = xProj(i);
    const y = yProj(v);

    // Sombra do ponto
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(config.color, 0.15);
    ctx.fill();

    // Ponto
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.white;
    ctx.fill();
    ctx.strokeStyle = config.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Label do eixo X (datas, apenas alguns para não sobrelotar)
    const step = Math.ceil(values.length / 6);
    if (i % step === 0 || i === values.length - 1) {
      ctx.fillStyle = COLORS.warm;
      ctx.font = `400 9px Poppins, sans-serif`;
      ctx.textAlign = 'center';
      const label = dates ? dates[i] : `Dia ${days[i]}`;
      ctx.fillText(label, x, H - margin.bottom + 16);
    }
  });

  // ── Destaque: primeiro e último ponto ──
  const drawHighlight = (i, color) => {
    const x = xProj(i);
    const y = yProj(values[i]);

    ctx.beginPath();
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = COLORS.white;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Tooltip com valor
    const val = values[i].toFixed(1);
    const label = `${val} ${config.unit}`;
    const tw = ctx.measureText(label).width + 16;
    const tx = Math.min(Math.max(x - tw / 2, margin.left), W - margin.right - tw);
    const ty = y - 28;

    ctx.fillStyle = color;
    roundRect(ctx, tx, ty, tw, 20, 6);
    ctx.fill();

    ctx.fillStyle = COLORS.white;
    ctx.font = `600 10px Poppins, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, tx + tw / 2, ty + 13);
  };

  drawHighlight(0, COLORS.warm);
  drawHighlight(values.length - 1, config.color);

  // ── Label do eixo X ──
  ctx.fillStyle = COLORS.warm;
  ctx.font = `500 11px Poppins, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Dias da Jornada', W / 2, H - 6);
}

/**
 * Renderiza um gráfico de barras para comparação entre regiões
 * @param {HTMLCanvasElement} canvas
 * @param {Object} progressData - Objeto com diferenças por região
 */
export function renderProgressBars(canvas, progressData) {
  if (!canvas || !progressData) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const W = rect.width;
  const H = rect.height;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = COLORS.white;
  ctx.fillRect(0, 0, W, H);

  const items = [
    { label: 'Peso',    value: progressData.weightDiff, unit: 'kg', color: '#6A8267' },
    { label: 'Cintura', value: progressData.waistDiff,  unit: 'cm', color: '#C5A059' },
    { label: 'Barriga', value: progressData.bellyDiff,  unit: 'cm', color: '#E07A5F' },
    { label: 'Quadril', value: progressData.hipsDiff,   unit: 'cm', color: '#879F84' },
    { label: 'Coxa',    value: progressData.thighDiff,  unit: 'cm', color: '#9B7EBD' },
    { label: 'Braço',   value: progressData.armDiff,    unit: 'cm', color: '#4A90D9' },
  ];

  const rowH = Math.floor(H / items.length);
  const labelW = 60;
  const barMaxW = W - labelW - 80;

  items.forEach((item, i) => {
    const y = i * rowH;
    const isReduction = item.value < 0;
    const isNeutral = item.value === 0;

    const color = isNeutral ? COLORS.grid : (isReduction ? item.color : '#E07A5F');
    const barW = Math.min(Math.abs(item.value) * 8, barMaxW);

    // Label
    ctx.fillStyle = COLORS.text;
    ctx.font = `500 11px Poppins, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(item.label, labelW, y + rowH / 2 + 4);

    // Barra
    const bx = labelW + 8;
    const by = y + rowH * 0.3;
    const bh = rowH * 0.4;

    ctx.fillStyle = hexToRgba(color, 0.15);
    roundRect(ctx, bx, by, barMaxW, bh, 4);
    ctx.fill();

    ctx.fillStyle = color;
    roundRect(ctx, bx, by, Math.max(barW, 4), bh, 4);
    ctx.fill();

    // Valor
    const sign = isReduction ? '' : (isNeutral ? '' : '+');
    const valStr = `${sign}${item.value} ${item.unit}`;
    ctx.fillStyle = color;
    ctx.font = `600 11px Poppins, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(valStr, bx + barMaxW + 6, y + rowH / 2 + 4);
  });
}

/**
 * Renderiza estado vazio (sem dados)
 * @param {HTMLCanvasElement} canvas
 */
function renderEmptyState(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 300;
  const H = canvas.offsetHeight || 200;
  canvas.width = W;
  canvas.height = H;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = COLORS.beige;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = hexToRgba(COLORS.warm, 0.5);
  ctx.font = `400 14px Poppins, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Registre suas medidas para ver o gráfico', W / 2, H / 2 - 10);
  ctx.font = `300 12px Poppins, sans-serif`;
  ctx.fillText('Os dados aparecerão aqui após o primeiro registro.', W / 2, H / 2 + 14);
}

// ─── Utilitários ───────────────────────────────────────────────────────────

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
