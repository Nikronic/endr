/**
 * Act IV — Interactive 3D Cubic Scaling Calculator + Automatic <model-viewer> Upgrade
 * Once manifest.models_3d contains exported .glb meshes from Phase 3 Triton runs,
 * this card automatically appends an interactive 3D orbit/zoom viewer above the table.
 */

function init3dScalingCalculator() {
  const slider = document.getElementById("act4-3d-scale");
  const label = document.getElementById("act4-3d-label");
  const readout = document.getElementById("act4-3d-readout");
  const elVoxels = document.getElementById("act4-voxels");
  const elFactor = document.getElementById("act4-factor");
  const elDofs = document.getElementById("act4-dofs");
  if (!slider) return;

  const base = [80, 40, 20];
  const baseVoxels = base[0] * base[1] * base[2];

  const render = () => {
    const s = Number(slider.value);
    const nx = Math.round(base[0] * s);
    const ny = Math.round(base[1] * s);
    const nz = Math.round(base[2] * s);
    const voxels = nx * ny * nz;
    const dofs = 3 * (nx + 1) * (ny + 1) * (nz + 1);
    const mult = voxels / baseVoxels;

    label.textContent = `${s.toFixed(1)}× (${nx} × ${ny} × ${nz})`;
    elVoxels.textContent = voxels.toLocaleString();
    elFactor.textContent = `${mult.toFixed(1)}× coarse 3D grid (N³)`;
    elDofs.textContent = dofs.toLocaleString();
    readout.textContent = `${voxels.toLocaleString()} voxels (${mult.toFixed(1)}×) vs. fixed 660K ENDR weights`;
  };

  slider.addEventListener("input", render);
  render();
}

export function initAct4(manifest, dataRoot) {
  init3dScalingCalculator();

  const models3d = manifest.models_3d || [];
  const container = document.getElementById("act4-container");
  if (!container || !models3d.length) return;

  const script = document.createElement("script");
  script.type = "module";
  script.src = "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
  document.head.appendChild(script);

  const stage = document.createElement("div");
  stage.style.marginBottom = "1.1rem";
  stage.innerHTML = `
    <div class="card-head">
      <div>
        <h3>Interactive 3D Continuous Neural Topologies</h3>
        <p class="card-sub">Orbit, zoom, and switch Fourier scale σ across verified 3D ENDR isosurfaces (ρ = 0.5).</p>
      </div>
      <span class="pill badge-authentic">${models3d.length} Verified 3D GLB Meshes</span>
    </div>
    <div class="chip-row" id="act4-3d-chips" style="margin-bottom:0.85rem;"></div>
    <model-viewer
      id="act4-model-viewer"
      src="${dataRoot}/${models3d[0].glb_url}"
      alt="${models3d[0].label || "3D ENDR structure"}"
      camera-controls
      auto-rotate
      shadow-intensity="0.8"
      style="width:100%;height:420px;background:var(--bg-subtle);border-radius:10px;border:1px solid var(--border);"
    ></model-viewer>
  `;
  container.prepend(stage);

  const chips = document.getElementById("act4-3d-chips");
  const viewer = document.getElementById("act4-model-viewer");
  models3d.forEach((m, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chip${idx === 0 ? " active" : ""}`;
    btn.textContent = m.label || `${m.problem} · σ=${m.sigma}`;
    btn.addEventListener("click", () => {
      viewer.src = `${dataRoot}/${m.glb_url}`;
      viewer.alt = m.label || "3D ENDR structure";
      chips.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", i === idx));
    });
    chips.appendChild(btn);
  });
}
