/**
 * Three.js Avatar 3D Engine — Leves para Servir PWA
 *
 * Avatar feminino 3D com:
 * - Cena Three.js completa (iluminação HDRI simulada, neblina, pós-processamento)
 * - OrbitControls para interação (rotação, zoom, pan)
 * - Animação de respiração contínua (idle)
 * - Sistema de Morph Targets para deformação corporal
 * - Placeholder geométrico elegante quando GLB não está disponível
 *
 * MODELO GLB NECESSÁRIO:
 *   Caminho: /assets/models/avatar-female.glb
 *   Morph Targets requeridos:
 *     - waist_expand / waist_reduce
 *     - hips_expand / hips_reduce
 *     - belly_expand / belly_reduce
 *     - arms_expand / arms_reduce
 *     - thighs_expand / thighs_reduce
 *   Fontes: ReadyPlayerMe.com, Mixamo, modelo custom Blender/Maya
 */

import { AVATAR_CONFIG } from '../config/app.config.js';

// ── State do Avatar ────────────────────────────────────────
let _scene, _camera, _renderer, _controls;
let _mixer, _clock;
let _model = null;
let _placeholder = null;
let _breathingTime = 0;
let _animFrameId = null;
let _currentMeasurements = { ...AVATAR_CONFIG.BASE_MEASUREMENTS };
let _targetMorphs = {};
let _isLoaded = false;
let _canvas = null;

// Three.js e loaders (importados dinamicamente)
let THREE, GLTFLoader, OrbitControls;

// ── Inicialização ──────────────────────────────────────────

/**
 * Inicializa o avatar 3D
 * @param {HTMLCanvasElement} canvas
 * @param {Object} [options]
 * @returns {Promise<boolean>}
 */
export async function initAvatar3D(canvas, options = {}) {
  _canvas = canvas;
  if (!canvas) return false;

  // Importa Three.js dinamicamente
  const loaded = await _loadThreeJS();
  if (!loaded) {
    _renderFallback(canvas);
    return false;
  }

  // Configura a cena
  _setupScene(canvas);
  _setupCamera(canvas);
  _setupRenderer(canvas);
  _setupLighting();
  _setupControls();
  _setupResizeObserver(canvas);

  // Tenta carregar modelo GLB
  const modelLoaded = await _loadModel();

  if (!modelLoaded) {
    // Usa placeholder geométrico elegante
    _createPlaceholder();
  }

  // Inicia o loop de renderização
  _clock = new THREE.Clock();
  _animate();

  return true;
}

/** Para a animação e libera recursos */
export function destroyAvatar() {
  if (_animFrameId) cancelAnimationFrame(_animFrameId);
  if (_renderer) {
    _renderer.dispose();
    _renderer.forceContextLoss();
  }
  if (_controls) _controls.dispose();
  _model = null;
  _placeholder = null;
  _isLoaded = false;
}

// ── Configuração da Cena ───────────────────────────────────

function _setupScene(canvas) {
  _scene = new THREE.Scene();
  _scene.background = new THREE.Color(AVATAR_CONFIG.SCENE.BG_COLOR);
  _scene.fog = new THREE.FogExp2(
    AVATAR_CONFIG.SCENE.FOG_COLOR,
    0.04
  );
}

function _setupCamera(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const aspect = width / (height || 1);

  _camera = new THREE.PerspectiveCamera(
    AVATAR_CONFIG.CAMERA.FOV,
    aspect,
    AVATAR_CONFIG.CAMERA.NEAR,
    AVATAR_CONFIG.CAMERA.FAR
  );

  const { x, y, z } = AVATAR_CONFIG.CAMERA.POSITION;
  _camera.position.set(x, y, z);
}

function _setupRenderer(canvas) {
  _renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });

  _renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  _renderer.shadowMap.enabled = true;
  _renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  _renderer.outputColorSpace = THREE.SRGBColorSpace;
  _renderer.toneMapping = THREE.ACESFilmicToneMapping;
  _renderer.toneMappingExposure = 1.2;

  const { width, height } = canvas.getBoundingClientRect();
  _renderer.setSize(width, height, false);
}

