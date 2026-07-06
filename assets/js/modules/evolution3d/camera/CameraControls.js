import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function setupCameraAndControls(camera, rendererCanvas) {
  // Ajuste inicial para modelo feminino
  camera.position.set(0, 1.2, 3.0);

  const controls = new OrbitControls(camera, rendererCanvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enablePan = false;
  controls.minDistance = 1.5;
  controls.maxDistance = 4.5;
  
  // Limites de rotação (não ver debaixo do chão)
  controls.minPolarAngle = Math.PI / 4; 
  controls.maxPolarAngle = Math.PI / 1.8;
  
  // Girar automaticamente
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;
  
  // Foco inicial
  controls.target.set(0, 1.0, 0);
  controls.update();
  
  return controls;
}

export function createCamera(canvas) {
  const width = canvas.clientWidth || 1;
  const height = canvas.clientHeight || 1;
  const aspect = width / height;
  const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
  return camera;
}
