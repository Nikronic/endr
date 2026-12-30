/**
 * Interactive ENDR Architecture Pipeline Diagram
 * Switches between:
 *   1) Training Mode (Coarse 300x100 Mesh + Differentiable VoxelFEM in the loop)
 *   2) Zero-Shot Upsampling Mode (FEM unplugged! Query 900x300 directly in 9.8s)
 */

const NODE_INFO = {
  coords: {
    title: "1. Continuous Spatial Coordinates (x, y)",
    pillar: "Pillar 1 — Shrinking the optimization landscape",
    train: "During training, we query normalized cell centers on a single COARSE grid (300×100 = 30,000 points)—never touching a huge fine mesh.",
    upsample: "At upsampling time, we simply feed a dense target grid (e.g., 900×300 = 270,000 points) into the exact same frozen network—no retraining!",
  },
  fourier: {
    title: "2. Differentiable Fourier Feature Layer γ_σ(x)",
    pillar: "Pillar 2 — “Inductive biases integrated as a differentiable optimization layer.”",
    train: "Projects (x, y) → [sin(2πBx), cos(2πBx)] with B ~ N(0, σ²). Rather than black-box hyperparameter guessing, σ is an interpretable spectral knob controlling structural detail and sub-pixel length-scale.",
    upsample: "The fixed high-frequency Fourier basis (e.g., σ = 13) preserved sub-pixel geometric details during coarse training—ready to resolve cleanly on the fine query grid.",
  },
  mlp: {
    title: "3. Compact Coordinate MLP θ (658,689 params)",
    pillar: "Pillar 1 — Constant parameters across ALL resolutions",
    train: "4 linear layers of width 256 (ReLU + Sigmoid). Parameter count stays constant regardless of mesh resolution—completely decoupling design representation from voxel count.",
    upsample: "Frozen weights θ evaluate 270,000 fine-grid coordinates in a single forward pass (~9.8 s on CPU, milliseconds on GPU).",
  },
  field: {
    title: "4. Continuous Density Field ρ_θ(x, y) ∈ [0, 1]",
    pillar: "Continuous Generative Design Representation",
    train: "Outputs smooth material density at every coarse element center, constrained to the 30% volume budget via a differentiable barrier penalty.",
    upsample: "Directly yields a crisp 900×300 high-resolution structure (J = 290.88) whose thin struts were encoded sub-pixel during coarse training.",
  },
  fem: {
    title: "5. Differentiable VoxelFEM Physics Solver",
    pillar: "Pillar 3 — “Grounded neural representations—embedding physical validation inside optimization rather than post-processing.”",
    train: "Solves K(ρ)u = f and backpropagates exact adjoint compliance sensitivities ∂J/∂ρ directly into the MLP weights θ at every iteration—guaranteeing physical validity by construction.",
    upsample: "UNPLUGGED! Zero fine-mesh FEM training steps are needed to generate the 900×300 design. (We only ran fine-mesh FEM afterward in Paper Fig. 5 to verify how close our zero-shot design already was to optimality: within 0.3%!)",
  },
};