function _setupLighting() {
  // Luz ambiente suave (simula HDRI)
  const ambientLight = new THREE.AmbientLight(0xF5EFE6, 0.4);
  _scene.add(ambientLight);

  // Luz principal (key light) — frontal superior
  const keyLight = new THREE.DirectionalLight(0xFFF8F0, 1.2);
  keyLight.position.set(2, 4, 3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 0.1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -3;
  keyLight.shadow.camera.right = 3;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -0.001;
  _scene.add(keyLight);

  // Luz de preenchimento (fill light) — lateral esquerda, mais fria
  const fillLight = new THREE.DirectionalLight(0xD4E8E4, 0.5);
  fillLight.position.set(-3, 2, 1);
  _scene.add(fillLight);

  // Luz de contorno (rim light) — traseira
  const rimLight = new THREE.DirectionalLight(0xC5A059, 0.4);
  rimLight.position.set(0, 2, -4);
  _scene.add(rimLight);

  // Luz de piso (bounce) — suave de baixo
  const bottomLight = new THREE.HemisphereLight(0x4A5E3A, 0x1A2015, 0.3);
  _scene.add(bottomLight);

  // Chão (recebe sombras)
  const floorGeom = new THREE.CircleGeometry(3, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x151A12,
    roughness: 0.8,
    metalness: 0.1,
  });
  const floor = new THREE.Mesh(floorGeom, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  _scene.add(floor);

  // Halo circular no chão
  const haloGeom = new THREE.RingGeometry(0.4, 1.0, 64);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x879F84,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(haloGeom, haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.01;
  _scene.add(halo);
}

function _setupControls() {
  if (!OrbitControls) return;

  _controls = new OrbitControls(_camera, _renderer.domElement);
  _controls.enableDamping = true;
  _controls.dampingFactor = 0.08;
  _controls.enablePan = false;
  _controls.minDistance = 1.5;
  _controls.maxDistance = 6;
  _controls.minPolarAngle = Math.PI * 0.15;
  _controls.maxPolarAngle = Math.PI * 0.85;
  _controls.autoRotate = true;
  _controls.autoRotateSpeed = 0.5;

  // Para auto-rotate quando usuária interage
  _controls.addEventListener('start', () => { _controls.autoRotate = false; });
  setTimeout(() => {
    _controls.addEventListener('end', () => {
      setTimeout(() => { _controls.autoRotate = true; }, 3000);
    });
  }, 100);

  const { x, y, z } = AVATAR_CONFIG.CAMERA.TARGET;
  _controls.target.set(x, y, z);
  _controls.update();
}

function _setupResizeObserver(canvas) {
  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    _camera.aspect = width / height;
    _camera.updateProjectionMatrix();
    _renderer.setSize(width, height, false);
  });
  observer.observe(canvas.parentElement || canvas);
}

// ── Carregamento do Modelo GLB ─────────────────────────────

async function _loadModel() {
  if (!GLTFLoader) return false;

  return new Promise((resolve) => {
    const loader = new GLTFLoader();

    loader.load(
      AVATAR_CONFIG.MODEL_PATH,

      // Sucesso
      (gltf) => {
        _model = gltf.scene;
        _model.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            // Melhora material
            if (node.material) {
              node.material.envMapIntensity = 0.8;
            }
          }
        });

        _scene.add(_model);
        _isLoaded = true;

        // Centraliza o modelo na cena
        const box = new THREE.Box3().setFromObject(_model);
        const center = box.getCenter(new THREE.Vector3());
        _model.position.x -= center.x;
        _model.position.z -= center.z;

        // Configura animações do modelo
        if (gltf.animations?.length > 0) {
          _mixer = new THREE.AnimationMixer(_model);
          const idleAnim = gltf.animations.find(a =>
            a.name.toLowerCase().includes('idle') ||
            a.name.toLowerCase().includes('breath')
          );
          if (idleAnim) {
            const action = _mixer.clipAction(idleAnim);
            action.play();
          }
        }

        console.log('[Avatar3D] Modelo GLB carregado com sucesso.');
        resolve(true);
      },

      // Progresso
      (progress) => {
        const pct = Math.round((progress.loaded / progress.total) * 100);
        console.log(`[Avatar3D] Carregando modelo: ${pct}%`);
      },

      // Erro
      (err) => {
        console.warn('[Avatar3D] Modelo GLB não encontrado. Usando placeholder.', err.message);
        resolve(false);
      }
    );
  });
}

// ── Placeholder Geométrico ─────────────────────────────────
// Avatar estilizado feito de geometrias quando modelo GLB não está disponível

