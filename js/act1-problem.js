/**
 * Act I — (A) 3-Second "Feel Compliance J" Bridge Bending Intuition
 *         (B) Authentic Voxel OC Mesh-Scaling Ladder (30x10 -> 900x300)
 */

import { drawBeamImage, loadFieldImage, renderBcSvg, syncMirrorCanvasSize } from "./canvas-utils.js";

const BEND_MODES = {
  sponge: {
    sag: 42,
    jLabel: "Very Soft · High J (~694)",
    note: "Uniform 30% Sponge: spreading steel thinly everywhere leaves no stiff load path—the bridge sags dramatically under load F (high compliance J).",
  },
  plank: {
    sag: 22,
    jLabel: "Bends Easily · Medium J (~460)",
    note: "Flat Horizontal Bar: putting all 30% steel into one flat slab resists stretching, but still bends sharply in the middle under the downward force.",
  },
  truss: {
    sag: 4.5,
    jLabel: "Rock-Solid · Lowest J (~285)",
    note: "Arched Truss: triangles route the central downward load cleanly in pure tension & compression toward both end supports—minimizing bending sag (lowest J)!",
  },
};

function initBendingToy() {
  const canvas = document.getElementById("act1-bend-canvas");
  const chipsWrap = document.getElementById("act1-bend-chips");
  const noteEl = document.getElementById("act1-bend-note");
  if (!canvas || !chipsWrap) return;

  const ctx = canvas.getContext("2d");
  let activeKey = "truss";
  let currentSag = BEND_MODES.truss.sag;
  let targetSag = BEND_MODES.truss.sag;
  let rafId = null;

  const drawFrame = () => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    const x0 = 90;
    const x1 = w - 90;
    const span = x1 - x0;
    const midX = (x0 + x1) / 2;
    const baseY = 128;
    const beamH = 56;
    const sag = currentSag;

    // Parabolic deflection helper y_deflect(t) for t in [0, 1]
    const deflect = (t) => 4 * t * (1 - t) * sag;

    // Undeformed ghost outline
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.3;
    ctx.strokeRect(x0, baseY - beamH, span, beamH);
    ctx.restore();

    // Draw deformed conceptual bridge geometry
    ctx.save();
    if (activeKey === "sponge") {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const x = x0 + span * t;
        const y = baseY - beamH + deflect(t);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let i = 40; i >= 0; i--) {
        const t = i / 40;
        const x = x0 + span * t;
        const y = baseY + deflect(t);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(100, 116, 139, 0.34)";
      ctx.fill();
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (activeKey === "plank") {
      const plankH = beamH * 0.32;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const x = x0 + span * t;
        const y = baseY - plankH + deflect(t);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let i = 40; i >= 0; i--) {
        const t = i / 40;
        const x = x0 + span * t;
        const y = baseY + deflect(t);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = "#1e293b";
      ctx.fill();
    } else {
      // Stiff symmetric arched truss
      const pt = (t, yFrac) => [x0 + span * t, baseY - beamH * yFrac + deflect(t)];
      const seg = (a, b, lw) => {
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      };
      ctx.strokeStyle = "#0f172a";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Bottom tie
      seg(pt(0, 0.05), pt(0.5, 0.05), 6.5);
      seg(pt(0.5, 0.05), pt(1, 0.05), 6.5);
      // Outer arch legs + top chord
      seg(pt(0, 0.05), pt(0.22, 0.92), 7.5);
      seg(pt(0.22, 0.92), pt(0.5, 0.95), 8);
      seg(pt(0.5, 0.95), pt(0.78, 0.92), 8);
      seg(pt(0.78, 0.92), pt(1, 0.05), 7.5);
      // Internal diagonals
      seg(pt(0.22, 0.92), pt(0.32, 0.05), 4.5);
      seg(pt(0.32, 0.05), pt(0.5, 0.95), 5);
      seg(pt(0.5, 0.95), pt(0.68, 0.05), 5);
      seg(pt(0.68, 0.05), pt(0.78, 0.92), 4.5);
    }
    ctx.restore();

    // Central downward Load F arrow tracking the center deflection
    const loadTipY = baseY - beamH + sag - 4;
    ctx.save();
    ctx.strokeStyle = "#dc2626";
    ctx.fillStyle = "#dc2626";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(midX, Math.max(8, loadTipY - 40));
    ctx.lineTo(midX, loadTipY - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(midX, loadTipY);
    ctx.lineTo(midX - 8, loadTipY - 12);
    ctx.lineTo(midX + 8, loadTipY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.font = "700 13px Inter, sans-serif";
    ctx.fillText("Load F", midX + 14, Math.max(22, loadTipY - 18));
    ctx.restore();

    // Twin corner roller supports
    const drawSupport = (sx) => {
      ctx.save();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, baseY + 2);
      ctx.lineTo(sx - 10, baseY + 18);
      ctx.lineTo(sx + 10, baseY + 18);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx - 5, baseY + 23, 3.5, 0, Math.PI * 2);
      ctx.arc(sx + 5, baseY + 23, 3.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };
    drawSupport(x0);
    drawSupport(x1);

    // Deflection indicator badge
    ctx.save();
    ctx.fillStyle = activeKey === "truss" ? "#0f766e" : "#b91c1c";
    ctx.font = "700 12.5px ui-monospace, monospace";
    ctx.textAlign = "right";
    ctx.fillText(BEND_MODES[activeKey].jLabel, w - 18, 24);
    ctx.fillStyle = "#64748b";
    ctx.font = "600 11px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("All designs use 30% steel · Dashed = original height", 16, 24);
    ctx.restore();
  };

  const animate = () => {
    currentSag += (targetSag - currentSag) * 0.16;
    drawFrame();
    if (Math.abs(targetSag - currentSag) > 0.15) {
      rafId = requestAnimationFrame(animate);
    } else {
      currentSag = targetSag;
      drawFrame();
      rafId = null;
    }
  };

  chipsWrap.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-shape]");
    if (!btn) return;
    activeKey = btn.dataset.shape;
    targetSag = BEND_MODES[activeKey].sag;
    chipsWrap.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
    if (noteEl) noteEl.textContent = BEND_MODES[activeKey].note;
    if (!rafId) rafId = requestAnimationFrame(animate);
  });

  drawFrame();
}

