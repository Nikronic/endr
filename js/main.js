import { drawSplitCurtain, loadFieldImage, syncMirrorCanvasSize } from "./canvas-utils.js";
import { initPipelineDiagram } from "./pipeline.js";
import { initAct1 } from "./act1-problem.js";
import { initAct2 } from "./act2-fourier.js";
import { initAct3 } from "./act3-upsampling.js";
import { initAct4 } from "./act4-3d.js";

const DATA_ROOT = "data/v1";

const appState = {
  mirror: false,
  depth: "standard",
};

function setMirror(enabled) {
  appState.mirror = Boolean(enabled);
  const toggle = document.getElementById("global-mirror-toggle");
  if (toggle) toggle.checked = appState.mirror;
  window.dispatchEvent(new CustomEvent("endr-mirror-change", { detail: appState.mirror }));
}

function initTheme() {
  const btn = document.getElementById("theme-toggle");
  const stored = localStorage.getItem("endr-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  let theme = stored || (prefersDark ? "dark" : "light");

  const apply = (mode) => {
    document.documentElement.setAttribute("data-theme", mode);
    btn.textContent = mode === "dark" ? "☀ Light" : "☾ Dark";
    localStorage.setItem("endr-theme", mode);
  };

  apply(theme);
  btn.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    apply(theme);
    window.dispatchEvent(new CustomEvent("endr-theme-change", { detail: theme }));
  });
}

function initDepthControl() {
  const bar = document.getElementById("depth-selector");
  const mirrorToggle = document.getElementById("global-mirror-toggle");
  if (!bar) return;

  const buttons = Array.from(bar.querySelectorAll("button[data-depth]"));
  const drawers = Array.from(document.querySelectorAll("details.expert-drawer"));

  const applyDepth = (depth, updateMirrorDefault = true) => {
    appState.depth = depth;
    document.documentElement.setAttribute("data-depth", depth);
    buttons.forEach((btn) => {
      const active = btn.dataset.depth === depth;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    drawers.forEach((drawer) => {
      drawer.open = depth === "expert";
    });
    // Swap adaptive plain-English / method / expert labels across the entire page
    document.querySelectorAll("[data-label-intro]").forEach((el) => {
      const text = el.dataset[`label${depth.charAt(0).toUpperCase() + depth.slice(1)}`];
      if (text) el.textContent = text;
    });
    if (updateMirrorDefault) {
      setMirror(depth === "intro");
    }
    window.dispatchEvent(new CustomEvent("endr-depth-change", { detail: depth }));
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => applyDepth(btn.dataset.depth, true));
  });

  if (mirrorToggle) {
    mirrorToggle.addEventListener("change", () => setMirror(mirrorToggle.checked));
  }

  applyDepth("standard", false);
}

function initBibtexCopy() {
  const btn = document.getElementById("copy-bibtex");
  const pre = document.getElementById("bibtex-text");
  if (!btn || !pre) return;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent.trim());
      btn.textContent = "Copied ✓";
      setTimeout(() => { btn.textContent = "Copy BibTeX"; }, 1800);
    } catch {
      btn.textContent = "Select & Copy";
    }
  });
}

async function initHeroCurtain(manifest) {
  const canvas = document.getElementById("hero-curtain-canvas");
  const wrap = document.getElementById("hero-curtain-wrap");
  const bench = manifest.benchmarks?.upsampling_900x300;
  if (!canvas || !bench?.voxel_oc?.field_url || !bench?.endr?.field_url) return;

  const ctx = canvas.getContext("2d");
  let splitFrac = 0.48;
  let dragging = false;

  const [imgOc, imgEndr] = await Promise.all([
    loadFieldImage(DATA_ROOT, bench.voxel_oc.field_url),
    loadFieldImage(DATA_ROOT, bench.endr.field_url),
  ]);

  const draw = () => {
    syncMirrorCanvasSize(canvas, wrap, appState.mirror);
    drawSplitCurtain(ctx, imgOc, imgEndr, splitFrac, {
      mirror: appState.mirror,
      smooth: true,
    });
  };

  const updateFromPointer = (ev) => {
    const rect = canvas.getBoundingClientRect();
    splitFrac = Math.min(0.96, Math.max(0.04, (ev.clientX - rect.left) / rect.width));
    draw();
  };

  canvas.addEventListener("pointerdown", (ev) => {
    dragging = true;
    canvas.setPointerCapture(ev.pointerId);
    updateFromPointer(ev);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (dragging) updateFromPointer(ev);
  });
  canvas.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointercancel", () => { dragging = false; });

  window.addEventListener("endr-mirror-change", draw);
  draw();
}

async function bootstrap() {
  initTheme();
  initDepthControl();
  initBibtexCopy();
  initPipelineDiagram();

  try {
    const resp = await fetch(`${DATA_ROOT}/manifest.json`, { cache: "no-cache" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const manifest = await resp.json();

    initHeroCurtain(manifest);
    initAct1(manifest, DATA_ROOT, appState);
    initAct2(manifest, DATA_ROOT, appState);
    initAct3(manifest, DATA_ROOT, appState);
    initAct4(manifest, DATA_ROOT);
  } catch (err) {
    console.error("Failed to load manifest.json:", err);
    const note = document.getElementById("act2-sweep-note");
    if (note) {
      note.textContent = "Could not fetch data/v1/manifest.json. Serve this directory via `python3 -m http.server` rather than file://.";
    }
  }
}

document.addEventListener("DOMContentLoaded", bootstrap);
