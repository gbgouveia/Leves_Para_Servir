import * as THREE from 'three';
import { createRenderer } from './renderer/Renderer.js';
import { createScene } from './scene/SceneManager.js';
import { createCamera, setupCameraAndControls } from './camera/CameraControls.js';
import { setupLighting } from './lights/Lighting.js';
import { Avatar } from './avatar/Avatar.js';
import { BreathingAnimator } from './animations/BreathingAnimator.js';

export class Evolution3D {
  constructor(canvasContainer, options = {}) {
    this.container = canvasContainer;
    this.options = Object.assign({ autoRotate: true }, options);
    
    // Criação do canvas
    this.canvas = document.createElement('canvas');
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.container.appendChild(this.canvas);
    
    this.renderer = createRenderer(this.canvas);
    this.scene = createScene();
    this.camera = createCamera(this.canvas);
    this.controls = setupCameraAndControls(this.camera, this.canvas);
    
    this.controls.autoRotate = this.options.autoRotate;

    setupLighting(this.scene);
    
    this.avatar = new Avatar();
    this.animator = null;
    
    this.rafId = null;
    
    // Responsividade
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
  }

  async init(modelUrl) {
    try {
      const model = await this.avatar.load(modelUrl);
      this.scene.add(model);
      
      this.animator = new BreathingAnimator(model);
      this.animator.start();
      
      this.startLoop();
      return true;
    } catch (e) {
      console.error('[Evolution3D] Falha ao inicializar o motor 3D', e);
      return false;
    }
  }

  updateData(measurements, forceSync = false) {
    if (!measurements) return;
    
    const m = {
      weight: measurements.weight,
      waist: measurements.waist || measurements.measurements?.waist,
      hips: measurements.hips || measurements.measurements?.hips,
      arm: measurements.arm || measurements.measurements?.arm,
      belly: measurements.belly || measurements.measurements?.belly,
      thigh: measurements.thigh || measurements.measurements?.thigh,
    };
    
    this.avatar.updateMeasurements(m, forceSync ? 0 : 1.5);
  }

  resize() {
    if (!this.container || !this.camera || !this.renderer) return;
    
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
    }
  }

  startLoop() {
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      if (this.controls && this.controls.autoRotate) {
        this.controls.update();
      }
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.animator) this.animator.stop();
    
    if (this.renderer) {
      this.renderer.dispose();
    }
    
    this.container.innerHTML = '';
  }
}
