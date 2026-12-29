/**
 * Act III — Coupled Sigma <-> Target Mesh Playground, Interactive 4x Sub-Pixel Loupe,
 *           Synchronized Paper Fig. 5 Neural J_diff Chart, 900x300 Benchmark Chart,
 *           and Differentiable Physics Trajectory Scrubber.
 */

const SIGMA_COLORS = {
  2: "#64748b",
  4: "#2563eb",
  6: "#0891b2",
  7: "#7c3aed",
  9: "#d97706",
  13: "#0f766e",
};

function renderFig5Chart(svg, models, activeSigma, activeGridLabel) {
  if (!svg || !models.length) return;
  const W = 520, H = 270;
  const pad = { l: 48, r: 22, t: 18, b: 42 };
  const pw = W - pad.l - pad.r;
  const ph = H - pad.t - pad.b;

  const grids = models[0].upsampled_samples.map((u) => u.grid_label);
  const allVals = models.flatMap((m) => m.upsampled_samples.map((u) => u.oc_compliance_reduction));
  const yMin = 0;
  const yMax = Math.ceil(Math.max(...allVals) / 5) * 5;

  const xOf = (idx) => pad.l + (pw * idx) / Math.max(1, grids.length - 1);
  const yOf = (val) => pad.t + ph - ((val - yMin) / (yMax - yMin)) * ph;

  let html = "";
  // Horizontal grid lines
  for (let yTick = 0; yTick <= yMax; yTick += 5) {
    const y = yOf(yTick);
    html += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="var(--border)" stroke-width="1" />`;
    html += `<text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="var(--font-mono)">${yTick}</text>`;
  }

  // X ticks
  grids.forEach((g, i) => {
    const x = xOf(i);
    const shortG = g.split("x")[0];
    html += `<text x="${x}" y="${H - 22}" text-anchor="middle" font-size="9.5" fill="var(--muted)" font-family="var(--font-mono)">${shortG}</text>`;
  });
  html += `<text x="${pad.l + pw / 2}" y="${H - 5}" text-anchor="middle" font-size="10.5" fill="var(--ink-secondary)">Target Mesh Width n_x (height = n_x / 3)</text>`;
  html += `<text x="14" y="${pad.t + ph / 2}" text-anchor="middle" font-size="10.5" fill="var(--ink-secondary)" transform="rotate(-90 14 ${pad.t + ph / 2})">Neural J_diff (lower = better match)</text>`;

  // Curves per sigma
  models.forEach((m) => {
    const isActive = m.sigma === activeSigma;
    const color = SIGMA_COLORS[m.sigma] || "#0f766e";
    const pts = m.upsampled_samples.map((u, i) => `${xOf(i).toFixed(1)},${yOf(u.oc_compliance_reduction).toFixed(1)}`).join(" ");
    html += `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${isActive ? 3.2 : 1.5}" opacity="${isActive ? 1 : 0.35}" />`;

    // Mark optimal finer grid star for each curve
    const optIdx = m.upsampled_samples.findIndex((u) => u.grid_label === m.recommended_target_label);
    if (optIdx >= 0) {
      const optU = m.upsampled_samples[optIdx];
      const ox = xOf(optIdx);
      const oy = yOf(optU.oc_compliance_reduction);
      html += `<text x="${ox}" y="${oy + 4}" text-anchor="middle" font-size="${isActive ? 15 : 10}" fill="${isActive ? "var(--accent-warm)" : color}" opacity="${isActive ? 1 : 0.65}">★</text>`;
    }

    // Active grid marker on active sigma curve
    if (isActive) {
      const curIdx = m.upsampled_samples.findIndex((u) => u.grid_label === activeGridLabel);
      if (curIdx >= 0) {
        const curU = m.upsampled_samples[curIdx];
        html += `<circle cx="${xOf(curIdx)}" cy="${yOf(curU.oc_compliance_reduction)}" r="5.5" fill="var(--surface)" stroke="${color}" stroke-width="2.5" />`;
      }
      // Label near end of active curve
      const lastU = m.upsampled_samples[m.upsampled_samples.length - 1];
      html += `<text x="${W - pad.r - 2}" y="${yOf(lastU.oc_compliance_reduction) - 6}" text-anchor="end" font-size="10.5" font-weight="700" fill="${color}" font-family="var(--font-mono)">σ=${m.sigma}</text>`;
    }
  });

  svg.innerHTML = html;
}

