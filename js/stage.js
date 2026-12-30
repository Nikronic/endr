/**
 * Unified Choreographed Visual Stage for ENDR (Chapters 01 – 06)
 * One sticky stage smoothly transitions across all six conceptual beats so the
 * causal mechanics are readable purely visually—without competing panels.
 */

import {
  drawBeamImage,
  drawSplitCurtain,
  loadFieldImage,
  renderBcSvg,
  syncMirrorCanvasSize,
} from "./canvas-utils.js";

const CHAPTER_TITLES = [
  "01 · Classical Voxel Mesh Scaling",
  "02 · Differentiable Physics Loop",
  "03 · Locking Training Mesh & Compute",
  "04 · Frequency Control on Locked Mesh",
  "05 · Zero-Shot Neural Super-Resolution",
  "06 · Quantitative Fine-Mesh Validation",
];

function fmtTime(sec) {
  if (sec >= 60) {
    return `${(sec / 60).toFixed(1)} min`;
  }
  return `${sec.toFixed(1)} s`;
}

/**
 * Draw the top visual pipeline schematic. Designed to convey system structure,
 * padlocks (locked coarse mesh & fixed MLP weights), live sine-wave frequency σ,
 * and plugged vs. unplugged FEM purely through visual symbols.
 */
function renderArchSchematic(svg, { chapter, sigma = 6, voxelCells = "90×30", hypGrid = "300×100", hypOver = false }) {
  if (!svg) return;

  // Chapter 0: Classical discrete voxel grid -> FEM loop
  if (chapter === 0) {
    const danger = voxelCells === "900×300";
    const stroke = danger ? "var(--danger)" : "var(--accent)";
    svg.innerHTML = `
      <defs>
        <marker id="arr-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="${stroke}" />
        </marker>
      </defs>
      <!-- Discrete Voxel Grid Box -->
      <rect x="18" y="14" width="230" height="58" rx="8" fill="var(--surface)" stroke="${stroke}" stroke-width="1.8" />
      <!-- Mini pixel matrix icon -->
      <g stroke="${stroke}" stroke-width="0.9" fill="none" opacity="0.65">
        <rect x="30" y="25" width="36" height="36" />
        <line x1="42" y1="25" x2="42" y2="61" /><line x1="54" y1="25" x2="54" y2="61" />
        <line x1="30" y1="37" x2="66" y2="37" /><line x1="30" y1="49" x2="66" y2="49" />
      </g>
      <text x="80" y="39" font-size="11.5" font-weight="700" fill="var(--ink)">Discrete Voxel Grid ρ</text>
      <text x="80" y="56" font-size="10.5" font-family="var(--font-mono)" fill="${stroke}">1 var / cell · ${voxelCells}</text>

      <line x1="252" y1="43" x2="366" y2="43" stroke="${stroke}" stroke-width="2" class="wire-live" marker-end="url(#arr-a)" />

      <!-- FEM Solver Box -->
      <rect x="372" y="14" width="288" height="58" rx="8" fill="var(--surface)" stroke="${stroke}" stroke-width="1.8" />
      <text x="516" y="38" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">Mesh-Based FEM Solver  K(ρ)u = f</text>
      <text x="516" y="56" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--muted)">${danger ? "270,000 cells × 2,824 solves → 50.8 min" : "Cost & memory scale directly with mesh"}</text>
    `;
    return;
  }

  // Chapters 1..5: Coordinate Neural Field Pipeline
  const locked = chapter >= 2;
  const femUnplugged = chapter === 4;
  const femValidation = chapter === 5;
  const fourierFocus = chapter === 3 || chapter === 4;
  const femOverload = chapter === 2 && hypOver;

  // Live miniature sine wave path whose spatial frequency visibly increases with sigma
  const freq = Math.max(1.2, Math.min(7.5, sigma * 0.52));
  let waveD = "";
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const wx = 178 + t * 116;
    const wy = 56 - Math.sin(t * Math.PI * 2 * freq) * 6.5;
    waveD += (i === 0 ? `M ${wx.toFixed(1)} ${wy.toFixed(1)}` : ` L ${wx.toFixed(1)} ${wy.toFixed(1)}`);
  }

  const coordLabel = chapter === 4
    ? (sigma >= 12 ? "900×300 query" : sigma >= 7 ? "675×225 query" : "375×125 query")
    : (chapter === 2 ? `${hypGrid} mesh` : "300×100 mesh");

  const mlpStroke = femOverload ? "var(--danger)" : "var(--accent)";
  const mlpSub = femUnplugged
    ? "no_grad · Low RAM"
    : (femOverload
      ? (hypGrid === "450×150" ? "1.33 GiB GPU graph" : "~5.4 GiB GPU graph")
      : "0.58 GiB GPU graph");
  const femStroke = femOverload ? "var(--danger)" : (femUnplugged ? "var(--border-strong)" : "var(--accent)");
  const femOpacity = femUnplugged ? "0.34" : "1";

  svg.innerHTML = `
    <defs>
      <marker id="arr-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
      </marker>
      <marker id="arr-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
      </marker>
    </defs>

    <!-- 1. Coordinates -->
    <rect x="8" y="12" width="132" height="56" rx="7" fill="var(--surface)" stroke="${femOverload ? "var(--danger)" : "var(--border-strong)"}" stroke-width="1.6" />
    <text x="74" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">Coords (x, y) ${locked && !femOverload && chapter !== 4 ? "🔒" : ""}</text>
    <text x="74" y="52" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="${femOverload ? "var(--danger)" : "var(--accent)"}">${coordLabel}</text>

    <line x1="142" y1="40" x2="164" y2="40" stroke="var(--accent)" stroke-width="1.8" class="wire-live" marker-end="url(#arr-t)" />

    <!-- 2. Fourier Layer (with live visual sine wave!) -->
    <rect x="168" y="10" width="136" height="60" rx="7" fill="${fourierFocus ? "var(--accent-warm-soft)" : "var(--surface)"}" stroke="${fourierFocus ? "var(--accent-warm)" : "var(--accent)"}" stroke-width="${fourierFocus ? "2.3" : "1.6"}" />
    <text x="236" y="29" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">Fourier γ_σ  (σ=${sigma})</text>
    <path d="${waveD}" fill="none" stroke="${fourierFocus ? "var(--accent-warm)" : "var(--accent)"}" stroke-width="1.7" />

    <line x1="306" y1="40" x2="328" y2="40" stroke="var(--accent)" stroke-width="1.8" class="wire-live" marker-end="url(#arr-t)" />

    <!-- 3. Coordinate MLP (weights + per-cell GPU autograd graph!) -->
    <rect x="332" y="12" width="142" height="56" rx="7" fill="var(--surface)" stroke="${mlpStroke}" stroke-width="1.6" />
    <text x="403" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">MLP θ ${locked && !femOverload ? "🔒" : ""}</text>
    <text x="403" y="52" text-anchor="middle" font-size="9.6" font-family="var(--font-mono)" fill="${femOverload ? "var(--danger)" : "var(--muted)"}">${mlpSub}</text>

    <line x1="476" y1="40" x2="504" y2="40" stroke="${femUnplugged ? "var(--border-strong)" : "var(--accent)"}" stroke-width="1.8" ${femUnplugged ? 'stroke-dasharray="3 3"' : 'class="wire-live" marker-end="url(#arr-t)"'} />

    <!-- 4. Differentiable FEM Solver -->
    <g opacity="${femOpacity}">
      <rect x="508" y="12" width="164" height="56" rx="7" fill="var(--surface)" stroke="${femStroke}" stroke-width="1.6" ${femUnplugged ? 'stroke-dasharray="4 3"' : ""} />
      <text x="590" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">${femValidation ? "Fine FEM Check" : "Differentiable FEM"}</text>
      <text x="590" y="52" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="${femOverload ? "var(--danger)" : "var(--muted)"}">${femUnplugged ? "Unplugged (0 solves)" : (femValidation ? "0.30% ΔJ verified" : (femOverload ? "Exceeds laptop RAM" : "Adjoint ∂J/∂ρ"))}</text>
    </g>

    ${!femUnplugged && !femValidation ? `
      <!-- Gradient Backprop Feedback Wire -->
      <path d="M 590 68 L 590 80 L 403 80 L 403 70" fill="none" stroke="var(--accent-warm)" stroke-width="1.6" class="wire-live" marker-end="url(#arr-w)" />
      <text x="496" y="77" text-anchor="middle" font-size="8.8" font-family="var(--font-mono)" fill="var(--accent-warm)">∇_θ J</text>
    ` : ""}
  `;
}

