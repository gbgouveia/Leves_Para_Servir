import * as THREE from 'three';

export function setupLighting(scene) {
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  const directional = new THREE.DirectionalLight(0xffffff, 1.2);
  directional.position.set(2, 5, 3);
  directional.castShadow = true;
  directional.shadow.mapSize.width = 1024;
  directional.shadow.mapSize.height = 1024;
  directional.shadow.camera.near = 0.5;
  directional.shadow.camera.far = 15;
  directional.shadow.camera.left = -2;
  directional.shadow.camera.right = 2;
  directional.shadow.camera.top = 2;
  directional.shadow.camera.bottom = -2;
  directional.shadow.bias = -0.001;
  scene.add(directional);

  // Luz de preenchimento (tom quente)
  const fillLight = new THREE.DirectionalLight(0xebe2d5, 0.4);
  fillLight.position.set(-2, 3, 2);
  scene.add(fillLight);

  // Luz de contra-luz (Dourado do LPS)
  const backLight = new THREE.DirectionalLight(0xc5a059, 0.6);
  backLight.position.set(0, 2, -3);
  scene.add(backLight);
}
