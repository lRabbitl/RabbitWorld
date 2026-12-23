// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import * as THREE from "three";

const K_TWILIGHT_SKY_COLOR = 0x161d31;
const K_DESERT_FOG_DENSITY = 0.022;
const K_DESERT_SAND_COLOR = 0x3b2f2c;
const K_DESERT_MESA_COLOR = 0x2a2122;
const K_LAKEBED_COLOR = 0x4b3f39;
const K_DESERT_SIZE = 90;
const K_DESERT_SEGMENTS = 28;
const K_DESERT_FLAT_RADIUS = 12;
const K_DESERT_BASE_Y = -1.2;
const K_MESA_SPECS = [
  [-22, -26, 4.5, 5.2],
  [18, -28, 5.2, 6.0],
  [-28, 14, 4.0, 4.6],
  [25, 18, 4.8, 5.4],
];

/**
 * Populates `f_scene` with a low-poly twilight Nevada / Groom Lake desert terrain, lakebed, and mesas.
 * @param {THREE.Scene} f_scene Target Three.js scene.
 * @returns {void}
 */
export function buildTwilightNevadaDesert(f_scene) {
  f_scene.background = new THREE.Color(K_TWILIGHT_SKY_COLOR);
  f_scene.fog = new THREE.FogExp2(K_TWILIGHT_SKY_COLOR, K_DESERT_FOG_DENSITY);

  f_scene.add(new THREE.HemisphereLight(0xa5b4fc, 0x27201e, 1.05));
  const moonLight = new THREE.DirectionalLight(0xe0f2fe, 1.65);
  moonLight.position.set(14, 22, 12);
  f_scene.add(moonLight);
  const rimLight = new THREE.DirectionalLight(0xffb870, 1.15);
  rimLight.position.set(-16, 6, -14);
  f_scene.add(rimLight);

  const terrainGeo = new THREE.PlaneGeometry(K_DESERT_SIZE, K_DESERT_SIZE, K_DESERT_SEGMENTS, K_DESERT_SEGMENTS);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i += 1) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dist = Math.hypot(x, z);
    const ridge =
      dist > K_DESERT_FLAT_RADIUS
        ? Math.sin(x * 0.28) * Math.cos(z * 0.24) * 1.4 + (dist - K_DESERT_FLAT_RADIUS) * 0.06
        : 0;
    posAttr.setY(i, ridge + K_DESERT_BASE_Y);
  }
  terrainGeo.computeVertexNormals();
  f_scene.add(
    new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({ color: K_DESERT_SAND_COLOR, flatShading: true, roughness: 0.95 }),
    ),
  );

  const lakebed = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 36),
    new THREE.MeshStandardMaterial({ color: K_LAKEBED_COLOR, flatShading: true, roughness: 0.9 }),
  );
  lakebed.rotation.x = -Math.PI * 0.5;
  lakebed.position.y = K_DESERT_BASE_Y + 0.04;
  f_scene.add(lakebed);

  K_MESA_SPECS.forEach(([mx, mz, rad, h]) => {
    const mesa = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 0.55, rad, h, 6),
      new THREE.MeshStandardMaterial({ color: K_DESERT_MESA_COLOR, flatShading: true, roughness: 0.95 }),
    );
    mesa.position.set(mx, h * 0.35 + K_DESERT_BASE_Y, mz);
    f_scene.add(mesa);
  });
}

/**
 * Applies a row-major 3x3 orthogonal rotation matrix to a Three.js Object3D.
 * @param {THREE.Object3D} f_obj Target 3D object to orient.
 * @param {number[][]} f_m Row-major 3x3 rotation matrix.
 * @returns {void}
 */
export function applyMat3ToObject(f_obj, f_m) {
  const mat4 = new THREE.Matrix4().set(
    f_m[0][0], f_m[0][1], f_m[0][2], 0,
    f_m[1][0], f_m[1][1], f_m[1][2], 0,
    f_m[2][0], f_m[2][1], f_m[2][2], 0,
    0, 0, 0, 1,
  );
  f_obj.setRotationFromMatrix(mat4);
}
