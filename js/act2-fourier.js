/**
 * Act II — Conceptual Fourier Basis Sandbox + Authentic Figure 2 Sigma Explorer
 *          + Expert Drawers (Figure 4 Mesh Independence, Figure 3 Filter Radius, Figure 6 2D Benchmarks)
 */

// Deterministic Box-Muller PRNG so Fourier toy waves never flicker randomly
function createSeededNormals(seed, count) {
  let s = seed >>> 0;
  const rand = () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
  const out = [];
  for (let i = 0; i < count; i += 2) {
    const u1 = Math.max(1e-7, rand());
    const u2 = rand();
    const r = Math.sqrt(-2 * Math.log(u1));
    out.push(r * Math.cos(2 * Math.PI * u2), r * Math.sin(2 * Math.PI * u2));
  }
  return out.slice(0, count);
}

function initFourierToy() {
  const slider = document.getElementById("act2-toy-sigma");
  const valLabel = document.getElementById("act2-toy-sigma-val");
  const regimeEl = document.getElementById("act2-toy-regime");
  const c1d = document.getElementById("act2-toy-1d");
  const c2d = document.getElementById("act2-toy-2d");
  if (!slider || !c1d || !c2d) return;

  const ctx1 = c1d.getContext("2d");
  const ctx2 = c2d.getContext("2d");

  // 24 fixed unit-Gaussian 2D frequency directions scaled live by sigma
  const freq2d = createSeededNormals(88, 48);
  const phase2d = createSeededNormals(101, 24);
  const weights2d = createSeededNormals(202, 24);

  const render = () => {
    const sigma = Number(slider.value);
    valLabel.textContent = `σ = ${sigma.toFixed(1)}`;
    if (sigma <= 1.5) {
      regimeEl.textContent = "Low σ (Spectral-bias regime): smooth, wide blobs—cannot form thin trusses.";
    } else if (sigma <= 6.5) {
      regimeEl.textContent = "Mid σ (Balanced structural regime): clean load-bearing ribs and crisp boundaries.";
    } else {
      regimeEl.textContent = "High σ (Fine sub-pixel regime): supports micro-trusses suited for fine-grid upsampling.";
    }

    // 1) 1D edge-sharpness reconstruction using truncated Fourier bandwidth proportional to sigma
    const w1 = c1d.width;
    const h1 = c1d.height;
    ctx1.fillStyle = "#ffffff";
    ctx1.fillRect(0, 0, w1, h1);

    // Target crisp binary bar on [0.22, 0.44] U [0.62, 0.78]
    const target = (x) => ((x > 0.22 && x < 0.44) || (x > 0.62 && x < 0.78) ? 1 : 0);
    ctx1.strokeStyle = "#cbd5e1";
    ctx1.lineWidth = 1.5;
    ctx1.setLineDash([5, 4]);
    ctx1.beginPath();
    for (let px = 0; px < w1; px++) {
      const x = px / (w1 - 1);
      const y = h1 - 30 - target(x) * (h1 - 65);
      if (px === 0) ctx1.moveTo(px, y); else ctx1.lineTo(px, y);
    }
    ctx1.stroke();
    ctx1.setLineDash([]);

    // Draw individual low-opacity harmonic basis waves
    const maxK = Math.max(1, Math.round(sigma * 2.2));
    ctx1.strokeStyle = "rgba(15, 118, 110, 0.16)";
    ctx1.lineWidth = 1;
    for (let k = 1; k <= Math.min(maxK, 8); k++) {
      ctx1.beginPath();
      for (let px = 0; px < w1; px += 2) {
        const x = px / (w1 - 1);
        const wave = Math.sin(2 * Math.PI * k * x) * 20;
        const y = h1 * 0.55 - wave;
        if (px === 0) ctx1.moveTo(px, y); else ctx1.lineTo(px, y);
      }
      ctx1.stroke();
    }

    // Fourier partial sum approximation of target step function up to maxK harmonics
    const coeffs = [];
    for (let k = 0; k <= maxK; k++) {
      let ak = 0, bk = 0;
      const samples = 240;
      for (let i = 0; i < samples; i++) {
        const x = (i + 0.5) / samples;
        const fx = target(x);
        ak += fx * Math.cos(2 * Math.PI * k * x);
        bk += fx * Math.sin(2 * Math.PI * k * x);
      }
      ak = (k === 0 ? 1 : 2) * (ak / samples);
      bk = 2 * (bk / samples);
      // Smooth Lanczos damping to avoid ringing artifacts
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
      val = Math.max(-0.08, Math.min(1.08, val));
      const y = h1 - 30 - val * (h1 - 65);
      if (px === 0) ctx1.moveTo(px, y); else ctx1.lineTo(px, y);
    }
    ctx1.stroke();

    ctx1.fillStyle = "#334155";
    ctx1.font = "600 11px ui-monospace, monospace";
    ctx1.fillText(`Dashed: sharp target struts · Teal: bandwidth-limited basis (σ=${sigma.toFixed(1)})`, 10, 18);

    // 2) 2D Random Fourier Feature sample field (low-res offscreen render for speed)
    const rw = 120;
    const rh = 60;
    const img = ctx2.createImageData(rw, rh);
    const data = img.data;
    const effSigma = sigma * 0.45;

    for (let py = 0; py < rh; py++) {
      const y = py / rh;
      for (let px = 0; px < rw; px++) {
        const x = (px / rw) * 2.0;
        let acc = 0;
        for (let k = 0; k < 24; k++) {
          const bx = freq2d[2 * k] * effSigma;
          const by = freq2d[2 * k + 1] * effSigma;
          acc += weights2d[k] * Math.sin(2 * Math.PI * (bx * x + by * y) + phase2d[k]);
        }
        const prob = 1 / (1 + Math.exp(-acc * 0.55));
        const shade = Math.round((1 - prob) * 255);
        const idx = (py * rw + px) * 4;
        data[idx] = shade;
        data[idx + 1] = shade;
        data[idx + 2] = shade;
        data[idx + 3] = 255;
      }
    }

    const tmp = document.createElement("canvas");
    tmp.width = rw;
    tmp.height = rh;
    tmp.getContext("2d").putImageData(img, 0, 0);
    ctx2.imageSmoothingEnabled = true;
    ctx2.drawImage(tmp, 0, 0, c2d.width, c2d.height);
  };

  slider.addEventListener("input", render);
  render();
}

