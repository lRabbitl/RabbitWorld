// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import test from "node:test";
import assert from "node:assert/strict";
import {
  formatDistanceKm,
  formatNumber,
  formatPeriodS,
  formatSpeedMps,
} from "../src/core/units.js";
import { renderMarkdown } from "../src/core/markdown.js";
import { buildConsole2000Html } from "../src/demos/rotation/console2000.js";
import { K_EARTH_RADIUS_KM, K_GRAVITY_CONSTANT_SI, K_PLANET_BODIES } from "../src/physics/constants.js";

test("units formatting supports SI, Imperial, precision, and separator presets", () => {
  assert.equal(formatNumber(1234.567, 2, "space-dot"), "1 234.57");
  assert.equal(formatNumber(1234.567, 2, "dot-comma"), "1.234,57");
  assert.equal(formatNumber(1234.567, 1, "none-dot"), "1234.6");

  assert.equal(formatDistanceKm(5, "si", 1, "none-dot"), "5.0 km");
  assert.ok(formatDistanceKm(1, "imp", 0, "none-dot").endsWith("ft"));
  assert.ok(formatDistanceKm(100, "imp", 1, "none-dot").endsWith("nmi"));

  assert.equal(formatSpeedMps(7500, "si", 2, "none-dot"), "7.50 km/s");
  assert.ok(formatSpeedMps(100, "imp", 1, "none-dot").endsWith("kn"));

  assert.equal(formatPeriodS(5400, 1, "none-dot"), "90.0 min");
  assert.equal(formatPeriodS(7200, 1, "none-dot"), "2.0 h");
});

test("renderMarkdown renders headings, lists, demos, and escapes HTML", () => {
  const md = [
    "# Title",
    "#### Subheading",
    "- Item **one** and `code`",
    "{{demo:rotation-f117-byo}}",
    "<script>alert(1)</script>",
  ].join("\n");
  const html = renderMarkdown(md);
  assert.ok(html.includes("<h1>Title</h1>"));
  assert.ok(html.includes("<h4>Subheading</h4>"));
  assert.ok(html.includes("<ul>\n<li>Item <strong>one</strong> and <code>code</code></li>\n</ul>"));
  assert.ok(html.includes('data-demo="rotation-f117-byo"'));
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
});

test("buildConsole2000Html builds handheld markup with D-Pad and A/B slots", () => {
  const html = buildConsole2000Html({
    shellClass: "test-shell",
    banner: "CONSOLE 2000",
    canvasId: "test-canvas",
    canvasW: 320,
    canvasH: 200,
    dpadAttrX: "data-dx",
    dpadAttrY: "data-dy",
    dpadSteps: { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] },
    abHtml: '<button id="btn-a">A</button>',
  });
  assert.ok(html.includes("gbc-shell test-shell"));
  assert.ok(html.includes("CONSOLE 2000"));
  assert.ok(html.includes('id="test-canvas"'));
  assert.ok(html.includes('data-dx="-1" data-dy="0"'));
  assert.ok(html.includes('<button id="btn-a">A</button>'));
});

test("physics constants expose canonical SI values", () => {
  assert.ok(Math.abs(K_GRAVITY_CONSTANT_SI - 6.6743e-11) <= 1e-16);
  assert.equal(K_EARTH_RADIUS_KM, 6378.137);
  assert.equal(K_PLANET_BODIES.earth.name, "Earth");
});
