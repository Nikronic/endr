/**
 * Act I — Conceptual MBB Beam Problem Setup & FEM Scaling Wall Explorer
 */

const PRESET_GRIDS = [
  { nx: 30, ny: 10, label: "30 × 10 (Coarse Toy)" },
  { nx: 90, ny: 30, label: "90 × 30 (Reduced)" },
  { nx: 300, ny: 100, label: "300 × 100 (ENDR Training Mesh)" },
  { nx: 600, ny: 200, label: "600 × 200 (2× Linear / 4× Elements)" },
  { nx: 900, ny: 300, label: "900 × 300 (3× Linear / 9× Elements)" },
  { nx: 1800, ny: 600, label: "1800 × 600 (6× Linear / 36× Elements)" },
];

const BC_NOTES = {
  all: "Half-MBB beam: downward unit load applied at top-left, horizontal symmetry roller along the left edge (u_x = 0), vertical roller support at bottom-right (u_y = 0), material budget V_0 = 30%.",
  load: "Applied Force F = (0, -1): concentrated downward load at the top-left corner (center of the full symmetric beam). Compliance J = f^T u measures total deflection work under this load.",
  sym: "Symmetry Boundary (u_x = 0): the left vertical edge is constrained horizontally, modeling half of a symmetric simply-supported beam while halving FEM cost.",
  pin: "Vertical Roller Support (u_y = 0): bottom-right corner carries the upward vertical reaction force while allowing horizontal expansion.",
};

export function initAct1() {
  const slider = document.getElementById("act1-res-slider");
  const label = document.getElementById("act1-res-label");
  const elElements = document.getElementById("act1-elements");
  const elDofs = document.getElementById("act1-dofs");
  const noteEl = document.getElementById("act1-bc-note");
  const chipsWrap = document.getElementById("act1-bc-chips");
  const canvas = document.getElementById("act1-canvas");
  if (!slider || !canvas) return;

  const ctx = canvas.getContext("2d");
  let activeBc = "all";

  const draw = () => {
    const preset = PRESET_GRIDS[Number(slider.value)] || PRESET_GRIDS[2];
    const elements = preset.nx * preset.ny;
    const dofs = 2 * (preset.nx + 1) * (preset.ny + 1);

    label.textContent = preset.label;
    elElements.textContent = elements.toLocaleString();
    elDofs.textContent = dofs.toLocaleString();
    noteEl.textContent = BC_NOTES[activeBc] || BC_NOTES.all;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background & conceptual domain box
    const padX = 56;
    const padY = 38;
    const bw = w - padX * 2;
    const bh = h - padY * 2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // Fill design domain with soft material-budget tint (30% conceptual fill)
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(padX, padY, bw, bh);

    // Draw discretized mesh grid lines (capped visually so ultra-fine grids show dense texture)
    const drawNx = Math.min(preset.nx, 150);
    const drawNy = Math.min(preset.ny, 50);
    ctx.strokeStyle = preset.nx >= 600 ? "rgba(15, 118, 110, 0.28)" : "rgba(100, 116, 139, 0.30)";
    ctx.lineWidth = preset.nx >= 600 ? 0.65 : 1;
    ctx.beginPath();
    for (let i = 0; i <= drawNx; i++) {
      const x = padX + (bw * i) / drawNx;
      ctx.moveTo(x, padY);
      ctx.lineTo(x, padY + bh);
    }
    for (let j = 0; j <= drawNy; j++) {
      const y = padY + (bh * j) / drawNy;
      ctx.moveTo(padX, y);
      ctx.lineTo(padX + bw, y);
    }
    ctx.stroke();

    // Subtle conceptual arch hint inside domain
    ctx.save();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(padX + 6, padY + 10);
    ctx.quadraticCurveTo(padX + bw * 0.62, padY + 8, padX + bw - 6, padY + bh - 8);
    ctx.moveTo(padX + 6, padY + bh - 8);
    ctx.lineTo(padX + bw - 6, padY + bh - 8);
    ctx.stroke();
    ctx.restore();

    // Domain border
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(padX, padY, bw, bh);

    // 1) Left Symmetry Roller (u_x = 0)
    const symActive = activeBc === "all" || activeBc === "sym";
    ctx.save();
    ctx.strokeStyle = symActive ? "#0f766e" : "rgba(100,116,139,0.28)";
    ctx.fillStyle = symActive ? "#0f766e" : "rgba(100,116,139,0.28)";
    ctx.lineWidth = symActive ? 2.5 : 1.5;
    for (let k = 0; k < 5; k++) {
      const cy = padY + 20 + ((bh - 40) * k) / 4;
      ctx.beginPath();
      ctx.arc(padX - 11, cy, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(padX - 19, cy - 8);
      ctx.lineTo(padX - 19, cy + 8);
      ctx.stroke();
    }
    ctx.font = "600 12px ui-monospace, monospace";
    ctx.fillText("u_x = 0", 6, padY + bh / 2 + 4);
    ctx.restore();

    // 2) Top-Left Downward Load F
    const loadActive = activeBc === "all" || activeBc === "load";
    ctx.save();
    ctx.strokeStyle = loadActive ? "#dc2626" : "rgba(100,116,139,0.3)";
    ctx.fillStyle = loadActive ? "#dc2626" : "rgba(100,116,139,0.3)";
    ctx.lineWidth = loadActive ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(padX + 2, 6);
    ctx.lineTo(padX + 2, padY - 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(padX + 2, padY);
    ctx.lineTo(padX - 6, padY - 12);
    ctx.lineTo(padX + 10, padY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.font = "700 13px Inter, sans-serif";
    ctx.fillText("Load F (top-left)", padX + 16, 22);
    ctx.restore();

    // 3) Bottom-Right Pin Roller Support (u_y = 0)
    const pinActive = activeBc === "all" || activeBc === "pin";
    ctx.save();
    ctx.strokeStyle = pinActive ? "#b45309" : "rgba(100,116,139,0.3)";
    ctx.fillStyle = pinActive ? "#b45309" : "rgba(100,116,139,0.3)";
    ctx.lineWidth = pinActive ? 2.5 : 1.5;
    const px = padX + bw - 2;
    const py = padY + bh + 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 10, py + 15);
    ctx.lineTo(px + 10, py + 15);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px - 5, py + 20, 3.5, 0, Math.PI * 2);
    ctx.arc(px + 5, py + 20, 3.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = "600 12px ui-monospace, monospace";
    ctx.fillText("u_y = 0 (roller)", px - 124, py + 20);
    ctx.restore();

    // Center badge showing voxel vs continuous contrast
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    const boxW = 310;
    const boxH = 54;
    const bx = padX + (bw - boxW) / 2;
    const by = padY + (bh - boxH) / 2;
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeRect(bx, by, boxW, boxH);
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`Grid: ${preset.nx} × ${preset.ny}  (${elements.toLocaleString()} elements)`, padX + bw / 2, by + 23);
    ctx.fillStyle = "#0f766e";
    ctx.font = "600 12px Inter, sans-serif";
    ctx.fillText("Target Volume Budget: V₀ = 30% · Continuous ρ_θ(x, y)", padX + bw / 2, by + 43);
    ctx.restore();
  };

  slider.addEventListener("input", draw);
  if (chipsWrap) {
    chipsWrap.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-bc]");
      if (!btn) return;
      activeBc = btn.dataset.bc;
      chipsWrap.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      draw();
    });
  }
  draw();
}
