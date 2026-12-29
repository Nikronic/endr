/**
 * Act IV — 3D Continuous Neural Structures Viewer (Phase 3 Triton Expansion Slot)
 * Automatically upgrades into an interactive <model-viewer> orbit stage once
 * manifest.models_3d contains exported .glb meshes.
 */

export function initAct4(manifest, dataRoot) {
  const models3d = manifest.models_3d || [];
  const container = document.getElementById("act4-container");
  if (!container || !models3d.length) return;

  // Dynamically load Google's <model-viewer> only when 3D GLB assets exist
  const script = document.createElement("script");
  script.type = "module";
  script.src = "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
  document.head.appendChild(script);

  let activeIdx = 0;
  container.innerHTML = `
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

  const chips = document.getElementById("act4-3d-chips");
  const viewer = document.getElementById("act4-model-viewer");
  models3d.forEach((m, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chip${idx === 0 ? " active" : ""}`;
    btn.textContent = m.label || `${m.problem} · σ=${m.sigma}`;
    btn.addEventListener("click", () => {
      activeIdx = idx;
      viewer.src = `${dataRoot}/${m.glb_url}`;
      viewer.alt = m.label || "3D ENDR structure";
      chips.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", i === activeIdx));
    });
    chips.appendChild(btn);
  });
}
