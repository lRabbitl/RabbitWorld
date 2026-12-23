// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

export const K_GRAVITY_CONSTANT_SI = 6.6743e-11;
export const K_SPEED_OF_LIGHT_MPS = 299792458.0;
export const K_EARTH_RADIUS_KM = 6378.137;
export const K_EARTH_MU_KM3_S2 = 398600.4418;

export const K_KG_TO_LBM = 2.20462262;
export const K_N_TO_LBF = 0.224808943;
export const K_M_TO_FT = 3.280839895;
export const K_KM_TO_NMI = 0.539956803;
export const K_KM_TO_FT = 3280.839895;
export const K_MPS_TO_KNOTS = 1.94384449;
export const K_FT_PER_NMI = 6076.115;

export const K_SPHERE_VOLUME_FACTOR = 4.0 / 3.0;
export const K_M_TO_KM = 1000.0;
export const K_MPS_TO_KMPS = 1000.0;
export const K_SECONDS_PER_MINUTE = 60.0;
export const K_MINUTES_PER_TWO_HOURS = 120.0;
export const K_J_TO_MJ = 1e6;

export const K_PLANET_BODIES = {
  moon: { name: "Moon", massKg: 7.342e22, radiusM: 1.7374e6 },
  mars: { name: "Mars", massKg: 6.4171e23, radiusM: 3.3895e6 },
  earth: { name: "Earth", massKg: 5.9722e24, radiusM: 6.371e6 },
  jupiter: { name: "Jupiter", massKg: 1.8982e27, radiusM: 6.9911e7 },
  sun: { name: "Sun", massKg: 1.9885e30, radiusM: 6.9634e8 },
};
