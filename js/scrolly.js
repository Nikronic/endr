/**
 * Lightweight Scrollytelling & Smooth Tween Engine (Scrollama-style)
 * - Observes narrative `.story-step` cards relative to the viewport trigger line
 * - Emits step activation + continuous scroll progress [0..1]
 * - Provides smooth cubic-out numeric tweening for gauges, wipes, and dials
 */

export function createScrolly({ stepSelector = ".story-step", offset = 0.45, onStepEnter, onStepProgress } = {}) {
  const steps = Array.from(document.querySelectorAll(stepSelector));
  if (!steps.length) return { destroy() {}, setActive() {} };

  let activeIndex = -1;
  let ticking = false;

  const activate = (idx, direction = "down") => {
    if (idx === activeIndex || idx < 0 || idx >= steps.length) return;
    activeIndex = idx;
    steps.forEach((el, i) => el.classList.toggle("is-active", i === activeIndex));
    if (onStepEnter) {
      onStepEnter({ index: activeIndex, element: steps[activeIndex], chapter: steps[activeIndex].dataset.chapter, direction });
    }
  };

  const evaluateScroll = () => {
    ticking = false;
    const triggerY = window.innerHeight * offset;
    let bestIdx = 0;
    let bestDist = Infinity;

    steps.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      // If trigger line sits inside the step, pick it immediately
      if (rect.top <= triggerY && rect.bottom >= triggerY) {
        bestIdx = idx;
        bestDist = -1;
        if (onStepProgress) {
          const p = Math.min(1, Math.max(0, (triggerY - rect.top) / Math.max(1, rect.height)));
          onStepProgress({ index: idx, chapter: el.dataset.chapter, progress: p });
        }
      } else if (bestDist >= 0) {
        const center = (rect.top + rect.bottom) / 2;
        const dist = Math.abs(center - triggerY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      }
    });

    const dir = bestIdx >= activeIndex ? "down" : "up";
    activate(bestIdx, dir);
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(evaluateScroll);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  // Also allow clicking any narrative card directly to focus that chapter
  steps.forEach((el, idx) => {
    el.addEventListener("click", (ev) => {
      if (ev.target.closest("a, button, input")) return;
      activate(idx, idx >= activeIndex ? "down" : "up");
    });
  });

  evaluateScroll();

  return {
    setActive(idx) {
      activate(idx, "jump");
    },
    destroy() {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    },
  };
}

/**
 * Smoothly tween numeric properties of a state object over `durationMs`.
 */
export function createTweener(initialState, onUpdate) {
  const current = { ...initialState };
  let from = { ...initialState };
  let target = { ...initialState };
  let startTime = 0;
  let duration = 380;
  let raf = null;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const tick = (now) => {
    const t = Math.min(1, (now - startTime) / Math.max(1, duration));
    const e = easeOutCubic(t);
    for (const key of Object.keys(target)) {
      current[key] = from[key] + (target[key] - from[key]) * e;
    }
    onUpdate(current);
    if (t < 1) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = null;
    }
  };

  return {
    get state() {
      return current;
    },
    to(nextValues, durationMs = 380) {
      from = { ...current };
      target = { ...current, ...nextValues };
      duration = durationMs;
      startTime = performance.now();
      if (!raf) raf = requestAnimationFrame(tick);
    },
    setImmediate(nextValues) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = null;
      }
      Object.assign(current, nextValues);
      Object.assign(target, nextValues);
      onUpdate(current);
    },
  };
}
