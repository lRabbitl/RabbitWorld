// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import { mountFundamentalsDemos } from "./fundamentalsDemos.js?v=44";
import { renderMarkdown } from "./markdown.js?v=46";
import { OrbitViewport3D } from "./orbit3d.js?v=39";
import { K_J_TO_MJ } from "./physicsConstants.js?v=39";
import { formatDistanceKm, formatNumber, formatPeriodS, formatSpeedMps } from "./units.js?v=39";

const ASCII_LOGO = `<pre class="ascii-logo">
  ____       _     _     _ _ __        __         _     _
 |  _ \\ __ _| |__ | |__ (_) |\\ \\      / /__  _ __| | __| |
 | |_) / _\` | '_ \\| '_ \\| | __\\ \\ /\\ / / _ \\| '__| |/ _\` |
 |  _ < (_| | |_) | |_) | | |_ \\ V  V / (_) | |  | | (_| |
 |_| \\_\\__,_|_.__/|_.__/|_|\\__| \\_/\\_/ \\___/|_|  |_|\\__,_|
</pre>`;

const ABOUT_ACTIONS = `<div class="quick-links">
  <button class="nv-btn" data-nav="fundamentals">📄 Open physics/fundamentals/gravity-and-forces.md</button>
  <!-- <button class="nv-btn" data-nav="orbital">🛰️ Open physics/orbital/two-body</button> -->
  <!-- <button class="nv-btn" data-nav="blog">📝 Read blog/why-cpp-wasm.md</button> -->
</div>`;

const markdownPane = document.getElementById("markdown-pane");
const viewportPane = document.getElementById("viewport-pane");
const orbitCanvas = document.getElementById("orbit-canvas");
const unitSystemEl = document.getElementById("unit-system");
const unitPrecisionEl = document.getElementById("unit-precision");
const unitFormatEl = document.getElementById("unit-format");
const cmdline = document.getElementById("cmdline");
const cmdInput = document.getElementById("cmd-input");
const statusFile = document.getElementById("status-file");
const modeBadge = document.getElementById("mode-badge");

const inpPerigee = document.getElementById("inp-perigee");
const inpEcc = document.getElementById("inp-ecc");
const inpWarp = document.getElementById("inp-warp");
const lblPerigee = document.getElementById("lbl-perigee");
const lblEcc = document.getElementById("lbl-ecc");
const lblWarp = document.getElementById("lbl-warp");
const btnPlay = document.getElementById("btn-play");
const btnReset = document.getElementById("btn-reset");
const telemetryGrid = document.getElementById("telemetry-grid");

let pages = {};
let activePage = "home";
let viewport = null;
let lastTelemetry = null;
const pageCache = new Map();

function unitSettings() {
  return {
    system: unitSystemEl.value,
    precision: Number(unitPrecisionEl.value),
    format: unitFormatEl.value,
  };
}

function updateLabels() {
  const { system, precision, format } = unitSettings();
  lblPerigee.textContent = formatDistanceKm(Number(inpPerigee.value), system, precision, format);
  lblEcc.textContent = formatNumber(Number(inpEcc.value), 2, format);
  lblWarp.textContent = `${inpWarp.value}x`;
}

function renderTelemetry(f_t) {
  if (!f_t) return;
  const { system, precision, format } = unitSettings();
  telemetryGrid.innerHTML = `
    <div>Alt: ${formatDistanceKm(f_t.altKm, system, precision, format)}</div>
    <div>Speed: ${formatSpeedMps(f_t.speedMps, system, precision, format)}</div>
    <div>Period: ${formatPeriodS(f_t.periodS, precision, format)}</div>
    <div>Energy: ${formatNumber(f_t.specificEnergyJPerKg / K_J_TO_MJ, precision, format)} MJ/kg</div>
  `;
}

async function openPage(f_pageKey) {
  const page = pages[f_pageKey];
  if (!page) return;
  activePage = f_pageKey;
  statusFile.textContent = page.file;

  document.querySelectorAll("[data-page]").forEach((el) => {
    el.classList.toggle("active", el.dataset.page === f_pageKey);
  });

  if (!pageCache.has(f_pageKey)) {
    const resp = await fetch(page.mdPath, { cache: "no-store" });
    const md = await resp.text();
    const bodyHtml = renderMarkdown(md);
    const prefix = page.showLogo ? ASCII_LOGO : "";
    const suffix = f_pageKey === "home" ? ABOUT_ACTIONS : "";
    pageCache.set(f_pageKey, `<div class="md-container${page.showLogo ? " is-home" : ""}">${prefix}${bodyHtml}${suffix}</div>`);
  }
  markdownPane.innerHTML = pageCache.get(f_pageKey);
  mountFundamentalsDemos(markdownPane, unitSettings);

  if (page.hasViewport) {
    viewportPane.classList.remove("hidden");
    if (!viewport) {
      viewport = new OrbitViewport3D(orbitCanvas);
    }
    viewport.resize();
    syncSimParams();
  } else {
    viewportPane.classList.add("hidden");
  }
}