function _createPlaceholder() {
  const group = new THREE.Group();
  _placeholder = group;

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xE8B896,
    roughness: 0.6,
    metalness: 0.05,
  });
  const clothMat = new THREE.MeshStandardMaterial({
    color: 0x879F84,
    roughness: 0.7,
    metalness: 0.0,
  });
  const clothDarkMat = new THREE.MeshStandardMaterial({
    color: 0x6A8267,
    roughness: 0.7,
    metalness: 0.0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x3B2316,
    roughness: 0.8,
    metalness: 0.05,
  });

  // Cabeça
  const headGeom = new THREE.SphereGeometry(0.14, 24, 24);
  const head = new THREE.Mesh(headGeom, skinMat);
  head.position.set(0, 1.72, 0);
  head.castShadow = true;
  group.add(head);

  // Cabelo
  const hairGeom = new THREE.SphereGeometry(0.145, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.6);
  const hair = new THREE.Mesh(hairGeom, hairMat);
  hair.position.set(0, 1.74, -0.01);
  group.add(hair);

  // Pescoço
  const neckGeom = new THREE.CylinderGeometry(0.05, 0.06, 0.12, 16);
  const neck = new THREE.Mesh(neckGeom, skinMat);
  neck.position.set(0, 1.56, 0);
  neck.castShadow = true;
  group.add(neck);

  // Tronco superior
  const torsoGeom = new THREE.CylinderGeometry(0.15, 0.13, 0.35, 24);
  const torso = new THREE.Mesh(torsoGeom, clothMat);
  torso.position.set(0, 1.3, 0);
  torso.castShadow = true;
  group.add(torso);

  // Cintura
  const waistGeom = new THREE.CylinderGeometry(0.11, 0.12, 0.18, 24);
  const waist = new THREE.Mesh(waistGeom, clothMat);
  waist.position.set(0, 1.06, 0);
  waist.name = 'waist';
  waist.castShadow = true;
  group.add(waist);

  // Quadril
  const hipGeom = new THREE.CylinderGeometry(0.17, 0.16, 0.22, 24);
  const hips = new THREE.Mesh(hipGeom, clothDarkMat);
  hips.position.set(0, 0.87, 0);
  hips.name = 'hips';
  hips.castShadow = true;
  group.add(hips);

  // Braço esquerdo
  const armGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.32, 12);
  const lArm = new THREE.Mesh(armGeom, skinMat);
  lArm.position.set(-0.22, 1.28, 0);
  lArm.rotation.z = 0.12;
  lArm.castShadow = true;
  group.add(lArm);

  // Braço direito
  const rArm = lArm.clone();
  rArm.position.x = 0.22;
  rArm.rotation.z = -0.12;
  group.add(rArm);

  // Perna esquerda
  const legGeom = new THREE.CylinderGeometry(0.065, 0.055, 0.5, 16);
  const lLeg = new THREE.Mesh(legGeom, clothDarkMat);
  lLeg.position.set(-0.08, 0.51, 0);
  lLeg.name = 'leftThigh';
  lLeg.castShadow = true;
  group.add(lLeg);

  // Perna direita
  const rLeg = lLeg.clone();
  rLeg.position.x = 0.08;
  rLeg.name = 'rightThigh';
  group.add(rLeg);

  // Canela esquerda
  const calfGeom = new THREE.CylinderGeometry(0.05, 0.04, 0.42, 16);
  const lCalf = new THREE.Mesh(calfGeom, skinMat);
  lCalf.position.set(-0.08, 0.04, 0);
  lCalf.castShadow = true;
  group.add(lCalf);

  const rCalf = lCalf.clone();
  rCalf.position.x = 0.08;
  group.add(rCalf);

  // Posiciona o grupo no centro
  group.position.y = -0.15;
  group.castShadow = true;

  _scene.add(group);

  // Adiciona partículas flutuantes ao redor (elegante)
  _addParticles();
}

function _addParticles() {
  const count = 80;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = 0.6 + Math.random() * 1.4;
    positions[i * 3]     = Math.cos(theta) * r;
    positions[i * 3 + 1] = Math.random() * 2.2;
    positions[i * 3 + 2] = Math.sin(theta) * r;
    sizes[i] = 0.008 + Math.random() * 0.012;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    color: 0xC5A059,
    size: 0.012,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.35,
  });

  const particles = new THREE.Points(geom, mat);
  particles.name = 'particles';
  _scene.add(particles);
}