function renderConvergenceMiniSvg(svg, series, currentStep) {
  if (!svg || !series || !series.length) return;
  const W = 600, H = 135;
  const pad = { l: 44, r: 44, t: 16, b: 24 };
  const pw = W - pad.l - pad.r;
  const ph = H - pad.t - pad.b;

  const maxS = series[series.length - 1].step;
  const xOf = (s) => pad.l + (pw * s) / maxS;
  const yJ = (j) => pad.t + ph - ((Math.min(Math.max(j, 270), 710) - 270) / 440) * ph;
  const yV = (v) => pad.t + ph - ((Math.min(Math.max(v, 0.26), 0.60) - 0.26) / 0.34) * ph;

  const ptsJ = series.map((p) => `${xOf(p.step).toFixed(1)},${yJ(p.compliance).toFixed(1)}`).join(" ");
  const ptsV = series.map((p) => `${xOf(p.step).toFixed(1)},${yV(p.volume).toFixed(1)}`).join(" ");
  const cx = xOf(currentStep);

  svg.innerHTML = `
    <line x1="${pad.l}" y1="${yV(0.30)}" x2="${W - pad.r}" y2="${yV(0.30)}" stroke="var(--accent-warm)" stroke-width="1" stroke-dasharray="3 3" opacity="0.6" />
    <polyline points="${ptsJ}" fill="none" stroke="var(--accent)" stroke-width="2.1" />
    <polyline points="${ptsV}" fill="none" stroke="var(--accent-warm)" stroke-width="1.7" opacity="0.85" />
    <line x1="${cx}" y1="${pad.t}" x2="${cx}" y2="${pad.t + ph}" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="3 2" />
    <text x="${pad.l}" y="12" font-size="10" font-family="var(--font-mono)" fill="var(--accent)">Compliance J(t): 693.6 → 285.0</text>
    <text x="${W - pad.r}" y="12" text-anchor="end" font-size="10" font-family="var(--font-mono)" fill="var(--accent-warm)">Volume V(t) → 0.30</text>
    <text x="${pad.l}" y="${H - 6}" font-size="9.5" font-family="var(--font-mono)" fill="var(--muted)">step 0</text>
    <text x="${W - pad.r}" y="${H - 6}" text-anchor="end" font-size="9.5" font-family="var(--font-mono)" fill="var(--muted)">step ${maxS}</text>
  `;
}

