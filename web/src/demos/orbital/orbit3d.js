// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import {
  K_EARTH_MU_KM3_S2,
  K_EARTH_RADIUS_KM,
  K_J_TO_MJ,
  K_MPS_TO_KMPS,
} from "../../physics/constants.js?v=53";

const K_SCENE_SCALE = 1.0 / K_EARTH_RADIUS_KM;
const K_ORBIT_CURVE_SEGMENTS = 256;
const K_KEPLER_NEWTON_ITERS = 6;
const K_EARTH_SPIN_RAD_S = 0.05;

/**
 * Interactive 3D Earth and elliptical orbit viewport powered by Three.js.
 */
export class OrbitViewport3D {
  /**
   * @param {HTMLElement} f_container
   */
  constructor(f_container) {
    this.m_container = f_container;
    this.m_scene = new THREE.Scene();
    this.m_camera = new THREE.PerspectiveCamera(45, 1, 0.05, 100);
    this.m_camera.position.set(0, 2.8, 4.2);

    this.m_renderer = new THREE.WebGLRenderer({ antialias: true });
    this.m_renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.m_container.appendChild(this.m_renderer.domElement);

    this.m_controls = new OrbitControls(this.m_camera, this.m_renderer.domElement);
    this.m_controls.enableDamping = true;
    this.m_controls.minDistance = 1.4;
    this.m_controls.maxDistance = 20.0;

    this.m_perigeeAltKm = 500;
    this.m_eccentricity = 0.35;
    this.m_timeWarp = 400;
    this.m_meanAnomaly = 0.0;
    this.m_playing = true;

    this._buildScene();
    this._rebuildOrbitCurve();
    this.resize();
  }

  _buildScene() {
    this.m_scene.add(new THREE.AmbientLight(0x667799, 1.4));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(5, 3, 5);
    this.m_scene.add(sun);

    const earthGeo = new THREE.SphereGeometry(1.0, 48, 36);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x2b6cb0,
      roughness: 0.65,
      metalness: 0.1,
    });
    this.m_earth = new THREE.Mesh(earthGeo, earthMat);
    this.m_scene.add(this.m_earth);

    // Subtle wireframe latitude/longitude grid for engineering clarity.
    const grid = new THREE.Mesh(
      new THREE.SphereGeometry(1.003, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0x7dcfff, wireframe: true, transparent: true, opacity: 0.16 }),
    );
    this.m_earth.add(grid);

    const satGeo = new THREE.OctahedronGeometry(0.06, 0);
    const satMat = new THREE.MeshStandardMaterial({ color: 0x9ece6a, emissive: 0x2a4a18 });
    this.m_satellite = new THREE.Mesh(satGeo, satMat);
    this.m_scene.add(this.m_satellite);

    this.m_orbitLine = new THREE.LineLoop(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0x7aa2f7 }),
    );
    this.m_scene.add(this.m_orbitLine);
  }

  _orbitElements() {
    const rpKm = K_EARTH_RADIUS_KM + this.m_perigeeAltKm;
    const e = this.m_eccentricity;
    const aKm = rpKm / (1.0 - e);
    const periodS = 2.0 * Math.PI * Math.sqrt((aKm * aKm * aKm) / K_EARTH_MU_KM3_S2);
    const specificEnergyJPerKg = (-K_EARTH_MU_KM3_S2 / (2.0 * aKm)) * K_J_TO_MJ;
    return { rpKm, e, aKm, periodS, specificEnergyJPerKg };
  }

  _solveEccentricAnomaly(f_meanAnomaly, f_e) {
    let E = f_meanAnomaly;
    for (let i = 0; i < K_KEPLER_NEWTON_ITERS; i += 1) {
      E -= (E - f_e * Math.sin(E) - f_meanAnomaly) / (1.0 - f_e * Math.cos(E));
    }
    return E;
  }

  _positionAtE(f_E, f_aKm, f_e) {
    const xKm = f_aKm * (Math.cos(f_E) - f_e);
    const zKm = f_aKm * Math.sqrt(1.0 - f_e * f_e) * Math.sin(f_E);
    return new THREE.Vector3(xKm * K_SCENE_SCALE, 0.0, zKm * K_SCENE_SCALE);
  }

  _rebuildOrbitCurve() {
    const { aKm, e } = this._orbitElements();
    const points = [];
    for (let i = 0; i < K_ORBIT_CURVE_SEGMENTS; i += 1) {
      const E = (i / K_ORBIT_CURVE_SEGMENTS) * 2.0 * Math.PI;
      points.push(this._positionAtE(E, aKm, e));
    }
    this.m_orbitLine.geometry.dispose();
    this.m_orbitLine.geometry = new THREE.BufferGeometry().setFromPoints(points);
  }

  /**
   * Updates orbital parameters and rebuilds the 3D ellipse.
   * @param {number} f_perigeeAltKm
   * @param {number} f_eccentricity
   * @param {number} f_timeWarp
   */
  setParams(f_perigeeAltKm, f_eccentricity, f_timeWarp) {
    this.m_perigeeAltKm = f_perigeeAltKm;
    this.m_eccentricity = f_eccentricity;
    this.m_timeWarp = f_timeWarp;
    this._rebuildOrbitCurve();
  }

  /** Resets mean anomaly to perigee. */
  reset() {
    this.m_meanAnomaly = 0.0;
  }

  /** Resizes WebGL renderer to match container. */
  resize() {
    const w = this.m_container.clientWidth || 600;
    const h = this.m_container.clientHeight || 400;
    this.m_camera.aspect = w / h;
    this.m_camera.updateProjectionMatrix();
    this.m_renderer.setSize(w, h);
  }

  /**
   * Advances simulation by `f_dtS` real seconds and renders frame.
   * @param {number} f_dtS
   * @returns {object} Telemetry snapshot in SI units
   */
  stepAndRender(f_dtS) {
    const { aKm, e, periodS, specificEnergyJPerKg } = this._orbitElements();
    if (this.m_playing) {
      this.m_meanAnomaly = (this.m_meanAnomaly + (2.0 * Math.PI * f_dtS * this.m_timeWarp) / periodS) % (2.0 * Math.PI);
      this.m_earth.rotation.y += f_dtS * K_EARTH_SPIN_RAD_S;
    }

    const E = this._solveEccentricAnomaly(this.m_meanAnomaly, e);
    const pos = this._positionAtE(E, aKm, e);
    this.m_satellite.position.copy(pos);

    const rKm = aKm * (1.0 - e * Math.cos(E));
    const altKm = rKm - K_EARTH_RADIUS_KM;
    const speedMps = Math.sqrt(K_EARTH_MU_KM3_S2 * (2.0 / rKm - 1.0 / aKm)) * K_MPS_TO_KMPS;

    this.m_controls.update();
    this.m_renderer.render(this.m_scene, this.m_camera);

    return { altKm, rKm, speedMps, periodS, specificEnergyJPerKg };
  }
}
