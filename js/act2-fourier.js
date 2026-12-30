/**
 * Act II — (A) Structural Truss Fourier Bandwidth Intuition
 *          (B) Verified ENDR Frequency Explorer (300x100 Fig. 2 + 90x30 Nyquist Cliff + Split Curtain)
 *          (C) Expert Drawers (Fig. 4 Mesh Independence, Fig. 3 Voxel Filter Sweep, Fig. 6 2D Benchmarks)
 */

import {
  drawBeamImage,
  drawSplitCurtain,
  loadFieldImage,
  renderBcSvg,
  syncMirrorCanvasSize,
} from "./canvas-utils.js";

function initFourierToy() {
  const slider = document.getElementById("act2-toy-sigma");
  const valLabel = document.getElementById("act2-toy-sigma-val");
  const regimeEl = document.getElementById("act2-toy-regime");
  const c1d = document.getElementById("act2-toy-1d");
  const c2d = document.getElementById("act2-toy-2d");
  if (!slider || !c1d || !c2d) return;

  const ctx1 = c1d.getContext("2d");
  const ctx2 = c2d.getContext("2d");

  // Pre-render a crisp conceptual multi-strut 2D truss onto an offscreen canvas
  const baseTruss = document.createElement("canvas");
  baseTruss.width = c2d.width;
  baseTruss.height = c2d.height;
  const bctx = baseTruss.getContext("2d");
  bctx.fillStyle = "#ffffff";
  bctx.fillRect(0, 0, baseTruss.width, baseTruss.height);
  bctx.strokeStyle = "#0f172a";
  bctx.lineCap = "round";
  bctx.lineJoin = "round";
  // Outer arch & tie
  bctx.lineWidth = 11;
  bctx.beginPath();
  bctx.moveTo(28, 212);
  bctx.lineTo(452, 212);
  bctx.moveTo(28, 212);
  bctx.quadraticCurveTo(240, -10, 452, 212);
  bctx.stroke();
  // Fine internal truss ribs (which blur/vanish at low sigma!)
  bctx.lineWidth = 4;
  const ribPairs = [
    [95, 134, 130, 212], [130, 212, 165, 86], [165, 86, 200, 212],
    [200, 212, 240, 68], [240, 68, 280, 212], [280, 212, 315, 86],
    [315, 86, 350, 212], [350, 212, 385, 134],
  ];
  ribPairs.forEach(([x0, y0, x1, y1]) => {
    bctx.beginPath();
    bctx.moveTo(x0, y0);
    bctx.lineTo(x1, y1);
    bctx.stroke();
  });

  const render = () => {
    const sigma = Number(slider.value);
    valLabel.textContent = `σ = ${sigma.toFixed(1)}`;
    if (sigma <= 2.0) {
      regimeEl.textContent = "Low σ (Spectral-bias regime): thin struts merge into a single thick, blurry arch—only coarse bulk shapes can form.";
    } else if (sigma <= 7.0) {
      regimeEl.textContent = "Mid σ (Balanced structural regime): clean primary trusses and sharp load-bearing boundaries emerge.";
    } else {
      regimeEl.textContent = "High σ (Fine truss regime): resolves crisp slender micro-struts—ready to upsample onto fine target grids!";
    }

    // 1) 1D Cross-Section of 5 thin structural struts vs. Fourier bandwidth reconstruction
    const w1 = c1d.width;
    const h1 = c1d.height;
    ctx1.fillStyle = "#ffffff";
    ctx1.fillRect(0, 0, w1, h1);

    const struts = [
      [0.10, 0.17],
      [0.26, 0.31],
      [0.44, 0.56],
      [0.69, 0.74],
      [0.83, 0.90],
    ];
    const target = (x) => (struts.some(([a, b]) => x >= a && x <= b) ? 1 : 0);

    // Dashed ideal 5-strut cross-section
    ctx1.strokeStyle = "#cbd5e1";
    ctx1.lineWidth = 1.6;
    ctx1.setLineDash([4, 4]);
    ctx1.beginPath();
    for (let px = 0; px < w1; px++) {
      const x = px / (w1 - 1);
      const y = h1 - 28 - target(x) * (h1 - 66);
      if (px === 0) ctx1.moveTo(px, y); else ctx1.lineTo(px, y);
    }
    ctx1.stroke();
    ctx1.setLineDash([]);

    const maxK = Math.max(1, Math.round(sigma * 2.5));
    const coeffs = [];
    const samples = 260;
    for (let k = 0; k <= maxK; k++) {
      let ak = 0, bk = 0;
      for (let i = 0; i < samples; i++) {
        const x = (i + 0.5) / samples;
        const fx = target(x);
        ak += fx * Math.cos(2 * Math.PI * k * x);
        bk += fx * Math.sin(2 * Math.PI * k * x);
      }
      ak = (k === 0 ? 1 : 2) * (ak / samples);
      bk = 2 * (bk / samples);
      const damp = k === 0 ? 1 : Math.sin((Math.PI * k) / (maxK + 1)) / ((Math.PI * k) / (maxK + 1));
      coeffs.push([ak * damp, bk * damp]);
    }

    ctx1.strokeStyle = "#0f766e";
    ctx1.lineWidth = 2.8;
    ctx1.beginPath();
    for (let px = 0; px < w1; px++) {
      const x = px / (w1 - 1);
      let val = coeffs[0][0];
      for (let k = 1; k <= maxK; k++) {
        val += coeffs[k][0] * Math.cos(2 * Math.PI * k * x) + coeffs[k][1] * Math.sin(2 * Math.PI * k * x);
      }
      val = Math.max(-0.05, Math.min(1.06, val));
      const y = h1 - 28 - val * (h1 - 66);
      if (px === 0) ctx1.moveTo(px, y); else ctx1.lineTo(px, y);
    }
    ctx1.stroke();

    ctx1.fillStyle = "#334155";
    ctx1.font = "600 11px ui-monospace, monospace";
    ctx1.fillText(`5 target struts vs. Fourier bandwidth σ=${sigma.toFixed(1)}`, 10, 18);

    // 2) 2D Multi-Strut Truss Representability (low-pass spatial filter inversely tied to sigma)
    ctx2.clearRect(0, 0, c2d.width, c2d.height);
    ctx2.fillStyle = "#ffffff";
    ctx2.fillRect(0, 0, c2d.width, c2d.height);
    const blurPx = Math.max(0, 13.5 / Math.pow(sigma, 0.92) - 0.85);
    ctx2.save();
    ctx2.filter = blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : "none";
    ctx2.drawImage(baseTruss, 0, 0);
    ctx2.restore();

    ctx2.fillStyle = "#334155";
    ctx2.font = "600 11px ui-monospace, monospace";
    ctx2.fillText(
      sigma <= 2.0 ? "Fine internal ribs vanish under low-σ bandwidth" : `Internal truss ribs resolved at σ=${sigma.toFixed(1)}`,
      10, 18
    );
  };

  slider.addEventListener("input", render);
  render();
}

