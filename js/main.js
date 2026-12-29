import { initAct1 } from "./act1-problem.js";
import { initAct2 } from "./act2-fourier.js";
import { initAct3 } from "./act3-upsampling.js";
import { initAct4 } from "./act4-3d.js";

const DATA_ROOT = "data/v1";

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
  if (!bar) return;
  const buttons = Array.from(bar.querySelectorAll("button[data-depth]"));
  const drawers = Array.from(document.querySelectorAll("details.expert-drawer"));

  const applyDepth = (depth) => {
    buttons.forEach((btn) => {
      const active = btn.dataset.depth === depth;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    drawers.forEach((drawer) => {
      drawer.open = depth === "expert";
    });
    document.documentElement.setAttribute("data-depth", depth);
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => applyDepth(btn.dataset.depth));
  });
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

async function bootstrap() {
  initTheme();
  initDepthControl();
  initBibtexCopy();
  initAct1();

  try {
    const resp = await fetch(`${DATA_ROOT}/manifest.json`, { cache: "no-cache" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const manifest = await resp.json();

    initAct2(manifest, DATA_ROOT);
    initAct3(manifest, DATA_ROOT);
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
