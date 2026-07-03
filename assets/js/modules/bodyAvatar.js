/**
 * Módulo do Avatar Corporal SVG Dinâmico — Leves para Servir
 *
 * Sistema de representação visual feminina que reage às medidas reais.
 * Usa GSAP para animações suaves e SVG transforms para morphing.
 *
 * Arquitetura preparada para integração futura com IA de estimativa corporal.
 */

// ─── Valores de Referência (Corpo Neutro / Base) ───────────────────────────
// Medidas de referência para uma silhueta neutra (percentil 50 feminino adulto brasileiro)
const BASE_MEASUREMENTS = {
  weight: 65,   // kg
  height: 163,  // cm
  waist: 72,    // cm
  hips: 98,     // cm
  arm: 30,      // cm
  belly: 82,    // cm
  thigh: 56,    // cm
};

// ─── Limites de Escala SVG ─────────────────────────────────────────────────
const SCALE_LIMITS = { min: 0.65, max: 1.45 };

// Mapeia cada região a fatores de sensibilidade visual
const REGION_SENSITIVITY = {
  waist:  { scaleX: 1.0, scaleY: 0.0 }, // Cintura: afeta largura horizontal
  hips:   { scaleX: 1.0, scaleY: 0.0 },
  belly:  { scaleX: 0.9, scaleY: 0.15 },
  arm:    { scaleX: 1.0, scaleY: 0.0 },
  thigh:  { scaleX: 1.0, scaleY: 0.0 },
};

