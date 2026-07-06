import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class Avatar {
  constructor() {
    this.model = null;
    this.mesh = null;
    this.morphTargetDictionary = {};
  }

  async load(url) {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      loader.load(url, (gltf) => {
        this.model = gltf.scene;
        
        this.model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            
            if (child.material) {
              child.material.envMapIntensity = 1.0;
            }
            
            // Procura o mesh principal que contenha Morph Targets
            if (child.morphTargetDictionary) {
              this.mesh = child;
              this.morphTargetDictionary = child.morphTargetDictionary;
            }
          }
        });
        
        // Ajuste de altura inicial, se necessário
        this.model.position.y = 0;
        
        if (!this.mesh) {
          console.warn('⚠️ [Evolution3D] AVISO: O modelo carregado não possui Morph Targets (Blend Shapes). A evolução corporal NÃO acontecerá. Solicite ao designer para adicionar os Morph Targets corretos (Waist_Max, Belly_Max, etc).');
        } else {
          console.log('✅ [Evolution3D] Modelo carregado com Morph Targets detectados:', Object.keys(this.morphTargetDictionary));
        }
        
        resolve(this.model);
      }, undefined, (error) => {
        console.error('[Evolution3D] Erro ao carregar modelo:', error);
        reject(error);
      });
    });
  }

  updateMeasurements(measurements, duration = 1.5) {
    if (!this.mesh || !measurements) return;

    // Normalização das medidas [0, 1]
    const clampMap = (val, inMin, inMax) => {
      const out = (val - inMin) / (inMax - inMin);
      return Math.max(0, Math.min(1, out));
    };

    // Alvos baseados nas medidas em CM/KG
    const targets = {
      waist: clampMap(measurements.waist || 72, 60, 110),
      belly: clampMap(measurements.belly || 82, 70, 130),
      hips: clampMap(measurements.hips || 98, 85, 130),
      arm: clampMap(measurements.arm || 30, 20, 50),
      thigh: clampMap(measurements.thigh || 56, 45, 80),
      weight: clampMap(measurements.weight || 68, 50, 120),
    };

    // Assumimos que o modelo final terá esses nomes como blend shapes
    const shapeKeys = {
      'waist': 'Waist_Max',
      'belly': 'Belly_Max',
      'hips': 'Hips_Max',
      'arm': 'Arm_Max',
      'thigh': 'Thigh_Max',
      'weight': 'Weight_Max'
    };

    const targetInfluences = {};

    for (const [key, targetValue] of Object.entries(targets)) {
      const morphName = shapeKeys[key];
      if (this.morphTargetDictionary[morphName] !== undefined) {
        const index = this.morphTargetDictionary[morphName];
        targetInfluences[index] = targetValue;
      }
    }

    if (Object.keys(targetInfluences).length > 0 && typeof window.gsap !== 'undefined') {
      window.gsap.to(this.mesh.morphTargetInfluences, {
        ...targetInfluences,
        duration: duration,
        ease: 'power2.out'
      });
    } else {
      // Fallback síncrono caso GSAP não carregue
      for (const [index, val] of Object.entries(targetInfluences)) {
        this.mesh.morphTargetInfluences[index] = val;
      }
    }
  }
}