// ── Loop de Animação ───────────────────────────────────────

function _animate() {
  _animFrameId = requestAnimationFrame(_animate);

  const delta = _clock.getDelta();
  const elapsed = _clock.getElapsedTime();

  // Atualiza controles
  if (_controls) _controls.update();

  // Atualiza mixer de animação (para modelos GLB)
  if (_mixer) _mixer.update(delta);

  // Animação de respiração (placeholder)
  if (_placeholder && !_isLoaded) {
    _breathingAnimation(_placeholder, elapsed);
  }

  // Partículas flutuantes
  const particles = _scene.getObjectByName('particles');
  if (particles) {
    particles.rotation.y = elapsed * 0.1;
  }

  // Interpola morph targets suavemente
  _interpolateMorphs(delta);

  _renderer.render(_scene, _camera);
}

function _breathingAnimation(model, time) {
  const { AMPLITUDE, FREQUENCY } = AVATAR_CONFIG.BREATHING;
  const breathScale = 1 + Math.sin(time * Math.PI * 2 * FREQUENCY) * AMPLITUDE;

  model.traverse((node) => {
    if (node.isMesh && (node.name === '' || node.name === 'torso')) {
      // Leve expansão do tórax
      node.scale.x = breathScale;
      node.scale.z = breathScale;
    }
  });

  // Leve balanço vertical
  model.position.y = -0.15 + Math.sin(time * Math.PI * 2 * FREQUENCY) * 0.003;
}

function _interpolateMorphs(delta) {
  if (!_model || !_isLoaded) return;

  _model.traverse((node) => {
    if (!node.isMesh || !node.morphTargetDictionary || !node.morphTargetInfluences) return;

    Object.entries(_targetMorphs).forEach(([name, target]) => {
      const idx = node.morphTargetDictionary[name];
      if (idx === undefined) return;

      const current = node.morphTargetInfluences[idx] || 0;
      const diff = target - current;

      // Animação suave — lerp com velocidade proporcional à diferença
      node.morphTargetInfluences[idx] = current + diff * Math.min(delta * 2, 1);
    });
  });
}

// ── API de Deformação Corporal ────────────────────────────

/**
 * Atualiza o avatar para refletir as novas medidas
 * @param {Object} measurements - { weight, height, waist, hips, arm, belly, thigh }
 * @param {boolean} [animate=true] - anima a transição
 */
export function updateAvatarMeasurements(measurements, animate = true) {
  _currentMeasurements = { ...measurements };

  const scales = _calculateScales(measurements);

  if (_isLoaded && _model) {
    // Aplica morph targets
    _targetMorphs = {
      waist_expand: Math.max(0, scales.waist - 1),
      waist_reduce: Math.max(0, 1 - scales.waist),
      hips_expand:  Math.max(0, scales.hips - 1),
      hips_reduce:  Math.max(0, 1 - scales.hips),
      belly_expand: Math.max(0, scales.belly - 1),
      belly_reduce: Math.max(0, 1 - scales.belly),
      arms_expand:  Math.max(0, scales.arm - 1),
      arms_reduce:  Math.max(0, 1 - scales.arm),
      thighs_expand: Math.max(0, scales.thigh - 1),
      thighs_reduce: Math.max(0, 1 - scales.thigh),
    };
  } else if (_placeholder) {
    // Deforma o placeholder geométrico
    _deformPlaceholder(scales, animate);
  }
}

function _deformPlaceholder(scales, animate) {
  if (!_placeholder) return;

  const waistMesh = _placeholder.getObjectByName('waist');
  const hipMesh = _placeholder.getObjectByName('hips');
  const lThigh = _placeholder.getObjectByName('leftThigh');
  const rThigh = _placeholder.getObjectByName('rightThigh');

  const targetScales = {
    waist:  scales.waist,
    hips:   scales.hips,
    thighs: scales.thigh,
  };

  if (animate && window.gsap) {
    if (waistMesh) gsap.to(waistMesh.scale, { x: targetScales.waist, z: targetScales.waist, duration: 1.2, ease: 'power2.inOut' });
    if (hipMesh)   gsap.to(hipMesh.scale,   { x: targetScales.hips,  z: targetScales.hips,  duration: 1.2, ease: 'power2.inOut' });
    if (lThigh)    gsap.to(lThigh.scale,    { x: targetScales.thighs, z: targetScales.thighs, duration: 1.2, ease: 'power2.inOut' });
    if (rThigh)    gsap.to(rThigh.scale,    { x: targetScales.thighs, z: targetScales.thighs, duration: 1.2, ease: 'power2.inOut' });
  } else {
    if (waistMesh) { waistMesh.scale.x = waistMesh.scale.z = targetScales.waist; }
    if (hipMesh)   { hipMesh.scale.x = hipMesh.scale.z = targetScales.hips; }
    if (lThigh)    { lThigh.scale.x = lThigh.scale.z = targetScales.thighs; }
    if (rThigh)    { rThigh.scale.x = rThigh.scale.z = targetScales.thighs; }
  }
}