function renderFig5MiniSvg(svg, models, activeSigma) {
  if (!svg || !models.length) return;
  const W = 600, H = 135;
  const pad = { l: 44, r: 22, t: 18, b: 26 };
  const pw = W - pad.l - pad.r;
  const ph = H - pad.t - pad.b;

  const grids = models[0].upsampled_samples.map((u) => u.grid_label);
  const xOf = (i) => pad.l + (pw * i) / Math.max(1, grids.length - 1);
  const yOf = (v) => pad.t + ph - (Math.min(v, 32) / 32) * ph;

  let html = `<text x="${pad.l}" y="12" font-size="10" font-family="var(--font-mono)" fill="var(--ink-secondary)">Paper Fig. 5 · Fine-Mesh Compliance Change J_diff across Target Grids (★ = natural optimum)</text>`;
  grids.forEach((g, i) => {
    html += `<text x="${xOf(i)}" y="${H - 6}" text-anchor="middle" font-size="9" font-family="var(--font-mono)" fill="var(--muted)">${g.replace("x", "×")}</text>`;
  });

  models.forEach((m) => {
    const active = m.sigma === activeSigma;
    const col = active ? "var(--accent)" : "var(--muted)";
    const pts = m.upsampled_samples.map((u, i) => `${xOf(i).toFixed(1)},${yOf(u.oc_compliance_reduction).toFixed(1)}`).join(" ");
    html += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${active ? 2.6 : 1.1}" opacity="${active ? 1 : 0.3}" />`;
    const optIdx = m.upsampled_samples.findIndex((u) => u.grid_label === m.recommended_target_label);
    if (optIdx >= 0) {
      const u = m.upsampled_samples[optIdx];
      html += `<circle cx="${xOf(optIdx)}" cy="${yOf(u.oc_compliance_reduction)}" r="${active ? 4.2 : 2.4}" fill="${active ? "var(--accent-warm)" : col}" opacity="${active ? 1 : 0.45}" />`;
    }
  });
  svg.innerHTML = html;
}

function drawGridLines(ctx, cellsX, cellsY) {
  const { width, height } = ctx.canvas;
  ctx.save();
  ctx.strokeStyle = "rgba(15, 118, 110, 0.26)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < cellsX; i++) {
    const x = Math.round((width * i) / cellsX) + 0.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let j = 1; j < cellsY; j++) {
    const y = Math.round((height * j) / cellsY) + 0.5;
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();
  ctx.restore();
}