function drawBcOverlay(svgEl, show) {
  if (!svgEl) return;
  if (!show) {
    svgEl.innerHTML = "";
    return;
  }
  svgEl.innerHTML = `
    <g stroke="#dc2626" fill="#dc2626" stroke-width="1.8">
      <line x1="6" y1="0" x2="6" y2="11" />
      <polygon points="6,15 2.5,9 9.5,9" />
    </g>
    <g stroke="#0f766e" fill="none" stroke-width="1.4" opacity="0.9">
      <line x1="1.2" y1="3" x2="1.2" y2="97" stroke-dasharray="3 2" />
    </g>
    <g stroke="#b45309" fill="#b45309" stroke-width="1.5">
      <polygon points="295,97 290,100 300,100" />
    </g>
  `;
}

export function initAct2(manifest, dataRoot) {
  initFourierToy();

  const entries = manifest.sigma_sweeps?.mbb_beam || [];
  if (!entries.length) return;

  const slider = document.getElementById("act2-sigma-slider");
  const valEl = document.getElementById("act2-sigma-val");
  const chipsWrap = document.getElementById("act2-sigma-chips");
  const canvas = document.getElementById("act2-beam-canvas");
  const bcSvg = document.getElementById("act2-bc-svg");
  const chkBc = document.getElementById("act2-show-bc");
  const chkThresh = document.getElementById("act2-threshold");
  const noteEl = document.getElementById("act2-sweep-note");

  const elJ = document.getElementById("act2-j");
  const elJPub = document.getElementById("act2-j-pub");
  const elJBin = document.getElementById("act2-jbin");
  const elVol = document.getElementById("act2-vol");
  const elTargetGrid = document.getElementById("act2-target-grid");
  const elTargetSub = document.getElementById("act2-target-sub");

  const ctx = canvas.getContext("2d");
  const imgCache = new Map();

  slider.min = "0";
  slider.max = String(entries.length - 1);
  const defaultIdx = Math.max(0, entries.findIndex((e) => e.sigma === 6));
  slider.value = String(defaultIdx);

  if (noteEl) {
    noteEl.textContent = `${entries.length} verified 300×100 ENDR checkpoints loaded from manifest.json${entries.length > 10 ? " (Triton dense continuous sweep active!)" : " (expands automatically when Triton dense sweeps are added)"}.`;
  }

  // Build quick-select chips (show all if <= 12, else curated landmarks)
  const buildChips = () => {
    chipsWrap.innerHTML = "";
    const step = entries.length > 14 ? Math.ceil(entries.length / 10) : 1;
    entries.forEach((entry, idx) => {
      if (idx % step !== 0 && idx !== entries.length - 1) return;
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

  // Preload all sigma fields quietly for zero-lag scrubbing
  entries.forEach((e) => loadImage(e.field_url));

  const renderCurrent = async () => {
    const idx = Number(slider.value);
    const entry = entries[idx];
    if (!entry) return;

    valEl.textContent = `σ = ${entry.sigma}`;
    chipsWrap.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.idx) === idx);
    });

    elJ.textContent = entry.compliance.toFixed(3);
    elJPub.textContent = entry.published_compliance != null
      ? `Published Paper Fig. 2: ${entry.published_compliance}`
      : "Verified direct VoxelFEM solve";
    elJBin.textContent = entry.binary_compliance != null ? entry.binary_compliance.toFixed(3) : "—";
    elVol.textContent = entry.volume.toFixed(5);
    if (entry.recommended_target_label) {
      elTargetGrid.textContent = entry.recommended_target_label.replace("x", " × ");
      elTargetSub.textContent = `Min neural J_diff = ${entry.recommended_j_diff?.toFixed(2)} (Fig. 5)`;
    } else {
      elTargetGrid.textContent = "300 × 100";
      elTargetSub.textContent = "Not in Figure 5 upsampling grid table";
    }

    drawBcOverlay(bcSvg, chkBc.checked);

    try {
      const im = await loadImage(entry.field_url);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(im, 0, 0, canvas.width, canvas.height);

      if (chkThresh.checked) {
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = frame.data;
        for (let i = 0; i < d.length; i += 4) {
          // Ink is dark (density >= 0.5 <=> luminance <= 127)
          const v = d[i] <= 127 ? 15 : 255;
          d[i] = v;
          d[i + 1] = v;
          d[i + 2] = v;
        }
        ctx.putImageData(frame, 0, 0);
      }
    } catch (err) {
      console.error("Error rendering beam:", err);
    }
  };

  slider.addEventListener("input", renderCurrent);
  chkBc.addEventListener("change", renderCurrent);
  chkThresh.addEventListener("change", renderCurrent);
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