function _calculateScales(m) {
  const base = AVATAR_CONFIG.BASE_MEASUREMENTS;
  const clamp = (v, min = 0.7, max = 1.4) => Math.max(min, Math.min(max, v));

  const ratio = (val, baseVal) => val > 0 ? val / baseVal : 1;

  return {
    waist: clamp(ratio(m.waist, base.waist)),
    hips:  clamp(ratio(m.hips,  base.hips)),
    belly: clamp(ratio(m.belly, base.belly)),
    arm:   clamp(ratio(m.arm,   base.arm)),
    thigh: clamp(ratio(m.thigh, base.thigh)),
  };
}

// ── Controles da Câmera ────────────────────────────────────

export function resetCamera() {
  if (!_camera || !_controls) return;
  if (window.gsap) {
    const { x, y, z } = AVATAR_CONFIG.CAMERA.POSITION;
    gsap.to(_camera.position, { x, y, z, duration: 1, ease: 'power2.inOut' });
    gsap.to(_controls.target, { ...AVATAR_CONFIG.CAMERA.TARGET, duration: 1, ease: 'power2.inOut', onUpdate: () => _controls.update() });
  } else {
    const { x, y, z } = AVATAR_CONFIG.CAMERA.POSITION;
    _camera.position.set(x, y, z);
    _controls.target.set(...Object.values(AVATAR_CONFIG.CAMERA.TARGET));
    _controls.update();
  }
}

export function zoomIn() {
  if (!_camera) return;
  const minDist = _controls?.minDistance || 1.5;
  const newZ = Math.max(_camera.position.z - 0.5, minDist);
  if (window.gsap) gsap.to(_camera.position, { z: newZ, duration: 0.4, ease: 'power2.out' });
  else _camera.position.z = newZ;
}

export function zoomOut() {
  if (!_camera) return;
  const maxDist = _controls?.maxDistance || 6;
  const newZ = Math.min(_camera.position.z + 0.5, maxDist);
  if (window.gsap) gsap.to(_camera.position, { z: newZ, duration: 0.4, ease: 'power2.out' });
  else _camera.position.z = newZ;
}

// ── Fallback (sem Three.js) ────────────────────────────────

function _renderFallback(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = width;
  canvas.height = height;

  ctx.fillStyle = '#0D0E0B';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(135, 159, 132, 0.15)';
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, Math.min(width, height) * 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.font = '14px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Three.js não disponível', width / 2, height / 2 - 10);
  ctx.font = '12px Poppins, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillText('Verifique sua conexão', width / 2, height / 2 + 12);
}

// ── Carregamento Dinâmico do Three.js ─────────────────────

async function _loadThreeJS() {
  if (typeof window === 'undefined') return false;

  // Verifica se já está carregado
  if (window.THREE) {
    THREE = window.THREE;
    OrbitControls = window.THREE.OrbitControls;
    GLTFLoader = window.THREE.GLTFLoader;
    return true;
  }

  try {
    // Carrega Three.js via CDN
    await _loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
    THREE = window.THREE;

    if (!THREE) return false;

    // Carrega OrbitControls e GLTFLoader
    await Promise.all([
      _loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'),
      _loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'),
    ]);

    OrbitControls = window.THREE.OrbitControls;
    GLTFLoader = window.THREE.GLTFLoader;

    console.log('[Avatar3D] Three.js carregado com sucesso.');
    return true;
  } catch (err) {
    console.error('[Avatar3D] Erro ao carregar Three.js:', err);
    return false;
  }
}

function _loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}