// ─── SVG Template do Avatar ────────────────────────────────────────────────
export const AVATAR_SVG = `
<svg id="body-avatar-svg" viewBox="0 0 200 420" xmlns="http://www.w3.org/2000/svg"
     style="width:100%;height:100%;overflow:visible;" aria-label="Avatar corporal feminino">
  <defs>
    <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#F5C8A4;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#E8A880;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="clothGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#879F84;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#6A8267;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="clothGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#A7BDA4;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#879F84;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#5C3D2E;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#3B2316;stop-opacity:1" />
    </linearGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="4" flood-color="rgba(135,159,132,0.18)" />
    </filter>
    <clipPath id="avatarClip">
      <rect x="0" y="0" width="200" height="420"/>
    </clipPath>
  </defs>

  <g id="avatar-root" filter="url(#softShadow)" clip-path="url(#avatarClip)">

    <!-- === CABELO (atrás) === -->
    <g id="avatar-hair-back">
      <ellipse cx="100" cy="52" rx="32" ry="38" fill="url(#hairGrad)" opacity="0.7"/>
      <!-- mechas laterais -->
      <path d="M68,70 Q54,110 60,150" fill="none" stroke="#5C3D2E" stroke-width="14"
            stroke-linecap="round" opacity="0.55"/>
      <path d="M132,70 Q146,110 140,150" fill="none" stroke="#5C3D2E" stroke-width="14"
            stroke-linecap="round" opacity="0.55"/>
    </g>

    <!-- === PESCOÇO === -->
    <g id="avatar-neck">
      <rect x="90" y="90" width="20" height="22" rx="6" fill="url(#skinGrad)"/>
    </g>

    <!-- === OMBROS + BRAÇOS ESQUERDO (fora do tronco) === -->
    <g id="avatar-left-arm" style="transform-origin: 60px 118px;">
      <!-- ombro -->
      <ellipse cx="60" cy="118" rx="16" ry="10" fill="url(#clothGrad)"/>
      <!-- braço superior -->
      <path d="M52,118 Q42,148 46,178" fill="none" stroke="url(#skinGrad)"
            stroke-width="16" stroke-linecap="round" id="left-upper-arm"/>
      <!-- cotovelo + antebraço -->
      <path d="M46,178 Q44,200 50,215" fill="none" stroke="url(#skinGrad)"
            stroke-width="13" stroke-linecap="round"/>
      <!-- mão -->
      <ellipse cx="51" cy="218" rx="8" ry="6" fill="url(#skinGrad)"/>
    </g>

    <!-- === OMBROS + BRAÇOS DIREITO === -->
    <g id="avatar-right-arm" style="transform-origin: 140px 118px;">
      <ellipse cx="140" cy="118" rx="16" ry="10" fill="url(#clothGrad)"/>
      <path d="M148,118 Q158,148 154,178" fill="none" stroke="url(#skinGrad)"
            stroke-width="16" stroke-linecap="round" id="right-upper-arm"/>
      <path d="M154,178 Q156,200 150,215" fill="none" stroke="url(#skinGrad)"
            stroke-width="13" stroke-linecap="round"/>
      <ellipse cx="149" cy="218" rx="8" ry="6" fill="url(#skinGrad)"/>
    </g>

    <!-- === TRONCO SUPERIOR (blusa/top) === -->
    <g id="avatar-torso-upper" style="transform-origin: 100px 135px;">
      <!-- corpo principal -->
      <path d="M62,112 Q52,120 54,155 Q56,175 70,180 L130,180 Q144,175 146,155 Q148,120 138,112 Z"
            fill="url(#clothGrad)" id="torso-upper-shape"/>
      <!-- detalhe decorativo (gola / decote) -->
      <path d="M85,112 Q100,125 115,112" fill="none" stroke="rgba(255,255,255,0.35)"
            stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- === CINTURA === -->
    <g id="avatar-waist" style="transform-origin: 100px 188px;">
      <path d="M70,180 Q62,188 64,200 L136,200 Q138,188 130,180 Z"
            fill="url(#clothGrad)" id="waist-shape"/>
    </g>

    <!-- === ABDÔMEN / BARRIGA === -->
    <g id="avatar-abdomen" style="transform-origin: 100px 210px;">
      <path d="M64,200 Q58,215 60,228 L140,228 Q142,215 136,200 Z"
            fill="url(#clothGrad2)" id="abdomen-shape"/>
    </g>

    <!-- === QUADRIL === -->
    <g id="avatar-hips" style="transform-origin: 100px 240px;">
      <path d="M60,228 Q50,245 54,262 L146,262 Q150,245 140,228 Z"
            fill="url(#clothGrad2)" id="hips-shape"/>
    </g>

    <!-- === COXA ESQUERDA === -->
    <g id="avatar-left-thigh" style="transform-origin: 80px 285px;">
      <path d="M54,262 Q46,285 50,310 L88,310 Q92,285 100,262 Z"
            fill="url(#clothGrad2)" id="left-thigh-shape"/>
    </g>

    <!-- === COXA DIREITA === -->
    <g id="avatar-right-thigh" style="transform-origin: 120px 285px;">
      <path d="M146,262 Q154,285 150,310 L112,310 Q108,285 100,262 Z"
            fill="url(#clothGrad2)" id="right-thigh-shape"/>
    </g>

    <!-- === JOELHOS / PERNA ESQUERDA === -->
    <g id="avatar-left-leg" style="transform-origin: 68px 340px;">
      <path d="M50,310 Q46,340 48,370 L84,370 Q86,340 88,310 Z"
            fill="url(#skinGrad)" id="left-leg-shape"/>
      <!-- tornozelo -->
      <ellipse cx="66" cy="372" rx="12" ry="5" fill="url(#skinGrad)"/>
      <!-- pé -->
      <ellipse cx="66" cy="378" rx="14" ry="5" fill="#5C3D2E" opacity="0.7"/>
    </g>

    <!-- === PERNA DIREITA === -->
    <g id="avatar-right-leg" style="transform-origin: 132px 340px;">
      <path d="M150,310 Q154,340 152,370 L116,370 Q114,340 112,310 Z"
            fill="url(#skinGrad)" id="right-leg-shape"/>
      <ellipse cx="134" cy="372" rx="12" ry="5" fill="url(#skinGrad)"/>
      <ellipse cx="134" cy="378" rx="14" ry="5" fill="#5C3D2E" opacity="0.7"/>
    </g>

    <!-- === CABEÇA === -->
    <g id="avatar-head">
      <!-- rosto -->
      <ellipse cx="100" cy="60" rx="30" ry="34" fill="url(#skinGrad)"/>
      <!-- orelha esquerda -->
      <ellipse cx="70" cy="60" rx="5" ry="7" fill="url(#skinGrad)"/>
      <!-- orelha direita -->
      <ellipse cx="130" cy="60" rx="5" ry="7" fill="url(#skinGrad)"/>

      <!-- olhos -->
      <g id="avatar-eyes">
        <ellipse cx="88" cy="56" rx="5" ry="5.5" fill="#3B2316"/>
        <ellipse cx="112" cy="56" rx="5" ry="5.5" fill="#3B2316"/>
        <!-- brilho dos olhos -->
        <circle cx="90" cy="54" r="1.5" fill="white"/>
        <circle cx="114" cy="54" r="1.5" fill="white"/>
        <!-- cílios sutis -->
        <path d="M83,51 Q88,48 93,51" fill="none" stroke="#3B2316" stroke-width="1.5"
              stroke-linecap="round"/>
        <path d="M107,51 Q112,48 117,51" fill="none" stroke="#3B2316" stroke-width="1.5"
              stroke-linecap="round"/>
      </g>

      <!-- sobrancelhas -->
      <path d="M83,49 Q88,46 93,49" fill="none" stroke="#5C3D2E" stroke-width="2"
            stroke-linecap="round"/>
      <path d="M107,49 Q112,46 117,49" fill="none" stroke="#5C3D2E" stroke-width="2"
            stroke-linecap="round"/>

      <!-- nariz -->
      <path d="M97,62 Q100,68 103,62" fill="none" stroke="#D4956A"
            stroke-width="1.5" stroke-linecap="round"/>

      <!-- lábios -->
      <path d="M91,72 Q96,76 100,74 Q104,76 109,72 Q104,80 100,79 Q96,80 91,72 Z"
            fill="#D4744A" opacity="0.85"/>
      <path d="M91,72 Q100,69 109,72" fill="none" stroke="#C05C36" stroke-width="1"
            stroke-linecap="round"/>

      <!-- bochechas rosadas -->
      <ellipse cx="80" cy="66" rx="8" ry="5" fill="#F29080" opacity="0.25"/>
      <ellipse cx="120" cy="66" rx="8" ry="5" fill="#F29080" opacity="0.25"/>
    </g>

    <!-- === CABELO (frente) === -->
    <g id="avatar-hair-front">
      <!-- topo -->
      <ellipse cx="100" cy="34" rx="30" ry="22" fill="url(#hairGrad)"/>
      <!-- franja lateral esquerda -->
      <path d="M70,34 Q65,50 72,58" fill="none" stroke="#5C3D2E"
            stroke-width="12" stroke-linecap="round" opacity="0.8"/>
      <!-- franja lateral direita -->
      <path d="M130,34 Q135,50 128,58" fill="none" stroke="#5C3D2E"
            stroke-width="12" stroke-linecap="round" opacity="0.8"/>
      <!-- linha do cabelo natural -->
      <path d="M72,26 Q86,18 100,16 Q114,18 128,26" fill="none" stroke="#3B2316"
            stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
    </g>

    <!-- === ACESSÓRIOS (brincos, colar) === -->
    <g id="avatar-accessories" opacity="0.85">
      <!-- brinco esquerdo -->
      <circle cx="70" cy="66" r="3" fill="#C5A059"/>
      <path d="M70,69 Q68,75 70,78" fill="none" stroke="#C5A059" stroke-width="1.5"
            stroke-linecap="round"/>
      <!-- brinco direito -->
      <circle cx="130" cy="66" r="3" fill="#C5A059"/>
      <path d="M130,69 Q132,75 130,78" fill="none" stroke="#C5A059" stroke-width="1.5"
            stroke-linecap="round"/>
    </g>

  </g>
</svg>
`;