export function initAct2(manifest, dataRoot, appState) {
  initFourierToy();

  const entries300 = manifest.sigma_sweeps?.mbb_beam || [];
  const entries90 = manifest.sigma_sweeps?.mbb_beam_90x30 || [];
  if (!entries300.length) return;

  const slider = document.getElementById("act2-sigma-slider");
  const valEl = document.getElementById("act2-sigma-val");
  const chipsWrap = document.getElementById("act2-sigma-chips");
  const gridToggle = document.getElementById("act2-grid-toggle");
  const canvas = document.getElementById("act2-beam-canvas");
  const wrap = document.getElementById("act2-wrap");
  const bcSvg = document.getElementById("act2-bc-svg");
  const chkBc = document.getElementById("act2-show-bc");
  const chkThresh = document.getElementById("act2-threshold");
  const chkSplit = document.getElementById("act2-split-mode");
  const curtainL = document.getElementById("act2-curtain-l");
  const curtainR = document.getElementById("act2-curtain-r");
  const noteEl = document.getElementById("act2-sweep-note");

  const elJ = document.getElementById("act2-j");
  const elJPub = document.getElementById("act2-j-pub");
  const elJBin = document.getElementById("act2-jbin");
  const elJBinSub = document.getElementById("act2-jbin-sub");
  const elVol = document.getElementById("act2-vol");
  const elTargetGrid = document.getElementById("act2-target-grid");
  const elTargetSub = document.getElementById("act2-target-sub");

  const ctx = canvas.getContext("2d");
  let activeGridMode = "300x100";
  let splitFrac = 0.5;
  let dragging = false;

  const activeList = () => (activeGridMode === "90x30" && entries90.length ? entries90 : entries300);

  // Preload all fields
  entries300.forEach((e) => loadFieldImage(dataRoot, e.field_url));
  entries90.forEach((e) => loadFieldImage(dataRoot, e.field_url));

  const buildChips = () => {
    const list = activeList();
    slider.min = "0";
    slider.max = String(list.length - 1);
    chipsWrap.innerHTML = "";
    const step = list.length > 14 ? Math.ceil(list.length / 10) : 1;
    list.forEach((entry, idx) => {
      if (idx % step !== 0 && idx !== list.length - 1) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.dataset.idx = String(idx);
      btn.textContent = `σ=${entry.sigma}`;
      btn.addEventListener("click", () => {
        slider.value = String(idx);
        renderCurrent();
      });
      chipsWrap.appendChild(btn);
    });
  };

  buildChips();
  const defaultIdx = Math.max(0, entries300.findIndex((e) => e.sigma === 6));
  slider.value = String(defaultIdx);

  const renderCurrent = async () => {
    const list = activeList();
    const idx = Math.min(Number(slider.value), list.length - 1);
    const entry = list[idx];
    const baseS2 = list[0];
    if (!entry) return;

    valEl.textContent = `σ = ${entry.sigma}`;
    chipsWrap.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.idx) === idx);
    });

    elJ.textContent = entry.compliance.toFixed(3);
    elJBin.textContent = entry.binary_compliance != null ? entry.binary_compliance.toFixed(3) : "—";
    elVol.textContent = entry.volume.toFixed(5);

    if (activeGridMode === "90x30") {
      elJPub.textContent = "Reduced 90×30 direct FEM solve";
      const altPct = ((entry.checkerboard_fraction || 0) * 100).toFixed(2);
      elJBinSub.textContent = entry.sigma >= 7
        ? `Aliasing spike! (${altPct}% 2×2 checker)`
        : `Clean (${altPct}% 2×2 checker)`;
      elTargetGrid.textContent = entry.sigma >= 7 ? "Needs Finer Grid!" : "90 × 30 OK";
      elTargetSub.textContent = entry.sigma >= 7
        ? "Sub-pixel detail exceeds 90×30 resolution → Act III"
        : "Coarse wavelengths fit 90×30 pixels";
      noteEl.textContent = entry.sigma >= 7
        ? `Nyquist Cliff Aha: At σ = ${entry.sigma} on 90×30, binary compliance jumps to ${entry.binary_compliance?.toFixed(1)} because the neural design encodes fine struts thinner than a single coarse pixel—the exact phenomenon that enables neural upsampling in Act III!`
        : `Coarse 90×30 training grid: low-to-medium σ (${entry.sigma}) fits cleanly without sub-pixel aliasing. Slide up to σ = 9 or 13 to see the Nyquist cliff!`;
    } else {
      elJPub.textContent = entry.published_compliance != null
        ? `Published Paper Fig. 2: ${entry.published_compliance}`
        : "Verified direct VoxelFEM solve";
      elJBinSub.textContent = "Unfiltered direct FEM solve";
      if (entry.recommended_target_label) {
        elTargetGrid.textContent = entry.recommended_target_label.replace("x", " × ");
        elTargetSub.textContent = `Min neural J_diff = ${entry.recommended_j_diff?.toFixed(2)} (Fig. 5)`;
      } else {
        elTargetGrid.textContent = "300 × 100";
        elTargetSub.textContent = "Paper Figure 2 training grid";
      }
      noteEl.textContent = `${list.length} verified 300×100 ENDR checkpoints loaded from manifest.json${list.length > 10 ? " (Triton dense continuous sweep active!)" : ""}.`;
    }

    const useSplit = chkSplit.checked && entry.sigma !== baseS2.sigma;
    wrap.style.cursor = useSplit ? "ew-resize" : "default";
    if (curtainL) {
      curtainL.style.display = useSplit ? "block" : "none";
      curtainL.textContent = `σ = ${baseS2.sigma} (J = ${baseS2.compliance.toFixed(1)})`;
    }
    if (curtainR) {
      curtainR.style.display = useSplit ? "block" : "none";
      curtainR.textContent = `σ = ${entry.sigma} (J = ${entry.compliance.toFixed(1)})`;
    }

    syncMirrorCanvasSize(canvas, wrap, appState.mirror);
    renderBcSvg(bcSvg, { show: chkBc.checked && !useSplit, mirror: appState.mirror });

    const opts = { mirror: appState.mirror, smooth: false, threshold: chkThresh.checked };
    if (useSplit) {
      const [imLeft, imRight] = await Promise.all([
        loadFieldImage(dataRoot, baseS2.field_url),
        loadFieldImage(dataRoot, entry.field_url),
      ]);
      drawSplitCurtain(ctx, imLeft, imRight, splitFrac, opts);
    } else {
      const im = await loadFieldImage(dataRoot, entry.field_url);
      drawBeamImage(ctx, im, opts);
    }
  };

  // Drag handler for Split-Curtain mode
  const updateSplit = (ev) => {
    const rect = canvas.getBoundingClientRect();
    splitFrac = Math.min(0.96, Math.max(0.04, (ev.clientX - rect.left) / rect.width));
    renderCurrent();
  };
  canvas.addEventListener("pointerdown", (ev) => {
    if (!chkSplit.checked) return;
    dragging = true;
    canvas.setPointerCapture(ev.pointerId);
    updateSplit(ev);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (dragging && chkSplit.checked) updateSplit(ev);
  });
  canvas.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointercancel", () => { dragging = false; });

  if (gridToggle) {
    gridToggle.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-grid]");
      if (!btn) return;
      activeGridMode = btn.dataset.grid;
      gridToggle.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      buildChips();
      // Jump straight to sigma=13 when user clicks "90x30 (Coarse Nyquist Cliff)" for instant aha!
      if (activeGridMode === "90x30") {
        slider.value = String(activeList().length - 1);
      }
      renderCurrent();
    });
  }

  slider.addEventListener("input", renderCurrent);
  chkBc.addEventListener("change", renderCurrent);
  chkThresh.addEventListener("change", renderCurrent);
  chkSplit.addEventListener("change", () => {
    // If currently sitting on sigma=2 when turning on Split Compare, bump to sigma=13 so the split is dramatic!
    if (chkSplit.checked && Number(slider.value) === 0) {
      slider.value = String(activeList().length - 1);
    }
    renderCurrent();
  });
  window.addEventListener("endr-mirror-change", renderCurrent);
  renderCurrent();

  // Expert Drawer 1: Figure 4 Mesh Independence
  const fig4Toggle = document.getElementById("act2-fig4-toggle");
  const fig4Gallery = document.getElementById("act2-fig4-gallery");
  const renderFig4 = (sigmaKey) => {
    const items = manifest.mesh_independence?.mbb_beam?.[sigmaKey] || [];
    fig4Gallery.innerHTML = items.map((item) => `
      <div class="mini-tile">
        <img src="${dataRoot}/${item.field_url}" alt="ENDR MBB trained on ${item.grid_label} at sigma=${sigmaKey}">
        <div class="mini-tile-caption">
          <span>${item.grid_label.replace("x", "×")}</span>
          <span>J=${item.compliance.toFixed(1)}</span>
        </div>
      </div>
    `).join("");
  };
  if (fig4Toggle && fig4Gallery) {
    renderFig4("2");
    fig4Toggle.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-fig4-sigma]");
      if (!btn) return;
      fig4Toggle.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      renderFig4(btn.dataset.fig4Sigma);
    });
  }

  // Expert Drawer 2: Figure 3 Voxel Filter Sweep + Figure 6 2D Benchmarks
  const fig3Gallery = document.getElementById("act2-fig3-gallery");
  if (fig3Gallery && manifest.voxel_filter_sweep) {
    fig3Gallery.innerHTML = manifest.voxel_filter_sweep.map((item) => `
      <div class="mini-tile">
        <img src="${dataRoot}/${item.field_url}" alt="Voxel OC 120x40 filter radius ${item.radius}">
        <div class="mini-tile-caption">
          <span>r=${item.radius}${item.radius === 0 ? " (checker)" : ""}</span>
          <span>J=${item.compliance.toFixed(1)}</span>
        </div>
      </div>
    `).join("");
  }

  const fig6Gallery = document.getElementById("act2-fig6-gallery");
  if (fig6Gallery && manifest.other_2d_benchmarks) {
    fig6Gallery.innerHTML = manifest.other_2d_benchmarks.flatMap((prob) => [
      `<div class="mini-tile">
        <img src="${dataRoot}/${prob.endr.field_url}" alt="ENDR ${prob.name} sigma=${prob.sigma}">
        <div class="mini-tile-caption">
          <span><strong>ENDR</strong> ${prob.name}</span>
          <span>J=${prob.endr.compliance.toFixed(2)}</span>
        </div>
      </div>`,
      `<div class="mini-tile">
        <img src="${dataRoot}/${prob.voxel_oc.field_url}" alt="Voxel OC ${prob.name}">
        <div class="mini-tile-caption">
          <span>Voxel OC ${prob.name}</span>
          <span>J=${prob.voxel_oc.compliance.toFixed(2)}</span>
        </div>
      </div>`,
    ]).join("");
  }
}