export function initPipelineDiagram() {
  const svg = document.getElementById("pipeline-svg");
  const modeWrap = document.getElementById("pipeline-mode-toggle");
  const inspector = document.getElementById("pipeline-inspector");
  if (!svg || !modeWrap || !inspector) return;

  let mode = "train"; // "train" | "upsample"
  let selectedNode = "fem";

  const renderInspector = () => {
    const info = NODE_INFO[selectedNode] || NODE_INFO.fem;
    const text = mode === "train" ? info.train : info.upsample;
    inspector.innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.25rem;">
        <strong>${info.title}</strong>
        <span class="pill pill-warm" style="font-size:0.72rem;">${info.pillar}</span>
      </div>
      <div>${text}</div>
    `;
  };

  const renderSvg = () => {
    const isTrain = mode === "train";
    const femOpacity = isTrain ? "1" : "0.28";
    const activeStroke = (id) => (selectedNode === id ? "var(--accent-warm)" : "var(--accent)");
    const activeW = (id) => (selectedNode === id ? "2.8" : "1.8");

    svg.innerHTML = `
      <defs>
        <marker id="arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
        <marker id="arrow-warm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
        </marker>
      </defs>

      <!-- Forward arrows -->
      <line x1="138" y1="74" x2="174" y2="74" stroke="var(--accent)" stroke-width="2.2" class="flow-animated" marker-end="url(#arrow-teal)" />
      <line x1="322" y1="74" x2="358" y2="74" stroke="var(--accent)" stroke-width="2.2" class="flow-animated" marker-end="url(#arrow-teal)" />
      <line x1="496" y1="74" x2="532" y2="74" stroke="var(--accent)" stroke-width="2.2" class="flow-animated" marker-end="url(#arrow-teal)" />
      <line x1="670" y1="74" x2="706" y2="74" stroke="${isTrain ? "var(--accent)" : "var(--border-strong)"}" stroke-width="2.2" ${isTrain ? 'class="flow-animated" marker-end="url(#arrow-teal)"' : 'stroke-dasharray="4 4"'} />

      <!-- Node 1: Coords -->
      <g class="pipeline-node" data-node="coords">
        <rect x="12" y="38" width="126" height="72" rx="10" fill="var(--surface)" stroke="${activeStroke("coords")}" stroke-width="${activeW("coords")}" />
        <text x="75" y="61" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">Query Coords</text>
        <text x="75" y="78" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--accent)">${isTrain ? "300×100 (30k)" : "900×300 (270k)"}</text>
        <text x="75" y="96" text-anchor="middle" font-size="9.5" fill="var(--muted)">${isTrain ? "Coarse FEM mesh" : "Any fine grid!"}</text>
      </g>

      <!-- Node 2: Fourier Feature Layer -->
      <g class="pipeline-node" data-node="fourier">
        <rect x="178" y="32" width="144" height="84" rx="10" fill="var(--accent-warm-soft)" stroke="${activeStroke("fourier")}" stroke-width="${activeW("fourier")}" />
        <text x="250" y="52" text-anchor="middle" font-size="9" font-weight="700" fill="var(--accent-warm)">PILLAR 2 · FREQUENCY KNOB</text>
        <text x="250" y="71" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">Fourier Layer γ_σ</text>
        <text x="250" y="88" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--ink-secondary)">[sin(2πBx), cos(2πBx)]</text>
        <text x="250" y="104" text-anchor="middle" font-size="9.5" fill="var(--muted)">B ~ N(0, σ²)</text>
      </g>

      <!-- Node 3: Compact MLP -->
      <g class="pipeline-node" data-node="mlp">
        <rect x="362" y="38" width="134" height="72" rx="10" fill="var(--surface)" stroke="${activeStroke("mlp")}" stroke-width="${activeW("mlp")}" />
        <text x="429" y="56" text-anchor="middle" font-size="9" font-weight="700" fill="var(--accent)">PILLAR 1 · COMPACT</text>
        <text x="429" y="74" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">MLP Weights θ</text>
        <text x="429" y="92" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--muted)">${isTrain ? "4×256 · Updating" : "Frozen · 9.8s pass"}</text>
      </g>

      <!-- Node 4: Continuous Density Field -->
      <g class="pipeline-node" data-node="field">
        <rect x="536" y="38" width="134" height="72" rx="10" fill="var(--accent-soft)" stroke="${activeStroke("field")}" stroke-width="${activeW("field")}" />
        <text x="603" y="61" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">Density ρ_θ(x,y)</text>
        <text x="603" y="79" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--accent)">${isTrain ? "Coarse sample" : "Crisp 900×300!"}</text>
        <text x="603" y="96" text-anchor="middle" font-size="9.5" fill="var(--muted)">Volume V₀ = 30%</text>
      </g>

      <!-- Node 5: Differentiable VoxelFEM -->
      <g class="pipeline-node" data-node="fem" opacity="${femOpacity}">
        <rect x="710" y="32" width="166" height="84" rx="10" fill="var(--surface)" stroke="${activeStroke("fem")}" stroke-width="${activeW("fem")}" ${isTrain ? "" : 'stroke-dasharray="5 4"'} />
        <text x="793" y="52" text-anchor="middle" font-size="9" font-weight="700" fill="${isTrain ? "var(--accent)" : "var(--muted)"}">PILLAR 3 · PHYSICS IN LOOP</text>
        <text x="793" y="71" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">Differentiable FEM</text>
        <text x="793" y="88" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--ink-secondary)">K(ρ)u = f → J, ∂J/∂ρ</text>
        <text x="793" y="104" text-anchor="middle" font-size="9.5" fill="var(--muted)">VoxelFEM Direct Cholesky</text>
      </g>

      ${isTrain ? `
        <!-- Differentiable Physics Backprop Loop -->
        <path d="M 793 116 L 793 150 L 429 150 L 429 114" fill="none" stroke="var(--accent-warm)" stroke-width="2.2" class="flow-animated" marker-end="url(#arrow-warm)" />
        <rect x="505" y="137" width="212" height="24" rx="12" fill="var(--surface)" stroke="var(--accent-warm)" stroke-width="1.2" />
        <text x="611" y="153" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--font-mono)" fill="var(--accent-warm)">Adjoint Physics Gradients ∇_θ J</text>
      ` : `
        <!-- Unplugged Badge -->
        <rect x="692" y="128" width="188" height="28" rx="14" fill="var(--accent)" />
        <text x="786" y="146" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">UNPLUGGED · 0 Fine FEM Steps!</text>
        <text x="345" y="147" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">Dense 900×300 coordinates query the frozen MLP directly → 4.5× faster than Voxel OC</text>
      `}
    `;

    svg.querySelectorAll(".pipeline-node").forEach((node) => {
      node.addEventListener("click", () => {
        selectedNode = node.dataset.node;
        renderSvg();
        renderInspector();
      });
    });
  };

  modeWrap.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-mode]");
    if (!btn) return;
    mode = btn.dataset.mode;
    modeWrap.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
    if (mode === "upsample") selectedNode = "fem";
    renderSvg();
    renderInspector();
  });

  renderSvg();
  renderInspector();
}