function renderBenchmarkChart(svg, bench) {
  if (!svg || !bench) return;
  const W = 520, H = 270;
  const pad = { l: 50, r: 22, t: 20, b: 42 };
  const pw = W - pad.l - pad.r;
  const ph = H - pad.t - pad.b;

  const ocTrace = bench.voxel_oc.trace || [];
  const maxMin = Math.ceil(bench.voxel_oc.wall_seconds / 60 / 10) * 10; // ~60 min
  const yMin = 275;
  const yMax = 520;

  const xOf = (min) => pad.l + (pw * Math.min(min, maxMin)) / maxMin;
  const yOf = (j) => pad.t + ph - ((Math.min(Math.max(j, yMin), yMax) - yMin) / (yMax - yMin)) * ph;

  let html = "";
  [280, 320, 360, 420, 480].forEach((val) => {
    const y = yOf(val);
    html += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="var(--border)" stroke-width="1" />`;
    html += `<text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="var(--font-mono)">${val}</text>`;
  });
  [0, 10, 20, 30, 40, 50, 60].forEach((m) => {
    if (m > maxMin) return;
    const x = xOf(m);
    html += `<text x="${x}" y="${H - 22}" text-anchor="middle" font-size="10" fill="var(--muted)" font-family="var(--font-mono)">${m}m</text>`;
  });
  html += `<text x="${pad.l + pw / 2}" y="${H - 5}" text-anchor="middle" font-size="10.5" fill="var(--ink-secondary)">Wall-Clock Time (minutes)</text>`;
  html += `<text x="14" y="${pad.t + ph / 2}" text-anchor="middle" font-size="10.5" fill="var(--ink-secondary)" transform="rotate(-90 14 ${pad.t + ph / 2})">900×300 Compliance J</text>`;

  // Voxel OC trace on 900x300
  const filteredOc = ocTrace.filter((p) => p.compliance <= yMax + 200);
  if (filteredOc.length) {
    const pts = filteredOc.map((p) => `${xOf(p.elapsed_seconds / 60).toFixed(1)},${yOf(p.compliance).toFixed(1)}`).join(" ");
    html += `<polyline points="${pts}" fill="none" stroke="#94a3b8" stroke-width="2.4" />`;
    const last = filteredOc[filteredOc.length - 1];
    const lx = xOf(bench.voxel_oc.wall_seconds / 60);
    const ly = yOf(bench.voxel_oc.compliance);
    html += `<circle cx="${lx}" cy="${ly}" r="4.5" fill="#94a3b8" />`;
    html += `<text x="${lx - 6}" y="${ly - 9}" text-anchor="end" font-size="10" font-weight="600" fill="var(--ink-secondary)" font-family="var(--font-mono)">Voxel OC: 50.8m · J=${bench.voxel_oc.compliance.toFixed(1)}</text>`;
  }

  // ENDR 300x100 -> 900x300 marker + horizontal reference line
  const ex = xOf(bench.endr.wall_seconds / 60);
  const ey = yOf(bench.endr.compliance);
  html += `<line x1="${pad.l}" y1="${ey}" x2="${W - pad.r}" y2="${ey}" stroke="var(--accent)" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.7" />`;
  html += `<line x1="${ex}" y1="${pad.t}" x2="${ex}" y2="${pad.t + ph}" stroke="var(--accent)" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.7" />`;
  html += `<circle cx="${ex}" cy="${ey}" r="6.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" />`;
  html += `<text x="${ex + 9}" y="${ey - 7}" font-size="10.5" font-weight="700" fill="var(--accent)" font-family="var(--font-mono)">ENDR (σ=13 → 900×300): 11.4m · J=${bench.endr.compliance.toFixed(1)}</text>`;

  svg.innerHTML = html;
}

function initTrajectoryScrubber(manifest, dataRoot) {
  const trajectories = manifest.trajectories || [];
  const runsWrap = document.getElementById("act3-traj-runs");
  const slider = document.getElementById("act3-traj-slider");
  const stepVal = document.getElementById("act3-traj-step-val");
  const telemetry = document.getElementById("act3-traj-telemetry");
  const img = document.getElementById("act3-traj-img");
  const svg = document.getElementById("act3-traj-svg");
  const playBtn = document.getElementById("act3-traj-play");
  const noteEl = document.getElementById("act3-traj-note");
  if (!trajectories.length || !slider || !svg) return;

  let activeIdx = Math.max(0, trajectories.findIndex((t) => t.sigma === 13));
  let metricsCache = new Map();
  let timer = null;

  const loadMetrics = async (traj) => {
    if (metricsCache.has(traj.run_id)) return metricsCache.get(traj.run_id);
    const resp = await fetch(`${dataRoot}/${traj.metrics_url}`);
    const data = await resp.json();
    metricsCache.set(traj.run_id, data);
    return data;
  };

  const renderChart = (series, currentStep) => {
    const W = 520, H = 245;
    const pad = { l: 48, r: 46, t: 18, b: 36 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;
    if (!series || !series.length) return;

    const maxStep = series[series.length - 1].step;
    const jMin = 260, jMax = 720;
    const vMin = 0.25, vMax = 0.62;
    const xOf = (s) => pad.l + (pw * s) / maxStep;
    const yJ = (j) => pad.t + ph - ((Math.min(Math.max(j, jMin), jMax) - jMin) / (jMax - jMin)) * ph;
    const yV = (v) => pad.t + ph - ((Math.min(Math.max(v, vMin), vMax) - vMin) / (vMax - vMin)) * ph;

    let html = "";
    [300, 400, 500, 600, 700].forEach((j) => {
      const y = yJ(j);
      html += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="var(--border)" stroke-width="1" />`;
      html += `<text x="${pad.l - 7}" y="${y + 4}" text-anchor="end" font-size="9.5" fill="var(--accent)" font-family="var(--font-mono)">${j}</text>`;
    });
    [0.30, 0.40, 0.50, 0.60].forEach((v) => {
      const y = yV(v);
      html += `<text x="${W - pad.r + 6}" y="${y + 4}" text-anchor="start" font-size="9.5" fill="var(--accent-warm)" font-family="var(--font-mono)">${v.toFixed(2)}</text>`;
    });
    // Volume target dashed line V0 = 0.30
    html += `<line x1="${pad.l}" y1="${yV(0.30)}" x2="${W - pad.r}" y2="${yV(0.30)}" stroke="var(--accent-warm)" stroke-width="1" stroke-dasharray="3 3" opacity="0.7" />`;

    const ptsJ = series.map((p) => `${xOf(p.step).toFixed(1)},${yJ(p.compliance).toFixed(1)}`).join(" ");
    const ptsV = series.map((p) => `${xOf(p.step).toFixed(1)},${yV(p.volume).toFixed(1)}`).join(" ");
    html += `<polyline points="${ptsJ}" fill="none" stroke="var(--accent)" stroke-width="2.3" />`;
    html += `<polyline points="${ptsV}" fill="none" stroke="var(--accent-warm)" stroke-width="1.9" opacity="0.85" />`;

    // Active step cursor
    const cx = xOf(currentStep);
    html += `<line x1="${cx}" y1="${pad.t}" x2="${cx}" y2="${pad.t + ph}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 2" />`;

    [0, 1000, 2500, 5000].forEach((s) => {
      html += `<text x="${xOf(s)}" y="${H - 12}" text-anchor="middle" font-size="9.5" fill="var(--muted)" font-family="var(--font-mono)">${s}</text>`;
    });
    html += `<text x="${pad.l + 4}" y="${pad.t + 12}" font-size="10" font-weight="700" fill="var(--accent)">Compliance J(t)</text>`;
    html += `<text x="${W - pad.r - 4}" y="${pad.t + 12}" text-anchor="end" font-size="10" font-weight="700" fill="var(--accent-warm)">Volume V(t) → 0.30</text>`;
    svg.innerHTML = html;
  };

  const renderFrame = async () => {
    const traj = trajectories[activeIdx];
    const fIdx = Math.min(Number(slider.value), traj.frames.length - 1);
    const frame = traj.frames[fIdx];
    img.src = `${dataRoot}/${frame.field_url}`;
    stepVal.textContent = `Step ${frame.step} / ${traj.total_steps}`;
    const jText = frame.compliance != null ? frame.compliance.toFixed(2) : "—";
    telemetry.textContent = `J = ${jText} · V = ${frame.volume.toFixed(5)} · σ = ${traj.sigma}`;
    noteEl.textContent = traj.has_early_steps
      ? `Logarithmic checkpoint trajectory active (${traj.frames.length} real frames starting from step ${traj.frames[0].step}).`
      : `Showing ${traj.frames.length} archived checkpoints (steps ${traj.frames[0].step}–${traj.frames[traj.frames.length - 1].step}). Run tools/demo_runs/run_local_trajectories.sh (~32 min) to unlock steps 1–500 automatically.`;

    const metrics = await loadMetrics(traj);
    renderChart(metrics.series, frame.step);
  };

  const selectRun = (idx) => {
    activeIdx = idx;
    const traj = trajectories[activeIdx];
    slider.min = "0";
    slider.max = String(traj.frames.length - 1);
    slider.value = String(traj.frames.length - 1);
    runsWrap.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", i === activeIdx));
    renderFrame();
  };

  runsWrap.innerHTML = "";
  trajectories.forEach((traj, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = traj.label;
    btn.addEventListener("click", () => selectRun(idx));
    runsWrap.appendChild(btn);
  });

  slider.addEventListener("input", renderFrame);
  playBtn.addEventListener("click", () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      playBtn.textContent = "▶ Play";
      return;
    }
    playBtn.textContent = "⏸ Pause";
    const traj = trajectories[activeIdx];
    if (Number(slider.value) >= traj.frames.length - 1) slider.value = "0";
    renderFrame();
    timer = setInterval(() => {
      const curTraj = trajectories[activeIdx];
      let next = Number(slider.value) + 1;
      if (next >= curTraj.frames.length) next = 0;
      slider.value = String(next);
      renderFrame();
    }, 650);
  });

  selectRun(activeIdx);
}

export function initAct3(manifest, dataRoot) {
  const models = (manifest.sigma_sweeps?.mbb_beam || []).filter(
    (entry) => entry.upsampled_samples && entry.upsampled_samples.length > 0
  );
  if (!models.length) return;

  const sigmaSlider = document.getElementById("act3-sigma-slider");
  const sigmaVal = document.getElementById("act3-sigma-val");
  const sigmaChips = document.getElementById("act3-sigma-chips");
  const gridSlider = document.getElementById("act3-grid-slider");
  const gridVal = document.getElementById("act3-grid-val");
  const autoSnap = document.getElementById("act3-autosnap");

  const mainCanvas = document.getElementById("act3-main-canvas");
  const mainCtx = mainCanvas.getContext("2d");
  const coarseCanvas = document.getElementById("act3-loupe-coarse");
  const coarseCtx = coarseCanvas.getContext("2d");
  const fineCanvas = document.getElementById("act3-loupe-fine");
  const fineCtx = fineCanvas.getContext("2d");

  const elLoupeTarget = document.getElementById("act3-loupe-target-label");
  const elRawJ = document.getElementById("act3-raw-j");
  const elRawVol = document.getElementById("act3-raw-vol");
  const elFinalJ = document.getElementById("act3-final-j");
  const elOcSteps = document.getElementById("act3-oc-steps");
  const elJDiff = document.getElementById("act3-jdiff");
  const elOptBadge = document.getElementById("act3-opt-badge");
  const elElements = document.getElementById("act3-elements");
  const fig5Svg = document.getElementById("act3-fig5-svg");
  const benchSvg = document.getElementById("act3-bench-svg");

  const imgCache = new Map();
  const loadImage = (url) => {
    if (imgCache.has(url)) return imgCache.get(url);
    const p = new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = `${dataRoot}/${url}`;
    });
    imgCache.set(url, p);
    return p;
  };

  // Focus point in normalized [0,1]x[0,1] coordinates for the 4x magnifier
  let focus = { x: 0.37, y: 0.48 };
  let activeCoarseImg = null;
  let activeFineImg = null;

  sigmaSlider.min = "0";
  sigmaSlider.max = String(models.length - 1);
  sigmaSlider.value = String(models.length - 1); // Start on sigma=13 showcase!

  sigmaChips.innerHTML = "";
  models.forEach((m, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.dataset.idx = String(idx);
    btn.textContent = `σ=${m.sigma} → ${m.recommended_target_label || ""}`;
    btn.addEventListener("click", () => {
      sigmaSlider.value = String(idx);
      onSigmaChange();
    });
    sigmaChips.appendChild(btn);
  });

  const drawCanvases = () => {
    if (!activeCoarseImg || !activeFineImg) return;

    // 1) Main beam canvas (fine target query) + magnifier reticle
    mainCtx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
    mainCtx.imageSmoothingEnabled = true;
    mainCtx.drawImage(activeFineImg, 0, 0, mainCanvas.width, mainCanvas.height);

    // Magnifier box covers 16% width x 28% height (~4x zoom)
    const boxFracW = 0.16;
    const boxFracH = 0.28;
    const cx = Math.min(1 - boxFracW / 2, Math.max(boxFracW / 2, focus.x));
    const cy = Math.min(1 - boxFracH / 2, Math.max(boxFracH / 2, focus.y));
    const x0 = cx - boxFracW / 2;
    const y0 = cy - boxFracH / 2;

    mainCtx.save();
    mainCtx.strokeStyle = "#0f766e";
    mainCtx.lineWidth = 2.5;
    mainCtx.strokeRect(x0 * mainCanvas.width, y0 * mainCanvas.height, boxFracW * mainCanvas.width, boxFracH * mainCanvas.height);
    mainCtx.fillStyle = "rgba(15, 118, 110, 0.12)";
    mainCtx.fillRect(x0 * mainCanvas.width, y0 * mainCanvas.height, boxFracW * mainCanvas.width, boxFracH * mainCanvas.height);
    mainCtx.restore();

    // 2) Left Loupe: Coarse 300x100 pixels (nearest-neighbor pixelated to show actual FEM elements!)
    coarseCtx.clearRect(0, 0, coarseCanvas.width, coarseCanvas.height);
    coarseCtx.imageSmoothingEnabled = false;
    coarseCtx.drawImage(
      activeCoarseImg,
      x0 * activeCoarseImg.naturalWidth,
      y0 * activeCoarseImg.naturalHeight,
      boxFracW * activeCoarseImg.naturalWidth,
      boxFracH * activeCoarseImg.naturalHeight,
      0, 0, coarseCanvas.width, coarseCanvas.height
    );

    // 3) Right Loupe: Neural Continuous Query on Target Grid
    fineCtx.clearRect(0, 0, fineCanvas.width, fineCanvas.height);
    fineCtx.imageSmoothingEnabled = false;
    fineCtx.drawImage(
      activeFineImg,
      x0 * activeFineImg.naturalWidth,
      y0 * activeFineImg.naturalHeight,
      boxFracW * activeFineImg.naturalWidth,
      boxFracH * activeFineImg.naturalHeight,
      0, 0, fineCanvas.width, fineCanvas.height
    );
  };

  const renderState = async () => {
    const mIdx = Number(sigmaSlider.value);
    const model = models[mIdx];
    const samples = model.upsampled_samples;
    gridSlider.max = String(samples.length - 1);
    const gIdx = Math.min(Number(gridSlider.value), samples.length - 1);
    const sample = samples[gIdx];

    sigmaVal.textContent = `σ = ${model.sigma}`;
    gridVal.textContent = `${sample.grid[0]} × ${sample.grid[1]} (${(sample.elements / 30000).toFixed(1)}× elements)`;
    elLoupeTarget.textContent = `${sample.grid[0]} × ${sample.grid[1]}`;

    sigmaChips.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.idx) === mIdx);
    });

    elRawJ.textContent = sample.raw_compliance.toFixed(3);
    elRawVol.textContent = `Volume: ${sample.raw_volume.toFixed(5)}`;
    elFinalJ.textContent = sample.oc_final_compliance.toFixed(3);
    elOcSteps.textContent = `Converged in ${sample.oc_steps} OC steps`;
    elJDiff.textContent = sample.oc_compliance_reduction.toFixed(3);
    const isOpt = sample.grid_label === model.recommended_target_label;
    elOptBadge.textContent = isOpt
      ? `★ Optimal finer mesh for σ = ${model.sigma}`
      : `Optimal finer mesh for σ = ${model.sigma} is ${model.recommended_target_label?.replace("x", "×")}`;
    elElements.textContent = sample.elements.toLocaleString();

    renderFig5Chart(fig5Svg, models, model.sigma, sample.grid_label);

    const [coarseIm, fineIm] = await Promise.all([
      loadImage(model.field_url),
      loadImage(sample.field_url || model.field_url),
    ]);
    activeCoarseImg = coarseIm;
    activeFineImg = fineIm;
    drawCanvases();
  };

  const onSigmaChange = () => {
    const model = models[Number(sigmaSlider.value)];
    if (autoSnap.checked && model.recommended_target_label) {
      const optIdx = model.upsampled_samples.findIndex((u) => u.grid_label === model.recommended_target_label);
      if (optIdx >= 0) gridSlider.value = String(optIdx);
    }
    renderState();
  };

  sigmaSlider.addEventListener("input", onSigmaChange);
  gridSlider.addEventListener("input", () => {
    autoSnap.checked = false;
    renderState();
  });
  autoSnap.addEventListener("change", () => {
    if (autoSnap.checked) onSigmaChange();
  });

  // Interactive pointer tracking on main canvas
  const updateFocusFromEvent = (ev) => {
    const rect = mainCanvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width;
    const y = (ev.clientY - rect.top) / rect.height;
    focus = { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) };
    drawCanvases();
  };
  mainCanvas.addEventListener("pointermove", updateFocusFromEvent);
  mainCanvas.addEventListener("pointerdown", updateFocusFromEvent);

  // Hotspot jump buttons
  document.querySelectorAll("button[data-hotspot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [hx, hy] = btn.dataset.hotspot.split(",").map(Number);
      focus = { x: hx, y: hy };
      drawCanvases();
    });
  });

  renderBenchmarkChart(benchSvg, manifest.benchmarks?.upsampling_900x300);
  onSigmaChange();
  initTrajectoryScrubber(manifest, dataRoot);
}
