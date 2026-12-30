import { createScrolly } from "./scrolly.js";
import { createStageController } from "./stage.js";
import { initAppendix } from "./appendix.js";

const DATA_ROOT = "data/v1";

function initTheme() {
  const btn = document.getElementById("theme-toggle");
  const stored = localStorage.getItem("endr-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  let theme = stored || (prefersDark ? "dark" : "light");

  const apply = (mode) => {
    document.documentElement.setAttribute("data-theme", mode);
    btn.textContent = mode === "dark" ? "Light" : "Dark";
    localStorage.setItem("endr-theme", mode);
  };

  apply(theme);
  btn.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    apply(theme);
  });
}

function initBibtexCopy() {
  const btn = document.getElementById("copy-bibtex");
  const pre = document.getElementById("bibtex-text");
  if (!btn || !pre) return;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent.trim());
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = "Copy BibTeX"; }, 1800);
    } catch {
      btn.textContent = "Select & Copy";
    }
  });
}

function initKatexIfLoaded() {
  const tryRender = () => {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true },
        ],
        throwOnError: false,
      });
    }
  };
  if (document.readyState === "complete") {
    tryRender();
  } else {
    window.addEventListener("load", tryRender, { once: true });
  }
}

async function bootstrap() {
  initTheme();
  initBibtexCopy();
  initKatexIfLoaded();

  try {
    const resp = await fetch(`${DATA_ROOT}/manifest.json`, { cache: "no-cache" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const manifest = await resp.json();

    const stage = createStageController(manifest, DATA_ROOT);
    stage.setChapter(0);

    createScrolly({
      stepSelector: ".story-step",
      offset: 0.45,
      onStepEnter: ({ chapter }) => {
        stage.setChapter(Number(chapter));
      },
    });

    initAppendix(manifest, DATA_ROOT);
  } catch (err) {
    console.error("Failed to load manifest.json:", err);
  }
}

document.addEventListener("DOMContentLoaded", bootstrap);
