/**
 * Shared Canvas Rendering Utilities:
 * - Full Symmetric Bridge (mirrored across x = 0) vs. Half-Domain FEM view
 * - Draggable vertical split-curtain comparison
 * - Optional crisp binary threshold (rho >= 0.5)
 */

const _imgCache = new Map();

export function loadFieldImage(dataRoot, relUrl) {
  const full = `${dataRoot}/${relUrl}`;
  if (_imgCache.has(full)) return _imgCache.get(full);
  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = full;
  });
  _imgCache.set(full, promise);
  return promise;
}

/**
 * Draw a half-MBB density image onto a canvas, optionally mirrored into a full
 * symmetric bridge (left half mirrored horizontally + right half original).
 */
export function drawBeamImage(ctx, img, { mirror = false, smooth = false, threshold = false } = {}) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = smooth;

  if (mirror) {
    const halfW = width / 2;
    // Left half: horizontal mirror of the half-MBB image so center load is at width/2
    ctx.save();
    ctx.translate(halfW, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0, halfW, height);
    ctx.restore();
    // Right half: original half-MBB image
    ctx.drawImage(img, halfW, 0, halfW, height);

    // Subtle symmetry axis marker at center
    ctx.save();
    ctx.strokeStyle = "rgba(15, 118, 110, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(halfW, 0);
    ctx.lineTo(halfW, height);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.drawImage(img, 0, 0, width, height);
  }

  if (threshold) {
    const frame = ctx.getImageData(0, 0, width, height);
    const d = frame.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = d[i] <= 127 ? 15 : 255;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(frame, 0, 0);
  }
}

/**
 * Draw a split-curtain comparison between imgLeft (shown left of splitFrac) and
 * imgRight (shown right of splitFrac), respecting mirror and threshold options.
 */
export function drawSplitCurtain(ctx, imgLeft, imgRight, splitFrac, opts = {}) {
  const { width, height } = ctx.canvas;
  const splitX = Math.round(Math.min(0.98, Math.max(0.02, splitFrac)) * width);

  // Draw right image full canvas first
  drawBeamImage(ctx, imgRight, opts);

  // Clip left region and draw left image
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, splitX, height);
  ctx.clip();
  drawBeamImage(ctx, imgLeft, opts);
  ctx.restore();

  // Divider line + drag handle
  ctx.save();
  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(splitX, 0);
  ctx.lineTo(splitX, height);
  ctx.stroke();

  const cy = height / 2;
  ctx.fillStyle = "#0f766e";
  ctx.beginPath();
  ctx.arc(splitX, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("◀▶", splitX, cy + 0.5);
  ctx.restore();
}

/**
 * Draw clean MBB boundary-condition SVG markers for either Full Symmetric Bridge
 * (central load + twin corner supports) or Half-Domain Solver (top-left load +
 * left symmetry roller + bottom-right support).
 */
export function renderBcSvg(svgEl, { show = true, mirror = false } = {}) {
  if (!svgEl) return;
  if (!show) {
    svgEl.innerHTML = "";
    return;
  }
  if (mirror) {
    svgEl.setAttribute("viewBox", "0 0 600 100");
    svgEl.innerHTML = `
      <g stroke="#dc2626" fill="#dc2626" stroke-width="2">
        <line x1="300" y1="0" x2="300" y2="12" />
        <polygon points="300,17 295.5,10 304.5,10" />
      </g>
      <g stroke="#b45309" fill="#b45309" stroke-width="1.5">
        <polygon points="6,96 0,100 12,100" />
        <polygon points="594,96 588,100 600,100" />
      </g>
    `;
  } else {
    svgEl.setAttribute("viewBox", "0 0 300 100");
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
}

/**
 * Sync canvas backing aspect ratio & wrapper CSS class when switching between
 * Full Symmetric Bridge (6:1) and Half-Domain (3:1).
 */
export function syncMirrorCanvasSize(canvas, wrapEl, mirror) {
  const targetW = mirror ? 1200 : 900;
  const targetH = mirror ? 200 : 300;
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  if (wrapEl) {
    wrapEl.classList.toggle("mirror-wide", mirror);
  }
}
