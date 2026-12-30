/**
 * Quiet Technical Appendix & 3D Volumetric Scaling Slot
 * Populates collapsible Figure 3, 4, 6, 10 verification galleries and upgrades
 * the 3D drawer automatically if Phase 3 Triton .glb meshes are exported.
 */

export function initAppendix(manifest, dataRoot) {
  // 1. Paper Fig. 4: Mesh Independence
  const fig4Toggle = document.getElementById("app-fig4-toggle");
  const fig4Gallery = document.getElementById("app-fig4-gallery");
  const renderFig4 = (sigmaKey) => {
    const items = manifest.mesh_independence?.mbb_beam?.[sigmaKey] || [];
    fig4Gallery.innerHTML = items.map((item) => `
      <div class="mini-tile">
        <img src="${dataRoot}/${item.field_url}" alt="ENDR MBB trained on ${item.grid_label} at sigma=${sigmaKey}" loading="lazy">
        <div class="mini-tile-caption">
          <span>${item.grid_label.replace("x", "×")}</span>
          <span>J = ${item.compliance.toFixed(1)}</span>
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

  // 2. Paper Fig. 10: End-to-End Differentiable Physics vs. Alternating Density Fitting
  const fig10Gallery = document.getElementById("app-fig10-gallery");
  const fig10 = manifest.density_space_oc;
  if (fig10Gallery && fig10) {
    const ref = fig10.direct_endr_reference;
    fig10Gallery.innerHTML = [
      `<div class="mini-tile" style="border-color:var(--accent);">
        <img src="${dataRoot}/${ref.field_url}" alt="${ref.label}" loading="lazy">
        <div class="mini-tile-caption">
          <span style="color:var(--accent);font-weight:600;">Direct ENDR</span>
          <span style="color:var(--accent);font-weight:600;">J = ${ref.compliance.toFixed(1)}</span>
        </div>
      </div>`,
      ...fig10.alternating_cases.map((c) => `
        <div class="mini-tile">
          <img src="${dataRoot}/${c.field_url}" alt="${c.label}" loading="lazy">
          <div class="mini-tile-caption">
            <span>OC+MLP σ=${c.sigma} (${c.mse_steps})</span>
            <span>J = ${c.compliance.toFixed(1)}</span>
          </div>
        </div>
      `),
    ].join("");
  }

  // 3. Paper Fig. 3 & Fig. 6: Voxel Filter Radius & 2D Bridge / Roof
  const fig3Gallery = document.getElementById("app-fig3-gallery");
  if (fig3Gallery && manifest.voxel_filter_sweep) {
    fig3Gallery.innerHTML = manifest.voxel_filter_sweep.map((item) => `
      <div class="mini-tile">
        <img src="${dataRoot}/${item.field_url}" alt="Voxel OC 120x40 filter radius ${item.radius}" loading="lazy">
        <div class="mini-tile-caption">
          <span>OC r = ${item.radius}</span>
          <span>J = ${item.compliance.toFixed(1)}</span>
        </div>
      </div>
    `).join("");
  }

  const fig6Gallery = document.getElementById("app-fig6-gallery");
  if (fig6Gallery && manifest.other_2d_benchmarks) {
    fig6Gallery.innerHTML = manifest.other_2d_benchmarks.flatMap((prob) => [
      `<div class="mini-tile">
        <img src="${dataRoot}/${prob.endr.field_url}" alt="ENDR ${prob.name}" loading="lazy">
        <div class="mini-tile-caption">
          <span>ENDR ${prob.name}</span>
          <span>J = ${prob.endr.compliance.toFixed(2)}</span>
        </div>
      </div>`,
      `<div class="mini-tile">
        <img src="${dataRoot}/${prob.voxel_oc.field_url}" alt="Voxel OC ${prob.name}" loading="lazy">
        <div class="mini-tile-caption">
          <span>Voxel OC ${prob.name}</span>
          <span>J = ${prob.voxel_oc.compliance.toFixed(2)}</span>
        </div>
      </div>`,
    ]).join("");
  }

  // 4. 3D Cubic Scaling Calculator + Automatic <model-viewer> Upgrade
  const slider3d = document.getElementById("act4-3d-scale");
  const label3d = document.getElementById("act4-3d-label");
  const readout3d = document.getElementById("act4-3d-readout");
  if (slider3d && label3d && readout3d) {
    const update3d = () => {
      const s = Number(slider3d.value);
      const nx = Math.round(80 * s);
      const ny = Math.round(40 * s);
      const nz = Math.round(20 * s);
      const voxels = nx * ny * nz;
      const dofs = 3 * (nx + 1) * (ny + 1) * (nz + 1);
      label3d.textContent = `${s.toFixed(1)}× (${nx}×${ny}×${nz})`;
      readout3d.textContent = `${voxels.toLocaleString()} voxels · ${dofs.toLocaleString()} DOFs (${(s * s * s).toFixed(1)}× computational & memory cost if trained directly)`;
    };
    slider3d.addEventListener("input", update3d);
    update3d();
  }

  const models3d = manifest.models_3d || [];
  const container3d = document.getElementById("act4-container");
  const drawer3d = document.getElementById("app-3d-drawer");
  if (container3d && models3d.length) {
    if (drawer3d) drawer3d.open = true;
    const script = document.createElement("script");
    script.type = "module";
    script.src = "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
    document.head.appendChild(script);

    const stage = document.createElement("div");
    stage.style.marginBottom = "1rem";
    stage.innerHTML = `
      <div class="chip-row" id="act4-3d-chips" style="margin-bottom:0.65rem;"></div>
      <model-viewer
        id="act4-model-viewer"
        src="${dataRoot}/${models3d[0].glb_url}"
        alt="${models3d[0].label || "3D ENDR structure"}"
        camera-controls
        auto-rotate
        shadow-intensity="0.8"
        style="width:100%;height:380px;background:var(--bg-subtle);border-radius:8px;border:1px solid var(--border);"
      ></model-viewer>
    `;
    container3d.prepend(stage);

    const chips = document.getElementById("act4-3d-chips");
    const viewer = document.getElementById("act4-model-viewer");
    models3d.forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip${idx === 0 ? " active" : ""}`;
      btn.textContent = m.label || `${m.problem} · σ=${m.sigma}`;
      btn.addEventListener("click", () => {
        viewer.src = `${dataRoot}/${m.glb_url}`;
        chips.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", i === idx));
      });
      chips.appendChild(btn);
    });
  }
}