export function createStageController(manifest, dataRoot) {
  const ladder = manifest.voxel_scaling_ladder || [];
  const sweep300 = manifest.sigma_sweeps?.mbb_beam || [];
  const upsampleModels = sweep300.filter((m) => m.upsampled_samples && m.upsampled_samples.length > 0);
  const trajectories = (manifest.trajectories || []).filter((t) => t.method === "ENDR");
  const bench900 = manifest.benchmarks?.upsampling_900x300;

  // DOM references
  const dotsWrap = document.getElementById("stage-dots");
  const chapterLabel = document.getElementById("stage-chapter-label");
  const mirrorToggle = document.getElementById("stage-mirror-toggle");
  const archSvg = document.getElementById("stage-arch-svg");

  const gaugeCostLabel = document.getElementById("gauge-cost-label");
  const gaugeCostVal = document.getElementById("gauge-cost-val");
  const gaugeCostFill = document.getElementById("gauge-cost-fill");
  const gaugeStiffVal = document.getElementById("gauge-stiff-val");
  const gaugeStiffFill = document.getElementById("gauge-stiff-fill");

  const canvasBox = document.getElementById("stage-canvas-box");
  const mainCanvas = document.getElementById("stage-main-canvas");
  const mainCtx = mainCanvas.getContext("2d");
  const bcSvg = document.getElementById("stage-bc-svg");
  const tagLeft = document.getElementById("stage-tag-left");
  const tagRight = document.getElementById("stage-tag-right");

  const contextZoom = document.getElementById("stage-context-zoom");
  const zoomCoarse = document.getElementById("stage-zoom-coarse");
  const zoomFine = document.getElementById("stage-zoom-fine");
  const zoomRatio = document.getElementById("stage-zoom-ratio");
  const zoomFineTitle = document.getElementById("stage-zoom-fine-title");
  const zoomSubcells = document.getElementById("stage-zoom-subcells");

  const contextChart = document.getElementById("stage-context-chart");
  const miniSvg = document.getElementById("stage-mini-svg");

  const focalLabel = document.getElementById("focal-label");
  const focalReadout = document.getElementById("focal-readout");
  const focalSlider = document.getElementById("focal-slider");
  const focalPlayBtn = document.getElementById("focal-play-btn");
  const focalTabs = document.getElementById("focal-tabs");
  const couplingBar = document.getElementById("scale-coupling-bar");

  // Preload core images quietly
  ladder.forEach((item) => loadFieldImage(dataRoot, item.field_url));
  sweep300.forEach((item) => loadFieldImage(dataRoot, item.field_url));
  if (bench900?.endr?.field_url) loadFieldImage(dataRoot, bench900.endr.field_url);
  if (bench900?.endr?.final_field_url) loadFieldImage(dataRoot, bench900.endr.final_field_url);
  if (bench900?.voxel_oc?.field_url) loadFieldImage(dataRoot, bench900.voxel_oc.field_url);

  const metricsCache = new Map();
  const getTrajMetrics = async (traj) => {
    if (metricsCache.has(traj.run_id)) return metricsCache.get(traj.run_id);
    const r = await fetch(`${dataRoot}/${traj.metrics_url}`);
    const d = await r.json();
    metricsCache.set(traj.run_id, d);
    return d;
  };

  // Unified stage state
  const state = {
    chapter: 0,
    mirror: false,
    voxelIdx: Math.max(0, ladder.length - 1), // Start Ch 0 showing the 900x300 wall or user slides 0..5
    trajFrameIdx: 10,
    hypLockIdx: 0, // 0 = Locked 300x100 (11.2m), 1 = Hypothetical 600x200, 2 = Hypothetical 900x300 FEM overload
    sigmaIdx: sweep300.length - 1, // index in sweep300
    upsampleSigmaIdx: upsampleModels.length - 1, // default sigma=13 in Ch 5
    splitFrac: 0.48,
    focusX: 0.42,
    focusY: 0.50,
    valMode: "wipe-oc", // "wipe-oc" | "wipe-refined" | "zero-shot"
  };

  let playTimer = null;
  let draggingCanvas = false;

  const stopPlay = () => {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    focalPlayBtn.textContent = "▶ Play";
  };

  const setGauges = ({ costLabelText, costValText, costPct, overLimit, jValue }) => {
    gaugeCostLabel.textContent = costLabelText;
    gaugeCostVal.textContent = costValText;
    gaugeCostFill.style.width = `${Math.min(100, Math.max(4, costPct))}%`;
    gaugeCostFill.classList.toggle("over-limit", Boolean(overLimit));

    gaugeStiffVal.textContent = `J = ${jValue.toFixed(1)}`;
    // Map J in [280..700] inversely to stiffness fill [94%..18%]
    const norm = 1 - Math.min(1, Math.max(0, (jValue - 280) / 380));
    gaugeStiffFill.style.width = `${Math.round(18 + norm * 76)}%`;
  };

  const updateCouplingHighlight = (sigma) => {
    const band = sigma <= 6 ? "low" : (sigma <= 9 ? "mid" : "high");
    couplingBar.querySelectorAll(".scale-pill").forEach((pill) => {
      pill.classList.toggle("matched", pill.dataset.scaleBand === band);
    });
  };

  const setTags = (leftText, rightText) => {
    tagLeft.style.display = leftText ? "block" : "none";
    tagRight.style.display = rightText ? "block" : "none";
    if (leftText) tagLeft.textContent = leftText;
    if (rightText) tagRight.textContent = rightText;
  };

  const renderZoomInset = (coarseImg, fineImg, targetGrid) => {
    const zc = zoomCoarse.getContext("2d");
    const zf = zoomFine.getContext("2d");
    // 20 x 10 coarse cells -> exact 2:1 aspect matching 320x160 canvas
    const cellsX = 20;
    const cellsY = 10;
    const fw = cellsX / 300;
    const fh = cellsY / 100;
    const cx = Math.min(1 - fw / 2, Math.max(fw / 2, state.focusX));
    const cy = Math.min(1 - fh / 2, Math.max(fh / 2, state.focusY));
    const x0 = cx - fw / 2;
    const y0 = cy - fh / 2;

    zc.clearRect(0, 0, zoomCoarse.width, zoomCoarse.height);
    zc.imageSmoothingEnabled = false;
    zc.drawImage(
      coarseImg,
      x0 * coarseImg.naturalWidth, y0 * coarseImg.naturalHeight,
      fw * coarseImg.naturalWidth, fh * coarseImg.naturalHeight,
      0, 0, zoomCoarse.width, zoomCoarse.height
    );
    drawGridLines(zc, cellsX, cellsY);

    zf.clearRect(0, 0, zoomFine.width, zoomFine.height);
    zf.imageSmoothingEnabled = false;
    zf.drawImage(
      fineImg,
      x0 * fineImg.naturalWidth, y0 * fineImg.naturalHeight,
      fw * fineImg.naturalWidth, fh * fineImg.naturalHeight,
      0, 0, zoomFine.width, zoomFine.height
    );
    drawGridLines(zf, cellsX, cellsY);

    const mult = (targetGrid[0] / 300);
    const multClean = mult.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
    zoomRatio.innerHTML = `→<br>${multClean}×${multClean}`;
    zoomFineTitle.textContent = `Zero-Shot Query (${targetGrid[0]}×${targetGrid[1]})`;
    zoomSubcells.textContent = `${(mult * mult).toFixed(1).replace(/\.0$/, "")} cells / voxel`;
  };

  // Main render dispatcher for the active chapter
  const render = async () => {
    const ch = state.chapter;
    chapterLabel.textContent = CHAPTER_TITLES[ch] || "";
    dotsWrap.querySelectorAll(".chapter-dot").forEach((d, i) => d.classList.toggle("active", i === ch));

    syncMirrorCanvasSize(mainCanvas, canvasBox, state.mirror);

    // Reset contextual visibility defaults before enabling chapter-specific elements
    contextZoom.hidden = ch !== 4;
    contextChart.hidden = !(ch === 1 || ch === 5);
    focalPlayBtn.style.display = ch === 1 ? "inline-flex" : "none";
    focalTabs.style.display = ch === 5 ? "inline-flex" : "none";
    couplingBar.style.display = (ch === 3 || ch === 4) ? "flex" : "none";
    canvasBox.style.cursor = (ch === 4 || (ch === 5 && state.valMode !== "zero-shot")) ? "ew-resize" : "default";

    // ------------------------------------------------------------------------
    // CHAPTER 0: Classical Discrete Voxel Mesh Scaling
    // ------------------------------------------------------------------------
    if (ch === 0) {
      const item = ladder[state.voxelIdx] || ladder[0];
      focalLabel.textContent = "Voxel Discretization Mesh";
      focalReadout.textContent = `${item.grid[0]} × ${item.grid[1]} (${item.elements.toLocaleString()} cells)`;
      focalSlider.min = "0";
      focalSlider.max = String(ladder.length - 1);
      focalSlider.value = String(state.voxelIdx);

      const is900 = item.grid[0] >= 900;
      const costPct = is900 ? 96 : Math.min(32, 6 + (item.elements / 30000) * 26);
      setGauges({
        costLabelText: "FEM Solver Runtime & Mesh Size",
        costValText: `${fmtTime(item.runtime_seconds)} · ${(item.elements / 1000).toFixed(1)}k cells`,
        costPct,
        overLimit: is900,
        jValue: item.compliance,
      });
      renderArchSchematic(archSvg, { chapter: 0, voxelCells: `${item.grid[0]}×${item.grid[1]}` });
      setTags(
        is900 ? "Voxel OC 900×300 · Stopped at 50.8 min" : `Voxel OC ${item.grid[0]}×${item.grid[1]}`,
        `J = ${item.compliance.toFixed(1)}`
      );
      renderBcSvg(bcSvg, { show: true, mirror: state.mirror });

      const img = await loadFieldImage(dataRoot, item.field_url);
      drawBeamImage(mainCtx, img, { mirror: state.mirror, smooth: false });
      return;
    }

    // ------------------------------------------------------------------------
    // CHAPTER 1: Differentiable Physics Optimization Loop
    // ------------------------------------------------------------------------
    if (ch === 1) {
      const traj = trajectories.find((t) => t.sigma === 13) || trajectories[0];
      const fIdx = Math.min(state.trajFrameIdx, traj.frames.length - 1);
      const frame = traj.frames[fIdx];

      focalLabel.textContent = "Differentiable FEM + Adam Step (300×100)";
      focalReadout.textContent = `Step ${frame.step} / ${traj.total_steps}`;
      focalSlider.min = "0";
      focalSlider.max = String(traj.frames.length - 1);
      focalSlider.value = String(fIdx);

      const frameJ = frame.compliance || 285.0;
      setGauges({
        costLabelText: "Coarse Training Cost (300×100)",
        costValText: "11.2 min · 30k cells",
        costPct: 24,
        overLimit: false,
        jValue: frameJ,
      });
      renderArchSchematic(archSvg, { chapter: 1, sigma: traj.sigma });
      setTags(`ENDR Training · Step ${frame.step}`, `V = ${frame.volume.toFixed(3)}`);
      renderBcSvg(bcSvg, { show: frame.step === 0, mirror: state.mirror });

      const [img, metrics] = await Promise.all([
        loadFieldImage(dataRoot, frame.field_url),
        getTrajMetrics(traj),
      ]);
      drawBeamImage(mainCtx, img, { mirror: state.mirror, smooth: false });
      renderConvergenceMiniSvg(miniSvg, metrics.series, frame.step);
      return;
    }

    // ------------------------------------------------------------------------
    // CHAPTER 2: Locking the Training Mesh (Both Neural GPU Graph & CPU FEM!)
    // ------------------------------------------------------------------------
    if (ch === 2) {
      const hypConfigs = [
        { grid: "300×100", cells: "30k cells", time: "0.58 GiB VRAM + 11.2m FEM 🔒", pct: 24, over: false },
        { grid: "450×150", cells: "67.5k cells", time: "1.33 GiB VRAM + 22m FEM", pct: 56, over: true },
        { grid: "900×300", cells: "270k cells", time: "~5.4 GiB VRAM + 9× FEM wall", pct: 96, over: true },
      ];
      const hyp = hypConfigs[state.hypLockIdx] || hypConfigs[0];
      const s6 = sweep300.find((e) => e.sigma === 6) || sweep300[0];

      focalLabel.textContent = "Training Discretization (Scales Both Neural Graph & FEM)";
      focalReadout.textContent = state.hypLockIdx === 0
        ? "🔒 Locked at 300 × 100 (Fits Laptop GPU & CPU)"
        : `Direct ${hyp.grid} Training (Neural VRAM + FEM Bottleneck)`;
      focalSlider.min = "0";
      focalSlider.max = "2";
      focalSlider.value = String(state.hypLockIdx);

      setGauges({
        costLabelText: "Neural GPU Autograd + CPU FEM Footprint",
        costValText: `${hyp.cells} · ${hyp.time}`,
        costPct: hyp.pct,
        overLimit: hyp.over,
        jValue: s6.compliance,
      });
      renderArchSchematic(archSvg, { chapter: 2, sigma: 6, hypGrid: hyp.grid, hypOver: hyp.over });
      setTags(
        state.hypLockIdx === 0 ? "🔒 Training Locked: 300×100 (0.58 GiB VRAM)" : `Direct ${hyp.grid}: Neural VRAM & FEM both scale up`,
        state.hypLockIdx === 0 ? "Fits 6 GiB Laptop GPU" : hyp.time
      );
      renderBcSvg(bcSvg, { show: false, mirror: state.mirror });

      const img = await loadFieldImage(dataRoot, s6.field_url);
      drawBeamImage(mainCtx, img, { mirror: state.mirror, smooth: false });
      return;
    }

    // ------------------------------------------------------------------------
    // CHAPTER 3: Fourier Frequency Scale σ on the Locked 300x100 Mesh
    // ------------------------------------------------------------------------
    if (ch === 3) {
      const entry = sweep300[state.sigmaIdx] || sweep300[0];
      focalLabel.textContent = "Fourier Frequency Scale σ (Mesh Locked at 300×100 🔒)";
      focalReadout.textContent = `σ = ${entry.sigma}  →  J = ${entry.compliance.toFixed(1)}`;
      focalSlider.min = "0";
      focalSlider.max = String(sweep300.length - 1);
      focalSlider.value = String(state.sigmaIdx);

      // Crucial visual point: cost bar stays COMPLETELY FLAT & CONSTANT across all sigma!
      setGauges({
        costLabelText: "Training Footprint (Locked 300×100 · 0.58 GiB VRAM)",
        costValText: `${fmtTime(entry.runtime_seconds || 600)} · 30k cells (fixed)`,
        costPct: 24,
        overLimit: false,
        jValue: entry.compliance,
      });
      renderArchSchematic(archSvg, { chapter: 3, sigma: entry.sigma });
      updateCouplingHighlight(entry.sigma);
      setTags(`Locked 300×100 Mesh · σ = ${entry.sigma}`, `V = ${entry.volume.toFixed(3)}`);
      renderBcSvg(bcSvg, { show: false, mirror: state.mirror });

      const img = await loadFieldImage(dataRoot, entry.field_url);
      drawBeamImage(mainCtx, img, { mirror: state.mirror, smooth: false });
      return;
    }

    // ------------------------------------------------------------------------
    // CHAPTER 4: Zero-Shot Neural Super-Resolution (FEM Unplugged!)
    // ------------------------------------------------------------------------
    if (ch === 4) {
      const model = upsampleModels[state.upsampleSigmaIdx] || upsampleModels[upsampleModels.length - 1];
      const matched = model.upsampled_samples.find((u) => u.grid_label === model.recommended_target_label)
        || model.upsampled_samples[model.upsampled_samples.length - 1];

      focalLabel.textContent = "Coarse-Trained Model σ → Matched Super-Resolution Query";
      focalReadout.textContent = `σ = ${model.sigma}  →  ${matched.grid[0]} × ${matched.grid[1]} (${(matched.elements / 30000).toFixed(1)}× cells)`;
      focalSlider.min = "0";
      focalSlider.max = String(upsampleModels.length - 1);
      focalSlider.value = String(state.upsampleSigmaIdx);

      setGauges({
        costLabelText: "Coarse Train + 9.8s Forward Query (0 Fine FEM)",
        costValText: `11.4 min total · ${(matched.elements / 1000).toFixed(0)}k output cells`,
        costPct: 25,
        overLimit: false,
        jValue: matched.raw_compliance,
      });
      renderArchSchematic(archSvg, { chapter: 4, sigma: model.sigma });
      updateCouplingHighlight(model.sigma);
      setTags("Left: Locked 300×100 Training Grid", `Right: Zero-Shot ${matched.grid[0]}×${matched.grid[1]} Neural Query`);
      renderBcSvg(bcSvg, { show: false, mirror: state.mirror });

      const [coarseImg, fineImg] = await Promise.all([
        loadFieldImage(dataRoot, model.field_url),
        loadFieldImage(dataRoot, matched.field_url || model.field_url),
      ]);
      drawSplitCurtain(mainCtx, coarseImg, fineImg, state.splitFrac, {
        mirror: state.mirror,
        smooth: false,
      });
      renderZoomInset(coarseImg, fineImg, matched.grid);
      return;
    }

    // ------------------------------------------------------------------------
    // CHAPTER 5: Quantitative & Qualitative Validation on 900x300
    // ------------------------------------------------------------------------
    if (ch === 5) {
      const s13 = upsampleModels.find((m) => m.sigma === 13) || upsampleModels[upsampleModels.length - 1];
      focalLabel.textContent = state.valMode === "zero-shot"
        ? "900 × 300 Zero-Shot ENDR Output (σ = 13)"
        : "Drag Curtain Position";
      focalReadout.textContent = state.valMode === "wipe-oc"
        ? "11.4 min ENDR (290.9) vs. 50.8 min Voxel OC (328.7)"
        : (state.valMode === "wipe-refined" ? "Zero-Shot (290.88) vs. Post-OC Converged (290.02)" : "J = 290.88 · 78.1% less time");
      focalSlider.min = "5";
      focalSlider.max = "95";
      focalSlider.value = String(Math.round(state.splitFrac * 100));

      setGauges({
        costLabelText: "Total Wall Time to 900×300 Design",
        costValText: "ENDR: 11.4 min  (vs. Voxel OC: 50.8 min)",
        costPct: 25,
        overLimit: false,
        jValue: bench900?.endr?.compliance || 290.88,
      });
      renderArchSchematic(archSvg, { chapter: 5, sigma: 13 });
      renderBcSvg(bcSvg, { show: false, mirror: state.mirror });
      renderFig5MiniSvg(miniSvg, upsampleModels, 13);

      const zeroUrl = bench900.endr.field_url;
      const ocUrl = bench900.voxel_oc.field_url;
      const refinedUrl = bench900.endr.final_field_url;

      if (state.valMode === "wipe-oc" && ocUrl) {
        setTags("Voxel OC 900×300 (50.8 min · J = 328.7)", "ENDR Zero-Shot 900×300 (11.4 min · J = 290.9)");
        const [imOc, imZero] = await Promise.all([
          loadFieldImage(dataRoot, ocUrl),
          loadFieldImage(dataRoot, zeroUrl),
        ]);
        drawSplitCurtain(mainCtx, imOc, imZero, state.splitFrac, { mirror: state.mirror, smooth: true });
      } else if (state.valMode === "wipe-refined" && refinedUrl) {
        setTags("Zero-Shot Neural Sample (0 fine steps · J = 290.88)", "After 320 Fine-Mesh OC Steps (J = 290.02 · 0.30% Δ)");
        const [imZero, imRef] = await Promise.all([
          loadFieldImage(dataRoot, zeroUrl),
          loadFieldImage(dataRoot, refinedUrl),
        ]);
        drawSplitCurtain(mainCtx, imZero, imRef, state.splitFrac, { mirror: state.mirror, smooth: true });
      } else {
        setTags("ENDR σ = 13 → 900×300 Zero-Shot Sample", "11.4 min · J = 290.88");
        const imZero = await loadFieldImage(dataRoot, zeroUrl);
        drawBeamImage(mainCtx, imZero, { mirror: state.mirror, smooth: true });
      }
    }
  };

  // Wire single focal slider cleanly per active chapter
  focalSlider.addEventListener("input", () => {
    const val = Number(focalSlider.value);
    if (state.chapter === 0) state.voxelIdx = val;
    else if (state.chapter === 1) state.trajFrameIdx = val;
    else if (state.chapter === 2) state.hypLockIdx = val;
    else if (state.chapter === 3) state.sigmaIdx = val;
    else if (state.chapter === 4) state.upsampleSigmaIdx = val;
    else if (state.chapter === 5) state.splitFrac = val / 100;
    render();
  });

  // Play / Pause for Chapter 1 trajectory
  focalPlayBtn.addEventListener("click", () => {
    if (playTimer) {
      stopPlay();
      return;
    }
    const traj = trajectories.find((t) => t.sigma === 13) || trajectories[0];
    if (!traj) return;
    if (state.trajFrameIdx >= traj.frames.length - 1) state.trajFrameIdx = 0;
    focalPlayBtn.textContent = "⏸ Pause";
    render();
    playTimer = setInterval(() => {
      if (state.chapter !== 1) {
        stopPlay();
        return;
      }
      state.trajFrameIdx = (state.trajFrameIdx + 1) % traj.frames.length;
      render();
    }, 620);
  });

  // Chapter 5 validation tabs
  focalTabs.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-valmode]");
    if (!btn) return;
    state.valMode = btn.dataset.valmode;
    focalTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
    render();
  });

  // Direct pointer interaction on the primary canvas (for split wipe & zoom focus)
  const handleCanvasPointer = (ev, isMove = false) => {
    const rect = mainCanvas.getBoundingClientRect();
    const x = Math.min(0.96, Math.max(0.04, (ev.clientX - rect.left) / rect.width));
    const y = Math.min(0.94, Math.max(0.06, (ev.clientY - rect.top) / rect.height));
    if (state.chapter === 4) {
      state.focusX = state.mirror ? Math.abs(x - 0.5) * 2 : x;
      state.focusY = y;
      if (!isMove || draggingCanvas) {
        state.splitFrac = x;
      }
      render();
    } else if (state.chapter === 5 && state.valMode !== "zero-shot") {
      if (!isMove || draggingCanvas) {
        state.splitFrac = x;
        render();
      }
    }
  };

  mainCanvas.addEventListener("pointerdown", (ev) => {
    if (state.chapter === 4 || state.chapter === 5) {
      draggingCanvas = true;
      mainCanvas.setPointerCapture(ev.pointerId);
      handleCanvasPointer(ev, false);
    }
  });
  mainCanvas.addEventListener("pointermove", (ev) => {
    if (state.chapter === 4 || (draggingCanvas && state.chapter === 5)) {
      handleCanvasPointer(ev, true);
    }
  });
  mainCanvas.addEventListener("pointerup", () => { draggingCanvas = false; });
  mainCanvas.addEventListener("pointercancel", () => { draggingCanvas = false; });

  // Symmetry toggle
  mirrorToggle.addEventListener("change", () => {
    state.mirror = mirrorToggle.checked;
    render();
  });

  // Chapter dot quick-navigation
  dotsWrap.addEventListener("click", (ev) => {
    const dot = ev.target.closest("button[data-goto]");
    if (!dot) return;
    const idx = Number(dot.dataset.goto);
    const targetStep = document.querySelector(`.story-step[data-chapter="${idx}"]`);
    if (targetStep) {
      targetStep.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  return {
    setChapter(chapterIdx) {
      stopPlay();
      state.chapter = chapterIdx;
      // Sensible visual entry states for each chapter so scrolling tells a clear story
      if (chapterIdx === 2) state.hypLockIdx = 0;
      if (chapterIdx === 3 && state.sigmaIdx === 0) state.sigmaIdx = 3; // sigma=6
      if (chapterIdx === 4) state.upsampleSigmaIdx = upsampleModels.length - 1; // sigma=13
      render();
    },
    render,
  };
}
