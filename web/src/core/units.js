// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import {
  K_KM_TO_FT,
  K_KM_TO_NMI,
  K_MINUTES_PER_TWO_HOURS,
  K_MPS_TO_KMPS,
  K_MPS_TO_KNOTS,
  K_SECONDS_PER_MINUTE,
} from "../physics/constants.js?v=53";

const K_SHORT_DISTANCE_KM_THRESHOLD = 10.0;

/**
 * Formats a number with configurable thousands and decimal separators.
 * @param {number} f_value Numeric value to format.
 * @param {number} f_precision Number of decimal digits to preserve.
 * @param {'space-dot'|'dot-comma'|'none-dot'} f_format Thousands/decimal separator preset.
 * @returns {string} Formatted numeric string.
 */
export function formatNumber(f_value, f_precision, f_format = "space-dot") {
  const fixed = f_value.toFixed(f_precision);
  const [intPart, decPart] = fixed.split(".");
  let groupedInt = intPart;
  if (f_format === "space-dot") {
    groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  } else if (f_format === "dot-comma") {
    groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  const decSep = f_format === "dot-comma" ? "," : ".";
  return decPart !== undefined ? `${groupedInt}${decSep}${decPart}` : groupedInt;
}

/**
 * Formats an SI distance (in km) according to the active presentation unit system.
 * @param {number} f_km Distance in kilometres (SI).
 * @param {'si'|'imp'} f_system Active display unit system (`si` or `imp`).
 * @param {number} f_precision Number of decimal digits.
 * @param {'space-dot'|'dot-comma'|'none-dot'} f_format Separator preset.
 * @returns {string} Formatted distance with unit suffix (`km`, `nmi`, or `ft`).
 */
export function formatDistanceKm(f_km, f_system, f_precision, f_format = "space-dot") {
  if (f_system === "imp") {
    if (Math.abs(f_km) < K_SHORT_DISTANCE_KM_THRESHOLD) {
      return `${formatNumber(f_km * K_KM_TO_FT, f_precision, f_format)} ft`;
    }
    return `${formatNumber(f_km * K_KM_TO_NMI, f_precision, f_format)} nmi`;
  }
  return `${formatNumber(f_km, f_precision, f_format)} km`;
}

/**
 * Formats an SI speed (in m/s) according to the active presentation unit system.
 * @param {number} f_mps Speed in metres per second (SI).
 * @param {'si'|'imp'} f_system Active display unit system (`si` or `imp`).
 * @param {number} f_precision Number of decimal digits.
 * @param {'space-dot'|'dot-comma'|'none-dot'} f_format Separator preset.
 * @returns {string} Formatted speed with unit suffix (`km/s` or `kn`).
 */
export function formatSpeedMps(f_mps, f_system, f_precision, f_format = "space-dot") {
  if (f_system === "imp") {
    return `${formatNumber(f_mps * K_MPS_TO_KNOTS, f_precision, f_format)} kn`;
  }
  return `${formatNumber(f_mps / K_MPS_TO_KMPS, f_precision, f_format)} km/s`;
}

/**
 * Formats orbital period (seconds) into minutes or hours at requested precision.
 * @param {number} f_seconds Orbital period in SI seconds.
 * @param {number} f_precision Number of decimal digits.
 * @param {'space-dot'|'dot-comma'|'none-dot'} f_format Separator preset.
 * @returns {string} Formatted period with unit suffix (`min` or `h`).
 */
export function formatPeriodS(f_seconds, f_precision, f_format = "space-dot") {
  const minutes = f_seconds / K_SECONDS_PER_MINUTE;
  if (minutes >= K_MINUTES_PER_TWO_HOURS) {
    return `${formatNumber(minutes / K_SECONDS_PER_MINUTE, f_precision, f_format)} h`;
  }
  return `${formatNumber(minutes, f_precision, f_format)} min`;
}
