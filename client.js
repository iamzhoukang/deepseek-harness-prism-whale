// Unofficial DeepSeek Harness port, 2026-12-01. Optics © RMvdesi, GPL-3.0-only. See NOTICE.
window.__ModuleLoader__.load({
  id: '@local/dsh-prism-whale',
  factory(require) {
    const module = { exports: {} };
    (function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agCsRippleCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const M = Math;
  const RIPPLE = {
    fontSize: 10,
    cellWidth: 7,
    cellHeight: 15,
    changeRate: 2,
    digitRatio: 0.3,
    cloudScale: 100,
    cloudCoverage: 1,
    cloudSoftness: 0.1,
    cloudDrift: 8,
    idleAlphaLight: 0.172,
    idleAlphaDark: 0.13,
    speedNear: 1100,
    speedFar: 80,
    speedFalloff: 240,
    damping: 1,
    borderCells: 6,
    turbulence: 0.45,
    turbulenceScale: 180,
    sourceFrequency: 6,
    sourceRadius: 36,
    sourceAmplitude: 1.4,
    waveGain: 3.5,
    glowDecay: 1.2,
    glowAlpha: 0.3,
    waveAlpha: 0.85,
    patchScale: 60,
    patchFloor: 0.3,
    edgeFeather: 0.05,
    breathPeriod: 10.5,
    breathDepth: 0.24,
    breathScale: 280,
    calmAlpha: 0.45,
    calmFeather: 36,
    lightAlphaScale: 0.72,
    lightInkCool: [74, 90, 118],
    lightWaveCool: [37, 99, 235],
    lightCoolMix: 0.68,
    waveAlphaCap: 0.7,
    injectSoftness: 0.8,
    injectLoadDecay: 0.9,
    heightKnee: 0.9,
    heightCap: 1.6,

    auraTint: 0.48,
    auraLift: 0.78,
    prismTint: 0.68,
    prismCap: 0.74,
    prismBands: 3,
    prismSlopeScale: 60,
    prismThreshold: 0.20,
    nebulaTint: 0.58,
    nebulaLift: 1.08,
    nebulaFrameMs: 28,
    idleUploadMs: 500,
    nebulaPeriods: [8.4, 10.8, 12.8],
  };
  const WAVE_STEP = 1 / 600;
  const MAX_ADVANCE = 0.05;
  const REST_HEIGHT = 0.003;
  const DIGITS = '0123456789';
  const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const GLYPHS = DIGITS + LETTERS;
  const COVERAGE_TO_THRESHOLD = 0.39;
  const INVISIBLE_ALPHA = 0.01;
  const TAU = M.PI * 2;
  const SPECTRUM = [
    [66, 133, 244],
    [155, 114, 203],
    [234, 67, 53],
    [251, 188, 4],
  ];
  // 白昼高饱和宝石四色（Royal Cobalt #2563EB / Iris #7C3AED / Coral #EA4335 / Amber #D97706）
  const SPECTRUM_LIGHT = [
    [37, 99, 235],
    [124, 58, 237],
    [234, 67, 53],
    [217, 119, 6],
  ];
  const PRISM_LEVELS = 7;
  const HUE_LEVELS = 32;
  const TANH_LUT = new Float32Array(513);
  for (let i = 0; i < 513; i++) TANH_LUT[i] = M.tanh(i * 0.01);
  const fTanh = (x) => { const a = x < 0 ? -x : x, v = a >= 5.12 ? 1 : TANH_LUT[(a * 100 + 0.5) | 0]; return x < 0 ? -v : v; };
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = M.imul(h ^ (h >>> 13), 1274126177) | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const x0 = M.floor(x);
    const y0 = M.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const top = hash(x0, y0) + (hash(x0 + 1, y0) - hash(x0, y0)) * sx;
    const bottom = hash(x0, y0 + 1) + (hash(x0 + 1, y0 + 1) - hash(x0, y0 + 1)) * sx;
    return top + (bottom - top) * sy;
  }
  function fractalNoise(x, y) {
    return (valueNoise(x, y) * 4 + valueNoise(x * 2.1 + 7, y * 2.1 + 3) * 2 + valueNoise(x * 4.3 + 13, y * 4.3 + 11)) / 7;
  }
  function glyphIndex(column, row, tick) {
    const digit = hash(column * 7 + tick * 13, row * 11 + tick * 3) < RIPPLE.digitRatio;
    const pick = hash(column * 131 + tick, row * 197 + tick * 7);
    return digit ? M.floor(pick * DIGITS.length) : DIGITS.length + M.floor(pick * LETTERS.length);
  }
  function smooth(value) {
    const clamped = M.max(0, M.min(1, value));
    return clamped * clamped * (3 - 2 * clamped);
  }
  function cloudClear(x, y) {
    const noise = fractalNoise(x / RIPPLE.cloudScale, y / RIPPLE.cloudScale);
    const threshold = 0.5 + (RIPPLE.cloudCoverage - 0.5) * COVERAGE_TO_THRESHOLD;
    const cloud = smooth((noise - threshold + RIPPLE.cloudSoftness) / (2 * RIPPLE.cloudSoftness));
    return 0.22 + 0.78 * cloud;
  }
  function patchClear(x, y) {
    const noise = fractalNoise(x / RIPPLE.patchScale + 31, y / RIPPLE.patchScale + 17);
    return RIPPLE.patchFloor + (1 - RIPPLE.patchFloor) * smooth((noise - 0.35) / 0.3);
  }
  const GLYPH_SPECTRA_DARK = {
    0: SPECTRUM,
    1: [[148, 74, 52], [217, 119, 87], [238, 155, 122], [246, 189, 96]],
    2: [[27, 73, 178], [49, 134, 255], [92, 198, 252], [140, 224, 255]],
    3: [[91, 33, 182], [139, 92, 246], [165, 138, 248], [221, 214, 254]],
    4: [[146, 64, 14], [217, 119, 6], [242, 184, 75], [253, 230, 138]],
    5: [[100, 116, 139], [148, 163, 184], [203, 213, 225], [241, 245, 249]],
  };
  const GLYPH_SPECTRA_LIGHT = {
    0: SPECTRUM_LIGHT,
    1: [[154, 52, 18], [194, 89, 52], [217, 119, 87], [217, 119, 6]],
    2: [[29, 78, 216], [37, 99, 235], [2, 132, 199], [56, 189, 248]],
    3: [[76, 29, 149], [109, 40, 217], [124, 58, 237], [147, 51, 234]],
    4: [[120, 53, 15], [180, 83, 9], [217, 119, 6], [234, 88, 12]],
    5: [[30, 41, 59], [51, 65, 85], [71, 85, 105], [100, 116, 139]],
  };
  function spectrumRgb(t, out, dark = true, spectrumCode = 0) {
    const bank = dark === false ? GLYPH_SPECTRA_LIGHT : GLYPH_SPECTRA_DARK;
    const stops = bank[spectrumCode] || (dark === false ? SPECTRUM_LIGHT : SPECTRUM);
    let f = (t - M.floor(t)) * 4;
    const i = M.min(3, M.floor(f));
    f -= i;
    const a = stops[i];
    const b = stops[(i + 1) & 3];
    out[0] = a[0] + (b[0] - a[0]) * f;
    out[1] = a[1] + (b[1] - a[1]) * f;
    out[2] = a[2] + (b[2] - a[2]) * f;
    return out;
  }
  const HORIZON_SPECTRUM = [[15, 23, 58], [49, 134, 255], [92, 198, 252], [187, 226, 255]];
  const NEBULA_PHASES = [0.35, 2.45, 4.55], NEBULA_ANGLES = [2.85, 0.52, 4.62], NEBULA_HUES = [0.04, 0.54, 0.80];
  function computeNebulaLobes(seconds, width, height, still, out) {
    const t = still ? 2.4 : seconds;
    const w = M.max(1, width);
    const h = M.max(1, height);
    const diag = M.sqrt(w * w + h * h);
    const periods = RIPPLE.nebulaPeriods || [8.4, 10.8, 12.8];
    for (let i = 0; i < 3; i++) {
      const period = M.max(1, Number(periods[i]) || 10);
      const rawSin = 0.5 + 0.5 * M.sin((TAU * t) / period + NEBULA_PHASES[i]);
      const env = rawSin * rawSin * (3 - 2 * rawSin);
      const strength = still ? 0.28 : 0.04 + 0.96 * M.pow(env, 1.3);
      const dir = i === 1 ? -1 : 1;
      const ang = NEBULA_ANGLES[i] + 0.52 * M.sin(t * (0.13 + i * 0.023) + i * 1.7) + dir * t * (0.045 + i * 0.006);
      const ringR = 0.34 + 0.045 * M.cos(t * (0.11 + i * 0.019) + i * 1.1);
      const lobe = out[i];
      lobe.x = (0.5 + ringR * 1.06 * M.cos(ang)) * w;
      lobe.y = (0.5 + ringR * 0.92 * M.sin(ang)) * h;
      lobe.radius = diag * (0.29 + 0.06 * strength);
      lobe.strength = strength;
      const hue = NEBULA_HUES[i] + 0.14 * M.sin(t * 0.09 + i * 2.1);
      lobe.hue = hue - M.floor(hue);
    }
    return out;
  }
  function clampDim(n) { return n > 0 && Number.isFinite(n) ? M.floor(n) : 0; }
  function createWaveField(columns, rows, random = M.random) {
    columns = clampDim(columns);
    rows = clampDim(rows);
    const cells = columns * rows;
    const height = new Float32Array(cells);
    const velocity = new Float32Array(cells);
    const speedSquared = new Float32Array(cells);
    const speedFactor = new Float32Array(cells);
    const damping = new Float32Array(cells);
    const seed = random() * 1000;
    const { cellWidth, cellHeight } = RIPPLE;
    const widthSquared = cellWidth * cellWidth;
    const heightSquared = cellHeight * cellHeight;
    const invW2 = 1 / widthSquared;
    const invH2 = 1 / heightSquared;
    const loadDecay = M.exp(-WAVE_STEP / RIPPLE.injectLoadDecay);
    const wakeLoadDecay = M.exp(-WAVE_STEP / 0.2);
    const knee = RIPPLE.heightKnee;
    const span = M.max(0.01, RIPPLE.heightCap - RIPPLE.heightKnee);
    const sources = [];
    let moving = false;
    let behind = 0;
    let load = 0;
    let wakeLoad = 0;
    let baseSpeedPrimed = false;
    let actC0 = columns;
    let actC1 = -1;
    let actR0 = rows, actR1 = -1, rExp = new Float64Array(32), cExp = new Float64Array(64);
    const setCell = (cell, col, row, noise) => {
      speedFactor[cell] = M.min(1.4, M.max(0.3, 1 + RIPPLE.turbulence * (noise - 0.5) * 3.2));
      const edge = M.min(col, row, columns - 1 - col, rows - 1 - row);
      const border = M.max(0, 1 - edge / RIPPLE.borderCells);
      damping[cell] = RIPPLE.damping + border * border * 12;
    };
    if (columns >= 32 && rows >= 16) {
      const gCols = M.ceil(columns / 2) + 1;
      const gRows = M.ceil(rows / 2) + 1;
      const coarse = new Float32Array(gCols * gRows);
      for (let gr = 0; gr < gRows; gr++) {
        const r = M.min(rows - 1, gr * 2);
        const ny = (r * cellHeight) / RIPPLE.turbulenceScale + seed;
        for (let gc = 0; gc < gCols; gc++) {
          const c = M.min(columns - 1, gc * 2);
          coarse[gr * gCols + gc] = fractalNoise((c * cellWidth) / RIPPLE.turbulenceScale + seed, ny);
        }
      }
      for (let row = 0; row < rows; row++) {
        const gr = row >> 1;
        const ty = (row & 1) * 0.5;
        const rowOff0 = gr * gCols;
        const rowOff1 = M.min(gRows - 1, gr + 1) * gCols;
        for (let column = 0; column < columns; column++) {
          const gc = column >> 1;
          const gc1 = M.min(gCols - 1, gc + 1);
          const tx = (column & 1) * 0.5;
          const n0 = coarse[rowOff0 + gc] + (coarse[rowOff0 + gc1] - coarse[rowOff0 + gc]) * tx;
          const n1 = coarse[rowOff1 + gc] + (coarse[rowOff1 + gc1] - coarse[rowOff1 + gc]) * tx;
          setCell(row * columns + column, column, row, n0 + (n1 - n0) * ty);
        }
      }
    } else {
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          setCell(
            row * columns + column,
            column,
            row,
            fractalNoise((column * cellWidth) / RIPPLE.turbulenceScale + seed, (row * cellHeight) / RIPPLE.turbulenceScale + seed)
          );
        }
      }
    }
    function primeFarBaseline() {
      if (baseSpeedPrimed) return;
      const far = RIPPLE.speedFar;
      for (let i = 0; i < cells; i++) {
        const s = far * speedFactor[i];
        const sq = s * s;
        if (sq > speedSquared[i]) speedSquared[i] = sq;
      }
      baseSpeedPrimed = true;
    }
    function boostSpeeds(column, row, reachPx, boost, falloff) {
      primeFarBaseline();
      const maxSq = reachPx * reachPx, rC = M.ceil(reachPx / cellWidth), rR = M.ceil(reachPx / cellHeight);
      const r0 = M.max(0, row - rR), r1 = M.min(rows - 1, row + rR), c0 = M.max(0, column - rC), c1 = M.min(columns - 1, column + rC);
      for (let r = r0; r <= r1; r++) {
        const dy = (r - row) * cellHeight, dy2 = dy * dy, rB = r * columns;
        for (let c = c0; c <= c1; c++) {
          const dx = (c - column) * cellWidth, d2 = dx * dx + dy2;
          if (d2 > maxSq) continue;
          const cell = rB + c, sp = (RIPPLE.speedFar + boost * M.exp(-M.sqrt(d2) / falloff)) * speedFactor[cell], sq = sp * sp;
          if (sq > speedSquared[cell]) speedSquared[cell] = sq;
        }
      }
    }
    const raiseSpeeds = (c, r) => boostSpeeds(c, r, RIPPLE.speedFalloff * 4.6, RIPPLE.speedNear - RIPPLE.speedFar, RIPPLE.speedFalloff);
    const raiseWakeSpeeds = (c, r, sn) => boostSpeeds(c, r, RIPPLE.speedFalloff * 0.65, (RIPPLE.speedNear - RIPPLE.speedFar) * (0.14 + 0.14 * sn), RIPPLE.speedFalloff * 0.55);
    const softGain = (k, ld) => { const n = 1 + ld; return M.tanh(k * n) / (M.tanh(k) * n); };
    const injectGain = () => softGain(RIPPLE.injectSoftness, load);
    const skimmerGain = () => softGain(0.85, wakeLoad);
    function drive() {
      let keep = 0;
      for (let s = 0; s < sources.length; s++) {
        const source = sources[s];
        if (source.delay > 0) {
          source.delay -= WAVE_STEP;
          sources[keep++] = source;
          continue;
        }
        const freq = source.frequency || RIPPLE.sourceFrequency;
        const envelope = M.sin((M.PI * source.time) / source.duration);
        const rate = M.cos(TAU * freq * source.time) * TAU * RIPPLE.sourceFrequency;
        const radius = RIPPLE.sourceRadius * source.radiusScale;
        const inv2r2 = 1 / (2 * radius * radius);
        const gain = RIPPLE.sourceAmplitude * source.amplitudeScale * envelope * rate * WAVE_STEP;
        const reachColumns = M.ceil((radius * 3) / cellWidth);
        const reachRows = M.ceil((radius * 3) / cellHeight);
        const r0 = M.max(0, source.row - reachRows);
        const r1 = M.min(rows - 1, source.row + reachRows);
        const c0 = M.max(0, source.column - reachColumns);
        const c1 = M.min(columns - 1, source.column + reachColumns);
        if (r0 < actR0) actR0 = r0;
        if (r1 > actR1) actR1 = r1;
        if (c0 < actC0) actC0 = c0;
        if (c1 > actC1) actC1 = c1;
        const rL = r1 - r0 + 1, cL = c1 - c0 + 1;
        if (rL > rExp.length) rExp = new Float64Array(rL);
        if (cL > cExp.length) cExp = new Float64Array(cL);
        for (let r = r0; r <= r1; r++) { const dy = (r - source.row) * cellHeight; rExp[r - r0] = M.exp(-(dy * dy) * inv2r2); }
        for (let c = c0; c <= c1; c++) { const dx = (c - source.column) * cellWidth; cExp[c - c0] = M.exp(-(dx * dx) * inv2r2); }
        for (let r = r0; r <= r1; r++) {
          const rG = gain * rExp[r - r0], rB = r * columns;
          for (let c = c0; c <= c1; c++) {
            const i = rB + c; let v = height[i] + rG * cExp[c - c0], av = v < 0 ? -v : v;
            if (av > knee) v = (v < 0 ? -1 : 1) * (knee + span * fTanh((av - knee) / span));
            height[i] = v;
          }
        }
        source.time += WAVE_STEP;
        if (source.time < source.duration) sources[keep++] = source;
      }
      sources.length = keep;
    }
    function step() {
      let peak = 0;
      if (actC0 <= actC1 && actR0 <= actR1) {
        const rStart = M.max(0, actR0 - 1);
        const rEnd = M.min(rows - 1, actR1 + 1);
        const cStart = M.max(0, actC0 - 1);
        const cEnd = M.min(columns - 1, actC1 + 1);
        const decayMul = 1 - 0.35 * WAVE_STEP;
        for (let r = rStart; r <= rEnd; r++) {
          const rowBase = r * columns;
          const hasAbove = r > 0;
          const hasBelow = r < rows - 1;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = rowBase + c;
            const here = height[cell];
            const left = c > 0 ? height[cell - 1] : here;
            const right = c < columns - 1 ? height[cell + 1] : here;
            const above = hasAbove ? height[cell - columns] : here;
            const below = hasBelow ? height[cell + columns] : here;
            const laplacian = (left + right - 2 * here) * invW2 + (above + below - 2 * here) * invH2;
            velocity[cell] += (speedSquared[cell] * laplacian - damping[cell] * velocity[cell]) * WAVE_STEP;
          }
        }
        let nC0 = columns;
        let nC1 = -1;
        let nR0 = rows;
        let nR1 = -1;
        for (let r = rStart; r <= rEnd; r++) {
          const rowBase = r * columns;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = rowBase + c;
            const vel = velocity[cell];
            let h = (height[cell] + vel * WAVE_STEP) * decayMul;
            const a = h < 0 ? -h : h;
            const av = vel < 0 ? -vel : vel;
            if (a > peak) peak = a;
            if (a > 1e-5 || av > 5e-5) {
              height[cell] = h;
              if (c < nC0) nC0 = c;
              if (c > nC1) nC1 = c;
              if (r < nR0) nR0 = r;
              if (r > nR1) nR1 = r;
            } else if (h !== 0 || vel !== 0) {
              height[cell] = 0;
              velocity[cell] = 0;
            }
          }
        }
        actC0 = nC0;
        actC1 = nC1;
        actR0 = nR0;
        actR1 = nR1;
      }
      drive();
      if (peak === 0 && actC0 <= actC1) {
        for (let r = actR0; r <= actR1; r++) {
          const rowBase = r * columns;
          for (let c = actC0; c <= actC1; c++) {
            const a = M.abs(height[rowBase + c]);
            if (a > peak) peak = a;
          }
        }
      }
      load *= loadDecay;
      wakeLoad *= wakeLoadDecay;
      moving = sources.length > 0 || peak > REST_HEIGHT;
      if (!moving) {
        if (actC0 <= actC1 && actR0 <= actR1) {
          for (let r = actR0; r <= actR1; r++) {
            const s = r * columns + actC0;
            const e = r * columns + actC1 + 1;
            height.fill(0, s, e);
            velocity.fill(0, s, e);
          }
        } else {
          height.fill(0);
          velocity.fill(0);
        }
        speedSquared.fill(0);
        load = 0;
        wakeLoad = 0;
        baseSpeedPrimed = false;
        actC0 = columns;
        actC1 = -1;
        actR0 = rows;
        actR1 = -1;
      }
    }
    return {
      height,
      active: () => moving,
      disturb(column, row, opts) {
        if (columns <= 0 || rows <= 0) return;
        if (!Number.isFinite(column) || !Number.isFinite(row)) return;
        const c = M.max(0, M.min(columns - 1, M.floor(column)));
        const r = M.max(0, M.min(rows - 1, M.floor(row)));
        const o = opts && typeof opts === 'object' ? opts : null;
        if (o?.wake) {
          raiseWakeSpeeds(c, r, Number.isFinite(o.speedNorm) ? M.max(0, M.min(1, o.speedNorm)) : 0.5);
        } else {
          raiseSpeeds(c, r);
        }
        const nP = (v, fb) => (Number.isFinite(v) && v > 0 ? v : fb);
        const nZ = (v, fb) => (Number.isFinite(v) ? M.max(0, v) : fb);
        const duration = nP(o?.duration, (2 + M.floor(random() * 2)) / RIPPLE.sourceFrequency);
        const radiusScale = nP(o?.radiusScale, 0.78 + random() * 0.92);
        const baseAmp = nZ(o?.amplitudeScale, 0.78 + random() * 0.72);
        const frequency = nP(o?.frequency, RIPPLE.sourceFrequency);
        const loadWeight = nZ(o?.loadWeight, 1);
        const delay = nP(o?.delay, 0);
        sources.push({
          column: c,
          row: r,
          time: 0,
          delay,
          duration,
          radiusScale,
          amplitudeScale: baseAmp * injectGain(),
          frequency,
          skimmer: false,
        });
        load += loadWeight;
        moving = true;
      },
      skimmer(column, row, speedNorm = 0.5) {
        if (columns <= 0 || rows <= 0) return;
        if (!Number.isFinite(column) || !Number.isFinite(row)) return;
        const c = M.max(0, M.min(columns - 1, M.floor(column)));
        const r = M.max(0, M.min(rows - 1, M.floor(row)));
        const s = Number.isFinite(Number(speedNorm)) ? M.max(0, M.min(1, Number(speedNorm))) : 0.5;
        raiseWakeSpeeds(c, r, s);
        const amp = (0.048 + 0.088 * s) * skimmerGain();
        const last = sources.length > 0 ? sources[sources.length - 1] : null;
        if (last && last.skimmer && M.abs(last.column - c) <= 2 && M.abs(last.row - r) <= 2 && last.time < 0.036) {
          last.column = c;
          last.row = r;
          last.amplitudeScale = M.min(0.145, M.max(last.amplitudeScale, amp));
          moving = true;
          return;
        }
        if (sources.length >= 24) {
          const dropIdx = sources.findIndex((src) => src.skimmer);
          if (dropIdx >= 0) sources.splice(dropIdx, 1);
        }
        const duration = 0.105;
        sources.push({
          column: c,
          row: r,
          time: 0,
          duration,
          radiusScale: 0.52,
          amplitudeScale: amp,
          frequency: 1.5 / duration,
          skimmer: true,
        });
        wakeLoad = M.min(2.4, wakeLoad + 0.28);
        moving = true;
      },
      advance(s, m = 0) { const d = M.min(s, MAX_ADVANCE); behind = m > 0 ? M.min(behind + d, MAX_ADVANCE * 2) : behind + d; let n = 0; while (behind >= WAVE_STEP && (!(m > 0) || n < m)) { step(); behind -= WAVE_STEP; n += 1; } },
    };
  }
  function parseCssColorToRgb(cssColor) {
    const s = String(cssColor || '').trim();
    if (!s) return null;
    if (s[0] === '#') {
      const hex = s.slice(1);
      if (hex.length === 3) {
        return [parseInt(hex[0] + hex[0], 16), parseInt(hex[1] + hex[1], 16), parseInt(hex[2] + hex[2], 16)];
      }
      if (hex.length >= 6) {
        return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
      }
    }
    const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
    if (m) return [M.round(Number(m[1])), M.round(Number(m[2])), M.round(Number(m[3]))];
    return null;
  }
  const VERTEX_SHADER = `#version 300 es
void main() {
vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform sampler2D cells;
uniform sampler2D atlas;
uniform highp vec2 size;
uniform vec2 grid;
uniform highp vec2 cellPixels;
uniform highp vec2 atlasCell;
uniform float glyphCount;
uniform vec3 ink;
uniform vec3 wave;
uniform highp vec4 aura;
uniform vec4 optics;
uniform float auraLift;
uniform float auraPhase;
uniform float lightMode;
uniform highp vec4 neb0;
uniform highp vec4 neb1;
uniform highp vec4 neb2;
uniform vec4 nebOpt;
uniform float nebulaLift;
uniform float spectrumMode;
uniform vec3 uSpec0;
uniform vec3 uSpec1;
uniform vec3 uSpec2;
uniform vec3 uSpec3;
uniform highp vec4 uIdleParams;
uniform highp vec4 uIdleMetrics;
out vec4 color;
vec3 spectrum(float t) {
float f = fract(t) * 4.0;
vec3 a = mix(uSpec0, uSpec1, clamp(f, 0.0, 1.0));
vec3 b = mix(a, uSpec2, clamp(f - 1.0, 0.0, 1.0));
vec3 c = mix(b, uSpec3, clamp(f - 2.0, 0.0, 1.0));
return mix(c, uSpec0, clamp(f - 3.0, 0.0, 1.0));
}
float fastAtan2Turns(vec2 v) {
float ax = abs(v.x), ay = abs(v.y);
float mn = min(ax, ay), mx = max(ax, ay) + 1e-6;
float a = mn / mx;
float s = a * a;
float r = ((-0.04649647 * s + 0.15931422) * s - 0.32762276) * s * a + a;
if (ay > ax) r = 1.5707963 - r;
if (v.x < 0.0) r = 3.1415927 - r;
if (v.y < 0.0) r = -r;
return r * 0.15915494;
}
float hash2Gpu(highp vec2 p) {
highp vec2 q = fract(p * vec2(0.1031, 0.1030));
q += dot(q, q.yx + 33.33);
return fract((q.x + q.y) * q.x);
}
float vNoiseGpu(highp vec2 p) {
highp vec2 i = floor(p);
vec2 f = fract(p);
vec2 u = f * f * (3.0 - 2.0 * f);
return mix(mix(hash2Gpu(i), hash2Gpu(i + vec2(1.0, 0.0)), u.x),
mix(hash2Gpu(i + vec2(0.0, 1.0)), hash2Gpu(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fNoiseGpu(highp vec2 p) {
return (vNoiseGpu(p) * 4.0 + vNoiseGpu(p * 2.1 + vec2(7.0, 3.0)) * 2.0 + vNoiseGpu(p * 4.3 + vec2(13.0, 11.0))) * (1.0 / 7.0);
}
void main() {
highp vec2 position = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
highp vec2 cell = min(floor(position / cellPixels), grid - 1.0);
vec4 data = texelFetch(cells, ivec2(cell), 0);
if (data.g <= 0.0) { color = vec4(0.0); return; }
highp vec2 local = position - cell * cellPixels;
float glyph = floor(data.r * 255.0 + 0.5);
highp vec2 inAtlas = vec2(glyph * atlasCell.x + local.x * atlasCell.x / cellPixels.x, local.y * atlasCell.y / cellPixels.y);
float coverage = texture(atlas, inAtlas / vec2(glyphCount * atlasCell.x, atlasCell.y)).a;
if (coverage <= 0.001) { color = vec4(0.0); return; }
vec3 rgb = mix(ink, wave, data.b);
float alpha = data.g;
if (uIdleParams.w > 0.5 && data.b <= 0.001) {
highp vec2 cssPos = (cell + 0.5) * uIdleMetrics.xy;
float cNoise = fNoiseGpu(vec2((cssPos.x + uIdleParams.x) * uIdleMetrics.z, cssPos.y * uIdleMetrics.z));
float cCloud = 0.22 + 0.78 * smoothstep(0.595, 0.795, cNoise);
float bPhase = fNoiseGpu(cssPos * uIdleMetrics.w + vec2(53.0, 71.0)) * 10.681415;
float breath = 1.0 - 0.12 * (1.0 + uIdleParams.y * cos(bPhase) + uIdleParams.z * sin(bPhase));
alpha *= cCloud * breath;
if (alpha < 0.01) { color = vec4(0.0); return; }
}
float packed = floor(data.a * 255.0 + 0.5);
float level = floor(packed / 32.0);
float prismAmt = level / 7.0;
float hue = (packed - level * 32.0) / 32.0;
float wAura = 0.0;
vec3 auraRgb = uSpec0;
if (aura.w > 0.001) {
vec2 rel = position - aura.xy;
float ar = max(1.0, aura.z);
if (abs(rel.x) < ar && abs(rel.y) < ar) {
float d2 = dot(rel, rel);
if (d2 < ar * ar) {
float invD = inversesqrt(max(d2, 1e-6));
float rNorm = (d2 * invD) / ar;
float u = 1.0 - rNorm;
float s = u * u * (3.0 - 2.0 * u);
wAura = s * (0.35 + 0.65 * s);
float ang = fastAtan2Turns(rel) + 0.5;
auraRgb = spectrum(ang - rNorm * 0.45 + auraPhase);
}
}
}
float wNeb = 0.0;
vec3 nebAcc = vec3(0.0);
for (int i = 0; i < 3; i++) {
vec4 nb = i == 0 ? neb0 : (i == 1 ? neb1 : neb2);
float nh = i == 0 ? nebOpt.x : (i == 1 ? nebOpt.y : nebOpt.z);
if (nb.w > 0.001) {
vec2 nr = position - nb.xy;
float rad = max(1.0, nb.z);
if (abs(nr.x) < rad && abs(nr.y) < rad) {
float nd2 = dot(nr, nr);
if (nd2 < rad * rad) {
float invNd = inversesqrt(max(nd2, 1e-6));
float rn = (nd2 * invNd) / rad;
float u = 1.0 - rn;
float s = u * u * (3.0 - 2.0 * u);
float wi = s * (0.30 + 0.70 * s) * nb.w;
float nang = fastAtan2Turns(nr);
wNeb += wi;
nebAcc += spectrum(nh + nang * 0.22 - rn * 0.26) * wi;
}
}
}
}
vec3 nebRgb = wNeb > 0.0001 ? nebAcc / wNeb : uSpec0;
float wNebC = min(1.0, wNeb);
float nebT = wNebC * nebOpt.w;
float auraT = wAura * optics.x * aura.w;
float prismT = prismAmt * optics.y * optics.w * (0.88 + 0.12 * wAura);
float total = auraT + prismT + nebT;
if (lightMode > 0.5) {
alpha = min(0.88, alpha * (1.0 + (auraLift + 0.72) * wAura * aura.w + prismT * 0.62 + nebulaLift * 0.66 * wNebC));
} else if (wAura > 0.0 || wNebC > 0.0) {
alpha = min(1.0, alpha * (1.0 + auraLift * wAura * aura.w + nebulaLift * wNebC));
}
if (total > 0.0001) {
float capped = min(optics.z, total);
float mixAmt = mix(capped, min(0.96, capped * 1.36), lightMode);
vec3 tintRgb = (auraRgb * auraT + spectrum(hue) * prismT + nebRgb * nebT) / total;
rgb = mix(rgb, tintRgb, mixAmt);
}
float a = alpha * coverage;
color = vec4(rgb * a, a);
}`;
  function getGlyphSpectrumStops(dark, specCode) {
    const bank = dark === false ? GLYPH_SPECTRA_LIGHT : GLYPH_SPECTRA_DARK;
    return bank[specCode] || (dark === false ? SPECTRUM_LIGHT : SPECTRUM);
  }
  function readAura(palette) {
    const cfg = palette.aura && palette.aura.active ? palette.aura : null;
    return {
      x: cfg ? Number(cfg.x || 0) : 0,
      y: cfg ? Number(cfg.y || 0) : 0,
      radius: cfg ? M.max(1, Number(cfg.radius || 230)) : 230,
      strength: cfg ? M.max(0, M.min(1, Number(cfg.strength ?? 1))) : 0,
    };
  }
  function packFieldDrawParams(pal, rd) {
    const amb = clampFinite(pal.ambientIntensity, 1, 0, 1), sc = Number(pal.spectrumCode ?? 0);
    const st = getGlyphSpectrumStops(pal.dark, sc), au = pal.aura?.active ? pal.aura : null;
    const neb = pal.nebula, nL = pal.nebulaLiftScale ?? 1;
    const mkN = (b) => (b ? [b.x * rd, b.y * rd, b.radius * rd, b.strength * amb] : [0, 0, 1, 0]);
    const n255 = (c) => [c[0] / 255, c[1] / 255, c[2] / 255];
    return {
      font: pal.fontFamily || 'monospace', dpr: rd, lightMode: pal.dark === false ? 1 : 0, ink: n255(pal.ink), wave: n255(pal.wave),
      aura: au ? [Number(au.x || 0) * rd, Number(au.y || 0) * rd, M.max(1, Number(au.radius || 230)) * rd, clampFinite(au.strength, 1, 0, 1) * amb] : [0, 0, 230 * rd, 0],
      optics: [RIPPLE.auraTint * (sc === 5 ? 0.55 : 1), RIPPLE.prismTint * (sc === 5 ? 0.45 : 1), RIPPLE.prismCap, pal.prismStrength],
      auraLift: RIPPLE.auraLift * amb * (pal.auraLiftScale ?? 1), auraPhase: pal.auraPhase || 0,
      sp0: n255(st[0]), sp1: n255(st[1]), sp2: n255(st[2]), sp3: n255(st[3]),
      idle: [pal.cloudDriftPx || 0, pal.breathSinW || 0, pal.breathCosW ?? 1, 1],
      n0: mkN(neb?.[0]), n1: mkN(neb?.[1]), n2: mkN(neb?.[2]),
      nOpt: [neb?.[0]?.hue || 0, neb?.[1]?.hue || 0, neb?.[2]?.hue || 0, RIPPLE.nebulaTint * amb * (sc === 5 ? 0.45 : 1) * (0.35 + 0.65 * nL)],
      nLift: RIPPLE.nebulaLift * amb * nL,
    };
  }
  function linkGlProgram(gl, vsSrc, fsSrc, uniformNames) {
    const comp = (t, s) => {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { const l = gl.getShaderInfoLog(sh) || 'shader err'; gl.deleteShader?.(sh); throw new Error(l); }
      return sh;
    };
    const vs = comp(gl.VERTEX_SHADER, vsSrc), fs = comp(gl.FRAGMENT_SHADER, fsSrc), prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    gl.deleteShader?.(vs); gl.deleteShader?.(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link err');
    gl.useProgram(prog);
    const u = {};
    for (const n of uniformNames) u[n] = gl.getUniformLocation(prog, n);
    return { prog, u };
  }
  function createWebGL2Renderer(canvas, columns, rows) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl || gl.isContextLost?.()) return null;
    const atlasCanvas = canvas.ownerDocument.createElement('canvas'), atlasContext = atlasCanvas.getContext('2d');
    if (!atlasContext) return null;
    let cols = columns, rowsN = rows, data = new Uint8Array(cols * rowsN * 4);
    let program, cellTexture, atlasTexture, uniforms, atlasKey = '';
    const createTex = (unit, filter) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    };
    const allocCellTex = () => { if (cellTexture) gl.deleteTexture(cellTexture); cellTexture = createTex(0, gl.NEAREST); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, cols, rowsN); };
    const free = () => { if (program) gl.deleteProgram(program); if (cellTexture) gl.deleteTexture(cellTexture); if (atlasTexture) gl.deleteTexture(atlasTexture); program = cellTexture = atlasTexture = null; };
    function build() {
      free();
      const built = linkGlProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER, 'cells,atlas,size,grid,cellPixels,atlasCell,glyphCount,ink,wave,aura,optics,auraLift,auraPhase,lightMode,neb0,neb1,neb2,nebOpt,nebulaLift,uSpec0,uSpec1,uSpec2,uSpec3,uIdleParams,uIdleMetrics'.split(','));
      program = built.prog; uniforms = built.u;
      allocCellTex(); atlasTexture = createTex(1, gl.LINEAR);
      gl.uniform1i(uniforms.cells, 0); gl.uniform1i(uniforms.atlas, 1);
      if (uniforms.uIdleMetrics) gl.uniform4f(uniforms.uIdleMetrics, RIPPLE.cellWidth, RIPPLE.cellHeight, 1 / RIPPLE.cloudScale, 1 / RIPPLE.breathScale);
      atlasKey = '';
    }
    function buildAtlas(font, dpr) {
      const key = font + '|' + dpr;
      if (key === atlasKey) return;
      const w = M.ceil(RIPPLE.cellWidth * dpr), h = M.ceil(RIPPLE.cellHeight * dpr);
      atlasCanvas.width = w * GLYPHS.length; atlasCanvas.height = h;
      atlasContext.setTransform(w / RIPPLE.cellWidth, 0, 0, h / RIPPLE.cellHeight, 0, 0);
      atlasContext.clearRect(0, 0, RIPPLE.cellWidth * GLYPHS.length, RIPPLE.cellHeight);
      atlasContext.font = `${RIPPLE.fontSize}px ${font}`; atlasContext.textBaseline = 'middle'; atlasContext.textAlign = 'center'; atlasContext.fillStyle = '#fff';
      for (let i = 0; i < GLYPHS.length; i++) atlasContext.fillText(GLYPHS[i], i * RIPPLE.cellWidth + RIPPLE.cellWidth / 2, RIPPLE.cellHeight / 2);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.uniform2f(uniforms.atlasCell, w, h); gl.uniform1f(uniforms.glyphCount, GLYPHS.length);
      atlasKey = key;
    }
    try { build(); } catch { try { free(); } catch {} return null; }
    const u3 = (l, v) => { if (l) gl.uniform3f(l, v[0], v[1], v[2]); }, u4 = (l, v) => { if (l) gl.uniform4f(l, v[0], v[1], v[2], v[3]); };
    const api = {
      mode: 'webgl2', gpuIdleMod: true, data, build,
      resize(nc, nr) {
        if (!program || gl.isContextLost?.() || nc <= 0 || nr <= 0) return false;
        cols = nc; rowsN = nr; data = new Uint8Array(cols * rowsN * 4); api.data = data; allocCellTex(); return true;
      },
      isContextLost: () => Boolean(gl.isContextLost?.()),
      draw(palette, dpr, uploadCells = true) {
        if (!program || gl.isContextLost?.()) return;
        const p = packFieldDrawParams(palette, dpr);
        buildAtlas(p.font, dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.size, canvas.width, canvas.height);
        gl.uniform2f(uniforms.grid, cols, rowsN);
        gl.uniform2f(uniforms.cellPixels, RIPPLE.cellWidth * dpr, RIPPLE.cellHeight * dpr);
        u3(uniforms.ink, p.ink); u3(uniforms.wave, p.wave);
        u4(uniforms.aura, p.aura); u4(uniforms.optics, p.optics);
        gl.uniform1f(uniforms.auraLift, p.auraLift); gl.uniform1f(uniforms.auraPhase, p.auraPhase); gl.uniform1f(uniforms.lightMode, p.lightMode);
        u3(uniforms.uSpec0, p.sp0); u3(uniforms.uSpec1, p.sp1); u3(uniforms.uSpec2, p.sp2); u3(uniforms.uSpec3, p.sp3);
        u4(uniforms.uIdleParams, p.idle); u4(uniforms.neb0, p.n0); u4(uniforms.neb1, p.n1); u4(uniforms.neb2, p.n2);
        u4(uniforms.nebOpt, p.nOpt); gl.uniform1f(uniforms.nebulaLift, p.nLift);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cellTexture);
        if (uploadCells !== false) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rowsN, gl.RGBA, gl.UNSIGNED_BYTE, data);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose(keep) { free(); if (!keep) try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {} },
    };
    return api;
  }
  const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  function create2DRenderer(canvas, columns, rows) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const doc = canvas.ownerDocument;
    const atlas = doc && doc.createElement ? doc.createElement('canvas') : null;
    const atlasCtx = atlas ? atlas.getContext('2d', { willReadFrequently: true }) : null;
    if (!atlasCtx) return null;
    let cols = columns, rowsN = rows, data = new Uint8Array(cols * rowsN * 4);
    const auraTintRgb = [0, 0, 0], prismTintRgb = [0, 0, 0], nebSampleRgb = [0, 0, 0];
    const nebLobeScaled = [
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
    ];
    let mask = null, atlasKey = '', gw = 1, gh = 1, image = null, pixels = null;
    function buildAtlas(font, dpr) {
      const key = font + '|' + dpr;
      if (key === atlasKey && mask) return;
      const { cellWidth, cellHeight } = RIPPLE;
      gw = M.max(1, M.ceil(cellWidth * dpr));
      gh = M.max(1, M.ceil(cellHeight * dpr));
      atlas.width = gw * GLYPHS.length;
      atlas.height = gh;
      atlasCtx.setTransform(gw / cellWidth, 0, 0, gh / cellHeight, 0, 0);
      atlasCtx.clearRect(0, 0, cellWidth * GLYPHS.length, cellHeight);
      atlasCtx.font = `${RIPPLE.fontSize}px ${font}`;
      atlasCtx.textBaseline = 'middle';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillStyle = '#fff';
      for (let i = 0; i < GLYPHS.length; i++) {
        atlasCtx.fillText(GLYPHS[i], i * cellWidth + cellWidth / 2, cellHeight / 2);
      }
      const src = atlasCtx.getImageData(0, 0, atlas.width, gh).data;
      const stride = atlas.width;
      mask = new Uint8Array(GLYPHS.length * gw * gh);
      for (let g = 0; g < GLYPHS.length; g++) {
        for (let y = 0; y < gh; y++) {
          for (let x = 0; x < gw; x++) {
            mask[(g * gh + y) * gw + x] = src[(y * stride + g * gw + x) * 4 + 3];
          }
        }
      }
      atlasKey = key;
    }
    function ensureImage() {
      if (!image || image.width !== canvas.width || image.height !== canvas.height) {
        image = ctx.createImageData(M.max(1, canvas.width), M.max(1, canvas.height));
        pixels = new Uint32Array(image.data.buffer);
      }
    }
    const api2d = {
      mode: '2d',
      data,
      build() { atlasKey = ''; },
      resize(nc, nr) {
        if (nc <= 0 || nr <= 0) return false;
        cols = nc; rowsN = nr;
        data = new Uint8Array(cols * rowsN * 4);
        api2d.data = data;
        return true;
      },
      draw(palette, dpr) {
        buildAtlas(palette.fontFamily, dpr);
        ensureImage();
        pixels.fill(0);
        const W = image.width;
        const H = image.height;
        const ink = palette.ink;
        const wave = palette.wave;
        const isLight = palette.dark === false;
        const amb = Number.isFinite(Number(palette.ambientIntensity)) ? M.max(0, M.min(1, Number(palette.ambientIntensity))) : 1;
        const specCode = Number(palette.spectrumCode ?? 0);
        const aura = readAura(palette);
        const auraStrength = aura.strength * amb;
        const auraOn = auraStrength > 0.001;
        const auraPhase = palette.auraPhase || 0;
        const ax = aura.x * dpr;
        const ay = aura.y * dpr;
        const ar = aura.radius * dpr;
        const ar2 = ar * ar;
        const nebSrc = amb > 0.001 ? palette.nebula : null;
        let nebActiveCount = 0;
        for (let i = 0; i < 3; i++) {
          const srcLobe = nebSrc && nebSrc[i];
          const dstLobe = nebLobeScaled[i];
          if (srcLobe && srcLobe.strength * amb > 0.001) {
            dstLobe.x = srcLobe.x * dpr;
            dstLobe.y = srcLobe.y * dpr;
            dstLobe.r = M.max(1, srcLobe.radius * dpr);
            dstLobe.r2 = dstLobe.r * dstLobe.r;
            dstLobe.s = srcLobe.strength * amb;
            dstLobe.hue = srcLobe.hue;
            nebActiveCount++;
          } else {
            dstLobe.s = 0;
          }
        }
        const auraTintScale = RIPPLE.auraTint * (specCode === 5 ? 0.55 : 1);
        const auraLiftScale = RIPPLE.auraLift * (palette.auraLiftScale ?? 1);
        const nebL = palette.nebulaLiftScale ?? 1;
        const nebTintScale = RIPPLE.nebulaTint * amb * (specCode === 5 ? 0.45 : 1) * (0.35 + 0.65 * nebL);
        const nebLiftScale = RIPPLE.nebulaLift * amb * nebL;
        const prismGain = RIPPLE.prismTint * palette.prismStrength * (specCode === 5 ? 0.45 : 1);
        const stepX = RIPPLE.cellWidth * dpr;
        const stepY = RIPPLE.cellHeight * dpr;
        const cellArea = gw * gh;
        for (let r = 0; r < rowsN; r++) {
          const dy0 = M.round(r * stepY);
          if (dy0 >= H) break;
          const hRows = M.min(gh, H - dy0);
          const cyPx = r * stepY + stepY / 2;
          const py = cyPx - ay;
          const py2 = py * py;
          const ndy0 = cyPx - nebLobeScaled[0].y;
          const ndy1 = cyPx - nebLobeScaled[1].y;
          const ndy2 = cyPx - nebLobeScaled[2].y;
          const ndy02 = ndy0 * ndy0;
          const ndy12 = ndy1 * ndy1;
          const ndy22 = ndy2 * ndy2;
          for (let c = 0; c < cols; c++) {
            const at = (r * cols + c) * 4;
            let alpha = data[at + 1] / 255;
            if (alpha <= 0) continue;
            const mixT = data[at + 2] / 255;
            let cr = ink[0] + (wave[0] - ink[0]) * mixT;
            let cg = ink[1] + (wave[1] - ink[1]) * mixT;
            let cb = ink[2] + (wave[2] - ink[2]) * mixT;
            const packed = data[at + 3];
            const cxPx = c * stepX + stepX / 2;
            let wAura = 0;
            let auraT = 0;
            let auraHue = 0;
            if (auraOn) {
              const px = cxPx - ax;
              const d2 = px * px + py2;
              if (d2 < ar2) {
                const rNorm = M.sqrt(d2) / ar;
                const u = 1 - rNorm;
                const s = u * u * (3 - 2 * u);
                wAura = s * (0.35 + 0.65 * s);
                auraT = wAura * auraTintScale * auraStrength;
                const ang = M.atan2(py, px + 1e-5) / TAU + 0.5;
                auraHue = ang - rNorm * 0.45 + auraPhase;
              }
            }
            let wNeb = 0;
            let nebR = 0;
            let nebG = 0;
            let nebB = 0;
            if (nebActiveCount > 0) {
              for (let i = 0; i < 3; i++) {
                const lb = nebLobeScaled[i];
                if (lb.s <= 0) continue;
                const ndx = cxPx - lb.x;
                const ndy = i === 0 ? ndy0 : (i === 1 ? ndy1 : ndy2);
                const nd2 = ndx * ndx + (i === 0 ? ndy02 : (i === 1 ? ndy12 : ndy22));
                if (nd2 < lb.r2) {
                  const rn = M.sqrt(nd2) / lb.r;
                  const u = 1 - rn;
                  const s = u * u * (3 - 2 * u);
                  const wi = s * (0.30 + 0.70 * s) * lb.s;
                  const nang = M.atan2(ndy, ndx + 1e-5) / TAU;
                  spectrumRgb(lb.hue + nang * 0.22 - rn * 0.26, nebSampleRgb, !isLight, specCode);
                  wNeb += wi;
                  nebR += nebSampleRgb[0] * wi;
                  nebG += nebSampleRgb[1] * wi;
                  nebB += nebSampleRgb[2] * wi;
                }
              }
            }
            const wNebC = wNeb > 1 ? 1 : wNeb;
            const nebT = wNebC * nebTintScale;
            const prismT = packed > 31 ? ((packed >> 5) / PRISM_LEVELS) * prismGain * (0.88 + 0.12 * wAura) : 0;
            if (isLight) {
              alpha = M.min(0.88, alpha * (1 + (auraLiftScale + 0.72) * wAura * auraStrength + prismT * 0.62 + nebLiftScale * 0.66 * wNebC));
            } else if (wAura > 0 || wNebC > 0) {
              alpha = M.min(1, alpha * (1 + auraLiftScale * wAura * auraStrength + nebLiftScale * wNebC));
            }
            const total = auraT + prismT + nebT;
            if (total > 0.0001) {
              const capped = M.min(RIPPLE.prismCap, total);
              const mixAmt = isLight ? M.min(0.96, capped * 1.36) : capped;
              if (auraT > 0) spectrumRgb(auraHue, auraTintRgb, !isLight, specCode);
              if (prismT > 0) spectrumRgb((packed & 31) / HUE_LEVELS, prismTintRgb, !isLight, specCode);
              const nr = wNeb > 0.0001 ? nebR / wNeb : 0;
              const ng = wNeb > 0.0001 ? nebG / wNeb : 0;
              const nb = wNeb > 0.0001 ? nebB / wNeb : 0;
              const tr = (auraTintRgb[0] * auraT + prismTintRgb[0] * prismT + nr * nebT) / total;
              const tg = (auraTintRgb[1] * auraT + prismTintRgb[1] * prismT + ng * nebT) / total;
              const tb = (auraTintRgb[2] * auraT + prismTintRgb[2] * prismT + nb * nebT) / total;
              cr += (tr - cr) * mixAmt;
              cg += (tg - cg) * mixAmt;
              cb += (tb - cb) * mixAmt;
            }
            const a8 = M.round(alpha * 256);
            const R = M.round(cr) & 255;
            const G = M.round(cg) & 255;
            const B = M.round(cb) & 255;
            const rgb = LITTLE_ENDIAN ? (B << 16) | (G << 8) | R : (R << 24) | (G << 16) | (B << 8);
            const dx0 = M.round(c * stepX);
            if (dx0 >= W) continue;
            const wCols = M.min(gw, W - dx0);
            const m0 = (data[at] % GLYPHS.length) * cellArea;
            let o = dy0 * W + dx0;
            for (let y = 0, m = m0; y < hRows; y++, m += gw, o += W) {
              for (let x = 0; x < wCols; x++) {
                const v = mask[m + x];
                if (v === 0) continue;
                const av = (v * a8) >> 8;
                pixels[o + x] = LITTLE_ENDIAN ? ((av << 24) | rgb) >>> 0 : (rgb | av) >>> 0;
              }
            }
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
    return api2d;
  }
  function normalizeZones(zones) {
    if (!Array.isArray(zones)) return [];
    const out = [];
    for (const z of zones) {
      if (!z) continue;
      const x = Number(z.x);
      const y = Number(z.y);
      const w = Number(z.w ?? z.width);
      const h = Number(z.h ?? z.height);
      if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) continue;
      out.push({
        x,
        y,
        w,
        h,
        alpha: Number.isFinite(Number(z.alpha)) ? M.max(0, M.min(1, Number(z.alpha))) : RIPPLE.calmAlpha,
        feather: Number.isFinite(Number(z.feather)) ? M.max(1, Number(z.feather)) : RIPPLE.calmFeather,
      });
    }
    return out;
  }
  function zonesKey(list) {
    let key = '';
    for (const z of list) key += `${Math.round(z.x)},${Math.round(z.y)},${Math.round(z.w)},${Math.round(z.h)},${z.alpha},${z.feather};`;
    return key;
  }
  function clampFinite(val, fallback, min, max) {
    const n = Number(val);
    return Number.isFinite(n) ? M.max(min, M.min(max, n)) : fallback;
  }
  function isCanvasDocHidden(canvas) {
    const owner = canvas && canvas.ownerDocument;
    if (owner && typeof owner.hidden === 'boolean') return owner.hidden;
    return typeof document !== 'undefined' && Boolean(document && document.hidden === true);
  }
  const readPerfMode = (m) => {
    if (typeof m === 'string') return m.trim().toLowerCase();
    const h = m?.documentElement || m?.ownerDocument?.documentElement || (typeof document !== 'undefined' ? document.documentElement : null);
    return String(h?.dataset?.agCsPerfMode || h?.getAttribute?.('data-ag-cs-perf-mode') || '').trim().toLowerCase();
  };
  const pickRen = (cv, o, glFn, c2dFn) => {
    if (o?.externalRenderer) return o.externalRenderer;
    const h2 = Boolean(o?.force2D) || (typeof globalThis !== 'undefined' && globalThis.__agRippleForce2D === true);
    const m = readPerfMode(cv);
    return (h2 || o?.prefer2D ? null : glFn()) || (!h2 && (o?.no2DFallback || m === 'performance' || m === 'eco') ? null : c2dFn());
  };
  function createGlyphField(canvas, columns, rows, waves, options) {
    columns = clampDim(columns);
    rows = clampDim(rows);
    const renderer = (columns > 0 && rows > 0)
      ? pickRen(canvas, options, () => createWebGL2Renderer(canvas, columns, rows), () => create2DRenderer(canvas, columns, rows))
      : null;
    const isGpuMod = Boolean(renderer && (renderer.gpuIdleMod || renderer.mode === 'webgl2' || renderer.mode === 'worker-webgl2'));
    const { cellWidth, cellHeight } = RIPPLE;
    let cells = 0, glow, patch, glyphs, edge, mask, breathSin, breathCos, wasLit, colClouds;
    let lastIdleRefreshMs = -Infinity, lastIdleDark = null, lastIdleAlphaScale = -1;
    const cloudColumns = new Map();
    const nebulaState = [
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
    ];
    const effective = { dark: true, ink: [0, 0, 0], wave: [0, 0, 0], fontFamily: 'monospace', aura: null, nebula: nebulaState, prismStrength: 1, auraPhase: 0, ambientIntensity: 1, spectrumCode: 0, alphaScale: 1, nebulaLiftScale: 1, auraLiftScale: 1, cloudDriftPx: 0, breathSinW: 0, breathCosW: 1 };
    let lastNebulaEnabled = true, instanceZones = normalizeZones(options && options.calmZones);
    let appliedKey = null, lastZonesRef = null, lastZonesNormalized = [];
    let lastTick = -1, lastDrift = -1, lastDraw = -Infinity, glowing = false, prismBurst = 0, stale = true;
    function initGrid(cN, rN) {
      columns = clampDim(cN); rows = clampDim(rN); cells = columns * rows;
      glow = new Float32Array(cells); patch = new Float32Array(cells); glyphs = new Uint8Array(cells);
      edge = new Float32Array(cells); mask = new Float32Array(cells);
      breathSin = new Float32Array(cells); breathCos = new Float32Array(cells); wasLit = new Uint8Array(cells);
      colClouds = new Array(M.max(0, columns));
      cloudColumns.clear();
      appliedKey = null; lastTick = -1; lastDrift = -1; lastIdleRefreshMs = -Infinity; glowing = false; stale = true;
      const featherCols = M.max(1, columns * RIPPLE.edgeFeather), featherRows = M.max(1, rows * RIPPLE.edgeFeather);
      for (let row = 0; row < rows; row++) {
        const y = row * cellHeight + cellHeight / 2;
        const ey = smooth((M.min(row, rows - 1 - row) + 0.5) / featherRows);
        const rowBase = row * columns;
        for (let column = 0; column < columns; column++) {
          const cell = rowBase + column, x = column * cellWidth + cellWidth / 2;
          patch[cell] = patchClear(x, y);
          const ex = smooth((M.min(column, columns - 1 - column) + 0.5) / featherCols);
          edge[cell] = mask[cell] = ex * ey;
          const phase = fractalNoise(x / RIPPLE.breathScale + 53, y / RIPPLE.breathScale + 71) * TAU * 1.7;
          breathSin[cell] = M.sin(phase); breathCos[cell] = M.cos(phase);
        }
      }
    }
    initGrid(columns, rows);
    function applyZones(list) {
      const key = zonesKey(list);
      if (key === appliedKey) return;
      appliedKey = key;
      for (let row = 0; row < rows; row++) {
        const y = row * cellHeight + cellHeight / 2;
        for (let column = 0; column < columns; column++) {
          const cell = row * columns + column;
          const x = column * cellWidth + cellWidth / 2;
          let calm = 1;
          for (let i = 0; i < list.length; i++) {
            const z = list[i];
            const dx = M.max(z.x - x, 0, x - (z.x + z.w));
            const dy = M.max(z.y - y, 0, y - (z.y + z.h));
            const signed = dx > 0 || dy > 0
              ? M.sqrt(dx * dx + dy * dy)
              : -M.min(x - z.x, z.x + z.w - x, y - z.y, z.y + z.h - y);
            if (signed >= z.feather) continue;
            const inset = z.feather * 0.35;
            const t = smooth((signed + inset) / (z.feather + inset));
            const f = z.alpha + (1 - z.alpha) * t;
            if (f < calm) calm = f;
          }
          mask[cell] = edge[cell] * calm;
        }
      }
      stale = true;
    }
    function resolveZones(palette) {
      const source = palette && Array.isArray(palette.calmZones) ? palette.calmZones : null;
      if (!source) return instanceZones;
      if (source !== lastZonesRef) {
        lastZonesRef = source;
        lastZonesNormalized = normalizeZones(source);
      }
      return lastZonesNormalized;
    }
    const onContextLost = (e) => { e?.preventDefault?.(); try { options?.onContextLost?.(e); } catch {} };
    const onContextRestored = () => { try { renderer?.build?.(); } catch {} stale = true; };
    const ctxEv = (m) => { if (canvas?.[m]) { canvas[m]('webglcontextlost', onContextLost); canvas[m]('webglcontextrestored', onContextRestored); } };
    ctxEv('addEventListener');
    function tickAt(now, still) {
      return still ? 0 : M.floor((now / 1000) * RIPPLE.changeRate);
    }
    function cloudColumn(absolute) {
      let col = cloudColumns.get(absolute);
      if (!col) {
        col = new Float32Array(rows);
        for (let row = 0; row < rows; row++) {
          col[row] = cloudClear(absolute * cellWidth + cellWidth / 2, row * cellHeight + cellHeight / 2);
        }
        cloudColumns.set(absolute, col);
      }
      return col;
    }
    function prepareEffective(palette, seconds, still) {
      const dark = palette.dark !== false;
      const rawSpec = palette.spectrum ?? palette.accentTone ?? palette.accent;
      const specCode =
        rawSpec !== undefined && rawSpec !== null
          ? resolveHorizonSpectrumCode(rawSpec)
          : detectHostSpectrumCode(canvas, dark);
      const cl01 = (v, d) => (v !== undefined ? clampFinite(v, 1, 0, 1) : d);
      const ambient = cl01(palette.ambientIntensity, 1);
      const ink = palette.ink || [146, 148, 156];
      const wave = palette.wave || [214, 218, 228];
      const useCoolLightMix = !dark && (specCode === 0 || specCode === 2);
      const mix = useCoolLightMix ? RIPPLE.lightCoolMix : 0;
      for (let i = 0; i < 3; i++) {
        effective.ink[i] = M.round(ink[i] + (RIPPLE.lightInkCool[i] - ink[i]) * mix);
        effective.wave[i] = M.round(wave[i] + (RIPPLE.lightWaveCool[i] - wave[i]) * mix * 0.65);
      }
      const c = palette.conv === true;
      effective.dark = dark;
      effective.fontFamily = palette.fontFamily || 'monospace';
      effective.aura = ambient <= 0.001 ? null : (palette.aura || null);
      effective.ambientIntensity = ambient;
      effective.spectrumCode = specCode;
      effective.alphaScale = cl01(palette.alphaScale, c ? (ambient <= 0.001 ? 0 : 0.85) : 1);
      effective.nebulaLiftScale = cl01(palette.nebulaLiftScale, c ? 0.75 : 1);
      effective.auraLiftScale = cl01(palette.auraLiftScale, c ? 0.75 : 1);
      if (palette.nebula === false || ambient <= 0.001) {
        effective.nebula = null;
        lastNebulaEnabled = false;
      } else {
        effective.nebula = computeNebulaLobes(seconds, columns * cellWidth, rows * cellHeight, Boolean(still), nebulaState);
        lastNebulaEnabled = true;
      }
      const ps = Number(palette.prismStrength ?? (palette.aura && palette.aura.active ? palette.aura.strength : 1));
      effective.prismStrength = (Number.isFinite(ps) ? M.max(0, M.min(1, ps)) : 1) * ambient;
      const ph = Number.isFinite(Number(palette.auraPhase)) ? Number(palette.auraPhase) : seconds * 0.12;
      effective.auraPhase = ph - M.floor(ph);
      return effective;
    }
    function isFieldBusy() {
      return Boolean(waves && waves.active()) || glowing || prismBurst > 0;
    }
    return {
      mode: renderer ? renderer.mode : 'none',
      isContextLost: () => Boolean(renderer && renderer.isContextLost && renderer.isContextLost()),
      getBufferSize: () => (renderer && renderer.getBufferSize ? renderer.getBufferSize() : { width: canvas?.width || 0, height: canvas?.height || 0 }),
      releaseBackingStore() { renderer?.releaseBackingStore?.(); },
      invalidate() { stale = true; },
      resize(nextCols, nextRows, nextWaves, nextDpr) {
        if (nextWaves) waves = nextWaves;
        const nc = clampDim(nextCols), nr = clampDim(nextRows);
        if (!renderer || typeof renderer.resize !== 'function' || nc <= 0 || nr <= 0) return false;
        if (nc === columns && nr === rows) {
          if (renderer.mode === 'worker-webgl2' && nextDpr) renderer.resize(nc, nr, nextDpr);
          stale = true;
          return true;
        }
        if (!renderer.resize(nc, nr, nextDpr)) return false;
        initGrid(nc, nr);
        return true;
      },
      setCalmZones(zones) {
        instanceZones = normalizeZones(zones);
        stale = true;
      },
      busy: isFieldBusy,
      isSettled: () => !isFieldBusy(),
      triggerLiftoffBurst(normX = 0.5, normY = 0.62) {
        if (!waves || typeof waves.disturb !== 'function' || columns <= 0 || rows <= 0) return false;
        const nx = clampFinite(normX, 0.5, 0, 1);
        const ny = clampFinite(normY, 0.62, 0, 1);
        const col = M.max(0, M.min(columns - 1, M.round(nx * (columns - 1))));
        const row = M.max(0, M.min(rows - 1, M.round(ny * (rows - 1))));
        waves.disturb(col, row, {
          amplitudeScale: 1.55,
          radiusScale: 1.45,
          duration: 0.42,
          frequency: 6.4,
          loadWeight: 0.22,
        });
        waves.disturb(col, M.max(0, row - 1), {
          amplitudeScale: 1.28,
          radiusScale: 2.35,
          duration: 0.56,
          frequency: 4.5,
          delay: 0.035,
          loadWeight: 0.22,
        });
        prismBurst = 1;
        stale = true;
        return true;
      },
      triggerTideSwell() {
        if (!waves || typeof waves.disturb !== 'function' || columns <= 0 || rows <= 0) return false;
        const baseRow = M.max(0, rows - 1 - M.min(2, M.floor(rows * 0.06)));
        for (const [nx, delay, amplitudeScale, radiusScale, duration, frequency] of [
          [0.5, 0, 0.78, 1.32, 0.62, 3.2],
          [0.22, 0.07, 0.66, 1.18, 0.6, 3.1],
          [0.78, 0.14, 0.66, 1.18, 0.6, 3.1],
        ]) {
          waves.disturb(M.max(0, M.min(columns - 1, M.round(nx * (columns - 1)))), baseRow, {
            amplitudeScale, radiusScale, duration, frequency, delay, loadWeight: 0.16,
          });
        }
        stale = true;
        return true;
      },
      needsDraw(now, still) {
        if (isCanvasDocHidden(canvas)) return false;
        if (stale || isFieldBusy() || tickAt(now, still) !== lastTick) return true;
        if (still || !lastNebulaEnabled) return false;
        return M.abs(now - lastDraw) >= RIPPLE.nebulaFrameMs;
      },
      draw(now, palette, still) {
        if (columns <= 0 || rows <= 0 || isCanvasDocHidden(canvas)) return;
        const rawDt = lastDraw > -Infinity ? M.max(0, (now - lastDraw) / 1000) : 0;
        if (!renderer) {
          // 无渲染上下文时依然准确推进尾迹与爆发增益衰减，防止 busy() 永久卡 true
          if (!waves.active()) {
            glowing = false;
            prismBurst = 0;
          } else if (prismBurst > 0) {
            prismBurst = still ? 0 : prismBurst * M.exp(-M.max(0.016, rawDt) / 0.38);
            if (prismBurst < 0.015) prismBurst = 0;
          }
          lastDraw = now;
          stale = false;
          return;
        }
        applyZones(resolveZones(palette || {}));
        const seconds = still ? 0 : now / 1000;
        const eff = prepareEffective(palette || {}, seconds, still);
        const burst = prismBurst;
        if (burst > 0) {
          eff.prismStrength = M.min(1.35, M.max(eff.prismStrength, 0.96) + 0.34 * burst);
        }
        const tick = tickAt(now, still);
        const waveActive = waves.active();
        const omega = (TAU / RIPPLE.breathPeriod) * seconds;
        const bs = M.sin(omega);
        const bc = M.cos(omega);
        eff.cloudDriftPx = seconds * RIPPLE.cloudDrift;
        eff.breathSinW = bs;
        eff.breathCosW = bc;
        const idleUploadGap = isGpuMod ? (RIPPLE.idleUploadMs || 500) : RIPPLE.nebulaFrameMs;
        const needIdleRefresh =
          stale ||
          tick !== lastTick ||
          eff.dark !== lastIdleDark ||
          eff.alphaScale !== lastIdleAlphaScale ||
          !isGpuMod ||
          M.abs(now - lastIdleRefreshMs) >= idleUploadGap;
        const curDpr = renderer.mode === 'worker-webgl2'
          ? (renderer.getBufferSize?.().dpr || 1)
          : canvas.width / (columns * cellWidth);

        if (isGpuMod && !needIdleRefresh && !waveActive && !glowing && burst <= 0) {
          renderer.draw(eff, curDpr, false);
          lastDraw = now;
          return;
        }

        if (tick !== lastTick) {
          for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
              glyphs[row * columns + column] = glyphIndex(column, row, tick);
            }
          }
        }
        const needCpuCloud = !isGpuMod || waveActive || glowing || burst > 0;
        const drift = needCpuCloud ? M.floor((seconds * RIPPLE.cloudDrift) / cellWidth) : 0;
        if (needIdleRefresh) {
          if (needCpuCloud) for (const abs of cloudColumns.keys()) if (abs < drift) cloudColumns.delete(abs);
          lastIdleRefreshMs = now;
          lastIdleDark = eff.dark;
          lastIdleAlphaScale = eff.alphaScale;
        }
        const decay = still
          ? 0
          : (rawDt > 0 ? M.exp(-rawDt / RIPPLE.glowDecay) : (waveActive ? 1 : 0.88));
        const idleAlpha = eff.dark ? RIPPLE.idleAlphaDark : RIPPLE.idleAlphaLight;
        const themeScale = (eff.dark ? 1 : RIPPLE.lightAlphaScale) * eff.alphaScale;
        const breathHalf = RIPPLE.breathDepth * 0.5;
        const cap = RIPPLE.waveAlphaCap;
        const slopeScaleSq = RIPPLE.prismSlopeScale * RIPPLE.prismSlopeScale;
        const prismThreshold = M.min(0.95, M.max(0, RIPPLE.prismThreshold * (1 - 0.38 * burst)));
        const prismThSq = prismThreshold * prismThreshold;
        const crestScale = 0.78 + 0.34 * burst;
        const bandScale = RIPPLE.prismBands / TAU;
        const invCap = 1 / cap;
        const inv2CellW = 1 / (2 * cellWidth);
        const inv2CellH = 1 / (2 * cellHeight);
        const invPrismSpan = 1 / M.max(1e-4, 1 - prismThreshold);
        const idleThemeScale = idleAlpha * themeScale;
        const height = waves.height;
        const { data } = renderer;
        if (needCpuCloud) {
          if (!isGpuMod) {
            for (let c = 0; c < columns; c++) colClouds[c] = cloudColumn(c + drift);
            lastDrift = drift;
          } else if (drift !== lastDrift) {
            colClouds.fill(null);
            lastDrift = drift;
          }
        }
        let brightest = 0;
        const qA = (a, t) => (a < t ? 0 : a >= 1 ? 255 : (a * 255 + 0.5) | 0);
        for (let row = 0; row < rows; row++) {
          const rowBase = row * columns;
          const hasAbove = row > 0;
          const hasBelow = row < rows - 1;
          for (let column = 0; column < columns; column++) {
            const cell = rowBase + column;
            const here = height[cell];
            const prevG = glow[cell];
            if (here === 0 && prevG === 0) {
              if (!needIdleRefresh && wasLit[cell] === 0) continue;
              wasLit[cell] = 0;
              let alpha;
              if (isGpuMod) {
                alpha = idleThemeScale * mask[cell];
              } else {
                const breath = 1 - breathHalf * (1 + bs * breathCos[cell] + bc * breathSin[cell]);
                alpha = idleThemeScale * colClouds[column][row] * breath * mask[cell];
              }
              const at = cell << 2;
              data[at] = glyphs[cell];
              data[at + 1] = qA(alpha, isGpuMod ? 0.001 : INVISIBLE_ALPHA);
              data[at + 2] = 0;
              data[at + 3] = 0;
              continue;
            }
            const breath = 1 - breathHalf * (1 + bs * breathCos[cell] + bc * breathSin[cell]);
            const strength = here === 0 ? 0 : fTanh(RIPPLE.waveGain * (here < 0 ? -here : here));
            const decayed = prevG * decay;
            const shown = decayed > strength ? decayed : strength;
            const lit = shown < 0.01 ? 0 : shown;
            glow[cell] = lit;
            wasLit[cell] = lit > 0 ? 1 : 0;
            let alpha = isGpuMod && lit === 0 ? idleAlpha : idleAlpha * (colClouds[column] || (colClouds[column] = cloudColumn(column + drift)))[row] * breath;
            let packed = 0;
            let waveMix = strength;
            if (lit > 0) {
              if (lit > brightest) brightest = lit;
              const rawRatio = (patch[cell] * (lit * RIPPLE.glowAlpha + strength * RIPPLE.waveAlpha)) * invCap;
              alpha += cap * fTanh(rawRatio);
              const sBoost = strength * 1.15;
              const lBoost = lit * 0.42;
              const mixRaw = sBoost > lBoost ? sBoost : lBoost;
              waveMix = mixRaw > 1 ? 1 : mixRaw;
              const left = column > 0 ? height[cell - 1] : here;
              const right = column < columns - 1 ? height[cell + 1] : here;
              const above = hasAbove ? height[cell - columns] : here;
              const below = hasBelow ? height[cell + columns] : here;
              const gx = (right - left) * inv2CellW;
              const gy = (below - above) * inv2CellH;
              const s2 = (gx * gx + gy * gy) * slopeScaleSq;
              let g = strength * crestScale;
              if (s2 > g * g && s2 > prismThSq) g = M.sqrt(s2);
              if (g > prismThreshold) {
                const amt = smooth((g - prismThreshold) * invPrismSpan);
                const level = M.round(amt * PRISM_LEVELS);
                if (level > 0) {
                  let hue = M.atan2(gy, gx + 1e-6) * bandScale + fTanh(here * 2.4) * 0.3;
                  hue -= M.floor(hue);
                  packed = (level << 5) | (M.floor(hue * HUE_LEVELS) & 31);
                }
              }
            }
            alpha *= mask[cell] * themeScale;
            const at = cell << 2;
            data[at] = glyphs[cell];
            data[at + 1] = qA(alpha, isGpuMod && lit === 0 ? 0.001 : INVISIBLE_ALPHA);
            data[at + 2] = lit > 0 ? M.max(1, (waveMix * 255 + 0.5) | 0) : 0;
            data[at + 3] = packed;
          }
        }
        renderer.draw(eff, curDpr, true);
        if (burst > 0) {
          prismBurst = still ? 0 : burst * M.exp(-M.max(0.016, rawDt) / 0.38);
          if (prismBurst < 0.015) prismBurst = 0;
        }
        glowing = brightest > 0;
        if (!glowing && !waves.active()) {
          glow.fill(0);
          prismBurst = 0;
        }
        lastTick = tick;
        lastDraw = now;
        stale = false;
      },
      dispose(keep) {
        ctxEv('removeEventListener');
        if (renderer) renderer.dispose(keep);
      },
    };
  }
  const DEFAULT_HORIZON_AURA = Object.freeze({
    reach: 0.47,
    prism: 0,
    surge: 0,
    speed: 1,
  });

  const HORIZON_SPECTRUM_MODES = Object.freeze({
    default: 0,
    follow: 0,
    warm: 1,
    alabaster: 1,
    claude: 1,
    cobalt: 2,
    iris: 3,
    amber: 4,
    mono: 5,
    graphite: 5,
    neon: 6,
  });

  const HORIZON_SEMANTIC_MODES = Object.freeze({
    none: 0,
    'awaiting-decision': 1,
    decision: 1,
    'error-halted': 2,
    error: 2,
    'long-task-complete': 3,
    'complete-jade': 3,
  });

  const resolveCode = (v, tbl, max) => {
    if (typeof v === 'number' && Number.isFinite(v)) return M.max(0, M.min(max, M.round(v)));
    const key = String(v || '').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(tbl, key) ? tbl[key] : 0;
  };
  const resolveHorizonSpectrumCode = (m) => resolveCode(m, HORIZON_SPECTRUM_MODES, 6);
  const resolveHorizonSemanticCode = (s) => resolveCode(s, HORIZON_SEMANTIC_MODES, 3);

  function resolveHorizonDpr(devicePixelRatio = 1, baseScale = 0.72, modeOrDoc) {
    const nRaw = Number(devicePixelRatio), raw = Number.isFinite(nRaw) && nRaw > 0 ? nRaw : 1;
    const mode = readPerfMode(modeOrDoc), r3 = (x) => +x.toFixed(3);
    if (mode === 'performance') return M.max(0.5, M.min(0.95, r3(raw * 0.55)));
    if (mode === 'quality') return M.max(0.75, M.min(2.0, r3(raw)));
    if (mode === 'balanced') return raw <= 1 ? M.max(0.5, r3(raw * 0.7)) : M.max(0.7, M.min(1.25, r3(raw * 0.63)));
    const nSc = Number(baseScale), sc = Number.isFinite(nSc) && nSc > 0 ? nSc : 0.72;
    return raw <= 1 ? M.max(0.5, r3(raw * sc)) : M.max(0.72, M.min(1.35, r3(raw * M.min(0.68, sc * 0.9))));
  }

  function detectHostSpectrumCode(canvas, dark = true) {
    try {
      const doc = (canvas && canvas.ownerDocument) || (typeof document !== 'undefined' ? document : null);
      const html = doc && doc.documentElement;
      if (!html || typeof html.getAttribute !== 'function') return 0;
      const ga = (k) => html.getAttribute(k), ac = resolveHorizonSpectrumCode(ga('data-ag-cs-accent'));
      if (ac) return ac;
      const pal = String(ga('data-ag-cs-palette') || '').trim().toLowerCase();
      if (pal === 'warm' || pal === 'claude') return 1;
      if (!dark && String(ga('data-ag-cs-light-preset') || '').trim().toLowerCase() === 'alabaster') return 1;
      if (dark && ga('data-ag-cs-dark-aura-style') === 'neon') return 6;
    } catch {}
    return 0;
  }

  const HORIZON_PRISM_STOPS = [[66, 133, 244], [155, 114, 203], [234, 67, 53], [251, 188, 4], [92, 198, 252]];
  const HORIZON_NEON_STOPS = [[86, 196, 248], [142, 108, 235], [220, 92, 224], [67, 130, 246]];
  const HORIZON_DAYLIGHT_STOPS = [[37, 99, 235], [124, 58, 237], [234, 67, 53], [217, 119, 6], [2, 132, 199]];
  const _HP_IDX = [0, 1, 2, 3, 2, 1, 4];
  function horizonPrismRgb(t, out, dark = true) {
    const stops = dark === 2 ? HORIZON_NEON_STOPS : dark === false ? HORIZON_DAYLIGHT_STOPS : HORIZON_PRISM_STOPS;
    const idx = dark && dark !== 2 ? _HP_IDX : 0;
    const n = idx ? 7 : stops.length;
    let f = (t - M.floor(t)) * n;
    const i = M.min(n - 1, M.floor(f));
    f = smooth(f - i);
    const a = stops[idx ? idx[i] : i];
    const b = stops[idx ? idx[(i + 1) % n] : (i + 1) % n];
    for (let k = 0; k < 3; k++) out[k] = a[k] + (b[k] - a[k]) * f;
    return out;
  }
  const GLOW_VERT_SHADER = `#version 300 es
void main() {
vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;
  const HORIZON_FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform highp vec2 uRes;
uniform float uDpr;
uniform highp float uTime;
uniform float uDark;
uniform float uReach;
uniform float uIntensity;
uniform float uPresence;
uniform float uPrism;
uniform float uSurge;
uniform float uSpeed;
uniform float uSpectrum;
uniform float uSemantic;
uniform vec4 uPre0;
uniform vec4 uPre1;
uniform vec4 uSpecModes;
uniform vec3 uBaseA;
uniform vec3 uBaseB;
uniform vec3 uPrismA;
uniform vec3 uPrismB;
uniform vec3 uLightA;
uniform vec3 uLightB;
uniform vec3 uSurgeLead;
uniform vec3 uChimeLead;
uniform vec3 uHotAnchor;
uniform vec3 uSemA;
uniform vec3 uSemB;
out vec4 outColor;

float hash(highp vec2 p) {
p = fract(p * vec2(123.34, 456.21));
p += dot(p, p + 45.32);
return fract(p.x * p.y);
}
float ign(highp vec2 p) {
return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}
float noise(highp vec2 p) {
highp vec2 i = floor(p);
vec2 f = fract(p);
vec2 u = f * f * (3.0 - 2.0 * f);
return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(highp vec2 p) {
float v = 0.0, a = 0.5;
for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
return v;
}
float fbm3(highp vec2 p) {
float v = 0.0625, a = 0.5;
for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
return v;
}
float halftone(highp vec2 px, highp vec2 res, float y, highp float t, float cell, float msk) {
float persp = 1.0 / (0.55 + y);
highp vec2 g = vec2((px.x - res.x * 0.5) * persp, res.y * log(0.55 + y));
g.y += 10.0 * sin(g.x * 0.007 + t * 0.42) + 3.2 * sin(g.x * 0.019 - t * 0.28) - t * 1.5;
vec2 c = fract(g / cell) - 0.5;
float dist = length(c);
float aa = clamp(fwidth(dist) * 1.15, 0.035, 0.14);
float r = 0.08 + 0.16 * msk;
return (1.0 - smoothstep(r - aa, r + aa * 0.35, dist)) * msk;
}
const float INV_FIELD_NORM = 1.1304178;
const vec3 DEEP_SPACE_BLUE = vec3(0.059, 0.090, 0.227);
const vec3 ZENITH_BLUE = vec3(0.192, 0.525, 1.000);
const vec3 SKY_BLUE = vec3(0.361, 0.776, 0.988);
const vec3 HAZE_BLUE = vec3(0.733, 0.886, 1.000);
const vec3 PRISM_COBALT = vec3(0.259, 0.522, 0.957);
const vec3 PRISM_IRIS = vec3(0.608, 0.447, 0.796);
const vec3 DAY_COBALT = vec3(0.145, 0.388, 0.922);
const vec3 DAY_IRIS = vec3(0.486, 0.227, 0.929);
const vec3 DAY_CORAL = vec3(0.918, 0.263, 0.208);
const vec3 DAY_AMBER = vec3(0.851, 0.467, 0.024);
const vec3 DAY_CERULEAN = vec3(0.008, 0.518, 0.780);
const vec3 DAY_TERRACOTTA = vec3(0.761, 0.349, 0.204);
const vec3 DAY_SIENNA = vec3(0.635, 0.247, 0.141);
const vec3 ICE_MIST = vec3(0.839, 0.933, 1.000);
const vec3 WARM_DARK_B = vec3(0.851, 0.467, 0.341);
const vec3 MONO_DARK_HI = vec3(0.847, 0.878, 0.929);
highp float sf(highp float t){return smoothstep(0.,1.,fract(t));}
highp vec3 lmix(highp vec3 a,highp vec3 b,highp float f){return sqrt(max(mix(a*a,b*b,clamp(f,0.,1.)),vec3(0.)));}
highp vec3 blueLoop(highp float x){
highp float t=fract(x)*4.,f=sf(t);
highp vec3 i=lmix(DEEP_SPACE_BLUE,ZENITH_BLUE,.84),c=lmix(SKY_BLUE,HAZE_BLUE,.35);
return t<1.?lmix(ZENITH_BLUE,i,f):t<2.?lmix(i,SKY_BLUE,f):t<3.?lmix(SKY_BLUE,c,f):lmix(c,ZENITH_BLUE,f);
}
highp vec3 prismLoop(highp float x){
highp float t=fract(x)*7.,f=sf(t);
highp vec3 cr=vec3(.94,.4,.48),am=vec3(.95,.64,.32);
return t<1.?lmix(PRISM_COBALT,PRISM_IRIS,f):t<2.?lmix(PRISM_IRIS,cr,f):t<3.?lmix(cr,am,f):t<4.?lmix(am,cr,f):t<5.?lmix(cr,PRISM_IRIS,f):t<6.?lmix(PRISM_IRIS,SKY_BLUE,f):lmix(SKY_BLUE,PRISM_COBALT,f);
}
highp vec3 neonLoop(highp float x){
highp float t=fract(x)*4.,f=sf(t);
highp vec3 m=vec3(.863,.361,.878);
return t<1.?lmix(SKY_BLUE,PRISM_IRIS,f):t<2.?lmix(PRISM_IRIS,m,f):t<3.?lmix(m,PRISM_COBALT,f):lmix(PRISM_COBALT,SKY_BLUE,f);
}
vec3 daylightInkLoop(float x){
float t=fract(x)*5.,f=sf(t);
return t<1.?mix(DAY_COBALT,DAY_IRIS,f):t<2.?mix(DAY_IRIS,DAY_CORAL,f):t<3.?mix(DAY_CORAL,DAY_AMBER,f):t<4.?mix(DAY_AMBER,DAY_CERULEAN,f):mix(DAY_CERULEAN,DAY_COBALT,f);
}
highp vec3 evalBaseDark(highp float ph){
return uSpecModes.x>.5?lmix(uBaseA,uBaseB,.5+.5*sin(ph*6.2831853)):blueLoop(ph);
}
highp vec3 evalPrismDark(highp float ph){
if(uSpecModes.y>.5)return uSpecModes.y>1.5?neonLoop(ph):lmix(uPrismA,uPrismB,.5+.5*sin(ph*6.2831853+1.1));
return prismLoop(ph);
}
vec3 evalInkLight(float ph,float washPh){
float m=uSpecModes.z;
if(m<.5)return daylightInkLoop(ph);
float w=.5+.5*sin(ph*6.2831853),sw=.5+.5*sin(washPh);
if(m<1.5)return mix(uLightA,uLightB,w);
if(m<2.5)return mix(DAY_TERRACOTTA,mix(DAY_AMBER,DAY_SIENNA,sw),.45+.45*w);
if(m<3.5)return mix(uLightA,uLightB,sw);
return mix(uLightA,uLightB,.5*(w+sw));
}
vec3 sm(vec3 a,float p){return uPre1.y>.001?mix(a,mix(uSemA,uSemB,.5+.5*sin(p*6.2831853)),uPre1.y):a;}
void main() {
highp vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
float reach = max(uReach, 0.01);
float stretch = uPre1.w;
float surgeUp = max(uSurge, 0.0);
highp float y=uv.y/reach,yCut=y-.25*stretch;
if(yCut>1.6+.22*surgeUp){outColor=vec4(0.);return;}
highp float topFeather=1.-smoothstep(1.15+.14*surgeUp,1.58+.22*surgeUp,yCut),t=uTime;
highp float waveA=sin(uv.x*5.2-t*.68),waveB=sin(uv.x*8.6+t*.46+1.4),curtain=.5+.32*waveA+.18*waveB;
highp float xEdge=mix(.35,1.,smoothstep(0.,.3,uv.x)*(1.-smoothstep(.7,1.,uv.x))),jutWave=(waveA*.65+waveB*.35)*.24;
highp float hMin=max(y+stretch*(.36*(-.2975+jutWave)-.048125),0.);
highp float glowUpper=exp(-hMin*hMin*4.)*(.76+.42*curtain)*xEdge;
if(glowUpper * topFeather < 0.0008&&abs(uSurge)<.0001){outColor=vec4(0.);return;}
highp vec2 px=gl_FragCoord.xy/max(uDpr,.5),res=uRes/max(uDpr,.5),p=(px-res*.5)/max(res.y,1.);
highp vec2 q=p+.09*vec2(fbm3(p * 2.0+vec2(t*.16,0.)),fbm3(p * 2.0+vec2(3.1,-t*.13)))-.045;
highp float jut=(fbm3(vec2(px.x/220.+t*.18,t*.11))-.5)*.68+jutWave;
highp float h=max(y+stretch*(.36*jut+.11*(fbm3(vec2(px.x/90.-t*.21,t*.14+3.))-.5)),0.);
highp float glow=exp(-h*h*4.)*(.76+.42*curtain)*xEdge;
if (glow * topFeather < 0.0008 && abs(uSurge) < 0.0001) { outColor = vec4(0.0); return; }
highp float basePhase=px.x/max(res.x,1.)*.9+t*.15+.22*fbm3(q*1.5);
float semW=uPre1.y;
highp vec3 base=sm(evalBaseDark(basePhase),basePhase);
highp float n=fbm(q*3.+t*.16),field=(1.-exp(-1.8*glow*(.75+.45*n)))*INV_FIELD_NORM;
float effPrism = uPre1.z;
float pPhase = 0.0;
if (uDark <= 0.5 || effPrism > 0.0001 || abs(uSurge) > 0.0001) {
pPhase = uv.x * 1.18 - t * 0.18 + 0.28 * fbm3(q * 2.1 + vec2(0.0, t * 0.12)) + 0.14 * y;
}
vec3 dotPrismTint = vec3(0.0);
float dotPrismMix = 0.0, dotBoost = 0.0, surgeArc = 0.0, surgeDy = 0.0, chimeWave = 0.0, chimePhase = 0.0;
if (effPrism > 0.0001 || abs(uSurge) > 0.0001) {
vec3 pCol = sm(evalPrismDark(pPhase), pPhase);
if (effPrism > 0.0001) {
float wing=smoothstep(.04,.34,field)*(1.-.18*smoothstep(.76,.99,field)),caustics=.62+.38*smoothstep(-.24,.26,jut);
base = mix(base, pCol, clamp(effPrism * 1.45, 0.0, 1.0)) * (0.86 + 0.28 * wing * caustics);
dotPrismTint=pCol;dotPrismMix=clamp(effPrism*1.25*(.45+.55*caustics),0.,.78);
}
if (uSurge > 0.0001) {
float sp = clamp(uSurge, 0.0, 1.0), xRel = (uv.x - 0.5) * 2.0, xSpan = smoothstep(0.0, 0.22, uv.x) * (1.0 - smoothstep(0.78, 1.0, uv.x)), frontY = uPre0.y - 0.15 * xRel * xRel + 0.06 * jut, dy = y - frontY, arc = (dy >= 0.0 ? exp(-dy * dy * 24.0) : exp(-dy * dy * 5.2)) * uPre0.x * xSpan;
surgeArc = arc; surgeDy = dy - sp * 0.35;
vec3 surgeLead = sm(uSurgeLead, pPhase + 0.2), surgeTrail = sm(evalPrismDark(pPhase + surgeDy * 1.3), pPhase + surgeDy * 1.3), surgeCol = mix(surgeLead, surgeTrail, 0.62);
field = clamp(field + arc * 0.52, 0.0, 1.0);
base = mix(base, surgeCol, clamp(arc * 0.78, 0.0, 0.85));
dotBoost += arc * 0.58; dotPrismTint = mix(dotPrismTint, surgeCol, clamp(arc * 0.85, 0.0, 1.0)); dotPrismMix = max(dotPrismMix, clamp(arc * 0.82, 0.0, 0.85));
} else if (uSurge < -0.0001) {
float cp = clamp(-uSurge, 0.0, 1.0), rx = abs(uv.x - 0.5), dr = (rx - uPre0.y) / 0.135, hRip = exp(-dr * dr) + 0.32 * (1.0 - cp) * exp(-rx * rx * 18.0), dsy = y - uPre0.z, vSet = exp(-dsy * dsy * 13.5) * (1.0 - smoothstep(1.05, 1.35, y)), chime = hRip * vSet * uPre0.x;
chimeWave = chime; chimePhase = uv.x * 1.5 + rx * 2.0 - cp * 0.35;
vec3 chimeLead = sm(uChimeLead, chimePhase), chimeCol = mix(mix(chimeLead, evalPrismDark(chimePhase), 0.22), chimeLead, semW);
field = clamp(field + chime * 0.46, 0.0, 1.0);
base = mix(base, chimeCol, clamp(chime * 0.82, 0.0, 0.88));
dotBoost += chime * 0.42; dotPrismTint = mix(dotPrismTint, chimeCol, clamp(chime * 0.8, 0.0, 1.0)); dotPrismMix = max(dotPrismMix, clamp(chime * 0.75, 0.0, 0.82));
}
}
float hot = 0.75 * smoothstep(0.65, 1.0, field);
field *= topFeather;
dotBoost *= topFeather;
float band = smoothstep(0.3, 0.55, field) * (1.0 - smoothstep(0.7, 0.98, field));
float dotMsk = clamp(band * 0.8 * smoothstep(0.12, 0.32, -jut) + dotBoost, 0.0, 1.0);
float dA = dotMsk > 0.001 ? halftone(px, res, uv.y, t, 7.0, dotMsk) : 0.0;
float grain=hash(px+fract(t*7.)*91.)-.5;
vec3 c,dc;float a,da;
if(uDark>.5){
vec3 fill=base*(1.+.28*hot)*mix(.92,1.24,uIntensity);
c=fill+grain*.024;dc=min(fill*1.6,1.);
if(dotPrismMix>.0001)dc=mix(dc,min(dotPrismTint*1.22+.08,1.),dotPrismMix);
float breathMod=mix(.68,1.24,clamp(uIntensity,0.,1.));
a=clamp(field*.56*breathMod*uPresence,0.,1.);
da=clamp(dA*sqrt(a)*.78,0.,1.);
}else{
float washPh = uv.x * 3.1 + t * 0.48 + 1.3 * n;
vec3 prismInk = sm(evalInkLight(pPhase, washPh), pPhase);
vec3 washBase = sm(uSpecModes.w > 0.5 ? mix(DAY_COBALT, DAY_CERULEAN, 0.5 + 0.5 * sin(washPh)) : evalInkLight(basePhase, washPh), basePhase);
float causticsL = 0.48 + 0.52 * smoothstep(-0.24, 0.26, jut);
float dichroicW = clamp((0.48 + 0.46 * effPrism) * (0.58 + 0.42 * causticsL), 0.0, 0.94);
vec3 inkRgb = mix(washBase, prismInk, dichroicW);
if (surgeArc > 0.0001) {
vec3 surgeInk = sm(mix(washBase, evalInkLight(pPhase + surgeDy * 1.3, washPh), 0.68), pPhase + surgeDy * 1.3);
inkRgb = mix(inkRgb, surgeInk, clamp(surgeArc * 0.85, 0.0, 0.90));
} else if (chimeWave > 0.0001) {
vec3 chimeInk = sm(mix(washBase, evalInkLight(chimePhase, washPh), 0.45), chimePhase);
inkRgb = mix(inkRgb, chimeInk, clamp(chimeWave * 0.86, 0.0, 0.90));
}
vec3 hotAnchor = mix(uHotAnchor, washBase * 0.88, semW);
inkRgb = mix(inkRgb, hotAnchor, hot * 0.24);
c = clamp(inkRgb + grain * 0.022, 0.0, 1.0);
dc = clamp(mix(washBase * 0.86, prismInk * 0.92, clamp(0.26 + dotPrismMix * 0.68, 0.0, 0.90)), 0.0, 1.0);
float effPres = uPre0.w;
float washGain = mix(1.02, 1.62, clamp(uIntensity, 0.0, 1.0));
a = clamp(field * 0.66 * washGain * effPres, 0.0, 0.84);
da = clamp(dA * (0.52 + 0.44 * sqrt(a)) * effPres, 0.0, 0.88);
}
highp float outAlpha=clamp(a+da*(1.-a),0.,1.);
highp vec3 premulRgb=clamp(c,0.,1.)*a*(1.-da)+clamp(dc,0.,1.)*da;
if(outAlpha>.0006){
highp vec2 dp=gl_FragCoord.xy+fract(t*1.7)*vec2(37.,19.);
highp vec3 d3=vec3(ign(dp)-ign(dp.yx+vec2(11.3,27.1)),ign(dp+vec2(17.1,31.7))-ign(dp.yx+vec2(43.9,7.3)),ign(dp+vec2(53.3,13.9))-ign(dp.yx+vec2(29.7,61.1)));
highp float dF=smoothstep(.0006,.008,outAlpha);
outAlpha=clamp(outAlpha+d3.x*(.85/255.)*dF,0.,1.);
premulRgb=clamp(premulRgb+d3*(1.15/255.)*dF,vec3(0.),vec3(outAlpha));
}
outColor=clamp(vec4(premulRgb,outAlpha),0.,1.);
}`;
  const GLOW_FRAG_SHADER = HORIZON_FRAGMENT_SHADER;
  const _H_BASE_D = [
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.67485, 0.35195, 0.25195], [0.851, 0.467, 0.341]],
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.44, 0.36, 0.82], [0.608, 0.447, 0.796]],
    [1, [0.82, 0.545, 0.2], [0.949, 0.722, 0.294]],
    [1, [0.62, 0.659, 0.725], [0.847, 0.878, 0.929]],
    [0, [0, 0, 0], [0, 0, 0]],
  ];
  const _H_PRISM_D = [
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.851, 0.467, 0.341], [0.933, 0.682, 0.365]],
    [1, [0.259, 0.522, 0.957], [0.361, 0.776, 0.988]],
    [1, [0.608, 0.447, 0.796], [0.71, 0.56, 0.96]],
    [1, [0.949, 0.722, 0.294], [0.933, 0.682, 0.365]],
    [1, [0.62, 0.659, 0.725], [0.847, 0.878, 0.929]],
    [2, [0, 0, 0], [0, 0, 0]],
  ];
  const _H_LIGHT = [
    [0, [0.145, 0.388, 0.922], [0.008, 0.518, 0.78]],
    [2, [0.761, 0.349, 0.204], [0.635, 0.247, 0.141]],
    [3, [0.145, 0.388, 0.922], [0.008, 0.518, 0.78]],
    [1, [0.486, 0.227, 0.929], [0.31, 0.275, 0.898]],
    [1, [0.851, 0.467, 0.024], [0.706, 0.325, 0.035]],
    [4, [0.267, 0.318, 0.4], [0.416, 0.475, 0.569]],
    [1, [0.851, 0.467, 0.024], [0.706, 0.325, 0.035]],
  ];
  const _H_SEM_D = {
    1: [[0.949, 0.722, 0.294], [0.95985, 0.76155, 0.3591]],
    2: [[0.851, 0.345, 0.365], [0.7866, 0.301, 0.325]],
    3: [[0.314, 0.745, 0.576], [0.33186, 0.75678, 0.73256]],
  };
  const _H_SEM_L = {
    1: [[0.851, 0.467, 0.024], [0.793, 0.4102, 0.0284]],
    2: [[0.863, 0.149, 0.149], [0.77795, 0.13535, 0.13885]],
    3: [[0.02, 0.588, 0.412], [0.01496, 0.5586, 0.56656]],
  };
  const _HSL = { 0: [.361, .776, .988], 1: [.933, .682, .365], 5: [.847, .878, .929] };
  const _HCL = { 0: [.839, .933, 1], 1: _HSL[1], 5: _HSL[5] };
  const _HHA = { 0: [.19956, .36224, .92312], 1: [.635, .247, .141], 5: [.267, .318, .4] };
  const _HG3 = 'baseA,baseB,prismA,prismB,lightA,lightB,surgeLead,chimeLead,hotAnchor,semA,semB'.split(',');
  const _uCap = (k) => 'u' + k[0].toUpperCase() + k.slice(1);
  function computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode) {
    const sp = surge > 1e-4 ? M.min(1, M.max(0, surge)) : 0, cp = surge < -1e-4 ? M.min(1, M.max(0, -surge)) : 0;
    const p1m = sp > 0 ? M.pow(1 - sp, 1.45) : cp > 0 ? M.pow(1 - cp, 1.35) : 1;
    const sc = M.max(0, M.min(6, M.round(Number(spectrumCode) || 0))), semId = M.floor((Number(semanticCode) || 0) + .001);
    const bd = _H_BASE_D[sc] || _H_BASE_D[0], pd = _H_PRISM_D[sc] || _H_PRISM_D[0], ld = _H_LIGHT[sc] || _H_LIGHT[0];
    const semPair = (dark ? _H_SEM_D : _H_SEM_L)[semId < 1.5 ? 1 : semId < 2.5 ? 2 : 3];
    return {
      pre0: [sp > 0 ? M.sin(sp * M.PI) * (1 - .32 * sp) : cp > 0 ? M.sin(cp * M.PI) * (1 - .28 * cp) : 0, sp > 0 ? 1.15 * (1 - p1m) : cp > 0 ? .04 + .43 * (1 - p1m) : 0, cp > 0 ? .7 * p1m + .04 : 0, M.pow(M.max(0, M.min(1, presence)), .68)],
      pre1: [semId, semId > .5 ? M.max(0, M.min(1, 1 - (semanticCode - semId) / .98)) : 0, sc === 5 ? prism * .28 : prism, .6 * (1 + .08 * (speed - 1))],
      modes: [bd[0], pd[0], ld[0], sc === 0 ? 1 : 0],
      baseA: bd[1], baseB: bd[2], prismA: pd[1], prismB: pd[2], lightA: ld[1], lightB: ld[2],
      surgeLead: _HSL[sc] || _HSL[0], chimeLead: _HCL[sc] || _HCL[0], hotAnchor: _HHA[sc] || _HHA[0],
      semA: semPair[0], semB: semPair[1],
    };
  }
  function createBrandHorizonGLRenderer(canvas) {
    const gl = canvas?.getContext?.('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }) || null;
    if (!gl || gl.isContextLost?.()) return null;
    let prog = null, u = {};
    const free = () => { if (prog) gl.deleteProgram(prog); prog = null; };
    function build() {
      free();
      const built = linkGlProgram(gl, GLOW_VERT_SHADER, HORIZON_FRAGMENT_SHADER, 'uRes,uDpr,uTime,uDark,uReach,uIntensity,uPresence,uPrism,uSurge,uSpeed,uSpectrum,uSemantic,uPre0,uPre1,uSpecModes'.split(',').concat(_HG3.map(_uCap)));
      prog = built.prog; u = built.u;
    }
    try { build(); } catch { try { free(); } catch {} return null; }
    const u1 = (loc, v) => { if (loc) gl.uniform1f(loc, v); };
    const u3 = (loc, v) => { if (loc && typeof gl.uniform3f === 'function') gl.uniform3f(loc, v[0], v[1], v[2]); };
    const u4 = (loc, v) => { if (loc && typeof gl.uniform4f === 'function') gl.uniform4f(loc, v[0], v[1], v[2], v[3]); };
    return {
      mode: 'webgl2', build, isContextLost: () => Boolean(gl.isContextLost?.()),
      clear() { if (!prog || gl.isContextLost?.()) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0) {
        if (!prog || gl.isContextLost?.()) return;
        const hu = computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode);
        gl.viewport(0, 0, w, h); gl.useProgram(prog);
        gl.uniform2f(u.uRes, w, h); u1(u.uDpr, dpr); u1(u.uTime, timeSec);
        u1(u.uDark, dark ? 1 : 0); u1(u.uReach, reach); u1(u.uIntensity, intensity);
        u1(u.uPresence, presence); u1(u.uPrism, prism); u1(u.uSurge, surge);
        u1(u.uSpeed, speed); u1(u.uSpectrum, spectrumCode); u1(u.uSemantic, semanticCode);
        u4(u.uPre0, hu.pre0); u4(u.uPre1, hu.pre1); u4(u.uSpecModes, hu.modes);
        for (const k of _HG3) u3(u[_uCap(k)], hu[k]);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose(keep) { free(); if (!keep) try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {} },
    };
  }
  function sampleHorizonTone2D(spectrumCode, semanticCode, dark, phase, out) {
    const w = 0.5 + 0.5 * M.sin(phase * TAU);
    const s = (r, g, b) => { out[0] = r; out[1] = g; out[2] = b; return out; };
    if (semanticCode === 1) return dark ? s(242 + 8 * w, 184 + 28 * w, 75 + 47 * w) : s(217 - 37 * w, 119 - 36 * w, 6 + 3 * w);
    if (semanticCode === 2) return dark ? s(217 - 41 * w, 88 - 28 * w, 93 - 25 * w) : s(220 - 62 * w, 38 - 10 * w, 38 - 8 * w);
    if (semanticCode >= 3) return dark ? s(80 + 12 * w, 190 + 8 * w, 147 + 105 * w) : s(5 - 3 * w, 150 - 18 * w, 105 + 94 * w);
    if (spectrumCode === 6) return horizonPrismRgb(phase, out, 2);
    if (spectrumCode === 5) return dark ? s(158 + 58 * w, 168 + 56 * w, 185 + 52 * w) : s(68 + 38 * w, 81 + 40 * w, 102 + 43 * w);
    if (spectrumCode === 4) return dark ? s(209 + 33 * w, 139 + 45 * w, 51 + 24 * w) : s(217 - 37 * w, 119 - 36 * w, 6 + 3 * w);
    if (spectrumCode === 3) return dark ? s(112 + 69 * w, 92 + 51 * w, 209 + 36 * w) : s(124 - 45 * w, 58 + 12 * w, 237 - 8 * w);
    if (spectrumCode === 2) return dark ? s(49 + 43 * w, 134 + 64 * w, 255 - 3 * w) : s(37 - 35 * w, 99 + 33 * w, 235 - 36 * w);
    if (spectrumCode === 1) return dark ? s(168 + 64 * w, 86 + 72 * w, 58 + 35 * w) : s(194 - 28 * w, 89 + 16 * w, 52 - 22 * w);
    return horizonPrismRgb(phase, out, dark);
  }
  function createBrandHorizon2DRenderer(canvas) {
    const ctx = canvas?.getContext?.('2d') || null;
    if (!ctx) return null;
    let image = null, pixels = null;
    const prismRgb = [0, 0, 0], surgeRgb = [0, 0, 0], toneRgb = [0, 0, 0];
    const ensureImage = (w, h) => { if (!image || image.width !== w || image.height !== h) { image = ctx.createImageData(w, h); pixels = new Uint32Array(image.data.buffer); } };
    return {
      mode: '2d', build() {},
      clear() {
        if (typeof ctx.clearRect === 'function') ctx.clearRect(0, 0, canvas.width || 0, canvas.height || 0);
        else if (canvas.width > 0 && canvas.height > 0) { ensureImage(canvas.width, canvas.height); pixels.fill(0); ctx.putImageData(image, 0, 0); }
      },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0) {
        if (!w || !h) return;
        ensureImage(w, h); pixels.fill(0);
        const { max, min, sin, exp, pow, round, abs, floor, sqrt, log } = M;
        const cl01 = (v) => max(0, min(1, v)), cl255 = (v) => round(min(255, max(0, v))) & 255;
        const sTone = (dk, ph, out) => sampleHorizonTone2D(spectrumCode, semanticCode, dk, ph, out);
        const rEff = max(0.01, reach), stretchScale = 1 + 0.08 * (speed - 1), surgeUp = max(0, surge);
        const effPrism = spectrumCode === 5 ? prism * 0.28 : prism, hasPrism = effPrism > 0.0001, hasSurge = abs(surge) > 0.0001, customMode = spectrumCode > 0 || semanticCode > 0;
        const dprS = max(0.5, dpr), cssW = w / dprS, cssH = h / dprS, step = max(1, round(dpr));
        const effPresL = dark ? presence : pow(cl01(presence), 0.68), washGainL = dark ? 1 : (1.02 + 0.6 * cl01(intensity)), darkBreathMod = dark ? (0.68 + 0.56 * cl01(intensity)) : 1;
        const sp0 = surge > 0.0001 ? min(1, surge) : 0, cp0 = surge < -0.0001 ? min(1, -surge) : 0;
        const sEnv = sp0 ? sin(sp0 * M.PI) * (1 - 0.32 * sp0) : 0, fY0 = sp0 ? 1.15 * (1 - pow(1 - sp0, 1.45)) : 0;
        const cEnv = cp0 ? sin(cp0 * M.PI) * (1 - 0.28 * cp0) : 0, p1c = cp0 ? pow(1 - cp0, 1.35) : 1, rR0 = 0.04 + 0.43 * (1 - p1c), sY0 = 0.7 * p1c + 0.04;
        for (let py = 0; py < h; py += step) {
          const uvY = 1 - py / h, yNorm = uvY / rEff;
          if (yNorm > 1.48 + 0.25 * surgeUp) continue;
          const persp = 1 / (0.55 + uvY), gyBase = cssH * log(0.55 + uvY);
          for (let px = 0; px < w; px += step) {
            const uvX = px / w, cssX = px / dprS, waveA = sin(uvX * 5.2 - timeSec * 0.68), waveB = sin(uvX * 8.6 + timeSec * 0.46 + 1.4);
            const curtain = 0.5 + 0.32 * waveA + 0.18 * waveB, jut = (valueNoise(cssX / 220 + timeSec * 0.18, timeSec * 0.11) - 0.5) * 0.68 + (waveA * 0.65 + waveB * 0.35) * 0.24;
            const hJut = max(0, yNorm + 0.25 * stretchScale * jut), edgeFade = uvX < 0.3 ? 0.35 + 0.65 * smooth(uvX / 0.3) : uvX > 0.7 ? 0.35 + 0.65 * smooth((1 - uvX) / 0.3) : 1;
            const gVal = exp(-hJut * hJut * 4) * (0.76 + 0.42 * curtain) * edgeFade;
            let field = dark ? min(1, gVal * 1.12 * darkBreathMod * presence) : min(1, gVal * 1.12);
            if (!hasSurge && (dark ? field < 0.008 : field * effPresL < 0.008)) continue;
            const mixSky = 0.5 + 0.5 * sin(uvX * 3.2 + timeSec * 0.48), pPhase = uvX * 1.18 - timeSec * 0.18 + 0.28 * valueNoise(uvX * 3.1 + 1.7, yNorm * 1.6 - timeSec * 0.12) + 0.14 * yNorm;
            let baseR, baseG, baseB, dotR = 0, dotG = 0, dotB = 0;
            if (dark) {
              if (customMode) { sTone(true, uvX * 0.8 + timeSec * 0.12, toneRgb); baseR = toneRgb[0]; baseG = toneRgb[1]; baseB = toneRgb[2]; }
              else { baseR = 49 + 43 * mixSky; baseG = 134 + 64 * mixSky; baseB = 255 - 3 * mixSky; }
            } else {
              if (customMode) { sTone(false, pPhase, prismRgb); sTone(false, uvX * 0.5 + timeSec * 0.08, toneRgb); }
              else { horizonPrismRgb(pPhase, prismRgb, false); toneRgb[0] = 37 - 35 * mixSky; toneRgb[1] = 99 + 33 * mixSky; toneRgb[2] = 235 - 36 * mixSky; }
              const causticsL = 0.48 + 0.52 * smooth((jut + 0.24) / 0.5), ep2 = customMode ? effPrism : prism, dW = min(0.94, (0.48 + 0.46 * ep2) * (0.58 + 0.42 * causticsL));
              baseR = toneRgb[0] + (prismRgb[0] - toneRgb[0]) * dW; baseG = toneRgb[1] + (prismRgb[1] - toneRgb[1]) * dW; baseB = toneRgb[2] + (prismRgb[2] - toneRgb[2]) * dW;
              const dm = min(0.9, 0.26 + ep2 * 0.64);
              dotR = (customMode ? toneRgb[0] * 0.86 : 32) * (1 - dm) + prismRgb[0] * 0.92 * dm;
              dotG = (customMode ? toneRgb[1] * 0.86 : 85) * (1 - dm) + prismRgb[1] * 0.92 * dm;
              dotB = (customMode ? toneRgb[2] * 0.86 : 202) * (1 - dm) + prismRgb[2] * 0.92 * dm;
            }
            let dotBoost = 0;
            if (hasPrism || hasSurge) {
              if (dark && hasPrism) {
                sTone(true, pPhase + 0.18, prismRgb);
                const wP = min(0.92, (0.35 + 0.65 * effPrism) * smooth((field - 0.04) / 0.32) * (1 - 0.18 * smooth((field - 0.72) / 0.27)) * (0.62 + 0.38 * smooth((jut + 0.24) / 0.5)));
                baseR += (prismRgb[0] - baseR) * wP; baseG += (prismRgb[1] - baseG) * wP; baseB += (prismRgb[2] - baseB) * wP;
              }
              if (sp0) {
                const xRel = (uvX - 0.5) * 2, xSpan = smooth(uvX / 0.22) * (1 - smooth((uvX - 0.78) / 0.22)), dy = yNorm - (fY0 - 0.15 * xRel * xRel + 0.06 * jut);
                const arc = (dy >= 0 ? exp(-dy * dy * 24) : exp(-dy * dy * 5.2)) * sEnv * xSpan;
                field = min(1, field + arc * 0.52 * (dark ? presence : 1));
                sTone(dark, pPhase + dy * 1.3 - sp0 * 0.35, surgeRgb);
                const wA = min(0.88, arc * 0.82);
                baseR += ((customMode ? surgeRgb[0] : dark ? 92 : 37) * 0.34 + surgeRgb[0] * 0.66 - baseR) * wA;
                baseG += ((customMode ? surgeRgb[1] : dark ? 198 : 99) * 0.34 + surgeRgb[1] * 0.66 - baseG) * wA;
                baseB += ((customMode ? surgeRgb[2] : dark ? 252 : 235) * 0.34 + surgeRgb[2] * 0.66 - baseB) * wA;
                dotBoost += arc * 0.58 * (dark ? presence : 1);
              } else if (cp0) {
                const rx = abs(uvX - 0.5), dr = (rx - rR0) / 0.135, dsy = yNorm - sY0;
                const chime = (exp(-dr * dr) + 0.32 * (1 - cp0) * expClamp(rx * rx * 18)) * exp(-dsy * dsy * 13.5) * (1 - smooth((yNorm - 1.05) / 0.3)) * cEnv;
                field = min(1, field + chime * 0.46 * (dark ? presence : 1));
                sTone(dark, uvX * 1.5 + rx * 2 - cp0 * 0.35, surgeRgb);
                const wC = min(0.88, chime * 0.84);
                baseR += ((customMode ? surgeRgb[0] : dark ? 214 * 0.78 + surgeRgb[0] * 0.22 : 2 * 0.55 + surgeRgb[0] * 0.45) - baseR) * wC;
                baseG += ((customMode ? surgeRgb[1] : dark ? 238 * 0.78 + surgeRgb[1] * 0.22 : 132 * 0.55 + surgeRgb[1] * 0.45) - baseG) * wC;
                baseB += ((customMode ? surgeRgb[2] : dark ? 255 * 0.78 + surgeRgb[2] * 0.22 : 199 * 0.55 + surgeRgb[2] * 0.45) - baseB) * wC;
                dotBoost += chime * 0.42 * (dark ? presence : 1);
              }
            }
            if (dark ? field < 0.008 : field * effPresL < 0.008) continue;
            const gx = (cssX - cssW * 0.5) * persp, gy = gyBase + 10 * sin(gx * 0.007 + timeSec * 0.42) - timeSec * 1.4;
            const cX = gx / 7 - floor(gx / 7) - 0.5, cY = gy / 7 - floor(gy / 7) - 0.5, dist = sqrt(cX * cX + cY * cY);
            const band = min(1, smooth((field - 0.25) / 0.25) * (1 - smooth((field - 0.72) / 0.26)) + dotBoost);
            let fillA, dotA, R, G, B;
            if (dark) {
              dotA = dist < 0.26 ? (1 - smooth((dist - 0.12) / 0.14)) * band * 0.65 : 0; fillA = field * 0.48;
              const dL = spectrumCode === 5 ? 36 : 56;
              R = cl255(baseR + dotA * (spectrumCode === 5 ? 36 : 72)); G = cl255(baseG + dotA * dL); B = cl255(baseB + dotA * (spectrumCode === 5 ? 38 : 24));
            } else {
              fillA = min(0.84, field * 0.66 * washGainL * effPresL);
              dotA = dist < 0.24 ? min(0.88, (1 - smooth((dist - 0.14) / 0.1)) * band * (0.52 + 0.44 * sqrt(fillA)) * effPresL) : 0;
              const hL = 0.24 * smooth((field - 0.65) / 0.35), compA = fillA + dotA * (1 - fillA);
              if (compA <= 0.002) continue;
              const wF = (fillA * (1 - dotA)) / compA, wD = dotA / compA;
              R = cl255((baseR * (1 - hL) + (customMode ? baseR * 0.85 : 46) * hL) * wF + dotR * wD);
              G = cl255((baseG * (1 - hL) + (customMode ? baseG * 0.85 : 92) * hL) * wF + dotG * wD);
              B = cl255((baseB * (1 - hL) + (customMode ? baseB * 0.85 : 235) * hL) * wF + dotB * wD);
            }
            const A = round(cl01(fillA + dotA * (1 - fillA)) * 255) & 255;
            if (A === 0) continue;
            const packed = LITTLE_ENDIAN ? ((A << 24) | (B << 16) | (G << 8) | R) >>> 0 : ((R << 24) | (G << 16) | (B << 8) | A) >>> 0;
            for (let sy = 0; sy < step && py + sy < h; sy++) for (let sx = 0, ro = (py + sy) * w + px; sx < step && px + sx < w; sx++) pixels[ro + sx] = packed;
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
  }
  const expClamp = (v) => (v > 40 ? 0 : M.exp(-v));
  function parseAmbientScale(raw) {
    if (raw === null || raw === undefined || raw === '') return 1;
    const n = Number(raw);
    return !Number.isFinite(n) ? 1 : n <= 0 ? 0 : M.max(0, M.min(1, n > 1 ? n / 100 : n));
  }

  function mountBrandHorizonGlow(canvas, opts = {}) {
    if (!canvas) {
      return {
        mode: 'none', resize() {}, invalidate() {}, clear() {}, draw() {}, dispose() {},
        setAuraParams: () => ({ ...DEFAULT_HORIZON_AURA }), getAuraParams: () => ({ ...DEFAULT_HORIZON_AURA }),
        getExtendedState: () => ({ ...DEFAULT_HORIZON_AURA, spectrum: 'default', semantic: 'none', ambientIntensity: 1, sleeping: true }),
        drawStaticSnapshot: () => false, isSleeping: () => true, isContextLost: () => false,
      };
    }
    const extRen = opts.externalRenderer || null;
    const ren = pickRen(canvas, opts, () => createBrandHorizonGLRenderer(canvas), () => createBrandHorizon2DRenderer(canvas));
    let cssW = M.max(0, Number(opts.width ?? canvas.clientWidth ?? 0)), cssH = M.max(0, Number(opts.height ?? canvas.clientHeight ?? 0));
    const maxDpr = extRen ? 2 : 1.75;
    let dpr = M.max(0.5, M.min(maxDpr, Number(opts.dpr || 1)));
    const bAura = {
      reach: clampFinite(opts.reach, DEFAULT_HORIZON_AURA.reach, 0.05, 1),
      prism: clampFinite(opts.prism, DEFAULT_HORIZON_AURA.prism, 0, 1),
      surge: clampFinite(opts.surge, DEFAULT_HORIZON_AURA.surge, -1, 1),
      speed: clampFinite(opts.speed, DEFAULT_HORIZON_AURA.speed, 0, 3),
    };
    const aAura = { ...bAura };
    let bSpec = opts.spectrum !== undefined ? String(opts.spectrum) : (opts.accent !== undefined ? String(opts.accent) : null);
    let bSem = opts.semantic !== undefined ? String(opts.semantic) : 'none', bAmb = clampFinite(opts.ambientIntensity, 1, 0, 1);
    let aSpec = bSpec || 'default', aSem = bSem, aAmb = bAmb;
    let hasCust = Boolean(extRen) || opts.reach !== undefined || opts.prism !== undefined || opts.surge !== undefined || opts.speed !== undefined;
    let startMs = null, lastClk = null, lastRaw = null, flowSec = 0, lastDraw = -Infinity;
    let lDark = null, lStr = -1, lReach = -1, lPrism = -1, lSurge = -9, lSpeed = -1;
    let lSpec = -1, lSem = -1, semMix = 0, holdSem = 0, clrZ = false, stale = true, slp = false;
    const onCL = (e) => { e?.preventDefault?.(); try { opts?.onContextLost?.(e); } catch {} };
    const onCR = () => { try { ren?.build?.(); } catch {} stale = true; };
    if (!extRen && canvas.addEventListener) { canvas.addEventListener('webglcontextlost', onCL); canvas.addEventListener('webglcontextrestored', onCR); }
    function syncSize(w, h, ndIn) {
      const nw = M.max(0, M.round(Number(w || 0))), nh = M.max(0, M.round(Number(h || 0)));
      const nd = M.max(0.5, M.min(maxDpr, Number(ndIn || dpr || 1)));
      if (extRen) {
        if (extRen.resize(nw, nh, nd)) { cssW = nw; cssH = nh; dpr = nd; clrZ = false; stale = true; }
        return;
      }
      const pw = M.max(1, M.round(nw * nd)), ph = M.max(1, M.round(nh * nd));
      if (nw !== cssW || nh !== cssH || nd !== dpr || canvas.width !== pw || canvas.height !== ph) {
        cssW = nw; cssH = nh; dpr = nd;
        if (nw > 0 && nh > 0) { canvas.width = pw; canvas.height = ph; }
        clrZ = false; stale = true;
      }
    }
    if (!extRen && cssW > 0 && cssH > 0 && (!canvas.width || !canvas.height)) syncSize(cssW, cssH, dpr);
    function setAuraParams(ex) {
      if (!ex || typeof ex !== 'object') {
        Object.assign(bAura, DEFAULT_HORIZON_AURA);
        bSpec = null; bSem = aSem = 'none'; bAmb = aAmb = 1; aSpec = 'default'; hasCust = Boolean(extRen);
      } else {
        if (ex.reach !== undefined) bAura.reach = clampFinite(ex.reach, bAura.reach, 0.05, 1);
        if (ex.prism !== undefined) bAura.prism = clampFinite(ex.prism, bAura.prism, 0, 1);
        if (ex.surge !== undefined) bAura.surge = clampFinite(ex.surge, bAura.surge, -1, 1);
        if (ex.speed !== undefined) bAura.speed = clampFinite(ex.speed, bAura.speed, 0, 3);
        if (ex.spectrum !== undefined || ex.accent !== undefined) bSpec = aSpec = String(ex.spectrum ?? ex.accent);
        if (ex.semantic !== undefined) bSem = aSem = String(ex.semantic);
        if (ex.ambientIntensity !== undefined) bAmb = aAmb = clampFinite(ex.ambientIntensity, bAmb, 0, 1);
        hasCust = true;
      }
      Object.assign(aAura, bAura); stale = true;
      return { ...aAura };
    }
    const clearCv = () => { ren?.clear?.(); clrZ = true; slp = true; };
    function renderIn(nowIn, arg1 = {}, sArg, exArg, fStatic = false) {
      if (!ren) return false;
      if (extRen) { if (!extRen.canDraw()) return false; }
      else if (canvas.width <= 0 || canvas.height <= 0 || isCanvasDocHidden(canvas)) return false;
      if (fStatic && nowIn && typeof nowIn === 'object') { exArg = sArg; sArg = arg1; arg1 = nowIn; nowIn = 0; }
      const isObj = typeof arg1 === 'object' && arg1 !== null;
      let still = fStatic, dark = true, rawS = 1, ex = null;
      if (isObj) {
        still = fStatic || Boolean(arg1.still || arg1.staticSnapshot);
        dark = arg1.dark !== false; rawS = arg1.strength ?? arg1.prismStrength ?? 1;
        const nest = sArg && typeof sArg === 'object' ? sArg : (arg1.extra && typeof arg1.extra === 'object' ? arg1.extra : null);
        if (nest || arg1.reach !== undefined || arg1.prism !== undefined || arg1.surge !== undefined || arg1.speed !== undefined || arg1.spectrum !== undefined || arg1.accent !== undefined || arg1.semantic !== undefined || arg1.ambientIntensity !== undefined || arg1.continuous !== undefined) {
          ex = nest ? { ...arg1, ...nest } : arg1;
        }
      } else {
        dark = arg1 !== false; rawS = sArg ?? 1; ex = exArg && typeof exArg === 'object' ? exArg : null;
        still = fStatic || Boolean(ex && (ex.still || ex.staticSnapshot));
      }
      const amb = ex && ex.ambientIntensity !== undefined ? clampFinite(ex.ambientIntensity, bAmb, 0, 1) : bAmb;
      aAmb = amb;
      const str = clampFinite(rawS, 1, 0, 1) * amb;
      if (amb <= 0 || (fStatic && str <= 0)) { if (!clrZ) clearCv(); else slp = true; return false; }
      const reach = ex?.reach !== undefined ? clampFinite(ex.reach, bAura.reach, 0.05, 1) : bAura.reach;
      const prism = ex?.prism !== undefined ? clampFinite(ex.prism, bAura.prism, 0, 1) : bAura.prism;
      const surge = ex?.surge !== undefined ? clampFinite(ex.surge, bAura.surge, -1, 1) : bAura.surge;
      const speed = ex?.speed !== undefined ? clampFinite(ex.speed, bAura.speed, 0, 3) : bAura.speed;
      const rawSp = ex && (ex.spectrum !== undefined || ex.accent !== undefined) ? (ex.spectrum ?? ex.accent) : bSpec;
      const specC = rawSp != null ? resolveHorizonSpectrumCode(rawSp) : detectHostSpectrumCode(canvas, dark);
      const rawSem = ex?.semantic !== undefined ? ex.semantic : bSem, semC = resolveHorizonSemanticCode(rawSem);
      aAura.reach = reach; aAura.prism = prism; aAura.surge = surge; aAura.speed = speed;
      aSpec = rawSp || (specC === 1 ? 'warm' : 'default'); aSem = String(rawSem || 'none');

      const rawNow = Number(nowIn || 0);
      const inSec = !extRen && (Boolean(ex?.timeUnit === 'sec') || (!isObj && lastRaw !== null && rawNow > 0 && rawNow < 1e4 && M.abs(rawNow - lastRaw) > 0 && M.abs(rawNow - lastRaw) < 0.5));
      lastRaw = rawNow;
      const nowMs = inSec ? rawNow * 1000 : rawNow;
      if (startMs === null) startMs = nowMs;
      const ext = Boolean(ex) || hasCust, realSec = still ? 0 : M.max(0, (nowMs - startMs) / 1000);
      const ramp = still || fStatic || ext ? 1 : -(M.cos(M.PI * M.min(1, M.max(0, realSec / 1.4))) - 1) * 0.5;
      const baseP = M.max(0.22, ramp);
      const dirty = fStatic || dark !== lDark || specC !== lSpec || semC !== lSem || M.abs((semC > 0 ? 1 : 0) - semMix) > 0.005 || M.abs(str - lStr) >= 0.005 || M.abs(reach - lReach) >= 0.002 || M.abs(prism - lPrism) >= 0.002 || M.abs(surge - lSurge) >= 0.001 || M.abs(speed - lSpeed) >= 0.005;
      const gap = ren.mode === 'webgl2' || extRen ? 0 : ext ? 14 : baseP < 1 ? 33 : 42;
      if (!extRen && !stale && !dirty && (still || (gap > 0 && M.abs(nowMs - lastDraw) < gap))) { if (fStatic) slp = true; return false; }
      let dt = 0;
      if (fStatic) { if (flowSec === 0) flowSec = 2.4; lastClk = nowMs; slp = true; }
      else if (still) { lastClk = nowMs; slp = true; }
      else {
        slp = false;
        if (lastClk === null || nowMs < lastClk) { if (lastClk === null && !extRen) flowSec = M.min(2.4, realSec * speed); lastClk = nowMs; }
        else { dt = M.min(0.35, M.max(0, (nowMs - lastClk) / 1000)); lastClk = nowMs; flowSec += dt * speed; }
      }
      if (semC > 0) holdSem = semC;
      if (fStatic || still) semMix = semC > 0 ? 1 : 0;
      else { const tgt = semC > 0 ? 1 : 0; semMix += (tgt - semMix) * M.min(1, M.max(0.04, dt / 0.45)); if (M.abs(tgt - semMix) < 0.01) semMix = tgt; }
      const effSem = holdSem > 0 && semMix > 0.005 ? holdSem + (1 - semMix) * 0.98 : 0;
      const breath = fStatic ? 0.64 : still ? 0.58 : 0.46 + 0.24 * M.sin(flowSec * 1.15) + 0.06 * M.sin(flowSec * 2.05 + 0.9);
      const inten = !ext && str >= 0.999 ? breath * (0.2 + 0.8 * str) : breath * (0.55 + 0.45 * str);
      const pres = baseP * (str <= 0 ? 0 : str >= 0.999 ? 1 : M.pow(str, 0.78));
      ren.draw(canvas.width || 0, canvas.height || 0, dpr, 12 + flowSec, dark, inten, pres, reach, prism, surge, speed, specC, effSem, { still: Boolean(still), continuous: Boolean(ex?.continuous) });
      clrZ = stale = false;
      lastDraw = nowMs; lDark = dark; lStr = str; lReach = reach; lPrism = prism; lSurge = surge; lSpeed = speed; lSpec = specC; lSem = semC;
      return true;
    }
    return {
      mode: ren ? ren.mode : 'none', isContextLost: () => Boolean(ren?.isContextLost?.()),
      getBufferSize: () => (ren?.getBufferSize ? ren.getBufferSize() : { width: canvas.width || 0, height: canvas.height || 0, dpr }),
      releaseBackingStore() { stale = true; slp = true; ren?.releaseBackingStore?.(); },
      resize: syncSize, invalidate() { stale = true; }, clear: clearCv, setAuraParams,
      getAuraParams: () => ({ ...aAura }),
      getExtendedState: () => ({ ...aAura, spectrum: aSpec, semantic: aSem, ambientIntensity: aAmb, sleeping: slp || Boolean(ren?.isSleeping?.()) }),
      isSleeping: () => slp || Boolean(ren?.isSleeping?.()),
      draw: (n, a = {}, s, e) => renderIn(n, a, s, e, false),
      drawStaticSnapshot: (n, a = {}, s, e) => { stale = true; return renderIn(n, a, s, e, true); },
      dispose(keep) {
        slp = true;
        if (!extRen && canvas.removeEventListener) { canvas.removeEventListener('webglcontextlost', onCL); canvas.removeEventListener('webglcontextrestored', onCR); }
        ren?.dispose(keep);
      },
    };
  }
  const WORKER_SHADERS = Object.freeze({ glowVs: GLOW_VERT_SHADER, glowFs: HORIZON_FRAGMENT_SHADER, fieldVs: VERTEX_SHADER, fieldFs: FRAGMENT_SHADER });
  return {
    RIPPLE, SPECTRUM, SPECTRUM_LIGHT, HORIZON_SPECTRUM, HORIZON_PRISM_STOPS, HORIZON_DAYLIGHT_STOPS,
    HORIZON_SPECTRUM_MODES, HORIZON_SEMANTIC_MODES, HORIZON_FRAGMENT_SHADER, GLOW_VERT_SHADER, GLOW_FRAG_SHADER,
    VERTEX_SHADER, FRAGMENT_SHADER, WORKER_SHADERS, getGlyphSpectrumStops, computeHorizonUniforms, packFieldDrawParams, detectHostSpectrumCode,
    DEFAULT_HORIZON_AURA, GLYPHS, TANH_LUT, fTanh, hash, valueNoise, fractalNoise, glyphIndex, cloudClear, patchClear,
    spectrumRgb, horizonPrismRgb, resolveHorizonSpectrumCode, resolveHorizonSemanticCode, resolveHorizonDpr,
    computeNebulaLobes, createWaveField, parseCssColorToRgb, parseAmbientScale, createGlyphField, mountBrandHorizonGlow,
  };
});

    const optics = module.exports;
    const whaleImage = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2236%22%20height%3D%2236%22%20viewBox%3D%220%200%2036%2036%22%20shape-rendering%3D%22crispEdges%22%3E%0A%20%20%3Cpath%20fill%3D%22%232551ab%22%20d%3D%22M3%2015h2v-3h4v-2h10v1h4v3h2v2h2v-4h-2V8h3v2h2V8h4v4h-2v3h-2v5h-3v3h-4v3H10v-2H6v-3H3z%22%2F%3E%0A%20%20%3Cpath%20fill%3D%22%235089fa%22%20d%3D%22M3%2015h2v-3h4v-2h10v1h4v3h2v5h-4v2H7v-2H3zM27%2016v-4h-2V8h3v2h2V8h4v4h-2v3h-2v2z%22%2F%3E%0A%20%20%3Cpath%20fill%3D%22%2391caff%22%20d%3D%22M6%2013h3v-2h7v2H9v2H6z%22%2F%3E%0A%20%20%3Cpath%20fill%3D%22%23a5d5ff%22%20d%3D%22M5%2019h5v1h7v2h4v2H10v-2H7v-1H5z%22%2F%3E%0A%20%20%3Cpath%20fill%3D%22%233568ca%22%20d%3D%22M16%2018h7v2h-2v3h-3v-2h-2z%22%2F%3E%0A%20%20%3Cpath%20fill%3D%22%23132b50%22%20d%3D%22M8%2016h3v3H8z%22%2F%3E%3Cpath%20fill%3D%22%23fff%22%20d%3D%22M8%2016h1v1H8z%22%2F%3E%0A%3C%2Fsvg%3E%0A";
    const stylesheet = "/* DeepSeek Harness materials, 2026-12-01. Preset base colors follow Prism v1.0.8. */\nbody[data-whale-tone] {\n  --wp-base: #f4f7fb;\n  --wp-rail: #e8eef6;\n  --wp-glass: rgb(253 254 255 / .82);\n  --wp-ink: #182237;\n  --wp-edge: rgb(72 96 130 / .20);\n  --wp-specular: rgb(255 255 255 / .78);\n  --wp-drop: rgb(49 72 108 / .13);\n  --wp-sheen: rgb(62 119 238 / .13);\n}\nbody[data-whale-tone]:not([data-wp-palette=host]) {\n  --dsw-alias-bg-base: var(--wp-base);\n  --dsw-specific-sidebar-fill: var(--wp-rail);\n  --dsw-specific-input-major: var(--wp-glass);\n  --dsw-alias-label-primary: var(--wp-ink);\n  --dsw-menu-surface-fill: var(--wp-glass);\n  --dsw-specific-menu: var(--wp-glass);\n}\nbody[data-ds-dark-theme][data-whale-tone] {\n  --wp-base: #0e0e11;\n  --wp-rail: #09090b;\n  --wp-glass: rgb(30 31 37 / .86);\n  --wp-ink: #eeedf2;\n  --wp-edge: rgb(197 207 232 / .18);\n  --wp-specular: rgb(223 231 255 / .10);\n  --wp-drop: rgb(0 0 0 / .35);\n  --wp-sheen: rgb(118 149 255 / .10);\n}\nbody[data-whale-tone=warm] { --wp-base: #f6f4ee; --wp-rail: #ebe6dc; --wp-glass: rgb(255 251 242 / .86); --wp-ink: #302b24; }\nbody[data-ds-dark-theme][data-whale-tone=warm] { --wp-base: #141413; --wp-rail: #10100f; --wp-glass: rgb(36 34 32 / .86); --wp-ink: #eee9df; }\n/* On macOS the sidebar column paints its own vibrancy tint above the window. */\nhtml[data-platform='darwin'] body[data-ds-dark-theme][data-whale-tone]:not([data-wp-palette=host]) {\n  --dsw-specific-sidebar-tint: var(--wp-rail);\n  --dsw-specific-sidebar-wash-top: transparent;\n  --dsw-specific-sidebar-wash-bottom: transparent;\n  --dsw-specific-sidebar-glass-fill: color-mix(in srgb,var(--wp-ink) 7%,var(--wp-rail));\n  --dsw-specific-sidebar-glass-hover: color-mix(in srgb,var(--wp-ink) 12%,var(--wp-rail));\n}\n[data-whale-tone] [data-composer-card] {\n  background: linear-gradient(135deg,var(--wp-specular),transparent 42%),var(--wp-glass);\n  border-radius: 17px;\n  box-shadow: inset 0 0 0 1px var(--wp-edge), inset 0 1px var(--wp-specular), 0 8px 28px -9px var(--wp-drop);\n  transition: box-shadow .22s ease-out;\n}\n/* Blur the backing, never the card's fixed-position menus or its text. */\n[data-whale-tone] [data-composer-card]::before {\n  content: ''; position: absolute; inset: 0; border-radius: inherit;\n  pointer-events: none; z-index: -1; backdrop-filter: blur(20px);\n}\n[data-whale-tone] [data-composer-card]:focus-within {\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wp-accent,#658bdf) 58%,var(--wp-edge)), inset 0 1px var(--wp-specular), 0 7px 26px var(--wp-sheen);\n}\n[data-whale-tone] [data-message-bubble], [data-whale-tone] [data-turn-trigger] {\n  background: linear-gradient(145deg,var(--wp-specular),transparent 70%),var(--wp-glass);\n  box-shadow: inset 0 0 0 1px var(--wp-edge);\n}\n[data-whale-tone] [data-chat-flow] pre {\n  border-radius: 9px; box-shadow: inset 0 0 0 1px var(--wp-edge);\n}\n[data-whale-tone] [data-chat-flow] kbd, [data-whale-tone] [data-provider-id][data-model-id] {\n  border-radius: 5px; padding: .1em .35em;\n  background: linear-gradient(var(--wp-specular),transparent),var(--wp-sheen);\n}\n[data-whale-tone] [data-sidebar-scrollport] [aria-current=page],\n[data-whale-tone] [data-sidebar-scrollport] [aria-selected=true] {\n  background: linear-gradient(100deg,var(--wp-sheen),transparent);\n  box-shadow: inset 2px 0 var(--wp-accent,#6092ed);\n}\n.wp-sea { position: absolute; inset: 0; overflow: clip; z-index: -1; pointer-events: none; }\n.wp-sea canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }\n[data-whale-tone] [data-home-whale] { filter: none; color: #528bff; --home-whale-code-ink: #528bff; }\n.wp-whale {\n  position: relative; display: inline-grid; place-items: center; padding: 0; border: 0;\n  background: transparent; cursor: grab; user-select: none; touch-action: none; vertical-align: middle;\n}\n.wp-whale:active { cursor: grabbing; }\n.wp-whale:focus-visible, .wp-tone select:focus-visible { outline: 2px solid #5982ef; outline-offset: 2px; border-radius: 4px; }\n.wp-whale img { width: 118%; height: 150%; max-width: none; pointer-events: none; image-rendering: pixelated; }\n.wp-dock { display: inline-flex; gap: 6px; align-items: center; }\n.wp-vial {\n  display: inline-block; position: relative; width: 28px; height: 8px; border: 1px solid var(--wp-edge);\n  border-radius: 3px 7px 7px 3px; background: linear-gradient(0deg,var(--wp-sheen),var(--wp-specular));\n  box-shadow: inset 0 1px 1px var(--wp-specular); overflow: hidden;\n}\n.wp-vial::before {\n  content: ''; display: block; width: var(--wp-level); height: 100%; border-radius: inherit;\n  background: linear-gradient(0deg,#3a60c7,#5f9af4 55%,#b0e6ff); transition: width .5s ease;\n}\n@media (prefers-reduced-motion: no-preference) {\n  .wp-whale:hover img { animation: wp-swim 1.4s ease-in-out alternate infinite; }\n  @keyframes wp-swim { from { transform: translateY(1px) rotate(2deg); } to { transform: translateY(-2px) rotate(-4deg); } }\n}\n@media (prefers-reduced-motion: reduce) {\n  [data-whale-tone] [data-composer-card], .wp-vial::before { transition: none; }\n}\n/* The host retains the actual model choices, keyboard navigation and action handlers. */\n[data-whale-tone] [role=menu][id$=\"-models\"] [role=menuitemradio] {\n  border-radius: 8px;\n  background: linear-gradient(140deg,var(--wp-specular),transparent 65%);\n  box-shadow: inset 0 0 0 1px var(--wp-edge);\n  margin-block: 2px;\n}\n[data-whale-tone] [role=menu][id$=\"-models\"] [role=menuitemradio][aria-checked=true] {\n  background: linear-gradient(130deg,var(--wp-sheen),transparent);\n  box-shadow: inset 2px 0 #6997f5,inset 0 0 0 1px var(--wp-edge);\n}\n[data-whale-tone] [role=menu][id$=\"-models\"] [role=menuitemradio]:is(:focus-visible,[data-highlighted]) {\n  outline: 1px solid #739bea; outline-offset: -1px;\n}\n[data-whale-tone] [data-variant=think][data-expanded] {\n  border-inline-start: 2px solid color-mix(in srgb,#70a3fa 60%,transparent);\n  padding-inline-start: 8px;\n}\n[data-whale-tone] [data-variant=think][data-state=running] [data-shimmer-decoration] { color: #79b2fa; }\n@media (prefers-reduced-motion: no-preference) {\n  [data-whale-tone] [data-chat-flow] [data-streaming=true] { animation: wp-appear .26s ease-out both; }\n  @keyframes wp-appear { from { opacity: .65; } to { opacity: 1; } }\n}\n[data-whale-tone] [data-composer-card]:focus-within::before {\n  z-index: 0; padding: 1px;\n  background: linear-gradient(104deg,#7daafac9,transparent 26%,transparent 60%,#b7a5e584 82%,#9ad2e87a);\n  mask: linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0); mask-composite: exclude;\n}\n\n/* Adapted from Obsidian Prism v1.0.8 on 2026-12-01 for the Harness composer stage. */\n.ag-cs-crab{position:absolute;right:6px;bottom:100%;z-index:8;width:104px;height:72px;pointer-events:none;user-select:none;transition:opacity .15s ease}\n.ag-cs-crab:not(.ag-cs-dual-stage):not([data-ready]){visibility:hidden}\n.ag-cs-crab.ag-cs-dual-stage,.ag-cs-dual-stage{\nposition:absolute;inset-inline:0;width:auto;bottom:calc(100% - 9px);height:84px;z-index:22;visibility:visible;pointer-events:none;user-select:none;overflow:visible;\n& .ag-v2-mascot-actor{position:absolute;inset:auto auto 0 0;width:96px;height:84px;pointer-events:auto;cursor:grab;touch-action:none;transition:transform .22s cubic-bezier(.22,1,.36,1);outline:0;&:is(:focus,:focus-visible){outline:none !important;box-shadow:none !important;}&::after{content:\"\";position:absolute;left:50%;bottom:5px;width:44px;height:8px;transform:translateX(-50%);border-radius:999px;background:radial-gradient(50% 50% at 50% 50%,#0000006B,#00000029 58%,#0000);pointer-events:none;z-index:0}&:is(:active,[data-direct=\"1\"]){transition:none!important;will-change:transform}&:is(:active,[data-dragging=\"1\"]){cursor:grabbing!important}}\n& .ag-v2-mascot-canvas{position:relative;z-index:1;width:96px;height:84px;display:block;image-rendering:pixelated;pointer-events:none}\n& .ag-v2-mini-pile{position:absolute;left:12px;bottom:1px;height:32px;display:none;align-items:flex-end;pointer-events:none;z-index:20}\n& .ag-v2-mini-crab-canvas{position:absolute;inset:auto auto 0 0;width:40px;height:32px;image-rendering:pixelated;pointer-events:none;transition:transform .1s linear;&:is(:active,[data-direct=\"1\"]){transition:none!important;will-change:transform}&:is(:active,[data-dragging=\"1\"]){cursor:grabbing!important}}\n}\n\n[data-content-phase=hero]:has(.wp-studio) [data-conversation-scroll]{flex:0 1 auto;min-height:0;justify-content:flex-end;overflow:visible;scrollbar-gutter:auto}\n[data-content-phase=hero]:has(.wp-studio) [data-composer-seat]{width:100%;margin:0 auto}\n[data-content-phase=hero]:has(.wp-studio) [data-composer-seat] [class$=\"_composerHero\"]{padding-bottom:12px}\n[data-content-phase=hero]:has(.wp-studio) [data-composer-seat] [class$=\"_composerHero\"] > div:first-child{display:none}\n.wp-studio{flex:1 1 auto;min-height:0;overflow:auto;scrollbar-width:none;container:studio / size;padding:clamp(4px,1vh,10px) 16px 6px;box-sizing:border-box;color:var(--wp-ink)}\n.wp-studio-wrap{font-family:\"Avenir Next\",\"Yuanti SC\",\"PingFang SC\",\"Microsoft YaHei UI\",system-ui,sans-serif;line-height:1.35;max-width:var(--dsh-composer-card-max-width);margin:auto}\n.wp-studio h2{display:flex;align-items:center;gap:9px;font-size:clamp(18px,2vw,21px);line-height:1.32;letter-spacing:.01em;margin:0 0 10px;font-weight:500}\n.wp-studio h2 img{width:25px;height:25px}\n.wp-panel{width:min(100%,468px);box-sizing:border-box;padding:13px;font-size:12px;line-height:18px;border-radius:13px;border:1px solid var(--wp-edge);background:linear-gradient(160deg,var(--wp-sheen),transparent 32%),color-mix(in srgb,var(--wp-base) 96%,transparent);box-shadow:inset 0 1px var(--wp-specular),0 6px 22px var(--wp-drop)}\n.wp-panel button,.wp-panel select,.wp-suggestions button,.wp-model-trigger,.wp-routes button,.wp-picker button{font:inherit;color:inherit;cursor:pointer}\n.wp-tabs{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--wp-edge);border-radius:18px;background:var(--wp-base)}\n.wp-tabs button{border:1px solid transparent;background:none;border-radius:16px;padding:2px 9px;font-size:12px;line-height:18px;white-space:nowrap;color:var(--dsw-alias-label-secondary)}\n.wp-tabs button[aria-pressed=true],.wp-routes button[aria-pressed=true]{background:var(--wp-glass);box-shadow:inset 0 0 0 1px var(--wp-edge);color:var(--wp-ink)}\n.wp-tabs button[aria-pressed=true]{font-weight:600}\n.wp-filters{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 10px}.wp-filters select,.wp-routes button,.wp-model-trigger{border:1px solid var(--wp-edge);background:var(--wp-glass);border-radius:7px;padding:4px 7px;max-width:100%}\n.wp-filters select{height:24px;max-width:min(156px,100%);padding:0 8px;font-size:11px;font-weight:500;text-overflow:ellipsis}\n.wp-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}\n.wp-cards>div{border-radius:9px;border:1px solid color-mix(in srgb,var(--wp-edge) 72%,transparent);box-shadow:inset 0 1px var(--wp-specular);background:var(--wp-glass);box-sizing:border-box;padding:8px 10px;min-height:46px;font-size:10.5px;font-weight:500;line-height:15px;letter-spacing:.02em;color:var(--dsw-alias-label-secondary)}\n.wp-cards strong{display:block;font:600 14.5px/20px ui-monospace,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.025em;color:var(--wp-ink);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.wp-cards .wp-model-value{font-family:inherit;font-size:12.5px;font-weight:500;letter-spacing:-.005em}\n.wp-heat{display:grid;height:clamp(49px,14cqh,98px);grid-template:repeat(7,minmax(0,1fr))/repeat(27,minmax(0,1fr));grid-auto-flow:column;gap:2px;margin:9px 0}\n.wp-heat i{border-radius:2px;background:color-mix(in srgb,var(--wp-accent,#6aaaf3) calc(var(--heat)*100%),var(--wp-glass))}\n.wp-panel small{display:block;font-size:11px;line-height:16px;padding-top:8px;border-top:1px solid var(--wp-edge);color:var(--dsw-alias-label-secondary)}\n.wp-models>div,.wp-effort{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0}\n.wp-suggestions{display:grid;margin-top:8px;gap:2px}.wp-suggestions button{display:flex;align-items:center;gap:8px;font-size:13px;line-height:19px;text-align:left;background:transparent;border:0;border-radius:6px;padding:3px 8px}.wp-suggestions button:hover{background:var(--wp-glass)}.wp-suggestions span{color:var(--wp-accent,#679cf6);width:16px;flex:none;text-align:center}\n.wp-perch.ag-cs-dual-stage{left:auto;right:6px;width:min(65%,300px)}\n.wp-picker{width:min(740px,94vw);max-height:88vh;overflow:auto;border:1px solid var(--wp-edge);border-radius:14px;background:var(--wp-base);color:var(--wp-ink);padding:10px;box-shadow:0 20px 85px var(--wp-drop)}\n.wp-picker::backdrop{background:#05081160}.wp-routes{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}.wp-effort input{accent-color:#7ca9ff;flex:1}.wp-effort{padding:10px}\n.wp-picker .ag-pp2d-root{max-height:none!important}.wp-picker [data-available=\"1\"]{cursor:pointer}\n@media(max-width:580px){.wp-cards>div{padding:7px}.wp-filters{gap:3px}.wp-tabs button{padding-inline:6px}}\n.wp-effort input[type=range]{appearance:none;height:16px;cursor:pointer;border:1px solid var(--wp-edge);border-radius:12px;\nbackground:radial-gradient(circle at 8% 40%,#bdceff 0 1px,transparent 1.5px),radial-gradient(circle at 32% 65%,#b3dcff 0 1px,transparent 1.5px),radial-gradient(circle at 70% 30%,#fff 0 1px,transparent 1.5px),linear-gradient(100deg,#11192c,#2e426e 40%,#4f5689 70%,#272538);background-size:61px 100%,79px 100%,97px 100%,100% 100%}\n.wp-effort input::-webkit-slider-thumb{appearance:none;width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 35% 32%,#fff,#a6dfff 38%,#566ef7 70%,#273b80);box-shadow:0 0 9px #85b8ff}\n\n@container studio (max-height: 460px) {\n  .wp-studio h2 {font-size:18px;margin-bottom:5px}\n  .wp-panel {padding:7px 10px}\n  .wp-filters {margin:5px 0 6px}\n  .wp-cards {gap:5px}\n  .wp-heat {margin:6px 0}\n  .wp-suggestions {display:flex;flex-wrap:wrap;gap:2px 8px}\n  .wp-suggestions button {font-size:12px;padding:2px 4px}\n  .wp-cards>div {min-height:38px;padding:4px 8px}\n  .wp-cards strong {margin-top:1px}\n}\n\n/* Optical settings on the host's existing surfaces. */\nbody[data-wp-palette=host] {\n  --wp-base:var(--dsw-alias-bg-base); --wp-ink:var(--dsw-alias-label-primary);\n  --wp-glass:var(--dsw-alias-bg-module-platform); --wp-edge:var(--dsw-alias-border-l2);\n}\n[data-wp-accent=cobalt] {--wp-accent:#568df7}\n[data-wp-accent=iris] {--wp-accent:#a58af0}\n[data-wp-accent=amber] {--wp-accent:#d99940}\n[data-wp-accent=mono] {--wp-accent:#95a1af}\n[data-wp-corners=sharp] {--wp-card-radius:4px;--wp-tile-radius:3px}\n[data-wp-corners=balanced] {--wp-card-radius:10px;--wp-tile-radius:6px}\n[data-wp-corners=soft] {--wp-card-radius:17px;--wp-tile-radius:9px}\n[data-wp-corners] :is(.wp-panel,.wp-picker,[data-composer-card]) {border-radius:var(--wp-card-radius)}\n[data-wp-corners] .wp-cards>div {border-radius:var(--wp-tile-radius)}\n[data-wp-homefont=system] .wp-studio-wrap {font-family:system-ui,sans-serif}\n[data-wp-codefont=menlo] [data-chat-flow] :is(pre,code) {font-family:Menlo,monospace}\n[data-wp-codefont=monaco] [data-chat-flow] :is(pre,code) {font-family:Monaco,monospace}\n[data-wp-ligatures=on] [data-chat-flow] :is(pre,code) {font-variant-ligatures:common-ligatures contextual}\n[data-wp-ligatures=off] [data-chat-flow] :is(pre,code) {font-variant-ligatures:none}\n[data-wp-ripple=off] .wp-sea canvas:not(.wp-glow),[data-wp-glow=off] .wp-glow,\n[data-wp-effort=off] .wp-effort,[data-wp-vial=off] .wp-dock {display:none}\n.wp-prefs {margin:12px 0;min-width:0;color:var(--dsw-alias-label-primary);font-size:14px}\n.wp-prefs summary {cursor:pointer;font-weight:600;background:var(--wp-glass);border:1px solid var(--wp-edge);border-radius:10px;padding:12px 14px}\n.wp-prefs summary small {font-weight:400;margin-left:9px;color:var(--dsw-alias-label-secondary)}\n.wp-segments {display:flex;flex-wrap:wrap;align-items:center;gap:3px}\n.wp-prefs button {font:inherit;font-size:13px;color:var(--dsw-alias-label-secondary);background:transparent;border:1px solid transparent;border-radius:7px;padding:4px 9px;cursor:pointer}\n.wp-prefs button:hover {background:var(--dsw-alias-interactive-bg-hover)}\n.wp-prefs button[aria-pressed=true] {background:var(--dsw-alias-bg-module-platform);border-color:var(--wp-edge);color:var(--wp-ink);box-shadow:inset 0 1px var(--wp-specular)}\n.wp-prefs button:focus-visible {outline:2px solid var(--wp-accent,#6994e2);outline-offset:1px}\n.wp-scene,.wp-pref-row {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 12px;padding:10px 12px}\n.wp-scene {padding-inline:0}\n.wp-prefs nav {margin-bottom:10px}\n.wp-pref-list {border:1px solid var(--wp-edge);border-radius:10px;overflow:hidden;margin-bottom:8px}\n.wp-pref-row+.wp-pref-row {border-top:1px solid var(--wp-edge)}\n.wp-pref-row>span,.wp-scene>span {font-weight:500}\n";
    // DSH adapter, 2026-12-01. The untouched Prism v1.0.8 engine is in ripple-core.cjs.
function mountOptics(surface, glyphCanvas, glowCanvas) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const life = new AbortController();
  const listen = (node, event, fn) => node.addEventListener(event, fn, { passive: true, signal: life.signal });
  const { cellWidth, cellHeight } = optics.RIPPLE;
  // Use the upstream Canvas 2D path. The desktop host keeps its GPU contexts for its own views.
  const horizon = optics.mountBrandHorizonGlow(glowCanvas, { prefer2D: true });
  let field, waves, frame = 0, last = 0, awakeUntil = 0;
  let pointer = null, lastWake = 0;
  function schedule() {
    if (!frame && !document.hidden && field) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (document.hidden || !field) return;
    const interval=prefs.fps==='native' ? 0 : 1000/Number(prefs.fps);
    if(now<awakeUntil && now-last<interval-1){schedule();return;}
    const dark = document.body.hasAttribute('data-ds-dark-theme');
    const warm = document.body.dataset.whaleTone === 'warm';
    const moving = !reduced.matches && prefs.motion!=='off' && now < awakeUntil;
    waves.advance(moving ? Math.min((now - last) / 1000, 0.05) : 0, 12);
    last = now;
    const neon=dark && prefs.material==='neon';
    const aura=dark ? {subtle:0.36,balanced:0.47,vivid:0.68}[prefs.aura] : 0.47;
    const spectrum=prefs.accent==='follow' ? (neon?'neon':warm?'warm':'default') : prefs.accent;
    const options = { dark, spectrum, ambientIntensity:Number(prefs.ambient)/100,
      prism:neon?1:0.45, prismStrength:0.7, strength:dark?aura+0.32:1, reach:aura, still:!moving,
      ink: dark ? [146, 156, 178] : [74, 90, 118], wave: dark ? [100, 165, 255] : [37, 99, 235],
      aura: pointer && moving ? { ...pointer, active: true, radius: 180, strength: 0.55 } : null };
    if(prefs.ripple==='on') field.draw(now,options,!moving);
    if(prefs.glow==='on') horizon.draw(now,options);
    if (moving) schedule();
  }
  function layout() {
    const { width, height } = surface.getBoundingClientRect();
    if (!width || !height) return;
    const columns = Math.ceil(width / cellWidth), rows = Math.ceil(height / cellHeight);
    const dpr = Math.min(devicePixelRatio || 1, {eco:1,balanced:2,high:3}[prefs.quality]);
    glyphCanvas.width = Math.round(columns * cellWidth * dpr);
    glyphCanvas.height = Math.round(rows * cellHeight * dpr);
    waves = optics.createWaveField(columns, rows);
    if (field) field.resize(columns, rows, waves, dpr);
    else field = optics.createGlyphField(glyphCanvas, columns, rows, waves, { prefer2D: true });
    horizon.resize(width, height, Math.min(dpr,prefs.quality==='high'?2:1));
    const card = surface.parentElement.querySelector('[data-composer-card]');
    if (card) {
      const box = card.getBoundingClientRect(), origin = surface.getBoundingClientRect();
      field.setCalmZones([{ x: box.x - origin.x - 20, y: box.y - origin.y - 16, w: box.width + 40, h: box.height + 32 }]);
    }
    field.invalidate();
    schedule();
  }
  function interact(event) {
    if (!waves || prefs.motion==='off' || reduced.matches || document.hidden || !surface.parentElement.contains(event.target)) return;
    if (event.target.closest('textarea,input,select,button,[contenteditable=true],a,[role=dialog],[role=menu]')) return;
    const now = performance.now(), click = event.type === 'pointerdown';
    if (!click && now - lastWake < 90) return;
    lastWake = now;
    const rect = surface.getBoundingClientRect();
    pointer = { x: event.clientX - rect.x, y: event.clientY - rect.y };
    if (pointer.x < 0 || pointer.x > rect.width || pointer.y < 0 || pointer.y > rect.height) return;
    const col = Math.floor(pointer.x / cellWidth), row = Math.floor(pointer.y / cellHeight);
    if (click) waves.disturb(col, row);
    else waves.skimmer(col, row, 0.35);
    awakeUntil = now + (click ? 2100 : 1250) * {subtle:0.65,standard:1,ultra:1.5}[prefs.motion];
    schedule();
  }
  function repaint() { field?.invalidate(); horizon.invalidate(); schedule(); }
  listen(surface.parentElement, 'pointerdown', interact);
  listen(surface.parentElement, 'pointermove', interact);
  listen(document, 'visibilitychange', repaint);
  listen(reduced, 'change', layout);
  const theme = new MutationObserver(repaint);
  theme.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme','data-whale-tone'] });
  let quality=prefs.quality;
  const detach=subscribePrefs(()=>{
    if(quality!==prefs.quality){quality=prefs.quality;layout();}
    else repaint();
  });
  const size = new ResizeObserver(layout);
  size.observe(surface);
  layout();
  return () => {
    detach(); life.abort(); size.disconnect(); theme.disconnect(); cancelAnimationFrame(frame);
    field?.dispose(); horizon.dispose();
  };
}

    const rig = (function(){const module={exports:{}};(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.__agDualMascotRig = api;
    root.__agPrismMascotArt = api.mascotArt;
    if (typeof window !== 'undefined' && window && window !== root) {
      window.__agPrismMascotArt = api.mascotArt;
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  /**
   * 双宠像素骨架与物理引擎（Aligned to Official Claude Clawd Pixel Grammar）
   * - 主宠栅格 PX = 3 (每格 3 CSS px), 离散动画节拍 TICK = 100ms
   * - 主体与腿爪耳尾零黑描边、零眼高光噪点、纯方块几何、暗部色 's'、1x2 竖瞳 'o'
   * - 动作道具采用同色系柔和中间调渲染
   */
  const PX = 3;
  const TICK = 100;
  const { max, min, round, abs, floor, random, sin, cos, PI } = Math;
  const clamp = (v, lo, hi) => max(lo, min(hi, v));
  const isFin = Number.isFinite;
  const isFn = (v) => typeof v === 'function';
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const nowMs = () => performance.now();

  const OFFICIAL_OPEN_REF = [
    '..############..',
    '..############..',
    '..##o######o##..',
    '..##o######o##..',
    '..############..',
    '################',
    '################',
    '..############..',
    '...#.#....#.#...',
    '...#.#....#.#...',
  ];

  const decodePal = (s, base) => {
    const o = base ? { ...base } : {};
    for (const p of s.split(';')) o[p[0]] = p[1] === 'r' ? p.slice(1) : '#' + p.slice(1);
    return o;
  };
  const SHARED_PROP_PALETTE = decodePal(
    'k9c958c;wfbf8f1;cecdfc6;ga8a194;B5b8fb9;bcfe3ee;rcc4f45;ye8b64a;hrgba(20, 20, 19, 0.20);d9a8e80;D6f8ca6;pef9aa6;n8b5e3c;l6a6158;e78716a;F9e3324;fc9642a;Ye0a23c;Vfff1dc;mrgba(120, 112, 104, 0.55);G7dff9b;trgba(125, 255, 155, 0.38);Nff6bd6;urgba(255, 107, 214, 0.38);Weffff3;Z232120;z756f69;A3d8bff;Ed6e8ff;C2753a8;irgba(80, 150, 255, 0.78);Irgba(80, 150, 255, 0.32);Lff3b30;Hffd6d2;xb3312a;jrgba(255, 80, 60, 0.78);Jrgba(255, 80, 60, 0.32);Pd87e64;Mded6cc;Rff3b4f;ac6d9f7;v788eac;K9b72f2;S3f7f5c'
  );
  const PALETTES = {};
  for (const row of (
    'clawd:1:#d97757;sbf684c;o141413;Od97757;qe8a88e;Qf1cbbb|' +
    'cat:1:#947fd6;s735eb5;o141413;ka89fc4;B6a8fd6;O947fd6;qb6a7e6;Qd9cff6|' +
    'dragon:1:#d7dfef;s95a1c2;o1e1936;Oc6cce6;qbfbde6;Qe2e1f7;Uedf1fc;Ta3a5d6;X818ab2|' +
    'whale:1:#4e6fff;s3450cf;o141413;O4e6fff;q86a2ff;Qc7d6ff;Ue5f0ff;Ta8cbff;X38bdf8|' +
    'cowboy:0:#d97757;sbf684c;o141413;H8b5e3c;Ra6744e;hrgba(20, 20, 19, 0.18)|' +
    'shades:0:#e0896b;sc16f53;o141413;G141413;g6d778a;wffffff;hrgba(20, 20, 19, 0.18)|' +
    'wizard:0:#8a74cf;s6a56aa;o141413;M5c4b9e;ye8b64a;bcfe3ee;hrgba(20, 20, 19, 0.18)'
  ).split('|')) {
    const [name, sh, spec] = row.split(':');
    PALETTES[name] = decodePal(spec, sh === '1' ? SHARED_PROP_PALETTE : null);
  }

  const RIM_PALS = Object.fromEntries(
    'default:164,208,255;155,114,203;37,99,235;124,58,237|warm:255,220,176;240,163,126;194,89,52;217,119,6|cobalt:148,228,255;66,133,244;29,78,216;2,132,199|iris:221,214,254;165,138,248;91,33,182;139,92,246|amber:253,230,138;242,184,75;180,83,9;245,158,11|mono:236,242,248;148,163,184;51,65,85;100,116,139'
      .split('|').map((s) => { const [k, v] = s.split(':'); return [k, v.split(';')]; })
  );
  const HABITAT_LIGHT_STYLE_ID = 'ag-prism-habitat-light-css';
  const HABITAT_MODES = Object.freeze('lamp,lantern,candle,campfire,crystal,starjar,cactus,hourglass,coffee,books,vinyl'.split(','));
  const HABITAT_LIGHT_KIND = Object.freeze({ lamp: 'warm', lantern: 'warm', candle: 'warm', campfire: 'warm', crystal: 'prism', starjar: 'prism' });
  const HABITAT_POOLS = Object.freeze({
    night: HABITAT_MODES.slice(0, 6),
    morning: ['coffee', 'cactus', 'books'],
    afternoon: ['cactus', 'coffee', 'books', 'vinyl', 'crystal'],
    evening: ['lantern', 'lamp', 'starjar', 'candle', 'vinyl'],
  });
  const resolveHabitatModeForTime = (nowMsVal = Date.now(), seed = 0, scheduleUntil = 0) => {
    const t = isFin(nowMsVal) ? nowMsVal : Date.now();
    if (t < scheduleUntil) return 'hourglass';
    const h = new Date(t).getHours();
    const pool = h >= 21 || h < 6 ? HABITAT_POOLS.night : h < 11 ? HABITAT_POOLS.morning : h < 17 ? HABITAT_POOLS.afternoon : HABITAT_POOLS.evening;
    return pool[abs(floor(t / 864e5) * 7 + h + floor(Number(seed) || 0)) % pool.length];
  };
  const HABITAT_LIGHT_CSS = (() => {
    const H = '.ag-v2-habitat-prop', L = H + '[data-habitat-light]', W = H + '[data-habitat-light="warm"]', P = H + '[data-habitat-light="prism"]';
    const LT = 'html[data-ag-cs-theme="light"]', Z = 'html:is([data-ag-cs-perf-mode="performance"],[data-ag-cs-perf-mode="eco"],[data-ag-cs-motion="off"],[data-ag-cs-win-blur="1"],[data-ag-pp-open="1"])';
    const cv = (k, o = 0) => '--ag-prism-hc0:' + RIM_PALS[k][o] + ';--ag-prism-hc1:' + RIM_PALS[k][o + 1];
    const rg = (c, a) => 'rgba(var(--ag-prism-hc' + c + '),' + (a === 0 ? '0' : 'var(--ag-prism-' + a + ')') + ')';
    return (
      H + '{position:absolute;overflow:visible;pointer-events:none!important}' +
      L + '{--ag-prism-ha0:.32;--ag-prism-ha1:.15;--ag-prism-ha2:.048;--ag-prism-ga0:.26;--ag-prism-ga1:.1;--ag-prism-hd:4.8s}' +
      L + '::before,' + L + '::after{content:"";position:absolute;left:50%;pointer-events:none!important;z-index:-1;will-change:opacity;animation:ag-prism-hab-breath var(--ag-prism-hd) ease-in-out infinite}' +
      L + '::before{top:38%;width:48px;height:46px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle closest-side at 50% 50%,' + rg(0, 'ha0') + ' 0%,' + rg(0, 'ha1') + ' 34%,' + rg(1, 'ha2') + ' 62%,' + rg(1, 0) + ' 90%)}' +
      L + '::after{bottom:3px;width:58px;height:8px;transform:translateX(-50%);background:radial-gradient(ellipse closest-side at 50% 50%,' + rg(0, 'ga0') + ' 0%,' + rg(1, 'ga1') + ' 44%,' + rg(1, 0) + ' 82%)}' +
      W + '{' + cv('amber') + '}' + H + ':is([data-habitat-mode="candle"],[data-habitat-mode="campfire"]){--ag-prism-hd:4.3s}' +
      P + '{' + cv('default') + ';--ag-prism-hd:5.2s}' +
      'cobalt,iris,amber,mono'.split(',').map((k) => 'html[data-ag-cs-accent="' + k + '"] ' + P + '{' + cv(k) + '}' + LT + '[data-ag-cs-accent="' + k + '"] ' + P + '{' + cv(k, 2) + '}').join('') +
      'html:is([data-ag-cs-palette="warm"],[data-ag-cs-palette="claude"]):not([data-ag-cs-accent="cobalt"],[data-ag-cs-accent="iris"],[data-ag-cs-accent="amber"],[data-ag-cs-accent="mono"]) ' + P + '{' + cv('warm') + '}' +
      LT + ' ' + L + '{--ag-prism-ha0:.16;--ag-prism-ha1:.065;--ag-prism-ha2:.02;--ag-prism-ga0:.12;--ag-prism-ga1:.04}' + LT + ' ' + W + '{' + cv('amber', 2) + '}' + LT + ' ' + P + '{' + cv('default', 2) + '}' +
      '@keyframes ag-prism-hab-breath{0%,100%{opacity:.78}50%{opacity:1}}' +
      Z + ' ' + L + '::before,' + Z + ' ' + L + '::after{animation:none!important;opacity:.86}' +
      '@media (prefers-reduced-motion:reduce){html:not([data-ag-cs-ignore-rm="1"]) ' + L + '::before,html:not([data-ag-cs-ignore-rm="1"]) ' + L + '::after{animation:none!important;opacity:.86}}'
    );
  })();
  const habStyleRefs = new WeakMap();
  const rmStyleEl = (el) => { try { if (el) (isFn(el.remove) ? el.remove() : el.parentNode?.removeChild?.(el)); } catch {} };
  const findHabStyle = (d) => { try { return isFn(d?.getElementById) ? d.getElementById(HABITAT_LIGHT_STYLE_ID) : isFn(d?.querySelector) ? d.querySelector('#' + HABITAT_LIGHT_STYLE_ID) : null; } catch { return null; } };
  const ensureHabitatStyle = (d, tok) => {
    if (!d || !isFn(d.createElement)) return null;
    let rec = habStyleRefs.get(d);
    if (!rec) { rec = { toks: new Set(), el: null }; habStyleRefs.set(d, rec); }
    if (tok) rec.toks.add(tok);
    try {
      const ex = findHabStyle(d) || (rec.el && rec.el.parentNode ? rec.el : null);
      if (ex) { if (ex.textContent !== HABITAT_LIGHT_CSS) ex.textContent = HABITAT_LIGHT_CSS; return (rec.el = ex); }
      const st = d.createElement('style');
      st.id = HABITAT_LIGHT_STYLE_ID; st.setAttribute?.('id', HABITAT_LIGHT_STYLE_ID); st.setAttribute?.('data-ag-owned', '1');
      st.textContent = HABITAT_LIGHT_CSS;
      (d.head || d.documentElement || d.body)?.appendChild?.(st);
      return (rec.el = st);
    } catch { return null; }
  };
  const releaseHabitatStyle = (d, tok) => {
    if (!d) return;
    const rec = habStyleRefs.get(d);
    if (rec && tok) rec.toks.delete(tok);
    if (!rec || rec.toks.size === 0) { rmStyleEl(rec?.el); rmStyleEl(findHabStyle(d)); habStyleRefs.delete(d); }
  };
  const disposeHabitatStyle = (d) => {
    const ref = d || (typeof document !== 'undefined' ? document : null);
    if (!ref) return;
    const rec = habStyleRefs.get(ref);
    if (rec) rec.toks.clear();
    releaseHabitatStyle(ref, null);
  };

  const F = (rows, ox = 0, oy = 0, extra = null) =>
    extra ? { rows, ox, oy, ...extra } : { rows, ox, oy };
  const rep = (s, n) => Array(n).fill(s);

  function mirrorFrame(fr, partW) {
    const w = max(...fr.rows.map((r) => r.length));
    const rows = fr.rows.map((r) => r.padEnd(w, '.').split('').reverse().join(''));
    return F(rows, partW - (fr.ox + w), fr.oy, fr.grounded ? { grounded: true } : null);
  }

  function recolorFrame(fr, map) {
    return {
      ...fr,
      rows: fr.rows.map((r) => r.replace(/./g, (ch) => map[ch] || ch)),
    };
  }

  const SPRITE_ATLAS_RAW =
    'c.shadow!w12=2,10,g:12h;w14=1,10,g:14h;w10=3,10,g:10h|c.body!stand=2,0:12#*8;tall=2,-1:12#*9;squash=1,2:.12s./14#*6;squash2=1,4:.12s./14#*4;flat=2,7:12s/12#*2;turnL=2,0:11#s*8;turnR=~turnL;leanR=2,0:.12#*4/12#.*4;leanL=~leanR;peek=2,2:12#*6|c.eyes!open=4,2:o6.o*2;openL=@open,3,2;openR=@open,5,2;half=4,3:o6.o;shut=3,3:oo6.oo;happy=3,2:.o6.o./o.o4.o.o;squint=4,2:o6.o/.o4.o./o6.o;wide=3,2:oo6.oo*2;peekOpen=@open,4,4;peekHalf=@half,4,5;flatEyes=4,8:oo4.oo;blink=3,3:ss6.ss;upL=@open,3,1;up=@open,4,1;upR=@open,5,1|c.mouth!small=6,5:.ss.;yawn=6,5:4s/.ss.|c.legs!stand=2,8:.#.#4.#.#.*2;crouch=2,9:.#.#4.#.#.;tuck=2,8:..#.#..#.#..*2;walkA=2,8:.#.s4.#.s./.#6.#3.;walkB=~walkA;dangle=2,8:.#.#4.#.#./.#.#8.*2;dangle2=~dangle;flailA=2,8:#3.#..#3.#/#10.#;flailB=2,8:..#.#..#.#../4.#..#4.;flailC=2,8:#..#4.#..#/3.#4.#..#|c.clawL!stub=0,5:##*2;front=0,5:ss*2;up=0,-2:##*2/#.;peekGrip=1,7:ss;flatLeft=@peekGrip,0,8;open=0,4:##/.#/##|c.clawR!stub=14,5:##*2;front=14,5:ss*2;up=14,-2:##*2/.#;low=14,8:3#*2;reach1=14,4:3.##/5#;write1=@front,13,6;write2=@front;peekGrip=13,7:ss;flatRight=@peekGrip,14,8;open=14,4:##/#./##;waveOut=14,-1:.##*2/#..|k.ears!stand=2,-1:#10.#/##8.##;nod=@stand,2,0;loaf=@stand,2,2;airplane=0,0:##12.##/3#10.3#;peek=@stand,2,1;flat=1,6:#12.#;twitchL=2,-1:11.#/##8.##;twitchR=~twitchL|k.body!stand=2,1:12#*7;loaf=1,4:.12s./14#*5;stretch=2,0:s11#/12#*2/.11#*2/..10#/12#*2;turnL=2,1:11#s*7;turnR=~turnL;leanR=2,1:.12#*4/12#.*3;leanL=~leanR|k.eyes!loafShut=3,6:oo6.oo;loafHalf=4,6:o6.o|k.paws!none=0,0:;groom1=12,4:ss*2;groom2=@groom1,12,3;cheer=0,2:#14.#*2;up=0,-1:##12.##*2;peekGrip=1,7:ss10.ss;write1=@groom1,13,5;write2=@groom1,14,6;upR=14,0:##*2|' +
    'k.tail!up=14,3:.s/.#*2/##;sway=14,3:.#*2/s#/#.;curl=14,4:##/.#/s#;loaf=14,6:.#*2/s#;puff=14,2:.#/##*2/s#/#.|' +
    'd.ears!stand=1,-1:.T12.T./..XT8.TX..;nod=@stand,1,0;loaf=@stand,1,0;airplane=1,-1:T14.T/.XT10.TX.;peek=@stand,1,1;flat=1,6:.T12.T.;twitchL=1,-1:.E12.T./..XT8.TX..;twitchR=~twitchL,1,-1|' +
    'd.body!stand=2,1:12#*4/3#6U3#/3#6q3#/3#6U3#;squash=1,2:.12s./14#*2/4#6U4#/4#6q4#/4#6U4#;loaf=@squash;stretch=2,0:s11#/12#*2/.11#*2/..3#6U#/3#6q3#/3#6U3#;flat=2,7:12s/12#/3#6U3#;turnL=2,1:11#s*4/##6U3#s/##6q3#s/##6U3#s;turnR=~turnL;leanR=2,1:.12#*4/3#6U3#./3#6q3#./3#6U3#.;leanL=~leanR;peek=2,2:12#*4/3#6U3#/3#6q3#|' +
    'd.legs!stand=2,8:.##6.##.*2;crouch=2,9:.##6.##.;tuck=2,8:..##4.##..*2;walkA=2,8:.##6.ss./.##9.;walkB=~walkA;dangle=2,8:.##6.##./.##9.*2;dangle2=~dangle;flailA=2,8:##8.##*2;flailB=2,8:..##4.##../3.##..##3.;flailC=2,8:##..##4.##/3.##4.##.|' +
    'd.paws!none=0,2:X14.X/Xq12.qX/.X12.X.;cheer=0,0:X14.X/Xq12.qX/.XX10.XX.;up=-1,1:XX14.XX/Xqq12.qqX/.XX12.XX.;upR=0,0:14.XX/13.qX/13.X.;groom1=0,2:X14.X/Xq11.ss/.X11.ss;groom2=@groom1,0,1;write1=0,3:X14./Xq11.ss/.X11.ss;write2=0,3:X14./Xq12.ss/.X12.ss;peekGrip=1,7:ss10.ss;tuck=1,4:X12.X*2|' +
    'd.tail!up=14,4:3.T/..XT/.##./##s.;sway=14,5:3.T/.##T/##s.;curl=14,6:.##T/##s.;loaf=@curl;puff=14,3:3.T/..#T/.##./##s.|' +
    'w.body!stand=2,1:.10#./12#*4/##8U##/#10U#/.#8U#./..8T..;squash=1,3:..10s../.12#./14#*2/##10U##/.#10U#./..10T..;loaf=2,4:.10s./12#*2/##8U##/#10U#/.10T.;stretch=2,0:.s9#./12#*4/##8U##/#10U#/.#8U#./..8T..;flat=2,7:.10s./12#/#10U#;turnL=2,1:.9#s./11#s*4/#8U##s/10U#s/.8U#s./..8T..;turnR=~turnL;leanR=2,1:..10#/.12#*4/.##8U##/#10U#./.#8U#../..8T..;leanL=1,1:.10#../12#.*4/##8U##./.#10U#/..#8U#./..8T..;peek=2,2:.10#./12#*4/##8T##|' +
    'w.paws!none=0,6:.s/ss;flap=0,5:ss/.s;cheer=0,4:ss12.ss/.s12.s.;up=@cheer,0,2;upR=14,4:ss/.s;groom1=0,5:.s11.ss/ss11.ss;groom2=@groom1,0,4;write1=@groom1,0,5;write2=0,6:.s12.ss/ss12.ss;peekGrip=1,7:ss10.ss;tuck=1,7:s|' +
    'w.tail!up=13,1:..#..#/..4#/3.##./..3#./.3#../##s3.;sway=13,2:3.#..#/..4#./..3#../.3#3./##s4.;curl=13,3:..#.#./..3#./.3#../##s3.;loaf=13,5:..#.#./.3#../##s3.;puff=13,0:..#..#/..4#/..3#./.3#../3#3./##s3.|' +
    'p!dragonFlame0=14,4:.f./YVf/.f.;dragonFlame1=14,3:..fF./.YVfF/VYYfF/.fF..;dragonFlame2=14,3:3.fF./.fYVfF/VYYfF./..fF..;whaleSpout0=5,-3:.B..B./..AA../..BA../..AA..;whaleSpout1=4,-5:.B4.B./B.A..A.B/..AB.BA./3.AA3./3.BA3./3.AA3.;whaleSpout2=3,-5:..B4.B../.A6.A./B3.BB3.B/4.AA4./.B..BA..B./4.AA4.;quill1=15,3:..B/.B./k..;quill2=@quill1,16,4;sheet=12,8:6c/ckk3c/6g;mug=13,4:..4D/3DbwD/D.DbbD/3DbbD/..4D;cloth1=13,2:cw../w3c/.cwc/..c.;cloth2=14,3:..cw/3cw/.cwc/..c.;bowl=12,7:5w/DBwBD/.3D.;bowlEmpty=12,8:D3gD/.3D.;chop1=12,4:3.n/..n./.n../n3.;chop2=12,3:3.n/..n./.n../w3.;fishDish=11,7:.PPsPP./7D/.5D.;fishBone=11,7:.M.M.M./7D/.5D.;envS=12,5:6d/ddwwdd/dwddwd/d4wd/6d;envSOpen=12,4:..dd../.dwwd./6d/d4wd*2/6d;letter=14,1:7d/d5cd/d3gccd/d5cd/d4gcd/d5cd/dggccrd/7d;seed=15,8,g:On/nO;p1=16,7,g:O/l*2;p2=16,6,g:O/l*3;p3=14,5,g:..O../..l../O.l.O/.3l./..l..;p4=14,3,g:..O../O.l.O/.3l./O.l.O/.3l./..l..*2;d1=13,0,g:3.O3./O5.O/.O3.O./7./O5.O/7.*2/3.O3.;d2=13,-2,g:.q3.q./3.q3./q5.q/7./.q3.q./7./3.q3.;wilt1=14,3,g:..q../q.l.q/.3l./q.l.q/.3l./..l..*2;wilt2=14,4,g:q4./.q.q./..ll./.q.l./..ll./..l..;wilt3=15,6,g:Q.Q/.l./Ql./.l.;bfUp=13,-4:B3.B/BB.BB/.BkB./..k..;bfDn=13,-4:5.*2/BBkBB/.BkB.;bfLeftUp=@bfUp,1,-5;bfLeftDn=@bfDn,1,-5;bfRest=7,-3:..B../.BB../..k..;stickUp=14,-9:WW/GG*6;stickLT=9,-9:5.tt/WG3.tt/.GG..tt/..GG.tt/3.GGtt/4.GGt/5.GG;stickRT=~stickLT,14,-9;sirenDim=5,-4:..LL../.4x.*2/6l;sirenL=5,-4:..Lx../.HLxx./.LLxx./6l;sirenF=5,-4:..HH../.LHHL./.4L./6l;sirenR=~sirenL;beamL=-1,-7:J5./.j4./..j3./6./J3j../6./.Jjj..;beamF=4,-7:J..JJ..J/.j.jj.j.;micStand=1,4,g:6.ZZ6./6.Zz6./6.ZZ6./6.Z7.*2/5.4Z5.;micSink1=1,6,g:6.ZZ6./6.Zz6./6.ZZ6./5.4Z5.;micSink2=1,8,g:6.ZZ6./5.4Z5.;smoke=6,-4:.m./mm./.mm/.m.;iceCrystal=5,-6:..av../.aavv./3a3v/.aavv./..av..;iceCrystalHi=@iceCrystal,5,-7;laser0=16,7,g:.p./pRp/.p.;laser1=18,8,g:.R./RpR;laser2=15,8,g:pRp/.R.;blueprint=12,2:7B/B4EBB/BE3BEB/B4EBB/BE3BEB/7B;headband=1,1:.12L.L/..10H..L;goalFlame0=4,-7,g:3.Y3./..fYf../.FfYfF./FfYVYfF;goalFlame1=4,-7,g:..Y4./.fYf..Y/FfYVYf./.FfYfF.;goggles=3,0:gAAg..gAAg/gEAg..gEAg;iceCrystalSpin=6,-7:.av./aavv*2/.av.;flag0=14,-6:l4A./lAAyA./l4A./l5.*4;flag1=14,-6:l..3A/lAAyAA/l3A../l5.*4;shadesProp=3,2:4Z..4Z/ZEZZ..ZEZZ;surfboard=1,8,g:..10A../.A10EA.;waveSplash0=-3,6,g:..E./E.A./.AA.;waveSplash1=-3,6,g:E3./.EA./AA..;cloudBig=12,2:..3w../.w3Ew./5wbw/.5b.;cloudMid=13,3:.3w./wEEbw/.3b.;cubeGlow=13,3:.y.y./A3EA/AEyEA/5A;hourglass0=13,1:5n/.byb./..y../.b.b./5n;hourglass1=13,1:5n/.b.b./..y../.byb./5n;pocketWatch=12,4:..y../.ywy./ywnwy/.3y.;micHand=13,2:.ZZ./ZwZZ/.gg./..g.*2;spotlight=5,-9:..VV../.VyyV./V.yy.V;book0=12,4:5B/B3wB/BwgwB/B3wB/5B;book1=12,4:BB.BB/BwBwB/BwgwB/BwBwB/BB.BB;bulbOff=5,-8:..gg../.g..g.*2/..cc..;bulbOn=5,-9:y.yy.y/.yVVy./y4Vy/..yy../..cc..;hotCup0=12,3:.m..m./m..m../5D./D3nDD/D3nD./.3D..;hotCup1=12,3:m..m../.m..m./5D./D3nDD/D3nD./.3D..;donut0=12,4:.3p./pywpp/pp.pn/5n/.3n.;donut1=12,4:.pp../pyw../pp.pn/5n/.3n.;habCactus=0,0,g:3.P3./..lGl../l.lGl../lGlGl.l/..lGlGl/.5n./..3n..;habLamp=0,0,g:3.yy3./..lYYl../.lYVVYl./.l4Vl./..yVVy../3.zy3./3.z4./..zzy3./.l4zl.;habLantern=0,0,g:3.kk3./..k..k../..4y../.l.VV.l./.lbVVbl./.lbYYbl./.l.ff.l./..4y../.nyYYyn./.6n.;habCandle=0,0,g:3.V4./..YV4./..fVf3./..3w3./..wcc3./..wcw3./..wcc.yy/.5y.y/..nyyn..;habCampfire=0,0,g:5.V../3.Y4./..fVY3./.fYVVf../.FfVYFf./.nnFFnn./z6ez/.z4lz.;habCrystal=0,0,g:4.E3./3.EAK../.E.EAK../.AKAAK.E/.AKCAKAK/.CKCCKKC/.z3ZKKz/3Zz4Z/.6Z.;habStarjar=0,0,g:3.nn3./..bnnb../.bEIIEb./.bIVVIb./.bIAEKb./.b.EV.b./.bIiiIb./.bbEEbb./..4b..;habHourglass=0,0,g:.5n./.nbybn./..byb../3.y3./..byb../.nbybn./.5n.;habCoffee=0,0,g:..m.m3./3.m.m../..m.m3./.w3nw../.wccwcww/.wccwc.w/.wccwcww/.g4wg.;habBooks=0,0,g:..rryrr./..r3wr./.BBy4B/.B4wB./4SyySS/S6cS/8S;habVinyl=0,0,g:6.kk/..4Zk./.ZZrrZk./.ZZyZZg./.6Z./8n/3nkkyyn|s!heart=5,-7:.r.r./5r/.3r./..r..;spark=5,-8:..y..*2/5y/..y..*2;z1=10,-6:4k/..k./.k../4k;z2=12,-9:3k/.k./3k;vein=5,-7:.r.r./rr.rr/5./rr.rr/.r.r.;bang=6,-8:.r.*3/3./.r.;q=5,-9:.3k./k3.k/3.k./..k../5./..k..;note=5,-8:..kk./..k.k/..k../3k../kk3.;sweat=13,-4:.B./BbB*2/.B.;tilde=5,-7:.k3./k.k.k/3.k.;dozeZ0=@z2,12,-3;dozeZ1=@z1,13,-7;dozeZ2=14,-12:5k/3.k./..k../.k3./5k;fireSpark0=5,-8:..Y../f3.V/..f..;fireSpark1=5,-9:.V..f/..Y../f4.;fireSpark2=5,-8:f..Y./4.V/.f3.;sleepBubble0=12,4:.b./bEb/.b.;sleepBubble1=12,3:.bb./bEwb/bEEb/.bb.|m!cowboy=0,-2:5.6H5./3.10H3./..12R../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.;shades=0,0:..12#../..4Gg##g4G../..12G../16#/..12#../3.#.#4.#.#3.;wizard=0,-3:7.MM7./6.MyMM6./5.6M5./..12M../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.|ma.cowboy!trick=0,-2:4.6H6./..10H4./.12R3./..12#../..##o6#o##../16#/..12#../..#..#4.#..#..|ma.shades!trick=0,0:..12#../..GwGGw##GwGGw../..12G../16#/..12#../3.#.#4.#.#3.|ma.wizard!trick=0,-3:5.y10./4.yMyMM7./5.6M5./..12M../..12#../..##o6#o##../16#/..12#y./3.#.#4.#.#.y.';

  function decodeSpriteAtlas(raw) {
    const out = { c: {}, k: {}, d: {}, w: {}, p: {}, s: {}, m: {}, ma: {} };
    for (const sec of raw.split('|')) {
      const bi = sec.indexOf('!');
      const pk = sec.slice(0, bi).split('.');
      const grp = {};
      for (const item of sec.slice(bi + 1).split(';')) {
        const eq = item.indexOf('=');
        const name = item.slice(0, eq);
        const rhs = item.slice(eq + 1);
        const c0 = rhs[0];
        if (c0 === '@' || c0 === '~') {
          const [ref, ox, oy] = rhs.slice(1).split(',');
          const src = c0 === '~' ? mirrorFrame(grp[ref], 16) : grp[ref];
          grp[name] = ox !== undefined ? { ...src, ox: +ox, oy: +oy } : c0 === '~' ? src : { ...src };
          continue;
        }
        const co = rhs.indexOf(':');
        const [ox, oy, fl] = rhs.slice(0, co).split(',');
        const body = rhs.slice(co + 1);
        const rows = [];
        if (body) {
          for (const seg of body.split('/')) {
            const st = seg.indexOf('*');
            const rRaw = st >= 0 ? seg.slice(0, st) : seg;
            const n = st >= 0 ? +seg.slice(st + 1) : 1;
            const row = rRaw.replace(/(\d+)(.)/g, (_, cnt, ch) => ch.repeat(+cnt));
            for (let i = 0; i < n; i++) rows.push(row);
          }
        }
        grp[name] = fl === 'g' ? { ox: +ox, oy: +oy, grounded: true, rows } : { ox: +ox, oy: +oy, rows };
      }
      if (pk.length === 1) out[pk[0]] = grp;
      else out[pk[0]][pk[1]] = grp;
    }
    return out;
  }

  const _A = decodeSpriteAtlas(SPRITE_ATLAS_RAW);
  const CLAWD_PARTS = _A.c;
  const CAT_PARTS = { shadow: CLAWD_PARTS.shadow, ..._A.k, mouth: CLAWD_PARTS.mouth, legs: CLAWD_PARTS.legs };
  CAT_PARTS.body.squash = CLAWD_PARTS.body.squash;
  CAT_PARTS.body.flat = CLAWD_PARTS.body.flat;
  CAT_PARTS.body.peek = CLAWD_PARTS.body.peek;
  for (const [ek, ef] of Object.entries(CLAWD_PARTS.eyes)) {
    if (ek === 'peekHalf') continue;
    CAT_PARTS.eyes[ek] = ek === 'peekOpen' || ek === 'flatEyes' ? ef : { ...ef, oy: ef.oy + 1 };
  }
  const DRAGON_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.d,
    eyes: CAT_PARTS.eyes,
    mouth: CLAWD_PARTS.mouth,
  };
  const WHALE_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.w,
    ears: {},
    legs: {},
    eyes: {
      ...CAT_PARTS.eyes,
      loafShut: { ...CAT_PARTS.eyes.loafShut, oy: 5 },
      loafHalf: { ...CAT_PARTS.eyes.loafHalf, oy: 5 },
    },
    mouth: CLAWD_PARTS.mouth,
  };
  const PROPS = _A.p;
  const SYMS = _A.s;
  const MINI_SPRITES = _A.m;
  const MINI_ANIM_FRAMES = _A.ma;
  for (const id of ['cowboy', 'shades', 'wizard']) {
    const b = MINI_SPRITES[id];
    MINI_ANIM_FRAMES[id].walkB = { ox: b.ox, oy: b.oy, rows: [...b.rows.slice(0, -1), '..s#.#....#.#s..'] };
  }

  ['stickUp', 'stickLT', 'stickRT'].forEach((k) => {
    PROPS[k + 'M'] = recolorFrame(mirrorFrame(PROPS[k], 16), { G: 'N', t: 'u' });
  });
  PROPS.beamR = mirrorFrame(PROPS.beamL, 16);
  ['sirenDim', 'sirenL', 'sirenF', 'sirenR', 'beamL', 'beamR', 'beamF'].forEach((k) => {
    PROPS[k + 'B'] = recolorFrame(PROPS[k], { L: 'A', H: 'E', x: 'C', j: 'i', J: 'I' });
  });

  (() => {
    const sil = new Set();
    for (let y = 0; y <= 7; y++) for (let x = 2; x <= 13; x++) sil.add(`${x},${y}`);
    for (let y = 5; y <= 6; y++) [0, 1, 14, 15].forEach((x) => sil.add(`${x},${y}`));
    for (let y = 8; y <= 9; y++) [3, 5, 10, 12].forEach((x) => sil.add(`${x},${y}`));
    const glow = (x, y) =>
      y <= 9 && !sil.has(`${x},${y}`) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => sil.has(`${x + dx},${y + dy}`)));
    const X0 = -3;
    const W = 22;
    const TONGUES = [
      [[-1, 15, 3, 3, 1], [3, 2, 3, 3, 0], [7, 10, 2, 3, -1.5], [11, 4, 3, 3, 0], [16, 14, 3, 3, -0.5]],
      [[-1, 14, 3, 3, 1.5], [3, 3, 3, 3, 0], [7, 11, 3, 2, -2], [11, 3, 3, 3, 0], [16, 15, 3, 3, -1]],
    ];
    const base = (x) => (x >= 2 && x <= 13 ? 0 : x >= 0 && x <= 15 ? 5 : 8);
    const mk = (k, f) => {
      const tips = TONGUES[f % 2].map(([cx, h, sl, sr, lean], i) => {
        const by = base(cx);
        return { cx, by, ty: by - round(h * k), sl, sr, h, sw: lean + 2.4 * sin((f * PI) / 2 + i * 1.3) };
      });
      const heat = (x, y) =>
        max(-1, ...tips.map(({ cx, by, ty, sl, sr, sw }) => {
          const rel = max(0, min(1, (by - y) / max(1, by - ty)));
          const c = cx + sw * rel * rel;
          return y - ty - (x < c ? sl : sr) * abs(x - c);
        }));
      const embers = new Set();
      tips.forEach(({ cx, ty, h, sw }, i) => {
        if (i % 3 === f % 3 && h * k >= 4) embers.add(`${round(cx + sw + (i % 2 ? 1 : -1))},${ty - 2}`);
      });
      let y0 = 0;
      for (let y = -16; y <= 9; y++) for (let i = 0; i < W; i++) if (heat(X0 + i, y) >= 0 || embers.has(`${X0 + i},${y}`)) y0 = min(y0, y);
      const cells = [];
      for (let y = y0 - 1; y <= 9; y++) {
        cells.push(Array.from({ length: W }, (_, i) => {
          const x = X0 + i;
          if (sil.has(`${x},${y}`)) return '.';
          if (glow(x, y)) return 'V';
          if (embers.has(`${x},${y}`)) return 'f';
          const e = heat(x, y);
          return e < 0 ? '.' : e < 1 ? 'F' : e < 4 ? 'f' : 'Y';
        }).join(''));
      }
      return F(cells, X0, y0 - 1, { grounded: true });
    };
    [[1, 0.35], [2, 0.7], [3, 1.05]].forEach(([lv, k]) => {
      for (let f = 0; f < 4; f++) PROPS['fire' + lv + f] = mk(k, f);
    });
  })();

  const RIGID_LAYERS = new WeakSet();
  const SYM_LAYERS = new WeakSet();
  Object.values(PROPS).forEach((l) => RIGID_LAYERS.add(l));
  Object.values(SYMS).forEach((l) => {
    RIGID_LAYERS.add(l);
    SYM_LAYERS.add(l);
  });

  const SHIFT_CACHE = new WeakMap();
  function shiftFrame(fr, dx, dy) {
    if (!fr || (!dx && !dy)) return fr;
    let bucket = SHIFT_CACHE.get(fr);
    if (!bucket) {
      bucket = new Map();
      SHIFT_CACHE.set(fr, bucket);
    }
    const key = dx + ',' + dy;
    let out = bucket.get(key);
    if (!out) {
      out = { ...fr, ox: fr.ox + dx, oy: fr.oy + dy };
      bucket.set(key, out);
      if (RIGID_LAYERS.has(fr)) RIGID_LAYERS.add(out);
      if (SYM_LAYERS.has(fr)) SYM_LAYERS.add(out);
    }
    return out;
  }

  function resolveClawdStandGrid() {
    const grid = Array.from({ length: 10 }, () => Array(16).fill('.'));
    const paint = (part) => {
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch !== '.' && ch !== ' ') {
            const x = part.ox + rx;
            const y = part.oy + ry;
            if (y >= 0 && y < 10 && x >= 0 && x < 16) grid[y][x] = ch;
          }
        }
      });
    };
    paint(CLAWD_PARTS.legs.stand);
    paint(CLAWD_PARTS.body.stand);
    paint(CLAWD_PARTS.eyes.open);
    paint(CLAWD_PARTS.clawL.stub);
    paint(CLAWD_PARTS.clawR.stub);
    return grid.map((r) => r.join(''));
  }

  function drawLayerSet(ctx, oxGrid, oyGrid, pxSize, palette, layers, colorResolver = null) {
    let lf = '';
    for (const part of layers) {
      if (!part || !part.rows || !part.rows.length) continue;
      for (let ry = 0; ry < part.rows.length; ry++) {
        const row = part.rows[ry], py = (oyGrid + part.oy + ry) * pxSize, gy = part.oy + ry;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          const gx = part.ox + rx;
          const color = colorResolver ? colorResolver(ch, gx, gy, palette) : palette[ch];
          if (!color) continue;
          let r = 1;
          while (rx + r < row.length) {
            const nc = row[rx + r];
            if (nc === '.' || nc === ' ') break;
            if ((colorResolver ? colorResolver(nc, gx + r, gy, palette) : palette[nc]) !== color) break;
            r++;
          }
          if (color !== lf) ctx.fillStyle = lf = color;
          ctx.fillRect((oxGrid + gx) * pxSize, py, pxSize * r, pxSize);
          rx += r - 1;
        }
      }
    }
  }

  function compositeGrid(layers) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const part of layers) {
      if (!part || !part.rows) continue;
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          const x = part.ox + rx;
          const y = part.oy + ry;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      });
    }
    if (minX === Infinity) return null;
    const W = maxX - minX + 1;
    const H = maxY - minY + 1;
    const g = Array.from({ length: H }, () => Array(W).fill('.'));
    for (const part of layers) {
      if (!part || !part.rows) continue;
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          g[part.oy + ry - minY][part.ox + rx - minX] = ch;
        }
      });
    }
    return { g, minX, minY, W, H };
  }

  function pickSeams(lines, count, remove, protectTail) {
    const n = lines.length;
    if (!count || n < 3) return new Set();
    const center = (n - 1) / 2;
    const cand = [];
    for (let i = 0; i < n; i++) {
      const line = lines[i];
      const blank = !/[^.]/.test(line);
      const pure = !blank && /^[#.]+$/.test(line);
      const same = (i > 0 && lines[i - 1] === line) || (i < n - 1 && lines[i + 1] === line);
      let score = abs(i - center) + (pure ? 0 : same ? 2 : 20);
      if (blank) score += 40;
      if (protectTail && i >= n - protectTail) score += 30;
      if (i === 0 || i === n - 1) score += 8;
      cand.push({ i, score, pure });
    }
    cand.sort((a, b) => a.score - b.score || a.i - b.i);
    const chosen = new Set();
    const limit = min(count, n - 2);
    for (const c of cand) {
      if (chosen.size >= limit) break;
      if (remove && !c.pure) {
        const ok = (j) => j >= 0 && j < n && !chosen.has(j) && lines[j] === lines[c.i];
        if (!ok(c.i - 1) && !ok(c.i + 1)) continue;
      }
      chosen.add(c.i);
    }
    for (const c of cand) {
      if (chosen.size >= limit) break;
      chosen.add(c.i);
    }
    return chosen;
  }

  function buildSeamMap(n, removeSet, dupSet) {
    const map = [];
    for (let i = 0; i < n; i++) {
      if (removeSet.has(i)) continue;
      map.push(i);
      if (dupSet.has(i)) map.push(i);
    }
    return map;
  }

  /**
   * 对弹性部件做整数格挤压，返回 { layer, shiftX(x), shiftY(y) }。
   * sqW / sqH 为整数格增量（正=拉宽/拉高，负=压窄/压扁）。
   */
  function squashLayersToGrid(layers, sqW, sqH) {
    const comp = compositeGrid(layers);
    if (!comp) return null;
    const { g, minX, minY, W, H } = comp;
    const rowsStr = g.map((r) => r.join(''));
    const colsStr = Array.from({ length: W }, (_, x) => g.map((r) => r[x]).join(''));
    const dw = max(-(W - 2), round(sqW || 0));
    const dh = max(-(H - 2), round(sqH || 0));
    const colPick = pickSeams(colsStr, abs(dw), dw < 0, 0);
    const rowPick = pickSeams(rowsStr, abs(dh), dh < 0, 2);
    const colMap = buildSeamMap(W, dw < 0 ? colPick : new Set(), dw > 0 ? colPick : new Set());
    const rowMap = buildSeamMap(H, dh < 0 ? rowPick : new Set(), dh > 0 ? rowPick : new Set());
    const newW = colMap.length;
    const newH = rowMap.length;
    const left = minX + round((W - newW) / 2); // 水平中心锚定
    const top = minY + (H - newH); // 底边锚定
    const rows = rowMap.map((ry) => colMap.map((cx) => g[ry][cx]).join(''));
    const targetOf = (map, src, n) => {
      for (let s = src; s < n; s++) {
        const t = map.indexOf(s);
        if (t >= 0) return t;
      }
      return map.length;
    };
    const shiftY = (y) => {
      if (y > minY + H - 1) return 0;
      const src = max(0, y - minY);
      return top + targetOf(rowMap, src, H) - (minY + src);
    };
    const shiftX = (x) => {
      const src = clamp(x - minX, 0, W - 1);
      return left + targetOf(colMap, src, W) - (minX + src);
    };
    return { layer: { rows, ox: left, oy: top }, shiftX, shiftY };
  }

  const DOZE_TICK = 400;
  const LAYER_SIG_MAP = new WeakMap();

  function computeLayersFrameIdx(layers) {
    let key = '';
    for (let i = 0; i < layers.length; i++) {
      const l = layers[i];
      if (!l) continue;
      let sig = LAYER_SIG_MAP.get(l);
      if (sig === undefined) {
        sig = Array.isArray(l.rows)
          ? `${l.ox || 0},${l.oy || 0},${l.grounded ? 1 : 0}:${l.rows.join('/')}`
          : String(i);
        LAYER_SIG_MAP.set(l, sig);
      }
      key += (key ? '|' : '') + sig;
    }
    return key;
  }

  function renderPixelLayers(canvas, dpr, oxGrid, oyGrid, pxSize, palette, layers, options = {}) {
    const ctx = options.ctx || canvas._ctx || (canvas._ctx = canvas.getContext('2d'));
    if (!ctx) return;
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.imageSmoothingEnabled = false;

    const mirror = !!options.mirror;
    const tyPx = round(Number(options.tyPx || 0) / pxSize) * pxSize;
    const rotDeg = Number(options.rotDeg || 0);
    const clipBottomY = options.clipBottomY;
    const sqW =
      options.sqW !== undefined ? round(options.sqW) : round(16 * (Number(options.sxScale || 1) - 1));
    const sqH =
      options.sqH !== undefined ? round(options.sqH) : round(10 * (Number(options.syScale || 1) - 1));

    const anchorX = (oxGrid + 8) * pxSize;
    const anchorY = (oyGrid + 10) * pxSize;

    const groundedLayers = [];
    const bodyLayers = [];
    const rigidLayers = [];
    for (const layer of layers) {
      if (!layer) continue;
      if (layer.grounded) groundedLayers.push(layer);
      else if (RIGID_LAYERS.has(layer)) rigidLayers.push(layer);
      else bodyLayers.push(layer);
    }

    let elasticLayers;
    if ((sqW || sqH) && bodyLayers.length) {
      const sq = squashLayersToGrid(bodyLayers, sqW, sqH);
      if (sq) {
        elasticLayers = [sq.layer];
        for (const r of rigidLayers) {
          const w = max(1, ...r.rows.map((row) => row.length));
          const dx = round((sq.shiftX(r.ox) + sq.shiftX(r.ox + w - 1)) / 2);
          const dy = sq.shiftY(r.oy + r.rows.length - 1);
          elasticLayers.push(shiftFrame(r, dx, dy));
        }
      }
    }
    if (!elasticLayers) elasticLayers = [...bodyLayers, ...rigidLayers];

    ctx.save();
    if (typeof clipBottomY === 'number' && isFn(ctx.clip)) {
      ctx.beginPath();
      if (isFn(ctx.rect)) ctx.rect(0, 0, cssW, clipBottomY);
      else { ctx.moveTo(0, 0); ctx.lineTo(cssW, 0); ctx.lineTo(cssW, clipBottomY); ctx.lineTo(0, clipBottomY); ctx.closePath(); }
      ctx.clip();
    }
    if (groundedLayers.length) {
      ctx.save();
      if (mirror) { ctx.translate(anchorX, 0); ctx.scale(-1, 1); ctx.translate(-anchorX, 0); }
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, palette, groundedLayers);
      ctx.restore();
    }
    const paintElastic = (c2) => {
      c2.save(); c2.translate(0, tyPx);
      if (mirror) {
        const flipSet = [], symSet = [];
        for (const l of elasticLayers) (SYM_LAYERS.has(l) ? symSet : flipSet).push(l);
        c2.save(); c2.translate(anchorX, 0); c2.scale(-1, 1); c2.translate(-anchorX, 0);
        drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, flipSet, options.colorResolver || null);
        if (isFn(options.overlayPainter)) options.overlayPainter(c2, oxGrid, oyGrid, pxSize);
        c2.restore();
        if (symSet.length) {
          const placed = symSet.map((s) => ({ ...s, ox: 16 - (s.ox + max(1, ...s.rows.map((r) => r.length))) }));
          drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, placed, options.colorResolver || null);
        }
      } else {
        drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, elasticLayers, options.colorResolver || null);
        if (isFn(options.overlayPainter)) options.overlayPainter(c2, oxGrid, oyGrid, pxSize);
      }
      if (isFn(options.rimPainter)) options.rimPainter(c2, cssW, oxGrid, oyGrid, pxSize);
      c2.restore();
    };
    if (!rotDeg) {
      paintElastic(ctx);
    } else {
      const rotC = (c2) => { c2.translate(anchorX, anchorY); c2.rotate((rotDeg * PI) / 180); c2.translate(-anchorX, -anchorY); };
      let off = canvas.__agRotOff;
      const docRef = canvas.ownerDocument;
      if (!off && docRef && isFn(docRef.createElement)) off = canvas.__agRotOff = docRef.createElement('canvas');
      const offCtx = off ? off._ctx || (off._ctx = off.getContext('2d')) : null;
      if (!offCtx) {
        rotC(ctx); paintElastic(ctx);
      } else {
        if (off.width !== canvas.width || off.height !== canvas.height) { off.width = canvas.width; off.height = canvas.height; }
        offCtx.setTransform(dpr, 0, 0, dpr, 0, 0); offCtx.clearRect(0, 0, cssW, cssH); offCtx.imageSmoothingEnabled = false;
        paintElastic(offCtx);
        ctx.imageSmoothingEnabled = false;
        rotC(ctx);
        ctx.drawImage(off, 0, 0, cssW, cssH);
      }
    }
    ctx.restore();
  }

  const BLINKABLE_POSES = new Set(['idle', 'walk', 'lookNod', 'readAlong', 'gaze']);
  const SLOW_TAIL_POSES = new Set(['idle', 'lookNod', 'readAlong', 'gaze']);
  const CRYSTAL_HIDE_POSES = new Set([
    'siren', 'onFire', 'cheerSticks', 'peek', 'flat', 'rickroll', 'carry', 'whaleSpout',
    'slashGoal', 'slashBoost', 'slashSchedule', 'slashGrill', 'slashLearnBulb',
  ]);
  const CRYSTAL_OK_SYMS = new Set([SYMS.sweat, SYMS.z1, SYMS.z2, SYMS.dozeZ0, SYMS.dozeZ1, SYMS.dozeZ2, SYMS.sleepBubble0, SYMS.sleepBubble1]);
  const YAWN_STRETCH_SPLIT = 10;

  const PLANT_STAGES_C = [[5, 'seed'], [9, 'p1'], [13, 'p2'], [17, 'p3'], [23, 'p4'], [27, 'wilt1'], [31, 'wilt2']];
  const PLANT_STAGES_K = [[5, 'seed'], [9, 'p1'], [13, 'p2'], [17, 'p3'], [23, 'p4']];
  const pickStage = (t, v, fb) => { for (const [lim, k] of t) if (v < lim) return k; return fb; };

  const POSE_DSL_RAW =
    'flat:sh=w14,b=flat,e=flatEyes,l=~,C:L=flatLeft,C:R=flatRight,K:a=flat,K:w=~,K:t=curl|' +
    'dangle:sh=~,e=wide,l=dangle/flailA/dangle2/flailB~4,C:b=turnL/turnR~f,C:L=up,C:R=up,K:a=airplane,K:t=puff|' +
    'write:l=crouch,z=1,1=sheet,2=quill1/quill2~f,C:b=stand/turnR~f,C:R=write1/write2~f,K:a=stand/nod~f,K:w=write1/write2~f,K:t=sway/curl~f|' +
    'happy:e=happy,C:b=squash/stand~f,C:l=crouch/stand~f,C:L=up,C:R=up,K:a=nod/stand~f,K:w=cheer,K:t=up/puff~f|' +
    'pet:e=happy,C:b=squash/stand~f,C:l=crouch/stand~f,C:L=up,C:R=up,K:a=nod/stand~f,K:w=cheer,K:t=up/puff~f|' +
    'jiggle:l=flailA/flailB/flailC~3,e=happy,C:L=up,C:R=up,K:a=stand,K:t=puff|' +
    'peek:z=1,N:l=crouch,e=open/open/open/half~4,C:L=front,C:R=front,K:t=curl,W:e=peekOpen/peekOpen/peekOpen/loafHalf~4,W:w=tuck,W:t=loaf|' +
    'angry:b=squash/stand~f,l=walkA/walkB~f,C:e=squint,K:a=airplane,K:e=wide,K:t=puff|' +
    'groom:K:a=nod,K:e=shut,K:w=groom1/groom2~f|' +
    'tilt:b=turnL,e=half,K:a=nod,K:t=curl|' +
    'wow:e=wide,C:b=tall,C:L=up,C:R=up,K:a=stand,K:w=up,K:t=puff|' +
    'sulk:b=turnL,e=squint/shut~c,l=tuck,y=vein,C:L=front,C:R=front,K:a=airplane,K:t=curl|' +
    'polish:b=turnR,e=open/open/happy/open~4,1=mug,2=cloth1/cloth2~c,C:R=front,K:a=stand|' +
    'chaseDot:S:a=airplane,S:b=squash/stretch~c,S:e=wide,S:l=walkA/stand~c,S:t=puff,S:1=laser0/laser1/laser2~l,S:y=spark|' +
    'stretch:e=shut,y=tilde,C:b=tall,C:l=stand,C:L=up,C:R=up,K:a=stand,K:b=stretch,K:t=puff|' +
    'spinHop:b=turnR/stand/turnL/squash~4,e=open/open/open/happy~4,l=tuck/tuck/tuck/crouch~4,K:t=puff|' +
    'cheerSticks:b=squash/stand~f,l=crouch/stand~f,e=happy,1=stickLT/stickUp/stickRT/stickUp~4,2=stickRTM/stickUpM/stickLTM/stickUpM~4,y=note,C:L=up,C:R=up,K:a=stand/nod~c,K:w=up,K:t=puff|' +
    'chatGreet:b=stand/squash~c,e=happy,y=heart/note~c,C:L=up/stub~c,K:a=nod,K:t=up/puff~c|' +
    'balance:e=wide,C:L=open,C:R=open,K:a=airplane,K:w=cheer,K:t=puff|' +
    'worry:e=half/squint~c,l=tuck,y=sweat,C:L=front,C:R=front,K:a=airplane,K:t=curl|' +
    'salute:e=happy,y=spark,C:R=up,K:a=stand,K:w=upR,K:t=up|' +
    'carry:C:e=up,C:L=open,C:R=open|' +
    'eat:C:b=stand/squash~23-,K:b=stand/squash~21-,C:l=stand/crouch~23-,K:l=stand/crouch~21-,C:e=half/open~c,C:e=happy/~23-,K:e=happy/half~21-,C:1=bowlEmpty/bowl~21-,K:1=bowlEmpty/bowl~19-,2=chop2/chop1~c,C:2=~/~21-,K:2=~/~19-,C:Y=heart/~23-,K:Y=heart/~21-,K:a=nod|' +
    'eatFish:b=stand/squash~21-,l=stand/crouch~21-,C:e=half,K:e=half/open~c,e=happy/~21-,1=fishBone/fishDish~19-,Y=heart/~21-,K:a=stand/nod~21-,K:t=sway/up~c|' +
    'catStretch:S:a=loaf/nod~18-,S:b=loaf/stretch~18-,S:e=loafHalf/shut~18-,S:l=~/~18-,S:t=loaf/up~18-,S:Y=z1/tilde~18-|' +
    'dragonFlame:b=turnR,e=happy/happy/happy/happy/squint/squint~l,m=small,1=dragonFlame0/dragonFlame1/dragonFlame2~l,y=fireSpark0/fireSpark1/fireSpark2~l,K:a=airplane,K:w=up/cheer~c,K:t=puff,C:L=up,C:R=front|' +
    'whaleSpout:b=squash/stand~c,N:l=crouch/stand~c,W:l=~,e=happy,1=whaleSpout0/whaleSpout1/whaleSpout2~l,K:a=nod/stand~c,K:w=cheer/up~c,K:t=puff,C:L=up,C:R=up|' +
    'letter:b=turnR,e=open,e=half/~10-19,e=happy/~19-,1=envS/letter~0-6,1=envSOpen/~6-11,Y=heart/~19-,K:a=nod|' +
    'rickroll:b=leanR/squash/leanL/stand~4,e=happy/open~c,1=micStand/micSink1~0-31,1=micSink2/~34-,y=note,K:a=stand/nod~c,K:w=cheer,C:L=up/stub~c,C:R=stub/up~c|' +
    'readAlong:e=open/open/half/half~l,e=open/~0-2,e=open/~14-,z=0/0/1/1~l,z=0/~0-2,z=0/~14-,N:l=stand/stand/crouch/crouch~l,N:l=stand/~0-2,N:l=stand/~14-,C:y=note|' +
    'yawn:e=half,e=shut/~2-9,m=small/~0-2,m=yawn/~2-9,y=tilde/~4-9,K:a=nod/~0-9,K:t=puff/~2-9,K:t=curl/~9-,C:b=tall/~2-9,C:L=up/~2-9,C:R=up/~2-9|' +
    'wave:e=happy,K:a=nod,K:w=upR/upR/none/none~l,K:w=none/~12-,K:y=note,C:R=up/up/waveOut/waveOut~l,C:R=stub/~12-,C:y=note/heart~0-12|' +
    'slashPlan:b=turnR,1=blueprint,e=happy/open~14-,z=1/~8-11,l=crouch/~8-11,y=spark/note~14-,K:a=nod,K:w=write1,K:t=sway,C:R=front|' +
    'slashGoal:0=goalFlame1/goalFlame0~c,b=squash/stand~0-8,l=crouch/stand~0-8,e=happy/squint~14-,1=headband,y=spark,K:a=nod/stand~0-8,K:w=cheer/up~0-8,K:t=puff,C:L=front/up~0-8,C:R=front/up~0-8|' +
    'slashBoost:e=wide,1=goggles,2=iceCrystal/iceCrystalSpin/iceCrystalHi/iceCrystalSpin~4,y=spark,K:a=stand,K:w=up,K:t=puff,C:L=up,C:R=up|' +
    'slashTeam:e=happy,1=flag0/flag1~c,y=spark,C:R=up,K:a=stand,K:w=upR,K:t=puff|' +
    'slashBrowser:0=waveSplash1/waveSplash0~c,b=leanR/turnR~c,1=shadesProp,2=surfboard,y=spark,K:a=airplane,K:t=puff|' +
    'slashCompact:b=squash/leanR~c,b=stand/~16-,l=crouch/stand~c,l=stand/~16-,e=happy/squint~16-,1=cloudBig/cubeGlow~0-9,1=cloudMid/~9-16,y=spark/~16-,K:a=stand/nod~16-,K:w=up/cheer~16-,K:t=puff/sway~16-,C:L=up/front~16-,C:R=up/front~16-|' +
    'slashSchedule:1=hourglass1/hourglass0~c,2=pocketWatch,e=half/open~c,e=happy/~10-14,z=1/~10-14,l=crouch/~10-14,y=note,K:a=nod,K:t=sway,C:R=front|' +
    'slashGrill:e=squint,1=spotlight,2=micHand,y=q,C:R=front,K:a=nod,K:w=write1,K:t=curl|' +
    'slashLearnBook:e=half/open~c,1=book0/book1~c,y=note,C:R=front,K:a=nod,K:w=write1,K:t=sway|' +
    'slashLearnBulb:1=bulbOn/bulbOff~9-,e=happy/half~9-,y=spark/q~9-,K:a=stand/nod~9-,K:t=puff/curl~9-,C:R=up/~9-|' +
    'nightSip:e=half/happy~c,1=hotCup0/hotCup1~c,y=tilde,C:R=front,K:a=nod,K:t=curl|' +
    'feedCoffee:e=happy,1=hotCup0/hotCup1~c,y=heart,C:R=front,K:a=nod/stand~f,K:t=up/puff~f|' +
    'feedDonut:b=squash/stand~c,l=crouch/stand~c,e=happy,1=donut0/donut1~0-10,y=heart,K:a=nod/stand~c,K:t=up/puff~c,C:R=front';

  const DSL_KEY_MAP = { 0: 'backProp', sh: 'shadow', b: 'body', e: 'eyes', l: 'legs', L: 'clawL', R: 'clawR', a: 'ears', w: 'paws', t: 'tail', m: 'mouth', 1: 'prop1', 2: 'prop2', y: 'extraSym', Y: 'forceSym', z: 'sink' };
  const POSE_DSL = Object.create(null);
  for (const seg of POSE_DSL_RAW.split('|')) {
    const idx = seg.indexOf(':');
    POSE_DSL[seg.slice(0, idx)] = seg.slice(idx + 1).split(',').map((kv) => {
      let scope = '';
      let rest = kv;
      if (rest[1] === ':') { scope = rest[0]; rest = rest.slice(2); }
      const eq = rest.indexOf('=');
      const prop = DSL_KEY_MAP[rest.slice(0, eq)];
      const rawV = rest.slice(eq + 1);
      if (rawV === '~') return [scope, prop, 0, null];
      const tIdx = rawV.lastIndexOf('~');
      if (tIdx >= 0) {
        const m = rawV.slice(tIdx + 1);
        const parts = rawV.slice(0, tIdx).split('/').map((x) => (x === '~' ? null : x));
        const di = m.indexOf('-');
        return [scope, prop, di >= 0 ? [+m.slice(0, di), m.slice(di + 1) ? +m.slice(di + 1) : 1e9] : m, parts];
      }
      return [scope, prop, 0, prop === 'sink' ? +rawV : rawV];
    });
  }

  function applyDslPose(s, rules, c) {
    for (const [sc, prop, mode, val] of rules) {
      if (sc && (sc === 'C' ? c.isFelineRig : sc === 'K' ? !c.isFelineRig : sc === 'S' ? !c.isCat : sc === 'W' ? !c.isWhale : c.isWhale)) continue;
      let v = val;
      if (mode) {
        if (Array.isArray(mode)) v = val[c.lt >= mode[0] && c.lt < mode[1] ? 0 : 1];
        else if (mode === 'f') v = val[c.frameMod ? 0 : 1];
        else if (mode === 'c') v = val[c.clipMod ? 0 : 1];
        else if (mode === '4') v = val[c.phase4];
        else if (mode === '3') v = val[c.tickIdx % 3];
        else if (mode === 'l') v = val[c.lt % val.length];
        if (v === '') continue;
      }
      if (prop === 'extraSym') { if (!c.sym) s.extraSym = v; }
      else if (prop === 'forceSym') s.extraSym = v;
      else s[prop] = prop === 'sink' && v !== null ? +v : v;
    }
  }

  const POSE_RECIPES = {
    idle: null,
    squash(s, { isFelineRig, isWhale, p }) {
      s.shadow = 'w14'; s.body = 'squash'; s.legs = isWhale ? null : 'crouch';
      if (isFelineRig) { s.ears = 'nod'; s.eyes = 'half'; if (isWhale) s.paws = 'tuck'; } else s.eyes = shiftFrame(p.eyes.squint, 0, 1);
    },
    loaf(s, { isCat, isWhale, poseKey, tickIdx }) {
      if (!isCat && !isWhale) return;
      s.shadow = 'w14'; s.ears = 'loaf'; s.body = 'loaf'; s.legs = null;
      if (isWhale) s.paws = 'tuck';
      s.eyes = 'loafShut';
      s.tail = poseKey === 'sleep' || isWhale ? 'loaf' : floor(tickIdx / 4) % 2 ? 'loaf' : 'curl';
    },
    sleep(s, c) {
      if (c.isCat || c.isWhale) POSE_RECIPES.loaf(s, c);
      else if (c.isDragon) { s.shadow = 'w14'; s.body = 'squash'; s.ears = 'loaf'; s.eyes = 'shut'; s.legs = 'tuck'; s.paws = 'tuck'; s.tail = 'curl'; }
      else { s.body = 'squash'; s.eyes = 'shut'; s.legs = 'tuck'; }
    },
    walk(s, { isCat, isDragon, isWhale, tickIdx, opts }) {
      const b = floor(tickIdx / 2) % 4;
      if (isWhale) {
        s.legs = null;
        if (b % 2 === 0) s.sink = -1;
        s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
        s.paws = b < 2 ? 'flap' : 'none';
        s.tail = b < 2 ? 'puff' : 'sway';
        return;
      }
      s.legs = ['walkA', 'stand', 'walkB', 'stand'][b];
      if (b % 2 === 0) s.sink = 1;
      if (isCat) s.tail = b < 2 ? 'up' : 'sway';
      else if (isDragon) {
        s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
        s.paws = b % 2 === 0 ? 'cheer' : 'none';
        s.tail = b < 2 ? 'up' : 'sway';
      } else s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
    },
    plant(s, { isFelineRig, lt, sym, p }) {
      s.legs = lt < 8 ? 'crouch' : 'stand';
      if (isFelineRig) {
        s.ears = 'nod'; s.body = lt < 8 ? 'squash' : 'stand'; s.eyes = lt >= 16 && lt <= 24 ? 'happy' : 'open';
        s.prop1 = pickStage(PLANT_STAGES_K, lt, 'wilt2'); s.prop2 = lt >= 17 && lt < 21 ? 'd1' : null;
      } else {
        s.body = lt < 8 ? 'squash2' : 'stand'; s.clawR = lt < 8 ? 'low' : 'stub';
        s.eyes = lt < 8 ? shiftFrame(p.eyes.open, 0, 3) : lt >= 16 && lt <= 24 ? 'happy' : lt > 24 ? 'half' : 'open';
        s.prop1 = pickStage(PLANT_STAGES_C, lt, 'wilt3');
        s.prop2 = lt >= 17 && lt < 21 ? 'd1' : lt >= 21 && lt < 23 ? 'd2' : null;
        s.extraSym = lt > 28 ? SYMS.sweat : sym;
      }
    },
    butterfly(s, { isFelineRig, lt, clipMod, sym }) {
      const lp = lt % 16 >= 8, r = lt >= 24 && lt <= 30;
      s.eyes = r ? 'happy' : lp ? 'openL' : 'openR';
      s.prop1 = r ? 'bfRest' : lp ? (clipMod ? 'bfLeftUp' : 'bfLeftDn') : clipMod ? 'bfUp' : 'bfDn';
      s.extraSym = r ? SYMS.spark : sym;
      if (isFelineRig) { s.ears = r ? 'nod' : 'stand'; s.tail = clipMod ? 'sway' : 'puff'; } else s.clawR = lt % 10 < 5 ? 'reach1' : 'stub';
    },
    onFire(s, { lt }) {
      const cool = lt >= 30;
      s.backProp = cool ? null : 'fire' + (lt < 5 ? 1 : lt < 10 ? 2 : 3) + (lt % 4);
      s.prop1 = 'mug'; s.eyes = 'open'; s.extraSym = cool ? PROPS.smoke : SYMS['fireSpark' + (lt % 3)];
    },
    siren(s, { isFelineRig, lt, clipMod }) {
      const x = floor(lt / 6) % 2 ? 'B' : '', i = lt % 4, bn = ['beamL', 'beamF', 'beamR', null][i];
      s.body = clipMod ? 'squash' : 'stand'; s.eyes = 'wide';
      s.prop1 = ['sirenL', 'sirenF', 'sirenR', 'sirenDim'][i] + x; s.prop2 = bn ? bn + x : null;
      s.extraSym = clipMod ? SYMS.bang : SYMS.sweat; if (isFelineRig) s.ears = 'airplane';
    },
    lookNod(s, { isFelineRig, lt, opts, sym }) {
      const fL = opts.dir === 'left', at = Number(opts.clipParam ?? (isFelineRig ? 9 : 5)), nod = lt >= at && lt < at + 2;
      s.body = fL ? 'turnL' : 'turnR'; s.eyes = nod ? 'happy' : fL ? 'openL' : 'openR';
      if (nod) { s.sink = 1; s.legs = 'crouch'; }
      s.extraSym = sym || (lt >= at + 2 && lt < at + 8 ? (isFelineRig ? SYMS.heart : SYMS.note) : null);
    },
    gaze(s, { isCat, isDragon, opts }) {
      const fL = opts.dir === 'left', up = opts.clipParam === 1;
      s.body = fL ? 'turnL' : 'turnR'; s.eyes = up ? (fL ? 'upL' : 'upR') : fL ? 'openL' : 'openR';
      if ((isCat || isDragon) && (opts.earTwitch === 'L' || opts.earTwitch === 'R')) s.ears = opts.earTwitch === 'L' ? 'twitchL' : 'twitchR';
    },
  };

  const ALL_POSE_KEYS = Array.from(new Set([...Object.keys(POSE_DSL), ...Object.keys(POSE_RECIPES), 'yawnStretch']));

  function resolvePart(dict, val) {
    return typeof val === 'string' ? dict[val] || null : val || null;
  }

  function buildClipLayers(kind, poseKey, tickIdx, opts = {}) {
    if (poseKey === 'yawnStretch') {
      const lt = Number(opts.clipTick ?? tickIdx);
      const first = lt < YAWN_STRETCH_SPLIT;
      return buildClipLayers(kind, first ? 'yawn' : 'stretch', tickIdx, {
        ...opts,
        clipTick: first ? lt : lt - YAWN_STRETCH_SPLIT,
      });
    }
    const isCat = kind === 'cat';
    const isDragon = kind === 'dragon';
    const isWhale = kind === 'whale';
    const isFelineRig = isCat || isDragon || isWhale;
    const p = isCat ? CAT_PARTS : isDragon ? DRAGON_PARTS : isWhale ? WHALE_PARTS : CLAWD_PARTS;
    const frameMod = tickIdx % 2;
    const phase4 = tickIdx % 4;
    const sym = opts.sym ? SYMS[opts.sym] : null;
    const lt = Number(opts.clipTick ?? tickIdx);
    const clipMod = lt % 2;
    const blinkStage = opts.blinkStage || (opts.blink ? 'closed' : null);

    const s = {
      backProp: null,
      shadow: opts.noShadow ? null : 'w12',
      body: 'stand',
      eyes: opts.eyeScan === -1 ? 'openL' : opts.eyeScan === 1 ? 'openR' : 'open',
      legs: isWhale ? null : 'stand',
      mouth: null,
      prop1: null,
      prop2: null,
      extraSym: sym,
      sink: 0,
      clawL: isFelineRig ? null : 'stub',
      clawR: isFelineRig ? null : 'stub',
      ears: isFelineRig ? 'stand' : null,
      paws: isFelineRig ? 'none' : null,
      tail: isFelineRig ? ['up', 'sway', 'curl', 'up'][phase4] : null,
    };

    const ctx = { isCat, isDragon, isWhale, isFelineRig, p, poseKey, tickIdx, lt, frameMod, clipMod, phase4, opts, sym };
    if (hasOwn(POSE_RECIPES, poseKey)) {
      if (POSE_RECIPES[poseKey]) POSE_RECIPES[poseKey](s, ctx);
    } else if (POSE_DSL[poseKey]) {
      applyDslPose(s, POSE_DSL[poseKey], ctx);
    }

    if (isFelineRig && s.body === 'squash' && s.ears === 'stand') s.ears = 'nod';
    if (isDragon && (poseKey === 'happy' || poseKey === 'pet')) s.paws = frameMod ? 'up' : 'cheer';
    if (isDragon && poseKey === 'peek') s.paws = 'tuck';
    if (isWhale && (poseKey === 'happy' || poseKey === 'pet') && !s.prop1) s.prop1 = frameMod ? 'whaleSpout1' : 'whaleSpout0';
    if (isWhale && poseKey === 'flat') s.tail = 'loaf';
    if (isFelineRig && SLOW_TAIL_POSES.has(poseKey)) {
      s.tail = opts.reduced ? 'up' : floor(tickIdx / 3) % 2 ? 'sway' : 'up';
    }
    if (poseKey === 'idle') {
      if (isCat) {
        if (opts.earTwitch === 'L') s.ears = 'twitchL';
        else if (opts.earTwitch === 'R') s.ears = 'twitchR';
      } else if (isDragon) {
        if (opts.earTwitch === 'L') s.ears = 'twitchL';
        else if (opts.earTwitch === 'R') s.ears = 'twitchR';
        if (opts.clawSnap) s.paws = 'cheer';
      } else if (isWhale) {
        if (opts.earTwitch) s.tail = 'puff';
        if (opts.clawSnap) s.paws = 'flap';
      } else {
        if (opts.clawSnap === 'L') s.clawL = 'open';
        else if (opts.clawSnap === 'R') s.clawR = 'open';
      }
      if (opts.breath) {
        s.sink = 1;
        if (!isWhale) s.legs = 'crouch';
        if (s.shadow) s.shadow = 'w14';
      }
    }
    if (isWhale && s.sink > 0) {
      if (s.body === 'stand') s.body = 'squash';
      s.sink = 0;
    }

    let backProp = resolvePart(PROPS, s.backProp);
    let shadow = resolvePart(p.shadow, s.shadow);
    let legs = resolvePart(p.legs, s.legs);
    let body = resolvePart(p.body, s.body);
    let mouth = resolvePart(p.mouth, s.mouth);
    let eyes = resolvePart(p.eyes, s.eyes);
    let prop1 = resolvePart(PROPS, s.prop1);
    let prop2 = resolvePart(PROPS, s.prop2);
    let extraSym = resolvePart(SYMS, s.extraSym) || (typeof s.extraSym === 'object' ? s.extraSym : null);

    if (blinkStage && BLINKABLE_POSES.has(poseKey)) {
      const eyeDx = eyes === p.eyes.open ? 0 : eyes === p.eyes.openL ? -1 : eyes === p.eyes.openR ? 1 : null;
      if (eyeDx !== null) eyes = shiftFrame(blinkStage === 'half' ? p.eyes.half : p.eyes.blink, eyeDx, 0);
    }

    const sh = (f) => (s.sink ? shiftFrame(f, 0, s.sink) : f);
    if (!isFelineRig) {
      let clawL = resolvePart(p.clawL, s.clawL), clawR = resolvePart(p.clawR, s.clawR);
      if (s.body === 'squash') {
        if (clawL === p.clawL.up) clawL = shiftFrame(clawL, 0, 2);
        if (clawR === p.clawR.up) clawR = shiftFrame(clawR, 0, 2);
      }
      let crystal = null;
      if (opts.crystal && !CRYSTAL_HIDE_POSES.has(poseKey) && !(extraSym && !CRYSTAL_OK_SYMS.has(extraSym))) {
        crystal = opts.crystalBob ? PROPS.iceCrystalHi : PROPS.iceCrystal;
      }
      return [backProp, shadow, legs, sh(body), sh(mouth), sh(eyes), sh(clawL), sh(clawR), prop1, prop2, crystal, extraSym].filter(Boolean);
    }

    const ears = resolvePart(p.ears, s.ears), paws = resolvePart(p.paws, s.paws), tail = resolvePart(p.tail, s.tail);
    return [backProp, shadow, sh(tail), legs, sh(body), sh(mouth), sh(ears), sh(eyes), sh(paws), prop1, prop2, extraSym].filter(Boolean);
  }

  const BLINK_SINGLE = ['half', 'closed', 'half'];
  const BLINK_DOUBLE = ['half', 'closed', 'half', 'closed', 'half'];
  // 迷你蟹眨眼帧缓存：把竖瞳 o 替换为暗面色 s
  const MINI_BLINK_CACHE = new WeakMap();
  function miniBlinkFrame(fr) {
    let out = MINI_BLINK_CACHE.get(fr);
    if (!out) {
      out = recolorFrame(fr, { o: 's' });
      MINI_BLINK_CACHE.set(fr, out);
    }
    return out;
  }

  // ── 纯几何碰撞与擦肩经过判定（供主宠自主散步 / 拖拽 / 单元契约共测） ──
  const CRAB_ENCOUNTER_SEQ = new WeakMap();

  function classifyPairEncounter(opts = {}) {
    const {
      xA = 0,
      yA = 0,
      walkingA = false,
      dirA = 1,
      xB = 0,
      yB = 0,
      walkingB = false,
      dirB = -1,
      contactDist = 42,
      verticalTol = 22,
    } = opts;
    if (abs(yA - yB) > verticalTol) return null;
    const dx = xB - xA;
    if (abs(dx) >= contactDist) return null;
    if (!walkingA && !walkingB) return null;
    const sign = dx >= 0 ? 1 : -1;
    const dA = dirA >= 0 ? 1 : -1;
    const dB = dirB >= 0 ? 1 : -1;

    // 1. 双向相向逼近 → 迎面轻撞 (bump)
    if (walkingA && walkingB && dA * sign > 0 && dB * sign < 0) {
      return { kind: 'bump', sign };
    }
    // 2. 单方朝静止伙伴靠近且尚未完全跨过 → 擦肩经过 (passBy)
    if (walkingA && !walkingB && dA * sign > 0 && abs(dx) >= 10) {
      return { kind: 'passBy', mover: 'A', stationary: 'B', dir: dA };
    }
    if (walkingB && !walkingA && dB * sign < 0 && abs(dx) >= 10) {
      return { kind: 'passBy', mover: 'B', stationary: 'A', dir: dB };
    }
    // 3. 同向行走且后方追上前车 → 超车擦肩经过 (passBy)
    if (walkingA && walkingB && dA === dB && abs(dx) >= 8) {
      const rearIsA = dA > 0 ? xA < xB : xA > xB;
      return {
        kind: 'passBy',
        mover: rearIsA ? 'A' : 'B',
        stationary: rearIsA ? 'B' : 'A',
        dir: dA,
      };
    }
    return null;
  }

  // ── 迷你三蟹舞台走廊漫步与碰钳/翻越经过逻辑 ─────────────────────────────
  function stepMiniCrabCorridor(crabs, opts = {}) {
    const minX = isFin(opts.minX) ? opts.minX : 2;
    const maxX = max(minX + 16, isFin(opts.maxX) ? opts.maxX : 220);
    const contactDist = isFin(opts.contactDist) ? opts.contactDist : 26;
    const nowTick = isFin(opts.nowTick) ? opts.nowTick : 0;
    const events = [];
    if (!Array.isArray(crabs) || crabs.length === 0) return events;

    let pairCounts = CRAB_ENCOUNTER_SEQ.get(crabs);
    if (!pairCounts) {
      pairCounts = new Map();
      CRAB_ENCOUNTER_SEQ.set(crabs, pairCounts);
    }

    // 1. 自由状态下的迷你蟹匀速漫步 + 走廊边界折返
    for (const mc of crabs) {
      if (!mc || mc.act) continue;
      if (!isFin(mc.px)) mc.px = isFin(mc.x) ? mc.x : minX;
      if ((mc.bumpUntilTick || -1) > nowTick) {
        mc.px = clamp(mc.px, minX, maxX);
        continue;
      }
      const spd = isFin(mc.speed) ? mc.speed : 1.0;
      mc.dir = mc.dir >= 0 ? 1 : -1;
      let next = mc.px + mc.dir * spd;
      if (next <= minX) {
        next = minX;
        mc.dir = 1;
      } else if (next >= maxX) {
        next = maxX;
        mc.dir = -1;
      }
      mc.px = next;
    }

    // 2. 两两检测接触：迎面交替触发 crabBump / crabPass；同向追及触发 crabPass
    for (let i = 0; i < crabs.length; i++) {
      const a = crabs[i];
      if (!a || a.act || (a.cooldownTick || -99) > nowTick) continue;
      for (let j = i + 1; j < crabs.length; j++) {
        const b = crabs[j];
        if (!b || b.act || (b.cooldownTick || -99) > nowTick) continue;
        const dx = b.px - a.px;
        if (abs(dx) >= contactDist) continue;
        const sign = dx >= 0 ? 1 : -1;
        const dA = a.dir >= 0 ? 1 : -1;
        const dB = b.dir >= 0 ? 1 : -1;
        const headOn = dA * sign > 0 && dB * sign < 0;
        const sameDirChase = dA === dB && abs(dx) >= 4;
        if (!headOn && !sameDirChase) continue;

        const doPass = (vaulter, yielded) => {
          vaulter.px = clamp(vaulter.px + vaulter.dir * 8, minX, maxX);
          vaulter.passHopUntilTick = nowTick + 4;
          yielded.blinkAt = nowTick;
          a.cooldownTick = b.cooldownTick = nowTick + 9;
          events.push({ type: 'crabPass', pair: `${vaulter.id}-${yielded.id}` });
        };
        if (headOn) {
          const pairKey = [a.id, b.id].sort().join('-');
          const count = pairCounts.get(pairKey) || 0;
          pairCounts.set(pairKey, count + 1);
          if (count % 2 === 0) {
            a.px = clamp(a.px - sign * 3, minX, maxX);
            b.px = clamp(b.px + sign * 3, minX, maxX);
            a.dir = -sign;
            b.dir = sign;
            a.bumpUntilTick = b.bumpUntilTick = nowTick + 3;
            a.cooldownTick = b.cooldownTick = nowTick + 8;
            events.push({ type: 'crabBump', pair: `${a.id}-${b.id}` });
          } else {
            doPass(a, b);
          }
        } else {
          const rearIsA = dA > 0 ? a.px < b.px : a.px > b.px;
          doPass(rearIsA ? a : b, rearIsA ? b : a);
        }
        break;
      }
    }
    return events;
  }

  // ── Google 四色全息棱镜虹彩光谱插值 & 5 宠一维刚体防重叠 & 遇障决策纯函数 ──────
  const CHROMA_STOPS = [
    [0x42, 0x85, 0xf4], // #4285F4 Cobalt Blue
    [0x9b, 0x72, 0xcb], // #9B72CB Amethyst Iris
    [0xea, 0x43, 0x35], // #EA4335 Coral Red
    [0xfb, 0xbc, 0x04], // #FBBC04 Warm Amber
    [0x5c, 0xc6, 0xfc], // #5CC6FC Sky Cyan
  ];
  const CHROMA_HEX = ['#4285F4', '#9B72CB', '#EA4335', '#FBBC04', '#5CC6FC'];

  const CHROMA_CACHE = Object.create(null);

  function evalChromaColorAt(gx, gy, phase = 0, isShadow = false) {
    const sum = gx + gy;
    const pNorm = ((phase % 1) + 1) % 1;
    const pStep = round(pNorm * 12);
    const cacheable = Number.isInteger(sum) && sum >= -64 && sum <= 128 && abs(pNorm * 12 - pStep) < 1e-5;
    let cKey = 0;
    if (cacheable) {
      cKey = ((pStep % 12) << 9) | ((sum + 64) << 1) | (isShadow ? 1 : 0);
      const hit = CHROMA_CACHE[cKey];
      if (hit) return hit;
    }
    const raw = (sum * 0.068 - (cacheable ? (pStep % 12) / 12 : phase)) % 1;
    const u = (raw < 0 ? raw + 1 : raw) * CHROMA_STOPS.length;
    const i0 = floor(u) % CHROMA_STOPS.length;
    const i1 = (i0 + 1) % CHROMA_STOPS.length;
    const t = u - floor(u);
    const s = t * t * (3 - 2 * t);
    const c0 = CHROMA_STOPS[i0];
    const c1 = CHROMA_STOPS[i1];
    let r = c0[0] + (c1[0] - c0[0]) * s;
    let g = c0[1] + (c1[1] - c0[1]) * s;
    let b = c0[2] + (c1[2] - c0[2]) * s;
    if (isShadow) {
      r = r * 0.68 + 18 * 0.14;
      g = g * 0.68 + 22 * 0.14;
      b = b * 0.72 + 40 * 0.14;
    }
    const hex = (v) => clamp(round(v), 0, 255).toString(16).padStart(2, '0');
    const out = `#${hex(r)}${hex(g)}${hex(b)}`;
    if (cacheable) CHROMA_CACHE[cKey] = out;
    return out;
  }

  /**
   * 一维地面刚体防重叠与向空旷侧推挤分离求解器
   * 输入 bodies: Array<{ id: string, cx: number, halfW: number, locked?: boolean }>
   * 原地更新每个非 locked 角色的 cx，保证净间距 >= minGap（默认 6px）
   */
  function resolveGroundSeparation(bodies, stageMinX = 12, stageMaxX = 708, minGap = 6) {
    const clampB = (b) => { if (!b.locked) b.cx = clamp(b.cx, stageMinX + b.halfW, stageMaxX - b.halfW); };
    if (!Array.isArray(bodies) || bodies.length < 2) {
      if (Array.isArray(bodies) && bodies.length === 1) clampB(bodies[0]);
      return bodies;
    }
    const span = max(40, stageMaxX - stageMinX);
    const totalHalfW = bodies.reduce((s, b) => s + b.halfW * 2, 0);
    const maxFeasibleGap = bodies.length > 1 ? max(0, (span - totalHalfW) / (bodies.length - 1)) : minGap;
    const effGap = min(minGap, maxFeasibleGap);

    const ordered = bodies
      .map((b, idx) => ({ b, idx }))
      .sort((a, z) => (abs(a.b.cx - z.b.cx) > 0.01 ? a.b.cx - z.b.cx : a.idx - z.idx))
      .map((x) => x.b);

    for (const b of ordered) clampB(b);

    for (let iter = 0; iter < 6; iter++) {
      let moved = false;
      for (let i = 0; i < ordered.length - 1; i++) {
        const left = ordered[i], right = ordered[i + 1], req = left.halfW + right.halfW + effGap, dist = right.cx - left.cx;
        if (dist >= req - 0.01) continue;
        const overlap = req - dist;
        moved = true;
        if (left.locked && right.locked) continue;
        if (left.locked) right.cx += overlap;
        else if (right.locked) left.cx -= overlap;
        else {
          const leftRoom = max(0, left.cx - left.halfW - stageMinX);
          const rightRoom = max(0, stageMaxX - (right.cx + right.halfW));
          const sumRoom = leftRoom + rightRoom;
          const wRight = sumRoom > 1 ? rightRoom / sumRoom : 0.5;
          left.cx -= overlap * (1 - wRight);
          right.cx += overlap * wRight;
        }
        clampB(left); clampB(right);
      }
      // 二次单向扫掠消除靠墙挤压残余
      for (let i = 0; i < ordered.length - 1; i++) {
        const l = ordered[i];
        const r = ordered[i + 1];
        const req = l.halfW + r.halfW + effGap;
        if (r.cx - l.cx < req && !r.locked) {
          r.cx = min(stageMaxX - r.halfW, l.cx + req);
        }
      }
      for (let i = ordered.length - 1; i > 0; i--) {
        const l = ordered[i - 1];
        const r = ordered[i];
        const req = l.halfW + r.halfW + effGap;
        if (r.cx - l.cx < req && !l.locked) {
          l.cx = max(stageMinX + l.halfW, r.cx - req);
        }
      }
      if (!moved) break;
    }
    return bodies;
  }

  /**
   * 散步遇障三种灵动越障决策器：
   * - 'leapfrog': 抛物线撑跳越过对方头顶（峰值 ~26px）落到另一侧继续走
   * - 'autoPerch': 顺势轻跳坐上对方（或塔顶）头顶搭便车
   * - 'greetTurn': 驻足眨眼/拉墨镜偷瞄/挥魔杖闪星后礼貌转身
   */
  function chooseObstacleAction(opts = {}) {
    const canLeap = opts.canLeap !== false;
    const canPerch = !!opts.canPerch;
    const roll = isFin(opts.roll) ? opts.roll : random();
    if (canLeap && canPerch) {
      if (roll < 0.42) return 'leapfrog';
      if (roll < 0.74) return 'autoPerch';
      return 'greetTurn';
    }
    if (canLeap) return roll < 0.58 ? 'leapfrog' : 'greetTurn';
    if (canPerch) return roll < 0.52 ? 'autoPerch' : 'greetTurn';
    return 'greetTurn';
  }

  // ── 自由点选桌宠阵容编解码（向后兼容 5 预设 + dual 别名，单物种纯开关 0/1，主宠总数 <= 4，旧多数量自动夹紧）──
  const MASCOT_SPECIES_ORDER = ['c', 'k', 'd', 'w'];
  const MASCOT_MAX_PER_SPECIES = 1;
  const MASCOT_MAX_TOTAL = 4;
  const MASCOT_PRESET_MAP = {
    off: { c: 0, k: 0, d: 0, w: 0, minis: false },
    crab: { c: 1, k: 1, d: 0, w: 0, minis: false },
    dual: { c: 1, k: 1, d: 0, w: 0, minis: false },
    minis: { c: 1, k: 1, d: 0, w: 0, minis: true },
    quad: { c: 1, k: 1, d: 1, w: 1, minis: false },
    'quad-minis': { c: 1, k: 1, d: 1, w: 1, minis: true },
  };

  function parseMascotSpec(raw) {
    if (raw === false) return { c: 0, k: 0, d: 0, w: 0, minis: false };
    if (typeof raw !== 'string') return null;
    if (hasOwn(MASCOT_PRESET_MAP, raw)) return { ...MASCOT_PRESET_MAP[raw] };
    if (!raw.startsWith('r:') || raw.length <= 2) return null;
    const m = /^r:(?:([ckdw][0-4](?:,[ckdw][0-4])*)?(\+m)?)$/.exec(raw);
    if (!m) return null;
    const out = { c: 0, k: 0, d: 0, w: 0, minis: Boolean(m[2]) };
    const seen = new Set();
    let rawTotal = 0;
    let total = 0;
    if (m[1]) {
      for (const tok of m[1].split(',')) {
        const sp = tok[0];
        const cnt = Number(tok.slice(1));
        if (seen.has(sp) || !Number.isInteger(cnt) || cnt < 0 || cnt > 4) return null;
        seen.add(sp);
        rawTotal += cnt;
        const clamped = cnt > 0 ? 1 : 0;
        out[sp] = clamped;
        total += clamped;
      }
    }
    if (rawTotal > 6 || total > MASCOT_MAX_TOTAL) return null;
    return out;
  }

  function encodeMascotSpec(spec) {
    const src = spec && typeof spec === 'object' ? spec : {};
    const counts = { c: 0, k: 0, d: 0, w: 0 };
    let rem = MASCOT_MAX_TOTAL;
    for (const sp of MASCOT_SPECIES_ORDER) {
      const n = clamp(Number(src[sp]) > 0 ? 1 : 0, 0, min(MASCOT_MAX_PER_SPECIES, rem));
      counts[sp] = n;
      rem -= n;
    }
    const minis = Boolean(src.minis);
    const total = counts.c + counts.k + counts.d + counts.w;
    if (total === 0 && !minis) return 'off';
    if (counts.c === 1 && counts.k === 1 && counts.d === 0 && counts.w === 0) return minis ? 'minis' : 'crab';
    if (counts.c === 1 && counts.k === 1 && counts.d === 1 && counts.w === 1) return minis ? 'quad-minis' : 'quad';
    const parts = [];
    for (const sp of MASCOT_SPECIES_ORDER) {
      if (counts[sp] > 0) parts.push(sp + counts[sp]);
    }
    return 'r:' + parts.join(',') + (minis ? '+m' : '');
  }

  function normalizeMascotValue(raw, fallback = 'crab') {
    const parsed = parseMascotSpec(raw);
    return parsed ? encodeMascotSpec(parsed) : fallback;
  }

  function isValidMascotValue(raw) {
    return typeof raw === 'string' && parseMascotSpec(raw) !== null;
  }

  function mountDualMascotStage(hostEl, options = {}) {
    if (!hostEl) return null;
    const doc = hostEl.ownerDocument;
    const win = (doc?.defaultView) || (typeof window !== 'undefined' ? window : null);
    let hostSleep = false;
    let inspectState = null;
    let wb = false;
    const WB = 'data-ag-cs-win-blur';
    const PM = 'data-ag-prism-mode';
    const PP_OPEN = 'data-ag-pp-open';
    const PERF_M = 'data-ag-cs-perf-mode';
    const isDocHidden = () => !!(doc?.hidden);
    const isPerf = () => {
      const r = doc?.documentElement, pm = String(r?.dataset?.agCsPerfMode || r?.getAttribute?.(PERF_M) || '').trim().toLowerCase();
      return pm === 'performance' || pm === 'eco';
    };
    const isPpOpen = () => doc?.documentElement?.getAttribute?.(PP_OPEN) === '1' && isPerf();
    const isAttrB = () => {
      const root = doc?.documentElement;
      if (!root) return false;
      const val = isFn(root.getAttribute) ? root.getAttribute(WB) : null;
      if (val === '1') return true;
      if (val === '0') return false;
      return Boolean(isFn(root.hasAttribute) && root.hasAttribute(WB));
    };
    const isWindowBlurred = () => Boolean(isDocHidden() || isAttrB() || wb);
    const isHostSleeping = () => {
      if (hostSleep) return true;
      const root = doc?.documentElement;
      if (!root) return false;
      return isFn(root.getAttribute) && root.getAttribute(PM) === 'chat';
    };
    const readDpr = () => min((win?.devicePixelRatio) || 1, isPerf() ? 1 : 2);
    let dpr = readDpr();
    const rand = (a, b) => a + random() * (b - a);
    const ticksIn = (minMs, maxMs) => max(1, round(rand(minMs, maxMs) / TICK));

    let tickIdx = 0;
    let disposed = false;
    let parked = false;
    let vramReclaimed = false;
    const isHostDetached = () => !!(hostEl?.isConnected === false);
    const isVramSleepState = () => Boolean(disposed || parked || isDocHidden() || isHostSleeping() || isHostDetached());
    const NO_TR_ATTRS = 'translate=no,data-no-translate=true,data-ag-localization-skip=true,data-agy-no-translate=true,data-antigravity-zh-skip=1,data-ag-no-i18n=,data-ag-owned=1'.split(',').map((s) => s.split('='));
    const markNoTrOwned = (el) => {
      if (el?.setAttribute) for (const [k, v] of NO_TR_ATTRS) el.setAttribute(k, v);
      return el;
    };

    // prefers-reduced-motion（协同 data-ag-cs-ignore-rm 契约；无 matchMedia 安全降级 false）
    const IGN_RM = 'data-ag-cs-ignore-rm', MOT_A = 'data-ag-cs-motion';
    const getHopApi = () => win?.__agPrismMascotHop || G?.__agPrismMascotHop || null;
    const resolveRm = (v) => {
      const r = doc?.documentElement;
      return r?.getAttribute?.(MOT_A) === 'off' ? true : r?.getAttribute?.(IGN_RM) === '1' ? false : !!v;
    };
    let reducedMotion = false, reducedMq = null;
    const onReducedChange = (e) => {
      reducedMotion = resolveRm((e || reducedMq)?.matches);
      if (reducedMotion) freezeMotion(); else lastActivityAt = nowMs();
      syncHeartbeat();
    };
    try {
      if (win && isFn(win.matchMedia)) {
        reducedMq = win.matchMedia('(prefers-reduced-motion: reduce)');
        reducedMotion = resolveRm(reducedMq?.matches);
        if (isFn(reducedMq?.addEventListener)) reducedMq.addEventListener('change', onReducedChange);
        else if (isFn(reducedMq?.addListener)) reducedMq.addListener(onReducedChange);
      }
    } catch { reducedMotion = false; reducedMq = null; }
    if (options.reducedMotion !== undefined) reducedMotion = resolveRm(options.reducedMotion);

    // 统一托管的延时器（剧目分镜 / 起跳预备），dispose 时全部清理
    const pendingTimers = new Set();
    const later = (ms, fn) => {
      const id = setTimeout(() => {
        pendingTimers.delete(id);
        if (!disposed) fn();
      }, ms);
      pendingTimers.add(id);
      return id;
    };

    const fillKeys = (o, keys, val) => { for (const k of keys.split(',')) o[k] = val; return o; };
    const createActorState = (id, kind, label, phaseTicks, phaseOff = 0) => {
      const a = {
        id, kind, label, pose: 'idle', phaseOff,
        nextBlinkTick: phaseTicks + ticksIn(2400, 6000),
        nextBreathTick: phaseTicks + ticksIn(2800, 4200),
        nextTwitchTick: phaseTicks + ticksIn(6000, 10000),
        nextSnapTick: phaseTicks + ticksIn(8000, 12000),
        nextGlanceAt: nowMs() + phaseTicks * TICK + rand(3000, 7000),
        walkStepTick: -1,
        lastRender: fillKeys({ cw: 0, ch: 0 }, 'poseKey,frameIdx,flip,tintState,tyPx,sqW,sqH,lastRot,clipBottomY', null),
      };
      fillKeys(a, 'x,y,vx,vy,rot,overrideUntil,overrideRot,clipStartTick,symUntil,flying,throws,lastThrowAt,pokeCount,lastPokeAt,nodY,nodUntil,eyeScan,seqStartTick,glanceDir,glanceUntil,balRot,passBoostUntil,lastDomRot,awakeUntil,typeWriteUntil', 0);
      fillKeys(a, 'sqx,sqy,patrolDir,twitchLen', 1);
      fillKeys(a, 'blinkTick,breathTick,twitchTick,snapTick,forceTwitchStart,typeWriteTick', -99);
      fillKeys(a, 'overridePose,sym,stackedOn,el,canvas,seq,seqThen,faceDir,clipParam,prevX,lastFx,lastSq,lastDomX,lastDomY,lastDomZ', null);
      fillKeys(a, 'dragging,ballisticActive,mirror,blinkDouble,glanceSecond', false);
      fillKeys(a, 'twitchSide,snapSide,forceTwitchSide', 'R');
      return a;
    };

    // 物种挂载顺序保持 k(cat) -> c(clawd) -> d(dragon) -> w(whale)，100% 兼容原有 ['cat','clawd'] / ['cat','clawd','dragon','whale'] 断言
    const SPECIES_DEF = [
      { key: 'k', kind: 'cat', label: 'Gemini Cat', basePhase: 14 },
      { key: 'c', kind: 'clawd', label: 'Claude Clawd', basePhase: 0 },
      { key: 'd', kind: 'dragon', label: 'GPT Dragon', basePhase: 23 },
      { key: 'w', kind: 'whale', label: 'DeepSeek Whale', basePhase: 31 },
    ];
    const buildRosterSpecs = (r) => {
      const specs = [];
      for (const sd of SPECIES_DEF) {
        if (!(Number(r[sd.key]) > 0)) continue;
        specs.push({
          id: sd.kind,
          kind: sd.kind,
          label: sd.label,
          phaseTicks: sd.basePhase,
          phaseOff: specs.length * 4 + (sd.key === 'k' ? 4 : sd.key === 'd' ? 7 : sd.key === 'w' ? 10 : 0),
        });
      }
      return specs;
    };
    const resolveInitialRoster = (opts) => {
      if (opts.mascot !== undefined) {
        const parsed = parseMascotSpec(opts.mascot);
        if (parsed) return parsed;
      }
      const q = !!opts.quadEnabled;
      return { c: 1, k: 1, d: q ? 1 : 0, w: q ? 1 : 0, minis: !!opts.miniPileEnabled };
    };
    let roster = resolveInitialRoster(options);
    let mascotSpec = encodeMascotSpec(roster);
    const actors = Object.create(null);
    let activeIds = [];
    for (const sp of buildRosterSpecs(roster)) {
      actors[sp.id] = createActorState(sp.id, sp.kind, sp.label, sp.phaseTicks, sp.phaseOff);
      activeIds.push(sp.id);
    }

    const miniCrabs = [
      { id: 'cowboy', x: 16, dir: 1 },
      { id: 'shades', x: 76, dir: -1 },
      { id: 'wizard', x: 136, dir: 1 },
    ];
    miniCrabs.forEach((mc, idx) => {
      mc.kind = 'mini';
      mc.blinkAt = -99;
      mc.nextBlink = ticksIn(1500, 6000);
      mc.lastX = mc.px = mc.x;
      mc.speed = [1.05, 0.86, 1.18][idx] || 1.0;
      fillKeys(mc, 'y,vx,vy,rot,balRot,flying,perchUntil,lastDomRot', 0);
      fillKeys(mc, 'bumpUntilTick,passHopUntilTick,cooldownTick', -1);
      fillKeys(mc, 'dragging,ballisticActive,mirror', false);
      fillKeys(mc, 'stackedOn,leap,act,lastDomX,lastDomY,lastDomZ,lastFrameKey', null);
    });

    const rAF =
      (win && isFn(win.requestAnimationFrame) && win.requestAnimationFrame.bind(win)) ||
      (typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (fn) => later(16, () => fn(nowMs())));

    const CHROMA_STORE_KEY = '__op_chroma_v1';
    const getStorage = () => {
      try {
        return options.storage || (win?.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      } catch {
        return null;
      }
    };
    const readChromaSaved = () => {
      try {
        const st = getStorage();
        return Boolean(st?.getItem(CHROMA_STORE_KEY) === '1');
      } catch {
        return false;
      }
    };
    const writeChromaSaved = (on) => {
      try {
        const st = getStorage();
        if (!st) return;
        if (on) st.setItem(CHROMA_STORE_KEY, '1');
        else if (isFn(st.removeItem)) st.removeItem(CHROMA_STORE_KEY);
        else st.setItem(CHROMA_STORE_KEY, '0');
      } catch {
        /* 忽略存储受限环境 */
      }
    };

    const normalizeCamp = (c) => (c === 'claude' || c === 'gemini' || c === 'gpt' || c === 'deepseek' ? c : 'gemini');
    let camp = normalizeCamp(options.camp);
    let quadEnabled = roster.d > 0 || roster.w > 0;
    const activeMainIds = () => activeIds;
    const activeMainActors = () => activeIds.map((id) => actors[id]).filter(Boolean);
    const CAMP_TO_KIND = { claude: 'clawd', gemini: 'cat', gpt: 'dragon', deepseek: 'whale' };
    const campActors = (targetCamp = camp) => {
      const k = CAMP_TO_KIND[targetCamp] || 'cat';
      return activeMainActors().filter((a) => a.kind === k);
    };
    const workingActors = () => {
      const matched = campActors(camp);
      if (matched.length) return matched;
      const all = activeMainActors();
      return all.length ? [all[0]] : [];
    };
    const isWorkingActor = (a) => Boolean(a && workingActors().includes(a));
    const leaderActor = () => workingActors()[0] || null;
    const partnerActor = () => {
      const list = activeMainActors();
      if (!list.length) return null;
      const ws = workingActors();
      const nonWorker = list.find((a) => !ws.includes(a));
      if (nonWorker) return nonWorker;
      const lead = ws[0] || list[0];
      return list.find((a) => a !== lead) || lead;
    };
    let streaming = !!options.streaming;
    let streamTier = Number(options.streamTier || 2);
    let hasError = !!options.hasError;
    let yieldMode = options.yieldMode || 'none';
    let leapOffsetY = Number(options.leapOffsetY || 0);
    const nR = (v) => (isFin(Number(v)) ? max(0, Number(v)) : 0);
    let popoverRightWidth = nR(options.popoverRightWidth), leftReserveWidth = nR(options.leftReserveWidth), rightReserveWidth = nR(options.rightReserveWidth);
    let miniPileEnabled = !!roster.minis;
    let orchestrator = !!options.orchestrator;
    let prismaticCoat = readChromaSaved();
    const sharedSessionGates =
      !options.storage && hostEl && typeof hostEl === 'object'
        ? (hostEl.__opChromaGates || (hostEl.__opChromaGates = { tuned: false, forged: false }))
        : { tuned: false, forged: false };
    const chromaGates = sharedSessionGates;
    const chromaTapTimes = [];
    let chromaPhase = 0;
    const chromaSparks = [];
    let fxCanvasCleared = true;

    // 打盹生态：45s（深夜 30s）无用户操作 → 哈欠 → 打盹；安稳入睡超静默阈值后 0Hz 停表转事件唤醒
    const DOZE_AFTER_MS = 45000;
    const DOZE_AFTER_NIGHT_MS = 30000;
    const qMs = isFin(options.quietAfterMs) ? max(0, Number(options.quietAfterMs)) : 12000;
    let dozing = false, dAt = 0;
    let lastActivityAt = nowMs();
    let lastHandoffAt = 0;
    let duetUntil = 0;
    let lastCrabStepTick = -1;
    const pairCooldowns = new Map();
    const canTriggerPair = (key, now, cdMs) => {
      const until = pairCooldowns.get(key) || 0;
      if (now < until) return false;
      pairCooldowns.set(key, now + cdMs);
      return true;
    };
    let lastInteraction = { type: null, pair: null, at: 0, tick: -1 };
    const recordInteraction = (type, pair, now = nowMs()) => {
      lastInteraction = { type, pair, at: now, tick: tickIdx };
    };
    let pauseTimer = 0;
    let theaterTimer = 0;
    let theaterCursor = 0;
    let tickTimer = null;
    let currentTickMs = 0;
    let lastMiniDisplay = null;
    const rim = { on: false, x: -9999, s: 0, t: 'default', d: true };
    let rimSig = '0';
    const perfStats = { canvasDraws: 0, canvasSkips: 0, evalSkips: 0, domTransformWrites: 0, domTransformSkips: 0 };

    const CANVAS_W = 96, CANVAS_H = 84, OX = 8, OY = 17, PEEK_Y = 7, MINI_PEEK_Y = 2;
    if (isFn(hostEl.replaceChildren)) hostEl.replaceChildren();
    else if (isFn(hostEl.removeChild)) { let c; while ((c = hostEl.firstChild || hostEl.children?.[0])) hostEl.removeChild(c); }
    else if (Array.isArray(hostEl.children)) hostEl.children.length = 0;

    const zeroCv = (cv, drop) => {
      if (!cv) return;
      cv.width = cv.height = 0;
      if (drop) {
        cv._ctx = null;
        if (cv.__agRotOff) { zeroCv(cv.__agRotOff, 1); cv.__agRotOff = null; }
      }
    };
    const rmNode = (n) => {
      if (!n) return;
      if (isFn(n.remove)) n.remove();
      else if (n.parentNode?.removeChild) n.parentNode.removeChild(n);
      else if (hostEl?.removeChild) try { hostEl.removeChild(n); } catch {}
    };

    const miniGroupEl = markNoTrOwned(doc.createElement('div'));
    miniGroupEl.className = 'ag-v2-mini-pile';
    if (miniGroupEl.style) miniGroupEl.style.zIndex = 'auto';
    hostEl.appendChild(miniGroupEl);
    const mountMiniDom = (mc) => {
      if (mc.canvas) return;
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-mini-crab-canvas';
      cv.width = round(40 * dpr); cv.height = round(32 * dpr);
      cv.dataset.miniCrab = mc.id;
      if (cv.style) Object.assign(cv.style, { pointerEvents: 'auto', cursor: 'grab', touchAction: 'none', transformOrigin: '20px 26px' });
      miniGroupEl.appendChild(cv);
      mc.canvas = mc.el = cv;
      mc._ctx = isFn(cv.getContext) ? (cv._ctx = cv.getContext('2d')) : null;
      mc.lastFrameKey = null;
    };
    const dropPtrCleanup = (e) => {
      if (!isFn(e._pointerCleanup)) return;
      const idx = cleanups.indexOf(e._pointerCleanup);
      if (idx >= 0) cleanups.splice(idx, 1);
      try { e._pointerCleanup(); } catch {}
      e._pointerCleanup = null;
    };
    const clrDomRef = (e) => {
      e._ctx = e.el = e.canvas = e.lastDomX = e.lastDomY = e.lastDomZ = null;
      e.lastDomRot = 0; e.lastDomDirect = e.lastDomDrag = undefined;
    };
    const unmountMiniDom = (mc) => {
      if (!mc.canvas && !mc.el) return;
      dropPtrCleanup(mc);
      zeroCv(mc.canvas, true); rmNode(mc.canvas || mc.el);
      mc.lastFrameKey = null; clrDomRef(mc);
    };
    const syncMiniDom = (bindPtr = true) => {
      for (const mc of miniCrabs) {
        if (miniPileEnabled) {
          const had = !!mc.canvas;
          mountMiniDom(mc);
          if (!had && (vramReclaimed || isVramSleepState())) zeroCv(mc.canvas);
          if (bindPtr && !mc._pointerCleanup && mc.el) bindEntityPointer(mc);
        } else unmountMiniDom(mc);
      }
    };
    if (miniPileEnabled) miniCrabs.forEach(mountMiniDom);

    const createActorDom = (actor, beforeNode = null) => {
      if (actor.el) return;
      const btn = markNoTrOwned(doc.createElement('div'));
      btn.className = 'ag-v2-mascot-actor';
      for (const [k, v] of [['data-mascot-id', actor.id], ['data-no-press-spring', '1'], ['role', 'button'], ['tabindex', '-1'], ['aria-label', actor.label]]) btn.setAttribute(k, v);
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-mascot-canvas';
      cv.width = round(CANVAS_W * dpr);
      cv.height = round(CANVAS_H * dpr);
      if (cv.style) cv.style.transformOrigin = `${(OX + 8) * PX}px ${(OY + 10) * PX}px`;
      btn.appendChild(cv);
      actor.el = btn;
      actor.canvas = cv;
      actor._ctx = isFn(cv.getContext) ? (cv._ctx = cv.getContext('2d')) : null;
      if (beforeNode?.parentNode === hostEl && isFn(hostEl.insertBefore)) hostEl.insertBefore(btn, beforeNode);
      else hostEl.appendChild(btn);
    };

    for (const a of activeMainActors()) createActorDom(a);

    const fxCanvas = markNoTrOwned(doc.createElement('canvas'));
    fxCanvas.className = 'ag-v2-chroma-fx';
    const releaseFxCanvas = () => {
      fxCanvas.width = fxCanvas.height = 0;
      if (fxCanvas.style) { fxCanvas.style.width = fxCanvas.style.height = '0px'; fxCanvas.style.display = 'none'; }
      fxCanvasCleared = true;
    };
    if (fxCanvas.style) Object.assign(fxCanvas.style, { position: 'absolute', left: '0', bottom: '0', pointerEvents: 'none', zIndex: '42', imageRendering: 'pixelated' });
    releaseFxCanvas();
    hostEl.appendChild(fxCanvas);

    // 右侧角落微缩像素栖息地摆件（11 款 crispEdges SVG + 纯 GPU 三层氛围光，0 Canvas 0 innerHTML）
    const habStyleTok = {};
    ensureHabitatStyle(doc, habStyleTok);
    const habitatEl = markNoTrOwned(doc.createElement('div'));
    habitatEl.className = 'ag-v2-habitat-prop';
    habitatEl.setAttribute('aria-hidden', 'true');
    if (habitatEl.style) Object.assign(habitatEl.style, { position: 'absolute', right: '28px', bottom: '2px', width: '24px', height: '30px', pointerEvents: 'none', overflow: 'visible', zIndex: '14', imageRendering: 'pixelated', backgroundRepeat: 'no-repeat', backgroundSize: '24px 30px' });
    hostEl.appendChild(habitatEl);
    let habitatPreview = 'auto', scheduleWatchUntil = 0, lastHabitatKey = '', habModeC = '', habModeAt = -1, habCheckTick = -10;
    const habitatSeed = isFin(options.habitatSeed) ? floor(Number(options.habitatSeed)) : floor(random() * 60);
    const getWallNow = isFn(options.getNow) ? options.getNow : () => Date.now();
    const habSvgCache = {};
    const resolveHabitatMode = (force = false) => {
      if (habitatPreview !== 'auto') return habitatPreview;
      const wNow = getWallNow();
      if (!force && habModeC && abs(wNow - habModeAt) < 1000) return habModeC;
      habModeAt = wNow;
      return (habModeC = resolveHabitatModeForTime(wNow, habitatSeed, scheduleWatchUntil));
    };
    const isLightTheme = () => doc?.documentElement?.getAttribute?.('data-ag-cs-theme') === 'light';
    const resolveHabitatToneKey = (lightKind, dark) => {
      if (lightKind === 'warm') return 'amber';
      const r = doc?.documentElement, acc = r?.getAttribute?.('data-ag-cs-accent') || 'follow';
      if (acc === 'cobalt' || acc === 'iris' || acc === 'amber' || acc === 'mono') return acc;
      const pal = r?.getAttribute?.('data-ag-cs-palette') || 'obsidian';
      return pal === 'warm' || pal === 'claude' || (!dark && pal === 'obsidian' && r?.getAttribute?.('data-ag-cs-light-preset') === 'alabaster') ? 'warm' : 'default';
    };
    const evalActorHabLight = (a, mode = resolveHabitatMode(), save = false) => {
      const lk = HABITAT_LIGHT_KIND[mode] || null;
      if (!a || !lk) return { lv: 0, dir: 0, tone: 'amber', dark: true, strength: 0 };
      const sw = readStageWidth(), cx = entCx(a), fy = a.stackedOn ? footYOf(a) : (a.y || 0), dk = !isLightTheme();
      const tn = resolveHabitatToneKey(lk, dk), k = `${mode}|${sw}|${round(cx)}|${round(fy)}|${tn}|${dk ? 1 : 0}`;
      if (save && a._habK === k && a._habL) return a._habL;
      const dxH = cx - max(24, sw - 40), dist = max(0, 1 - abs(dxH) / 240), vert = max(0, 1 - abs(fy) / 56);
      const str = dist * (0.45 + 0.55 * dist) * vert * (dk ? 1 : 0.55), lv = round(str * 10);
      const res = { lv, dir: lv > 0 ? clamp(round(-dxH / 42), -2, 2) : 0, tone: tn, dark: dk, strength: round(str * 100) / 100 };
      if (save) { a._habK = k; a._habL = res; }
      return res;
    };
    const buildHabitatSvgUri = (mode) => {
      if (habSvgCache[mode]) return habSvgCache[mode];
      const spr = PROPS[HABITAT_MODES.includes(mode) ? 'hab' + mode[0].toUpperCase() + mode.slice(1) : 'habCactus'];
      if (!spr || !spr.rows) return '';
      const cell = 3, oy = max(0, floor(30 / cell) - spr.rows.length), pal = PALETTES.clawd, rects = [];
      for (let ry = 0; ry < spr.rows.length; ry++) {
        const row = spr.rows[ry], py = (oy + spr.oy + ry) * cell;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx], col = ch !== '.' && ch !== ' ' ? pal[ch] : '';
          if (!col) continue;
          let r = 1;
          while (rx + r < row.length && row[rx + r] === ch) r++;
          rects.push(`<rect x="${(spr.ox + rx) * cell}" y="${py}" width="${cell * r}" height="${cell}" fill="${col}"/>`);
          rx += r - 1;
        }
      }
      return (habSvgCache[mode] = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="30" viewBox="0 0 24 30" shape-rendering="crispEdges">${rects.join('')}</svg>`)}")`);
    };
    const renderHabitatProp = (force = false) => {
      if (isVramSleepState()) return;
      if (!force && tickIdx - habCheckTick < 10 && lastHabitatKey) return;
      habCheckTick = tickIdx;
      const mode = resolveHabitatMode(force);
      if (!force && mode === lastHabitatKey) return;
      lastHabitatKey = mode;
      const uri = buildHabitatSvgUri(mode);
      if (uri && habitatEl.style) habitatEl.style.backgroundImage = uri;
      habitatEl.setAttribute('data-habitat-mode', mode);
      const lk = HABITAT_LIGHT_KIND[mode] || '';
      if (lk) habitatEl.setAttribute('data-habitat-light', lk);
      else habitatEl.removeAttribute?.('data-habitat-light');
    };
    renderHabitatProp(true);

    const resizeStageCvs = () => {
      for (const a of activeMainActors()) {
        if (a?.canvas) { a.canvas.width = round(CANVAS_W * dpr); a.canvas.height = round(CANVAS_H * dpr); }
        if (a?.lastRender) a.lastRender.poseKey = null;
      }
      for (const mc of miniCrabs) {
        if (mc.canvas) { mc.canvas.width = round(40 * dpr); mc.canvas.height = round(32 * dpr); }
        mc.lastFrameKey = null;
      }
    };

    // ── A1 VRAM 0x0 回收与唤醒恢复（document.hidden / park / hostSleep / detached） ──
    const reclaimStageVram = () => {
      if (vramReclaimed) return;
      vramReclaimed = true;
      releaseFxCanvas();
      for (const a of activeMainActors()) {
        zeroCv(a?.canvas);
        if (a?.lastRender) { a.lastRender.poseKey = null; a.lastRender.cw = a.lastRender.ch = 0; }
      }
      for (const mc of miniCrabs) { zeroCv(mc.canvas); mc.lastFrameKey = null; }
    };

    const restoreStageVram = () => {
      const mains = activeMainActors();
      const mainsOk = mains.every((a) => a.canvas && a.canvas.width > 0);
      const minisOk = !miniPileEnabled || miniCrabs.every((mc) => mc.canvas && mc.canvas.width > 0);
      if (!vramReclaimed && mainsOk && minisOk) return false;
      dpr = readDpr();
      vramReclaimed = false;
      resizeStageCvs();
      lastHabitatKey = '';
      return true;
    };

    // ── 多宠统一图腾塔拓扑、抽底重力补位与地面刚体防重叠核心 ─────────────────
    const miniById = new Map(miniCrabs.map((m) => [m.id, m]));
    const getEnt = (id) => (hasOwn(actors, id) ? actors[id] : miniById.get(id) || null);
    const isMiniEnt = (ent) => Boolean(ent?.kind === 'mini');
    const entHalfW = (ent) => (isMiniEnt(ent) ? 13 : 22);
    const mountStepH = (hid, r = null) => { const h = getEnt(hid); return !h || isMiniEnt(h) ? 16 : isMiniEnt(r) ? (h.kind === 'whale' ? 13 : 16) : (h.kind === 'whale' ? 22 : 25); };
    const allActiveEnts = () => (miniPileEnabled ? [...activeMainActors(), ...miniCrabs] : activeMainActors());
    const maxTowerDepthAllowed = () => activeMainActors().length + (miniPileEnabled ? miniCrabs.length : 0);

    const syncStageDpr = () => {
      const nextDpr = readDpr();
      if (nextDpr === dpr) return false;
      dpr = nextDpr;
      resizeStageCvs();
      return true;
    };

    const cleanups = [];
    const MASCOT_DRAG_ATTR = 'data-ag-cs-mascot-drag';
    const RESIZE_ATTR = 'data-ag-cs-resizing';
    let rootMascotDragAttr = false;
    const syncMascotDragRootAttr = () => {
      const anyDragging =
        !disposed &&
        (activeMainActors().some((a) => !!a.dragging) ||
          miniCrabs.some((mc) => !!mc.dragging));
      if (rootMascotDragAttr === anyDragging) return;
      rootMascotDragAttr = anyDragging;
      const htmlEl = doc?.documentElement;
      if (!htmlEl) return;
      try {
        if (anyDragging) htmlEl.setAttribute?.(MASCOT_DRAG_ATTR, '1');
        else htmlEl.removeAttribute?.(MASCOT_DRAG_ATTR);
      } catch {}
    };
    const initHostW = hostEl.clientWidth;
    let hasMeasuredHostWidth = typeof initHostW === 'number' && initHostW > 0;
    let cachedHostWidth = hasMeasuredHostWidth ? initHostW : 0;
    const isMockHostWidth = hasOwn(hostEl, 'clientWidth');
    let pdOn = false, reboundTm = null, resizeRaf = 0, pendPrevW = 0, pendNextW = 0;
    const isStageResizing = () =>
      Boolean(pdOn || (doc?.documentElement && doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1'));
    const snapRot = (deg) => {
      const v = Number(deg) || 0;
      return abs(v) < 0.05 ? 0 : round(v * 100) / 100;
    };
    const applyMiniTransform = (mc, tx, ty, tz, rot = 0) => {
      const dom = mc.canvas || mc.el;
      if (!dom || !dom.style) return;
      const nextRot = snapRot(rot);
      if (mc.lastDomX !== tx || mc.lastDomY !== ty || mc.lastDomRot !== nextRot) {
        mc.lastDomX = tx;
        mc.lastDomY = ty;
        mc.lastDomRot = nextRot;
        dom.style.transform = nextRot
          ? `translate3d(${tx}px, ${ty}px, 0) rotate(${nextRot}deg)`
          : `translate3d(${tx}px, ${ty}px, 0)`;
        perfStats.domTransformWrites += 1;
      } else {
        perfStats.domTransformSkips += 1;
      }
      if (tz != null && mc.lastDomZ !== tz) {
        mc.lastDomZ = tz;
        dom.style.zIndex = tz;
      }
    };
    const clearReboundTm = () => { if (reboundTm) { clearTimeout(reboundTm); pendingTimers.delete(reboundTm); reboundTm = null; } };
    if (win && isFn(win.addEventListener)) {
      const onPd = () => { pdOn = true; }, onPu = () => { pdOn = false; }, pOpt = { capture: true, passive: true };
      const winEvs = [['pointerdown', onPd, pOpt], ['pointerup', onPu, pOpt], ['pointercancel', onPu, pOpt], ['blur', onPu]];
      for (const [ev, fn, op] of winEvs) win.addEventListener(ev, fn, op);
      cleanups.push(() => {
        clearReboundTm();
        if (resizeRaf) { try { win.cancelAnimationFrame?.(resizeRaf); } catch {} resizeRaf = 0; }
        for (const [ev, fn, op] of winEvs) win.removeEventListener(ev, fn, op);
      });
    }
    const maxXFor = (w) => actorBoundsX(w).maxAx;
    const miniZ = (m) => (yieldMode === 'peek' ? '8' : m.dragging ? '39' : m.stackedOn ? String(25 + getStackDepth(m.id) * 2) : '25');
    const syncMiniNode = (m, rawX, rawY, rot = 0) => {
      const dom = m.canvas || m.el;
      if (!dom) return;
      const d = syncDirectMotionDomAttr(m, dom), tx = snapCoord(rawX, d), ty = snapCoord(rawY, d);
      if (m.stackedOn) { m.px = tx; m.lastX = round(tx); }
      applyMiniTransform(m, tx, ty, miniZ(m), rot);
    };
    const syncTower = (a, now = nowMs()) => {
      if (isMiniEnt(a)) syncMiniNode(a, isFin(a.px) ? a.px : a.x, (a.y || 0) + (yieldMode === 'peek' && !a.dragging ? MINI_PEEK_Y : 0), a.dragging || a.ballisticActive ? a.rot : 0);
      else applyActorTransform(a, now);
      for (const cid of getTowerMembers(a.id)) {
        if (cid === a.id) continue;
        const r = getEnt(cid);
        if (!r) continue;
        if (isMiniEnt(r)) syncMiniNode(r, entCx(a) - 32, footYOf(r) + (yieldMode === 'peek' && !r.dragging ? PEEK_Y : 0));
        else applyActorTransform(r, now);
      }
    };
    const freeMain = (a) => !!(a?.el && !a.dragging && !a.stackedOn);
    const applyReboundGlide = (a) => {
      if (reducedMotion) return;
      const now = nowMs();
      for (const cid of getTowerMembers(a.id)) {
        const ent = getEnt(cid);
        if (ent?.el?.style) {
          const seq = (ent.glideSeq = (ent.glideSeq || 0) + 1);
          ent.glideUntil = now + 320;
          ent.el.style.transition = 'transform 320ms cubic-bezier(.22,1,.36,1)';
          later(340, () => {
            if (!disposed && ent.glideSeq === seq && ent.el?.style && !ent.lastDomDirect && ent.el.style.transition.includes('320ms')) {
              ent.el.style.transition = '';
              ent.glideUntil = 0;
            }
          });
        }
      }
    };
    const launchRebound = (a, targetCapX) => {
      if (disposed || !freeMain(a) || !a.sideEdgeSnap || a.sidePushOriginX == null) return;
      const ox = a.sidePushOriginX;
      const { minAx, maxAx: fm } = actorBoundsX(max(readStageWidth(), cachedHostWidth));
      const tx = max(minAx, min(ox, targetCapX, fm));
      const dist = tx - a.x;
      a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = 0; a.sideEdgeDirectUntil = 0;
      if (dist >= 28 && !reducedMotion && !findDirectRider(a.id)) {
        const vy0 = -clamp(4.4 + dist / 220, 4.6, 8.2);
        let svy = vy0, sy = 0, sb = 0, sGain = 0, sMul = 1;
        for (let t = 0; t < 160; t++) {
          svy = (svy + 0.44) * 0.988; sMul *= 0.988; sy += svy; sGain += sMul;
          if (sy >= 0) {
            sy = 0;
            if (abs(svy) > 2.4 && sb < 2) { svy *= -0.36; sMul *= 0.82; sb += 1; } else break;
          }
        }
        startBallistic(a, dist / max(1, sGain), vy0, { noSnap: true, reboundTargetX: tx, reboundNoBump: true });
        renderAllFrames();
      } else if (tx > a.x + 1) { a.x = tx; syncTower(a); applyReboundGlide(a); }
      else syncTower(a);
    };
    const planReboundTargets = () => {
      const { minAx, maxAx } = actorBoundsX(max(readStageWidth(), cachedHostWidth));
      let capX = maxAx;
      return activeMainActors()
        .filter((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)
        .sort((u, v) => v.sidePushOriginX - u.sidePushOriginX)
        .map((a) => { const tx = clamp(capX, minAx, a.sidePushOriginX); capX = max(minAx, tx - 56); return { a, tx }; });
    };
    const scheduleRebound = () => {
      clearReboundTm();
      reboundTm = later(120, () => {
        reboundTm = null;
        if (!isStageResizing()) planReboundTargets().forEach(({ a, tx }, idx) => (idx ? later(55 * idx, () => launchRebound(a, tx)) : launchRebound(a, tx)));
      });
    };
    const onStageResizeReleased = () => {
      if (disposed || isStageResizing()) return;
      const plan = planReboundTargets();
      if (!plan.length) return;
      if (plan.some(({ a, tx }) => tx > a.x + 2)) scheduleRebound();
      else plan.forEach(({ a }) => { a.sideEdgeDirectUntil = 0; syncDirectMotionDomAttr(a, a.el); });
    };
    const handleStageWidthResize = (prevW, nw) => {
      if (disposed || !isFin(nw) || nw <= 0 || nw === prevW) return;
      const now = nowMs(), { minAx, maxAx: nextMaxX } = actorBoundsX(nw), mains = activeMainActors(), resizingNow = isStageResizing();
      if (nw < prevW) {
        clearReboundTm();
        if (!mains.some((a) => freeMain(a) && a.x >= nextMaxX - 96)) return;
        const beforeX = mains.map((a) => (a ? a.x : 0)), order = mains.map((_, i) => i).sort((i, j) => beforeX[j] - beforeX[i]);
        let capX = nextMaxX;
        for (const i of order) {
          const a = mains[i];
          if (!freeMain(a)) continue;
          if (a.x > capX) { a.x = capX; capX = max(minAx, capX - 1); } else capX = clamp(a.x - 1, minAx, capX);
        }
        enforceGroundSeparation();
        for (let i = 0; i < mains.length; i++) {
          const a = mains[i];
          if (!freeMain(a)) continue;
          if (a.x < beforeX[i] - 0.5 || a.x >= nextMaxX - 4) {
            if (a.sidePushOriginX == null) a.sidePushOriginX = beforeX[i];
            a.sideEdgeSnap = true; a.sideEdgeOffset = max(0, nextMaxX - a.x);
            a.sideEdgeDirectUntil = now + (resizingNow ? 220 : 180); syncTower(a, now);
          }
        }
        return;
      }
      if (!mains.some((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)) return;
      let needReb = false;
      const prevMaxX = maxXFor(prevW);
      for (const a of mains) {
        if (!freeMain(a) || !a.sideEdgeSnap || a.sidePushOriginX == null) continue;
        const off = a.sideEdgeOffset || 0;
        if (!reboundTm && a.x < prevMaxX - off - 64) { a.sideEdgeSnap = false; a.sidePushOriginX = null; continue; }
        const tx = clamp(nextMaxX - off, minAx, a.sidePushOriginX);
        if (resizingNow) {
          clearReboundTm();
          a.sideEdgeDirectUntil = now + 220; a.x = tx; syncTower(a, now);
          if (tx >= a.sidePushOriginX - 1) { a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = 0; }
        } else needReb = true;
      }
      if (needReb) scheduleRebound();
    };
    const schedStageResize = (prevW, nw) => {
      if (!pendPrevW) pendPrevW = prevW;
      pendNextW = nw;
      if (resizeRaf) return;
      const flush = () => {
        if (disposed) return;
        resizeRaf = 0;
        const p = pendPrevW, n = pendNextW;
        pendPrevW = pendNextW = 0;
        handleStageWidthResize(p, n);
      };
      if (win && isFn(win.requestAnimationFrame)) resizeRaf = win.requestAnimationFrame(flush);
      else flush();
    };
    if (!isMockHostWidth && typeof ResizeObserver === 'function' && hostEl?.nodeType === 1) {
      try {
        const hostRo = new ResizeObserver((entries) => {
          if (disposed) return;
          const lastEntry = entries?.length ? entries[entries.length - 1] : null;
          const cr = lastEntry?.contentRect;
          // 仅读取 contentRect.width，杜绝折叠/空帧回退读 hostEl.clientWidth 触发同步回流
          const nw = cr && typeof cr.width === 'number' ? round(cr.width) : 0;
          const dprChanged = syncStageDpr();
          if (nw > 0) {
            const prevW = cachedHostWidth || 720;
            hasMeasuredHostWidth = true;
            cachedHostWidth = nw;
            if (nw !== prevW) schedStageResize(prevW, nw);
          }
          if (dprChanged) renderAllFrames();
        });
        hostRo.observe(hostEl);
        cleanups.push(() => hostRo.disconnect());
      } catch {}
    }
    const readStageWidth = () => {
      if (isMockHostWidth) return hostEl.clientWidth || 720;
      if (!hasMeasuredHostWidth) {
        const w = hostEl.clientWidth;
        if (typeof w === 'number' && w > 0) {
          cachedHostWidth = w;
          hasMeasuredHostWidth = true;
        }
      }
      return cachedHostWidth || 720;
    };

    const stageBoundsX = (w = readStageWidth()) => {
      const r = max(14 + (popoverRightWidth > 0 ? min(w - 150, popoverRightWidth + 16) : 0), rightReserveWidth > 0 ? min(max(14, w - 96), rightReserveWidth) : 14);
      const minX = max(14, leftReserveWidth > 0 ? min(max(14, w - r - 82), leftReserveWidth) : 14);
      return { minX, maxX: max(minX + 82, w - r) };
    };
    const entBounds = (mini, w = readStageWidth()) => {
      const { minX, maxX } = stageBoundsX(w), hw = mini ? 13 : 22, off = mini ? 32 : 48, lo = minX + hw - off;
      return { lo, hi: max(lo, maxX - hw - off) };
    };
    const actorBoundsX = (w) => { const b = entBounds(false, w); return { minAx: b.lo, maxAx: b.hi }; };
    const crabBoundsPx = (w) => { const b = entBounds(true, w); return { minPx: b.lo, maxPx: b.hi }; };
    const clampActorX = (x) => { const b = entBounds(false); return clamp(x, b.lo, b.hi); };
    const entCx = (ent) => (isMiniEnt(ent) ? 12 + (isFin(ent.px) ? ent.px : ent.x) + 20 : ent.x + 48);
    const setCx = (ent, cx) => {
      const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent), c = clamp(cx, minX + hw, maxX - hw);
      if (isMiniEnt(ent)) { ent.px = c - 32; ent.lastX = round(ent.px); } else ent.x = c - 48;
    };

    const findDirectRider = (holderId) => {
      for (const e of [...activeMainActors(), ...miniCrabs]) {
        if (e.stackedOn === holderId) return e;
      }
      return null;
    };

    const walkStack = (id) => {
      let d = 0, cur = getEnt(id);
      const seen = new Set();
      while (cur?.stackedOn && !seen.has(cur.id)) {
        seen.add(cur.id);
        const base = getEnt(cur.stackedOn);
        if (!base) break;
        d += 1; cur = base;
      }
      return { root: cur, depth: d };
    };
    const getStackDepth = (id) => walkStack(id).depth;
    const getTowerRoot = (id) => walkStack(id).root;

    const getTowerMembers = (anyId) => {
      const root = getTowerRoot(anyId);
      if (!root) return [];
      const chain = [root.id];
      const seen = new Set(chain);
      let curId = root.id;
      while (true) {
        const next = findDirectRider(curId);
        if (!next || seen.has(next.id)) break;
        seen.add(next.id);
        chain.push(next.id);
        curId = next.id;
      }
      return chain;
    };

    const getStackTop = (anyId) => {
      const chain = getTowerMembers(anyId);
      return chain.length ? getEnt(chain[chain.length - 1]) : getEnt(anyId);
    };

    const listAllTowers = () => {
      const out = [];
      const visited = new Set();
      for (const e of allActiveEnts()) {
        if (visited.has(e.id)) continue;
        const chain = getTowerMembers(e.id);
        chain.forEach((cid) => visited.add(cid));
        if (chain.length >= 2) out.push(chain);
      }
      return out;
    };

    const footYOf = (ent) => {
      if (!ent) return 0;
      if (ent.stackedOn) {
        const seen = new Set([ent.id]);
        let cur = ent;
        let yAcc = 0;
        while (cur?.stackedOn && !seen.has(cur.stackedOn)) {
          seen.add(cur.stackedOn);
          const base = getEnt(cur.stackedOn);
          if (!base) break;
          yAcc -= mountStepH(base.id, cur);
          cur = base;
        }
        return (cur ? cur.y || 0 : 0) + yAcc;
      }
      return ent.y || 0;
    };

    const syncStack = () => {
      for (const root of allActiveEnts()) {
        if (root.stackedOn) continue;
        const chain = getTowerMembers(root.id);
        if (chain.length < 2) continue;
        const rootCx = entCx(root);
        let yCursor = root.y || 0;
        for (let i = 1; i < chain.length; i++) {
          const prev = getEnt(chain[i - 1]);
          const rider = getEnt(chain[i]);
          if (!rider || rider.dragging) break;
          yCursor -= mountStepH(prev.id, rider);
          setCx(rider, rootCx);
          rider.y = yCursor;
        }
      }
    };

    const enforceGroundSeparation = (lockedId = null) => {
      const { minX, maxX } = stageBoundsX();
      const groundList = [];
      for (const e of allActiveEnts()) {
        if (e.stackedOn || e.dragging || e.ballisticActive) continue;
        if ((e.y || 0) < -3 || e.leap) continue;
        if (isMiniEnt(e) && e.act && (e.act.type === 'ride' || e.act.type === 'leap' || e.act.type === 'chase' || e.act.type === 'scatter')) continue;
        groundList.push({
          id: e.id,
          ent: e,
          cx: entCx(e),
          halfW: entHalfW(e),
          locked: e.id === lockedId,
        });
      }
      if (groundList.length >= 2) {
        resolveGroundSeparation(groundList, minX, maxX, 6);
        for (const item of groundList) {
          if (!item.locked) setCx(item.ent, item.cx);
        }
      }
      syncStack();
    };

    const spawnChromaBurst = (cx, cy, count = 12, gentle = false) => {
      for (let i = 0; i < count; i++) {
        if (chromaSparks.length >= 48) chromaSparks.shift();
        const ang = gentle
          ? -PI * (0.25 + random() * 0.5)
          : (i / max(1, count)) * PI * 2 + (random() - 0.5) * 0.18;
        const spd = gentle ? 0.6 + random() * 0.9 : 2.2 + (i % 2) * 1.15 + random() * 0.6;
        chromaSparks.push({
          x: cx + (gentle ? (random() - 0.5) * 14 : 0),
          y: cy + (gentle ? -4 - random() * 8 : 0),
          vx: cos(ang) * spd,
          vy: sin(ang) * spd - (gentle ? 0.8 : 1.1),
          life: 0,
          maxLife: gentle ? 6 : 11,
          color: CHROMA_HEX[i % CHROMA_HEX.length],
          size: gentle ? 3 : i % 3 === 0 ? 4 : 3,
        });
      }
    };

    const clampMinis = () => {
      const { minPx, maxPx } = crabBoundsPx();
      for (const m of miniCrabs) if (!m.dragging && !m.stackedOn && !m.act && !m.leap) { const c = isFin(m.px) ? m.px : m.x; if (c < minPx || c > maxPx) m.px = m.lastX = round(clamp(c, minPx, maxPx)); }
    };

    const getRestPositions = () => {
      const mains = activeMainActors();
      const n = mains.length;
      if (n === 0) return {};
      const w = readStageWidth(), { maxX } = stageBoundsX(w), { minAx } = actorBoundsX(w);
      const safeRight = popoverRightWidth > 0 ? max(185, w - popoverRightWidth - 18) : rightReserveWidth > 0 ? maxX + 2 : w - 12;
      const leaderX = clampActorX(safeRight - 82);
      if (n === 1) return { [mains[0].id]: leaderX };
      if (n === 2 && roster.c === 1 && roster.k === 1 && !roster.d && !roster.w) {
        const partnerX = clampActorX(leaderX - 66);
        return camp === 'claude' ? { clawd: leaderX, cat: partnerX } : { cat: leaderX, clawd: partnerX };
      }
      const lead = leaderActor() || mains[0];
      const step = min(62, max(28, floor((leaderX - max(16, minAx)) / max(1, n - 1))));
      const restOrder = mains.filter((a) => a !== lead);
      const pos = { [lead.id]: leaderX };
      restOrder.forEach((a, idx) => {
        pos[a.id] = clampActorX(leaderX - step * (idx + 1));
      });
      return pos;
    };

    const resetHomePositions = (animateWalk = false) => {
      const pos = getRestPositions();
      for (const id of activeMainIds()) {
        const a = actors[id];
        if (a.dragging || a.stackedOn) continue;
        a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = a.sideEdgeDirectUntil = 0;
        const target = pos[id];
        if (animateWalk && !reducedMotion && abs(a.x - target) > 6 && a.y === 0) {
          a.overridePose = 'walk'; a.overrideUntil = nowMs() + 380; a.overrideRot = 0;
        }
        a.x = target;
        if (a.y > 0) a.y = 0;
      }
      clampMinis();
      enforceGroundSeparation();
    };

    resetHomePositions(false);

    const playSeq = (a, steps, then) => { a.seq = steps.map(([pose, ticks, sqW = 0, sqH = 0, lift = 0]) => ({ pose, ticks, sqW, sqH, lift })); a.seqStartTick = tickIdx + 1; a.seqThen = then || null; };
    const seqStep = (a) => {
      if (!a.seq) return null;
      let k = max(0, tickIdx - a.seqStartTick);
      for (const st of a.seq) { if (k < st.ticks) return st; k -= st.ticks; }
      a.seq = null; const then = a.seqThen; a.seqThen = null; if (then) then(); return null;
    };
    const seqTotalMs = (steps) => steps.reduce((s, st) => s + st[1] * TICK, 0) + TICK;
    const landingSteps = (ft) => [['flat', ft, 2, 0], ['idle', 1, -2, 1], ['idle', 1, 2, -1]];
    const hopSteps = (ap) => [['squash', 1, 2, -1, 0], [ap, 1, -1, 1, -2], [ap, 1, 0, 0, -4], [ap, 1, 0, 0, -4], [ap, 1, 0, 0, -2], ['idle', 1, 2, -1, 0]];

    const resolvePoseFor = (actor, now) => {
      if (actor.dragging) return 'dangle';
      if (yieldMode === 'peek') return 'peek';
      const st = seqStep(actor);
      if (st) return st.pose;
      if (actor.overridePose && now < actor.overrideUntil) return actor.overridePose;
      if (actor.overridePose && now >= actor.overrideUntil) {
        actor.overridePose = null;
        actor.overrideRot = 0;
        actor.mirror = false;
        actor.faceDir = null;
        actor.clipParam = null;
      }
      const isWorker = isWorkingActor(actor);
      const clickedAwake = now < (actor.awakeUntil || 0);
      if (hasError && isWorker) return 'angry';
      if (streaming) {
        if (isWorker) return 'write';
        if (clickedAwake) return actor.pose || 'idle';
        return actor.kind === 'cat' || actor.kind === 'whale' ? 'loaf' : 'sleep';
      }
      if (dozing) return 'sleep';
      if (!isWorker && !clickedAwake && (actor.kind === 'cat' || actor.kind === 'whale') && floor(now / 9000) % 2 === 1) return 'loaf';
      return actor.pose || 'idle';
    };

    const effectiveRot = (a, now) => {
      if (a.stackedOn && a.balRot && !a.dragging) return a.balRot;
      return now < a.overrideUntil && a.overrideRot ? a.overrideRot : a.rot;
    };

    const isEntDirectMotion = (ent) => {
      if (!ent) return false;
      const now = nowMs(), rz = isStageResizing();
      const chk = (e, ckY) => e.dragging || e.ballisticActive || e.leap || (e.sideEdgeSnap && rz) || (e.sideEdgeDirectUntil > 0 && now < e.sideEdgeDirectUntil) || (ckY && (e.y || 0) < -0.4);
      if (chk(ent, !ent.stackedOn)) return true;
      const root = ent.stackedOn ? getTowerRoot(ent.id) : null;
      return Boolean(root && root !== ent && chk(root, true));
    };

    const setDomFlag = (el, k, on, prop, a, b) => { if (on) el.setAttribute?.(k, '1'); else el.removeAttribute?.(k); el.style[prop] = on ? a : b; };
    const syncDirectMotionDomAttr = (ent, domEl) => {
      if (!domEl || !domEl.style) return false;
      const direct = isEntDirectMotion(ent), dragNow = !!(ent?.dragging);
      if (ent.lastDomDirect !== direct) { ent.lastDomDirect = direct; setDomFlag(domEl, 'data-direct', direct, 'transition', 'none', ''); }
      if (ent.lastDomDrag !== dragNow) { ent.lastDomDrag = dragNow; setDomFlag(domEl, 'data-dragging', dragNow, 'cursor', 'grabbing', 'grab'); }
      syncMascotDragRootAttr();
      return direct;
    };

    const snapCoord = (v, direct) => (direct ? round(v * 100) / 100 : round(v));

    const applyActorTransform = (actor, now = nowMs()) => {
      if (!actor.el) return;
      let yPx = actor.y;
      if (actor.stackedOn) {
        const root = getTowerRoot(actor.id);
        const worldCx = entCx(root || actor);
        actor.x = clampActorX(worldCx - 48);
        yPx = footYOf(actor) + (yieldMode === 'leap' ? -leapOffsetY : yieldMode === 'peek' && !actor.dragging ? PEEK_Y : 0);
      } else if (yieldMode === 'leap' && !actor.dragging && actor.y === 0) {
        yPx -= leapOffsetY;
      } else if (yieldMode === 'peek' && !actor.dragging) {
        yPx += PEEK_Y;
      }
      const direct = syncDirectMotionDomAttr(actor, actor.el);
      const depth = actor.stackedOn ? getStackDepth(actor.id) : 0;
      const tx = snapCoord(actor.x, direct);
      const ty = snapCoord(yPx + (now < actor.nodUntil ? actor.nodY : 0), direct);
      const tz = yieldMode === 'peek' ? '8' : actor.dragging ? '38' : depth > 0 ? String(24 + depth * 2) : '24';
      if (actor.lastDomX !== tx || actor.lastDomY !== ty) {
        actor.lastDomX = tx;
        actor.lastDomY = ty;
        actor.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        perfStats.domTransformWrites += 1;
      } else {
        perfStats.domTransformSkips += 1;
      }
      // 60fps GPU rot on inner canvas
      const nextRot = snapRot(inspectState ? 0 : effectiveRot(actor, now));
      if (actor.lastDomRot !== nextRot) {
        actor.lastDomRot = nextRot;
        actor.lastRender.lastRot = nextRot;
        if (actor.canvas?.style) actor.canvas.style.transform = nextRot ? `rotate(${nextRot}deg)` : '';
        perfStats.domTransformWrites += 1;
      }
      if (actor.lastDomZ !== tz) {
        actor.lastDomZ = tz;
        actor.el.style.zIndex = tz;
      }
    };

    // ── 待机微动作：随机眨眼 / 呼吸下沉 / 耳尖抖动 / 单钳开合 / 左顾右盼 ──
    const updateIdleFx = (a, pose, now) => {
      // 眨眼计时在任何姿态下推进，仅在可眨眼姿态生效；减少动态时依旧保留
      if (tickIdx >= a.nextBlinkTick) {
        a.blinkTick = tickIdx;
        a.blinkDouble = random() < 0.15;
        a.nextBlinkTick = tickIdx + ticksIn(2400, 6000) + (a.blinkDouble ? 5 : 3);
      }
      const bk = tickIdx - a.blinkTick;
      const blinkSeq = a.blinkDouble ? BLINK_DOUBLE : BLINK_SINGLE;
      const fx = {
        blinkStage: bk >= 0 && bk < blinkSeq.length ? blinkSeq[bk] : null,
        breath: false,
        earTwitch: null,
        clawSnap: null,
        glance: 0,
      };
      const idleNow = pose === 'idle' && !a.seq && !a.dragging;
      if (reducedMotion || !idleNow) {
        // 非待机期间把到期的微动作顺延，避免回到待机瞬间扎堆触发
        if (tickIdx >= a.nextBreathTick) a.nextBreathTick = tickIdx + ticksIn(800, 1800);
        if (tickIdx >= a.nextTwitchTick) a.nextTwitchTick = tickIdx + ticksIn(1500, 4000);
        if (tickIdx >= a.nextSnapTick) a.nextSnapTick = tickIdx + ticksIn(1500, 4000);
        a.glanceDir = 0;
        if (now >= a.nextGlanceAt) a.nextGlanceAt = now + rand(1500, 4000);
        return fx;
      }
      // 呼吸：每 2.8~4.2s 下沉 1 格持续 2 拍
      if (tickIdx >= a.nextBreathTick) {
        a.breathTick = tickIdx;
        a.nextBreathTick = tickIdx + ticksIn(2800, 4200);
      }
      const brk = tickIdx - a.breathTick;
      fx.breath = brk >= 0 && brk < 2;
      if (a.kind === 'cat' || a.kind === 'dragon' || a.kind === 'whale') {
        // 耳尖抖动 / 龙角闪光 / 鲸尾拍浪：6~10s 一次，1~2 拍
        if (tickIdx >= a.nextTwitchTick) {
          a.twitchTick = tickIdx;
          a.twitchLen = random() < 0.5 ? 1 : 2;
          a.twitchSide = random() < 0.5 ? 'L' : 'R';
          a.nextTwitchTick = tickIdx + ticksIn(6000, 10000);
        }
        const tk = tickIdx - a.twitchTick;
        if (tk >= 0 && tk < a.twitchLen) fx.earTwitch = a.twitchSide;
      }
      if (a.kind === 'clawd' || a.kind === 'dragon' || a.kind === 'whale') {
        // 单钳开合 / 龙翼微振 / 鲸鳍轻摆：8~12s 一次，开-合-开-合 共 4 拍
        if (tickIdx >= a.nextSnapTick) {
          a.snapTick = tickIdx;
          a.snapSide = random() < 0.5 ? 'L' : 'R';
          a.nextSnapTick = tickIdx + ticksIn(8000, 12000);
        }
        const sk = tickIdx - a.snapTick;
        if (sk >= 0 && sk < 4 && sk % 2 === 0) fx.clawSnap = a.snapSide;
      }
      // 左顾右盼：随机方向 + 随机驻留，30% 概率回看另一侧
      if (!a.glanceDir && now >= a.nextGlanceAt) {
        a.glanceDir = random() < 0.5 ? -1 : 1;
        a.glanceUntil = now + rand(600, 1800);
        a.glanceSecond = random() < 0.3;
      }
      if (a.glanceDir && now >= a.glanceUntil) {
        if (a.glanceSecond) {
          a.glanceDir = -a.glanceDir;
          a.glanceUntil = now + rand(500, 1400);
          a.glanceSecond = false;
        } else {
          a.glanceDir = 0;
          a.nextGlanceAt = now + rand(4000, 9000);
        }
      }
      fx.glance = a.glanceDir;
      return fx;
    };

    const updateBalance = () => {
      for (const id of activeMainIds()) {
        const top = actors[id], base = top.stackedOn ? getEnt(top.stackedOn) : null;
        const target = base && !reducedMotion && base.prevCx != null ? max(-8, min(8, -(entCx(base) - base.prevCx) * 4)) : 0;
        top.balRot = abs(target) >= abs(top.balRot) ? target : top.balRot * 0.55 + target * 0.45;
        if (abs(top.balRot) < 0.4) top.balRot = 0;
      }
      for (const e of allActiveEnts()) e.prevCx = entCx(e);
    };
    const dozeSymFor = (a) => {
      const offNight = Number(a.phaseOff) || 0, offDay = (offNight * 2 + (a.kind === 'cat' ? 1 : a.kind === 'whale' ? 3 : 0)) % 18;
      if (isLateNight()) return reducedMotion ? 'sleepBubble0' : (tickIdx + offNight) % 12 < 6 ? 'sleepBubble0' : 'sleepBubble1';
      if (reducedMotion) return 'dozeZ1';
      const ph = (tickIdx + offDay) % 18;
      return ph < 4 ? 'dozeZ0' : ph < 8 ? 'dozeZ1' : ph < 12 ? 'dozeZ2' : null;
    };
    const crabRiding = () => miniPileEnabled && miniCrabs.some((mc) => mc.act && mc.act.type === 'ride' && tickIdx >= mc.act.start);
    const miniActPose = (mc, baseSprite, anim) => {
      const act = mc.act;
      if (!act) return null;
      const t = tickIdx - act.start;
      if (t < 0) return null;
      let k0 = t, segIdx = -1;
      for (let i = 0; i < act.segs.length; i++) {
        if (k0 < act.segs[i].ticks) { segIdx = i; break; }
        k0 -= act.segs[i].ticks;
      }
      if (segIdx < 0) { mc.act = null; return null; }
      const seg = act.segs[segIdx], k = (k0 + 1) / seg.ticks;
      const x = seg.x0 + (seg.x1 - seg.x0) * k, y = seg.y0 + (seg.y1 - seg.y0) * k - (seg.arc || 0) * sin(PI * k);
      if (act.abort && act.abort(segIdx)) {
        mc.px = mc.lastX = crabSafeX(x);
        const cy = round(y / 2) * 2;
        mc.y = cy < 0 ? cy : 0;
        mc.act = null;
        if (act.onAbort) act.onAbort();
        if (mc.y < 0) startMiniBallistic(mc, 0, 0, { noSnap: true });
        return null;
      }
      if (seg.x1 !== seg.x0) mc.mirror = seg.x1 < seg.x0;
      else if (seg.face) mc.mirror = seg.face < 0;
      const still = MINI_SPRITES[mc.id], blinking = tickIdx - mc.blinkAt >= 0 && tickIdx - mc.blinkAt < 2;
      let sprite;
      if (seg.sprite === 'walk') sprite = tickIdx % 2 ? anim.walkB : still;
      else if (seg.sprite === 'trick') sprite = anim.trick;
      else if (seg.sprite === 'wave') sprite = reducedMotion || k0 % 4 < 2 ? anim.trick : still;
      else if (seg.sprite === 'sit') sprite = k0 >= 8 && k0 < 14 && k0 % 4 < 2 ? anim.trick : blinking ? miniBlinkFrame(still) : still;
      else sprite = blinking ? miniBlinkFrame(still) : still;
      return { x: round(x), y: round(y / 2) * 2, sprite: sprite || baseSprite, mirror: mc.mirror, hopPx: seg.hop && !reducedMotion && k0 % 4 < 2 ? -2 : 0 };
    };
    const crabHostCenter = (mc) => 12 + mc.lastX + 20;
    const crabSafeX = (x) => {
      const { minPx, maxPx } = crabBoundsPx();
      return clamp(round(x), minPx, maxPx);
    };
    const crabMaxX = () => crabBoundsPx().maxPx;
    const nearestFreeCrab = (hx) => miniCrabs.filter((mc) => !mc.act || tickIdx - mc.act.start < 0).sort((m1, m2) => abs(crabHostCenter(m1) - hx) - abs(crabHostCenter(m2) - hx))[0] || null;
    const actorFree = (a, now) => !a.dragging && !a.ballisticActive && !a.stackedOn && !a.seq && a.y === 0 && !(a.overridePose === 'dangle' && now < a.overrideUntil);
    const mkSeg = (ticks, x0, x1, sprite, ex) => ({ ticks, x0, x1, y0: 0, y1: 0, sprite, ...ex });
    const crabsWave = () => {
      if (!miniPileEnabled) return;
      miniCrabs.forEach((mc, idx) => {
        if (mc.act && mc.act.type === 'ride') return;
        const x = crabSafeX(mc.lastX);
        mc.act = { type: 'wave', start: tickIdx + 1 + idx * 2, segs: [mkSeg(14, x, x, 'wave', { hop: true })] };
      });
    };
    const scatterCrabsNear = (hx) => {
      if (!miniPileEnabled || reducedMotion) return;
      miniCrabs.forEach((mc, idx) => {
        if (mc.act && mc.act.type === 'ride') return;
        const d = crabHostCenter(mc) - hx;
        if (abs(d) >= 64) return;
        const dir = d >= 0 ? 1 : -1, x0 = crabSafeX(mc.lastX), far = crabSafeX(x0 + dir * 26);
        mc.act = {
          type: 'scatter', start: tickIdx + (idx % 2),
          segs: [mkSeg(5, x0, far, 'walk', { arc: 6 }), mkSeg(4, far, far, 'still', { face: -dir }), mkSeg(9, far, x0, 'walk')],
        };
      });
    };
    let crabSerial = 0;
    const runCrabChase = (force) => {
      const now = nowMs(), cat = actors.cat || activeMainActors().find((a) => a.kind === 'cat') || activeMainActors()[0];
      if (!cat || !miniPileEnabled || reducedMotion || dozing || !actorFree(cat, now) || (!force && stageBusy())) return false;
      const mc = nearestFreeCrab(cat.x + 48);
      if (!mc) return false;
      const x0 = crabSafeX(mc.lastX), crabLeft = x0 + 32 < cat.x + 48, tx = crabSafeX(crabLeft ? cat.x - 26 : cat.x + 58), catDir = crabLeft ? -1 : 1;
      const dist = abs(tx - x0), approach = clamp(round(dist / 7), 3, 36), flee = clamp(round(dist / 10), 4, 28);
      mc.act = {
        type: 'chase', start: tickIdx + 1,
        segs: [mkSeg(approach, x0, tx, 'walk'), mkSeg(6, tx, tx, 'wave', { face: -catDir }), mkSeg(flee, tx, x0, 'walk', { hop: true })],
      };
      const serial = (crabSerial += 1), t0 = (approach + 1) * TICK;
      const alive = () => serial === crabSerial && !disposed && !reducedMotion && actors[cat.id] === cat && !cat.dragging && !cat.stackedOn && !dozing;
      later(t0, () => { if (alive()) { startClip(cat, 'wow', 500, { sym: 'bang' }); renderAllFrames(); } });
      later(t0 + 500, () => { if (alive()) startClip(cat, 'walk', 1200, { patrolDir: catDir, mirror: catDir > 0, sym: 'spark', symDurationMs: 600 }); });
      later(t0 + 1750, () => { if (alive()) { startClip(cat, 'tilt', 900, { rot: -9, sym: 'q' }); renderAllFrames(); } });
      later(t0 + 2750, () => {
        if (alive() && !stageBusy()) resetHomePositions(true);
      });
      return true;
    };

    // 迷你蟹骑头：走到 Clawd（或任意在场主宠）脚边 → 整格弧线跳上头顶坐一会儿（中途挥手）→ 跳下走回
    const runCrabRide = (force) => {
      const now = nowMs();
      const clawd = actors.clawd || activeMainActors().find((a) => a.kind === 'clawd') || activeMainActors()[0];
      if (!clawd || !miniPileEnabled || reducedMotion || dozing || yieldMode !== 'none') return false;
      if (!actorFree(clawd, now) || findDirectRider(clawd.id)) return false;
      if (!force && stageBusy()) return false;
      const mc = nearestFreeCrab(clawd.x + 48);
      if (!mc) return false;
      const x0 = crabSafeX(mc.lastX);
      const clawdX0 = clawd.x;
      // 宿主头顶（Clawd 33px，cat/dragon/whale 30px）减去迷你蟹脚底距宿主底 11px → -22px / -19px
      const headX = crabSafeX(round(clawd.x + 16));
      const headY = clawd.kind === 'clawd' ? -22 : -19;
      const side = x0 + 32 < clawd.x + 48 ? -1 : 1;
      const sideX = crabSafeX(headX + side * 36);
      const approach = max(1, min(36, round(abs(sideX - x0) / 7)));
      const SIT = 22;
      const act = {
        type: 'ride',
        start: tickIdx + 1,
        segs: [
          mkSeg(approach, x0, sideX, 'walk'),
          mkSeg(4, sideX, headX, 'trick', { y1: headY, arc: 10 }),
          mkSeg(SIT, headX, headX, 'sit', { y0: headY, y1: headY, face: -side }),
          mkSeg(4, headX, sideX, 'trick', { y0: headY, arc: 8 }),
          mkSeg(max(2, approach), sideX, x0, 'walk'),
        ],
        // 宿主被拖走 / 移除 / 起飞 / 位移 / 叠叠乐时，蟹立即放弃骑头回到原位
        abort: (segIdx) =>
          segIdx >= 1 &&
          segIdx <= 3 &&
          (actors[clawd.id] !== clawd ||
            clawd.dragging ||
            clawd.stackedOn ||
            findDirectRider(clawd.id) ||
            clawd.y !== 0 ||
            abs(clawd.x - clawdX0) > 2 ||
            yieldMode !== 'none' ||
            dozing),
        onAbort: () => {
          if (clawd.overridePose === 'carry') clawd.overrideUntil = 0;
        },
      };
      mc.act = act;
      const tLand = (1 + approach + 4) * TICK;
      later(tLand, () => {
        if (mc.act !== act || actors[clawd.id] !== clawd) return;
        startClip(clawd, 'carry', SIT * TICK + 60);
        renderAllFrames();
      });
      later(tLand + (SIT + 4) * TICK, () => {
        if (mc.act !== act || actors[clawd.id] !== clawd) return;
        startClip(clawd, 'happy', 700, { sym: 'spark' });
        renderAllFrames();
      });
      return true;
    };

    // 舞台棱镜像素星屑渲染器（无粒子时自动缩回 0×0 释放 GPU 显存纹理，0 常驻开销）
    const stepAndPaintChromaFx = () => {
      if (!chromaSparks.length) {
        if (!fxCanvasCleared || fxCanvas.width || fxCanvas.height) releaseFxCanvas();
        return;
      }
      fxCanvasCleared = false;
      const wCss = max(240, readStageWidth());
      const hCss = 160;
      const tw = round(wCss * dpr);
      const th = round(hCss * dpr);
      if (fxCanvas.style?.display === 'none') fxCanvas.style.display = '';
      if (fxCanvas.width !== tw || fxCanvas.height !== th) {
        fxCanvas.width = tw;
        fxCanvas.height = th;
        if (fxCanvas.style) { fxCanvas.style.width = `${wCss}px`; fxCanvas.style.height = `${hCss}px`; }
      }
      const ctx = fxCanvas._ctx || (fxCanvas._ctx = fxCanvas.getContext('2d'));
      if (!ctx) { chromaSparks.length = 0; releaseFxCanvas(); return; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, wCss, hCss);
      ctx.imageSmoothingEnabled = false;
      for (let i = chromaSparks.length - 1; i >= 0; i--) {
        const sp = chromaSparks[i];
        sp.life += 1;
        if (sp.life > sp.maxLife) { chromaSparks.splice(i, 1); continue; }
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.28;
        ctx.fillStyle = sp.life % 3 === 1 ? '#FFFFFF' : sp.color;
        ctx.fillRect(round(sp.x / PX) * PX, round((hCss - 8 + sp.y) / PX) * PX, sp.size, sp.size);
      }
      if (!chromaSparks.length) releaseFxCanvas();
    };

    let lastChromaStepTick = -1;
    const evalRimQ = (a) => {
      if (!rim.on || !a) return [0, 0];
      const dx = entCx(a) - rim.x, fy = a.stackedOn ? footYOf(a) : (a.y || 0);
      const lv = round(rim.s * max(0, 1 - abs(dx) / 240) * max(0, 1 - abs(fy) / 48) * 5);
      return [lv, lv > 0 ? clamp(round(-dx / 75), -2, 2) : 0];
    };
    const renderAllFrames = (now = nowMs()) => {
      if (isVramSleepState()) { reclaimStageVram(); return; }
      restoreStageVram();
      syncStageDpr();
      renderHabitatProp(false);
      const curHabMode = resolveHabitatMode(false);
      const habLk = HABITAT_LIGHT_KIND[curHabMode] || '';
      const eSig = habLk ? `${curHabMode}|${readStageWidth()}|${isLightTheme() ? 1 : 0}|${resolveHabitatToneKey(habLk, !isLightTheme())}` : curHabMode;
      if (prismaticCoat && !reducedMotion && !dozing && lastChromaStepTick !== tickIdx) {
        lastChromaStepTick = tickIdx;
        if (tickIdx % 3 === 0) chromaPhase = (chromaPhase + 1 / 12) % 1;
      }
      const mains = activeMainActors();
      const hasStack = mains.some((e) => e.stackedOn) || (miniPileEnabled && miniCrabs.some((e) => e.stackedOn));
      if (hasStack) syncStack();
      let movedAny = false;

      for (const id of activeMainIds()) {
        const a = actors[id];
        if (!a || !a.canvas) continue;
        if (a.typeWriteUntil > 0 && tickIdx !== a.typeWriteTick) {
          const twRem = a.typeWriteUntil - now;
          a.typeWriteUntil = 0;
          if (twRem > 0 && !reducedMotion && !dozing && !a.dragging && !a.stackedOn && !(a.overridePose && now < a.overrideUntil)) {
            startClip(a, 'write', twRem, { face: 'left', sym: 'note' });
          }
        }
        let pose = resolvePoseFor(a, now);
        const st = seqStep(a);

        // 待机巡逻位移（每拍定步推进，底下散步时稳稳驮着头顶整串伙伴同步移动）
        if (pose === 'walk' && !a.dragging && !a.stackedOn && !a.leap && now < a.overrideUntil && !reducedMotion && a.walkStepTick !== tickIdx) {
          a.walkStepTick = tickIdx; movedAny = true;
          const { minAx, maxAx } = actorBoundsX();
          const stepPx = now < a.passBoostUntil ? 1.4 * 1.55 : 1.4;
          a.x = clampActorX(a.x + a.patrolDir * stepPx);
          if (a.x <= minAx + 2 || a.x >= maxAx - 2) a.patrolDir *= -1;
          if (hasStack) syncStack();
        }

        // 自动搭便车超时后轻巧侧跳落地
        if (a.stackedOn && a.perchUntil > 0 && now >= a.perchUntil && !a.dragging) {
          a.perchUntil = 0;
          const prevY = footYOf(a);
          const jumpDir = a.kind === 'cat' ? 1 : -1;
          a.stackedOn = null;
          rstEnt(a, { keepFly: true });
          a.y = prevY;
          startBallistic(a, jumpDir * 2.8, -3.6, { noSnap: true });
        }

        // 主动抛物线撑跳越过 / 搭便车跃上（Leapfrog / AutoPerch，峰值 ~26px）
        if (a.leap && !a.dragging) {
          const lp = a.leap;
          const k = min(1, (tickIdx - lp.startTick + 1) / max(1, lp.ticks));
          const cx = lp.cx0 + (lp.cx1 - lp.cx0) * k;
          setCx(a, cx);
          a.y = -round(lp.peak * sin(PI * k));
          pose = k < 1 ? 'spinHop' : 'idle';
          if (k >= 1) {
            a.leap = null;
            a.y = 0;
            if (lp.landOnto) {
              const holder = getEnt(lp.landOnto);
              if (holder && !holder.dragging && getTowerMembers(holder.id).length < maxTowerDepthAllowed()) {
                a.stackedOn = holder.id;
                a.perchUntil = now + 7600;
                a.sym = 'heart';
                a.symUntil = now + 1000;
                playSeq(a, [['happy', 1, 2, -1, 0]]);
                syncStack();
              } else {
                playSeq(a, [['idle', 1, 2, -1, 0]]);
                enforceGroundSeparation();
              }
            } else {
              playSeq(a, [['idle', 1, 2, -1, 0]]);
              enforceGroundSeparation();
            }
          }
          syncStack();
        }

        // 叠叠乐上层失衡：张钳/张爪
        if (a.stackedOn && pose === 'idle' && abs(a.balRot) > 1.5) pose = 'balance';

        const sym =
          inspectState
            ? inspectState.sym || null
            : a.sym && now < a.symUntil
              ? a.sym
              : dozing && pose === 'sleep'
                ? dozeSymFor(a)
                : pose === 'sleep' || pose === 'loaf'
                  ? tickIdx % 8 < 4
                    ? 'z1'
                    : 'z2'
                  : pose === 'angry'
                    ? 'vein'
                    : null;
        const localTick = inspectState
          ? inspectState.tick
          : pose === 'write'
            ? streamTier >= 3
              ? tickIdx
              : floor(tickIdx / 2)
            : tickIdx;
        const fx = updateIdleFx(a, pose, now);
        a.lastFx = fx;
        const hasRider = Boolean(findDirectRider(id));
        const effectivePose = inspectState ? inspectState.pose : hasRider && pose === 'idle' ? 'squash' : pose;
        const sulkJitter = effectivePose === 'sulk' && !reducedMotion && !inspectState ? (tickIdx % 4 < 2 ? 0 : -PX) : 0;
        const liftPx = st?.lift && !reducedMotion ? st.lift * PX : 0;
        const nodOffset = sulkJitter + liftPx;
        let sqW = inspectState ? inspectState.sqW : st ? st.sqW : 0;
        let sqH = inspectState ? inspectState.sqH : st ? st.sqH : 0;
        if (!inspectState && !st && hasRider && pose !== 'idle') sqH = -1;
        a.lastSq = { w: sqW, h: sqH };
        const ftk = tickIdx - a.forceTwitchStart;
        const forcedTwitch = ftk >= 0 && ftk < 4 && ftk !== 2 ? a.forceTwitchSide : null;

        const crystalActive = id === 'clawd' && orchestrator && !hasRider && !crabRiding();
        const cBob = !reducedMotion && floor(tickIdx / 6) % 2 === 1;
        const noSh = a.dragging || a.y < -2 || !!a.stackedOn;
        const blinkStage = inspectState ? null : fx.blinkStage;
        const breath = inspectState ? false : fx.breath;
        const earTwitch = inspectState ? null : forcedTwitch || fx.earTwitch;
        const clawSnap = inspectState ? null : fx.clawSnap;
        const eyeScan = inspectState ? 0 : a.eyeScan || fx.glance;
        const isChromaCat = a.kind === 'cat' && prismaticCoat;
        const phaseBucket = isChromaCat ? round(chromaPhase * 12) : 0;
        const earSparkPhase = isChromaCat ? floor(tickIdx / 2) % 10 : -1;
        const flip = inspectState ? inspectState.mirror : !!a.mirror;
        const snappedTy = round(Number(nodOffset || 0) / PX) * PX;
        const rc = a.lastRender, cw = a.canvas.width, ch = a.canvas.height;
        const ek = !inspectState && !st && !a.dragging && !a.ballisticActive && !a.leap && !(a.y < -3) && (effectivePose === 'idle' || effectivePose === 'sleep' || effectivePose === 'loaf')
          ? [effectivePose, effectivePose === 'idle' ? (a.kind === 'clawd' || reducedMotion ? 0 : floor(localTick / 3) & 1) : effectivePose === 'loaf' && a.kind === 'cat' ? (floor(localTick / 4) & 1) : 0, sym, blinkStage, breath, earTwitch, clawSnap, eyeScan, crystalActive && (cBob ? 2 : 1), noSh, flip, hasRider, isChromaCat && `${phaseBucket}_${earSparkPhase}`, rimSig, eSig, round(a.x), round(a.stackedOn ? footYOf(a) : (a.y || 0))].join('|')
          : null;
        if (ek && rc.poseKey === effectivePose && rc.ek === ek && rc.cw === cw && rc.ch === ch) {
          perfStats.canvasSkips += 1; perfStats.evalSkips += 1; continue;
        }
        const layers = buildClipLayers(a.kind, effectivePose, localTick, {
          clipTick: inspectState ? inspectState.tick : max(0, tickIdx - a.clipStartTick),
          sym, blinkStage, breath, earTwitch, clawSnap,
          clipParam: a.clipParam, reduced: reducedMotion,
          crystal: crystalActive, crystalBob: cBob, eyeScan, noShadow: noSh,
          dir: a.faceDir || (a.vx < 0 || a.patrolDir < 0 ? 'left' : 'right'),
        });

        if (
          isChromaCat &&
          !reducedMotion &&
          (a.dragging || a.leap || a.y < -3 || (st?.lift) || (effectivePose === 'walk' && now < a.overrideUntil))
        ) {
          spawnChromaBurst(entCx(a), footYOf(a) - 6, 1, true);
        }

        const rulerOn = !!(inspectState?.ruler);
        const [bLv, bDir] = inspectState ? [0, 0] : evalRimQ(a);
        const hL = inspectState ? null : a.dragging || a.ballisticActive ? (a._habL || null) : evalActorHabLight(a, curHabMode, true);
        const hLv = hL ? hL.lv : 0, hDir = hL ? hL.dir : 0, hTone = hL ? hL.tone : 'amber', hDark = hL ? hL.dark : true;
        const tintState = `${a.kind}:${crystalActive ? 1 : 0}:${rulerOn ? 1 : 0}:${isChromaCat ? `p${phaseBucket}_${earSparkPhase}` : '0'}${bLv ? `:r${bLv}_${bDir}_${rim.t}_${rim.d ? 1 : 0}` : ''}${hLv ? `:h${hLv}_${hDir}_${hTone}_${hDark ? 1 : 0}` : ''}`;
        const frameIdx = computeLayersFrameIdx(layers);
        rc.ek = ek;
        if (rc.poseKey === effectivePose && rc.frameIdx === frameIdx && rc.flip === flip && rc.tintState === tintState && rc.tyPx === snappedTy && rc.sqW === sqW && rc.sqH === sqH && rc.cw === cw && rc.ch === ch) {
          perfStats.canvasSkips += 1;
        } else {
          Object.assign(rc, { poseKey: effectivePose, frameIdx, flip, tintState, tyPx: snappedTy, sqW, sqH, cw, ch });
          const colorResolver = isChromaCat
            ? (ch, gx, gy, pal) => (ch === '#' ? evalChromaColorAt(gx, gy, chromaPhase, false) : ch === 's' ? evalChromaColorAt(gx, gy, chromaPhase, true) : pal[ch])
            : null;
          const overlayPainter =
            rulerOn || (isChromaCat && (earSparkPhase < 3 || (earSparkPhase >= 5 && earSparkPhase < 8)))
              ? (c2, oxG, oyG, pxS) => {
                  if (isChromaCat && (earSparkPhase < 3 || (earSparkPhase >= 5 && earSparkPhase < 8))) {
                    const leftEar = earSparkPhase < 3, sx = (oxG + (leftEar ? 2 : 13)) * pxS, sy = (oyG - 3) * pxS;
                    c2.fillStyle = '#FFFFFF';
                    c2.fillRect(sx, sy, pxS, pxS);
                    if (earSparkPhase === 1 || earSparkPhase === 6) {
                      c2.fillRect(sx - pxS, sy, pxS, pxS); c2.fillRect(sx + pxS, sy, pxS, pxS);
                      c2.fillRect(sx, sy - pxS, pxS, pxS); c2.fillRect(sx, sy + pxS, pxS, pxS);
                    }
                  }
                  if (rulerOn) { c2.fillStyle = 'rgba(234,67,53,0.92)'; c2.fillRect(0, (oyG + 10) * pxS - 1, (oxG + 20) * pxS, 1); }
                }
              : null;
          const rimPainter = bLv > 0 || hLv > 0
            ? (c2, cw, oxG, oyG, pxS) => {
                if (typeof c2.createRadialGradient !== 'function') return;
                const by = (oyG + 10) * pxS;
                c2.save();
                c2.globalCompositeOperation = 'source-atop';
                const paintG = (gx, gy, r, rx, ry, rw, rh, c0, a0, c1, a1, st1) => {
                  const g = c2.createRadialGradient(gx, gy, 0, gx, gy, r);
                  g.addColorStop(0, `rgba(${c0},${a0.toFixed(3)})`);
                  if (c1) g.addColorStop(st1, `rgba(${c1},${a1.toFixed(3)})`);
                  g.addColorStop(1, `rgba(${c1 || c0},0)`);
                  c2.fillStyle = g; c2.fillRect(rx, max(0, ry), rw, rh);
                };
                if (bLv > 0) {
                  const p = RIM_PALS[rim.t] || RIM_PALS.default, o = rim.d ? 0 : 2, lv = (bLv / 5) * (rim.d ? 1 : 0.65), gx = (oxG + 8) * pxS + bDir * 9;
                  paintG(gx, by + 2, 34, 0, by - 30, cw, 30, p[o], 0.36 * lv, p[o + 1], 0.16 * lv, 0.5);
                  paintG(gx, by, 26, 0, by - pxS, cw, pxS, p[o], 0.3 * lv);
                }
                if (hLv > 0) {
                  const p = RIM_PALS[hTone] || RIM_PALS.amber, o = hDark ? 0 : 2, lv = (hLv / 10) * (bLv > 0 ? 0.85 : 1);
                  const gx = (oxG + 8) * pxS + hDir * 12, gy = (oyG + 6) * pxS;
                  paintG(gx, gy, 32, 0, (oyG - 2) * pxS, cw, 13 * pxS, p[o], 0.42 * lv, p[o + 1], 0.18 * lv, 0.52);
                  if (hDir !== 0) {
                    const ex = (oxG + (hDir > 0 ? 14 : 1)) * pxS;
                    paintG(ex + pxS * 0.5, gy, 20, ex - pxS, (oyG - 1) * pxS, pxS * 3, 11 * pxS, p[o], 0.34 * lv);
                  }
                }
                c2.restore();
              }
            : null;
          renderPixelLayers(a.canvas, dpr, OX, OY, PX, PALETTES[a.kind], layers, {
            ctx: a._ctx, mirror: flip, tyPx: snappedTy, sqW, sqH, rotDeg: 0, colorResolver, overlayPainter, rimPainter,
          });
          perfStats.canvasDraws += 1;
        }
      }

      const nextMiniDisplay = miniPileEnabled ? 'flex' : 'none';
      if (lastMiniDisplay !== nextMiniDisplay) {
        lastMiniDisplay = nextMiniDisplay;
        miniGroupEl.style.display = nextMiniDisplay;
      }
      if (miniPileEnabled) {
        syncMiniDom(true);
        const { minPx: crabMinX, maxPx: crabMaxPx } = crabBoundsPx();
        if (!reducedMotion && !dozing && yieldMode !== 'peek' && lastCrabStepTick !== tickIdx) {
          lastCrabStepTick = tickIdx;
          const freeCorridorCrabs = miniCrabs.filter((mc) => !mc.dragging && !mc.ballisticActive && !mc.stackedOn && !mc.leap && mc.y === 0);
          const crabEvs = stepMiniCrabCorridor(freeCorridorCrabs, {
            minX: crabMinX,
            maxX: crabMaxPx,
            contactDist: 26,
            nowTick: tickIdx,
          });
          if (crabEvs.length) {
            recordInteraction(crabEvs[0].type, crabEvs[0].pair, now);
          }
        }
        syncStack();
        miniCrabs.forEach((mc, idx) => {
          const anim = MINI_ANIM_FRAMES[mc.id];
          const moving = !reducedMotion && !dozing && yieldMode !== 'peek';

          if (mc.stackedOn && mc.perchUntil > 0 && now >= mc.perchUntil && !mc.dragging) {
            mc.perchUntil = 0; const prevY = footYOf(mc), jumpDir = idx % 2 === 0 ? -1 : 1;
            mc.stackedOn = null; mc.y = prevY;
            startMiniBallistic(mc, jumpDir * 2.8, -3.6, { noSnap: true });
          }
          if (mc.leap && !mc.dragging) {
            const lp = mc.leap, k = min(1, (tickIdx - lp.startTick + 1) / max(1, lp.ticks));
            setCx(mc, lp.cx0 + (lp.cx1 - lp.cx0) * k);
            mc.y = -round(lp.peak * sin(PI * k));
            if (k >= 1) {
              mc.leap = null; mc.y = 0;
              const holder = lp.landOnto ? getEnt(lp.landOnto) : null;
              if (holder && !holder.dragging && getTowerMembers(holder.id).length < maxTowerDepthAllowed()) {
                mc.stackedOn = holder.id; mc.perchUntil = now + 7200; syncStack();
              } else enforceGroundSeparation();
            }
          }
          const cycle = (tickIdx + idx * 7) % 24, isTrick = moving && !mc.stackedOn && cycle >= 18;
          const inBump = moving && tickIdx < mc.bumpUntilTick, inPassHop = moving && tickIdx < mc.passHopUntilTick;
          let sprite = mc.dragging ? (tickIdx % 2 === 0 ? anim.walkB : MINI_SPRITES[mc.id])
            : mc.leap || inBump || (isTrick && !inPassHop) || (mc.stackedOn && cycle >= 20) ? anim.trick
            : !mc.stackedOn && moving && tickIdx % 4 >= 2 ? anim.walkB : MINI_SPRITES[mc.id];
          if (tickIdx >= mc.nextBlink) { mc.blinkAt = tickIdx; mc.nextBlink = tickIdx + ticksIn(2600, 6500); }
          if (!mc.dragging && tickIdx - mc.blinkAt >= 0 && tickIdx - mc.blinkAt < 2 && !isTrick && !inBump) sprite = miniBlinkFrame(sprite);
          const tc = cycle - 18;
          let hopPx = 0;
          if (!mc.dragging && !mc.stackedOn && !mc.leap) {
            if (inPassHop) { const rem = mc.passHopUntilTick - tickIdx; hopPx = rem === 2 || rem === 3 ? -4 : -2; }
            else if (inBump) hopPx = -2;
            else if (moving) hopPx = (isTrick ? (tc === 1 || tc === 2 ? -1 : 0) : (tickIdx + idx * 3) % 14 === 0 ? -1 : 0) * 2;
          }
          const actPos = !mc.dragging && !mc.stackedOn && !mc.leap ? miniActPose(mc, sprite, anim) : null;
          const targetSprite = actPos ? actPos.sprite : sprite, targetMirror = actPos ? !!actPos.mirror : !!(moving && mc.dir < 0);
          const targetTy = actPos ? actPos.hopPx : hopPx, mcDirect = syncDirectMotionDomAttr(mc, mc.canvas);
          let targetX, targetY;
          if (mc.stackedOn && !mc.dragging) {
            targetX = snapCoord(entCx(getTowerRoot(mc.id) || mc) - 32, mcDirect);
            targetY = snapCoord(footYOf(mc) + (yieldMode === 'peek' ? PEEK_Y : 0), mcDirect);
            mc.px = targetX; mc.lastX = round(targetX);
          } else if (actPos) {
            targetX = actPos.x; targetY = actPos.y;
            if (actPos.y === 0) mc.px = mc.lastX = clamp(actPos.x, crabMinX, crabMaxPx);
          } else {
            const rawX = mc.dragging ? mc.px : clamp(moving ? mc.px : (mc.px ?? mc.x), crabMinX, crabMaxPx);
            targetX = snapCoord(rawX, mcDirect);
            targetY = snapCoord((mc.y || 0) + (yieldMode === 'peek' && !mc.dragging && !mc.stackedOn && !mc.leap ? MINI_PEEK_Y : 0), mcDirect);
            mc.lastX = round(targetX);
          }
          const mz = miniZ(mc);
          if (!mc.canvas) return;
          const mKey = `${computeLayersFrameIdx([targetSprite])}|${targetMirror ? 1 : 0}|${targetTy}|${mc.canvas.width}`;
          if (mc.lastFrameKey !== mKey) {
            mc.lastFrameKey = mKey;
            renderPixelLayers(mc.canvas, dpr, 2, 5, 2, PALETTES[mc.id], [targetSprite], { ctx: mc._ctx, mirror: targetMirror, tyPx: targetTy });
          }
          applyMiniTransform(mc, targetX, targetY, mz, mc.dragging || mc.ballisticActive ? mc.rot : 0);
        });
      } else {
        miniCrabs.forEach((mc) => { mc.act = mc.stackedOn = null; mc.dragging = mc.ballisticActive = false; mc.rot = mc.y = 0; });
        syncMascotDragRootAttr();
      }
      const draggingMain = mains.find((a) => a.dragging);
      if (movedAny || draggingMain || hasStack || miniPileEnabled || mains.some((a) => a.leap || a.ballisticActive)) {
        enforceGroundSeparation(draggingMain ? draggingMain.id : (miniCrabs.find((m) => m.dragging) || {}).id || null);
      }
      for (const a of mains) applyActorTransform(a, now);
      if (miniPileEnabled) {
        const miniPeekY = yieldMode === 'peek' ? MINI_PEEK_Y : 0;
        for (const mc of miniCrabs) {
          if (!mc.dragging && !mc.ballisticActive && !mc.stackedOn && !mc.act && !mc.leap && mc.y === 0) {
            syncDirectMotionDomAttr(mc, mc.canvas);
            applyMiniTransform(mc, round(mc.px), miniPeekY, null, 0);
          }
        }
      }
      if (chromaSparks.length || !fxCanvasCleared) stepAndPaintChromaFx();
    };

    const startClip = (actor, pose, durationMs, opts = {}) => {
      const now = nowMs();
      actor.overridePose = pose;
      actor.overrideUntil = now + durationMs;
      actor.overrideRot = opts.rot || 0;
      actor.mirror = !!opts.mirror;
      actor.faceDir = opts.face || null;
      actor.clipParam = opts.param ?? null;
      actor.clipStartTick = tickIdx;
      if (opts.sym) {
        actor.sym = opts.sym;
        actor.symUntil = now + (opts.symDurationMs || durationMs);
      }
      if (opts.patrolDir) actor.patrolDir = opts.patrolDir;
    };

    // 统一清理角色瞬态姿态/物理状态，根治交叉打断导致的残余旋转/镜像/序列卡死
    const rstEnt = (ent, opts = {}) => {
      if (!ent) return;
      if (!opts.keepFly) ent.flying += 1;
      if (!opts.keepBallistic) ent.ballisticActive = false;
      ent.leap = null;
      if (!opts.keepVel) ent.vx = ent.vy = 0;
      ent.rot = 0;
      if (isMiniEnt(ent)) { if (!opts.keepAct) ent.act = null; return; }
      if (!opts.keepPose) { ent.overridePose = null; ent.overrideUntil = 0; }
      ent.typeWriteUntil = 0;
      ent.overrideRot = ent.balRot = 0;
      if (!opts.keepMirror) ent.mirror = false;
      ent.faceDir = ent.clipParam = null;
      if (!opts.keepSeq) ent.seq = ent.seqThen = null;
    };

    // 减少动态开启：中止抛掷/巡逻/序列与星屑，回到静态待机
    function freezeMotion() {
      chromaSparks.length = 0;
      releaseFxCanvas();
      for (const a of activeMainActors()) {
        const keepPose = a.overridePose && a.overridePose !== 'walk' && a.overridePose !== 'dangle';
        rstEnt(a, { keepPose });
        a.passBoostUntil = 0;
        if (!a.stackedOn) a.y = 0;
      }
      miniCrabs.forEach((mc) => {
        rstEnt(mc, { keepAct: Boolean(mc.act && mc.act.type === 'wave') });
        mc.bumpUntilTick = -1;
        mc.passHopUntilTick = -1;
        mc.cooldownTick = -1;
        if (!mc.stackedOn) {
          mc.y = 0;
          mc.px = mc.x;
          mc.lastX = mc.x;
        }
      });
      for (const a of activeMainActors()) {
        if (a.overridePose === 'carry') a.overrideUntil = 0;
      }
      resetHomePositions(false);
    }

    const toggleChromaResonance = (now, targetCat = null) => {
      prismaticCoat = !prismaticCoat;
      writeChromaSaved(prismaticCoat);
      const cat = targetCat || actors.cat || activeMainActors().find((a) => a.kind === 'cat') || leaderActor();
      if (!cat) return;
      rstEnt(cat);
      const catCx = entCx(cat);
      const catFootY = footYOf(cat);
      if (prismaticCoat) {
        spawnChromaBurst(catCx, catFootY - 18, 12, false);
        playSeq(cat, hopSteps('spinHop'));
        cat.sym = 'spark';
        cat.symUntil = now + 1500;
        recordInteraction('chromaAwaken', cat.id, now);
      } else {
        spawnChromaBurst(catCx, catFootY - 16, 6, true);
        startClip(cat, 'groom', 800, { sym: 'note' });
        recordInteraction('chromaRest', cat.id, now);
      }
    };

    const isActorSleepingPose = (a, now = nowMs()) => {
      if (!a || isMiniEnt(a)) return false;
      if (dozing) return true;
      const w = isWorkingActor(a);
      return !w && now >= (a.awakeUntil || 0) && (streaming || ((a.kind === 'cat' || a.kind === 'whale') && floor(now / 9000) % 2 === 1));
    };
    const triggerPoke = (actor, fromPointer) => {
      if (!actor) return;
      const now = nowMs(), woke = Boolean(actor._wokeOnDown || isActorSleepingPose(actor, now));
      actor._wokeOnDown = false;
      if (dozing && !isHostSleeping() && !isDocHidden()) { dozing = false; dAt = 0; lastActivityAt = now; }
      if (woke) actor.awakeUntil = now + 20000;
      markActivity();
      if (fromPointer && woke) {
        actor.flying += 1; actor.seq = null; actor.pokeCount = 0; actor.lastPokeAt = now;
        startClip(actor, 'sulk', 1100, { mirror: true, sym: 'vein' });
        recordInteraction('sleepWakeGrumpy', actor.id, now);
        renderAllFrames(now);
        return;
      }

      if (actor.kind === 'cat') {
        const towerLen = getTowerMembers(actor.id).length;
        if (towerLen >= 2 && (prismaticCoat || (chromaGates.tuned && chromaGates.forged))) {
          while (chromaTapTimes.length && now - chromaTapTimes[0] > 2600) chromaTapTimes.shift();
          chromaTapTimes.push(now);
          if (chromaTapTimes.length >= 4) {
            chromaTapTimes.length = 0;
            actor.pokeCount = 0;
            toggleChromaResonance(now, actor);
            renderAllFrames(now);
            return;
          }
          startClip(actor, 'happy', 550, { sym: 'spark' });
          renderAllFrames(now);
          return;
        }
      }

      if (now - actor.lastPokeAt > 4500) actor.pokeCount = 0;
      actor.pokeCount += 1;
      actor.lastPokeAt = now;
      const inTower = getTowerMembers(actor.id).length >= 2;

      if (actor.pokeCount === 1) {
        const firstPose =
          actor.kind === 'cat' && random() < 0.45
            ? 'groom'
            : actor.kind === 'dragon' && random() < 0.55
              ? 'dragonFlame'
              : actor.kind === 'whale' && random() < 0.55
                ? 'whaleSpout'
                : 'happy';
        startClip(actor, firstPose, firstPose === 'dragonFlame' || firstPose === 'whaleSpout' ? 1400 : 750, { sym: 'spark' });
        if (fromPointer && !inTower) startBallistic(actor, 0, -4.4, { anticipate: true });
      } else if (actor.pokeCount === 2) {
        // 作废第 1 击可能挂起的 200ms 延迟弹射，防止 jiggle 被滞后弹飞打断
        actor.flying += 1;
        actor.seq = null;
        startClip(actor, 'jiggle', 950, { sym: 'note' });
      } else if (actor.pokeCount === 3) {
        actor.flying += 1;
        startClip(actor, 'tilt', 1100, { rot: -9, sym: 'q' });
      } else if (actor.pokeCount === 4) {
        startClip(actor, 'wow', 950, { sym: 'bang' });
        if (fromPointer && !inTower) startBallistic(actor, 0, -3.2, { anticipate: true });
      } else {
        actor.flying += 1;
        actor.pokeCount = 0;
        startClip(actor, 'sulk', 3200, { mirror: true, sym: 'vein' });
      }
      renderAllFrames(now);
    };

    // ── 紧凑时间轴剧本表驱动：日常剧场 + 彩蛋 + 合演（Batch 2 Slash 剧场复用此执行器）──
    const DAILY_BASE = 'letter,plant,butterfly,walk'.split(',');
    const DAILY_POOL = {
      clawd: [...'polish,eat,stretch,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      cat: [...'groom,eatFish,chaseDot,catStretch,yawnStretch'.split(','), ...DAILY_BASE],
      dragon: [...'dragonFlame,polish,eat,stretch,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      whale: [...'whaleSpout,eatFish,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
    };
    const DAILY_WEIGHTS = { wave: 1.3, yawn: 0.6, yawnStretch: 1.1, dragonFlame: 2.2, whaleSpout: 2.2 };
    const NIGHT_BOOST = new Set(['yawn', 'yawnStretch', 'stretch', 'catStretch']);
    const CLIP_MS = { wave: 1500, yawn: 1300, yawnStretch: 2200, dragonFlame: 2400, whaleSpout: 2400 };
    const isLateNight = () => {
      const h = new Date().getHours();
      return h >= 23 || h < 5;
    };
    const pickDaily = (pool) => {
      const night = isLateNight();
      const ws = pool.map((k) => (DAILY_WEIGHTS[k] ?? 1) * (night && NIGHT_BOOST.has(k) ? 3 : 1));
      let r = random() * ws.reduce((s, w) => s + w, 0);
      for (let i = 0; i < pool.length; i++) {
        r -= ws[i];
        if (r < 0) return pool[i];
      }
      return pool[pool.length - 1];
    };
    const EGGS = ['onFire', 'cheerSticks', 'rickroll', 'siren'];
    const DUETS = [['chatGreet', 0.4], ['lookNod', 0.25], ['catRub', 0.2], ['readAlong', 0.15]];
    const pickDuet = () => {
      let r = random();
      for (const [k, w] of DUETS) if ((r -= w) < 0) return k;
      return 'chatGreet';
    };

    const stageBusy = () =>
      streaming ||
      hasError ||
      yieldMode !== 'none' ||
      activeMainActors().some((a) => a.dragging || a.stackedOn) ||
      miniCrabs.some((m) => m.dragging || m.stackedOn);

    let duetSerial = 0;
    const THEATER_SCRIPTS = {
      lookNod: (ctx) => {
        const mains = ctx.mains;
        const steps = [];
        for (let i = 0; i < mains.length; i += 2) {
          const a = mains[i];
          const b = mains[i + 1];
          if (b) {
            const f = faceToward(a, b);
            steps.push([0, a.id, 'lookNod', 2000, { face: f, param: 5 }]);
            steps.push([0, b.id, 'lookNod', 2000, { face: f === 'right' ? 'left' : 'right', param: 9 }]);
          } else {
            steps.push([0, a.id, 'lookNod', 2000, { face: 'left', param: 5 }]);
          }
        }
        return { dur: 2500, steps };
      },
      readAlong: (ctx) => ({
        dur: 2500,
        steps: ctx.mains.map((a, idx) => [0, a.id, 'readAlong', 1600, idx % 2 === 0 ? { sym: 'note' } : {}]),
      }),
      chatGreet: (ctx) => ({
        dur: 2500,
        steps: [
          ...ctx.mains.map((a) =>
            a.kind === 'dragon'
              ? [0, a.id, 'dragonFlame', 2200, { sym: 'spark' }]
              : a.kind === 'whale'
                ? [0, a.id, 'whaleSpout', 2200, { sym: 'heart' }]
                : a.kind === 'cat'
                  ? [0, a.id, 'chatGreet', 2400, { mirror: true, sym: 'note' }]
                  : [0, a.id, 'chatGreet', 2400, { sym: 'heart' }]
          ),
          [0, 'crabsWave'],
        ],
      }),
      catRub: (ctx) => {
        const cat = ctx.mains.find((a) => a.kind === 'cat');
        const buddy = ctx.mains.find((a) => a !== cat && a.kind === 'clawd') || ctx.mains.find((a) => a !== cat);
        if (!cat || !buddy) return THEATER_SCRIPTS.chatGreet(ctx);
        const dir = buddy.x < cat.x ? -1 : 1;
        const wt = min(16, round(max(0, abs(buddy.x - cat.x) - 46) / 1.4));
        const wm = wt * TICK;
        const steps = [];
        if (wt >= 2) steps.push([0, cat.id, 'walk', wm, { patrolDir: dir }]);
        steps.push([wm, cat.id, 'groom', 1600, { mirror: dir < 0 }]);
        steps.push([wm + 400, buddy.id, 'pet', 1300, { sym: 'heart' }]);
        if (wt >= 2) steps.push([wm + 1700, cat.id, 'walk', wm, { patrolDir: -dir }]);
        steps.push([wm * 2 + 1800, 'resetHome']);
        return { dur: wm * 2 + 2000, steps };
      },
    };

    const runDuet = (name) => {
      const now = nowMs();
      const mains = activeMainActors();
      if (!mains.length) {
        if (miniPileEnabled) { crabsWave(); renderAllFrames(now); }
        return;
      }
      const specFn = THEATER_SCRIPTS[name] || THEATER_SCRIPTS.chatGreet;
      const spec = specFn({ mains, now });
      const serial = (duetSerial += 1);
      duetUntil = now + (spec.dur || 2500);
      const alive = () => serial === duetSerial && !disposed && !stageBusy() && !reducedMotion && !isHostSleeping() && !isWindowBlurred();
      const exec = (step) => {
        const [, who, pose, dur, opts] = step;
        if (who === 'crabsWave') crabsWave();
        else if (who === 'resetHome') resetHomePositions(false);
        else if (isFn(who)) who();
        else if (hasOwn(actors, who) && actors[who]) startClip(actors[who], pose, dur, opts || {});
      };
      for (const st of spec.steps) {
        if (!st[0]) exec(st);
        else later(st[0], () => { if (alive()) { exec(st); renderAllFrames(); } });
      }
      renderAllFrames(now);
    };

    const canTheater = () => !disposed && !dozing && !parked && !isHostDetached() && !isDocHidden() && !isHostSleeping() && !isWindowBlurred() && !isPpOpen();
    const pickNextTheater = () => {
      if (disposed || isHostDetached() || parked) { theaterTimer = 0; return; }
      if (!stageBusy() && !reducedMotion && canTheater()) {
        const now = nowMs();
        const mains = activeMainActors();
        const allIdle = mains.every((a) => !a.overridePose || now >= a.overrideUntil);
        const crabBusy = miniCrabs.some((mc) => mc.act);

        if (!mains.length) {
          if (miniPileEnabled && !crabBusy && random() < 0.35) {
            crabsWave();
            renderAllFrames(now);
          }
        } else if (miniPileEnabled && allIdle && !crabBusy && random() < 0.18) {
          const r = random();
          if (r < 0.4 ? runCrabChase(false) : r < 0.8 ? runCrabRide(false) : (crabsWave(), true)) renderAllFrames(now);
        } else if (allIdle && random() < 0.3) {
          runDuet(pickDuet());
        } else {
          const target = mains[theaterCursor % mains.length];
          theaterCursor += 1;
          if (!target.overridePose || now >= target.overrideUntil) {
            if (random() < 0.06) {
              startClip(target, EGGS[floor(random() * EGGS.length)], 3800);
            } else {
              const clip = pickDaily(DAILY_POOL[target.kind] || DAILY_POOL.clawd);
              startClip(target, clip, CLIP_MS[clip] || 3600, { patrolDir: random() < 0.5 ? -1 : 1 });
              if (clip === 'walk') {
                const walker = target;
                const backOk = () => !stageBusy() && !reducedMotion && actors[walker.id] === walker && !walker.seq && walker.y === 0 && !isHostSleeping();
                later(3700, () => { if (backOk()) startClip(walker, 'walk', 3600, { patrolDir: -walker.patrolDir }); });
                later(7400, () => { if (backOk()) resetHomePositions(true); });
              }
            }
            renderAllFrames(now);
          }
        }
      }
      theaterTimer = canTheater() ? setTimeout(pickNextTheater, 4600 + round(random() * 2600)) : 0;
    };
    const scheduleTheater = (delayMs) => {
      clearTimeout(theaterTimer);
      theaterTimer = canTheater() ? setTimeout(pickNextTheater, delayMs ?? 4600 + round(random() * 2600)) : 0;
    };
    scheduleTheater(3800);

    const trySnapOntoTower = (mover, now = nowMs()) => {
      if (!mover || mover.dragging) return false;
      const moverChain = getTowerMembers(mover.id), maxDepth = maxTowerDepthAllowed(), moverCx = entCx(mover), moverFootY = mover.y || 0, seenRoots = new Set(moverChain);
      for (const cand of allActiveEnts()) {
        const root = getTowerRoot(cand.id);
        if (!root || seenRoots.has(root.id)) continue;
        seenRoots.add(root.id);
        if (root.dragging || root.ballisticActive || root.leap || (root.y || 0) < -4) continue;
        if (!isMiniEnt(root) && now < root.overrideUntil && ['onFire', 'siren', 'spinHop'].includes(root.overridePose)) continue;
        const baseChain = getTowerMembers(root.id);
        if (baseChain.length + moverChain.length > maxDepth) continue;
        const top = getEnt(baseChain[baseChain.length - 1]);
        if (!top || top.dragging || top.ballisticActive || top.leap || ((top.y || 0) < -2 && !top.stackedOn)) continue;
        const perchY = footYOf(top) - mountStepH(top.id, mover);
        if (abs(moverCx - entCx(top)) <= 28 && moverFootY >= perchY - 24 && moverFootY <= perchY + 20) {
          rstEnt(mover, { keepFly: true });
          mover.stackedOn = top.id; mover.y = mover.perchUntil = 0;
          if (!isMiniEnt(mover)) { mover.overridePose = 'happy'; mover.overrideUntil = now + 950; mover.sym = 'heart'; mover.symUntil = now + 1100; playSeq(mover, [['happy', 1, 2, -1]]); }
          syncStack(); renderAllFrames(now); return true;
        }
      }
      return false;
    };
    const startGravitySettle = (subRoot, targetHolderId) => {
      if (!subRoot) return;
      const subLen = getTowerMembers(subRoot.id).length;
      const landSettle = (holder, playAnim) => {
        subRoot.ballisticActive = false; subRoot.vx = subRoot.vy = subRoot.rot = subRoot.y = 0;
        if (holder) {
          subRoot.stackedOn = holder.id;
          if (playAnim && !isMiniEnt(subRoot)) playSeq(subRoot, [['idle', 1, 2, -1]]);
          syncStack();
        } else {
          subRoot.stackedOn = null;
          if (playAnim && !isMiniEnt(subRoot)) playSeq(subRoot, landingSteps(1));
          enforceGroundSeparation();
        }
      };
      if (reducedMotion) {
        subRoot.flying += 1;
        const holder = targetHolderId ? getEnt(targetHolderId) : null;
        landSettle(holder && !holder.dragging && getTowerMembers(holder.id).length + subLen <= maxTowerDepthAllowed() ? holder : null, false);
        renderAllFrames(); return;
      }
      const settleId = (subRoot.flying += 1);
      subRoot.ballisticActive = true;
      syncDirectMotionDomAttr(subRoot, isMiniEnt(subRoot) ? subRoot.canvas : subRoot.el);
      let vy = 0.65, prev = nowMs();
      const step = (now) => {
        if (disposed || settleId !== subRoot.flying || subRoot.dragging) { if (disposed || subRoot.dragging) subRoot.ballisticActive = false; return; }
        const k = max(0.5, min(2.5, (now - prev) / 16.6667)); prev = now;
        let holder = targetHolderId ? getEnt(targetHolderId) : null;
        if (holder && (holder.dragging || getTowerMembers(holder.id).includes(subRoot.id) || getTowerMembers(holder.id).length + subLen > maxTowerDepthAllowed())) holder = null;
        const goalY = holder ? footYOf(holder) - mountStepH(holder.id, subRoot) : 0;
        if (isDocHidden() || isHostSleeping() || parked) { landSettle(holder, false); syncTower(subRoot, now); reclaimStageVram(); return; }
        if (holder) { const curCx = entCx(subRoot); setCx(subRoot, curCx + (entCx(holder) - curCx) * min(1, 0.35 * k)); }
        vy = min(14, vy + 0.54 * k); subRoot.y += vy * k; subRoot.vy = vy;
        if (subRoot.y >= goalY) { landSettle(holder, true); syncTower(subRoot, now); renderAllFrames(now); return; }
        syncStack(); syncTower(subRoot, now); rAF(step);
      };
      rAF(step);
    };
    const detachWithGravitySettle = (pulledId) => {
      const pulled = getEnt(pulledId);
      if (!pulled) return;
      const lowerHolderId = pulled.stackedOn || null, upperRider = findDirectRider(pulledId);
      if (upperRider) {
        const riderStartFootY = footYOf(upperRider), riderStartCx = entCx(upperRider);
        upperRider.stackedOn = null; upperRider.perchUntil = 0;
        rstEnt(upperRider, { keepFly: true });
        setCx(upperRider, riderStartCx); upperRider.y = riderStartFootY;
      }
      pulled.stackedOn = null; pulled.perchUntil = 0;
      if (upperRider) startGravitySettle(upperRider, lowerHolderId);
    };
    const dismountRidersSideHop = (baseId) => {
      const chain = getTowerMembers(baseId), idx = chain.indexOf(baseId);
      if (idx < 0 || idx >= chain.length - 1) return false;
      const snapshots = chain.slice(idx + 1).map((id) => getEnt(id)).filter(Boolean).map((r) => ({ r, footY: footYOf(r), cx: entCx(r) }));
      for (const s of snapshots) { s.r.stackedOn = null; s.r.perchUntil = 0; rstEnt(s.r, { keepFly: true }); s.r.y = s.footY; setCx(s.r, s.cx); }
      snapshots.forEach((s, i) => {
        const dir = i % 2 === 0 ? -1 : 1;
        if (reducedMotion) { setCx(s.r, s.cx + dir * (28 + i * 18)); s.r.y = 0; }
        else { const isM = isMiniEnt(s.r); startEntityBallistic(s.r, dir * ((isM ? 2.6 : 2.8) + i * 0.6), (isM ? -3.5 : -3.8) - i * 0.4, { noSnap: true }); }
      });
      if (reducedMotion) { enforceGroundSeparation(); renderAllFrames(); }
      return true;
    };
    const triggerObstacleEncounter = (moverId, obstacleId, forcedAction = null) => {
      const mover = getEnt(moverId), obs = getEnt(obstacleId);
      if (!mover || !obs || mover.id === obs.id) return null;
      const now = nowMs(), obsRoot = getTowerRoot(obs.id) || obs;
      if (obsRoot.id === mover.id) return null;
      const moverCx = entCx(mover), obsCx = entCx(obsRoot), dir = moverCx <= obsCx ? 1 : -1;
      const landCx = obsCx + dir * (entHalfW(obsRoot) + entHalfW(mover) + 12), { minX, maxX } = stageBoundsX(), mHw = entHalfW(mover);
      const canLeap = landCx >= minX + mHw + 2 && landCx <= maxX - mHw - 2, obsTowerLen = getTowerMembers(obsRoot.id).length;
      const canPerch = getTowerMembers(mover.id).length === 1 && obsTowerLen < maxTowerDepthAllowed();
      let action = forcedAction || chooseObstacleAction({ canLeap, canPerch });
      if (action === 'autoPerch' && !canPerch) action = canLeap ? 'leapfrog' : 'greetTurn';
      if (action === 'leapfrog' && !canLeap) action = canPerch ? 'autoPerch' : 'greetTurn';
      if (action === 'leapfrog') {
        const peak = min(62, 26 + max(0, obsTowerLen - 1) * 14);
        rstEnt(mover, { keepFly: true });
        if (reducedMotion) { setCx(mover, landCx); mover.y = 0; enforceGroundSeparation(); }
        else {
          mover.leap = { cx0: moverCx, cx1: landCx, peak, startTick: tickIdx, ticks: 6, landOnto: null };
          if (!isMiniEnt(mover)) { mover.faceDir = dir > 0 ? 'right' : 'left'; mover.sym = 'spark'; mover.symUntil = now + 750; }
        }
      } else if (action === 'autoPerch') {
        const top = getStackTop(obsRoot.id);
        rstEnt(mover, { keepFly: true });
        if (reducedMotion) { mover.stackedOn = top.id; mover.y = 0; mover.perchUntil = now + 7200; syncStack(); }
        else {
          mover.leap = { cx0: moverCx, cx1: entCx(top), peak: max(26, abs(footYOf(top) - mountStepH(top.id, mover)) + 10), startTick: tickIdx, ticks: 5, landOnto: top.id };
          if (!isMiniEnt(obsRoot) && !obsRoot.dragging && !obsRoot.stackedOn) startClip(obsRoot, 'walk', 2800, { patrolDir: dir });
        }
      } else {
        action = 'greetTurn';
        if (isMiniEnt(mover)) { mover.act = null; mover.bumpUntilTick = tickIdx + 6; mover.blinkAt = tickIdx; mover.dir = -dir; setCx(mover, moverCx - dir * 4); }
        else {
          mover.nextBlinkTick = tickIdx; mover.patrolDir = -dir;
          startClip(mover, mover.kind === 'clawd' ? 'wave' : 'tilt', 560, { face: dir > 0 ? 'right' : 'left', sym: 'note', rot: mover.kind === 'cat' ? -8 : 0 });
          later(520, () => { if (!disposed && !stageBusy() && !reducedMotion && !dozing && !mover.dragging && !mover.stackedOn) startClip(mover, 'walk', 2000, { patrolDir: -dir }); });
        }
        if (isMiniEnt(obsRoot)) { obsRoot.bumpUntilTick = tickIdx + 5; obsRoot.blinkAt = tickIdx; }
        else { obsRoot.nextBlinkTick = tickIdx; obsRoot.nodY = PX; obsRoot.nodUntil = now + 180; }
      }
      recordInteraction(action, `${mover.id}->${obsRoot.id}`, now); renderAllFrames(now);
      return action;
    };

    // 统一主宠 + 迷你蟹弹道物理循环
    const launchEntity = (ent, vx0, vy0, bopts = {}) => {
      const mini = isMiniEnt(ent), flightId = (ent.flying += 1);
      const hasReboundTarget = !mini && typeof bopts.reboundTargetX === 'number' && isFin(bopts.reboundTargetX);
      const vLim = mini ? 14 : 18, maxVx = hasReboundTarget ? 64 : vLim;
      let vx = clamp(vx0, -maxVx, maxVx), vy = clamp(vy0, -vLim, vLim), bounces = 0, scattered = false;
      rstEnt(ent, { keepFly: true, keepVel: true, keepBallistic: true });
      ent.ballisticActive = true;
      if (!mini) { ent.reboundNoBump = !!bopts.reboundNoBump; ent.overridePose = 'dangle'; ent.overrideUntil = nowMs() + 3000; }
      syncDirectMotionDomAttr(ent, mini ? ent.canvas : ent.el);
      let prev = nowMs();
      const step = (now) => {
        if (disposed || flightId !== ent.flying || ent.dragging) { if (disposed || ent.dragging) ent.ballisticActive = false; return; }
        if (isDocHidden() || isHostSleeping() || parked) {
          if (hasReboundTarget) {
            const { minAx, maxAx } = actorBoundsX();
            ent.x = clamp(bopts.reboundTargetX, minAx, maxAx);
          }
          if (!mini) ent.reboundNoBump = false;
          rstEnt(ent, { keepFly: true }); ent.y = 0; enforceGroundSeparation();
          if (!mini) applyActorTransform(ent, now); else syncTower(ent, now);
          reclaimStageVram();
          return;
        }
        const k = max(0.5, min(2.5, (now - prev) / 16.6667)); prev = now;
        vy += (mini ? 0.46 : 0.44) * k;
        const drag = Math.pow(mini ? 0.985 : 0.988, k); vx *= drag; vy *= drag;
        const { minAx: mainMinX, maxAx: mainMaxX } = actorBoundsX();
        if (mini) {
          const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent);
          let cx = entCx(ent) + vx * k;
          if (cx < minX + hw) { cx = minX + hw; vx = -0.45 * vx; }
          else if (cx > maxX - hw) { cx = maxX - hw; vx = -0.45 * vx; }
          setCx(ent, cx); ent.y = max(-180, (ent.y || 0) + vy * k);
        } else {
          ent.x += vx * k; ent.y += vy * k;
          if (hasReboundTarget) {
            const targetX = clamp(bopts.reboundTargetX, mainMinX, mainMaxX);
            if ((vx >= 0 && ent.x > targetX) || (vx < 0 && ent.x < targetX)) { ent.x = targetX; vx = 0; }
          }
          if (ent.x < mainMinX) { ent.x = mainMinX; vx = -0.45 * vx; }
          else if (ent.x > mainMaxX) { ent.x = mainMaxX; vx = -0.45 * vx; }
          if (ent.y < -180) { ent.y = -180; vy = -0.45 * vy; }
        }
        ent.vx = vx; ent.vy = vy;
        if (!bopts.noSnap && vy >= 0 && trySnapOntoTower(ent, now)) return;
        if (!mini && !bopts.reboundNoBump) {
          for (const other of activeMainActors()) {
            if (other === ent) continue;
            if (!other.reboundNoBump && !other.dragging && !other.stackedOn && !ent.stackedOn && abs(ent.x - other.x) < 42 && abs(ent.y - other.y) < 22 && ((ent.x < other.x && vx > 0.35) || (ent.x >= other.x && vx < -0.35)) && canTriggerPair('ballistic', now, 650)) {
              const sign = ent.x < other.x ? -1 : 1, incomingVx = vx;
              ent.x = clampActorX(other.x + sign * 42);
              vx = -incomingVx * 0.46; if (abs(vx) < 1.6) vx = sign * 1.8;
              ent.sym = 'sweat'; ent.symUntil = now + 750;
              startClip(other, 'wow', 800, { sym: 'bang', face: sign < 0 ? 'left' : 'right' });
              startEntityBallistic(other, clamp(incomingVx * 0.62 || -sign * 2.6, -7.2, 7.2), -2.7);
              recordInteraction('ballisticBump', `${ent.id}->${other.id}`, now);
              renderAllFrames(now);
              break;
            }
          }
        }
        if (ent.y >= 0) {
          ent.y = 0;
          if (!mini && !scattered) { scattered = true; scatterCrabsNear(ent.x + 48); }
          if (abs(vy) > (mini ? 2.6 : 2.4) && bounces < (mini ? 1 : 2)) {
            vy = -vy * (mini ? 0.32 : 0.36); vx *= mini ? 0.78 : 0.82; bounces += 1;
            if (!mini) playSeq(ent, [['flat', 1, 2, 0]]);
          } else {
            const impact = abs(vy);
            if (hasReboundTarget) ent.x = clamp(bopts.reboundTargetX, mainMinX, mainMaxX);
            if (!mini) ent.reboundNoBump = false;
            rstEnt(ent, { keepFly: true });
            if (!mini) {
              const steps = landingSteps(impact > 1.2 || bounces > 0 ? 2 : 1);
              playSeq(ent, steps);
              if (ent.throws >= 3) { ent.throws = 0; startClip(ent, 'angry', 1400 + seqTotalMs(steps), { sym: 'vein' }); }
            }
            enforceGroundSeparation();
            if (!mini) applyActorTransform(ent, now); else syncTower(ent, now);
            renderAllFrames(now);
            return;
          }
        }
        ent.rot = clamp(-vx * 0.65, -14, 14); ent.vx = vx; ent.vy = vy;
        syncStack();
        if (mini) syncTower(ent, now);
        else { applyActorTransform(ent, now); if (resolvePoseFor(ent, now) !== ent.lastRender.poseKey) renderAllFrames(now); }
        rAF(step);
      };
      rAF(step);
    };
    const startEntityBallistic = (ent, vx0, vy0, bopts = {}) => {
      if (!ent) return;
      const mini = isMiniEnt(ent);
      if (!mini && Math.hypot(vx0, vy0) > 2.2) dismountRidersSideHop(ent.id);
      if (reducedMotion) {
        rstEnt(ent, { keepPose: !mini && ent.overridePose !== 'dangle' });
        if (!mini && typeof bopts.reboundTargetX === 'number' && isFin(bopts.reboundTargetX)) ent.x = clampActorX(bopts.reboundTargetX);
        if (bopts.noSnap || !trySnapOntoTower(ent, nowMs())) {
          ent.y = 0; enforceGroundSeparation();
          if (!mini) applyActorTransform(ent); else syncTower(ent);
          renderAllFrames();
        }
        return;
      }
      if (!mini && bopts.anticipate && ent.y === 0 && !ent.stackedOn) {
        const prepId = (ent.flying += 1);
        ent.ballisticActive = false;
        playSeq(ent, [['squash', 2, 2, -1]]);
        later(TICK * 2, () => { if (ent.flying === prepId && !ent.dragging) launchEntity(ent, vx0, vy0, bopts); });
        return;
      }
      launchEntity(ent, vx0, vy0, bopts);
    };
    const startBallistic = startEntityBallistic, startMiniBallistic = startEntityBallistic;

    const dragReleaseHooks = [];
    let dragRafPending = false, dragRafId = 0, typeRaf = 0;
    const schedTypeRender = () => { if (!disposed && !typeRaf) typeRaf = rAF(() => { typeRaf = 0; if (!disposed) renderAllFrames(); }); };
    const cAF =
      (win && isFn(win.cancelAnimationFrame) && win.cancelAnimationFrame.bind(win)) ||
      (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : null);
    const scheduleDragRender = () => {
      if (dragRafPending || disposed) return;
      dragRafPending = true;
      dragRafId = rAF((frameNow) => {
        dragRafId = 0;
        dragRafPending = false;
        if (!disposed) renderAllFrames(frameNow);
      });
    };

    // ── 投喂彩蛋（右键=甜甜圈 / Alt+左键=热咖啡）：立即消气清 pokeCount 并解除 sulk ──
    const feedActor = (actor, item = 'donut') => {
      if (!actor || isMiniEnt(actor) || disposed) return false;
      const now = nowMs();
      markActivity();
      actor.pokeCount = 0;
      actor.lastPokeAt = 0;
      if (actor.overridePose === 'sulk' || actor.overridePose === 'angry') {
        rstEnt(actor);
      }
      const pose = item === 'coffee' ? 'feedCoffee' : 'feedDonut';
      startClip(actor, pose, 2200, { sym: 'heart' });
      recordInteraction(pose, actor.id, now);
      renderAllFrames(now);
      return true;
    };

    // 统一主宠 + 迷你蟹指针拖拽绑定（主宠附带右键甜甜圈 & Alt+左键热咖啡投喂）
    const bindEntityPointer = (ent) => {
      const mini = isMiniEnt(ent), domNode = mini ? ent.canvas : ent.el, dragThreshold = mini ? 2.5 : 7;
      let downX = 0, downY = 0, startX = 0, startY = 0, cachedA = 720, cachedB = 680;
      let lastMoveX = 0, lastMoveY = 0, lastMoveT = 0, moved = false, petTimer = 0, petTriggered = false;
      const onDown = (evt) => {
        if (yieldMode === 'peek' || evt.button !== 0 || (mini && !miniPileEnabled)) return;
        evt.preventDefault(); evt.stopPropagation();
        if (!mini && evt.altKey) { feedActor(ent, 'coffee'); return; }
        try { ent.el.setPointerCapture?.(evt.pointerId); } catch {}
        const downNow = nowMs();
        if (ent.glideUntil && downNow < ent.glideUntil) {
          ent.glideSeq = (ent.glideSeq || 0) + 1; ent.glideUntil = 0;
          try {
            const er = ent.el?.getBoundingClientRect?.(), hr = hostEl?.getBoundingClientRect?.();
            if (er && hr && isFin(er.left) && isFin(hr.left) && ((isFin(er.width) && er.width > 0) || (isFin(er.right) && er.right > er.left))) {
              if (mini) setCx(ent, er.left - hr.left + 20);
              else ent.x = clampActorX(er.left - hr.left);
            }
          } catch {}
          if (mini) { if (ent.el?.style) ent.el.style.transition = ''; }
          else {
            for (const cid of getTowerMembers(ent.id)) {
              const member = getEnt(cid);
              if (!member) continue;
              member.glideSeq = (member.glideSeq || 0) + 1; member.glideUntil = 0;
              if (member.el?.style) member.el.style.transition = '';
            }
            syncTower(ent);
          }
        }
        if (!mini) ent.reboundNoBump = false;
        if (mini) {
          const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent);
          cachedA = minX + hw; cachedB = maxX - hw; startX = entCx(ent);
        } else { cachedA = readStageWidth(); startX = ent.x; }
        downX = lastMoveX = evt.clientX; downY = lastMoveY = evt.clientY;
        startY = ent.stackedOn ? footYOf(ent) : ent.y || 0;
        lastMoveT = downNow; moved = petTriggered = false;
        if (!mini) {
          ent._wokeOnDown = isActorSleepingPose(ent, downNow);
          if (ent._wokeOnDown) ent.awakeUntil = downNow + 20000;
          if (dozing && !isHostSleeping() && !isDocHidden()) {
            dozing = false;
            dAt = 0;
            lastActivityAt = downNow;
          }
        }
        markActivity(); rstEnt(ent);
        if (!mini) {
          clearTimeout(petTimer);
          petTimer = setTimeout(() => { if (!moved && !disposed) { petTriggered = true; startClip(ent, 'pet', 1100, { sym: 'heart' }); renderAllFrames(); } }, 360);
        }
      };
      const onMove = (evt) => {
        if (lastMoveT === 0) return;
        const dxTotal = evt.clientX - downX, dyTotal = evt.clientY - downY;
        let justStarted = false;
        if (!moved && Math.hypot(dxTotal, dyTotal) > dragThreshold) {
          moved = justStarted = true; clearTimeout(petTimer); detachWithGravitySettle(ent.id);
          if (!mini) { ent.sideEdgeSnap = false; ent.sidePushOriginX = null; ent.sideEdgeDirectUntil = 0; }
          ent.ballisticActive = false; ent.dragging = true;
          syncDirectMotionDomAttr(ent, domNode); syncMascotDragRootAttr();
        }
        if (!moved) return;
        evt.stopPropagation?.();
        const now = nowMs(), dt = max(4, now - lastMoveT);
        ent.vx = ent.vx * 0.4 + (((evt.clientX - lastMoveX) / dt) * 16) * 0.6;
        ent.vy = ent.vy * 0.4 + (((evt.clientY - lastMoveY) / dt) * 16) * 0.6;
        ent.rot = clamp(-ent.vx * 0.7, -14, 14);
        lastMoveX = evt.clientX; lastMoveY = evt.clientY; lastMoveT = now;
        const nextY = clamp(startY + dyTotal, -180, 0);
        if (mini) {
          const nextPx = clamp(startX + dxTotal, cachedA, cachedB) - 32;
          ent.px = nextPx; ent.lastX = round(nextPx); ent.y = nextY;
          applyMiniTransform(ent, snapCoord(nextPx, true), snapCoord(nextY, true), '39', ent.rot);
        } else {
          const { minAx, maxAx } = actorBoundsX(cachedA);
          ent.x = clamp(startX + dxTotal, minAx, maxAx); ent.y = nextY;
          applyActorTransform(ent, now);
        }
        if (justStarted) renderAllFrames(now); else scheduleDragRender();
        if (!mini && !reducedMotion && ent.dragging && ent.y > -22) {
          for (const other of activeMainActors()) {
            if (other === ent || other.dragging || other.stackedOn || other.y !== 0 || abs(ent.x - other.x) >= 38) continue;
            if (abs(ent.vx) >= 2.0 && canTriggerPair('dragBump', now, 750)) {
              const pushDir = ent.vx >= 0 ? 1 : -1;
              startClip(other, 'wow', 750, { sym: 'bang', face: pushDir > 0 ? 'left' : 'right' });
              startEntityBallistic(other, pushDir * min(5.2, abs(ent.vx) * 0.58), -2.5);
              recordInteraction('dragBump', `${ent.id}->${other.id}`, now); scheduleDragRender(); break;
            } else if (abs(ent.vx) < 2.0 && canTriggerPair('dragPass', now, 1400)) {
              gaze(other, ent.x < other.x ? 'left' : 'right', 750, false, 'note'); hop(other, 'wave');
              recordInteraction('dragPass', `${ent.id}->${other.id}`, now); scheduleDragRender(); break;
            }
          }
          if (miniPileEnabled && ent.y > -16 && abs(ent.vx) > 1.4 && canTriggerPair('dragCrab', now, 800) && miniCrabs.some((mc) => !mc.act && !mc.stackedOn && abs(crabHostCenter(mc) - (ent.x + 48)) < 32)) {
            scatterCrabsNear(ent.x + 48); recordInteraction('crabScatter', ent.id, now); scheduleDragRender();
          }
        }
      };
      const onUp = (evt) => {
        if (lastMoveT === 0) return;
        clearTimeout(petTimer); ent.el.releasePointerCapture?.(evt.pointerId);
        const prevMoveT = lastMoveT; lastMoveT = 0;
        if (moved) {
          if (!mini) ent._wokeOnDown = false;
          ent.dragging = false; syncMascotDragRootAttr();
          const pNow = nowMs();
          if (pNow - prevMoveT > 35) ent.vx = ent.vy = 0;
          if (Math.hypot(ent.vx, ent.vy) < 4.5 && trySnapOntoTower(ent, pNow)) { syncDirectMotionDomAttr(ent, domNode); moved = false; return; }
          if (!mini) { const wallNow = Date.now(); if (wallNow - ent.lastThrowAt > 8000) ent.throws = 0; ent.throws += 1; ent.lastThrowAt = wallNow; }
          const mul = mini ? 0.78 : 0.85;
          startEntityBallistic(ent, ent.vx * mul, ent.vy * mul); moved = false; return;
        }
        if (mini) { ent.bumpUntilTick = tickIdx + 6; ent.passHopUntilTick = tickIdx + 4; renderAllFrames(); }
        else if (!petTriggered) triggerPoke(ent, true);
      };
      const cancelDragOnBlur = () => {
        if (lastMoveT === 0 && !ent.dragging) return;
        clearTimeout(petTimer); lastMoveT = 0;
        if (moved || ent.dragging) {
          moved = ent.dragging = ent.ballisticActive = false; ent.vx = ent.vy = ent.rot = 0;
          syncMascotDragRootAttr(); syncDirectMotionDomAttr(ent, domNode);
          if (!disposed) startEntityBallistic(ent, 0, 0, { noSnap: true });
        }
      };
      dragReleaseHooks.push(cancelDragOnBlur);
      const onContextMenu = (evt) => { if (!mini && yieldMode !== 'peek') { evt.preventDefault(); evt.stopPropagation(); feedActor(ent, 'donut'); } };
      const ptrEvs = [['pointerdown', onDown], ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onUp]];
      if (!mini) ptrEvs.push(['contextmenu', onContextMenu]);
      for (const [ev, fn] of ptrEvs) ent.el.addEventListener(ev, fn);
      const unbind = () => {
        clearTimeout(petTimer);
        const idx = dragReleaseHooks.indexOf(cancelDragOnBlur);
        if (idx >= 0) dragReleaseHooks.splice(idx, 1);
        if (ent.el) for (const [ev, fn] of ptrEvs) ent.el.removeEventListener(ev, fn);
      };
      ent._pointerCleanup = unbind; cleanups.push(unbind);
    };

    const unmountActorDom = (a) => {
      if (!a) return;
      a.stackedOn = null;
      for (const e of [...Object.values(actors), ...miniCrabs]) if (e?.stackedOn === a.id) { e.stackedOn = null; e.y = 0; }
      rstEnt(a); a.dragging = false; a.y = 0;
      dropPtrCleanup(a); zeroCv(a.canvas, 1); rmNode(a.el);
      clrDomRef(a);
      if (a.lastRender) a.lastRender.poseKey = null, a.lastRender.cw = a.lastRender.ch = 0;
    };

    const syncRosterActors = () => {
      const nextSpecs = buildRosterSpecs(roster);
      const nextIds = nextSpecs.map((s) => s.id);
      const nextSet = new Set(nextIds);
      let domChanged = false;
      for (const oldId of activeIds) {
        if (!nextSet.has(oldId)) {
          const oldActor = actors[oldId];
          if (oldActor) unmountActorDom(oldActor);
          delete actors[oldId];
          domChanged = true;
        }
      }
      for (const sp of nextSpecs) {
        let a = actors[sp.id];
        if (!a) {
          a = createActorState(sp.id, sp.kind, sp.label, sp.phaseTicks, sp.phaseOff);
          actors[sp.id] = a;
        }
        if (!a.el) {
          createActorDom(a, fxCanvas);
          if (vramReclaimed || isVramSleepState()) zeroCv(a.canvas);
          bindEntityPointer(a);
          domChanged = true;
        }
      }
      activeIds = nextIds;
      quadEnabled = roster.d > 0 || roster.w > 0;
      miniPileEnabled = !!roster.minis;
      syncMiniDom(true);
      mascotSpec = encodeMascotSpec(roster);
      syncMascotDragRootAttr();
      return domChanged;
    };

    for (const a of activeMainActors()) bindEntityPointer(a);
    if (miniPileEnabled) miniCrabs.forEach((mc) => mc.el && bindEntityPointer(mc));

    const hasDozeTransition = (now) =>
      activeMainActors().some((a) => a.overridePose && now < a.overrideUntil);
    const inTrans = () =>
      [...activeMainActors(), ...miniCrabs].some(
        (e) => e.dragging || e.ballisticActive || e.leap || e.y < -0.4 || abs(e.vy) > 0.01
      ) || !!reboundTm;
    const canDrawNow = () => !isVramSleepState() && !isWindowBlurred() && !isPpOpen();
    const syncPwr = () => {
      if (disposed) return;
      if (isHostDetached() || parked || isDocHidden() || isHostSleeping()) { syncHeartbeat(); reclaimStageVram(); return; }
      if (!isAttrB()) { wb = false; if (dozing) { wakeUp(); return; } }
      syncHeartbeat();
      if (!theaterTimer && currentTickMs > 0 && !dozing && !reducedMotion) scheduleTheater();
      if (canDrawNow()) renderAllFrames();
    };
    const onWBlur = () => {
      if (disposed) return;
      wb = true;
      for (let i = 0; i < dragReleaseHooks.length; i++) dragReleaseHooks[i]();
      syncHeartbeat();
    };
    const onWFocus = () => { wb = false; syncPwr(); };
    if (win && isFn(win.addEventListener)) {
      win.addEventListener('blur', onWBlur);
      win.addEventListener('focus', onWFocus);
      cleanups.push(() => { win.removeEventListener?.('blur', onWBlur); win.removeEventListener?.('focus', onWFocus); });
    }
    const HAB_THEME_ATTRS = ['data-ag-cs-theme', 'data-ag-cs-accent', 'data-ag-cs-palette', 'data-ag-cs-light-preset'];
    const rootAttrs = [WB, PM, PP_OPEN, PERF_M, RESIZE_ATTR, IGN_RM, MOT_A, ...HAB_THEME_ATTRS];
    if (doc?.documentElement) {
      let wasResizingAttr = Boolean(doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1');
      const onRootMut = (records) => {
        if (disposed) return;
        const nowResizingAttr = Boolean(doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1');
        const resizeEnded = wasResizingAttr && !nowResizingAttr;
        wasResizingAttr = nowResizingAttr;
        if (resizeEnded) onStageResizeReleased();
        if (Array.isArray(records) && records.some((r) => r && (r.attributeName === IGN_RM || r.attributeName === MOT_A))) onReducedChange(reducedMq);
        if (!Array.isArray(records) || records.some((r) => !r || !r.attributeName || r.attributeName === WB || r.attributeName === PM || r.attributeName === PP_OPEN || r.attributeName === PERF_M)) syncPwr();
        else if (records.some((r) => r && HAB_THEME_ATTRS.includes(r.attributeName)) && canDrawNow()) renderAllFrames();
      };
      const dBus = win && (win.__agDomBus || win.__agPrismDomBus);
      let unBus = null;
      if (dBus?.subscribe) {
        try {
          unBus = dBus.subscribe('dual-mascot-root', onRootMut, {
            priority: 'high', attributes: true, attributeFilter: rootAttrs,
            filter: (m) => m?.type === 'attributes' && m.target === doc.documentElement && rootAttrs.includes(m.attributeName),
            observeOptions: { childList: false, subtree: false, attributes: true, attributeFilter: rootAttrs },
          });
          cleanups.push(unBus);
        } catch { unBus = null; }
      }
      const MO0 = !unBus ? (win?.MutationObserver || (typeof MutationObserver === 'function' ? MutationObserver : null)) : null;
      if (MO0) {
        try {
          const mo = new MO0(onRootMut);
          mo.observe(doc.documentElement, { attributes: true, attributeFilter: rootAttrs });
          cleanups.push(() => mo.disconnect());
        } catch {}
      }
    }

    // ── 生态联动：活动唤醒 / 打盹 / 领衔交接 / 外部事件 notify ───────────────
    const faceToward = (from, to) => (!from || !to || to.x >= from.x ? 'right' : 'left');

    const isQS = (now = nowMs()) => dozing && !stageBusy() && !hasDozeTransition(now) && dAt > 0 && now - dAt >= qMs;
    const isHbPaused = (now = nowMs()) => isHostDetached() || parked || isDocHidden() || isHostSleeping() || isPpOpen() || (isWindowBlurred() && (dozing || !inTrans())) || (reducedMotion && !inTrans()) || (isQS(now) && !inTrans());
    const onHeartbeat = () => {
      if (disposed) return;
      const now = nowMs();
      if (isHbPaused(now)) { syncHeartbeat(now); if (isVramSleepState()) reclaimStageVram(); return; }
      tickIdx += 1; updateBalance(); ecoTick(now); renderAllFrames(now); syncHeartbeat(now);
    };
    function syncHeartbeat(now = nowMs()) {
      let targetMs = TICK;
      if (disposed || isHbPaused(now)) targetMs = 0;
      else if (dozing && !stageBusy() && !hasDozeTransition(now)) targetMs = DOZE_TICK;
      if (targetMs === 0 || dozing || reducedMotion) { clearTimeout(theaterTimer); theaterTimer = 0; }
      else if (!theaterTimer) scheduleTheater();
      if (isVramSleepState()) reclaimStageVram();
      if (targetMs === currentTickMs) return;
      if (tickTimer !== null) { clearInterval(tickTimer); tickTimer = null; }
      currentTickMs = targetMs;
      if (targetMs > 0) { tickTimer = setInterval(onHeartbeat, targetMs); if (tickTimer && isFn(tickTimer.unref)) tickTimer.unref(); }
    }
    function wakeUp() {
      if (!dozing) return;
      dozing = false; dAt = 0; lastActivityAt = nowMs(); syncHeartbeat();
      activeMainActors().forEach((a, i) => {
        const go = () => { if (!dozing && actors[a.id] === a) startClip(a, a.kind === 'whale' ? 'whaleSpout' : 'stretch', a.kind === 'whale' ? 1200 : 1100); };
        if (!i) go(); else later(TICK * 2 * i, go);
      });
      renderAllFrames();
    }
    function markActivity() {
      if (!isAttrB()) wb = false;
      lastActivityAt = nowMs();
      if (dozing && !isHostSleeping() && !isWindowBlurred()) wakeUp(); else syncHeartbeat();
    }
    function startDoze(skipYawn) {
      if (dozing) return;
      dozing = true; dAt = nowMs();
      for (const a of activeMainActors()) { a.awakeUntil = a.typeWriteUntil = 0; if (a.overridePose && a.overridePose !== 'dangle') a.overrideUntil = 0; a.eyeScan = 0; }
      if (!skipYawn) {
        const prePose = isLateNight() ? 'nightSip' : 'yawn', preMs = isLateNight() ? 1800 : 1200;
        activeMainActors().forEach((a, idx) => {
          if (!idx) startClip(a, prePose, preMs); else later(400 * idx, () => { if (dozing) startClip(a, prePose, preMs); });
        });
      }
      const now = nowMs(); renderAllFrames(now); syncHeartbeat(now);
    }

    const bumpSeq = (p) => [['squash', 1, 2, -1, 0], [p, 2, -1, 1, -2], ['idle', 1, 1, -1, 0]];

    // 每拍生态检查：忙碌视为活动；空闲超时则打盹；检测自主散步遇障（撑跳越过 / 搭便车 / 礼貌转身）与伙伴碰撞
    const ecoTick = (now) => {
      if (stageBusy()) {
        lastActivityAt = now;
        if (dozing) wakeUp();
        return;
      }
      if (!dozing && now - lastActivityAt > (isLateNight() ? DOZE_AFTER_NIGHT_MS : DOZE_AFTER_MS)) {
        startDoze(false);
        return;
      }
      if (reducedMotion || dozing || now < duetUntil) return;

      const mains = activeMainActors();
      const freeG = (e) => !e.dragging && !e.ballisticActive && !e.stackedOn && !e.leap && e.y === 0;
      const isWalk = (a) => resolvePoseFor(a, now) === 'walk' && now < a.overrideUntil;
      for (let i = 0; i < mains.length; i++) {
        const a = mains[i];
        if (!freeG(a)) continue;
        const aW = isWalk(a);
        for (let j = i + 1; j < mains.length; j++) {
          const b = mains[j];
          if (!freeG(b)) continue;
          const enc = classifyPairEncounter({
            xA: a.x, yA: a.y, walkingA: aW, dirA: a.patrolDir,
            xB: b.x, yB: b.y, walkingB: isWalk(b), dirB: b.patrolDir,
            contactDist: 46, verticalTol: 22,
          });
          if (enc?.kind === 'bump' && canTriggerPair(`mainWalk:${a.id}:${b.id}`, now, 1200)) {
            a.x = clampActorX(a.x - enc.sign * 5);
            b.x = clampActorX(b.x + enc.sign * 5);
            a.faceDir = enc.sign > 0 ? 'right' : 'left';
            b.faceDir = enc.sign > 0 ? 'left' : 'right';
            a.sym = 'bang'; b.sym = 'spark';
            a.symUntil = b.symUntil = now + 850;
            a.overridePose = b.overridePose = 'idle';
            a.overrideUntil = b.overrideUntil = now + 440;
            playSeq(a, bumpSeq('wow'));
            playSeq(b, bumpSeq('tilt'));
            later(420, () => {
              if (disposed || stageBusy() || reducedMotion || dozing) return;
              startClip(a, 'walk', 2200, { patrolDir: -enc.sign });
              startClip(b, 'walk', 2200, { patrolDir: enc.sign });
            });
            recordInteraction('bump', `${a.id}-${b.id}`, now);
            return;
          }
          if (enc?.kind === 'passBy' && canTriggerPair(`mainPass:${a.id}:${b.id}`, now, 1500)) {
            triggerObstacleEncounter((enc.mover === 'A' ? a : b).id, (enc.mover === 'A' ? b : a).id);
            return;
          }
        }
      }

      // 场景 4 · 散步遇障（主宠与自由迷你蟹相遇时触发撑跳越过 / 自动搭便车 / 驻足眨眼转身）
      if (miniPileEnabled) {
        for (const a of mains) {
          if (!freeG(a)) continue;
          const aWalk = isWalk(a);
          for (const mc of miniCrabs) {
            if (!freeG(mc) || mc.act) continue;
            const d = entCx(mc) - entCx(a);
            if (abs(d) < 40 && canTriggerPair(`obs:${a.id}:${mc.id}`, now, 1600)) {
              if (aWalk && d * a.patrolDir > 0) { triggerObstacleEncounter(a.id, mc.id); return; }
              if (d * mc.dir < 0) { triggerObstacleEncounter(mc.id, a.id); return; }
            }
          }
        }
      }
    };

    // 原地整格小跳（减少动态 / 拖拽 / 叠叠乐 / 腾空时跳过，直接回调）
    const hop = (a, airPose, then) => {
      const now = nowMs();
      const partnerOnTop = Boolean(findDirectRider(a.id));
      if (reducedMotion || !actorFree(a, now) || partnerOnTop) {
        if (then) then();
        return;
      }
      playSeq(a, hopSteps(airPose), then);
    };

    // 扫视：转身 + 竖瞳偏向；up=true 时抬头
    const gaze = (a, dir, ms, up = false, sym = null) => {
      const now = nowMs();
      if (a.dragging || (a.overridePose === 'dangle' && now < a.overrideUntil)) return;
      startClip(a, 'gaze', ms, { face: dir === 'left' ? 'left' : 'right', param: up ? 1 : 0, sym: sym || undefined });
    };

    // 领衔位交接：新阵营下蹲小跳交换站位；落地后新阵营全员冒 spark、旧阵营点头，三蟹迎宾挥手
    const campHandoff = (prevCamp = null) => {
      const now = nowMs();
      if (now - lastHandoffAt < 700) return;
      lastHandoffAt = now;
      duetUntil = now + 1200;
      const workers = workingActors();
      const leader = workers[0] || null;
      if (!leader) {
        crabsWave();
        renderAllFrames();
        return;
      }
      const prevList = prevCamp ? campActors(prevCamp).filter((a) => !workers.includes(a)) : [];
      const old = prevList[0] || partnerActor();
      const hasOld = Boolean(old && old !== leader);
      const finish = () => {
        if (disposed) return;
        for (const w of workers) startClip(w, 'happy', 900, { sym: 'spark' });
        if (hasOld) startClip(old, 'lookNod', 1300, { face: faceToward(old, leader), param: 2 });
        crabsWave();
        renderAllFrames();
      };
      if (reducedMotion) {
        resetHomePositions(false);
        finish();
        return;
      }
      const jumpers = hasOld ? [...workers, old] : [...workers];
      let pending = jumpers.length;
      const done = () => {
        pending -= 1;
        if (pending === 0) finish();
      };
      for (const a of jumpers) hop(a, 'jiggle', done);
      later(TICK * 2, () => resetHomePositions(false));
    };

    const celebrateDone = () => {
      const mains = activeMainActors();
      if (!mains.length) {
        crabsWave();
        return;
      }
      const workers = workingActors();
      const workerSet = new Set(workers);
      const now = nowMs();
      for (const w of workers) {
        w.sym = 'heart';
        w.symUntil = now + 1500;
      }
      if (reducedMotion) {
        mains.forEach((a) =>
          startClip(
            a,
            workerSet.has(a) ? 'happy' : a.kind === 'whale' ? 'whaleSpout' : 'happy',
            900,
            workerSet.has(a) ? { sym: 'heart' } : {}
          )
        );
        return;
      }
      mains.forEach((a) => hop(a, 'jiggle'));
    };

    // ── 9 大 Slash 指令专属微剧场（2.4~2.8s，演完归零 0fps）──────────────────
    let lastVialWarnAt = 0;
    const SLASH_HANDLERS = {
      plan(workers, partners, fP) {
        for (const w of workers) startClip(w, 'slashPlan', 2600);
        for (const p of partners) {
          startClip(p, 'tilt', 1300, { rot: -8, sym: 'q', face: fP(p) });
          later(1350, () => { if (!disposed && actors[p.id] === p) startClip(p, 'lookNod', 1200, { face: fP(p), param: 2 }); });
        }
      },
      goal(workers, partners) {
        for (const w of workers) startClip(w, 'slashGoal', 2600);
        for (const p of partners) startClip(p, 'salute', 2400, { sym: 'spark' });
      },
      boost(workers, partners) {
        for (const w of workers) {
          startClip(w, 'slashBoost', 2600);
          if (!reducedMotion) { spawnChromaBurst(entCx(w), footYOf(w) - 18, 12, false); hop(w, 'slashBoost'); }
        }
        for (const p of partners) startClip(p, 'wow', 2200, { sym: 'spark' });
      },
      teamwork(workers, partners) {
        for (const w of workers) startClip(w, 'slashTeam', 2800);
        for (const p of partners) startClip(p, 'salute', 2600, { sym: 'spark' });
        if (miniPileEnabled) {
          const mid = round(readStageWidth() * 0.45);
          miniCrabs.forEach((mc, idx) => {
            if (mc.act?.type === 'ride') return;
            const x0 = crabSafeX(mc.lastX), tx = crabSafeX(mid + (idx - 1) * 28);
            mc.act = {
              type: 'wave', start: tickIdx + 1,
              segs: [mkSeg(6, x0, tx, 'walk'), mkSeg(14, tx, tx, 'wave', { hop: true }), mkSeg(6, tx, x0, 'walk')],
            };
          });
        }
      },
      browser(workers, partners) {
        for (const w of workers) {
          const startX = w.x, dir = startX > readStageWidth() * 0.5 ? -1 : 1;
          startClip(w, 'slashBrowser', 2600, { mirror: dir < 0 });
          if (!reducedMotion && !w.stackedOn && !w.dragging) {
            w.x = clampActorX(startX + dir * 28);
            later(2200, () => { if (!disposed && actors[w.id] === w && !w.dragging && !w.stackedOn) resetHomePositions(true); });
          }
        }
        for (const p of partners) startClip(p, 'wow', 2200, { sym: 'spark' });
      },
      compact() {
        for (const a of activeMainActors()) startClip(a, 'slashCompact', 2800, a.kind === 'cat' || a.kind === 'whale' ? { mirror: true } : {});
      },
      schedule(workers, partners, fP) {
        scheduleWatchUntil = getWallNow() + 18e5;
        renderHabitatProp(true);
        for (const w of workers) startClip(w, 'slashSchedule', 2600);
        for (const p of partners) startClip(p, 'lookNod', 2200, { face: fP(p), param: 3 });
      },
      'grill-me'(workers, partners, fP) {
        for (const w of workers) startClip(w, 'slashGrill', 2600);
        for (const p of partners) startClip(p, 'lookNod', 2400, { face: fP(p), param: 4 });
      },
      learn() {
        for (const a of activeMainActors()) startClip(a, a.kind === 'cat' || a.kind === 'dragon' ? 'slashLearnBook' : 'slashLearnBulb', 2600);
      },
    };
    const runSlashTheater = (rawCmd) => {
      const cmd = String(rawCmd || '').replace(/^\/+/, '').trim().toLowerCase();
      const norm = cmd === 'swarm' ? 'teamwork' : cmd;
      const fn = cmd && !disposed && hasOwn(SLASH_HANDLERS, norm) ? SLASH_HANDLERS[norm] : null;
      if (!fn) return false;
      const now = nowMs();
      const workers = workingActors();
      const leader = workers[0] || null;
      const partners = activeMainActors().filter((a) => !workers.includes(a));
      duetUntil = now + 2900;
      fn(workers, partners, (p) => faceToward(p, leader));
      recordInteraction('slash:' + norm, leader ? leader.id : 'minis', now);
      return true;
    };

    const NOTIFY = {
      activity() {},
      'slash-cmd'(p) { if (!runSlashTheater(p?.cmd)) NOTIFY.send(); },
      'effort-tier'(p) {
        const tier = String(p?.tier || '').toLowerCase();
        if (tier !== 'high' && tier !== 'xhigh') return;
        const workers = workingActors();
        if (!workers.length) return;
        for (const w of workers) {
          startClip(w, 'slashBoost', 2200, { sym: 'spark' });
          if (!reducedMotion) spawnChromaBurst(entCx(w), footYOf(w) - 16, 6, true);
        }
        recordInteraction('effort-tier:' + tier, workers[0].id, nowMs());
      },
      'vial-high'() {
        const wallNow = Date.now(), mains = activeMainActors();
        if (wallNow - lastVialWarnAt < 600000 || !mains.length) return;
        lastVialWarnAt = wallNow;
        const leftPet = mains.reduce((best, cur) => (cur.x < best.x ? cur : best), mains[0]);
        if (leftPet.dragging || leftPet.stackedOn) return;
        const origX = leftPet.x;
        if (!reducedMotion) leftPet.x = clampActorX(16);
        startClip(leftPet, 'worry', 2200, { face: 'left', mirror: true, sym: 'sweat' });
        recordInteraction('vial-high', leftPet.id, nowMs());
        later(2300, () => {
          if (!disposed && actors[leftPet.id] === leftPet && !leftPet.dragging && !leftPet.stackedOn) {
            leftPet.x = clampActorX(origX); resetHomePositions(true); renderAllFrames();
          }
        });
      },
      'aura-complete'() {
        const now = nowMs(), mains = activeMainActors();
        if (!mains.length) { crabsWave(); recordInteraction('aura-complete', 'minis', now); return; }
        duetUntil = now + 2200;
        const cat = mains.find((a) => a.kind === 'cat'), clawd = mains.find((a) => a.kind === 'clawd');
        for (const a of mains) {
          if (a.kind === 'dragon') startClip(a, 'dragonFlame', 2000, { sym: 'spark' });
          else if (a.kind === 'whale') startClip(a, 'whaleSpout', 2000, { sym: 'heart' });
          else if (a.kind === 'cat') startClip(a, 'happy', 2000, { face: clawd ? faceToward(a, clawd) : 'left', sym: 'spark' });
          else startClip(a, 'happy', 2000, { face: cat ? faceToward(a, cat) : 'right', sym: 'heart' });
        }
        if (!reducedMotion) mains.forEach((a) => hop(a, 'happy'));
        recordInteraction('aura-complete', mains.length > 2 ? 'multi' : 'clawd-cat', now);
      },
      campSwitch() { campHandoff(); },
      'model-shift'() { chromaGates.tuned = true; for (const w of workingActors()) gaze(w, 'left', 800, true, 'spark'); },
      'vial-opened'() { chromaGates.tuned = true; activeMainActors().forEach((a) => gaze(a, 'left', 820, false, 'spark')); },
      'code-copied'() {
        chromaGates.forged = true; const now = nowMs();
        for (const w of workingActors()) { w.nodY = PX; w.nodUntil = now + 180; w.sym = 'note'; w.symUntil = now + 850; }
      },
      'files-changed'() { chromaGates.forged = true; for (const w of workingActors()) startClip(w, 'salute', 780, { sym: 'spark' }); },
      complete() { chromaGates.forged = true; celebrateDone(); },
      orchestrator(p) { orchestrator = !!p.on; if (orchestrator) activeMainActors().forEach((a) => gaze(a, 'left', 900, true, 'spark')); },
      streamDone(p) {
        if (p.error) { activeMainActors().forEach((a) => startClip(a, 'worry', 1500, { sym: 'sweat' })); return; }
        chromaGates.forged = true; celebrateDone();
      },
      ripple(p) {
        const x = Number(p.x);
        if (!isFin(x)) return;
        for (const a of activeMainActors()) {
          const dir = x < a.x + 48 ? 'left' : 'right';
          gaze(a, dir, 700);
          if (a.kind === 'cat' || a.kind === 'dragon') { a.forceTwitchStart = tickIdx; a.forceTwitchSide = dir === 'left' ? 'L' : 'R'; }
        }
      },
      send() {
        const workers = workingActors(), leader = workers[0] || null;
        if (!leader) { crabsWave(); return; }
        for (const w of workers) startClip(w, 'salute', 900, { sym: 'spark' });
        for (const p of activeMainActors()) if (!workers.includes(p)) startClip(p, 'lookNod', 1200, { face: faceToward(p, leader), param: 2 });
      },
      'host-sleep'(p) { hostSleep = !!(p?.sleep); syncVis(); },
      'roof-land'() {
        if (reducedMotion || dozing || yieldMode === 'peek' || isVramSleepState()) return;
        for (const a of activeMainActors()) if (!a.dragging && !a.seq) startClip(a, 'squash', 240);
      },
    };
    const syncVis = () => { syncHeartbeat(); if (isVramSleepState()) reclaimStageVram(); else if (!isWindowBlurred()) renderAllFrames(); };
    const handleNotify = (event, payload) => {
      if (disposed) return;
      const fn = hasOwn(NOTIFY, event) ? NOTIFY[event] : null;
      if (!fn) return;
      const pl = payload && typeof payload === 'object' ? payload : {};
      if (event === 'host-sleep' || event === 'roof-land') {
        fn(pl);
        if (event === 'roof-land' && !reducedMotion && !dozing && yieldMode !== 'peek' && !isVramSleepState()) renderAllFrames();
        return;
      }
      const wasDozing = dozing; markActivity();
      if (event === 'activity') { if (wasDozing) renderAllFrames(); return; }
      fn(pl); renderAllFrames();
    };
    const onApproach = () => { if (yieldMode !== 'peek' && (dozing || nowMs() - lastActivityAt >= 1000)) markActivity(); };
    if (isFn(hostEl.addEventListener)) {
      hostEl.addEventListener('pointerenter', onApproach, { passive: true });
      hostEl.addEventListener('pointermove', onApproach, { passive: true });
      cleanups.push(() => { hostEl.removeEventListener('pointerenter', onApproach); hostEl.removeEventListener('pointermove', onApproach); });
    }
    const onVisibilityChange = () => { if (!disposed) syncVis(); };
    if (doc && isFn(doc.addEventListener)) {
      doc.addEventListener('visibilitychange', onVisibilityChange);
      cleanups.push(() => { doc.removeEventListener('visibilitychange', onVisibilityChange); });
    }
    const mountOntoStack = (riderId, holderId) => {
      const rider = getEnt(riderId), holder = getEnt(holderId);
      if (!rider || !holder || rider.id === holder.id || (!miniPileEnabled && (isMiniEnt(rider) || isMiniEnt(holder)))) return false;
      const top = getStackTop(holder.id);
      if (!top || getTowerMembers(top.id).includes(rider.id) || getTowerMembers(top.id).length + getTowerMembers(rider.id).length > maxTowerDepthAllowed()) return false;
      if (rider.stackedOn) detachWithGravitySettle(rider.id);
      rider.flying += 1; rider.ballisticActive = false; rider.leap = null;
      if (isMiniEnt(rider)) rider.act = null;
      rider.stackedOn = top.id; rider.y = rider.vx = rider.vy = rider.rot = rider.perchUntil = 0;
      if (!isMiniEnt(rider)) { rider.seq = null; startClip(rider, 'happy', 900, { sym: 'heart' }); }
      syncStack(); renderAllFrames(); return true;
    };

    const setOptA = (el, k, on, v) => (on ? el?.setAttribute?.(k, v) : el?.removeAttribute?.(k));
    const syncPeekInteractivity = () => {
      const isPeek = yieldMode === 'peek';
      if (hostEl) {
        setOptA(hostEl, 'data-ag-mascot-peek', isPeek, '1');
        if (hostEl.style) { hostEl.style.pointerEvents = isPeek ? 'none' : ''; hostEl.style.zIndex = isPeek ? '8' : ''; }
      }
      if (isPeek) dragReleaseHooks.forEach((fn) => { try { fn(); } catch {} });
      for (const a of activeMainActors()) {
        if (!a?.el) continue;
        if (isPeek && !a.dragging) { a.seq = a.overridePose = null; a.overrideUntil = 0; }
        a.el.setAttribute?.('tabindex', '-1');
        setOptA(a.el, 'aria-hidden', isPeek, 'true');
        if (a.el.style) a.el.style.pointerEvents = isPeek ? 'none' : '';
        applyActorTransform(a, nowMs());
      }
      if (miniGroupEl?.style) miniGroupEl.style.pointerEvents = isPeek ? 'none' : '';
      for (const mc of miniCrabs) {
        if (!mc?.el) continue;
        if (mc.el.style) mc.el.style.pointerEvents = isPeek ? 'none' : 'auto';
        const mz = miniZ(mc);
        if (mc.lastDomZ !== mz) {
          mc.lastDomZ = mz;
          if (mc.el.style) mc.el.style.zIndex = mz;
        }
      }
    };

    syncPeekInteractivity();
    renderAllFrames();
    syncHeartbeat();

    const stVec = () => [popoverRightWidth, camp, streaming, streamTier, hasError, yieldMode, leapOffsetY, miniPileEnabled, quadEnabled, orchestrator, reducedMotion, mascotSpec, leftReserveWidth, rightReserveWidth];
    return {
      setState(next = {}) {
        const prev = stVec();
        const { camp: c, streaming: st, streamTier: tr, hasError: er, yieldMode: ym, leapOffsetY: ly, popoverRightWidth: pw, leftReserveWidth: lw, rightReserveWidth: rw, orchestrator: or, reducedMotion: rm, mascot: ms, quadEnabled: qe, miniPileEnabled: mp } = next;
        if (c !== undefined) camp = normalizeCamp(c);
        if (st !== undefined) streaming = !!st;
        if (tr !== undefined) streamTier = Number(tr || 2);
        if (er !== undefined) hasError = !!er;
        if (ym !== undefined) yieldMode = ym || 'none';
        if (ly !== undefined) leapOffsetY = Number(ly || 0);
        if (pw !== undefined) popoverRightWidth = nR(pw);
        if (lw !== undefined) leftReserveWidth = nR(lw);
        if (rw !== undefined) rightReserveWidth = nR(rw);
        if (or !== undefined) orchestrator = !!or;
        if (rm !== undefined) {
          reducedMotion = resolveRm(rm);
          if (reducedMotion && !prev[10]) freezeMotion();
          else if (!reducedMotion && prev[10]) lastActivityAt = nowMs();
        }
        let nextRoster = { ...roster }, rosterFromSpec = false;
        if (ms !== undefined) {
          const parsed = parseMascotSpec(ms);
          if (parsed) { nextRoster = parsed; rosterFromSpec = true; }
        }
        if (!rosterFromSpec) {
          if (qe !== undefined) {
            if (qe) {
              if (!nextRoster.c && !nextRoster.k && !nextRoster.d && !nextRoster.w) nextRoster.c = nextRoster.k = 1;
              nextRoster.d = nextRoster.w = 1;
            } else {
              nextRoster.d = nextRoster.w = 0;
              if (!nextRoster.c && !nextRoster.k) nextRoster.c = nextRoster.k = 1;
            }
          }
          if (mp !== undefined) nextRoster.minis = !!mp;
        }
        roster = nextRoster; mascotSpec = encodeMascotSpec(nextRoster);
        quadEnabled = nextRoster.d > 0 || nextRoster.w > 0; miniPileEnabled = !!nextRoster.minis;
        const cur = stVec();
        if (cur.every((v, i) => v === prev[i])) return;
        if (mascotSpec !== prev[11] || quadEnabled !== prev[8]) {
          if (syncRosterActors()) { resetHomePositions(false); syncPeekInteractivity(); }
        } else if (miniPileEnabled !== prev[7]) {
          syncMiniDom(true);
          syncPeekInteractivity();
        }
        const rChg = leftReserveWidth !== prev[12] || rightReserveWidth !== prev[13];
        if (camp !== prev[1]) {
          markActivity(); campHandoff(prev[1]);
          if (nowMs() - lastHandoffAt > 50) resetHomePositions(popoverRightWidth !== prev[0] || rChg);
        } else if (popoverRightWidth !== prev[0] || miniPileEnabled !== prev[7]) {
          resetHomePositions(popoverRightWidth !== prev[0]);
        } else if (rChg) {
          const { minAx, maxAx } = actorBoundsX();
          for (const a of activeMainActors()) if (!a.dragging && !a.stackedOn && (a.x < minAx || a.x > maxAx)) { a.x = clampActorX(a.x); a.sideEdgeSnap = false; a.sidePushOriginX = null; }
          clampMinis();
          enforceGroundSeparation();
        }
        if (yieldMode !== prev[5] || leapOffsetY !== prev[6]) syncPeekInteractivity();
        if ((streaming || hasError) && dozing && !isHostSleeping() && !isWindowBlurred()) { dozing = false; dAt = 0; lastActivityAt = nowMs(); }
        if (reducedMotion !== prev[10] || streaming !== prev[2] || hasError !== prev[4] || yieldMode !== prev[5] || orchestrator !== prev[9] || mascotSpec !== prev[11]) syncHeartbeat();
        renderAllFrames();
      },
      notify: handleNotify,
      stackOnto: mountOntoStack,
      pullFromStack(id, mode = 'settle') {
        const ent = getEnt(id);
        if (!ent) return false;
        if (mode === 'sideHop') return dismountRidersSideHop(ent.id);
        const origCx = entCx(ent);
        detachWithGravitySettle(ent.id); rstEnt(ent); ent.y = 0;
        setCx(ent, origCx - 64); enforceGroundSeparation(); renderAllFrames(); return true;
      },
      triggerObstacle: triggerObstacleEncounter,
      triggerDemo(kind) {
        const now = nowMs(), leader = leaderActor(), partner = partnerActor();
        inspectState = null;
        const stageObs = (mode) => {
          if (!leader || !partner || leader === partner) return;
          partner.stackedOn = leader.stackedOn = null;
          partner.y = leader.y = 0;
          const mid = round((clampActorX(9999) + 16) * 0.48);
          partner.x = clampActorX(mid);
          leader.x = clampActorX(mid - 50);
          triggerObstacleEncounter(leader.id, partner.id, mode);
        };
        const DEMO = {
          doze: () => startDoze(true),
          wake: markActivity,
          theater: () => { markActivity(); runDuet(pickDuet()); },
          campSwitch: () => {
            markActivity();
            const prevC = camp;
            const presentCamps = ['claude', 'gemini', 'gpt', 'deepseek'].filter((c) => campActors(c).length > 0);
            const order = presentCamps.length >= 2 ? presentCamps : quadEnabled ? ['claude', 'gemini', 'gpt', 'deepseek'] : ['claude', 'gemini'];
            camp = order[(order.indexOf(camp) + 1) % order.length];
            lastHandoffAt = 0;
            campHandoff(prevC);
          },
          streamDone: () => { markActivity(); NOTIFY.streamDone({ error: false }); },
          crabRide: () => { markActivity(); miniPileEnabled = true; roster.minis = true; mascotSpec = encodeMascotSpec(roster); syncMiniDom(true); resetHomePositions(false); runCrabRide(true); },
          bump: () => {
            markActivity();
            const mains = activeMainActors();
            const c = actors.clawd || mains[0];
            const k = (actors.cat && actors.cat !== c ? actors.cat : mains.find((a) => a !== c)) || null;
            if (!c || !k) return;
            const mid = round((clampActorX(9999) + 16) * 0.46);
            c.stackedOn = k.stackedOn = null; c.y = k.y = 0;
            c.x = clampActorX(mid - 20); k.x = clampActorX(mid + 20);
            c.sym = 'bang'; k.sym = 'spark'; c.symUntil = k.symUntil = now + 900;
            playSeq(c, bumpSeq('wow')); playSeq(k, bumpSeq('tilt'));
            recordInteraction('bump', `${c.id}-${k.id}`, now);
          },
          passBy: () => { markActivity(); stageObs('leapfrog'); },
          leapfrog: () => stageObs('leapfrog'),
          autoPerch: () => stageObs('autoPerch'),
          greetTurn: () => stageObs('greetTurn'),
          stack: () => {
            if (partner && leader && partner !== leader) mountOntoStack(partner.id, leader.id);
            else if (miniPileEnabled && miniCrabs.length >= 2) mountOntoStack(miniCrabs[1].id, miniCrabs[0].id);
          },
          unstack: () => {
            for (const e of allActiveEnts()) { e.stackedOn = null; e.perchUntil = 0; rstEnt(e); e.y = 0; }
            resetHomePositions(true);
          },
          toss: () => {
            if (!leader) return;
            dismountRidersSideHop(leader.id);
            if (leader.stackedOn) detachWithGravitySettle(leader.id);
            leader.y = -48;
            startBallistic(leader, -3.5, -7.8);
          },
          poke: () => { if (leader) triggerPoke(leader, false); },
          feedDonut: () => { if (leader) feedActor(leader, 'donut'); },
          feedCoffee: () => { if (leader) feedActor(leader, 'coffee'); },
          vialHigh: () => { lastVialWarnAt = 0; NOTIFY['vial-high']({}); },
          auraComplete: () => NOTIFY['aura-complete']({}),
          effortHigh: () => NOTIFY['effort-tier']({ tier: 'xhigh' }),
        };
        if (hasOwn(DEMO, kind)) DEMO[kind]();
        else if (typeof kind === 'string' && /^(?:slash:|\/)/.test(kind)) { markActivity(); runSlashTheater(kind.replace(/^(?:slash:|\/)/, '')); }
        else if (leader) {
          const mapped = { fire: 'onFire', cheer: 'cheerSticks', rickroll: 'rickroll', siren: 'siren' }[kind] || kind;
          if (['onFire', 'siren', 'spinHop'].includes(mapped)) dismountRidersSideHop(leader.id);
          startClip(leader, mapped, 3800);
          if (partner && partner !== leader && ['onFire', 'cheerSticks', 'rickroll', 'siren'].includes(mapped)) {
            startClip(partner, mapped === 'cheerSticks' ? 'cheerSticks' : 'wow', 3600, { sym: mapped === 'siren' ? 'sweat' : 'spark' });
          }
        }
        renderAllFrames(now);
      },
      inspectPose(opts = null) {
        if (!opts || opts.active === false) {
          inspectState = null;
          syncHeartbeat();
          renderAllFrames();
          return null;
        }
        inspectState = {
          pose: opts.pose || 'idle',
          tick: isFin(opts.tick) ? max(0, floor(opts.tick)) : tickIdx,
          mirror: !!opts.mirror,
          sqW: round(Number(opts.sqW || 0)),
          sqH: round(Number(opts.sqH || 0)),
          ruler: !!opts.ruler,
          sym: opts.sym || null,
        };
        tickIdx = inspectState.tick;
        renderAllFrames();
        return { ...inspectState };
      },
      stepTick(delta = 1) {
        const d = round(Number(delta || 1));
        tickIdx = max(0, tickIdx + d);
        if (inspectState) inspectState.tick = tickIdx;
        renderAllFrames();
        return tickIdx;
      },
      listPoses() {
        return ALL_POSE_KEYS.slice();
      },
      poke(id = 'cat') {
        const target = actors[id] || activeMainActors()[0] || null;
        if (target) triggerPoke(target, false);
      },
      feed(id = 'cat', item = 'donut') {
        const target = actors[id] || activeMainActors()[0] || null;
        return target ? feedActor(target, item) : false;
      },
      setHabitatPreview(mode = 'auto') {
        habitatPreview = mode === 'auto' || HABITAT_MODES.includes(mode) ? mode : 'auto';
        renderHabitatProp(true);
        if (canDrawNow()) renderAllFrames();
        return resolveHabitatMode();
      },
      onUserType(text = '') {
        const now = nowMs(); markActivity();
        const workers = workingActors(); if (!workers.length) return;
        const mains = activeMainActors();
        const s = typeof text === 'string' ? text : '', tail = (s.length > 16 ? s.slice(-16) : s).trimEnd().slice(-4);
        const isQ = /[?？]$/.test(tail);
        if (isQ || /[!！]$/.test(tail)) {
          for (const a of mains) a.typeWriteUntil = 0;
          for (const w of workers) { startClip(w, isQ ? 'tilt' : 'wow', isQ ? 750 : 700, isQ ? { rot: -9, sym: 'q' } : { sym: 'bang' }); applyActorTransform(w, now); }
        } else {
          const sc = mains.find((a) => a.kind === 'clawd') || workers[0];
          if (sc && !sc.dragging && !sc.stackedOn) {
            if (sc.overridePose === 'write' && now < sc.overrideUntil) {
              sc.overrideUntil = now + 1200;
              if (sc.sym === 'note') sc.symUntil = now + 1200;
            } else { sc.typeWriteUntil = now + 1200; sc.typeWriteTick = tickIdx; }
          }
          for (const w of workers) { w.nodY = PX; w.nodUntil = now + 140; w.eyeScan = 0; }
          clearTimeout(pauseTimer);
          pauseTimer = setTimeout(() => {
            if (disposed) return;
            for (const w of workingActors()) w.eyeScan = tickIdx % 2 ? -1 : 1;
            schedTypeRender();
            later(500, () => { for (const w of activeMainActors()) w.eyeScan = 0; });
          }, 450);
        }
        schedTypeRender();
      },
      setRimLight(n = null) {
        if (disposed) return;
        const on = Boolean(n?.active && Number(n.strength) > 0.015), x = on ? Number(n.localX) || 0 : -9999;
        const s = on ? max(0, min(1, Number(n.strength) || 0)) : 0, t = on && RIM_PALS[n.toneKey] ? n.toneKey : 'default', d = on ? n.dark !== false : true;
        const sig = on ? `1|${round(x / 24)}|${round(s * 6)}|${t}|${d ? 1 : 0}` : '0';
        if (sig === rimSig) return;
        const mains = activeMainActors(), prevQ = mains.map((a) => evalRimQ(a).join(','));
        const prevT = rim.t, prevD = rim.d;
        rimSig = sig; rim.on = on; rim.x = x; rim.s = s; rim.t = t; rim.d = d;
        const changed = mains.some((a, i) => {
          const nq = evalRimQ(a);
          return `${nq[0]},${nq[1]}` !== prevQ[i] || (nq[0] > 0 && (t !== prevT || d !== prevD));
        });
        if (!changed || !canDrawNow()) return;
        renderAllFrames();
      },
      getLayoutSnapshot() {
        const now = nowMs(), habMode = resolveHabitatMode(), habLight = evalActorHabLight(actors.clawd || activeMainActors()[0] || null, habMode);
        return {
          camp, mascot: mascotSpec, roster: { ...roster }, miniPileEnabled, quadEnabled, reducedMotion, yieldMode, dozing, orchestrator,
          leftReserveWidth, rightReserveWidth,
          rimLight: { active: rim.on, strength: round(rim.s * 100) / 100, toneKey: rim.t },
          habitat: { mode: habMode, lightKind: HABITAT_LIGHT_KIND[habMode] || null, poolSize: HABITAT_MODES.length, clawdLightStrength: habLight.strength, scheduleActive: getWallNow() < scheduleWatchUntil },
          towers: listAllTowers(),
          chromaResonance: { active: prismaticCoat, tuned: chromaGates.tuned, forged: chromaGates.forged, sparkCount: chromaSparks.length },
          perf: { timerIntervalMs: currentTickMs, timerPaused: isHostDetached() || parked || isWindowBlurred() || isHostSleeping() || currentTickMs === 0, quietPaused: isQS(), vramReclaimed, ...perfStats },
          lastInteraction: { ...lastInteraction },
          minis: miniCrabs.map((mc) => ({ id: mc.id, act: mc.act && tickIdx >= mc.act.start ? mc.act.type : null, x: round(mc.lastX), y: round(mc.stackedOn ? footYOf(mc) : mc.y || 0), worldCx: round(entCx(mc)), dir: mc.dir, stackedOn: mc.stackedOn, leap: !!mc.leap })),
          actors: activeMainIds().map((id) => {
            const a = actors[id], rect = a.el ? a.el.getBoundingClientRect() : null, fx = a.lastFx || {};
            return {
              id, x: a.x, y: a.y, footY: round(footYOf(a)), worldCx: round(entCx(a)),
              pose: resolvePoseFor(a, now), sym: a.sym && now < a.symUntil ? a.sym : null, rot: effectiveRot(a, now),
              pokeCount: a.pokeCount, stackedOn: a.stackedOn, leap: !!a.leap,
              rect: rect ? { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom } : null,
              squash: a.lastSq ? { ...a.lastSq } : { w: 0, h: 0 }, blinkStage: fx.blinkStage || null, breath: !!fx.breath,
              earTwitch: fx.earTwitch || null, clawSnap: fx.clawSnap || null, glance: fx.glance || 0, tick: tickIdx,
              renderCache: { poseKey: a.lastRender.poseKey, frameIdx: a.lastRender.frameIdx, flip: a.lastRender.flip, tintState: a.lastRender.tintState, lastX: a.lastDomX, lastY: a.lastDomY, lastRot: a.lastRender.lastRot },
            };
          }),
        };
      },
      getDebugState() { const snap = this.getLayoutSnapshot(); return { ...snap, habitat: { ...snap.habitat, preview: habitatPreview } }; },
      park(on = true) { if (!disposed) { parked = !!on; syncVis(); } },
      resume() { if (!disposed) { parked = false; syncHeartbeat(); if (canDrawNow()) renderAllFrames(); } },
      syncPowerState: syncPwr, getHopBridge: getHopApi, destroy() { this.dispose(); },
      dispose() {
        disposed = true; rim.on = false; rim.s = 0; rimSig = '0';
        try { getHopApi()?.cancelForStage?.(hostEl); } catch {}
        const liveMains = activeMainActors();
        for (const e of [...liveMains, ...miniCrabs]) if (e) { e.dragging = e.ballisticActive = false; e.rot = 0; }
        syncMascotDragRootAttr();
        if (tickTimer !== null) { clearInterval(tickTimer); tickTimer = null; }
        currentTickMs = 0;
        for (const id of [dragRafId, typeRaf, resizeRaf]) if (id && cAF) try { cAF(id); } catch {}
        dragRafId = typeRaf = resizeRaf = 0; dragRafPending = false;
        clearTimeout(pauseTimer); clearTimeout(theaterTimer);
        pendingTimers.forEach((t) => clearTimeout(t)); pendingTimers.clear();
        try { reducedMq?.removeEventListener?.('change', onReducedChange) ?? reducedMq?.removeListener?.(onReducedChange); } catch {}
        pairCooldowns.clear();
        try { reclaimStageVram(); zeroCv(fxCanvas, 1); for (const e of [...liveMains, ...miniCrabs]) if (e) { e._ctx = null; zeroCv(e.canvas, 1); } } catch {}
        cleanups.forEach((fn) => fn());
        for (const n of [miniGroupEl, ...liveMains.map((a) => a.el), fxCanvas, habitatEl]) rmNode(n);
        releaseHabitatStyle(doc, habStyleTok);
      },
    };
  }

  const mascotArt = {
    source: 'ch10-rig', PALETTES, MINI_SPRITES, MINI_ANIM_FRAMES, PROPS, SYMS, buildClipLayers, drawLayerSet,
    drawMainActor(ctx, kind, poseKey, tickIdx, oxGrid, oyGrid, pxSize, opts = {}) {
      if (!ctx) return 0;
      const layers = buildClipLayers(kind, poseKey, tickIdx, opts);
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, PALETTES[kind] || PALETTES.clawd, layers);
      return layers.length;
    },
    drawMiniCrab(ctx, id, frameKey, oxGrid, oyGrid, pxSize) {
      if (!ctx) return 0;
      const spr = frameKey && MINI_ANIM_FRAMES[id]?.[frameKey] ? MINI_ANIM_FRAMES[id][frameKey] : MINI_SPRITES[id];
      if (!spr) return 0;
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, PALETTES[id] || PALETTES.cowboy, [spr]);
      return 1;
    },
  };

  return {
    PX, TICK, DOZE_TICK, OFFICIAL_OPEN_REF, PALETTES, CLAWD_PARTS, CAT_PARTS, DRAGON_PARTS, WHALE_PARTS,
    MINI_SPRITES, MINI_ANIM_FRAMES, PROPS, SYMS, mascotArt, MASCOT_SPECIES_ORDER, MASCOT_MAX_PER_SPECIES, MASCOT_MAX_TOTAL,
    HABITAT_MODES, HABITAT_LIGHT_KIND, HABITAT_LIGHT_STYLE_ID, HABITAT_LIGHT_CSS, resolveHabitatModeForTime,
    parseMascotSpec, encodeMascotSpec, normalizeMascotValue, isValidMascotValue, resolveClawdStandGrid,
    drawLayerSet, renderPixelLayers, buildClipLayers, classifyPairEncounter, stepMiniCrabCorridor,
    evalChromaColorAt, resolveGroundSeparation, chooseObstacleAction, mountDualMascotStage, dispose: disposeHabitatStyle,
  };
});
;return module.exports;})();
    const catalog = (function(){const module={exports:{}};/**
 * Obsidian Prism — Periodic Model Catalog, Classification, Pagination & Benchmark Registry
 *
 * Standalone zero-DOM-dependency catalog engine providing:
 *   - 90-slot main periodic table + 28 f-block IUPAC elements (`ELEMENTS_90`, `SLOT_BY_Z`, `ELEMENT_BY_NAME`)
 *   - Google element model parser & aggregator (`parseElementModelLabel`, `matchGoogleElementModels`)
 *   - Non-element aux model classifier & paginator (`classifyNonElementOption`, `matchHostAuxModels`,
 *     `AUX_PAGE_SIZE`, `getAuxPageCount`, `getAuxPageSlice`, `findAuxPageForId`)
 *   - Honest 2026Q4 public benchmark lookup (`BENCHMARK_2026Q4_DB`, `resolveBenchmarkMetrics`)
 *     that NEVER borrows Carbon or GPT-OSS scores for unknown/unbenchmarked models
 *   - Strict EN/ZH bilingual display helpers with zero hardcoded Chinese when `zh=false`
 *
 * Contract:
 *   globalThis.__agPeriodicModelCatalog = { ... }
 *   module.exports = api
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module && typeof module.exports === 'object') {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    void 0;
  }
  if (typeof globalThis === 'object' && globalThis) {
    void 0;
  }
  if (typeof window === 'object' && window) {
    void 0;
  }
})(
  typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this,
  function () {
    'use strict';

    var AUX_PAGE_SIZE = 6;
    var DEFAULT_MAX_CONTEXT_TOKENS = 524288; /* Antigravity 512K standard context capacity */

    var EFFORT_ORDER = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
    var EFFORT_NORM_MAP = {
      off: 0.12,
      minimal: 0.2,
      low: 0.25,
      medium: 0.5,
      high: 0.78,
      xhigh: 1.0,
      max: 1.0,
    };
    var EFFORT_LABELS = {
      off: 'Off',
      minimal: 'Minimal',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      xhigh: 'Extra',
      max: 'Max',
    };
    var EFFORT_LABELS_ZH = {
      off: '关闭',
      minimal: '极低',
      low: '低思考',
      medium: '中思考',
      high: '高思考',
      xhigh: '超高',
      max: '极高',
    };

    var MODEL_TRIGGER_TEXT_RE =
      /(?:gemini|hydrogen|carbon|neon|argon|flash|claude|sonnet|opus|haiku|gpt|openai|o1|o3|o4|codex|orchestrator|编排|调度器)/i;

    var EXCLUDED_FAMILY_RE =
      /\b(?:orchestrator|claude|anthropic|sonnet|opus|haiku|gpt|openai|codex|deepseek|llama|mistral|qwen)\b|\bo[134](?:-[a-z0-9]+)?\b|编排|调度器/i;

    var ZH_EFFORT_PAREN_RE =
      /\s*[（(]\s*(超高|极高|超深|高思考|中思考|低思考|极低|最低|深度思考|思考中?|中等|高|中|低|自动|关闭)\s*[)）]\s*$/;

    var EN_EFFORT_PAREN_RE =
      /\s*\(\s*(off|minimal|low|medium|med|high|xhigh|extra|max|auto)(?:\s+thinking)?\s*\)\s*$/i;

    /* Compact 90-slot main periodic table (18 cols x 7 rows):
       [z, symbol, name, zh, mass, row, col, group, numLabel?] */
    var RAW_SLOTS_90 = [
      [1, 'H', 'Hydrogen', '氢', '1.008', 1, 1, 'nonmetal'],
      [2, 'He', 'Helium', '氦', '4.0026', 1, 18, 'noble'],

      [3, 'Li', 'Lithium', '锂', '6.94', 2, 1, 'alkali'],
      [4, 'Be', 'Beryllium', '铍', '9.0122', 2, 2, 'alkaline'],
      [5, 'B', 'Boron', '硼', '10.81', 2, 13, 'metalloid'],
      [6, 'C', 'Carbon', '碳', '12.011', 2, 14, 'nonmetal'],
      [7, 'N', 'Nitrogen', '氮', '14.007', 2, 15, 'nonmetal'],
      [8, 'O', 'Oxygen', '氧', '15.999', 2, 16, 'nonmetal'],
      [9, 'F', 'Fluorine', '氟', '18.998', 2, 17, 'halogen'],
      [10, 'Ne', 'Neon', '氖', '20.180', 2, 18, 'noble'],

      [11, 'Na', 'Sodium', '钠', '22.990', 3, 1, 'alkali'],
      [12, 'Mg', 'Magnesium', '镁', '24.305', 3, 2, 'alkaline'],
      [13, 'Al', 'Aluminium', '铝', '26.982', 3, 13, 'post-transition'],
      [14, 'Si', 'Silicon', '硅', '28.085', 3, 14, 'metalloid'],
      [15, 'P', 'Phosphorus', '磷', '30.974', 3, 15, 'nonmetal'],
      [16, 'S', 'Sulfur', '硫', '32.06', 3, 16, 'nonmetal'],
      [17, 'Cl', 'Chlorine', '氯', '35.45', 3, 17, 'halogen'],
      [18, 'Ar', 'Argon', '氩', '39.948', 3, 18, 'noble'],

      [19, 'K', 'Potassium', '钾', '39.098', 4, 1, 'alkali'],
      [20, 'Ca', 'Calcium', '钙', '40.078', 4, 2, 'alkaline'],
      [21, 'Sc', 'Scandium', '钪', '44.956', 4, 3, 'transition'],
      [22, 'Ti', 'Titanium', '钛', '47.867', 4, 4, 'transition'],
      [23, 'V', 'Vanadium', '钒', '50.942', 4, 5, 'transition'],
      [24, 'Cr', 'Chromium', '铬', '51.996', 4, 6, 'transition'],
      [25, 'Mn', 'Manganese', '锰', '54.938', 4, 7, 'transition'],
      [26, 'Fe', 'Iron', '铁', '55.845', 4, 8, 'transition'],
      [27, 'Co', 'Cobalt', '钴', '58.933', 4, 9, 'transition'],
      [28, 'Ni', 'Nickel', '镍', '58.693', 4, 10, 'transition'],
      [29, 'Cu', 'Copper', '铜', '63.546', 4, 11, 'transition'],
      [30, 'Zn', 'Zinc', '锌', '65.38', 4, 12, 'transition'],
      [31, 'Ga', 'Gallium', '镓', '69.723', 4, 13, 'post-transition'],
      [32, 'Ge', 'Germanium', '锗', '72.630', 4, 14, 'metalloid'],
      [33, 'As', 'Arsenic', '砷', '74.922', 4, 15, 'metalloid'],
      [34, 'Se', 'Selenium', '硒', '78.971', 4, 16, 'nonmetal'],
      [35, 'Br', 'Bromine', '溴', '79.904', 4, 17, 'halogen'],
      [36, 'Kr', 'Krypton', '氪', '83.798', 4, 18, 'noble'],

      [37, 'Rb', 'Rubidium', '铷', '85.468', 5, 1, 'alkali'],
      [38, 'Sr', 'Strontium', '锶', '87.62', 5, 2, 'alkaline'],
      [39, 'Y', 'Yttrium', '钇', '88.906', 5, 3, 'transition'],
      [40, 'Zr', 'Zirconium', '锆', '91.224', 5, 4, 'transition'],
      [41, 'Nb', 'Niobium', '铌', '92.906', 5, 5, 'transition'],
      [42, 'Mo', 'Molybdenum', '钼', '95.95', 5, 6, 'transition'],
      [43, 'Tc', 'Technetium', '锝', '98', 5, 7, 'transition'],
      [44, 'Ru', 'Ruthenium', '钌', '101.07', 5, 8, 'transition'],
      [45, 'Rh', 'Rhodium', '铑', '102.91', 5, 9, 'transition'],
      [46, 'Pd', 'Palladium', '钯', '106.42', 5, 10, 'transition'],
      [47, 'Ag', 'Silver', '银', '107.87', 5, 11, 'transition'],
      [48, 'Cd', 'Cadmium', '镉', '112.41', 5, 12, 'transition'],
      [49, 'In', 'Indium', '铟', '114.82', 5, 13, 'post-transition'],
      [50, 'Sn', 'Tin', '锡', '118.71', 5, 14, 'post-transition'],
      [51, 'Sb', 'Antimony', '锑', '121.76', 5, 15, 'metalloid'],
      [52, 'Te', 'Tellurium', '碲', '127.60', 5, 16, 'metalloid'],
      [53, 'I', 'Iodine', '碘', '126.90', 5, 17, 'halogen'],
      [54, 'Xe', 'Xenon', '氙', '131.29', 5, 18, 'noble'],

      [55, 'Cs', 'Caesium', '铯', '132.91', 6, 1, 'alkali'],
      [56, 'Ba', 'Barium', '钡', '137.33', 6, 2, 'alkaline'],
      [57, 'La', 'Lanthanum', '镧', '138.91', 6, 3, 'lanthanoid', '57-71'],
      [72, 'Hf', 'Hafnium', '铪', '178.49', 6, 4, 'transition'],
      [73, 'Ta', 'Tantalum', '钽', '180.95', 6, 5, 'transition'],
      [74, 'W', 'Tungsten', '钨', '183.84', 6, 6, 'transition'],
      [75, 'Re', 'Rhenium', '铼', '186.21', 6, 7, 'transition'],
      [76, 'Os', 'Osmium', '锇', '190.23', 6, 8, 'transition'],
      [77, 'Ir', 'Iridium', '铱', '192.22', 6, 9, 'transition'],
      [78, 'Pt', 'Platinum', '铂', '195.08', 6, 10, 'transition'],
      [79, 'Au', 'Gold', '金', '196.97', 6, 11, 'transition'],
      [80, 'Hg', 'Mercury', '汞', '200.59', 6, 12, 'transition'],
      [81, 'Tl', 'Thallium', '铊', '204.38', 6, 13, 'post-transition'],
      [82, 'Pb', 'Lead', '铅', '207.2', 6, 14, 'post-transition'],
      [83, 'Bi', 'Bismuth', '铋', '208.98', 6, 15, 'post-transition'],
      [84, 'Po', 'Polonium', '钋', '209', 6, 16, 'metalloid'],
      [85, 'At', 'Astatine', '砹', '210', 6, 17, 'halogen'],
      [86, 'Rn', 'Radon', '氡', '222', 6, 18, 'noble'],

      [87, 'Fr', 'Francium', '钫', '223', 7, 1, 'alkali'],
      [88, 'Ra', 'Radium', '镭', '226', 7, 2, 'alkaline'],
      [89, 'Ac', 'Actinium', '锕', '227', 7, 3, 'actinoid', '89-103'],
      [104, 'Rf', 'Rutherfordium', '𬬻', '267', 7, 4, 'transition'],
      [105, 'Db', 'Dubnium', '𬭊', '268', 7, 5, 'transition'],
      [106, 'Sg', 'Seaborgium', '𬭳', '269', 7, 6, 'transition'],
      [107, 'Bh', 'Bohrium', '𬭛', '270', 7, 7, 'transition'],
      [108, 'Hs', 'Hassium', '𬭶', '277', 7, 8, 'transition'],
      [109, 'Mt', 'Meitnerium', '鿏', '278', 7, 9, 'transition'],
      [110, 'Ds', 'Darmstadtium', '𫟼', '281', 7, 10, 'transition'],
      [111, 'Rg', 'Roentgenium', '𬬭', '282', 7, 11, 'transition'],
      [112, 'Cn', 'Copernicium', '鎶', '285', 7, 12, 'transition'],
      [113, 'Nh', 'Nihonium', '鉨', '286', 7, 13, 'post-transition'],
      [114, 'Fl', 'Flerovium', '𫓧', '289', 7, 14, 'post-transition'],
      [115, 'Mc', 'Moscovium', '镆', '290', 7, 15, 'post-transition'],
      [116, 'Lv', 'Livermorium', '𫟷', '293', 7, 16, 'post-transition'],
      [117, 'Ts', 'Tennessine', '鿬', '294', 7, 17, 'halogen'],
      [118, 'Og', 'Oganesson', '鿫', '294', 7, 18, 'noble'],
    ];

    /* Remaining f-block elements (58..71 -> slot 57, 90..103 -> slot 89) so all 118 IUPAC elements match */
    var RAW_FBLOCK_28 = [
      [58, 'Ce', 'Cerium', '铈', '140.12', 57, 'lanthanoid'],
      [59, 'Pr', 'Praseodymium', '镨', '140.91', 57, 'lanthanoid'],
      [60, 'Nd', 'Neodymium', '钕', '144.24', 57, 'lanthanoid'],
      [61, 'Pm', 'Promethium', '钷', '145', 57, 'lanthanoid'],
      [62, 'Sm', 'Samarium', '钐', '150.36', 57, 'lanthanoid'],
      [63, 'Eu', 'Europium', '铕', '151.96', 57, 'lanthanoid'],
      [64, 'Gd', 'Gadolinium', '钆', '157.25', 57, 'lanthanoid'],
      [65, 'Tb', 'Terbium', '铽', '158.93', 57, 'lanthanoid'],
      [66, 'Dy', 'Dysprosium', '镝', '162.50', 57, 'lanthanoid'],
      [67, 'Ho', 'Holmium', '钬', '164.93', 57, 'lanthanoid'],
      [68, 'Er', 'Erbium', '铒', '167.26', 57, 'lanthanoid'],
      [69, 'Tm', 'Thulium', '铥', '168.93', 57, 'lanthanoid'],
      [70, 'Yb', 'Ytterbium', '镱', '173.05', 57, 'lanthanoid'],
      [71, 'Lu', 'Lutetium', '镥', '174.97', 57, 'lanthanoid'],

      [90, 'Th', 'Thorium', '钍', '232.04', 89, 'actinoid'],
      [91, 'Pa', 'Protactinium', '镤', '231.04', 89, 'actinoid'],
      [92, 'U', 'Uranium', '铀', '238.03', 89, 'actinoid'],
      [93, 'Np', 'Neptunium', '镎', '237', 89, 'actinoid'],
      [94, 'Pu', 'Plutonium', '钚', '244', 89, 'actinoid'],
      [95, 'Am', 'Americium', '镅', '243', 89, 'actinoid'],
      [96, 'Cm', 'Curium', '锔', '247', 89, 'actinoid'],
      [97, 'Bk', 'Berkelium', '锫', '247', 89, 'actinoid'],
      [98, 'Cf', 'Californium', '锎', '251', 89, 'actinoid'],
      [99, 'Es', 'Einsteinium', '锿', '252', 89, 'actinoid'],
      [100, 'Fm', 'Fermium', '镄', '257', 89, 'actinoid'],
      [101, 'Md', 'Mendelevium', '钔', '258', 89, 'actinoid'],
      [102, 'No', 'Nobelium', '锘', '259', 89, 'actinoid'],
      [103, 'Lr', 'Lawrencium', '铹', '266', 89, 'actinoid'],
    ];

    var ELEMENT_BY_NAME = new Map();
    var SLOT_BY_Z = new Map();

    var ELEMENTS_90 = Object.freeze(
      RAW_SLOTS_90.map(function (r) {
        var item = Object.freeze({
          z: r[0],
          slotZ: r[0],
          symbol: r[1],
          name: r[2],
          zh: r[3],
          mass: r[4],
          row: r[5],
          col: r[6],
          group: r[7],
          numLabel: r[8] || String(r[0]),
        });
        SLOT_BY_Z.set(item.z, item);
        ELEMENT_BY_NAME.set(item.name.toLowerCase(), item);
        return item;
      })
    );

    for (var fi = 0; fi < RAW_FBLOCK_28.length; fi += 1) {
      var fr = RAW_FBLOCK_28[fi];
      var parentSlot = SLOT_BY_Z.get(fr[5]);
      var fItem = Object.freeze({
        z: fr[0],
        slotZ: fr[5],
        symbol: fr[1],
        name: fr[2],
        zh: fr[3],
        mass: fr[4],
        row: parentSlot ? parentSlot.row : 6,
        col: parentSlot ? parentSlot.col : 3,
        group: fr[6],
        numLabel: String(fr[0]),
      });
      ELEMENT_BY_NAME.set(fItem.name.toLowerCase(), fItem);
    }

    /* US/UK IUPAC spelling aliases */
    ELEMENT_BY_NAME.set('aluminum', SLOT_BY_Z.get(13));
    ELEMENT_BY_NAME.set('cesium', SLOT_BY_Z.get(55));
    ELEMENT_BY_NAME.set('sulphur', SLOT_BY_Z.get(16));

    var GROUP_META = {
      nonmetal: { en: 'Reactive Nonmetal', zh: '活泼非金属' },
      noble: { en: 'Noble Gas', zh: '稀有气体' },
      alkali: { en: 'Alkali Metal', zh: '碱金属' },
      alkaline: { en: 'Alkaline Earth Metal', zh: '碱土金属' },
      metalloid: { en: 'Metalloid', zh: '类金属' },
      halogen: { en: 'Halogen', zh: '卤素' },
      'post-transition': { en: 'Post-Transition Metal', zh: '后过渡金属' },
      transition: { en: 'Transition Metal', zh: '过渡金属' },
      lanthanoid: { en: 'Lanthanoid Series', zh: '镧系稀土' },
      actinoid: { en: 'Actinoid Series', zh: '锕系元素' },
    };

    var ELEMENT_LORE = {
      1: {
        en: 'Group 1 · Reactive Nonmetal · Agile High-Throughput Reasoning',
        zh: '第 1 族 · 活泼非金属 · 轻量疾速高吞吐推理核',
      },
      6: {
        en: 'Group 14 · Tetravalent Carbon Core · Flagship Deep Synthesis',
        zh: '第 14 族 · 四价碳基核心 · 旗舰深度推理与工程主力',
      },
      10: {
        en: 'Group 18 · Noble Gas · Luminous Low-Latency Multimodal',
        zh: '第 18 族 · 稀有气体 · 灵动多模态与敏捷响应核',
      },
      18: {
        en: 'Group 18 · Noble Gas · Balanced Precision & Visual Craft',
        zh: '第 18 族 · 稀有气体 · 视觉审美与均衡分析核',
      },
    };

    /* V14.1 Theme-Native Frosted Hairline Micro-Badge Palette Resolver */
    var MINI_BADGE_SOUL_HEX = {
      1: { dark: '#56C8FA', light: '#0284C7' },
      6: { dark: '#669DF6', light: '#2563EB' },
      10: { dark: '#F4845F', light: '#D95D24' },
      18: { dark: '#9B7DF7', light: '#6D28D9' },
      orchestrator: { dark: '#E2B354', light: '#A16207' },
      flash: { dark: '#38BDF8', light: '#0284C7' },
      claude: { dark: '#DF8458', light: '#B45309' },
      gpt: { dark: '#4FD1C5', light: '#0F766E' },
      fallback: { dark: '#8EA4C8', light: '#475569' },
    };

    var MINI_BADGE_THEME_SUBSTRATES = {
      'obsidian-dark': {
        surfaceRgb: [255, 255, 255],
        surfaceBaseAlpha: 0.038,
        tintSurfaceAlpha: 0.092,
        borderRgb: [218, 228, 255],
        borderAlpha: 0.19,
        fgRgb: [204, 212, 226],
        fgTintMix: 0.36,
        borderTintMix: 0.28,
      },
      'warm-dark': {
        surfaceRgb: [245, 236, 222],
        surfaceBaseAlpha: 0.046,
        tintSurfaceAlpha: 0.096,
        borderRgb: [232, 206, 174],
        borderAlpha: 0.22,
        fgRgb: [218, 208, 194],
        fgTintMix: 0.38,
        borderTintMix: 0.30,
      },
      'crystal-light': {
        surfaceRgb: [15, 23, 42],
        surfaceBaseAlpha: 0.056,
        tintSurfaceAlpha: 0.096,
        borderRgb: [15, 23, 42],
        borderAlpha: 0.22,
        fgRgb: [26, 36, 52],
        fgTintMix: 0.24,
        borderTintMix: 0.26,
      },
      'alabaster-light': {
        surfaceRgb: [42, 32, 20],
        surfaceBaseAlpha: 0.062,
        tintSurfaceAlpha: 0.096,
        borderRgb: [42, 32, 20],
        borderAlpha: 0.23,
        fgRgb: [36, 30, 24],
        fgTintMix: 0.22,
        borderTintMix: 0.24,
      },
    };

    /* V14 Google DeepMind Official Spectrum HUD Gem Tokens */
    var CORE_FOUR_ELEMENTS = [
      { slotZ: 1, symbol: 'H' },
      { slotZ: 6, symbol: 'C' },
      { slotZ: 10, symbol: 'Ne' },
      { slotZ: 18, symbol: 'Ar' },
    ];

    var HUD_GEM_STYLES = {
      1: {
        dot: 'linear-gradient(135deg, #38BDF8 0%, #7DD3FC 55%, #BAE6FD 100%)',
        glow: 'rgba(56, 189, 248, 0.36)',
        ring: 'rgba(56, 189, 248, 0.24)',
        haloDark: 'rgba(56, 189, 248, 0.032)',
        haloLight: 'rgba(2, 132, 199, 0.024)',
      },
      6: {
        dot: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 50%, #67E8F9 100%)',
        glow: 'rgba(59, 130, 246, 0.38)',
        ring: 'rgba(96, 165, 250, 0.26)',
        haloDark: 'rgba(59, 130, 246, 0.034)',
        haloLight: 'rgba(29, 78, 216, 0.024)',
      },
      10: {
        dot: 'linear-gradient(135deg, #FF5A3D 0%, #FF6B4A 52%, #FFB347 100%)',
        glow: 'rgba(255, 107, 74, 0.38)',
        ring: 'rgba(255, 138, 92, 0.25)',
        haloDark: 'rgba(255, 107, 74, 0.032)',
        haloLight: 'rgba(234, 88, 12, 0.024)',
      },
      18: {
        dot: 'linear-gradient(135deg, #3B66F5 0%, #7C5CFF 55%, #A78BFA 100%)',
        glow: 'rgba(124, 92, 255, 0.38)',
        ring: 'rgba(139, 92, 246, 0.26)',
        haloDark: 'rgba(124, 92, 255, 0.034)',
        haloLight: 'rgba(109, 40, 217, 0.024)',
      },
      fallback: {
        dot: 'linear-gradient(180deg, #60A5FA 0%, #3B82F6 100%)',
        glow: 'rgba(59, 130, 246, 0.34)',
        ring: 'rgba(96, 165, 250, 0.22)',
        haloDark: 'rgba(59, 130, 246, 0.048)',
        haloLight: 'rgba(37, 99, 235, 0.036)',
      },
      monoDark: {
        dot: 'linear-gradient(180deg, #F1F5F9 0%, #CBD5E1 100%)',
        glow: 'rgba(226, 232, 240, 0.36)',
        ring: 'rgba(226, 232, 240, 0.22)',
        haloDark: 'rgba(208, 216, 230, 0.058)',
        haloLight: 'rgba(100, 116, 139, 0.045)',
      },
      monoLight: {
        dot: 'linear-gradient(180deg, #334155 0%, #0F172A 100%)',
        glow: 'rgba(51, 65, 85, 0.26)',
        ring: 'rgba(51, 65, 85, 0.18)',
        haloDark: 'rgba(208, 216, 230, 0.058)',
        haloLight: 'rgba(71, 85, 105, 0.045)',
      },
    };

    function parseHexRgb255(hex, fallbackRgb) {
      var s = String(hex || '').trim();
      if (s.charAt(0) === '#') s = s.slice(1);
      if (s.length === 3) {
        s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
      }
      if (s.length !== 6) return fallbackRgb || [136, 150, 172];
      var num = parseInt(s, 16);
      if (isNaN(num)) return fallbackRgb || [136, 150, 172];
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    }

    function lerpRgb255(a, b, t) {
      var k = t < 0 ? 0 : t > 1 ? 1 : t;
      return [
        Math.round(a[0] + (b[0] - a[0]) * k),
        Math.round(a[1] + (b[1] - a[1]) * k),
        Math.round(a[2] + (b[2] - a[2]) * k),
      ];
    }

    function rgba255Css(rgb, alpha) {
      var a = Math.round((alpha < 0 ? 0 : alpha > 1 ? 1 : alpha) * 1000) / 1000;
      return 'rgba(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ', ' + a + ')';
    }

    function rgb255ToHex(rgb) {
      var to2 = function (v) {
        var h = Math.max(0, Math.min(255, Math.round(v))).toString(16);
        return h.length === 1 ? '0' + h : h;
      };
      return ('#' + to2(rgb[0]) + to2(rgb[1]) + to2(rgb[2])).toUpperCase();
    }

    function resolveThemeNativeMiniBadgeColors(tintKey, profile) {
      var prof = profile || { id: 'obsidian-dark', isLight: false, isMono: false, accent: 'follow', primaryHex: '#669DF6' };
      var kitId = MINI_BADGE_THEME_SUBSTRATES[prof.id] ? prof.id : prof.isLight ? 'crystal-light' : 'obsidian-dark';
      var sub = MINI_BADGE_THEME_SUBSTRATES[kitId];

      if (prof.isMono || prof.accent === 'mono') {
        var monoFg = prof.isLight
          ? kitId === 'alabaster-light'
            ? '#3B352E'
            : '#334155'
          : kitId === 'warm-dark'
          ? '#CFC8BE'
          : '#C8CDD6';
        return {
          bg: rgba255Css(sub.surfaceRgb, sub.surfaceBaseAlpha + 0.012),
          fg: monoFg,
          border: rgba255Css(sub.borderRgb, sub.borderAlpha),
        };
      }

      var soulEntry = MINI_BADGE_SOUL_HEX[tintKey] || MINI_BADGE_SOUL_HEX.fallback;
      var soulHex = prof.isLight ? soulEntry.light : soulEntry.dark;
      var soulRgb = parseHexRgb255(soulHex, sub.fgRgb);

      var harmonyRgb = soulRgb;
      var acc = String(prof.accent || 'follow');
      if (acc === 'cobalt' || acc === 'iris' || acc === 'amber') {
        var hostAccRgb = parseHexRgb255(prof.primaryHex, soulRgb);
        harmonyRgb = lerpRgb255(hostAccRgb, soulRgb, 0.25);
      } else if (kitId === 'warm-dark' && tintKey === 'orchestrator') {
        harmonyRgb = [228, 182, 98];
      }

      var bgRgb = lerpRgb255(sub.surfaceRgb, harmonyRgb, 0.62);
      var borderRgb = lerpRgb255(sub.borderRgb, harmonyRgb, sub.borderTintMix);
      var fgRgb = lerpRgb255(sub.fgRgb, harmonyRgb, sub.fgTintMix);

      return {
        bg: rgba255Css(bgRgb, sub.tintSurfaceAlpha),
        fg: rgb255ToHex(fgRgb),
        border: rgba255Css(borderRgb, sub.borderAlpha + 0.04),
      };
    }

    /* V12 2026Q4 Authoritative Public Raw Benchmark Registry */
    var BENCHMARK_SOURCE_CITATION =
      'Artificial Analysis v5.0 · Terminal-Bench · SWE-bench (2026Q4)';
    var BENCHMARK_SOURCE_CITATION_SHORT = 'AA v5 · TermBench · SWE-bench (2026Q4)';

    var RADAR_AXES = [
      { key: 'aa', zh: 'AA v5', en: 'AA v5', vertexZh: '推理', vertexEn: 'AA' },
      { key: 'term', zh: 'TermBench', en: 'TermBench', vertexZh: '终端', vertexEn: 'Term' },
      { key: 'sci', zh: 'HLE-D', en: 'HLE-D', vertexZh: '科学', vertexEn: 'Sci' },
      { key: 'swe', zh: 'SWE-Pro', en: 'SWE-Pro', vertexZh: '工程', vertexEn: 'SWE' },
      { key: 'tps', zh: '吞吐极速', en: 'Velocity', vertexZh: '极速', vertexEn: 'Speed' },
    ];

    var BENCHMARK_CEILINGS = {
      aa: 100,
      term: 100,
      'HLE-D': 100,
      'GPQA-D': 100,
      'MMLU-Pro': 100,
      'SWE-Pro': 100,
      AutoBench: 100,
      DeepSWE: 100,
      'SWE-Ver': 100,
      'SWE-Verified': 100,
      tps: 400,
    };

    var BENCHMARK_2026Q4_DB = {
      10: {
        sciName: 'HLE-D',
        sweName: 'AutoBench',
        tps: 110,
        tiers: {
          low: { aa: 47, term: 32.8, sci: 54.2, swe: 64.0 },
          medium: { aa: 55, term: 51.4, sci: 62.8, swe: 72.5 },
          high: { aa: 60, term: 61.9, sci: 68.4, swe: 77.8 },
          xhigh: { aa: 61, term: 63.6, sci: 71.3, swe: 79.3 },
        },
        defaultTier: 'high',
      },
      6: {
        sciName: 'HLE-D',
        sweName: 'SWE-Pro',
        tps: 68,
        tiers: {
          low: { aa: 50, term: 46.5, sci: 55.0, swe: 74.0 },
          medium: { aa: 56, term: 58.4, sci: 63.5, swe: 80.6 },
          high: { aa: 60, term: 65.2, sci: 69.1, swe: 84.5 },
        },
        defaultTier: 'high',
      },
      18: {
        sciName: 'HLE-D',
        sweName: 'AutoBench',
        tps: 82,
        tiers: {
          low: { aa: 42, term: 44.0, sci: 45.0, swe: 62.0 },
          medium: { aa: 47, term: 57.1, sci: 52.4, swe: 69.5 },
          high: { aa: 50, term: 55.1, sci: 56.7, swe: 72.4 },
        },
        defaultTier: 'high',
      },
      1: {
        sciName: 'HLE-D',
        sweName: 'AutoBench',
        tps: 168,
        tiers: {
          low: { aa: 38, term: 18.5, sci: 32.2, swe: 60.5 },
          medium: { aa: 46, term: 41.2, sci: 46.5, swe: 68.4 },
          high: { aa: 51, term: 54.0, sci: 54.6, swe: 74.2 },
          xhigh: { aa: 54, term: 53.5, sci: 58.8, swe: 76.1 },
        },
        defaultTier: 'high',
      },
      'claude-opus': {
        sciName: 'GPQA-D',
        sweName: 'SWE-Pro',
        tps: 54,
        tiers: {
          low: { aa: 51, term: 54.2, sci: 86.4, swe: 79.5 },
          medium: { aa: 57, term: 61.5, sci: 91.2, swe: 85.8 },
          high: { aa: 60, term: 66.4, sci: 93.9, swe: 89.9 },
        },
        defaultTier: 'high',
      },
      'claude-sonnet': {
        sciName: 'GPQA-D',
        sweName: 'SWE-Pro',
        tps: 88,
        tiers: {
          low: { aa: 46, term: 53.0, sci: 85.0, swe: 71.2 },
          medium: { aa: 52, term: 61.8, sci: 90.8, swe: 77.4 },
          high: { aa: 56, term: 70.6, sci: 94.1, swe: 81.3 },
        },
        defaultTier: 'high',
      },
      flash: {
        sciName: 'GPQA-D',
        sweName: 'DeepSWE',
        tps: 215,
        tiers: {
          low: { aa: 25, term: 14.2, sci: 84.0, swe: 64.2 },
          medium: { aa: 28, term: 17.5, sci: 91.5, swe: 70.1 },
          high: { aa: 31, term: 19.7, sci: 95.3, swe: 73.7 },
        },
        defaultTier: 'high',
      },
      'gpt-oss': {
        sciName: 'MMLU-Pro',
        sweName: 'SWE-Verified',
        tps: 135,
        tiers: {
          low: { aa: 44, term: 31.4, sci: 79.2, swe: 33.6 },
          medium: { aa: 44, term: 31.4, sci: 79.2, swe: 33.6 },
          high: { aa: 44, term: 31.4, sci: 79.2, swe: 33.6 },
        },
        defaultTier: 'high',
      },
    };

    var ELEMENT_SPEC_PROFILES = {
      1: {
        badge: '01 · H · AGILE',
        accentHex: '#38BDF8',
        secondaryHex: '#7DD3FC',
        accentHexLight: '#0284C7',
        secondaryHexLight: '#0EA5E9',
        glowRgba: 'rgba(56, 189, 248, 0.28)',
        roleTag: 'HIGH-THROUGHPUT',
        switchSpecZh: 'Sky-Ice Crystal',
        switchSpecEn: 'Sky-Ice Crystal',
        taglineZh: '第 1 族活泼非金属 · 轻量疾速高吞吐并发推理核',
        taglineEn: 'Group 1 Reactive Nonmetal · Agile High-Throughput Reasoning Core',
        scenesZh: ['高频检索', '512K 并发', '极速响应'],
        scenesEn: ['Fast Search', '512K Shard', 'Low Latency'],
      },
      6: {
        badge: '06 · C · PRO',
        accentHex: '#3B82F6',
        secondaryHex: '#67E8F9',
        accentHexLight: '#1D4ED8',
        secondaryHexLight: '#0284C7',
        glowRgba: 'rgba(59, 130, 246, 0.30)',
        roleTag: 'COBALT · PRO',
        switchSpecZh: 'Cobalt Diamond Prism',
        switchSpecEn: 'Cobalt Diamond Prism',
        taglineZh: '第 14 族四价碳基核心 · 旗舰深度合成与复杂工程主力',
        taglineEn: 'Group 14 Tetravalent Carbon · Flagship Deep Synthesis & Architecture',
        scenesZh: ['深度推理', '512K 架构', '代码主力'],
        scenesEn: ['Reasoning', '512K Arch', 'Code Pro'],
      },
      10: {
        badge: '10 · Ne · FLOW',
        accentHex: '#FF6B4A',
        secondaryHex: '#FFB347',
        accentHexLight: '#EA580C',
        secondaryHexLight: '#D97706',
        glowRgba: 'rgba(255, 107, 74, 0.30)',
        roleTag: 'CORAL · FLOW',
        switchSpecZh: 'Coral-Gold Glass',
        switchSpecEn: 'Coral-Gold Glass',
        taglineZh: '第 18 族稀有气体 · 低延迟流式多模态与创意前端核',
        taglineEn: 'Group 18 Noble Gas · Luminous Low-Latency Multimodal & UI Craft',
        scenesZh: ['流式编码', '多模态', '创意前沿'],
        scenesEn: ['Live Coding', 'Multimodal', 'UI Craft'],
      },
      18: {
        badge: '18 · Ar · PRO',
        accentHex: '#7C5CFF',
        secondaryHex: '#4F7CFF',
        accentHexLight: '#6D28D9',
        secondaryHexLight: '#4338CA',
        glowRgba: 'rgba(124, 92, 255, 0.30)',
        roleTag: 'INDIGO · QA',
        switchSpecZh: 'Indigo-Violet Prism',
        switchSpecEn: 'Indigo-Violet Prism',
        taglineZh: '第 18 族稀有气体 · 高审美多模态视觉质检与精密分析核',
        taglineEn: 'Group 18 Noble Gas · High-Aesthetic Visual QA & Balanced Precision',
        scenesZh: ['视觉验证', '512K 审校', '精密分析'],
        scenesEn: ['Visual QA', '512K Audit', 'Precision'],
      },
      fallback: {
        badge: 'ELEMENT · SERIES',
        accentHex: '#60A5FA',
        secondaryHex: '#38BDF8',
        accentHexLight: '#2563EB',
        secondaryHexLight: '#0284C7',
        glowRgba: 'rgba(96, 165, 250, 0.24)',
        roleTag: 'ELEMENT CORE',
        switchSpecZh: 'Crystal Prism',
        switchSpecEn: 'Crystal Prism',
        taglineZh: 'Google 化学元素直连序列 · 原生全模态长窗口推理核',
        taglineEn: 'Google Chemical Element Series · Native Long-Context Core',
        scenesZh: ['通用推理', '代码生成', '512K 长窗'],
        scenesEn: ['Reasoning', 'Code Gen', '512K Ctx'],
      },
    };

    var AUX_MODEL_PRESETS = [
      {
        id: 'orchestrator',
        oledAuxId: 'orchestrator',
        miniKey: 'orchestrator',
        shortLabel: 'Orch',
        subLabel: 'LATCH',
        badgeCode: 'ORCH',
        defaultTitle: 'Orchestrator',
        roleTag: 'DUAL-CORE',
        accentHex: '#8B5CF6',
        accentHexLight: '#6D28D9',
        secondaryHex: '#F5B942',
        secondaryHexLight: '#B45309',
        glowRgba: 'rgba(139, 92, 246, 0.32)',
        taglineZh: '星云紫蓝×暖金自锁编排开关 · 主核规划 + 1H 高速卸载',
        taglineEn: 'Dual-Core Latching Mode Switch · Planner Core + 1H Offload',
        scenesZh: ['双核规划', '512K 路由', '1H 卸载'],
        scenesEn: ['Dual-Core', '512K Route', '1H Offload'],
      },
      {
        id: 'flash',
        oledAuxId: 'flash',
        miniKey: 'flash',
        shortLabel: 'Flash',
        subLabel: '3.8',
        badgeCode: 'FLASH',
        defaultTitle: 'Gemini 3.8 Flash',
        roleTag: 'HYPER-SPEED',
        accentHex: '#00D4FF',
        accentHexLight: '#0284C7',
        secondaryHex: '#67E8F9',
        secondaryHexLight: '#0891B2',
        glowRgba: 'rgba(0, 212, 255, 0.30)',
        taglineZh: '电光青蓝亚秒级响应核 · 大规模代码检索与高频分诊主力',
        taglineEn: 'Sub-Second Hyper-Velocity Core · Rapid Codebase Exploration & Triage',
        scenesZh: ['极速检索', '日志初筛', '高频并发'],
        scenesEn: ['Fast Search', 'Log Triage', 'Parallel'],
      },
      {
        id: 'claude-opus',
        oledAuxId: 'claude',
        miniKey: 'claude',
        shortLabel: 'Opus',
        subLabel: '5.5',
        badgeCode: 'OPUS',
        defaultTitle: 'Claude Opus 5.5',
        roleTag: 'ARTISAN · DEEP',
        accentHex: '#E07A48',
        accentHexLight: '#C25929',
        secondaryHex: '#F4A261',
        secondaryHexLight: '#B45309',
        glowRgba: 'rgba(224, 122, 72, 0.30)',
        taglineZh: 'Anthropic 陶土暖珀晶体旗舰 · 深度审计、架构思辨与细腻写作核',
        taglineEn: 'Flagship Artisan Reasoning · Deep Code Audit & Nuanced Synthesis',
        scenesZh: ['深度审阅', '架构思辨', '精工写作'],
        scenesEn: ['Code Audit', 'Deep Debug', 'Craft'],
      },
      {
        id: 'claude-sonnet',
        oledAuxId: 'claude',
        miniKey: 'claude',
        shortLabel: 'Sonnet',
        subLabel: '5.5',
        badgeCode: 'SONNET',
        defaultTitle: 'Claude Sonnet 5.5',
        roleTag: 'AGILE · CODE',
        accentHex: '#D97742',
        accentHexLight: '#B45309',
        secondaryHex: '#F4B26A',
        secondaryHexLight: '#D97706',
        glowRgba: 'rgba(217, 119, 66, 0.28)',
        taglineZh: 'Anthropic 陶土暖珀敏捷编码核 · 高频组件构建与工具链协同主力',
        taglineEn: 'Balanced Agile Coding Core · Rapid UI Engineering & Tool Use',
        scenesZh: ['前端精工', '敏捷迭代', '工具协同'],
        scenesEn: ['UI Craft', 'Fast Build', 'Tool Use'],
      },
      {
        id: 'gpt-oss',
        oledAuxId: 'gpt',
        miniKey: 'gpt',
        shortLabel: 'GPT',
        subLabel: '120B',
        badgeCode: 'GPT',
        defaultTitle: 'GPT-OSS 120B',
        roleTag: 'MATRIX · LOGIC',
        accentHex: '#4FD1C5',
        accentHexLight: '#0F766E',
        secondaryHex: '#99F6E4',
        secondaryHexLight: '#0D9488',
        glowRgba: 'rgba(79, 209, 197, 0.28)',
        taglineZh: '极简银青冰薄荷逻辑矩阵推理核 · 后端逻辑交叉核验与开放权重推理',
        taglineEn: 'Silver-Mint Logic Matrix · Backend Cross-Verification & Math',
        scenesZh: ['算法推演', '后端盲审', '逻辑校验'],
        scenesEn: ['Algorithms', 'Audit', 'Logic Check'],
      },
      {
        id: 'blind',
        oledAuxId: 'standby',
        miniKey: 'fallback',
        shortLabel: '—',
        subLabel: 'LOCK',
        badgeCode: 'AUX',
        defaultTitle: 'Aux Macro Slot — Reserved',
        roleTag: 'RESERVED',
        accentHex: '#64748B',
        accentHexLight: '#475569',
        secondaryHex: '#475569',
        secondaryHexLight: '#334155',
        glowRgba: 'rgba(100, 116, 139, 0.22)',
        taglineZh: '定制 CNC 铝合金 2x3 副盘预留扩展键位 · 暗刻阳极盲键',
        taglineEn: 'Bespoke CNC 2x3 Aux Macro Pad Reserved Anodized Blind Keycap',
        scenesZh: ['扩展席位', '暗刻盲键', 'AUX-06'],
        scenesEn: ['Reserved', 'Blind Cap', 'AUX-06'],
      },
    ];

    function normalizeZhEffortWord(word) {
      if (word === '超高' || word === '极高' || word === '超深') return 'xhigh';
      if (word === '中' || word === '中等' || word === '中思考') return 'medium';
      if (word === '低' || word === '低思考' || word === '极低' || word === '最低') return 'low';
      if (word === '关闭') return 'off';
      if (word === '自动') return 'auto';
      return 'high';
    }

    function normalizeEnEffortWord(word) {
      var w = String(word || '').toLowerCase();
      if (w === 'extra') return 'xhigh';
      if (w === 'med') return 'medium';
      return w;
    }

    function stripEffortSuffixFromLabel(rawLabel) {
      var clean = String(rawLabel || '').replace(/^.*?\bcurrent:\s*/i, '').trim();
      var effort = '';
      var hasExplicit = false;
      var zhM = ZH_EFFORT_PAREN_RE.exec(clean);
      if (zhM) {
        effort = normalizeZhEffortWord(zhM[1]);
        clean = clean.slice(0, zhM.index).trim();
        hasExplicit = true;
      } else {
        var enM = EN_EFFORT_PAREN_RE.exec(clean);
        if (enM) {
          effort = normalizeEnEffortWord(enM[1]);
          clean = clean.slice(0, enM.index).trim();
          hasExplicit = true;
        } else {
          var bareEn = /\s+(extra\s+high|xhigh|extra|max|high|medium|med|low|minimal|off)\s*$/i.exec(clean);
          if (bareEn) {
            var rEff = bareEn[1].toLowerCase().replace(/\s+/g, '');
            effort = rEff === 'extrahigh' ? 'xhigh' : normalizeEnEffortWord(rEff);
            clean = clean.slice(0, bareEn.index).trim();
            hasExplicit = true;
          } else {
            var bareZh =
              /\s+(超高思考|极高思考|高思考|中等思考|中思考|低思考|极低思考|最低思考|超深|超高|极高|中等|极低|最低|自动|关闭|高|中|低)\s*$/.exec(
                clean
              );
            if (bareZh) {
              effort = normalizeZhEffortWord(bareZh[1].replace(/思考$/, ''));
              clean = clean.slice(0, bareZh.index).trim();
              hasExplicit = true;
            }
          }
        }
      }
      return {
        baseName: clean || String(rawLabel || '').trim(),
        effort: effort && EFFORT_LABELS[effort] ? effort : '',
        hasExplicitEffort: hasExplicit,
      };
    }

    /**
     * Parse a raw model label or host modelOption into a Google chemical element descriptor.
     * Strictly rejects Orchestrator, Flash, Claude, GPT/OpenAI/Codex, and custom models.
     */
    function parseElementModelLabel(input) {
      if (!input) return null;
      var rawLabel = '';
      var modelId = '';
      if (typeof input === 'string') {
        rawLabel = input.trim();
      } else if (typeof input === 'object') {
        if (input.isCustom) return null;
        rawLabel = typeof input.label === 'string' ? input.label.trim() : '';
        modelId = typeof input.modelId === 'string' ? input.modelId.trim() : '';
      }
      if (!rawLabel) return null;
      if (EXCLUDED_FAMILY_RE.test(rawLabel) || (modelId && EXCLUDED_FAMILY_RE.test(modelId))) {
        return null;
      }

      var baseName = rawLabel.replace(/^.*?\bcurrent:\s*/i, '').trim();
      var effort = '';
      var hasExplicitEffort = false;

      var zhMatch = ZH_EFFORT_PAREN_RE.exec(baseName);
      if (zhMatch) {
        effort = normalizeZhEffortWord(zhMatch[1]);
        baseName = baseName.slice(0, zhMatch.index).trim();
        hasExplicitEffort = true;
      } else {
        var enMatch = EN_EFFORT_PAREN_RE.exec(baseName);
        if (enMatch) {
          effort = normalizeEnEffortWord(enMatch[1]);
          baseName = baseName.slice(0, enMatch.index).trim();
          hasExplicitEffort = true;
        } else {
          var bareEnMatch = /\s+(extra\s+high|xhigh|extra|max|high|medium|med|low|minimal|off)\s*$/i.exec(baseName);
          if (bareEnMatch) {
            var rawEff = bareEnMatch[1].toLowerCase().replace(/\s+/g, '');
            effort = rawEff === 'extrahigh' ? 'xhigh' : normalizeEnEffortWord(rawEff);
            baseName = baseName.slice(0, bareEnMatch.index).trim();
            hasExplicitEffort = true;
          } else {
            var bareZhMatch =
              /\s+(超高思考|极高思考|高思考|中等思考|中思考|低思考|极低思考|最低思考|超深|超高|极高|中等|极低|最低|自动|关闭|高|中|低)\s*$/.exec(
                baseName
              );
            if (bareZhMatch) {
              effort = normalizeZhEffortWord(bareZhMatch[1].replace(/思考$/, ''));
              baseName = baseName.slice(0, bareZhMatch.index).trim();
              hasExplicitEffort = true;
            }
          }
        }
      }

      if (!baseName || EXCLUDED_FAMILY_RE.test(baseName)) return null;
      if (effort === 'auto') return null;

      var tokens = baseName
        .replace(/[^a-zA-Z0-9.]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (!tokens.length) return null;

      var hasGooglePrefix = /\b(?:gemini|google)\b/i.test(baseName) || /\bgemini\b/i.test(modelId);
      if (!hasGooglePrefix) return null;

      var matchedElement = null;
      for (var i = tokens.length - 1; i >= 0; i -= 1) {
        var tok = tokens[i].toLowerCase();
        if (tok === 'gemini' || tok === 'google') continue;
        if (/^\d+(?:\.\d+)*$/.test(tok)) continue;
        var elHit = ELEMENT_BY_NAME.get(tok);
        if (elHit) {
          matchedElement = elHit;
          break;
        }
        return null;
      }

      if (!matchedElement) return null;
      var normEffort = effort && EFFORT_LABELS[effort] ? effort : 'medium';
      var slot = SLOT_BY_Z.get(matchedElement.slotZ) || matchedElement;

      return {
        z: matchedElement.z,
        slotZ: slot.z,
        symbol: slot.symbol,
        elementSymbol: matchedElement.symbol,
        name: slot.name,
        elementName: matchedElement.name,
        zh: slot.zh,
        mass: slot.mass,
        group: slot.group,
        baseName: baseName,
        effort: normEffort,
        effortLabel: hasExplicitEffort ? EFFORT_LABELS[normEffort] || normEffort : 'Default',
        hasExplicitEffort: hasExplicitEffort,
      };
    }

    /**
     * Match & aggregate Google chemical element models from host `modelOptions` (and optional `effortIndex`).
     * Returns a sorted Array of matched element entries, augmented with `.byZ` and `.bySymbol` Maps.
     */
    function matchGoogleElementModels(modelOptions, effortIndex) {
      var grouped = new Map();

      function ingestOption(opt, forcedEffort) {
        if (!opt) return;
        var optionObj = typeof opt === 'string' ? { label: opt, value: opt } : opt;
        if (typeof optionObj.label !== 'string') return;
        var parsed = parseElementModelLabel(optionObj);
        if (!parsed) return;

        var eff = forcedEffort ? normalizeEnEffortWord(forcedEffort) : parsed.effort;
        if (!EFFORT_LABELS[eff]) eff = parsed.effort || 'medium';

        var entry = grouped.get(parsed.slotZ);
        if (!entry) {
          var slot = SLOT_BY_Z.get(parsed.slotZ);
          entry = {
            z: parsed.z,
            slotZ: parsed.slotZ,
            symbol: slot ? slot.symbol : parsed.symbol,
            name: parsed.elementName || parsed.name,
            zh: slot ? slot.zh : parsed.zh,
            mass: slot ? slot.mass : parsed.mass,
            group: slot ? slot.group : parsed.group,
            baseName: parsed.baseName,
            _byEffort: new Map(),
          };
          grouped.set(parsed.slotZ, entry);
        }
        if (!entry._byEffort.has(eff)) {
          entry._byEffort.set(eff, {
            effort: eff,
            label: parsed.hasExplicitEffort || forcedEffort ? EFFORT_LABELS[eff] || eff : 'Default',
            option: optionObj,
            modelOption: optionObj,
          });
        }
      }

      if (Array.isArray(modelOptions)) {
        for (var i = 0; i < modelOptions.length; i += 1) {
          ingestOption(modelOptions[i], '');
        }
      }

      if (effortIndex instanceof Map) {
        effortIndex.forEach(function (innerMap) {
          if (!(innerMap instanceof Map)) return;
          innerMap.forEach(function (opt, effKey) {
            ingestOption(opt, String(effKey || ''));
          });
        });
      }

      var result = [];
      var byZ = new Map();
      var bySymbol = new Map();

      var sortedKeys = Array.from(grouped.keys()).sort(function (a, b) {
        return a - b;
      });

      for (var k = 0; k < sortedKeys.length; k += 1) {
        var slotZ = sortedKeys[k];
        var raw = grouped.get(slotZ);
        var levels = [];
        for (var ei = 0; ei < EFFORT_ORDER.length; ei += 1) {
          var ek = EFFORT_ORDER[ei];
          if (raw._byEffort.has(ek)) {
            levels.push(raw._byEffort.get(ek));
          }
        }
        var finalized = {
          z: raw.z,
          slotZ: raw.slotZ,
          symbol: raw.symbol,
          name: raw.name,
          elementName: raw.name,
          zh: raw.zh,
          mass: raw.mass,
          group: raw.group,
          baseName: raw.baseName,
          levels: levels,
          defaultOption: levels.length ? levels[levels.length - 1].option : null,
        };
        result.push(finalized);
        byZ.set(slotZ, finalized);
        bySymbol.set(finalized.symbol, finalized);
      }

      Object.defineProperty(result, 'byZ', { value: byZ, enumerable: false });
      Object.defineProperty(result, 'bySymbol', { value: bySymbol, enumerable: false });
      return result;
    }

    /**
     * Resolve 2026Q4 public benchmark metrics for a known model key.
     * Unknown / unbenchmarked models strictly return `{ isKnownBenchmark: false, scores: null }`
     * and NEVER fall back to Carbon (6) or GPT-OSS scores.
     */
    function resolveBenchmarkMetrics(benchKey, effortCode, zh, isAvailable) {
      var useZh = Boolean(zh);
      var normEff = String(effortCode || '').toLowerCase();

      if (isAvailable === false) {
        return {
          isKnownBenchmark: false,
          scores: null,
          ratios: null,
          rawValues: null,
          rows: [],
          compactText: useZh ? '未开放席位' : 'Locked Slot',
          effort: normEff,
          isAvailable: false,
        };
      }

      var hasRecord =
        benchKey !== undefined &&
        benchKey !== null &&
        Object.prototype.hasOwnProperty.call(BENCHMARK_2026Q4_DB, benchKey);
      var rec = hasRecord ? BENCHMARK_2026Q4_DB[benchKey] : null;
      if (!rec) {
        return {
          isKnownBenchmark: false,
          scores: null,
          ratios: null,
          rawValues: null,
          rows: [],
          compactText: useZh ? '暂无权威跑分数据' : 'No Benchmark Data',
          effort: normEff,
          isAvailable: true,
        };
      }

      if (normEff === 'max' || normEff === 'extra') normEff = 'xhigh';
      if (normEff === 'minimal' || normEff === 'off') normEff = 'low';
      var tier =
        rec.tiers[normEff] ||
        (normEff === 'xhigh' && rec.tiers.high) ||
        rec.tiers[rec.defaultTier] ||
        rec.tiers.high ||
        rec.tiers.medium;

      var sciCeil = BENCHMARK_CEILINGS[rec.sciName] || 100;
      var sweCeil = BENCHMARK_CEILINGS[rec.sweName] || 100;
      var r0 = Math.max(0.06, Math.min(1.0, tier.aa / BENCHMARK_CEILINGS.aa));
      var r1 = Math.max(0.06, Math.min(1.0, tier.term / BENCHMARK_CEILINGS.term));
      var r2 = Math.max(0.06, Math.min(1.0, tier.sci / sciCeil));
      var r3 = Math.max(0.06, Math.min(1.0, tier.swe / sweCeil));
      var r4 = Math.max(0.06, Math.min(1.0, rec.tps / BENCHMARK_CEILINGS.tps));

      var sweDisplayLbl = rec.sweName === 'SWE-Verified' ? 'SWE-Ver' : rec.sweName;
      var aaStr = String(tier.aa);
      var termStr = tier.term.toFixed(1) + '%';
      var sciStr = tier.sci.toFixed(1) + '%';
      var sweStr = tier.swe.toFixed(1) + '%';
      var tpsStr = rec.tps + ' tok/s';
      var scoresArr = [r0, r1, r2, r3, r4];

      return {
        isKnownBenchmark: true,
        scores: scoresArr,
        ratios: scoresArr.slice(),
        rawValues: [tier.aa, tier.term, tier.sci, tier.swe, rec.tps],
        rows: [
          { label: 'AA v5', valText: aaStr, fillPct: Math.round(r0 * 100), raw: tier.aa, unit: 'int' },
          { label: 'TermBench', valText: termStr, fillPct: Math.round(r1 * 100), raw: tier.term, unit: 'pct' },
          { label: rec.sciName, valText: sciStr, fillPct: Math.round(r2 * 100), raw: tier.sci, unit: 'pct' },
          { label: sweDisplayLbl, valText: sweStr, fillPct: Math.round(r3 * 100), raw: tier.swe, unit: 'pct' },
          { label: useZh ? '吞吐速率' : 'Velocity', valText: tpsStr, fillPct: Math.round(r4 * 100), raw: rec.tps, unit: 'tps' },
        ],
        compactText: 'AA ' + aaStr + ' · Term ' + termStr + ' · ' + tpsStr,
        effort: normEff || rec.defaultTier,
        isAvailable: true,
      };
    }

    function readNativeOptionDescription(optionObj) {
      if (!optionObj || typeof optionObj !== 'object') return '';
      var cand =
        typeof optionObj.description === 'string'
          ? optionObj.description
          : typeof optionObj.subtitle === 'string'
          ? optionObj.subtitle
          : typeof optionObj.detail === 'string'
          ? optionObj.detail
          : '';
      return cand.trim();
    }

    function buildNeutralAuxPreset(id, baseName, shortLabel, subLabel, badgeCode, nativeDesc, styleHint) {
      var title = baseName || shortLabel || 'Native Model';
      var desc = nativeDesc ? String(nativeDesc).trim() : '';
      var isClaudeFamily = styleHint === 'claude';
      return {
        id: id,
        oledAuxId: isClaudeFamily ? 'claude' : 'standby',
        miniKey: isClaudeFamily ? 'claude' : 'fallback',
        shortLabel: shortLabel || 'Aux',
        subLabel: subLabel || 'EXT',
        badgeCode: badgeCode || 'AUX',
        defaultTitle: title,
        roleTag: isClaudeFamily ? 'CLAUDE · NATIVE' : 'NATIVE · MODEL',
        accentHex: isClaudeFamily ? '#D97742' : '#8EA4C8',
        accentHexLight: isClaudeFamily ? '#B45309' : '#475569',
        secondaryHex: isClaudeFamily ? '#F4B26A' : '#A5B4FC',
        secondaryHexLight: isClaudeFamily ? '#D97706' : '#64748B',
        glowRgba: isClaudeFamily ? 'rgba(217, 119, 66, 0.24)' : 'rgba(142, 164, 200, 0.24)',
        taglineZh: desc || title + ' · 原生模型配置（暂无 2026Q4 基准跑分）',
        taglineEn: desc || title + ' · Native model configuration (no benchmark data)',
        scenesZh: ['原生模型', '推理档位', '扩展席位'],
        scenesEn: ['Native', 'Thinking', 'Ext Slot'],
      };
    }

    function extractShortToken(baseName) {
      var cleanShort = String(baseName || '')
        .replace(/[^A-Za-z0-9]+/g, ' ')
        .trim()
        .split(/\s+/)[0] || 'Aux';
      if (cleanShort.length > 6) cleanShort = cleanShort.slice(0, 6);
      return cleanShort;
    }

    function extractSubVersionToken(baseName) {
      var mSize = /\b(\d+[bBmM])\b/.exec(baseName);
      if (mSize) return mSize[1].toUpperCase();
      var mVer = /\b([vVrR]?\d+(?:\.\d+)?)\b/.exec(baseName);
      if (mVer) return mVer[1].toUpperCase();
      return 'EXT';
    }

    /**
     * Classify a non-element host model option without ever borrowing GPT-OSS preset/scores
     * for unknown or unbenchmarked models.
     */
    function classifyNonElementOption(optionObj, forcedEffortKey) {
      var opt = typeof optionObj === 'string' ? { label: optionObj, value: optionObj } : optionObj || {};
      var rawLabel = typeof opt.label === 'string' ? opt.label.trim() : '';
      var modelId = typeof opt.modelId === 'string' ? opt.modelId.trim() : '';
      var nativeDesc = readNativeOptionDescription(opt);
      var hay = (rawLabel + ' ' + modelId).toLowerCase();

      if (/orchestrator|编排|调度器/.test(hay)) {
        var isVariant = /\(/.test(rawLabel);
        return {
          groupKey: 'orchestrator',
          priority: 0,
          preset: AUX_MODEL_PRESETS[0],
          baseName: 'Orchestrator',
          nativeDescription: nativeDesc,
          variantEffort: '',
          variantLabel: '',
          preferAsDefault: !isVariant,
          isKnownBenchmark: false,
        };
      }

      var stripped = stripEffortSuffixFromLabel(rawLabel);
      var effResolved = forcedEffortKey ? normalizeEnEffortWord(forcedEffortKey) : stripped.effort;
      var hasExp = Boolean(forcedEffortKey || stripped.hasExplicitEffort);
      if (!EFFORT_LABELS[effResolved]) effResolved = '';

      if (/\bflash\b/.test(hay)) {
        var verFlash = /\b(\d+\.\d+)\b/.exec(stripped.baseName);
        var fEff = effResolved || 'high';
        return {
          groupKey: 'flash',
          priority: 1,
          preset: AUX_MODEL_PRESETS[1],
          baseName: stripped.baseName,
          nativeDescription: nativeDesc,
          subLabelOverride: verFlash ? verFlash[1] : 'FAST',
          variantEffort: fEff,
          variantLabel: hasExp ? EFFORT_LABELS[fEff] || fEff : 'Adaptive',
          preferAsDefault: !hasExp || fEff === 'high',
          isKnownBenchmark: true,
        };
      }

      if (/\bopus\b/.test(hay)) {
        var verOpus = /\b(\d+(?:\.\d+)?)\b/.exec(stripped.baseName);
        var oEff = effResolved || 'high';
        return {
          groupKey: 'claude-opus',
          priority: 2,
          preset: AUX_MODEL_PRESETS[2],
          baseName: stripped.baseName,
          nativeDescription: nativeDesc,
          subLabelOverride: verOpus ? verOpus[1] : 'DEEP',
          variantEffort: oEff,
          variantLabel: hasExp ? EFFORT_LABELS[oEff] || oEff : 'High',
          preferAsDefault: !hasExp || oEff === 'high',
          isKnownBenchmark: true,
        };
      }

      if (/\bsonnet\b/.test(hay)) {
        var verSonnet = /\b(\d+(?:\.\d+)?)\b/.exec(stripped.baseName);
        var sEff = effResolved || 'high';
        return {
          groupKey: 'claude-sonnet',
          priority: 3,
          preset: AUX_MODEL_PRESETS[3],
          baseName: stripped.baseName,
          nativeDescription: nativeDesc,
          shortLabelOverride: 'Sonnet',
          badgeCodeOverride: 'SONNET',
          subLabelOverride: verSonnet ? verSonnet[1] : 'CODE',
          variantEffort: sEff,
          variantLabel: hasExp ? EFFORT_LABELS[sEff] || sEff : 'Adaptive',
          preferAsDefault: !hasExp || sEff === 'high',
          isKnownBenchmark: true,
        };
      }

      if (/\b(?:haiku|claude|anthropic)\b/.test(hay)) {
        var isHaiku = /\bhaiku\b/.test(hay);
        var clShort = isHaiku ? 'Haiku' : 'Claude';
        var clBadge = isHaiku ? 'HAIKU' : 'CLAUDE';
        var clSub = extractSubVersionToken(stripped.baseName);
        var clEff = effResolved || 'high';
        var clGroup = isHaiku ? 'claude-haiku' : 'custom:' + stripped.baseName.toLowerCase();
        return {
          groupKey: clGroup,
          priority: isHaiku ? 3.5 : 3.7,
          preset: buildNeutralAuxPreset(clGroup, stripped.baseName, clShort, clSub, clBadge, nativeDesc, 'claude'),
          baseName: stripped.baseName,
          nativeDescription: nativeDesc,
          shortLabelOverride: clShort,
          badgeCodeOverride: clBadge,
          subLabelOverride: clSub,
          variantEffort: clEff,
          variantLabel: hasExp ? EFFORT_LABELS[clEff] || clEff : 'Default',
          preferAsDefault: !hasExp || clEff === 'high',
          isKnownBenchmark: false,
        };
      }

      if (/\bgpt[-_\s]?oss\b/.test(hay)) {
        var subGpt = /\b(\d+[bB])\b/.exec(stripped.baseName);
        var gEff = effResolved || 'medium';
        return {
          groupKey: 'gpt-oss',
          priority: 4,
          preset: AUX_MODEL_PRESETS[4],
          baseName: stripped.baseName,
          nativeDescription: nativeDesc,
          shortLabelOverride: 'GPT',
          badgeCodeOverride: 'GPT',
          subLabelOverride: subGpt ? subGpt[1].toUpperCase() : 'OSS',
          variantEffort: gEff,
          variantLabel: hasExp ? EFFORT_LABELS[gEff] || gEff : 'Adaptive',
          preferAsDefault: !hasExp || gEff === 'high' || gEff === 'medium',
          isKnownBenchmark: true,
        };
      }

      var cleanShort = extractShortToken(stripped.baseName);
      var cleanSub = extractSubVersionToken(stripped.baseName);
      var cleanBadge = cleanShort.toUpperCase();
      var customKey = 'custom:' + stripped.baseName.toLowerCase();
      var cEff = effResolved || 'high';
      return {
        groupKey: customKey,
        priority: 5,
        preset: buildNeutralAuxPreset(customKey, stripped.baseName, cleanShort, cleanSub, cleanBadge, nativeDesc, ''),
        baseName: stripped.baseName,
        nativeDescription: nativeDesc,
        shortLabelOverride: cleanShort,
        badgeCodeOverride: cleanBadge,
        subLabelOverride: cleanSub,
        variantEffort: cEff,
        variantLabel: hasExp ? EFFORT_LABELS[cEff] || cEff : 'Default',
        preferAsDefault: true,
        isKnownBenchmark: false,
      };
    }

    function buildBlindAuxSlot(slotIndex) {
      var bp = AUX_MODEL_PRESETS[5];
      return {
        slotIndex: slotIndex,
        auxIndex: slotIndex,
        id: 'blind-' + slotIndex,
        groupKey: 'blind-' + slotIndex,
        oledAuxId: 'standby',
        miniKey: 'fallback',
        shortLabel: bp.shortLabel,
        subLabel: bp.subLabel,
        badgeCode: bp.badgeCode,
        title: bp.defaultTitle,
        roleTag: bp.roleTag,
        accentHex: bp.accentHex,
        accentHexLight: bp.accentHexLight,
        secondaryHex: bp.secondaryHex,
        secondaryHexLight: bp.secondaryHexLight,
        glowRgba: bp.glowRgba,
        taglineZh: bp.taglineZh,
        taglineEn: bp.taglineEn,
        tagline: bp.taglineEn,
        scenesZh: bp.scenesZh,
        scenesEn: bp.scenesEn,
        scenes: bp.scenesEn.slice(),
        nativeDescription: '',
        isKnownBenchmark: false,
        scores: null,
        available: false,
        levels: [],
        defaultOption: null,
        allOptions: [],
      };
    }

    function unwrapAuxList(list) {
      if (Array.isArray(list)) return list;
      if (list && Array.isArray(list.allAuxModels)) return list.allAuxModels;
      return [];
    }

    function getAuxPageCount(list) {
      var arr = unwrapAuxList(list);
      if (!arr.length) return 0;
      return Math.ceil(arr.length / AUX_PAGE_SIZE);
    }

    function getAuxPageSlice(list, page) {
      var arr = unwrapAuxList(list);
      if (!arr.length) return [];
      var pageCount = Math.ceil(arr.length / AUX_PAGE_SIZE);
      var p = Number(page);
      if (!Number.isFinite(p) || p < 0) p = 0;
      p = Math.floor(p);
      if (p >= pageCount) p = pageCount - 1;
      var start = p * AUX_PAGE_SIZE;
      return arr.slice(start, start + AUX_PAGE_SIZE);
    }

    function findAuxPageForId(list, id) {
      var arr = unwrapAuxList(list);
      if (!arr.length || id === undefined || id === null || id === '') return -1;
      var target = String(id).trim().toLowerCase();
      for (var i = 0; i < arr.length; i += 1) {
        var item = arr[i];
        if (!item) continue;
        if (
          (item.id !== undefined && String(item.id).toLowerCase() === target) ||
          (item.groupKey !== undefined && String(item.groupKey).toLowerCase() === target) ||
          (item.title !== undefined && String(item.title).toLowerCase() === target) ||
          (item.defaultOption &&
            ((item.defaultOption.modelId && String(item.defaultOption.modelId).toLowerCase() === target) ||
              (item.defaultOption.value && String(item.defaultOption.value).toLowerCase() === target) ||
              (item.defaultOption.label && String(item.defaultOption.label).toLowerCase() === target)))
        ) {
          return Math.floor(i / AUX_PAGE_SIZE);
        }
      }
      return -1;
    }

    /**
     * Pad any page slice (< 6 items) to a full 6-slot 2x3 macro pad page with blind keycaps.
     */
    function padAuxPageSlots(pageSlice) {
      var out = Array.isArray(pageSlice) ? pageSlice.slice(0, AUX_PAGE_SIZE) : [];
      for (var i = out.length; i < AUX_PAGE_SIZE; i += 1) {
        out.push(buildBlindAuxSlot(i));
      }
      return out;
    }

    /**
     * Extract all non-element host models into a sorted array (zero 6-slot truncation).
     * Slot #0 is prioritized for Orchestrator latching toggle when present.
     * Augments the returned array with non-enumerable `.allAuxModels` (all real matched models)
     * and supports pagination via `AUX_PAGE_SIZE`, `getAuxPageCount`, `getAuxPageSlice`, `findAuxPageForId`.
     */
    function matchHostAuxModels(modelOptions, effortIndex, orchestratorPlanners, options) {
      var opts = options && typeof options === 'object' ? options : {};
      var useZh = Boolean(opts.zh);
      var hasHostMenu = Array.isArray(modelOptions) && modelOptions.length > 0;

      if (!hasHostMenu) {
        var demoOut = [];
        var demoReal = [];
        for (var di = 0; di < AUX_PAGE_SIZE; di += 1) {
          var dp = AUX_MODEL_PRESETS[di];
          var isDemoAvail = di < 5;
          var demoOpt = isDemoAvail
            ? { label: dp.defaultTitle, value: dp.id, modelId: dp.id }
            : null;
          var demoBench = resolveBenchmarkMetrics(dp.id, 'high', useZh, isDemoAvail);
          var demoSlot = {
            slotIndex: di,
            auxIndex: di,
            id: dp.id,
            groupKey: dp.id,
            oledAuxId: dp.oledAuxId,
            miniKey: dp.miniKey,
            shortLabel: dp.shortLabel,
            subLabel: dp.subLabel,
            badgeCode: dp.badgeCode,
            title: dp.defaultTitle,
            roleTag: dp.roleTag,
            accentHex: dp.accentHex,
            accentHexLight: dp.accentHexLight || dp.accentHex,
            secondaryHex: dp.secondaryHex,
            secondaryHexLight: dp.secondaryHexLight || dp.secondaryHex,
            glowRgba: dp.glowRgba,
            taglineZh: dp.taglineZh,
            taglineEn: dp.taglineEn,
            tagline: useZh ? dp.taglineZh : dp.taglineEn,
            scenesZh: dp.scenesZh,
            scenesEn: dp.scenesEn,
            scenes: (useZh ? dp.scenesZh : dp.scenesEn).slice(),
            nativeDescription: '',
            isKnownBenchmark: Boolean(demoBench.isKnownBenchmark),
            scores: demoBench.isKnownBenchmark && demoBench.scores ? demoBench.scores.slice() : null,
            available: isDemoAvail,
            levels:
              isDemoAvail && dp.id !== 'orchestrator'
                ? [{ effort: 'high', label: 'Adaptive', option: demoOpt, modelOption: demoOpt }]
                : [],
            defaultOption: demoOpt,
            allOptions: demoOpt ? [demoOpt] : [],
          };
          demoOut.push(demoSlot);
          if (isDemoAvail) demoReal.push(demoSlot);
        }
        Object.defineProperty(demoOut, 'allAuxModels', { value: demoReal, enumerable: false });
        return demoOut;
      }

      var groups = new Map();
      var orderCounter = 0;

      function ingestAuxOpt(rawOpt, forcedEffKey) {
        if (!rawOpt) return;
        var optObj =
          typeof rawOpt === 'string'
            ? { label: rawOpt, value: rawOpt }
            : rawOpt.nodeType === 1
            ? { label: String(rawOpt.textContent || '').trim(), _domNode: rawOpt }
            : rawOpt;
        if (!optObj || typeof optObj.label !== 'string' || !optObj.label.trim()) return;
        if (parseElementModelLabel(optObj)) return;

        var cls = classifyNonElementOption(optObj, forcedEffKey);
        var g = groups.get(cls.groupKey);
        if (!g) {
          g = {
            groupKey: cls.groupKey,
            priority: cls.priority,
            order: orderCounter++,
            preset: cls.preset,
            baseName: cls.baseName,
            nativeDescription: cls.nativeDescription || '',
            shortLabel: cls.shortLabelOverride || cls.preset.shortLabel,
            subLabel: cls.subLabelOverride || cls.preset.subLabel,
            badgeCode: cls.badgeCodeOverride || cls.preset.badgeCode,
            byEffort: new Map(),
            defaultOption: optObj,
            hasPreferredDefault: Boolean(cls.preferAsDefault),
            allOptions: [],
          };
          groups.set(cls.groupKey, g);
        } else if (!g.nativeDescription && cls.nativeDescription) {
          g.nativeDescription = cls.nativeDescription;
        }

        if (g.allOptions.indexOf(optObj) === -1) {
          g.allOptions.push(optObj);
        }
        if (!g.hasPreferredDefault && cls.preferAsDefault) {
          g.defaultOption = optObj;
          g.hasPreferredDefault = true;
        }
        if (cls.groupKey !== 'orchestrator') {
          var effCode = cls.variantEffort || 'high';
          if (!g.byEffort.has(effCode)) {
            g.byEffort.set(effCode, {
              effort: effCode,
              label: cls.variantLabel || 'Adaptive',
              option: optObj,
              modelOption: optObj,
            });
          }
        }
      }

      for (var i = 0; i < modelOptions.length; i += 1) {
        ingestAuxOpt(modelOptions[i], '');
      }
      if (effortIndex instanceof Map) {
        effortIndex.forEach(function (innerMap) {
          if (!(innerMap instanceof Map)) return;
          innerMap.forEach(function (opt, effKey) {
            ingestAuxOpt(opt, String(effKey || ''));
          });
        });
      }
      if (Array.isArray(orchestratorPlanners)) {
        for (var pi = 0; pi < orchestratorPlanners.length; pi += 1) {
          var pOpt = orchestratorPlanners[pi];
          if (pOpt && !parseElementModelLabel(pOpt) && groups.size > 0) {
            var pCls = classifyNonElementOption(pOpt, '');
            if (groups.has(pCls.groupKey)) {
              ingestAuxOpt(pOpt, '');
            }
          }
        }
      }

      var sortedGroups = Array.from(groups.values()).sort(function (a, b) {
        if (a.priority !== b.priority) return a.priority - b.priority;
        return a.order - b.order;
      });

      var totalSlots = Math.max(AUX_PAGE_SIZE, sortedGroups.length);
      var slots = [];
      var realAuxModels = [];

      for (var k = 0; k < totalSlots; k += 1) {
        if (k < sortedGroups.length) {
          var sg = sortedGroups[k];
          var pr = sg.preset;
          var orderedLevels = [];
          for (var ei = 0; ei < EFFORT_ORDER.length; ei += 1) {
            var ek = EFFORT_ORDER[ei];
            if (sg.byEffort.has(ek)) {
              orderedLevels.push(sg.byEffort.get(ek));
            }
          }
          sg.byEffort.forEach(function (lvObj, lvKey) {
            if (EFFORT_ORDER.indexOf(lvKey) === -1) {
              orderedLevels.push(lvObj);
            }
          });
          if (orderedLevels.length >= 2) {
            for (var li = 0; li < orderedLevels.length; li += 1) {
              if (EFFORT_LABELS[orderedLevels[li].effort]) {
                orderedLevels[li].label = EFFORT_LABELS[orderedLevels[li].effort];
              }
            }
          }

          var slotId = sg.groupKey;
          var initBench = resolveBenchmarkMetrics(slotId, 'high', useZh, true);
          var taglineZh = sg.nativeDescription || pr.taglineZh;
          var taglineEn = sg.nativeDescription || pr.taglineEn;
          var slotItem = {
            slotIndex: k,
            auxIndex: k,
            id: slotId,
            groupKey: sg.groupKey,
            oledAuxId: pr.oledAuxId,
            miniKey: pr.miniKey,
            shortLabel: sg.shortLabel,
            subLabel: sg.subLabel,
            badgeCode: sg.badgeCode,
            title: sg.baseName,
            roleTag: pr.roleTag,
            accentHex: pr.accentHex,
            accentHexLight: pr.accentHexLight || pr.accentHex,
            secondaryHex: pr.secondaryHex,
            secondaryHexLight: pr.secondaryHexLight || pr.secondaryHex,
            glowRgba: pr.glowRgba,
            taglineZh: taglineZh,
            taglineEn: taglineEn,
            tagline: useZh ? taglineZh : taglineEn,
            scenesZh: pr.scenesZh,
            scenesEn: pr.scenesEn,
            scenes: (useZh ? pr.scenesZh : pr.scenesEn).slice(),
            nativeDescription: sg.nativeDescription || '',
            isKnownBenchmark: Boolean(initBench.isKnownBenchmark),
            scores: initBench.isKnownBenchmark && initBench.scores ? initBench.scores.slice() : null,
            available: true,
            levels: orderedLevels,
            defaultOption: sg.defaultOption,
            allOptions: sg.allOptions,
          };
          slots.push(slotItem);
          realAuxModels.push(slotItem);
        } else {
          slots.push(buildBlindAuxSlot(k));
        }
      }

      Object.defineProperty(slots, 'allAuxModels', { value: realAuxModels, enumerable: false });
      return slots;
    }

    function getGroupLabel(group, zh) {
      var meta = GROUP_META[group] || GROUP_META.transition;
      return zh ? meta.zh : meta.en;
    }

    function getElementSpecProfile(z) {
      return ELEMENT_SPEC_PROFILES[z] || ELEMENT_SPEC_PROFILES.fallback;
    }

    function getElementLore(z, zh) {
      var slot = SLOT_BY_Z.get(Number(z));
      var lore = ELEMENT_LORE[Number(z)];
      if (lore) return zh ? lore.zh : lore.en;
      if (!slot) {
        return zh ? 'Google 化学元素直连序列' : 'Google Chemical Element Series';
      }
      var groupText = getGroupLabel(slot.group, zh);
      return zh
        ? '第 ' + slot.col + ' 族 · ' + groupText + ' · Google 元素直连模型'
        : 'Group ' + slot.col + ' · ' + groupText + ' · Google Element Series';
    }

    function getRadarAxes(zh) {
      return RADAR_AXES.map(function (ax) {
        return {
          key: ax.key,
          label: zh ? ax.zh : ax.en,
          vertexLabel: zh ? ax.vertexZh : ax.vertexEn,
        };
      });
    }

    function resolveElementDisplay(slotOrZ, zh) {
      var useZh = Boolean(zh);
      var slot =
        typeof slotOrZ === 'object' && slotOrZ
          ? slotOrZ
          : SLOT_BY_Z.get(Number(slotOrZ)) || ELEMENTS_90[5];
      var prof = getElementSpecProfile(slot.z);
      return {
        z: slot.z,
        symbol: slot.symbol,
        name: slot.name,
        displayName: useZh ? slot.name + ' (' + slot.zh + ')' : slot.name,
        groupLabel: getGroupLabel(slot.group, useZh),
        lore: getElementLore(slot.z, useZh),
        roleTag: prof.roleTag,
        switchSpec: useZh ? prof.switchSpecZh : prof.switchSpecEn,
        tagline: useZh ? prof.taglineZh : prof.taglineEn,
        scenes: (useZh ? prof.scenesZh : prof.scenesEn).slice(),
      };
    }

    function resolveAuxSlotDisplay(slot, zh) {
      var useZh = Boolean(zh);
      if (!slot || typeof slot !== 'object') {
        return {
          title: '',
          shortLabel: '',
          roleTag: '',
          tagline: '',
          scenes: [],
          nativeDescription: '',
        };
      }
      var nativeDesc = typeof slot.nativeDescription === 'string' ? slot.nativeDescription.trim() : '';
      return {
        id: slot.id || '',
        title: slot.title || '',
        shortLabel: slot.shortLabel || '',
        roleTag: slot.roleTag || '',
        tagline: nativeDesc || (useZh ? slot.taglineZh || slot.taglineEn || '' : slot.taglineEn || ''),
        scenes: (useZh ? slot.scenesZh || slot.scenesEn || [] : slot.scenesEn || []).slice(),
        nativeDescription: nativeDesc,
      };
    }

    function getLocalizedEffortLabel(effortCode, zh) {
      var code = String(effortCode || '').toLowerCase();
      if (zh && EFFORT_LABELS_ZH[code]) return EFFORT_LABELS_ZH[code];
      return EFFORT_LABELS[code] || effortCode || '';
    }

    return {
      AUX_PAGE_SIZE: AUX_PAGE_SIZE,
      DEFAULT_MAX_CONTEXT_TOKENS: DEFAULT_MAX_CONTEXT_TOKENS,
      EFFORT_ORDER: EFFORT_ORDER,
      EFFORT_NORM_MAP: EFFORT_NORM_MAP,
      EFFORT_LABELS: EFFORT_LABELS,
      EFFORT_LABELS_ZH: EFFORT_LABELS_ZH,
      MODEL_TRIGGER_TEXT_RE: MODEL_TRIGGER_TEXT_RE,
      EXCLUDED_FAMILY_RE: EXCLUDED_FAMILY_RE,
      ZH_EFFORT_PAREN_RE: ZH_EFFORT_PAREN_RE,
      EN_EFFORT_PAREN_RE: EN_EFFORT_PAREN_RE,
      ELEMENTS_90: ELEMENTS_90,
      SLOT_BY_Z: SLOT_BY_Z,
      ELEMENT_BY_NAME: ELEMENT_BY_NAME,
      GROUP_META: GROUP_META,
      ELEMENT_LORE: ELEMENT_LORE,
      ELEMENT_SPEC_PROFILES: ELEMENT_SPEC_PROFILES,
      MINI_BADGE_SOUL_HEX: MINI_BADGE_SOUL_HEX,
      MINI_BADGE_THEME_SUBSTRATES: MINI_BADGE_THEME_SUBSTRATES,
      CORE_FOUR_ELEMENTS: CORE_FOUR_ELEMENTS,
      HUD_GEM_STYLES: HUD_GEM_STYLES,
      BENCHMARK_SOURCE_CITATION: BENCHMARK_SOURCE_CITATION,
      BENCHMARK_SOURCE_CITATION_SHORT: BENCHMARK_SOURCE_CITATION_SHORT,
      RADAR_AXES: RADAR_AXES,
      BENCHMARK_CEILINGS: BENCHMARK_CEILINGS,
      BENCHMARK_2026Q4_DB: BENCHMARK_2026Q4_DB,
      AUX_MODEL_PRESETS: AUX_MODEL_PRESETS,
      parseHexRgb255: parseHexRgb255,
      lerpRgb255: lerpRgb255,
      rgba255Css: rgba255Css,
      rgb255ToHex: rgb255ToHex,
      resolveThemeNativeMiniBadgeColors: resolveThemeNativeMiniBadgeColors,
      normalizeZhEffortWord: normalizeZhEffortWord,
      normalizeEnEffortWord: normalizeEnEffortWord,
      stripEffortSuffixFromLabel: stripEffortSuffixFromLabel,
      parseElementModelLabel: parseElementModelLabel,
      matchGoogleElementModels: matchGoogleElementModels,
      resolveBenchmarkMetrics: resolveBenchmarkMetrics,
      classifyNonElementOption: classifyNonElementOption,
      matchHostAuxModels: matchHostAuxModels,
      getAuxPageCount: getAuxPageCount,
      getAuxPageSlice: getAuxPageSlice,
      findAuxPageForId: findAuxPageForId,
      padAuxPageSlots: padAuxPageSlots,
      getGroupLabel: getGroupLabel,
      getElementSpecProfile: getElementSpecProfile,
      getElementLore: getElementLore,
      getRadarAxes: getRadarAxes,
      resolveElementDisplay: resolveElementDisplay,
      resolveAuxSlotDisplay: resolveAuxSlotDisplay,
      getLocalizedEffortLabel: getLocalizedEffortLabel,
    };
  }
);
;return module.exports;})(), tableView = (function(){const module={exports:{}};// Modified 2026-12-01 for Harness: unknown capacity stays unknown.
// Obsidian Prism - Standard 2D Periodic Table View, Astrolabe FX & 9-Locale I18N (v4)
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module && typeof module.exports === 'object') module.exports = api;
  if (root && typeof root === 'object') void 0;
  if (typeof globalThis === 'object' && globalThis) void 0;
  if (typeof window === 'object' && window) void 0;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  var EFF_K = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
  function mkEff(s) { return mkObj(EFF_K, s.split('|')); }
  var ZH_TW_EL_MAP = {};
  '氢氫,锂鋰,铍鈹,钠鈉,镁鎂,铝鋁,硅矽,钾鉀,钙鈣,钪鈧,钛鈦,钒釩,铬鉻,锰錳,铁鐵,钴鈷,镍鎳,铜銅,锌鋅,镓鎵,锗鍺,铷銣,锶鍶,钇釔,锆鋯,铌鈮,钼鉬,锝鎝,钌釕,铑銠,钯鈀,银銀,镉鎘,铟銦,锡錫,锑銻,碲碲,铯銫,钡鋇,镧鑭,铪鉿,钽鉭,钨鎢,铼錸,锇鋨,铱銥,铂鉑,铊鉈,铅鉛,铋鉍,钋釙,砹砈,钫鍅,镭鐳,锕錒,𬬻鑪,𬭊𨧀,𬭳𨭎,𬭛𨨏,𬭶𨭆,鿏䥑,𫟼鐽,𬬭錀,𫓧鈇,镆鏌,𫟷鉝,铈鈰,镨鐠,钕釹,钷鉕,钐釤,铕銪,钆釓,铽鋱,镝鏑,钬鈥,铒鉺,铥銩,镱鐿,镥鑥,钍釷,镤鏷,铀鈾,镎錼,钚鈽,镅鋂,锔鋦,锫鉳,锎鉲,锿鑀,镄鐨,钔鍆,锘鍩,铹鐒'.split(',').forEach(function (p) { var cs = Array.from(p); if (cs.length >= 2) ZH_TW_EL_MAP[cs[0]] = cs[1]; });
  function toZhTwElement(zhName) { return ZH_TW_EL_MAP[zhName] || zhName; }

  var GRP_K = ['nonmetal', 'noble', 'alkali', 'alkaline', 'metalloid', 'halogen', 'post-transition', 'transition', 'lanthanoid', 'actinoid'];
  var AUX_K = ['claude-opus', 'claude-sonnet', 'claude-haiku', 'flash', 'gpt-oss', 'codex'];
  function mkObj(ks, vs) { var o = {}; for (var i = 0; i < ks.length; i += 1) o[ks[i]] = vs[i]; return o; }
  function mkPack(a, eff, g, el, ax) {
    return {
      pickerAria: a[0], emptyTitle: a[1], closeAria: a[2], ctx512k: a[3], thinkAria: a[4],
      orchShort: '#0 ORCH', orchActive: a[5], orchTitle: a[6], orchLockedNote: a[7], orch1hNote: a[8],
      noTiersNote: a[9], grpPre: a[10], grpSuf: a[11], noModels: a[12], effLabels: eff,
      groups: mkObj(GRP_K, g), elSub: { 1: el[0], 6: el[1], 10: el[2], 18: el[3] }, auxSub: mkObj(AUX_K, ax),
    };
  }

  var I18N_PACKS = {
    'zh-CN': mkPack(
      ['标准元素周期表模型选择器', '元素周期表', '关闭模型选择器 (Esc)', '512K 上下文', '思考深度', '#0 ORCH · 激活', '双核编排模式（主规划核 + 1H 执行核）', '当前已开启 #0 编排器，仅规划核可用（点 #0 关闭）', '当前已开启 #0 编排器，1H 任后台执行核（点 #0 关闭）', '自适应推理 · 无多档思考切换', '第 ', ' 族', '当前宿主未返回可用模型'],
      mkEff('关闭|极低|低|中|高|超高|极高'),
      ['活泼非金属', '稀有气体', '碱金属', '碱土金属', '类金属', '卤素', '后过渡金属', '过渡金属', '镧系元素', '锕系元素'],
      ['轻量高速推理 · 高吞吐日常任务', '深度推理与复杂工程主力', '低延迟多模态与交互构建', '均衡推理与视觉校验'],
      ['深度代码审计、架构设计与写作', '日常编码与快速迭代', '轻量低延迟日常响应', '极速轻量响应', '通用推理与开放任务', '专注代码生成与重构']
    ),
    'zh-TW': mkPack(
      ['標準元素週期表模型選擇器', '元素週期表', '關閉模型選擇器 (Esc)', '512K 上下文', '思考深度', '#0 ORCH · 啟用', '雙核編排模式（主規劃核 + 1H 執行核）', '目前已開啟 #0 編排器，僅規劃核可用（點 #0 關閉）', '目前已開啟 #0 編排器，1H 任背景執行核（點 #0 關閉）', '自適應推理 · 無多檔思考切換', '第 ', ' 族', '目前宿主未回傳可用模型'],
      mkEff('關閉|極低|低|中|高|超高|極高'),
      ['活潑非金屬', '稀有氣體', '鹼金屬', '鹼土金屬', '類金屬', '鹵素', '後過渡金屬', '過渡金屬', '鑭系元素', '錒系元素'],
      ['輕量高速推理 · 高吞吐日常任務', '深度推理與複雜工程主力', '低延遲多模態與互動建置', '均衡推理與視覺校驗'],
      ['深度程式碼審計、架構設計與寫作', '日常編碼與快速迭代', '輕量低延遲日常回應', '極速輕量回應', '通用推理與開放任務', '專注程式碼生成與重構']
    ),
    en: mkPack(
      ['Periodic Table Model Picker', 'Periodic Table', 'Close model picker (Esc)', '512K context', 'Thinking Level', '#0 ORCH · ACTIVE', 'Dual-core planning & 1H background execution', '#0 Orchestrator active · Planners only (click #0 to turn off)', '#0 Orchestrator active · 1H runs background steps (click #0 to turn off)', 'Adaptive reasoning · No thinking tiers', 'Group ', '', 'No live models detected'],
      mkEff('Off|Min|Low|Medium|High|Extra|Max'),
      ['Reactive Nonmetal', 'Noble Gas', 'Alkali Metal', 'Alkaline Earth', 'Metalloid', 'Halogen', 'Post-Transition', 'Transition Metal', 'Lanthanoid', 'Actinoid'],
      ['Fast lightweight reasoning & high throughput', 'Deep reasoning & complex engineering', 'Low-latency multimodal & UI building', 'Balanced reasoning & visual verification'],
      ['Deep code audit, architecture & writing', 'Everyday coding & fast iteration', 'Lightweight low-latency assistant', 'Fast lightweight responses', 'General reasoning & open tasks', 'Focused code generation & refactoring']
    ),
    ja: mkPack(
      ['標準周期表モデルピッカー', '周期表', 'モデル選択を閉じる (Esc)', '512K コンテキスト', '推論レベル', '#0 ORCH · 有効', 'デュアルコア計画と 1H 実行モード', '#0 ORCH 有効中 · 計画コアのみ選択可（#0 で解除）', '#0 ORCH 有効中 · 1H は高速実行コア担当（#0 で解除）', 'アダプティブ推論 · 推論レベル切替なし', '第 ', ' 族', '利用可能なモデルが見つかりません'],
      mkEff('オフ|極低|低|中|高|超高|最大'),
      ['非金属元素', '希ガス', 'アルカリ金属', 'アルカリ土類', '半金属', 'ハロゲン', '貧金属', '遷移金属', 'ランタノイド', 'アクチノイド'],
      ['軽量・高スループット推論', '深層推論と複雑な開発タスク', '低遅延マルチモーダルと UI 制作', 'バランスの取れた推論と視覚検証'],
      ['深いコード監査・設計・執筆', '日常的なコーディングと高速反復', '軽量・低遅延アシスタント', '高速・軽量レスポンス', '汎用推論とオープンタスク', 'コード生成とリファクタリング特化']
    ),
    ko: mkPack(
      ['표준 주기율표 모델 선택기', '주기율표', '모델 선택기 닫기 (Esc)', '512K 컨텍스트', '사고 수준', '#0 ORCH · 활성', '듀얼 코어 계획 및 1H 실행 모드', '#0 오케스트레이터 활성 · 플래너만 선택 가능 (#0 클릭해 해제)', '#0 오케스트레이터 활성 · 1H는 실행기 담당 (#0 클릭해 해제)', '적응형 추론 · 사고 단계 조절 없음', '', '족', '사용 가능한 모델이 없습니다'],
      mkEff('끔|최소|낮음|보통|높음|초고|최대'),
      ['비금속', '비활성 기체', '알칼리 금속', '알칼리 토금속', '준금속', '할로젠', '전이후 금속', '전이 금속', '란타넘족', '악티늄족'],
      ['경량 고속 추론 및 높은 처리량', '심층 추론과 복잡한 엔지니어링', '저지연 멀티모달 및 UI 구현', '균형 잡힌 추론과 시각 검증'],
      ['심층 코드 감사, 아키텍처 설계 및 작문', '일상 코딩과 빠른 반복 작업', '경량 저지연 응답', '빠른 경량 응답', '범용 추론 및 개방형 작업', '코드 생성 및 리팩터링 특화']
    ),
    es: mkPack(
      ['Selector de modelos Tabla Periódica', 'Tabla Periódica', 'Cerrar selector de modelos (Esc)', 'contexto 512K', 'Nivel de pensamiento', '#0 ORCH · ACTIVO', 'Planificación dual y ejecución rápida en 1H', '#0 Orch activo · Solo planificadores (clic en #0 para desactivar)', '#0 Orch activo · 1H ejecuta en segundo plano (clic en #0 para desactivar)', 'Razonamiento adaptable · Sin niveles de pensamiento', 'Grupo ', '', 'No se detectaron modelos activos'],
      mkEff('Apag.|Mín.|Bajo|Medio|Alto|Extra|Máx.'),
      ['No metal', 'Gas noble', 'Metal alcalino', 'Alcalinotérreo', 'Metaloide', 'Halógeno', 'Post-transición', 'Metal de transición', 'Lantánido', 'Actínido'],
      ['Razonamiento rápido de alto rendimiento', 'Razonamiento profundo e ingeniería compleja', 'Multimodal de baja latencia e interfaces', 'Razonamiento equilibrado y control visual'],
      ['Auditoría de código, arquitectura y redacción', 'Código diario e iteración rápida', 'Asistente ligero de baja latencia', 'Respuestas rápidas y ligeras', 'Razonamiento general y tareas abiertas', 'Generación y refactorización de código']
    ),
    fr: mkPack(
      ['Sélecteur de modèles Tableau Périodique', 'Tableau Périodique', 'Fermer le sélecteur (Esc)', 'contexte 512K', 'Niveau de réflexion', '#0 ORCH · ACTIF', 'Planification double cœur et exécution 1H', '#0 Orch actif · Planificateurs seuls (cliquer #0 pour désactiver)', '#0 Orch actif · 1H exécute en arrière-plan (cliquer #0 pour désactiver)', 'Raisonnement adaptatif · Aucun palier de réflexion', 'Groupe ', '', 'Aucun modèle actif détecté'],
      mkEff('Arrêt|Min.|Bas|Moyen|Haut|Extra|Max'),
      ['Non-métal', 'Gaz noble', 'Métal alcalin', 'Alcalino-terreux', 'Métalloïde', 'Halogène', 'Post-transition', 'Métal de transition', 'Lanthanide', 'Actinide'],
      ['Raisonnement rapide à haut débit', 'Raisonnement profond et ingénierie complexe', 'Multimodal faible latence et interfaces', 'Raisonnement équilibré et vérification visuelle'],
      ['Audit de code, architecture et rédaction', 'Code quotidien et itération rapide', 'Assistant léger à faible latence', 'Réponses rapides et légères', 'Raisonnement général et tâches ouvertes', 'Génération et refactorisation de code']
    ),
    de: mkPack(
      ['Periodensystem-Modellauswahl', 'Periodensystem', 'Modellauswahl schließen (Esc)', '512K Kontext', 'Denktiefe', '#0 ORCH · AKTIV', 'Dual-Core-Planung und schnelle 1H-Ausführung', '#0 Orch aktiv · Nur Planer verfügbar (#0 zum Deaktivieren klicken)', '#0 Orch aktiv · 1H läuft als Hintergrund-Runner (#0 zum Deaktivieren)', 'Adaptives Schlussfolgern · Keine Denkstufen', 'Gruppe ', '', 'Keine aktiven Modelle erkannt'],
      mkEff('Aus|Min.|Niedrig|Mittel|Hoch|Extra|Max'),
      ['Nichtmetall', 'Edelgas', 'Alkalimetall', 'Erdalkalimetall', 'Halbmetall', 'Halogen', 'Nachübergangsmetall', 'Übergangsmetall', 'Lanthanoid', 'Actinoid'],
      ['Schnelles Schlussfolgern mit hohem Durchsatz', 'Tiefes Schlussfolgern und komplexe Entwicklung', 'Geringe Latenz, Multimodal und UI', 'Ausgewogenes Schlussfolgern und Sichtprüfung'],
      ['Tiefe Code-Prüfung, Architektur und Texte', 'Alltägliches Coding und schnelle Iteration', 'Leichter Assistent mit geringer Latenz', 'Schnelle leichte Antworten', 'Allgemeines Schlussfolgern und offene Aufgaben', 'Code-Generierung und Refactoring']
    ),
    tr: mkPack(
      ['Periyodik Tablo Model Seçici', 'Periyodik Tablo', 'Model seçiciyi kapat (Esc)', '512K bağlam', 'Düşünme Düzeyi', '#0 ORCH · AKTİF', 'Çift çekirdek planlama ve 1H hızlı yürütme', '#0 Orch etkin · Yalnızca planlayıcılar (kapatmak için #0 tıklayın)', '#0 Orch etkin · 1H arka plan yürütücüsüdür (kapatmak için #0)', 'Uyarlanabilir akıl yürütme · Düşünme kademesi yok', 'Grup ', '', 'Etkin model algılanmadı'],
      mkEff('Kapalı|Min|Düşük|Orta|Yüksek|Ekstra|Maks'),
      ['Ametal', 'Soygaz', 'Alkali Metal', 'Toprak Alkali', 'Yarı Metal', 'Halojen', 'Geçiş Sonrası', 'Geçiş Metali', 'Lantanit', 'Aktinit'],
      ['Hızlı hafif akıl yürütme ve yüksek verim', 'Derin akıl yürütme ve karmaşık mühendislik', 'Düşük gecikmeli çok modlu arayüz', 'Dengeli akıl yürütme ve görsel kontrol'],
      ['Derin kod denetimi, mimari ve yazım', 'Günlük kodlama ve hızlı yineleme', 'Hafif düşük gecikmeli asistan', 'Hızlı ve hafif yanıtlar', 'Genel akıl yürütme ve açık görevler', 'Kod üretimi ve yeniden düzenleme']
    ),
  };

  function normalizePeriodicLang(raw) {
    var s = String(raw || '').trim().toLowerCase().replace(/_/g, '-');
    if (!s || s === 'auto') return '';
    if (s === 'yue' || s.indexOf('yue-') === 0 || s === 'zh-yue' || s.indexOf('cantonese') !== -1) return 'zh-CN';
    if (/^zh-(tw|hant|hk|mo)/.test(s) || s === 'tw' || s === 'hant') return 'zh-TW';
    if (/^zh(?:$|-)/.test(s)) return 'zh-CN';
    if (/^(ja|jp)(?:$|-)/.test(s) || s === 'japanese') return 'ja';
    if (/^(ko|kr)(?:$|-)/.test(s) || s === 'korean') return 'ko';
    if (/^es(?:$|-)/.test(s) || s === 'spanish') return 'es';
    if (/^fr(?:$|-)/.test(s) || s === 'french') return 'fr';
    if (/^de(?:$|-)/.test(s) || s === 'german') return 'de';
    if (/^tr(?:$|-)/.test(s) || s === 'turkish') return 'tr';
    if (/^en(?:$|-)/.test(s) || s === 'english') return 'en';
    return '';
  }

  function resolveLocale(doc, rt) {
    try {
      var de = doc && doc.documentElement;
      var nA = normalizePeriodicLang((de && de.getAttribute && (de.getAttribute('data-ag-cs-lang') || de.getAttribute('lang'))) || '');
      if (nA) return nA;
      var nav = rt && 'navigator' in rt ? rt.navigator : typeof navigator !== 'undefined' ? navigator : null;
      var nN = normalizePeriodicLang((nav && nav.language) || '');
      if (nN) return nN;
    } catch (e) {}
    return 'en';
  }

  function getI18nPack(lang) { return I18N_PACKS[normalizePeriodicLang(lang) || 'en'] || I18N_PACKS.en; }
  function clearChildren(n) { if (!n) return; while (n.firstChild) n.removeChild(n.firstChild); }
  function sa(el, k, v) { var s = String(v); if (el.getAttribute(k) !== s) el.setAttribute(k, s); }
  function mkCloseSvg(doc, mkSvg) {
    var s = mkSvg(doc, 'svg', { width: '12', height: '12', viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': 'true' });
    s.appendChild(mkSvg(doc, 'path', { d: 'M3 3L9 9M9 3L3 9', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' }));
    return s;
  }
  function auxCode(slot, fn) { return typeof fn === 'function' ? fn(slot.id, slot.title || slot.shortLabel) : String(slot.badgeCode || 'AX').slice(0, 2).toUpperCase(); }
  function fmtAuxBtn(slot, orch, pk, fn) { return slot.id === 'orchestrator' ? (orch ? pk.orchActive : pk.orchShort) : auxCode(slot, fn) + ' · ' + (slot.shortLabel || slot.title || 'Aux'); }
  function fmtAuxTitle(slot, orch, pk, fn) { return slot.id === 'orchestrator' ? (orch ? pk.orchActive : pk.orchShort) + ' · Orchestrator' : auxCode(slot, fn) + ' · ' + (slot.title || slot.shortLabel || 'Aux'); }
  function auxSub(slot, pk) { return !slot ? '' : slot.nativeDescription || (pk.auxSub && pk.auxSub[slot.id]) || slot.title || slot.shortLabel || ''; }
  function fmtCtx(tel, pk) { return tel && tel.available && tel.usedLabel && tel.maxLabel ? tel.usedLabel + ' / ' + tel.maxLabel : '—'; }

  function createPeriodic2dView(opts) {
    var doc = opts.doc, rt = opts.root || (doc && doc.defaultView) || null;
    var cat = opts.catalog, sty = opts.styleApi, cb = opts.callbacks || {};
    var mkEl = sty.mkEl, mkSvg = sty.mkSvg;
    var reqRaf = rt && typeof rt.requestAnimationFrame === 'function' ? rt.requestAnimationFrame.bind(rt) : null;
    var cRaf = rt && typeof rt.cancelAnimationFrame === 'function' ? rt.cancelAnimationFrame.bind(rt) : null;
    var setT = rt && typeof rt.setTimeout === 'function' ? rt.setTimeout.bind(rt) : setTimeout;
    var clrT = rt && typeof rt.clearTimeout === 'function' ? rt.clearTimeout.bind(rt) : clearTimeout;

    var rootEl = sty.markPeriodicOwnedRoot(mkEl(doc, 'div', 'ag-pp2d-root'));
    rootEl.id = sty.ROOT_ID; sa(rootEl, 'id', sty.ROOT_ID); sa(rootEl, 'role', 'region');
    sa(rootEl, 'aria-modal', 'false'); sa(rootEl, 'data-picker-variant', 'standard');
    sa(rootEl, 'data-open', '0'); sa(rootEl, 'data-motion', 'standard');

    var drawerEl = mkEl(doc, 'div', 'ag-pp2d-drawer');
    var shellEl = mkEl(doc, 'div', 'ag-pp2d-shell');
    sa(shellEl, 'data-ag-cs-prism-box', '1');
    sa(shellEl, 'data-ag-cs-prism-reflect', 'top');
    var veilEl = mkEl(doc, 'div', 'ag-pp2d-veil'); sa(veilEl, 'aria-hidden', 'true');
    var spotEl = mkEl(doc, 'div', 'ag-pp2d-spot'); sa(spotEl, 'aria-hidden', 'true');
    var gridEl = mkEl(doc, 'div', 'ag-pp2d-grid'); sa(gridEl, 'role', 'grid');

    var wellEl = mkEl(doc, 'div', 'ag-pp2d-well'); sa(wellEl, 'data-testid', 'ag-pp-well');
    var wTitle = mkEl(doc, 'div', 'ag-pp2d-well-title'); sa(wTitle, 'data-testid', 'ag-pp-well-title');
    var wSub = mkEl(doc, 'div', 'ag-pp2d-well-sub muted'); sa(wSub, 'data-testid', 'ag-pp-well-sub');
    var effRow = mkEl(doc, 'div', 'ag-pp2d-effort-row');
    var effBar = mkEl(doc, 'div', 'ag-pp2d-effort-bar'); sa(effBar, 'role', 'radiogroup'); sa(effBar, 'data-testid', 'ag-pp-effort-bar');
    var effCur = mkEl(doc, 'span', 'ag-pp2d-effort-cursor'); sa(effCur, 'aria-hidden', 'true');
    var effNote = mkEl(doc, 'div', 'ag-pp2d-effort-note muted'); sa(effNote, 'data-testid', 'ag-pp-effort-note'); effNote.hidden = true;
    effRow.appendChild(effBar); effRow.appendChild(effNote);
    wellEl.appendChild(wTitle); wellEl.appendChild(wSub); wellEl.appendChild(effRow);
    gridEl.appendChild(wellEl);

    var els90 = cat && Array.isArray(cat.ELEMENTS_90) ? cat.ELEMENTS_90 : [];
    var cellByZ = new Map(), cellByRC = new Map(), rcByZ = new Map(), nearCells = [];
    var curMotion = 'standard', fxTimers = new Set(), spotRaf = 0, spotHideTm = 0, shellRect = null, pendX = 0, pendY = 0;
    var swapFlip = false, auxBtnByIdx = new Map();

    function trackTimer(fn, ms) {
      var id = setT(function () { fxTimers.delete(id); fn(); }, ms);
      fxTimers.add(id); return id;
    }
    function setPrismReflect(active) {
      if (active) { sa(shellEl, 'data-ag-cs-prism-box', '1'); sa(shellEl, 'data-ag-cs-prism-reflect', 'top'); }
      else { shellEl.removeAttribute('data-ag-cs-prism-box'); }
    }
    function clearNear() {
      for (var i = 0; i < nearCells.length; i += 1) nearCells[i].removeAttribute('data-near');
      nearCells.length = 0;
    }
    function updateNear(z, isBlind) {
      clearNear();
      if (curMotion !== 'ultra' || !isBlind || z === null || z === undefined) return;
      var pos = rcByZ.get(z);
      if (!pos) return;
      for (var dr = -1; dr <= 1; dr += 1) {
        for (var dc = -1; dc <= 1; dc += 1) {
          if (!dr && !dc) continue;
          var hit = cellByRC.get((pos.row + dr) + ':' + (pos.col + dc));
          if (!hit || hit.cell.getAttribute('data-available') === '1' || hit.cell.getAttribute('data-orch-locked') === '1') continue;
          sa(hit.cell, 'data-near', Math.abs(dr) + Math.abs(dc) === 1 ? '1' : '2');
          nearCells.push(hit.cell);
        }
      }
    }
    function cancelSpotRaf() { if (spotRaf && cRaf) cRaf(spotRaf); spotRaf = 0; }
    function clearSpotHide() { if (spotHideTm) { clrT(spotHideTm); fxTimers.delete(spotHideTm); spotHideTm = 0; } }
    function hideSpot(immediate) {
      cancelSpotRaf(); clearSpotHide(); shellRect = null; sty.setStyleVar(spotEl, '--p2-spot-op', '0');
      if (immediate) rootEl.removeAttribute('data-spot');
      else if (rootEl.getAttribute('data-spot') === '1') spotHideTm = trackTimer(function () { spotHideTm = 0; rootEl.removeAttribute('data-spot'); }, 190);
    }
    function flushSpot() {
      spotRaf = 0;
      if (curMotion !== 'ultra' || !shellRect) { hideSpot(true); return; }
      clearSpotHide(); sa(rootEl, 'data-spot', '1');
      sty.setStyleVar(spotEl, '--p2-mx', Math.round(pendX - shellRect.left) + 'px');
      sty.setStyleVar(spotEl, '--p2-my', Math.round(pendY - shellRect.top) + 'px');
      sty.setStyleVar(spotEl, '--p2-spot-op', '1');
    }
    function queueSpot(ev) {
      if (curMotion !== 'ultra' || !ev) return;
      if (!shellRect && typeof shellEl.getBoundingClientRect === 'function') shellRect = shellEl.getBoundingClientRect();
      if (!shellRect || shellRect.width <= 0) return;
      pendX = Number(ev.clientX) || 0; pendY = Number(ev.clientY) || 0;
      if (!spotRaf) { if (reqRaf) spotRaf = reqRaf(flushSpot); else flushSpot(); }
    }

    for (var i = 0; i < els90.length; i += 1) {
      (function (sl) {
        var c = mkEl(doc, 'button', 'ag-pp2d-cell is-blind'); c.type = 'button';
        sa(c, 'data-z', sl.z); sa(c, 'data-symbol', sl.symbol); sa(c, 'data-group', sl.group);
        sa(c, 'data-available', '0'); sa(c, 'data-orch-locked', '0'); sa(c, 'aria-label', sl.z + ' ' + sl.symbol + ' ' + sl.name);
        sty.setStyleVar(c, 'grid-column', String(sl.col)); sty.setStyleVar(c, 'grid-row', String(sl.row));
        c.appendChild(mkEl(doc, 'span', 'ag-pp2d-num', sl.numLabel || String(sl.z)));
        c.appendChild(mkEl(doc, 'span', 'ag-pp2d-sym', sl.symbol));
        var onH = function () {
          updateNear(sl.z, c.getAttribute('data-available') !== '1' && c.getAttribute('data-orch-locked') !== '1');
          if (cb.onElementHover) cb.onElementHover(sl.z);
        };
        c.addEventListener('pointerenter', onH); c.addEventListener('focus', onH);
        c.addEventListener('click', function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); if (cb.onElementClick) cb.onElementClick(sl.z); });
        cellByZ.set(sl.z, c); cellByRC.set(sl.row + ':' + sl.col, { cell: c, z: sl.z }); rcByZ.set(sl.z, { row: sl.row, col: sl.col });
        gridEl.appendChild(c);
      })(els90[i]);
    }
    gridEl.addEventListener('pointerenter', function (ev) {
      if (curMotion !== 'ultra') return;
      if (typeof shellEl.getBoundingClientRect === 'function') shellRect = shellEl.getBoundingClientRect();
      queueSpot(ev);
    });
    gridEl.addEventListener('pointermove', queueSpot);
    gridEl.addEventListener('pointerleave', function () { hideSpot(); clearNear(); if (cb.onHoverClear) cb.onHoverClear(); });

    var auxRail = mkEl(doc, 'div', 'ag-pp2d-aux-rail'); sa(auxRail, 'data-testid', 'ag-pp-aux-rail');
    var auxList = mkEl(doc, 'div', 'ag-pp2d-aux-list'), auxMeta = mkEl(doc, 'div', 'ag-pp2d-aux-meta');
    var closeBtn = mkEl(doc, 'button', 'ag-pp2d-close-btn');
    closeBtn.type = 'button'; sa(closeBtn, 'data-testid', 'ag-pp-close-btn'); closeBtn.appendChild(mkCloseSvg(doc, mkSvg));
    closeBtn.addEventListener('click', function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); if (cb.onClose) cb.onClose(); });
    auxMeta.appendChild(closeBtn); auxRail.appendChild(auxList); auxRail.appendChild(auxMeta);
    auxList.addEventListener('pointerleave', function () { if (cb.onHoverClear) cb.onHoverClear(); });
    shellEl.appendChild(veilEl); shellEl.appendChild(spotEl); shellEl.appendChild(gridEl); shellEl.appendChild(auxRail);
    drawerEl.appendChild(shellEl); rootEl.appendChild(drawerEl);

    var lastCellsSig = '', lastAuxSig = '', lastEffSig = '', lastCurKey = '', cursorRaf = 0, effBtns = new Map(), actEffBtn = null;

    function cancelCursorRaf() { if (cursorRaf && cRaf) cRaf(cursorRaf); cursorRaf = 0; }

    function measureCursorNow() {
      cursorRaf = 0;
      if (!actEffBtn || effBar.hidden) { lastCurKey = ''; effBar.removeAttribute('data-cursor-ready'); return; }
      var w = Number(actEffBtn.offsetWidth) || 0, x = Number(actEffBtn.offsetLeft) || 0;
      if (w <= 0) { lastCurKey = ''; effBar.removeAttribute('data-cursor-ready'); return; }
      var ins = Math.min(6, Math.floor(w * 0.16));
      var tx = x + ins, cw = Math.max(8, w - ins * 2), cKey = tx + ':' + cw;
      if (cKey === lastCurKey && effBar.getAttribute('data-cursor-ready') === '1') return;
      lastCurKey = cKey;
      sty.setStyleVar(effCur, 'transform', 'translateX(' + tx + 'px)');
      sty.setStyleVar(effCur, 'width', cw + 'px');
      sa(effBar, 'data-cursor-ready', '1');
    }

    function posCursor(btn, syncNow) {
      actEffBtn = btn || null;
      if (!actEffBtn || effBar.hidden) { cancelCursorRaf(); lastCurKey = ''; effBar.removeAttribute('data-cursor-ready'); return; }
      if (syncNow || !reqRaf) { cancelCursorRaf(); measureCursorNow(); return; }
      if (!cursorRaf) cursorRaf = reqRaf(measureCursorNow);
    }

    function syncCells(st) {
      var av = st.availableByZ, fu = st.fullAvailableByZ, orch = Boolean(st.orchLatched);
      var selZ = st.selectedAuxIndex === null ? st.selectedZ : null;
      var sig = (orch ? '1' : '0') + '|' + (selZ === null ? '' : selZ) + '|';
      if (av && av.size) av.forEach(function (_v, z) { sig += z + ','; });
      sig += '|';
      if (orch && fu && fu.size) fu.forEach(function (_v, z) { sig += z + ','; });
      if (sig === lastCellsSig) return;
      lastCellsSig = sig;
      var avIdx = 0;
      cellByZ.forEach(function (c, z) {
        var isAv = Boolean(av && av.has(z)), isLk = Boolean(orch && fu && fu.has(z) && !isAv), isSel = isAv && selZ === z;
        var keepPr = c.classList && c.classList.contains('is-press'), keepSh = c.classList && c.classList.contains('is-sheen');
        var cls = 'ag-pp2d-cell ' + (isAv ? 'is-avail' : isLk ? 'is-orch-locked' : 'is-blind') + (isSel ? ' is-selected' : '') + (keepPr ? ' is-press' : '') + (keepSh ? ' is-sheen' : '');
        if (c.className !== cls) c.className = cls;
        sa(c, 'data-available', isAv ? '1' : '0'); sa(c, 'data-orch-locked', isLk ? '1' : '0');
        if (isAv) {
          sty.setStyleVar(c, '--p2-stagger', Math.min(72, avIdx * 24) + 'ms'); avIdx += 1;
          c.removeAttribute('aria-disabled'); sa(c, 'aria-pressed', isSel ? 'true' : 'false');
        } else {
          sty.setStyleVar(c, '--p2-stagger', ''); sa(c, 'aria-disabled', 'true'); c.removeAttribute('aria-pressed');
        }
      });
    }

    function syncAux(st, pk) {
      var list = Array.isArray(st.effectiveAuxAll) ? st.effectiveAuxAll : [];
      var orch = Boolean(st.orchLatched), selA = st.selectedAuxIndex;
      var vis = [], sig = [st.lang, orch ? '1' : '0', String(selA)];
      for (var i = 0; i < list.length; i += 1) {
        var s = list[i];
        if (!s || !s.id || String(s.id).indexOf('blind-') === 0 || (!s.available && !s.orchLocked)) continue;
        vis.push({ slot: s, idx: i }); sig.push(s.id + ':' + (s.available ? 1 : 0) + ':' + (s.orchLocked ? 1 : 0));
      }
      var next = sig.join('|');
      if (next === lastAuxSig) return;
      lastAuxSig = next; auxBtnByIdx.clear(); clearChildren(auxList);
      for (var k = 0; k < vis.length; k += 1) {
        (function (sl, idx) {
          var isO = sl.id === 'orchestrator', isLk = Boolean(!isO && sl.orchLocked), isS = Boolean(!isO && sl.available && selA === idx);
          var b = mkEl(doc, 'button', 'ag-pp2d-aux-btn', fmtAuxBtn(sl, orch, pk, st.resolveAuxCode)); b.type = 'button';
          sa(b, 'data-aux-id', sl.id); sa(b, 'data-aux-index', idx); sa(b, 'data-available', sl.available ? '1' : '0'); sa(b, 'data-orch-locked', isLk ? '1' : '0');
          if (isO) { sa(b, 'data-latched', orch ? '1' : '0'); sa(b, 'aria-pressed', orch ? 'true' : 'false'); if (orch) b.classList.add('is-orch-latched'); }
          else if (isLk) { b.classList.add('is-orch-locked'); sa(b, 'aria-disabled', 'true'); }
          else { if (isS) b.classList.add('is-selected'); sa(b, 'aria-pressed', isS ? 'true' : 'false'); }
          var onAh = function () { clearNear(); if (cb.onAuxHover) cb.onAuxHover(idx); };
          b.addEventListener('pointerenter', onAh); b.addEventListener('focus', onAh);
          b.addEventListener('click', function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); if (cb.onAuxClick) cb.onAuxClick(idx); });
          auxBtnByIdx.set(idx, b); auxList.appendChild(b);
        })(vis[k].slot, vis[k].idx);
      }
    }

    function syncEffort(levels, actEff, note, pk, key) {
      if (note) { effRow.hidden = false; effBar.hidden = true; effNote.hidden = false; effNote.textContent = note; posCursor(null); return; }
      if (!Array.isArray(levels) || levels.length < 2) {
        effBar.hidden = true; posCursor(null);
        if (Array.isArray(levels) && levels.length === 1) { effRow.hidden = false; effNote.hidden = false; effNote.textContent = pk.noTiersNote; }
        else { effNote.hidden = true; effNote.textContent = ''; effRow.hidden = true; }
        return;
      }
      var wasHidden = effBar.hidden;
      effRow.hidden = false; effNote.hidden = true; effBar.hidden = false; sa(effBar, 'aria-label', pk.thinkAria);
      var sig = key + ':' + levels.map(function (lv) { return lv.effort; }).join(',');
      var rebuilt = sig !== lastEffSig;
      if (rebuilt) {
        lastEffSig = sig; lastCurKey = ''; effBtns.clear(); clearChildren(effBar);
        for (var i = 0; i < levels.length; i += 1) {
          (function (lv) {
            var b = mkEl(doc, 'button', 'ag-pp2d-effort-btn', (pk.effLabels && pk.effLabels[lv.effort]) || lv.label || lv.effort);
            b.type = 'button'; sa(b, 'role', 'radio'); sa(b, 'data-ag-pp-effort', lv.effort);
            b.addEventListener('click', function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); if (cb.onEffortClick) cb.onEffortClick(lv.effort); });
            effBtns.set(lv.effort, b); effBar.appendChild(b);
          })(levels[i]);
        }
        effBar.appendChild(effCur);
      }
      var prevBtn = actEffBtn;
      actEffBtn = null;
      effBtns.forEach(function (b, code) {
        var isA = code === actEff;
        var cls = isA ? 'ag-pp2d-effort-btn is-active' : 'ag-pp2d-effort-btn';
        if (b.className !== cls) b.className = cls;
        sa(b, 'aria-checked', isA ? 'true' : 'false');
        if (isA) actEffBtn = b;
      });
      if (rebuilt || wasHidden || actEffBtn !== prevBtn || effBar.getAttribute('data-cursor-ready') !== '1') posCursor(actEffBtn);
    }

    function syncWell(st, pk) {
      var ctxSuf = fmtCtx(st.telemetry, pk), isZh = st.lang === 'zh-CN' || st.lang === 'zh-TW', orch = Boolean(st.orchLatched);
      var byZ = cat && cat.SLOT_BY_Z;
      if (st.hoveredZ !== null && (!st.availableByZ || !st.availableByZ.has(st.hoveredZ))) {
        var hs = byZ && byZ.get(st.hoveredZ);
        if (hs) {
          if (orch && st.fullAvailableByZ && st.fullAvailableByZ.has(st.hoveredZ)) {
            var le = st.fullAvailableByZ.get(st.hoveredZ);
            wTitle.textContent = hs.z + hs.symbol + ' · ' + ((le && le.baseName) || hs.name);
            wSub.textContent = ((pk.elSub && pk.elSub[hs.z]) || hs.name) + ' · ' + ctxSuf;
            syncEffort([], '', hs.z === 1 ? pk.orch1hNote : pk.orchLockedNote, pk, 'lock-' + hs.z);
          } else {
            var zhElName = st.lang === 'zh-TW' ? toZhTwElement(hs.zh) : hs.zh;
            wTitle.textContent = hs.numLabel + ' · ' + hs.symbol + ' · ' + (isZh && zhElName ? zhElName + ' / ' + hs.name : hs.name);
            wSub.textContent = hs.mass + ' u · ' + pk.grpPre + hs.col + pk.grpSuf + ' · ' + ((pk.groups && pk.groups[hs.group]) || hs.group);
            syncEffort([], '', '', pk, 'blind-' + hs.z);
          }
          return;
        }
      }
      if (st.hoveredAuxIndex !== null && st.effectiveAuxAll && st.effectiveAuxAll[st.hoveredAuxIndex]) {
        var ha = st.effectiveAuxAll[st.hoveredAuxIndex];
        wTitle.textContent = fmtAuxTitle(ha, orch, pk, st.resolveAuxCode);
        if (ha.id === 'orchestrator') { wSub.textContent = pk.orchTitle + ' · ' + ctxSuf; syncEffort([], '', '', pk, 'aux-orch'); return; }
        wSub.textContent = auxSub(ha, pk) + ' · ' + ctxSuf;
        if (ha.orchLocked) syncEffort([], '', pk.orchLockedNote, pk, 'aux-lock-' + ha.id);
        else syncEffort(ha.levels, st.getEffortForAux(st.hoveredAuxIndex, ha), '', pk, 'aux-' + ha.id);
        return;
      }
      var fZ = st.hoveredZ !== null && st.availableByZ && st.availableByZ.has(st.hoveredZ) ? st.hoveredZ : (st.selectedAuxIndex === null ? st.selectedZ : null);
      if (fZ !== null && st.availableByZ && st.availableByZ.has(fZ)) {
        var en = st.availableByZ.get(fZ);
        var pre = orch ? (st.formatOrchElBadge ? st.formatOrchElBadge(fZ) : '0·' + fZ + en.symbol) : fZ + en.symbol;
        wTitle.textContent = orch ? pre + ' · Orchestrator (' + en.name + ' + 1H)' : pre + ' · ' + en.baseName;
        wSub.textContent = (orch ? pk.orchTitle : en.provider || en.name) + ' · ' + ctxSuf;
        syncEffort(en.levels, st.getEffortForZ(fZ, en), '', pk, 'el-' + fZ);
        return;
      }
      if (st.selectedAuxIndex !== null && st.effectiveAuxAll && st.effectiveAuxAll[st.selectedAuxIndex]) {
        var saSlot = st.effectiveAuxAll[st.selectedAuxIndex];
        var ap = orch ? (st.formatOrchAuxBadge ? st.formatOrchAuxBadge(saSlot.id, saSlot.shortLabel || saSlot.title) : '0·' + saSlot.shortLabel) : '';
        wTitle.textContent = orch ? ap + ' · Orchestrator (' + saSlot.title + ' + 1H)' : fmtAuxTitle(saSlot, orch, pk, st.resolveAuxCode);
        wSub.textContent = (orch ? pk.orchTitle : auxSub(saSlot, pk)) + ' · ' + ctxSuf;
        syncEffort(saSlot.levels, st.getEffortForAux(st.selectedAuxIndex, saSlot), '', pk, 'sel-aux-' + saSlot.id);
        return;
      }
      wTitle.textContent = pk.emptyTitle; wSub.textContent = pk.noModels; syncEffort([], '', '', pk, 'none');
    }

    function triggerEnterFx() {
      if (curMotion !== 'ultra') return;
      sa(rootEl, 'data-enter', '1');
      trackTimer(function () { rootEl.removeAttribute('data-enter'); }, 260);
    }

    function triggerSelectFx(kind, targetId) {
      if (curMotion === 'off' || curMotion === 'subtle') return;
      swapFlip = !swapFlip; wellEl.classList.remove('is-swap-a'); wellEl.classList.remove('is-swap-b');
      var swCls = swapFlip ? 'is-swap-a' : 'is-swap-b'; wellEl.classList.add(swCls);
      trackTimer(function () { wellEl.classList.remove(swCls); }, 160);

      var targetEl = kind === 'cell' ? cellByZ.get(targetId) : kind === 'aux' ? auxBtnByIdx.get(targetId) : null;
      if (targetEl) {
        targetEl.classList.remove('is-press'); targetEl.classList.add('is-press');
        trackTimer(function () { targetEl.classList.remove('is-press'); }, 240);
        if (curMotion === 'ultra') {
          var rip = mkEl(doc, 'span', 'ag-pp2d-ripple'); sa(rip, 'aria-hidden', 'true');
          targetEl.appendChild(rip); trackTimer(function () { sty.safeRemove(rip); }, 330);
          if (kind === 'cell') {
            targetEl.classList.remove('is-sheen'); targetEl.classList.add('is-sheen');
            trackTimer(function () { targetEl.classList.remove('is-sheen'); }, 300);
          }
        }
      }
    }

    function stopFx() {
      hideSpot(true); clearNear(); cancelCursorRaf();
      fxTimers.forEach(function (id) { clrT(id); });
      fxTimers.clear(); rootEl.removeAttribute('data-enter'); rootEl.removeAttribute('data-spot');
    }

    function sync(st) {
      var pk = getI18nPack(st.lang), pf = st.profile || { id: 'obsidian-dark', theme: 'dark', accent: 'follow', corners: 'balanced', isMono: false };
      var nextM = st.motionTier || 'standard';
      if (nextM !== curMotion) { curMotion = nextM; if (curMotion !== 'ultra') { hideSpot(true); clearNear(); rootEl.removeAttribute('data-enter'); } }
      sa(rootEl, 'aria-label', pk.pickerAria); sa(rootEl, 'data-motion', curMotion);
      sa(rootEl, 'data-kit', pf.id); sa(rootEl, 'data-theme', pf.theme);
      sa(rootEl, 'data-accent', pf.accent || 'follow'); sa(rootEl, 'data-corners', pf.corners || 'balanced');
      sa(rootEl, 'data-mono', pf.isMono ? '1' : '0'); sa(rootEl, 'data-orch-latched', st.orchLatched ? '1' : '0');
      sa(rootEl, 'data-compact', st.compactTier || 'wide'); sa(rootEl, 'data-short-viewport', st.shortViewport ? '1' : '0');
      var actZ = st.hoveredZ !== null && st.availableByZ && st.availableByZ.has(st.hoveredZ) ? st.hoveredZ : (st.selectedAuxIndex === null && st.selectedZ !== null && st.availableByZ && st.availableByZ.has(st.selectedZ) ? st.selectedZ : null);
      var actAux = Boolean((st.hoveredAuxIndex !== null && st.effectiveAuxAll && st.effectiveAuxAll[st.hoveredAuxIndex] && st.effectiveAuxAll[st.hoveredAuxIndex].id !== 'orchestrator') || (st.hoveredZ === null && st.hoveredAuxIndex === null && st.selectedAuxIndex !== null));
      if (actZ !== null) sa(rootEl, 'data-active-z', actZ); else rootEl.removeAttribute('data-active-z');
      if (actAux) sa(rootEl, 'data-active-kind', 'aux'); else rootEl.removeAttribute('data-active-kind');
      sa(closeBtn, 'aria-label', pk.closeAria); closeBtn.title = pk.closeAria;
      syncCells(st); syncAux(st, pk); syncWell(st, pk);
    }

    return {
      rootEl: rootEl, drawerEl: drawerEl, shellEl: shellEl, gridEl: gridEl, wellEl: wellEl, spotEl: spotEl, cellByZ: cellByZ,
      sync: sync, setPrismReflect: setPrismReflect, triggerEnterFx: triggerEnterFx, triggerSelectFx: triggerSelectFx, stopFx: stopFx,
      refreshCursor: function (syncNow) { shellRect = null; lastCurKey = ''; posCursor(actEffBtn, Boolean(syncNow)); },
      destroy: function () { setPrismReflect(false); stopFx(); sty.safeRemove(rootEl); cellByZ.clear(); cellByRC.clear(); rcByZ.clear(); auxBtnByIdx.clear(); effBtns.clear(); actEffBtn = null; lastCellsSig = ''; lastAuxSig = ''; lastEffSig = ''; lastCurKey = ''; },
    };
  }

  function classifyDirectAuxBadge(rawLbl, mid, oFn) {
    var h = (String(rawLbl || '') + ' ' + String(mid || '')).toLowerCase();
    if (!h.trim()) return null;
    if (/orchestrator|编排|调度器/.test(h)) return { kind: 'aux', auxId: 'orchestrator', shortLabel: oFn ? oFn() : '0·6C', miniKey: 'orchestrator' };
    if (/\bopus\b/.test(h)) return { kind: 'aux', auxId: 'claude-opus', shortLabel: 'OP', miniKey: 'claude' };
    if (/\bsonnet\b/.test(h)) return { kind: 'aux', auxId: 'claude-sonnet', shortLabel: 'SN', miniKey: 'claude' };
    if (/\bhaiku\b/.test(h)) return { kind: 'aux', auxId: 'claude-haiku', shortLabel: 'HK', miniKey: 'claude' };
    if (/\b(?:claude|anthropic)\b/.test(h)) return { kind: 'aux', auxId: 'claude-sonnet', shortLabel: 'CL', miniKey: 'claude' };
    if (/\bflash\b/.test(h)) return { kind: 'aux', auxId: 'flash', shortLabel: 'FL', miniKey: 'flash' };
    if (/\bcodex\b/.test(h)) return { kind: 'aux', auxId: 'codex', shortLabel: 'CX', miniKey: 'gpt' };
    if (/\b(?:gpt|openai)\b|\bo[134](?:-[a-z0-9]+)?\b/.test(h)) return { kind: 'aux', auxId: 'gpt-oss', shortLabel: 'GP', miniKey: 'gpt' };
    return null;
  }

  function placeMiniBadge(btn, badge) {
    var g = typeof btn.querySelector === 'function' ? btn.querySelector('.ag-cs-model-glyph') : null;
    if (g && g.parentNode === btn && typeof btn.insertBefore === 'function') {
      if (badge.parentNode !== btn || g.nextSibling !== badge) { if (g.nextSibling) btn.insertBefore(badge, g.nextSibling); else btn.appendChild(badge); }
      return;
    }
    if (typeof btn.insertBefore === 'function' && btn.firstChild) { if (btn.firstChild !== badge) btn.insertBefore(badge, btn.firstChild); return; }
    if (badge.parentNode !== btn && typeof btn.appendChild === 'function') btn.appendChild(badge);
  }

  return {
    I18N_PACKS: I18N_PACKS, normalizePeriodicLang: normalizePeriodicLang, resolveLocale: resolveLocale,
    getI18nPack: getI18nPack, createPeriodic2dView: createPeriodic2dView,
    classifyDirectAuxBadge: classifyDirectAuxBadge, placeMiniBadge: placeMiniBadge,
  };
});
;return module.exports;})(), tableStyle = (function(){const module={exports:{}};// Obsidian Prism - Standard 2D Periodic Model Picker Styles & Precision Drawer Motion (v4)
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module && typeof module.exports === 'object') module.exports = api;
  if (root && typeof root === 'object') void 0;
  if (typeof globalThis === 'object' && globalThis) void 0;
  if (typeof window === 'object' && window) void 0;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  var STYLE_ID = 'ag-prism-periodic-picker-css';
  var ROOT_ID = 'ag-prism-periodic-picker-root';
  var ROOT_MARKER_ATTR = 'data-ag-prism-periodic-picker';
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var R = '#' + ROOT_ID, P = R + ' .ag-pp2d-', C = P + 'cell', A = C + '.is-avail';
  var N = R + '[data-compact="narrow"] .ag-pp2d-', X = R + '[data-compact="xs"] .ag-pp2d-';
  var S = R + '[data-short-viewport="1"] .ag-pp2d-';
  var M_EL = ':is(.ag-pp2d-shell,.ag-pp2d-veil,.ag-pp2d-spot,.ag-pp2d-well,.ag-pp2d-effort-cursor,.ag-pp2d-effort-btn,.ag-pp2d-cell,.ag-pp2d-num,.ag-pp2d-ripple,.ag-pp2d-aux-btn,.ag-pp2d-close-btn)';
  function noAnim(pre) { return pre + ' ' + M_EL + ',' + pre + ' .ag-pp2d-veil::before,' + pre + ' .ag-pp2d-cell::before,' + pre + ' .ag-pp2d-cell::after'; }

  function M(t, sel) { return R + '[data-motion="' + t + '"]' + (sel || ''); }
  function elDef(k, fg, pr, s1, s2, sb, gl, rgb) {
    var p = '--p2-el' + k;
    return p + '-fg:' + fg + ';' + p + '-prism:' + pr + ';' + p + '-sel:linear-gradient(158deg,' + s1 + ' 0%,' + s2 + ' 100%);' + p + '-sel-bd:' + sb + ';' + p + '-glow:' + gl + ';' + p + '-rgb:' + rgb + ';';
  }
  function elBind(z) {
    var k = '--p2-el' + z;
    return A + '[data-z="' + z + '"]{--p2-el-fg:var(' + k + '-fg);--p2-el-prism:var(' + k + '-prism);--p2-el-sel:var(' + k + '-sel);--p2-el-sel-bd:var(' + k + '-sel-bd);--p2-el-glow:var(' + k + '-glow);--p2-el-rgb:var(' + k + '-rgb);}';
  }
  function followBind(z) {
    return R + '[data-accent="follow"][data-active-z="' + z + '"]{--p2-cursor:var(--p2-el' + z + '-prism);--p2-active-rgb:var(--p2-el' + z + '-rgb);}';
  }

  var KIT_KEYS = [
    'float-bg', 'mist-bg', 'mist-bd', 'mist-inner', 'spot-rgb', 'hairline', 'float-shadow',
    'fg', 'sub', 'aux-idle', 'dim', 'blind-fg', 'blind-num', 'blind-hover-bg', 'blind-hover-ring', 'blind-hover-fg',
    'near1-bg', 'near1-fg', 'near1-num', 'near2-bg', 'near2-fg', 'near2-num',
    'rail-line', 'cursor', 'focus', 'aux-accent', 'lock-dash', 'lock-dot', 'lock-fg',
    'hover-wash', 'idle-bg', 'idle-hover', 'idle-bevel',
  ];
  function kitVars(vals) {
    var out = '';
    for (var i = 0; i < KIT_KEYS.length; i += 1) if (vals[i] !== undefined) out += '--p2-' + KIT_KEYS[i] + ':' + vals[i] + ';';
    return out;
  }

  var OBSIDIAN_KIT = kitVars([
    '#111319', 'linear-gradient(180deg,rgba(20,24,35,0.44) 0%,rgba(13,16,24,0.38) 58%,rgba(9,11,18,0.34) 100%)',
    'rgba(255,255,255,0.062)', 'inset 0 1px 0 rgba(255,255,255,0.036)', '186,214,255', 'rgba(210,224,255,0.072)', '0 12px 32px rgba(0,0,0,0.44)',
    '#F1F5FA', '#A3B0C6', '#96A3B8', '#95A2B8', '#485165', '#343C4D', 'rgba(210,224,255,0.074)', 'rgba(210,224,255,0.17)', '#E4ECF8',
    'rgba(196,218,255,0.018)', '#91A1BA', '#6E7F9A', 'transparent', '#66748C', '#4D586F',
    'rgba(210,224,255,0.13)', '#669DF6', '#60A5FA', '#E08A5B', 'rgba(154,166,184,0.32)', '#7E8A9E', '#6E7A8E',
    'rgba(255,255,255,0.058)', 'rgba(255,255,255,0.028)', 'rgba(255,255,255,0.066)', 'rgba(255,255,255,0.055)',
  ]);
  var WARM_KIT = kitVars([
    '#171513', 'linear-gradient(180deg,rgba(31,26,22,0.44) 0%,rgba(22,19,16,0.38) 58%,rgba(16,14,12,0.34) 100%)',
    'rgba(248,232,212,0.066)', 'inset 0 1px 0 rgba(255,244,228,0.040)', '246,222,196', 'rgba(240,220,196,0.078)', '0 12px 32px rgba(0,0,0,0.44)',
    '#F5F0E9', '#BDB0A1', '#A79B8D', '#A5998B', '#5A5148', '#433C35', 'rgba(245,230,210,0.072)', 'rgba(245,230,210,0.17)', '#EEE3D6',
    'rgba(245,228,205,0.018)', '#A89B8C', '#827567', 'transparent', '#786D62', '#5D544A',
    'rgba(240,220,196,0.14)', '#D97757', '#E59A6E', '#E08A5B', 'rgba(196,178,158,0.34)', '#9A8B7C', '#807467',
    'rgba(245,230,210,0.058)', 'rgba(245,230,210,0.030)', 'rgba(245,230,210,0.068)', 'rgba(255,244,228,0.058)',
  ]);
  var CRYSTAL_KIT = kitVars([
    '#F4F7FB', 'linear-gradient(180deg,rgba(255,255,255,0.74) 0%,rgba(244,248,254,0.60) 58%,rgba(236,242,251,0.52) 100%)',
    'rgba(15,23,42,0.082)', 'inset 0 1px 0 rgba(255,255,255,0.84)', '37,99,235', 'rgba(15,23,42,0.078)', '0 10px 28px rgba(15,23,42,0.10)',
    '#0F172A', '#445269', '#516078', '#55637A', '#8391A6', '#A3AFC2', 'rgba(15,23,42,0.058)', 'rgba(15,23,42,0.14)', '#1E293B',
    'rgba(37,99,235,0.018)', '#4E5D75', '#708097', 'transparent', '#707E95', '#919DB1',
    'rgba(15,23,42,0.12)', '#2563EB', '#2563EB', '#C25929', 'rgba(71,85,105,0.34)', '#64748B', '#68768C',
    'rgba(15,23,42,0.048)', 'rgba(255,255,255,0.64)', 'rgba(255,255,255,0.94)', 'rgba(255,255,255,0.72)',
  ]);
  var ALABASTER_KIT = kitVars([
    '#F6F4EE', 'linear-gradient(180deg,rgba(255,253,248,0.75) 0%,rgba(246,242,233,0.61) 58%,rgba(239,234,223,0.53) 100%)',
    'rgba(52,40,26,0.088)', 'inset 0 1px 0 rgba(255,254,250,0.86)', '180,104,52', 'rgba(52,40,26,0.082)', '0 10px 28px rgba(42,32,20,0.10)',
    '#1C1814', '#51483E', '#5D544A', '#61584D', '#8D8478', '#ADA497', 'rgba(42,32,20,0.060)', 'rgba(42,32,20,0.14)', '#2A241E',
    'rgba(180,104,52,0.018)', '#5D5246', '#807465', 'transparent', '#7E7468', '#9B9285',
    'rgba(52,40,26,0.13)', '#C25934', '#B45309', '#B54D28', 'rgba(98,88,74,0.34)', '#78716C', '#746C61',
    'rgba(42,32,20,0.050)', 'rgba(255,253,249,0.68)', 'rgba(255,255,255,0.95)', 'rgba(255,255,255,0.76)',
  ]);

  /* 100% Pure ASCII CSS, 0 :has(), Precision Drawer 0fr<->1fr + Native Top Prism Reflection Stage */
  var PICKER_2D_CSS = [
    R + '{position:relative;inset:auto;z-index:24;flex:0 0 auto;width:100%;box-sizing:border-box;display:grid;grid-template-rows:0fr;grid-template-columns:minmax(0,1fr);justify-items:center;padding:0 10px;overflow:hidden;isolation:isolate;contain:layout style;font-family:"Inter","SF Pro Display",-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif;',
    OBSIDIAN_KIT,
    '--p2-active-rgb:79,139,255;--p2-spot-alpha:0.095;--p2-spot-mid:0.030;--p2-veil-alpha:0.13;--p2-sheen:rgba(255,255,255,0.34);--p2-cur-glow:0.32;',
    '--p2-el-ey:0.38;--p2-el-ex:0.12;--p2-el-hey:0.56;--p2-el-hex:0.24;--p2-sel-facet:rgba(255,255,255,0.52);--p2-sel-sheen:rgba(255,255,255,0.19);',
    elDef(1, '#A4E0FC', '#38BDF8', '#1CA7EC', '#0284C7', 'rgba(158,229,255,0.74)', 'rgba(56,189,248,0.30)', '56,189,248'),
    elDef(6, '#BDD6FE', '#4F8BFF', '#3B82F6', '#1D4ED8', 'rgba(173,209,255,0.74)', 'rgba(59,130,246,0.32)', '79,139,255'),
    elDef(10, '#FCD4C2', '#F0784C', '#EA6738', '#C2410C', 'rgba(255,202,175,0.74)', 'rgba(234,103,56,0.30)', '240,120,76'),
    elDef(18, '#DACAFE', '#9370F8', '#8B5CF6', '#6D28D9', 'rgba(220,204,255,0.74)', 'rgba(139,92,246,0.32)', '147,112,248'),
    elDef('f', '#CBD5E1', '#669DF6', '#3B82F6', '#2563EB', 'rgba(165,204,255,0.68)', 'rgba(59,130,246,0.28)', '102,157,246'),
    '--p2-orch-fg:#F2DFBA;--p2-orch-line:linear-gradient(90deg,#A78BFA 0%,#EAB308 100%);--p2-sel-ink:#FFFFFF;--p2-radius:10px;--p2-cell-r:4px;',
    '--p2-open-dur:190ms;--p2-close-dur:165ms;--p2-open-ease:cubic-bezier(0.22,1,0.36,1);--p2-close-ease:cubic-bezier(0.4,0,0.2,1);',
    '--p2-cur-dur:150ms;--p2-cur-ease:cubic-bezier(0.2,0,0,1);--p2-cell-dur:120ms;--p2-swap-dur:130ms;',
    'transition:grid-template-rows var(--p2-open-dur) var(--p2-open-ease),padding var(--p2-open-dur) var(--p2-open-ease);}',
    R + '[data-open="1"]{grid-template-rows:1fr;padding:5px 10px 6px;}',
    '@starting-style{' + R + '[data-open="1"]{grid-template-rows:0fr;padding:0 10px;}' + R + '[data-open="1"] .ag-pp2d-shell{opacity:0;transform:translateY(-9px) scale(0.993);}}',
    R + '[data-closing="1"]{grid-template-rows:0fr;padding:0 10px;pointer-events:none;transition-duration:var(--p2-close-dur);transition-timing-function:var(--p2-close-ease);}',
    P + 'drawer{min-height:0;width:100%;overflow:hidden;display:flex;justify-content:center;align-items:stretch;}',
    M('off') + '{--p2-open-dur:0ms;--p2-close-dur:0ms;--p2-cur-dur:0ms;--p2-cell-dur:0ms;--p2-swap-dur:0ms;transition:none !important;}',
    noAnim(M('off')) + '{transition:none !important;animation:none !important;}',
    M('off', ' .ag-pp2d-shell') + '{transform:none !important;}',
    M('off', ' :is(.ag-pp2d-spot,.ag-pp2d-veil,.ag-pp2d-ripple)') + '{display:none !important;}',
    M('subtle') + '{--p2-open-dur:130ms;--p2-close-dur:110ms;--p2-open-ease:ease-out;--p2-close-ease:ease-in;--p2-cur-dur:120ms;--p2-cur-ease:ease-out;--p2-cell-dur:100ms;}',
    M('subtle', ' .ag-pp2d-shell') + '{transform:none;}',
    M('subtle', ' :is(.ag-pp2d-spot,.ag-pp2d-veil)') + ',' + M('standard', ' :is(.ag-pp2d-spot,.ag-pp2d-veil)') + '{display:none;}',
    M('standard') + '{--p2-open-dur:190ms;--p2-close-dur:165ms;--p2-open-ease:cubic-bezier(0.22,1,0.36,1);--p2-close-ease:cubic-bezier(0.4,0,0.2,1);--p2-cur-dur:150ms;--p2-cur-ease:cubic-bezier(0.2,0,0,1);--p2-cell-dur:120ms;--p2-swap-dur:130ms;}',
    M('ultra') + '{--p2-open-dur:230ms;--p2-close-dur:200ms;--p2-open-ease:cubic-bezier(0.22,1,0.36,1);--p2-close-ease:cubic-bezier(0.4,0,0.2,1);--p2-cur-dur:180ms;--p2-cur-ease:cubic-bezier(0.22,1.24,0.36,1);--p2-cell-dur:130ms;--p2-swap-dur:140ms;}',
    R + '[data-in-flow="0"]{position:fixed;left:0;right:0;bottom:8px;top:auto;z-index:2147483640;padding:0 12px;}',
    R + '[data-in-flow="0"][data-open="1"]{padding:4px 12px 8px;}',
    R + '[data-in-flow="0"] .ag-pp2d-shell{background:var(--p2-float-bg);box-shadow:var(--p2-float-shadow),var(--p2-mist-inner);}',
    R + '[data-corners="sharp"]{--p2-radius:4px;--p2-cell-r:2px;}',
    R + '[data-corners="soft"]{--p2-radius:14px;--p2-cell-r:6px;}',
    R + '[data-kit="warm-dark"]{' + WARM_KIT + '}',
    R + '[data-theme="light"]{--p2-spot-alpha:0.062;--p2-spot-mid:0.020;--p2-veil-alpha:0.10;--p2-sheen:rgba(255,255,255,0.56);--p2-cur-glow:0.20;--p2-el-ey:0.36;--p2-el-ex:0.13;--p2-el-hey:0.54;--p2-el-hex:0.26;' +
      elDef(1, '#0369A1', '#0284C7', '#0EA5E9', '#0369A1', 'rgba(2,132,199,0.78)', 'rgba(2,132,199,0.22)', '2,132,199') +
      elDef(6, '#1D4ED8', '#2563EB', '#3B82F6', '#1D4ED8', 'rgba(29,78,216,0.78)', 'rgba(37,99,235,0.24)', '37,99,235') +
      elDef(10, '#B54715', '#D95D24', '#EA6738', '#C2410C', 'rgba(194,65,12,0.78)', 'rgba(217,93,36,0.22)', '217,93,36') +
      elDef(18, '#5B21B6', '#7C3AED', '#7C3AED', '#5B21B6', 'rgba(91,33,182,0.78)', 'rgba(109,40,217,0.24)', '124,58,237') +
      elDef('f', '#1E40AF', '#2563EB', '#3B82F6', '#1D4ED8', 'rgba(29,78,216,0.74)', 'rgba(37,99,235,0.20)', '37,99,235') +
      '--p2-orch-fg:#5B21B6;--p2-orch-line:linear-gradient(90deg,#7C3AED 0%,#D97706 100%);}',
    R + '[data-kit="crystal-light"]{' + CRYSTAL_KIT + '}',
    R + '[data-kit="alabaster-light"]{' + ALABASTER_KIT + elDef(10, '#B54715', '#C25934', '#DC6536', '#B44318', 'rgba(180,67,24,0.78)', 'rgba(194,89,41,0.22)', '194,89,41') + '--p2-orch-line:linear-gradient(90deg,#7C3AED 0%,#B45309 100%);}',
    [1, 6, 10, 18].map(followBind).join('\n'),
    R + '[data-accent="follow"][data-active-kind="aux"]{--p2-cursor:var(--p2-aux-accent);--p2-active-rgb:224,138,91;}',
    R + '[data-accent="follow"][data-theme="light"][data-active-kind="aux"]{--p2-active-rgb:194,89,41;}',
    R + '[data-accent="cobalt"]{--p2-cursor:#3B82F6;--p2-focus:#3B82F6;--p2-aux-accent:#3B82F6;--p2-active-rgb:59,130,246;}',
    R + '[data-accent="iris"]{--p2-cursor:#8B5CF6;--p2-focus:#8B5CF6;--p2-aux-accent:#8B5CF6;--p2-active-rgb:139,92,246;}',
    R + '[data-accent="amber"]{--p2-cursor:#D97706;--p2-focus:#F59E0B;--p2-aux-accent:#D97706;--p2-active-rgb:217,119,6;}',
    R + '[data-accent="mono"][data-theme="dark"]{--p2-cursor:#E2E8F0;--p2-cur-glow:0.18;--p2-focus:#CBD5E1;--p2-aux-accent:#E2E8F0;--p2-orch-fg:#F8FAFC;--p2-orch-line:#E2E8F0;--p2-sel-ink:#0F172A;--p2-sel-facet:rgba(255,255,255,0.72);--p2-sel-sheen:rgba(255,255,255,0.22);--p2-active-rgb:226,232,240;}',
    R + '[data-accent="mono"][data-theme="dark"] .ag-pp2d-cell.is-avail{--p2-el-fg:#D8E0EC;--p2-el-prism:#CBD5E1;--p2-el-sel:linear-gradient(158deg,#F1F5F9 0%,#CBD5E1 100%);--p2-el-sel-bd:#F8FAFC;--p2-el-glow:rgba(226,232,240,0.20);--p2-el-rgb:226,232,240;}',
    R + '[data-accent="mono"][data-theme="light"]{--p2-cursor:#1E293B;--p2-cur-glow:0.12;--p2-focus:#334155;--p2-aux-accent:#1E293B;--p2-orch-fg:#0F172A;--p2-orch-line:#334155;--p2-sel-ink:#F8FAFC;--p2-active-rgb:30,41,59;}',
    R + '[data-accent="mono"][data-theme="light"] .ag-pp2d-cell.is-avail{--p2-el-fg:#1E293B;--p2-el-prism:#334155;--p2-el-sel:linear-gradient(158deg,#334155 0%,#0F172A 100%);--p2-el-sel-bd:#0F172A;--p2-el-glow:rgba(15,23,42,0.16);--p2-el-rgb:30,41,59;}',
    P + 'shell{position:relative;width:min(100%,760px);min-height:226px;max-height:268px;margin:1px 1px 2px;box-sizing:border-box;display:flex;flex-direction:column;gap:7px;padding:10px 10px 6px;background:var(--p2-mist-bg);border:1px solid var(--p2-mist-bd);border-radius:var(--p2-radius);box-shadow:var(--p2-mist-inner);color:var(--p2-fg);overflow:visible;opacity:0;transform:translateY(-9px) scale(0.993);transform-origin:50% 0%;transition:opacity var(--p2-open-dur) var(--p2-open-ease),transform var(--p2-open-dur) var(--p2-open-ease);}',
    R + '[data-open="1"] .ag-pp2d-shell{opacity:1;transform:translateY(0) scale(1);}',
    R + '[data-closing="1"] .ag-pp2d-shell{opacity:0;transform:translateY(-8px) scale(0.994);transition-duration:var(--p2-close-dur);transition-timing-function:var(--p2-close-ease);}',
    P + 'veil{display:none;position:absolute;inset:0;border-radius:inherit;overflow:hidden;z-index:3;pointer-events:none;}',
    P + 'veil::before{content:"";position:absolute;inset:0;opacity:0;transform:translateX(-100%);background:linear-gradient(108deg,transparent 18%,rgba(var(--p2-active-rgb),var(--p2-veil-alpha)) 48%,rgba(255,255,255,0.06) 54%,transparent 82%);}',
    M('ultra', '[data-enter="1"] .ag-pp2d-veil') + '{display:block;}',
    M('ultra', '[data-enter="1"] .ag-pp2d-veil::before') + '{animation:agPp2dVeil 240ms cubic-bezier(0.18,0.85,0.32,1) both;}',
    P + 'spot{display:none;position:absolute;inset:0;border-radius:inherit;z-index:1;pointer-events:none;opacity:var(--p2-spot-op,0);transition:opacity 180ms ease;background:radial-gradient(156px circle at var(--p2-mx,50%) var(--p2-my,50%),rgba(var(--p2-spot-rgb),var(--p2-spot-alpha)) 0%,rgba(var(--p2-spot-rgb),var(--p2-spot-mid)) 46%,transparent 74%);}',
    M('ultra', '[data-spot="1"] .ag-pp2d-spot') + '{display:block;}',
    P + 'grid{position:relative;z-index:2;display:grid;grid-template-columns:repeat(18,minmax(0,1fr));grid-template-rows:repeat(7,minmax(22px,1fr));gap:2px;flex:1 1 auto;min-height:0;align-items:stretch;}',
    P + 'well{grid-column:3 / 13;grid-row:1 / 4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:3px 16px 4px;min-width:0;min-height:0;text-align:center;border:none;background:transparent;}',
    M('standard', ' .ag-pp2d-well.is-swap-a') + ',' + M('ultra', ' .ag-pp2d-well.is-swap-a') + '{animation:agPp2dSwapA var(--p2-swap-dur) cubic-bezier(0.2,0,0,1) both;}',
    M('standard', ' .ag-pp2d-well.is-swap-b') + ',' + M('ultra', ' .ag-pp2d-well.is-swap-b') + '{animation:agPp2dSwapB var(--p2-swap-dur) cubic-bezier(0.2,0,0,1) both;}',
    P + 'well-title{max-width:100%;font-size:13.5px;font-weight:650;line-height:1.24;letter-spacing:-0.015em;font-feature-settings:"chws" 1;color:var(--p2-fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    P + 'well-sub{max-width:100%;font-size:10.5px;font-weight:450;line-height:1.48;letter-spacing:0.005em;color:var(--p2-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    P + 'effort-row{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:4px;min-height:22px;max-width:100%;}',
    P + 'effort-row[hidden],' + P + 'effort-bar[hidden],' + P + 'effort-note[hidden]{display:none;}',
    P + 'effort-bar{position:relative;display:inline-flex;align-items:center;gap:4px;padding:0 2px 3px;border:none;border-bottom:1px solid var(--p2-rail-line);background:transparent;max-width:100%;}',
    P + 'effort-cursor{position:absolute;left:0;bottom:-1px;height:2px;width:0;border-radius:1px;background:var(--p2-cursor);box-shadow:0 0 8px rgba(var(--p2-active-rgb),var(--p2-cur-glow));opacity:0;pointer-events:none;transform:translateX(0);transition:transform var(--p2-cur-dur) var(--p2-cur-ease),width var(--p2-cur-dur) var(--p2-cur-ease),opacity 110ms ease,background-color 140ms ease;}',
    P + 'effort-bar[data-cursor-ready="1"] .ag-pp2d-effort-cursor{opacity:1;}',
    P + 'effort-btn{position:relative;appearance:none;border:none;background:transparent;color:var(--p2-sub);font-family:inherit;font-size:10.5px;font-weight:500;line-height:1.25;padding:2px 10px 3px;border-radius:3px;cursor:pointer;white-space:nowrap;transition:color var(--p2-cell-dur) ease;}',
    P + 'effort-btn:hover{color:var(--p2-fg);}',
    P + 'effort-btn.is-active{color:var(--p2-fg);font-weight:650;}',
    P + 'effort-bar:not([data-cursor-ready="1"]) .ag-pp2d-effort-btn.is-active::after{content:"";position:absolute;left:6px;right:6px;bottom:-3px;height:2px;border-radius:1px;background:var(--p2-cursor);}',
    P + 'effort-note{font-size:10px;font-weight:450;line-height:1.5;color:var(--p2-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}',
    C + '{position:relative;appearance:none;margin:0;padding:1px 2px;min-width:0;min-height:0;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:var(--p2-cell-r);background:transparent;border:1px solid transparent;color:var(--p2-blind-fg);font-family:inherit;cursor:default;user-select:none;-webkit-user-select:none;transition:background-color var(--p2-cell-dur) ease,border-color var(--p2-cell-dur) ease,color var(--p2-cell-dur) ease,transform var(--p2-cell-dur) ease,box-shadow var(--p2-cell-dur) ease;}',
    C + '.is-blind:hover{background:var(--p2-blind-hover-bg);box-shadow:inset 0 0 0 1px var(--p2-blind-hover-ring);color:var(--p2-blind-hover-fg);}',
    C + '.is-blind:hover .ag-pp2d-num{color:var(--p2-sub);}',
    M('ultra', ' .ag-pp2d-cell.is-blind[data-near="1"]') + '{background:var(--p2-near1-bg);color:var(--p2-near1-fg);}',
    M('ultra', ' .ag-pp2d-cell.is-blind[data-near="1"] .ag-pp2d-num') + '{color:var(--p2-near1-num);}',
    M('ultra', ' .ag-pp2d-cell.is-blind[data-near="2"]') + '{background:var(--p2-near2-bg);color:var(--p2-near2-fg);}',
    M('ultra', ' .ag-pp2d-cell.is-blind[data-near="2"] .ag-pp2d-num') + '{color:var(--p2-near2-num);}',
    P + 'num{position:absolute;top:1.5px;left:2.5px;font-size:6px;font-weight:550;line-height:1;color:var(--p2-blind-num);font-variant-numeric:tabular-nums;pointer-events:none;letter-spacing:-0.03em;transition:color var(--p2-cell-dur) ease,opacity var(--p2-cell-dur) ease;}',
    P + 'sym{font-size:9px;font-weight:560;line-height:1;margin-top:3px;pointer-events:none;letter-spacing:-0.01em;}',
    A + '{--p2-el-fg:var(--p2-elf-fg);--p2-el-prism:var(--p2-elf-prism);--p2-el-sel:var(--p2-elf-sel);--p2-el-sel-bd:var(--p2-elf-sel-bd);--p2-el-glow:var(--p2-elf-glow);--p2-el-rgb:var(--p2-elf-rgb);cursor:pointer;overflow:hidden;background:var(--p2-idle-bg);border-style:solid;border-width:1px;border-top-color:rgba(var(--p2-el-rgb),var(--p2-el-ey));border-bottom-color:rgba(var(--p2-el-rgb),var(--p2-el-ey));border-left-color:rgba(var(--p2-el-rgb),var(--p2-el-ex));border-right-color:rgba(var(--p2-el-rgb),var(--p2-el-ex));box-shadow:inset 0 1px 0 var(--p2-idle-bevel);color:var(--p2-el-fg);}',
    [1, 6, 10, 18].map(elBind).join('\n'),
    M('ultra', '[data-enter="1"] .ag-pp2d-cell.is-avail') + '{animation:agPp2dCrystalIn 175ms cubic-bezier(0.22,1,0.36,1) var(--p2-stagger,0ms) both;}',
    A + '::before{content:"";position:absolute;left:20%;right:20%;bottom:1px;height:1.5px;border-radius:1px;background:var(--p2-el-prism);opacity:0.80;pointer-events:none;transition:opacity var(--p2-cell-dur) ease,left var(--p2-cell-dur) ease,right var(--p2-cell-dur) ease;}',
    A + '::after{content:"";position:absolute;inset:-4px -60%;pointer-events:none;opacity:0;transform:translateX(-110%) skewX(-24deg);background:linear-gradient(90deg,transparent,var(--p2-sheen) 50%,transparent);}',
    M('ultra', ' .ag-pp2d-cell.is-avail.is-sheen::after') + '{animation:agPp2dSheen 280ms cubic-bezier(0.2,0.8,0.3,1) both;}',
    M('standard', ' :is(.ag-pp2d-cell.is-avail,.ag-pp2d-aux-btn).is-press') + ',' + M('ultra', ' :is(.ag-pp2d-cell.is-avail,.ag-pp2d-aux-btn).is-press') + '{animation:agPp2dPress 220ms cubic-bezier(0.22,0.9,0.34,1) both;}',
    P + 'ripple{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:999px;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,0.38) 0%,rgba(var(--p2-el-rgb,var(--p2-active-rgb)),0.44) 44%,transparent 72%);animation:agPp2dRipple 320ms cubic-bezier(0.16,0.82,0.28,1) forwards;}',
    A + ' .ag-pp2d-num{color:currentColor;opacity:0.70;}',
    A + ' .ag-pp2d-sym{font-size:10px;font-weight:660;margin-top:2px;}',
    A + ':hover{background:var(--p2-idle-hover);border-top-color:rgba(var(--p2-el-rgb),var(--p2-el-hey));border-bottom-color:rgba(var(--p2-el-rgb),var(--p2-el-hey));border-left-color:rgba(var(--p2-el-rgb),var(--p2-el-hex));border-right-color:rgba(var(--p2-el-rgb),var(--p2-el-hex));transform:translateY(-0.5px);}',
    M('subtle', ' .ag-pp2d-cell.is-avail:hover') + ',' + M('off', ' .ag-pp2d-cell.is-avail:hover') + '{transform:none;}',
    A + ':hover::before{opacity:1;left:12%;right:12%;}',
    A + '.is-selected{background:linear-gradient(180deg,var(--p2-sel-sheen) 0%,rgba(255,255,255,0.03) 34%,transparent 36%),var(--p2-el-sel);border-color:var(--p2-el-sel-bd);color:var(--p2-sel-ink);box-shadow:inset 0 1px 0 var(--p2-sel-facet),inset 0 2px 5px rgba(255,255,255,0.14),inset 0 -1px 0 rgba(0,0,0,0.18),0 3px 14px -2px var(--p2-el-glow);}',
    A + '.is-selected::before{left:22%;right:22%;bottom:1.5px;opacity:0.90;background:rgba(255,255,255,0.66);}',
    R + '[data-accent="mono"][data-theme="dark"] .ag-pp2d-cell.is-avail.is-selected::before{background:rgba(15,23,42,0.42);}',
    A + '.is-selected .ag-pp2d-num{opacity:0.90;}',
    C + '.is-orch-locked{background:transparent;border:1px dashed var(--p2-lock-dash);color:var(--p2-lock-fg);opacity:0.64;cursor:not-allowed;box-shadow:none;}',
    C + '.is-orch-locked::after{content:"";position:absolute;top:2.5px;right:2.5px;width:3.5px;height:3.5px;border-radius:999px;background:var(--p2-lock-dot);pointer-events:none;}',
    P + 'aux-rail{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:5px;flex:0 0 auto;min-height:22px;}',
    P + 'aux-rail::before{content:"";position:absolute;top:0;left:4px;right:4px;height:1px;background:linear-gradient(90deg,transparent,var(--p2-hairline) 12%,var(--p2-hairline) 88%,transparent);pointer-events:none;}',
    P + 'aux-list{display:flex;align-items:center;gap:4px;min-width:0;flex:1 1 auto;overflow-x:auto;scrollbar-width:none;}',
    P + 'aux-list::-webkit-scrollbar{display:none;}',
    P + 'aux-btn{position:relative;overflow:hidden;appearance:none;flex:0 0 auto;height:20px;padding:0 7px;border-radius:3px;display:inline-flex;align-items:center;gap:4px;box-sizing:border-box;background:transparent;border:none;color:var(--p2-aux-idle);font-family:inherit;font-size:10px;font-weight:500;line-height:1.25;cursor:pointer;white-space:nowrap;transition:color var(--p2-cell-dur) ease,background-color var(--p2-cell-dur) ease;}',
    P + 'aux-btn:hover:not(.is-orch-locked){color:var(--p2-fg);background:var(--p2-hover-wash);}',
    P + 'aux-btn.is-selected{color:var(--p2-fg);font-weight:620;}',
    P + 'aux-btn.is-selected::before{content:"";position:absolute;left:6px;right:6px;bottom:0;height:1.5px;border-radius:1px;background:var(--p2-aux-accent);pointer-events:none;}',
    P + 'aux-btn.is-orch-latched{color:var(--p2-orch-fg);font-weight:620;}',
    P + 'aux-btn.is-orch-latched::before{content:"";position:absolute;left:6px;right:6px;bottom:0;height:1.5px;border-radius:1px;background:var(--p2-orch-line);pointer-events:none;}',
    P + 'aux-btn.is-orch-locked{background:transparent;border:none;border-radius:0;color:var(--p2-lock-fg);opacity:0.56;padding-right:12px;cursor:not-allowed;}',
    P + 'aux-btn.is-orch-locked::before{content:"";position:absolute;left:6px;right:10px;bottom:1px;height:0;border-bottom:1px dashed var(--p2-lock-dash);pointer-events:none;}',
    P + 'aux-btn.is-orch-locked::after{content:"";position:absolute;top:5px;right:4px;width:3px;height:3px;border-radius:999px;background:var(--p2-lock-dot);pointer-events:none;}',
    P + 'aux-meta{display:flex;align-items:center;flex:0 0 auto;}',
    P + 'close-btn{appearance:none;width:20px;height:20px;padding:0;border-radius:4px;border:1px solid transparent;background:transparent;color:var(--p2-sub);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color 110ms ease,color 110ms ease;}',
    P + 'close-btn:hover{background:var(--p2-hover-wash);color:var(--p2-fg);}',
    R + ' :is(.ag-pp2d-cell,.ag-pp2d-effort-btn,.ag-pp2d-aux-btn,.ag-pp2d-close-btn):focus-visible{outline:2px solid var(--p2-focus);outline-offset:1px;z-index:2;}',
    N + 'shell,' + X + 'shell{padding:8px 8px 5px;gap:5px;}',
    N + 'grid,' + X + 'grid{gap:1.5px;}',
    N + 'num,' + X + 'num{display:none;}',
    N + 'sym{margin-top:0;font-size:8.8px;}',
    N + 'well{padding:2px 8px 3px;}',
    R + '[data-compact="xs"]{padding:0 6px;}',
    R + '[data-compact="xs"][data-open="1"]{padding:4px 6px 5px;}',
    X + 'shell{min-height:206px;padding:7px 6px 5px;gap:5px;}',
    X + 'grid{gap:1px;grid-template-rows:repeat(7,minmax(20px,1fr));}',
    X + 'cell{padding:0;}',
    X + 'sym{margin-top:0;font-size:8px;letter-spacing:-0.02em;}',
    X + 'cell.is-avail .ag-pp2d-sym{margin-top:0;font-size:8.5px;}',
    X + 'well{padding:1px 4px 2px;gap:2px;}',
    X + 'well-title{font-size:12px;}',
    X + 'well-sub{font-size:9.5px;}',
    X + 'effort-row{margin-top:2px;min-height:19px;}',
    X + 'effort-bar{gap:2px;}',
    X + 'effort-btn{font-size:9.5px;padding:2px 6px 2px;}',
    X + 'aux-list{gap:2px;}',
    X + 'aux-btn{font-size:9.5px;padding:0 5px;}',
    S + 'shell{min-height:192px;max-height:224px;padding:6px 8px 4px;gap:4px;}',
    S + 'grid{grid-template-rows:repeat(7,minmax(18px,1fr));gap:1.5px;}',
    S + 'well-sub{display:none;}',
    '@keyframes agPp2dVeil{0%{opacity:0;transform:translateX(-85%);}35%{opacity:1;}100%{opacity:0;transform:translateX(105%);}}',
    '@keyframes agPp2dCrystalIn{0%{opacity:0.42;transform:translateY(3px) scale(0.96);}100%{opacity:1;transform:translateY(0) scale(1);}}',
    '@keyframes agPp2dPress{0%{transform:scale(1);}38%{transform:scale(0.93);}100%{transform:scale(1);}}',
    '@keyframes agPp2dRipple{0%{opacity:0.85;transform:scale(0.5);}100%{opacity:0;transform:scale(4.6);}}',
    '@keyframes agPp2dSheen{0%{opacity:0;transform:translateX(-110%) skewX(-24deg);}35%{opacity:0.95;}100%{opacity:0;transform:translateX(135%) skewX(-24deg);}}',
    '@keyframes agPp2dSwapA{0%{opacity:0.68;transform:translateY(2.5px);}100%{opacity:1;transform:translateY(0);}}',
    '@keyframes agPp2dSwapB{0%{opacity:0.68;transform:translateY(2.5px);}100%{opacity:1;transform:translateY(0);}}',
    '@media (max-height:360px){' + P + 'shell{min-height:192px;max-height:224px;padding:6px 8px 4px;gap:4px;}' + P + 'grid{grid-template-rows:repeat(7,minmax(18px,1fr));gap:1.5px;}' + P + 'well-sub{display:none;}}',
    '.ag-pp-hold-ring{position:fixed;pointer-events:none;z-index:2147483645;box-sizing:border-box;}',
    '.ag-pp-hold-ring svg{display:block;width:100%;height:100%;overflow:visible;}',
    '.ag-pp-mini-keycap{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:0.5px;height:16px;padding:0 5px;margin:0 3px 0 0;border-radius:4px;box-sizing:border-box;flex:0 0 auto;background:var(--mk-bg,rgba(255,255,255,0.045));color:var(--mk-fg,var(--secondary-foreground,#C8D0DF));border:1px solid var(--mk-border,rgba(218,228,255,0.19));box-shadow:none;font-family:var(--ag-cs-mono-stack,"JetBrains Mono","SF Mono",Consolas,ui-monospace,monospace);font-size:9.5px;font-weight:600;line-height:1;vertical-align:middle;pointer-events:auto;cursor:pointer;user-select:none;-webkit-user-select:none;font-variant-numeric:tabular-nums;letter-spacing:0.015em;}',
    '.ag-pp-mk-z{position:relative;font-size:9px;font-weight:600;line-height:1;letter-spacing:0.01em;}',
    '.ag-pp-mk-z:empty{display:none;}',
    '.ag-pp-mk-sym{position:relative;font-size:9.5px;font-weight:600;line-height:1;letter-spacing:0.015em;}',
    'html[data-ag-pp-holding="1"] [role="tooltip"],html[data-ag-pp-open="1"] [role="tooltip"]{opacity:0 !important;visibility:hidden !important;pointer-events:none !important;}',
    'html[data-ag-cs-motion="off"] ' + R + ',' + noAnim('html[data-ag-cs-motion="off"] ' + R) + '{transition:none !important;animation:none !important;}',
    '@media (prefers-reduced-motion:reduce){:root:not([data-ag-cs-ignore-rm="1"]) ' + R + ',' + noAnim(':root:not([data-ag-cs-ignore-rm="1"]) ' + R) + '{transition:none !important;animation:none !important;}}',
  ].join('\n');

  function buildPicker2dCss() { return PICKER_2D_CSS; }

  function safeRemove(n) {
    if (!n) return;
    if (typeof n.remove === 'function') n.remove();
    else if (n.parentNode && typeof n.parentNode.removeChild === 'function') n.parentNode.removeChild(n);
    else if (n.parentElement && typeof n.parentElement.removeChild === 'function') n.parentElement.removeChild(n);
  }
  function setStyleVar(el, prop, val) {
    if (!el || !el.style) return;
    if (val === null || val === undefined || val === '') {
      if (typeof el.style.removeProperty === 'function') el.style.removeProperty(prop); else delete el.style[prop];
      return;
    }
    if (typeof el.style.setProperty === 'function') el.style.setProperty(prop, String(val)); else el.style[prop] = String(val);
  }
  function mkEl(doc, tag, cls, txt) {
    var el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (txt !== undefined && txt !== null) el.textContent = String(txt);
    return el;
  }
  function mkSvg(doc, tag, attrs) {
    var el = typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
    if (attrs) { var ks = Object.keys(attrs); for (var i = 0; i < ks.length; i += 1) el.setAttribute(ks[i], String(attrs[ks[i]])); }
    return el;
  }
  function markPeriodicOwnedRoot(el) {
    if (!el || typeof el !== 'object') return el;
    if (typeof el.setAttribute === 'function') {
      el.setAttribute('data-ag-no-i18n', ''); el.setAttribute('data-ag-owned', '1'); el.setAttribute('translate', 'no');
      el.setAttribute('data-no-translate', '1'); el.setAttribute('data-ag-localization-skip', 'true');
      el.setAttribute('data-agy-no-translate', 'true'); el.setAttribute('data-antigravity-zh-skip', '1');
    }
    if (el.classList && typeof el.classList.add === 'function') { if (!el.classList.contains('notranslate')) el.classList.add('notranslate'); }
    else if (!/(?:^|\s)notranslate(?:\s|$)/.test(String(el.className || ''))) el.className = el.className ? el.className + ' notranslate' : 'notranslate';
    return el;
  }
  function ensureStyles(doc) {
    if (!doc) return null;
    var ex = typeof doc.getElementById === 'function' ? doc.getElementById(STYLE_ID) : null;
    if (ex) {
      if (ex.getAttribute && ex.getAttribute('data-p2d') !== '4') { ex.textContent = PICKER_2D_CSS; ex.setAttribute('data-p2d', '4'); }
      return ex;
    }
    var st = doc.createElement('style');
    st.id = STYLE_ID; st.setAttribute('id', STYLE_ID); st.setAttribute('data-p2d', '4'); st.textContent = PICKER_2D_CSS;
    var t = doc.head || doc.documentElement;
    if (t && typeof t.appendChild === 'function') t.appendChild(st);
    return st;
  }
  function cleanupUiResiduals(doc) {
    if (!doc) return;
    try {
      var de = doc.documentElement;
      if (de && typeof de.removeAttribute === 'function') { de.removeAttribute(ROOT_MARKER_ATTR); de.removeAttribute('data-ag-pp-open'); de.removeAttribute('data-ag-pp-holding'); }
    } catch (e) {}
    try {
      if (typeof doc.getElementById === 'function') { safeRemove(doc.getElementById(STYLE_ID)); safeRemove(doc.getElementById(ROOT_ID)); }
      if (typeof doc.querySelectorAll === 'function') {
        var list = doc.querySelectorAll('#' + STYLE_ID + ', #' + ROOT_ID + ', .ag-pp-hold-ring, .ag-pp-mini-keycap');
        for (var i = 0; i < list.length; i += 1) safeRemove(list[i]);
      }
    } catch (e2) {}
  }

  var cachedComputedThemeByDoc = typeof WeakMap === 'function' ? new WeakMap() : null;
  function invalidateComputedThemeCache(doc) { if (cachedComputedThemeByDoc && doc && typeof doc === 'object') cachedComputedThemeByDoc.delete(doc); }

  function detectLightDarkMode(doc, rt) {
    try {
      var de = doc && doc.documentElement;
      if (de && typeof de.getAttribute === 'function') {
        var ex = de.getAttribute('data-ag-cs-theme') || de.getAttribute('data-theme') || '';
        if (ex === 'light' || ex === 'dark') return ex;
      }
      if (de && de.classList && typeof de.classList.contains === 'function') {
        if (de.classList.contains('light') && !de.classList.contains('dark')) return 'light';
        if (de.classList.contains('dark')) return 'dark';
      }
      if (cachedComputedThemeByDoc && doc && typeof doc === 'object') {
        var hit = cachedComputedThemeByDoc.get(doc);
        if (hit === 'light' || hit === 'dark') return hit;
      }
      if (rt && typeof rt.getComputedStyle === 'function' && (doc.body || de)) {
        var bg = rt.getComputedStyle(doc.body || de).backgroundColor || '';
        var m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/i.exec(bg);
        if (m && (m[4] === undefined || parseFloat(m[4]) > 0.1)) {
          var res = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]) > 145 ? 'light' : 'dark';
          if (cachedComputedThemeByDoc) cachedComputedThemeByDoc.set(doc, res);
          return res;
        }
      }
      var fb = rt && typeof rt.matchMedia === 'function' && rt.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      if (cachedComputedThemeByDoc && doc && typeof doc === 'object') cachedComputedThemeByDoc.set(doc, fb);
      return fb;
    } catch (e) { return 'dark'; }
  }

  function resolvePrismThemeProfile(doc, rt) {
    var de = doc && doc.documentElement;
    var ga = function (a) { try { return de && typeof de.getAttribute === 'function' ? de.getAttribute(a) || '' : ''; } catch (e) { return ''; } };
    var rawP = ga('data-ag-cs-palette').toLowerCase();
    var palette = rawP === 'warm' || rawP === 'claude' || rawP === 'host' || rawP === 'obsidian' ? rawP : 'obsidian';
    var theme = detectLightDarkMode(doc, rt), isLight = theme === 'light';
    var lightPreset = ga('data-ag-cs-light-preset').toLowerCase() === 'alabaster' ? 'alabaster' : 'crystal';
    var rawA = ga('data-ag-cs-accent').toLowerCase();
    var accent = rawA === 'cobalt' || rawA === 'iris' || rawA === 'amber' || rawA === 'mono' || rawA === 'follow' ? rawA : 'follow';
    var rawC = ga('data-ag-cs-corners').toLowerCase();
    var corners = rawC === 'sharp' || rawC === 'soft' ? rawC : 'balanced';
    var isWarm = palette === 'warm' || palette === 'claude';
    var kitId = isLight ? (isWarm || lightPreset === 'alabaster' ? 'alabaster-light' : 'crystal-light') : (isWarm ? 'warm-dark' : 'obsidian-dark');
    var primaryHex = accent === 'cobalt' ? (isLight ? '#2563EB' : '#669DF6') : accent === 'iris' ? (isLight ? '#7C3AED' : '#A58AF8') : accent === 'amber' ? (isLight ? '#D97706' : '#F2B84B') : accent === 'mono' ? (isLight ? '#334155' : '#D4D7E0') : kitId === 'warm-dark' ? '#D97757' : kitId === 'alabaster-light' ? '#B45309' : kitId === 'crystal-light' ? '#2563EB' : '#669DF6';
    return { id: kitId, theme: theme, isLight: isLight, palette: palette, lightPreset: lightPreset, accent: accent, isMono: accent === 'mono', corners: corners, primaryHex: primaryHex };
  }

  function resolveEffectiveMotion(doc, rt) {
    try {
      var de = doc && doc.documentElement;
      var ga = function (a) { return de && typeof de.getAttribute === 'function' ? String(de.getAttribute(a) || '').trim().toLowerCase() : ''; };
      var rawM = ga('data-ag-cs-motion'), perf = ga('data-ag-cs-perf-mode'), ignoreRm = ga('data-ag-cs-ignore-rm') === '1';
      var sysRm = Boolean(rt && typeof rt.matchMedia === 'function' && rt.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (rawM === 'off' || (sysRm && !ignoreRm)) return 'off';
      var tier = rawM === 'subtle' || rawM === 'standard' || rawM === 'ultra' ? rawM : 'standard';
      if ((perf === 'performance' || perf === 'eco') && (tier === 'standard' || tier === 'ultra')) return 'subtle';
      return tier;
    } catch (e) { return 'standard'; }
  }

  function isReducedMotion(doc, rt) { return resolveEffectiveMotion(doc, rt) === 'off'; }

  return {
    STYLE_ID: STYLE_ID, ROOT_ID: ROOT_ID, ROOT_MARKER_ATTR: ROOT_MARKER_ATTR, PICKER_2D_CSS: PICKER_2D_CSS,
    buildPicker2dCss: buildPicker2dCss, safeRemove: safeRemove, setStyleVar: setStyleVar, mkEl: mkEl, mkSvg: mkSvg,
    markPeriodicOwnedRoot: markPeriodicOwnedRoot, ensureStyles: ensureStyles, cleanupUiResiduals: cleanupUiResiduals,
    invalidateComputedThemeCache: invalidateComputedThemeCache, detectLightDarkMode: detectLightDarkMode,
    resolvePrismThemeProfile: resolvePrismThemeProfile, resolveEffectiveMotion: resolveEffectiveMotion,
    isReducedMotion: isReducedMotion,
  };
});
;return module.exports;})();
    // The host returns counters only. Never fetch conversation text to draw the dashboard.
const localDay = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const compact = n => new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n);
function Balance({readBalance}) {
  const [result,set] = useState(undefined);
  useEffect(() => { let live=true; readBalance().then(v=>live && set(v),()=>live && set(null)); return ()=>{ live=false; }; },[readBalance]);
  if (result?.status !== 'ready') return h('p',null,result === undefined ? '正在读取账户余额…':'当前账户未提供余额。可在 Harness 设置的“账号与余额”中查看。');
  return h('div',{className:'wp-cards'},...[[result.value,'充值余额'],[result.bonusWallets,'赠送余额']].flatMap(([wallets,title])=>
    (wallets||[]).map(w=>h('div',{key:title+w.currency},title,h('strong',null,w.balance+' '+w.currency)))));
}
function Studio({sessions,readStats,readBalance}) {
  const snap=React.useSyncExternalStore(sessions.subscribe,sessions.getSnapshot);
  const rows=snap.ids.map(id=>snap.byId[id]).filter(s=>s && !s.blank && !s.parentId && s.origin!=='subagent');
  const signature=JSON.stringify(rows.map(s=>[s.id,s.updatedAt,s.running]));
  const [data,setData]=useState({entries:[],loading:true,failed:0});
  const [project,chooseProject]=useState('*'),[range,chooseRange]=useState(0),[tab,chooseTab]=useState('概览');
  const [retry,refresh]=useState(0);
  useEffect(()=>{
    const stop=new AbortController();
    async function read(){
      const entries=[]; let failed=0;
      setData(s=>({...s,loading:true}));
      for(const s of rows){
        if(stop.signal.aborted)return;
        try {
          const reply=await readStats(s.id,stop.signal);
          const rollup=reply.ok && reply.value?.values?.prismStudioDaily;
          if(!rollup) failed++; else entries.push({id:s.id,cwd:s.cwd||'',rows:rollup.rows});
        } catch { failed++; }
      }
      if(!stop.signal.aborted)setData({entries,loading:false,failed});
    }
    read();return ()=>stop.abort();
  },[signature,retry]);
  const end=new Date(); end.setHours(12,0,0,0);
  const daysAgo=n=>{const d=new Date(end);d.setDate(d.getDate()-n);return localDay(d);};
  const cutoff=range ? daysAgo(range-1) : '';
  let messages=0,tokens=0,input=0,hits=0,count=0,measured=0;
  const models=new Map(),days=new Map();
  for(const entry of data.entries){
    if(project!=='*' && entry.cwd!==project)continue;
    const filtered=entry.rows.filter(r=>r[0]>=cutoff);
    if(filtered.length)count++;
    for(const [day,model,msg,total,inp,hit,reports] of filtered){
      messages+=msg;tokens+=total;input+=inp;hits+=hit;measured+=reports;
      days.set(day,(days.get(day)||0)+msg);
      if(model){const m=models.get(model)||{calls:0,tokens:0};m.calls+=msg;m.tokens+=total;models.set(model,m);}
    }
  }
  const ranked=Array.from(models).sort((a,b)=>b[1].calls-a[1].calls);
  const projects=[...new Set(rows.map(r=>r.cwd||''))];
  const cells=Array.from({length:189},(_,i)=>{const date=daysAgo((26-Math.floor(i/7))*7+(6-i%7));const v=date>=cutoff ? days.get(date)||0:0;
    return h('i',{key:date,title:date+' · '+v+' 条消息',style:{'--heat':v ? Math.min(1,.32+Math.log2(1+v)/8) : 0}});});
  const metrics=[['会话',count],['消息',messages],['总 Token',measured?compact(tokens):'—'],['活跃天数',days.size],
    ['缓存命中率',input?(100*hits/input).toFixed(1)+'%':'—'],['最常用模型',ranked[0]?.[0]||'—']];
  const button=(name,selected,onClick)=>h('button',{key:name,type:'button','aria-pressed':selected,onClick},name);
  function suggest(e,text){
    const el=e.currentTarget.closest('[data-conversation-content]')?.querySelector('[data-composer-card] [contenteditable=true], [data-composer-card] textarea');
    if(!el)return;el.focus();
    if(el.tagName==='TEXTAREA'){el.setRangeText(text,el.selectionStart,el.selectionEnd,'end');el.dispatchEvent(new Event('input',{bubbles:true}));}
    else document.execCommand('insertText',false,text);
  }
  return h('section',{className:'wp-studio'},h('div',{className:'wp-studio-wrap'},
    h('h2',null,h('img',{src:whaleImage,alt:''}),'接下来做什么？'),
    h('div',{className:'wp-panel'},h('div',{className:'wp-tabs'},...['概览','模型','额度'].map(x=>button(x,tab===x,()=>chooseTab(x)))),
      tab==='额度'?h(Balance,{readBalance}):h(React.Fragment,null,
      h('div',{className:'wp-filters'},h('select',{'aria-label':'统计工作区',value:project,onChange:e=>chooseProject(e.target.value)},
        h('option',{value:'*'},'全部工作区'),projects.map(p=>h('option',{key:p,value:p,title:p},p.split(/[\\/]/).filter(Boolean).pop()||'未指定工作区'))),
        h('div',{className:'wp-tabs'},...[0,30,7].map(n=>button(n?n+' 天':'全部',range===n,()=>chooseRange(n))))),
      tab==='概览'?h(React.Fragment,null,h('div',{className:'wp-cards'},...metrics.map(([label,val])=>h('div',{key:label},label,h('strong',{title:String(val),className:label==='最常用模型'?'wp-model-value':undefined},data.loading?'…':val)))),
        h('div',{className:'wp-heat','aria-label':'最近 27 周消息活动'},cells)):
        h('div',{className:'wp-models'},ranked.length ? ranked.map(([model,m])=>h('div',{key:model},h('b',null,model),h('span',null,m.calls+' 次 · '+compact(m.tokens)+' Token'))) : '暂无模型用量记录'),
      h('small',null,data.failed ? data.failed+' 个会话的统计暂不可用。':'仅统计本机主会话，按消息发生日期汇总。',data.failed>0 && button('重试',false,()=>refresh(x=>x+1))))),
    h('div',{className:'wp-suggestions'},...['帮我理解这个项目的结构','解释一段代码','为当前项目设计测试'].map((s,i)=>h('button',{type:'button',key:s,onClick:e=>suggest(e,s)},h('span',null,['◈','✦','⌁'][i]),s)))));
}

    function Picker({directory,available,locked}) {
  const state=React.useSyncExternalStore(directory.store.subscribe,directory.store.getSnapshot);
  const [open,setOpen]=useState(false),[error,setError]=useState(''),[hover,setHover]=useState(null);
  const dialog=useRef(null),mount=useRef(null),view=useRef(null),actions=useRef(null);
  useEffect(()=>{if(available)directory.load().catch(e=>setError(e.message));},[directory,available]);
  const entries=React.useMemo(()=>{
    const slots=new Map(),extras=[];
    const choices=state.groups.flatMap(g=>g.models.map(m=>({provider:g.id,model:m})));
    choices.sort((a,b)=>a.provider.localeCompare(b.provider)||a.model.id.localeCompare(b.model.id));
    // Flash and Pro occupy the same prominent cells as the primary upstream routes.
    for(const {provider,model} of choices){
      const z=/flash/i.test(model.id)?1:/pro/i.test(model.id)?6:null;
      const target=z && !slots.has(z)?catalog.SLOT_BY_Z.get(z):catalog.ELEMENTS_90.find(el=>el.z!==1 && el.z!==6 && !slots.has(el.z));
      const route={provider,model,baseName:model.name,name:model.name,levels:(model.reasoning?.efforts||[]).map(e=>({effort:e.id,label:e.name}))};
      if(target) slots.set(target.z,{...route,symbol:target.symbol}); else extras.push(route);
    }
    return {slots,extras};
  },[state.groups]);
  const selected=[...entries.slots].find(([,r])=>r.provider===state.current?.provider && r.model.id===state.current?.model);
  const current=selected?.[1]||entries.extras.find(r=>r.provider===state.current?.provider && r.model.id===state.current?.model);
  const effort=state.current?.reasoningEffort??current?.model.reasoning?.defaultEffort;
  const choices=current?.levels||[];
  const rangeLevels=current?.model.reasoning && !current.model.reasoning.defaultEffort ? [{effort:undefined,label:'默认'},...choices] : choices;
  const [preview,setPreview]=useState(null);
  useEffect(()=>setPreview(null),[effort,current?.model.id,open]);
  async function change(route,level) {
    if(!available||locked||!route||directory.store.getSnapshot().pending)return;
    setError('');
    try{
      const result=await directory.select({provider:route.provider,model:route.model.id,...level===undefined?{}:{reasoningEffort:level}});
      if(!result.ok)setError(result.error.message);
    }catch(e){setError(e.message);}
    finally{setPreview(null);}
  }
  actions.current={choose:z=>{const r=entries.slots.get(z);if(r)change(r,r===current?effort:r.model.reasoning?.defaultEffort);},
    effort:level=>{const r=entries.slots.get(hover)||current;if(r?.levels.some(e=>e.effort===level))change(r,level);}};
  useEffect(()=>{
    if(!open)return;
    const d=dialog.current;d.showModal();
    const v=tableView.createPeriodic2dView({doc:document,root:window,catalog,styleApi:tableStyle,callbacks:{
      onElementHover:setHover,onHoverClear:()=>setHover(null),onElementClick:z=>actions.current.choose(z),
      onEffortClick:e=>actions.current.effort(e),onClose:()=>setOpen(false)}});
    v.rootEl.dataset.inFlow='1';v.rootEl.dataset.open='1';mount.current.append(v.rootEl);view.current=v;
    return ()=>{view.current=null;v.destroy();if(d.open)d.close();};
  },[open]);
  useEffect(()=>{
    if(!view.current)return;
    const dark=document.body.hasAttribute('data-ds-dark-theme'),warm=document.body.dataset.whaleTone==='warm';
    view.current.sync({lang:'zh-CN',profile:{id:dark?(warm?'warm-dark':'obsidian-dark'):(warm?'alabaster-light':'crystal-light'),theme:dark?'dark':'light'},
      motionTier:matchMedia('(prefers-reduced-motion:reduce)').matches?'off':'standard',availableByZ:entries.slots,fullAvailableByZ:entries.slots,effectiveAuxAll:[],
      selectedZ:selected?.[0]??null,selectedAuxIndex:null,hoveredZ:hover,hoveredAuxIndex:null,compactTier:dialog.current.clientWidth<610?'narrow':'wide',
      getEffortForZ:(_,r)=>r===current?effort:r.model.reasoning?.defaultEffort});
    view.current.rootEl.querySelectorAll('.ag-pp2d-cell').forEach(cell=>{
      const z=Number(cell.getAttribute('data-z'));const r=entries.slots.get(z);
      if(r){cell.title=r.provider+' · '+r.model.name;cell.setAttribute('aria-label',r.model.name);}
    });
  },[open,entries,selected?.[0],effort,hover]);
  if(!available)return null;
  const label=current?.model.name || state.current?.model || (state.status==='loading'?'正在读取模型':'选择模型');
  const val=preview??Math.max(0,rangeLevels.findIndex(e=>e.effort===effort));
  return h(React.Fragment,null,h('button',{type:'button',className:'wp-model-trigger',disabled:locked,'aria-haspopup':'dialog',onClick:()=>{setHover(null);setOpen(true);}},'✦  '+label+'  ⌄'),
    open && require('react-dom').createPortal(h('dialog',{ref:dialog,className:'wp-picker','aria-label':'元素周期表模型选择器',onCancel:()=>setOpen(false),onClick:e=>{if(e.target===dialog.current)setOpen(false);}},
    h('section',null,h('div',{ref:mount}),h('div',{className:'wp-routes'},...[...entries.slots].map(([z,r])=>h('button',{key:z,type:'button',disabled:locked||!!state.pending,'aria-pressed':r===current,onClick:()=>actions.current.choose(z)},catalog.SLOT_BY_Z.get(z).symbol+' · '+r.model.name)),
      ...entries.extras.map(r=>h('button',{key:r.provider+'/'+r.model.id,onClick:()=>change(r,r.model.reasoning?.defaultEffort)},r.model.name))),
    rangeLevels.length>1 && h('label',{className:'wp-effort'},'推理强度',h('input',{type:'range',min:0,max:rangeLevels.length-1,step:1,value:val,disabled:locked||!!state.pending,
      'aria-valuetext':rangeLevels[val]?.label,onChange:e=>setPreview(Number(e.target.value)),
      onPointerUp:e=>change(current,rangeLevels[Number(e.currentTarget.value)].effort),onKeyUp:e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key))change(current,rangeLevels[Number(e.currentTarget.value)].effort);}}),h('strong',null,rangeLevels[val]?.label)),
      (error||state.error||state.failures.length>0||!entries.slots.size) && h('p',{role:'status'},error||state.error||state.failures.map(f=>f.message).join(' · ')||'等待可用模型',h('button',{onClick:()=>directory.load().then(()=>setError(''),e=>setError(e.message))},'重新读取')))),document.body));
}

    // Settings shared by the panel, the homepage renderer and composer modules.
const prefKey = 'whale-prism.settings.v1';
const toggle = {on:'开启', off:'关闭'};
const groups = {
  '外观': [
    ['palette','主题配色方案',{cool:'Obsidian 深空', warm:'Alabaster 暖岩', host:'跟随 Harness'}],
    ['light','浅色表面质感',{cool:'白昼冷晶', warm:'暖白画册'}],
    ['material','深色表面材质',{prism:'极夜琉纱', neon:'幽邃光晕'}],
    ['accent','强调色倾向',{follow:'主题原色', cobalt:'钴蓝', iris:'鸢尾紫', amber:'琥珀金', mono:'极简单色'}],
    ['corners','界面圆角风格',{soft:'柔和圆润', balanced:'均衡标准', sharp:'利落锐角'}],
    ['ambient','环境氛围光浓度',{'0':'关闭','35':'微光 35%','70':'柔和 70%','100':'标准 100%'}],
    ['aura','深色极光浓度',{subtle:'静谧', balanced:'均衡', vivid:'绚丽'}],
    ['homeFont','首页字体',{round:'柔和圆体', system:'系统字体'}],
    ['codeFont','会话代码字体',{host:'跟随 Harness', menlo:'Menlo', monaco:'Monaco'}],
    ['ligatures','代码连字',{off:'关闭', on:'开启'}]
  ],
  '交互与性能': [
    ['motion','首页动效强度',{off:'静止', subtle:'克制', standard:'标准', ultra:'完整'}],
    ['quality','画布渲染精度',{eco:'节能', balanced:'均衡', high:'精细'}],
    ['fps','首页动画帧率上限',{'60':'60 FPS','120':'120 FPS','180':'180 FPS',native:'跟随屏幕'}],
    ['ripple','首页字符水波',toggle],
    ['glow','首页地平线光晕',toggle]
  ],
  '实用模块': [
    ['home','新对话布局',{studio:'棱镜概览', host:'Harness 原生'}],
    ['roster','输入框伙伴',{'r:w1':'仅蓝鲸','r:k1,w1':'蓝鲸和紫猫',quad:'四位伙伴','quad-minis':'四位与迷你摆件',off:'关闭'}],
    ['effort','周期表推理滑块',toggle],
    ['vial','上下文用量试管',toggle]
  ]
};
const defaults = {
  palette:'cool', light:'cool', material:'prism', accent:'follow', corners:'soft',
  ambient:'70', aura:'subtle', homeFont:'round', codeFont:'host', ligatures:'off',
  motion:'subtle', quality:'balanced', fps:'60', ripple:'on', glow:'on',
  home:'studio', roster:'r:k1,w1', effort:'on', vial:'on'
};
const scenes = {
  '完整光效': {motion:'ultra',fps:'180',ripple:'on',glow:'on',ambient:'100',quality:'high'},
  '专注编码': {motion:'subtle',fps:'120',ripple:'off',glow:'off',ambient:'35',quality:'balanced'},
  '静默省电': {motion:'off',fps:'60',ripple:'off',glow:'off',ambient:'0',quality:'eco'}
};
const fields = Object.values(groups).flat();
function readPrefs(){
  const result = {...defaults};
  try {
    if(localStorage.getItem('dsh-prism-whale.tone')==='warm') result.light=result.palette='warm';
    const saved = JSON.parse(localStorage.getItem(prefKey) || '{}');
    const oldRoster = localStorage.getItem('whale-prism.roster');
    for(const [key,,options] of fields){
      const value = saved?.[key] ?? (key==='roster' ? oldRoster : null);
      if(Object.hasOwn(options,value)) result[key]=value;
    }
  } catch { /* Retain defaults when storage is unavailable. */ }
  return result;
}
let prefs = readPrefs();
const watchers = new Set();
const subscribePrefs = fn => {watchers.add(fn);return ()=>watchers.delete(fn);};
const currentPrefs = () => prefs;
function usePrefs(){return React.useSyncExternalStore(subscribePrefs,currentPrefs);}
function applyTone(){
  const dark=document.body.hasAttribute('data-ds-dark-theme');
  document.body.dataset.whaleTone = dark ? prefs.palette : prefs.light;
}
function publishPrefs(next){
  prefs=next;
  for(const [key] of fields) document.body.setAttribute('data-wp-'+key.toLowerCase(),prefs[key]);
  applyTone();
  for(const fn of watchers) fn();
}
function savePrefs(patch){
  const next={...prefs,...patch};
  try{localStorage.setItem(prefKey,JSON.stringify(next));}catch{/* Apply for this session. */}
  publishPrefs(next);
}
function Preferences(){
  const prefs=usePrefs();
  const [group,choose]=useState('外观');
  function row([key,title,options]){
    return h('div',{className:'wp-pref-row',key},h('span',null,title),
      h('div',{className:'wp-segments',role:'group','aria-label':title},
        Object.entries(options).map(([value,label])=>h('button',{type:'button',key:value,
          'aria-pressed':prefs[key]===value,onClick:()=>savePrefs({[key]:value})},label))));
  }
  return h('details',{className:'wp-prefs',open:true},
    h('summary',null,'蓝鲸棱镜',h('small',null,'0.3.3')),
    h('div',{className:'wp-scene'},h('span',null,'场景预设'),h('div',{className:'wp-segments'},
      Object.entries(scenes).map(([name,patch])=>h('button',{key:name,type:'button',
        'aria-pressed':Object.entries(patch).every(([k,v])=>prefs[k]===v),onClick:()=>savePrefs(patch)},name)))),
    h('nav',{'aria-label':'棱镜设置分类',className:'wp-segments'},[...Object.keys(groups),'全部'].map(name=>
      h('button',{key:name,type:'button','aria-pressed':name===group,onClick:()=>choose(name)},name))),
    Object.entries(groups).filter(([name])=>group==='全部'||group===name).map(([name,items])=>
      h('section',{key:name,className:'wp-pref-list','aria-label':name},items.map(row))),
    h('small',null,'基于 Obsidian Prism v1.0.8 · RMvdesi 与上游贡献者 · GPL-3.0-only'));
}

    const React = require('react');
const { createElement: h, useEffect, useRef, useState } = React;


function Sea() {
  const surface = useRef(null), glyphs = useRef(null), glow = useRef(null);
  useEffect(() => mountOptics(surface.current, glyphs.current, glow.current), []);
  return h('div', { className: 'wp-sea', ref: surface, 'aria-hidden': true },
    h('canvas', { ref: glow, className: 'wp-glow' }), h('canvas', { ref: glyphs }));
}
function Frame({ hero, children, sessions, readStats, readBalance }) {
  const prefs=usePrefs();
  const anchor = useRef(null);
  const [card, setCard] = useState(null);
  useEffect(() => {
    const scope = anchor.current.closest('[data-conversation-content]');
    if (!scope) return;
    const update = () => setCard(scope.querySelector('[data-composer-card]'));
    update();
    const monitor = new MutationObserver(() => {
      if (!scope.contains(scopeCard.current) || !scopeCard.current) update();
    });
    monitor.observe(scope, {childList:true, subtree:true});
    return () => monitor.disconnect();
  }, []);
  const scopeCard = useRef(card); scopeCard.current = card;
  return h(React.Fragment,null,h('span',{ref:anchor,hidden:true}),hero && (prefs.ripple==='on' || prefs.glow==='on') && h(Sea),
    hero && prefs.home==='studio' && h(Studio,{sessions,readStats,readBalance}),children,
    card && prefs.roster!=='off' && require('react-dom').createPortal(h(Perch),card));
}
function Perch() {
  const stage = useRef(null);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const actor = rig.mountDualMascotStage(stage.current,{camp:'deepseek',mascot:prefs.roster,
      reducedMotion:motion.matches || prefs.motion==='off', leftReserveWidth:80,rightReserveWidth:8});
    const update = () => actor.setState({mascot:prefs.roster,reducedMotion:motion.matches || prefs.motion==='off'});
    const detach=subscribePrefs(update);
    motion.addEventListener('change',update);
    return () => { motion.removeEventListener('change',update); detach(); actor.dispose(); };
  },[]);
  return h('div',{ref:stage,className:'ag-cs-crab ag-cs-dual-stage wp-perch','aria-label':'输入框伙伴'});
}
function Dock({ useProjection }) {
  const pressure = useProjection('contextPressure');
  const used = pressure?.projectedTokens ?? pressure?.pressureTokens;
  const cap = pressure?.contextWindow;
  const fill = Number.isFinite(used) && Number.isFinite(cap) && cap > 0 ? Math.min(100, Math.max(0, used / cap * 100)) : null;
  return h('span', { className: 'wp-dock' }, 
    fill !== null && h('span', { className: 'wp-vial', 'aria-hidden': true, style: { '--wp-level': fill + '%' } }));
}
return {
  inject: ['slots'],
  apply(ctx) {
    ctx.effect(()=>{ const css=document.createElement('style'); css.textContent=tableStyle.PICKER_2D_CSS; document.head.append(css); return ()=>css.remove(); },'Prism periodic table');
    ctx.effect(() => {
      const style=document.createElement('style');
      style.dataset.whalePrism=''; style.textContent=stylesheet; document.head.append(style);
      publishPrefs(readPrefs());
      const sync=e=>{if(e.key===prefKey || e.key===null) publishPrefs(readPrefs());};
      window.addEventListener('storage',sync);
      const theme=new MutationObserver(applyTone);
      theme.observe(document.body,{attributes:true,attributeFilter:['data-ds-dark-theme']});
      return ()=>{
        theme.disconnect();window.removeEventListener('storage',sync);style.remove();
        delete document.body.dataset.whaleTone;
        for(const [key] of fields) document.body.removeAttribute('data-wp-'+key.toLowerCase());
      };
    }, 'whale prism materials');
    let balanceReader = async () => null;
    ctx.inject(['remote','remote.account'], account => account.effect(() => {
      balanceReader = async () => {
        const result = await account.remote.account.getBalance({version:'0.2.2-rc.5',locale:'zh-CN',timezoneOffsetSeconds:-new Date().getTimezoneOffset()*60});
        return result.ok ? result.value : null;
      };
      return () => { balanceReader = async () => null; };
    }));
    ctx.inject(['sessions','remote','remote.session'], scope => {
      scope.slots.inject('conversation.hero.frame', () => scope.slots.register({
        name:'conversation.hero.frame', id:'prism-studio', inject:() => ({
          sessions:scope.sessions.list,
          readStats:(id,signal) => scope.remote.session.projections({sessionId:id}, signal),
          readBalance:() => balanceReader()
        })
      }, Frame));
    });
    ctx.inject(['modelDirectories','sessions'], scope => {
      scope.slots.inject('conversation.input.model', () => scope.slots.register({
        name:'conversation.input.model',id:'prism-periodic',priority:-100,inject:id => ({
          directory:scope.modelDirectories.directoryFor(id), available:scope.sessions.subagentAddress(id) === undefined
        })
      }, Picker));
    });
    for (const [name, component, order] of [
      
      ['conversation.composer.dock', Dock, 2], ['settings.general.item', Preferences, 11]
    ]) {
      ctx.slots.inject(name, () => ctx.slots.register({ name, id: 'blue-whale-prism', order }, component));
    }
  }
};

  }
});