function formatDuration(sec) {
  if (sec >= 60) {
    const mins = Math.floor(sec / 60);
    const rem = Math.round(sec - mins * 60);
    return `${mins}m ${String(rem).padStart(2, "0")}s`;
  }
  return `${sec.toFixed(1)} s`;
}

export function initAct1(manifest, dataRoot, appState) {
  initBendingToy();

  const ladder = manifest.voxel_scaling_ladder || [];
  const slider = document.getElementById("act1-res-slider");
  const label = document.getElementById("act1-res-label");
  const chipsWrap = document.getElementById("act1-res-chips");
  const elElements = document.getElementById("act1-elements");
  const elJ = document.getElementById("act1-j");
  const elJSub = document.getElementById("act1-j-sub");
  const elTime = document.getElementById("act1-time");
  const elSteps = document.getElementById("act1-steps");
  const elDofs = document.getElementById("act1-dofs");
  const noteEl = document.getElementById("act1-bc-note");
  const canvas = document.getElementById("act1-canvas");
  const wrap = document.getElementById("act1-wrap");
  const bcSvg = document.getElementById("act1-bc-svg");
  if (!slider || !canvas || !ladder.length) return;

  const ctx = canvas.getContext("2d");
  slider.min = "0";
  slider.max = String(ladder.length - 1);
  slider.value = "2"; // Default 90x30

  // Preload all 6 real Voxel OC PNGs
  ladder.forEach((item) => loadFieldImage(dataRoot, item.field_url));

  chipsWrap.innerHTML = "";
  ladder.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.dataset.idx = String(idx);
    btn.textContent = item.grid_label.replace("x", "×");
    btn.addEventListener("click", () => {
      slider.value = String(idx);
      render();
    });
    chipsWrap.appendChild(btn);
  });

  const render = async () => {
    const idx = Number(slider.value);
    const item = ladder[idx];
    if (!item) return;

    label.textContent = item.display_label;
    chipsWrap.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.idx) === idx);
    });

    elElements.textContent = item.elements.toLocaleString();
    elJ.textContent = item.compliance.toFixed(2);
    elTime.textContent = formatDuration(item.runtime_seconds);
    elDofs.textContent = item.dofs.toLocaleString();

    if (item.status === "stopped_before_target") {
      elSteps.textContent = `Stopped at ${item.steps.toLocaleString()} steps (unfinished)`;
      elJSub.textContent = "11.5% WORSE than 11m ENDR (290.9)!";
      noteEl.textContent = "Compute wall hit! Direct 900×300 Voxel OC ran for 50m 46s on 270,000 elements and STILL stayed stuck at J = 328.7—slower and weaker than training ENDR on 300×100 (11m 22s, J = 290.9).";
    } else if (item.grid[0] <= 60) {
      elSteps.textContent = `${item.steps.toLocaleString()} OC steps`;
      elJSub.textContent = `${Math.round(100 * (item.gray_fraction || 0))}% blurry gray elements`;
      noteEl.textContent = "Too coarse! At this discrete pixel resolution, the radius-1 smoothing filter smears most of the beam into weak gray material (high compliance J).";
    } else {
      elSteps.textContent = `${item.steps.toLocaleString()} OC steps`;
      elJSub.textContent = "Compare ENDR: 285.1 – 292.5!";
      noteEl.textContent = `Better shape, but every grid jump multiplies elements quadratically—and Voxel OC on ${item.grid_label.replace("x", "×")} still yields higher compliance (J = ${item.compliance.toFixed(1)}) than ENDR.`;
    }

    syncMirrorCanvasSize(canvas, wrap, appState.mirror);
    renderBcSvg(bcSvg, { show: true, mirror: appState.mirror });

    const img = await loadFieldImage(dataRoot, item.field_url);
    drawBeamImage(ctx, img, { mirror: appState.mirror, smooth: false });
  };

  slider.addEventListener("input", render);
  window.addEventListener("endr-mirror-change", render);
  render();
}
