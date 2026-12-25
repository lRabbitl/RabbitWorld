// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

const K_F117_OBJ_PATH = "assets/models/f117a_nighthawk_1to1.obj";
const K_RAM_ROUGHNESS = 0.45;
const K_RAM_METALNESS = 0.35;

const K_STEALTH_MATERIALS = {
  ram: new THREE.MeshStandardMaterial({
    color: 0x282d38,
    flatShading: true,
    roughness: K_RAM_ROUGHNESS,
    metalness: K_RAM_METALNESS,
    side: THREE.DoubleSide,
  }),
  glass: new THREE.MeshStandardMaterial({
    color: 0xd4a448,
    flatShading: true,
    roughness: 0.25,
    metalness: 0.65,
    side: THREE.DoubleSide,
  }),
  intake: new THREE.MeshStandardMaterial({
    color: 0x11151d,
    flatShading: true,
    roughness: 0.7,
    metalness: 0.2,
    side: THREE.DoubleSide,
  }),
  exhaust: new THREE.MeshStandardMaterial({
    color: 0x3a3240,
    flatShading: true,
    roughness: 0.5,
    metalness: 0.4,
    side: THREE.DoubleSide,
  }),
};

/**
 * Loads the F-117A Nighthawk `.obj` asset into `f_parent` with faceted stealth materials.
 * @param {THREE.Object3D} f_parent Target Three.js group that will hold the loaded airframe.
 * @param {() => void} [f_onLoaded] Optional callback invoked once the `.obj` mesh is attached.
 * @returns {void}
 */
export function loadF117NighthawkModel(f_parent, f_onLoaded) {
  const loader = new OBJLoader();
  loader.load(K_F117_OBJ_PATH, (obj) => {
    obj.traverse((child) => {
      if (!child.isMesh) return;
      if (Array.isArray(child.material)) {
        child.material = child.material.map((m) => K_STEALTH_MATERIALS[m.name] || K_STEALTH_MATERIALS.ram);
      } else {
        const name = child.material ? child.material.name : "ram";
        child.material = K_STEALTH_MATERIALS[name] || K_STEALTH_MATERIALS.ram;
      }
      child.geometry.computeVertexNormals();
    });
    // Orient OBJ (-Z nose, +Y up) into Robotics Z-Up (+X nose, +Y left wing, +Z up)
    obj.rotation.order = "ZYX";
    obj.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
    f_parent.add(obj);
    if (f_onLoaded) f_onLoaded();
  });
}