// ─── Engine de Cálculo de Proporções ──────────────────────────────────────

/**
 * Calcula os fatores de escala SVG a partir das medidas reais
 * @param {Object} measurements - Medidas corporais
 * @returns {Object} Fatores de escala por região
 */
export function calculateScaleFactors(measurements) {
  const clamp = (val) => Math.max(SCALE_LIMITS.min, Math.min(SCALE_LIMITS.max, val));

  const ratio = (measured, base) => measured > 0 ? measured / base : 1.0;

  // Fator base de escala da silhueta (proporcional ao peso/altura)
  const bmiBase = BASE_MEASUREMENTS.weight / Math.pow(BASE_MEASUREMENTS.height / 100, 2);
  const bmiUser = measurements.weight > 0 && measurements.height > 0
    ? measurements.weight / Math.pow(measurements.height / 100, 2)
    : bmiBase;
  const bmiRatio = bmiUser / bmiBase;

  return {
    waist:  { x: clamp(ratio(measurements.waist,  BASE_MEASUREMENTS.waist) * 0.95),  y: 1.0 },
    belly:  { x: clamp(ratio(measurements.belly,  BASE_MEASUREMENTS.belly) * 0.95),  y: clamp(1.0 + (ratio(measurements.belly, BASE_MEASUREMENTS.belly) - 1) * 0.2) },
    hips:   { x: clamp(ratio(measurements.hips,   BASE_MEASUREMENTS.hips)  * 0.95),  y: 1.0 },
    arm:    { x: clamp(ratio(measurements.arm,    BASE_MEASUREMENTS.arm)   * 0.95),  y: 1.0 },
    thigh:  { x: clamp(ratio(measurements.thigh,  BASE_MEASUREMENTS.thigh) * 0.95),  y: 1.0 },
    global: clamp(bmiRatio * 0.7 + 0.3), // Escala global sutil pelo IMC
  };
}

// ─── Controlador do Avatar ─────────────────────────────────────────────────

/**
 * Inicializa o avatar SVG em um container
 * @param {HTMLElement} container
 */
export function initAvatar(container) {
  if (!container) return;
  container.innerHTML = AVATAR_SVG;
}

/**
 * Anima o avatar SVG para refletir as novas medidas
 * Usa GSAP se disponível, CSS transitions como fallback
 * @param {Object} measurements - { weight, height, waist, hips, arm, belly, thigh }
 * @param {Object} options - { duration, ease, svgRoot }
 */