function syncSimParams() {
  updateLabels();
  if (viewport) {
    viewport.setParams(Number(inpPerigee.value), Number(inpEcc.value), Number(inpWarp.value));
  }
}

function togglePlay() {
  if (!viewport) return;
  viewport.m_playing = !viewport.m_playing;
  btnPlay.textContent = viewport.m_playing ? "⏸ Pause (Space)" : "▶ Play (Space)";
}

function runCommand(f_raw) {
  const cmd = f_raw.trim().toLowerCase();
  if (cmd === "hello" || cmd === "hello-world" || cmd === "home" || cmd === "about") openPage("home");
  else if (cmd === "blog") openPage("blog");
  else if (cmd === "fundamentals" || cmd === "gravity" || cmd === "forces") openPage("fundamentals");
  else if (cmd === "orbital" || cmd === "orbit") openPage("orbital");
  else if (cmd === "units si") {
    unitSystemEl.value = "si";
    updateLabels();
    renderTelemetry(lastTelemetry);
  } else if (cmd === "units imp") {
    unitSystemEl.value = "imp";
    updateLabels();
    renderTelemetry(lastTelemetry);
  }
}

document.addEventListener("click", (ev) => {
  const pageBtn = ev.target.closest("[data-page]");
  if (pageBtn) openPage(pageBtn.dataset.page);
  const navBtn = ev.target.closest("[data-nav]");
  if (navBtn) openPage(navBtn.dataset.nav);
});

[inpPerigee, inpEcc, inpWarp].forEach((el) => el.addEventListener("input", syncSimParams));
[unitSystemEl, unitPrecisionEl, unitFormatEl].forEach((el) =>
  el.addEventListener("change", () => {
    updateLabels();
    renderTelemetry(lastTelemetry);
    markdownPane.querySelectorAll("[data-demo]").forEach((d) =>
      d.dispatchEvent(new CustomEvent("rbwd:units-changed")),
    );
  }),
);
btnPlay.addEventListener("click", togglePlay);
btnReset.addEventListener("click", () => viewport && viewport.reset());

window.addEventListener("resize", () => viewport && viewport.resize());
window.addEventListener("keydown", (ev) => {
  if (document.activeElement === cmdInput) {
    if (ev.key === "Enter") {
      runCommand(cmdInput.value);
      cmdInput.value = "";
      cmdline.classList.add("hidden");
      modeBadge.textContent = "NORMAL";
    } else if (ev.key === "Escape") {
      cmdline.classList.add("hidden");
      modeBadge.textContent = "NORMAL";
    }
    return;
  }

  if (ev.key === ":") {
    ev.preventDefault();
    cmdline.classList.remove("hidden");
    modeBadge.textContent = "COMMAND";
    cmdInput.focus();
  } else if (ev.key === " " && activePage === "orbital") {
    ev.preventDefault();
    togglePlay();
  } else if (ev.key === "r" && activePage === "orbital" && viewport) {
    viewport.reset();
  } else if (ev.key === "u") {
    unitSystemEl.value = unitSystemEl.value === "si" ? "imp" : "si";
    updateLabels();
    renderTelemetry(lastTelemetry);
    markdownPane.querySelectorAll("[data-demo]").forEach((d) =>
      d.dispatchEvent(new CustomEvent("rbwd:units-changed")),
    );
  }
});

let prevTime = performance.now();
function animate(f_now) {
  const dtS = Math.min((f_now - prevTime) / 1000.0, 0.05);
  prevTime = f_now;
  if (activePage === "orbital" && viewport) {
    lastTelemetry = viewport.stepAndRender(dtS);
    renderTelemetry(lastTelemetry);
  }
  requestAnimationFrame(animate);
}

async function boot() {
  const resp = await fetch("content/pages.json", { cache: "no-store" });
  pages = await resp.json();
  await openPage("home");
  updateLabels();
  requestAnimationFrame(animate);
}

boot();
