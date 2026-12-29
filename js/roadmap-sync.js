(function () {
  "use strict";

  const IMG_RATIO = 1344 / 336; /* 4.00 : 1 panoramic strip across all 10 themes */

  /* Individual verified 21-point normalized road centerlines v(u) for u = 0.00, 0.05, ..., 1.00 */
  const THEME_ROADS = {
    desert: {
      ratio: IMG_RATIO,
      v: [0.676, 0.689, 0.676, 0.633, 0.560, 0.470, 0.405, 0.378, 0.387, 0.429, 0.504, 0.583, 0.632, 0.649, 0.633, 0.583, 0.504, 0.429, 0.387, 0.377, 0.392]
    },
    city: {
      ratio: IMG_RATIO,
      v: [0.560, 0.560, 0.550, 0.520, 0.500, 0.480, 0.470, 0.480, 0.500, 0.540, 0.600, 0.650, 0.690, 0.690, 0.660, 0.630, 0.600, 0.580, 0.570, 0.580, 0.600]
    },
    space: {
      ratio: IMG_RATIO,
      v: [0.520, 0.520, 0.430, 0.330, 0.220, 0.210, 0.250, 0.290, 0.340, 0.430, 0.510, 0.590, 0.690, 0.720, 0.730, 0.690, 0.610, 0.500, 0.420, 0.330, 0.280]
    },
    bamboo: {
      ratio: IMG_RATIO,
      v: [0.450, 0.480, 0.530, 0.590, 0.630, 0.660, 0.670, 0.670, 0.640, 0.600, 0.540, 0.480, 0.420, 0.390, 0.390, 0.410, 0.460, 0.500, 0.540, 0.580, 0.600]
    },
    sunshine: {
      ratio: IMG_RATIO,
      v: [0.500, 0.530, 0.540, 0.520, 0.480, 0.450, 0.440, 0.460, 0.490, 0.540, 0.590, 0.630, 0.650, 0.640, 0.600, 0.550, 0.500, 0.480, 0.490, 0.520, 0.560]
    },
    garden: {
      ratio: IMG_RATIO,
      v: [0.560, 0.560, 0.550, 0.520, 0.470, 0.410, 0.370, 0.350, 0.370, 0.440, 0.510, 0.570, 0.620, 0.650, 0.660, 0.640, 0.590, 0.540, 0.500, 0.480, 0.470]
    },
    forest: {
      ratio: IMG_RATIO,
      v: [0.500, 0.500, 0.510, 0.540, 0.590, 0.650, 0.690, 0.690, 0.650, 0.590, 0.510, 0.430, 0.370, 0.350, 0.380, 0.440, 0.480, 0.490, 0.480, 0.460, 0.440]
    },
    mountain: {
      ratio: IMG_RATIO,
      v: [0.420, 0.440, 0.480, 0.540, 0.600, 0.660, 0.690, 0.700, 0.670, 0.600, 0.520, 0.410, 0.360, 0.330, 0.330, 0.350, 0.380, 0.440, 0.510, 0.550, 0.550]
    },
    peach: {
      ratio: IMG_RATIO,
      v: [0.440, 0.430, 0.410, 0.370, 0.320, 0.280, 0.270, 0.290, 0.340, 0.410, 0.490, 0.570, 0.640, 0.690, 0.710, 0.700, 0.660, 0.600, 0.550, 0.510, 0.490]
    },
    winter: {
      ratio: IMG_RATIO,
      v: [0.570, 0.530, 0.470, 0.400, 0.360, 0.340, 0.340, 0.370, 0.420, 0.490, 0.570, 0.640, 0.700, 0.740, 0.740, 0.720, 0.680, 0.620, 0.550, 0.470, 0.390]
    }
  };

  function getSceneTheme(sceneEl) {
    if (!sceneEl) return "";
    const attr = sceneEl.getAttribute && sceneEl.getAttribute("data-roadmap-theme");
    if (attr && Object.prototype.hasOwnProperty.call(THEME_ROADS, attr)) return attr;
    if (sceneEl.classList) {
      for (const key of Object.keys(THEME_ROADS)) {
        if (sceneEl.classList.contains(`roadmap-scene--${key}`)) return key;
      }
    }
    return "";
  }

  function sampleRoadV(arr, uRaw) {
    const u = Math.max(0, Math.min(1, uRaw));
    const n = arr.length;
    const scaled = u * (n - 1);
    const i = Math.min(n - 2, Math.floor(scaled));
    const t = scaled - i;
    const p0 = arr[Math.max(0, i - 1)];
    const p1 = arr[i];
    const p2 = arr[i + 1];
    const p3 = arr[Math.min(n - 1, i + 2)];
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
    );
  }

  function projectRoadY(screenPct, cw, ch, themeKey) {
    const spec = THEME_ROADS[themeKey || "desert"] || THEME_ROADS.desert;
    const boxRatio = cw / ch;
    let y;
    if (boxRatio >= spec.ratio) {
      const v = sampleRoadV(spec.v, screenPct);
      y = ch * (0.5 + (v - 0.5) * (boxRatio / spec.ratio));
    } else {
      const u = 0.5 + (screenPct - 0.5) * (boxRatio / spec.ratio);
      y = ch * sampleRoadV(spec.v, u);
    }
    return Math.max(48, Math.min(ch - 54, y));
  }

  function buildSmoothTrailPath(cw, ch, vbW, vbH, themeKey) {
    const steps = 24;
    const pts = [];
    for (let k = 0; k <= steps; k += 1) {
      const p = k / steps;
      const x = p * vbW;
      const y = (projectRoadY(p, cw, ch, themeKey) / ch) * vbH;
      pts.push([x, y]);
    }
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  const observedCanvases = new WeakSet();
  let resizeObs = null;

  function ensureResizeObserver() {
    if (resizeObs || typeof ResizeObserver !== "function") return resizeObs;
    resizeObs = new ResizeObserver((entries) => {
      for (let i = 0; i < entries.length; i += 1) {
        const canvas = entries[i].target;
        const scene = canvas.closest && canvas.closest(".roadmap-scene");
        if (scene) syncScene(scene);
      }
    });
    return resizeObs;
  }

  function syncScene(sceneEl) {
    const themeKey = getSceneTheme(sceneEl);
    if (!themeKey) return;
    const canvas = sceneEl.querySelector(".roadmap-canvas");
    if (!canvas) return;
    const ro = ensureResizeObserver();
    if (ro && !observedCanvases.has(canvas)) {
      observedCanvases.add(canvas);
      ro.observe(canvas);
    }

    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (cw < 100 || ch < 100) return;

    const wraps = canvas.querySelectorAll(".week-node-wrap");
    const count = wraps.length;
    if (count > 0) {
      for (let i = 0; i < count; i += 1) {
        const p = (i + 0.5) / count;
        const y = Math.round(projectRoadY(p, cw, ch, themeKey));
        wraps[i].style.setProperty("--node-y", `${y}px`);
      }
    }

    const svg = canvas.querySelector(".roadmap-trail-svg");
    if (svg) {
      const vb = (svg.getAttribute("viewBox") || "0 0 1000 236").trim().split(/\s+/).map(Number);
      const vbW = vb.length >= 4 && vb[2] > 0 ? vb[2] : 1000;
      const vbH = vb.length >= 4 && vb[3] > 0 ? vb[3] : ch;
      const d = buildSmoothTrailPath(cw, ch, vbW, vbH, themeKey);
      svg.querySelectorAll("path").forEach((pathEl) => {
        pathEl.setAttribute("d", d);
      });
    }

    const mascot = canvas.querySelector(".roadmap-mascot");
    if (mascot) {
      const leftStr = (mascot.style && mascot.style.left) || "";
      const match = leftStr.match(/([\d.]+)\s*%/);
      if (match) {
        const leftPct = parseFloat(match[1]);
        if (Number.isFinite(leftPct)) {
          const y = Math.round(projectRoadY(leftPct / 100, cw, ch, themeKey)) - 2;
          mascot.style.top = `${y}px`;
        }
      }
    }
  }

  function syncAll() {
    document.querySelectorAll(".roadmap-scene[data-roadmap-theme]").forEach((el) => {
      syncScene(el);
    });
  }

  let pendingRaf = 0;
  function scheduleSync() {
    if (pendingRaf) return;
    pendingRaf = window.requestAnimationFrame(() => {
      pendingRaf = 0;
      syncAll();
    });
  }

  function initObservers() {
    syncAll();
    window.addEventListener("resize", scheduleSync, { passive: true });
    if (typeof MutationObserver === "function" && document.body) {
      const mo = new MutationObserver(() => {
        scheduleSync();
      });
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "data-roadmap-theme"]
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initObservers, { once: true });
  } else {
    initObservers();
  }

  window.TruongNhaRoadmapSync = {
    syncAll,
    syncScene,
    projectRoadY,
    THEME_ROADS
  };
})();