export function animateAvatarToMeasurements(measurements, options = {}) {
  const {
    duration = 1.4,
    ease = 'power2.inOut',
    svgRoot = document,
  } = options;

  const scales = calculateScaleFactors(measurements);
  const useGsap = typeof gsap !== 'undefined';

  const applyTransform = (selector, sx, sy, originX, originY) => {
    const el = svgRoot.querySelector ? svgRoot.querySelector(selector) : document.querySelector(selector);
    if (!el) return;

    if (useGsap) {
      gsap.to(el, {
        scaleX: sx,
        scaleY: sy,
        transformOrigin: `${originX}px ${originY}px`,
        duration,
        ease,
      });
    } else {
      // Fallback CSS
      el.style.transition = `transform ${duration}s ease-in-out`;
      el.style.transform = `scale(${sx}, ${sy})`;
      el.style.transformOrigin = `${originX}px ${originY}px`;
    }
  };

  // Aplica escala às regiões
  applyTransform('#avatar-waist',         scales.waist.x, scales.waist.y,   100, 188);
  applyTransform('#avatar-abdomen',       scales.belly.x, scales.belly.y,   100, 210);
  applyTransform('#avatar-hips',          scales.hips.x,  scales.hips.y,    100, 240);
  applyTransform('#avatar-left-arm',      scales.arm.x,   1.0,               60, 118);
  applyTransform('#avatar-right-arm',     scales.arm.x,   1.0,              140, 118);
  applyTransform('#avatar-left-thigh',    scales.thigh.x, scales.thigh.y,    80, 285);
  applyTransform('#avatar-right-thigh',   scales.thigh.x, scales.thigh.y,   120, 285);

  // Ajuste sutil de ombros (proporcional ao braço)
  const shoulderScale = 0.85 + scales.arm.x * 0.15;
  applyTransform('#avatar-torso-upper',   shoulderScale,  1.0,              100, 135);
}

/**
 * Anima o avatar de forma instantânea (sem animação), útil para reset
 * @param {Object} measurements
 * @param {Object} options
 */
export function setAvatarToMeasurements(measurements, options = {}) {
  animateAvatarToMeasurements(measurements, { ...options, duration: 0 });
}

/**
 * Reseta o avatar para as proporções neutras base
 * @param {Object} options
 */
export function resetAvatarToBase(options = {}) {
  animateAvatarToMeasurements(BASE_MEASUREMENTS, options);
}

/**
 * Anima uma interpolação suave entre dois conjuntos de medidas
 * Usado para a timeline da jornada
 * @param {Object} fromMeasurements
 * @param {Object} toMeasurements
 * @param {number} t - Progresso [0, 1]
 * @param {Object} options
 */
export function animateAvatarBetween(fromMeasurements, toMeasurements, t, options = {}) {
  const lerp = (a, b) => a + (b - a) * t;

  const interpolated = {
    weight: lerp(fromMeasurements.weight || 65, toMeasurements.weight || 65),
    height: lerp(fromMeasurements.height || 163, toMeasurements.height || 163),
    waist: lerp(fromMeasurements.measurements?.waist || 72, toMeasurements.measurements?.waist || 72),
    hips: lerp(fromMeasurements.measurements?.hips || 98, toMeasurements.measurements?.hips || 98),
    arm: lerp(fromMeasurements.measurements?.arm || 30, toMeasurements.measurements?.arm || 30),
    belly: lerp(fromMeasurements.measurements?.belly || 82, toMeasurements.measurements?.belly || 82),
    thigh: lerp(fromMeasurements.measurements?.thigh || 56, toMeasurements.measurements?.thigh || 56),
  };

  animateAvatarToMeasurements(interpolated, { ...options, duration: 0.4 });
}

/**
 * Calcula o IMC e retorna a categoria
 * @param {number} weight - kg
 * @param {number} height - cm
 * @returns {{ imc: number, category: string, color: string }}
 */
export function calculateBMI(weight, height) {
  if (!weight || !height) return { imc: 0, category: 'Sem dados', color: '#7E7975' };

  const imc = weight / Math.pow(height / 100, 2);
  const imcRounded = parseFloat(imc.toFixed(1));

  let category, color;
  if (imc < 18.5)      { category = 'Abaixo do peso';  color = '#4A90D9'; }
  else if (imc < 25)   { category = 'Peso ideal ✨';    color = '#6A8267'; }
  else if (imc < 30)   { category = 'Sobrepeso';        color = '#C5A059'; }
  else if (imc < 35)   { category = 'Obesidade I';      color = '#E07A5F'; }
  else                 { category = 'Obesidade II+';    color = '#C0392B'; }

  return { imc: imcRounded, category, color };
}
