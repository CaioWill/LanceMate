// FineNotes © Joost, GPL-3.0-or-later, 47f9017. Adaptador LanceMate, AGPL-3.0-only. Fontes e alterações em tools/caneta.
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // finenotes/src/recognition/hwr/char-lm.ts
  var CharLm = class _CharLm {
    constructor(order, chars, V, nodeChar, children, predCount, predChar, counts) {
      this.order = order;
      this.chars = chars;
      this.V = V;
      this.nodeChar = nodeChar;
      this.children = children;
      this.predCount = predCount;
      this.predChar = predChar;
      this.counts = counts;
      __publicField(this, "codes", /* @__PURE__ */ new Map());
      __publicField(this, "firstChild");
      __publicField(this, "firstPred");
      __publicField(this, "totals");
      chars.forEach((c, i) => this.codes.set(c, i));
      const nodes = nodeChar.length;
      this.firstChild = new Uint32Array(nodes);
      this.firstPred = new Uint32Array(nodes);
      this.totals = new Float64Array(nodes);
      let child = 1;
      let pred = 0;
      for (let i = 0; i < nodes; i++) {
        this.firstChild[i] = child;
        this.firstPred[i] = pred;
        child += children[i];
        let total = 0;
        for (let k = 0; k < predCount[i]; k++) total += counts[pred + k];
        this.totals[i] = total;
        pred += predCount[i];
      }
      if (child !== nodes || pred !== predChar.length) {
        throw new Error("the language model's tables do not add up");
      }
    }
    /** Read the "LM01" section at `start` (`size` bytes) of `buffer`. */
    static fromSection(meta, buffer, start, size) {
      const view = new DataView(buffer, start, size);
      const nodes = view.getUint32(0, true);
      const preds = view.getUint32(4, true);
      const countBytes = view.getUint32(8, true);
      if (nodes !== meta.nodes || preds !== meta.preds || 12 + 3 * nodes + preds + countBytes > size) {
        throw new Error("the language model section does not match its header");
      }
      let o = start + 12;
      const bytes = (n) => {
        const a = new Uint8Array(buffer, o, n);
        o += n;
        return a;
      };
      const nodeChar = bytes(nodes);
      const children = bytes(nodes);
      const predCount = bytes(nodes);
      const predChar = bytes(preds);
      const raw = bytes(countBytes);
      const counts = new Uint32Array(preds);
      let p = 0;
      for (let i = 0; i < preds; i++) {
        let v = 0;
        let mul = 1;
        for (; ; ) {
          if (p >= raw.length) throw new Error("the language model's counts end early");
          const b = raw[p++];
          v += (b & 127) * mul;
          mul *= 128;
          if (b < 128) break;
        }
        counts[i] = v;
      }
      return new _CharLm(
        meta.order,
        meta.chars,
        meta.V,
        nodeChar,
        children,
        predCount,
        predChar,
        counts
      );
    }
    /** The LM's code for a character, or -1 for one it has never seen. */
    codeOf(ch) {
      return this.codes.get(ch) ?? -1;
    }
    /** Index of `code` in the sorted `keys[start, start + n)`, or -1. */
    static find(keys, start, n, code) {
      let lo = start;
      let hi = start + n;
      while (lo < hi) {
        const mid = lo + hi >> 1;
        if (keys[mid] < code) lo = mid + 1;
        else hi = mid;
      }
      return lo < start + n && keys[lo] === code ? lo : -1;
    }
    /** The contexts of `history` (its last order − 1 characters, BOS-padded) the model has. */
    context(history) {
      const nodes = [0];
      let node = 0;
      for (let k = 1; k < this.order; k++) {
        const code = k <= history.length ? this.codeOf(history[history.length - k]) : 0;
        if (code < 0) break;
        node = _CharLm.find(this.nodeChar, this.firstChild[node], this.children[node], code);
        if (node < 0) break;
        nodes.push(node);
      }
      return nodes;
    }
    /** P(code | context); a code of -1 (unknown) only gets the smoothing mass. */
    probIn(context, code) {
      let p = 1 / this.V;
      for (const node of context) {
        const types = this.predCount[node];
        const at = code < 0 ? -1 : _CharLm.find(this.predChar, this.firstPred[node], types, code);
        const count = at < 0 ? 0 : this.counts[at];
        p = (count + types * p) / (this.totals[node] + types);
      }
      return p;
    }
    /** P(ch | history), as `CharLM.prob`. */
    prob(history, ch) {
      return this.probIn(this.context(history), this.codeOf(ch));
    }
  };

  // finenotes/src/recognition/hwr/numeric.ts
  function pairwise(a, start, n) {
    if (n < 8) {
      let res = 0;
      for (let i = 0; i < n; i++) res += a[start + i];
      return res;
    }
    if (n <= 128) {
      let r0 = a[start], r1 = a[start + 1], r2 = a[start + 2], r3 = a[start + 3], r4 = a[start + 4], r5 = a[start + 5], r6 = a[start + 6], r7 = a[start + 7];
      let i = 8;
      for (; i < n - n % 8; i += 8) {
        const o = start + i;
        r0 += a[o];
        r1 += a[o + 1];
        r2 += a[o + 2];
        r3 += a[o + 3];
        r4 += a[o + 4];
        r5 += a[o + 5];
        r6 += a[o + 6];
        r7 += a[o + 7];
      }
      let res = r0 + r1 + (r2 + r3) + (r4 + r5 + (r6 + r7));
      for (; i < n; i++) res += a[start + i];
      return res;
    }
    let n2 = Math.floor(n / 2);
    n2 -= n2 % 8;
    return pairwise(a, start, n2) + pairwise(a, start + n2, n - n2);
  }
  function npSum(a) {
    return 0 + pairwise(a, 0, a.length);
  }
  function npMean(a) {
    return npSum(a) / a.length;
  }
  function linspace(start, stop, n) {
    const out = new Float64Array(n);
    if (n === 1) {
      out[0] = start;
      return out;
    }
    const step = (stop - start) / (n - 1);
    for (let i = 0; i < n; i++) out[i] = i * step + start;
    if (n > 1) out[n - 1] = stop;
    return out;
  }
  function interp(x, xp, fp) {
    const n = xp.length;
    const out = new Float64Array(x.length);
    if (n === 1) {
      for (let i = 0; i < x.length; i++) out[i] = fp[0];
      return out;
    }
    let j = 0;
    for (let i = 0; i < x.length; i++) {
      const v = x[i];
      if (v < xp[0]) {
        out[i] = fp[0];
        continue;
      }
      if (v > xp[n - 1]) {
        out[i] = fp[n - 1];
        continue;
      }
      while (j > 0 && xp[j] > v) j--;
      while (j + 1 < n && xp[j + 1] <= v) j++;
      if (j === n - 1 || xp[j] === v) {
        out[i] = fp[j];
        continue;
      }
      const slope = (fp[j + 1] - fp[j]) / (xp[j + 1] - xp[j]);
      out[i] = slope * (v - xp[j]) + fp[j];
    }
    return out;
  }
  function sorted(a) {
    return Float64Array.from(a).sort();
  }
  function percentileSorted(s, q) {
    const n = s.length;
    const v = (n - 1) * (q / 100);
    if (v >= n - 1) return s[n - 1];
    const lo = Math.floor(v);
    const gamma = v - lo;
    const a = s[lo];
    const b = s[lo + 1];
    const diff = b - a;
    return gamma >= 0.5 ? b - diff * (1 - gamma) : a + diff * gamma;
  }
  function median(a) {
    const s = sorted(a);
    const n = s.length;
    if (n === 0) return NaN;
    const mid = n >> 1;
    return n % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }
  function fitLine(x, y) {
    const mx = npMean(x);
    const my = npMean(y);
    let sxx = 0;
    let sxy = 0;
    for (let i = 0; i < x.length; i++) {
      const dx = x[i] - mx;
      sxx += dx * dx;
      sxy += dx * (y[i] - my);
    }
    const a = sxy / sxx;
    return [a, my - a * mx];
  }

  // finenotes/src/recognition/hwr/curves.ts
  var CURVE_RAW = 10;
  var FIT_ITERS = 4;
  function fitCubic(q, a, b) {
    const n = b - a + 1;
    const p0 = [q[a * 3], q[a * 3 + 1], q[a * 3 + 2]];
    const p3 = [q[b * 3], q[b * 3 + 1], q[b * 3 + 2]];
    const lineP1 = [0, 0, 0];
    const lineP2 = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      lineP1[c] = p0[c] + (p3[c] - p0[c]) / 3;
      lineP2[c] = p3[c] - (p3[c] - p0[c]) / 3;
    }
    if (n <= 2) return { p1: lineP1, p2: lineP2, err: 0 };
    const s = new Float64Array(n);
    for (let i = 1; i < n; i++) {
      const o = (a + i) * 3;
      const dx = q[o] - q[o - 3];
      const dy = q[o + 1] - q[o - 2];
      const dt = q[o + 2] - q[o - 1];
      s[i] = s[i - 1] + Math.sqrt(dx * dx + dy * dy + dt * dt);
    }
    const total = s[n - 1];
    if (total <= 0) return { p1: [...p0], p2: [...p3], err: 0 };
    for (let i = 0; i < n; i++) s[i] /= total;
    let p1 = lineP1;
    let p2 = lineP2;
    for (let it = 0; it < FIT_ITERS; it++) {
      let a11 = 0;
      let a12 = 0;
      let a22 = 0;
      const r1 = [0, 0, 0];
      const r2 = [0, 0, 0];
      for (let i = 0; i < n; i++) {
        const si = s[i];
        const u = 1 - si;
        const b0 = u * u * u;
        const b1 = 3 * u * u * si;
        const b2 = 3 * u * si * si;
        const b3 = si * si * si;
        a11 += b1 * b1;
        a12 += b1 * b2;
        a22 += b2 * b2;
        const o = (a + i) * 3;
        for (let c = 0; c < 3; c++) {
          const r = q[o + c] - b0 * p0[c] - b3 * p3[c];
          r1[c] += b1 * r;
          r2[c] += b2 * r;
        }
      }
      const det = a11 * a22 - a12 * a12;
      if (det < 1e-10) {
        p1 = lineP1;
        p2 = lineP2;
        break;
      }
      p1 = [0, 0, 0];
      p2 = [0, 0, 0];
      for (let c = 0; c < 3; c++) {
        p1[c] = (a22 * r1[c] - a12 * r2[c]) / det;
        p2[c] = (a11 * r2[c] - a12 * r1[c]) / det;
      }
      for (let i = 0; i < n; i++) {
        const si = s[i];
        const u = 1 - si;
        const b0 = u * u * u;
        const b1 = 3 * u * u * si;
        const b2 = 3 * u * si * si;
        const b3 = si * si * si;
        const k1 = 3 * (u * u);
        const k2 = 6 * (u * si);
        const k3 = 3 * (si * si);
        const o = (a + i) * 3;
        let num = 0;
        let dd = 0;
        let dx2 = 0;
        for (let c = 0; c < 3; c++) {
          const diff = b0 * p0[c] + b1 * p1[c] + b2 * p2[c] + b3 * p3[c] - q[o + c];
          const d1 = k1 * (p1[c] - p0[c]) + k2 * (p2[c] - p1[c]) + k3 * (p3[c] - p2[c]);
          const d2 = 6 * u * (p2[c] - 2 * p1[c] + p0[c]) + 6 * si * (p3[c] - 2 * p2[c] + p1[c]);
          num += diff * d1;
          dd += d1 * d1;
          dx2 += diff * d2;
        }
        const den = dd + dx2;
        const step = Math.abs(den) > 1e-12 ? num / den : 0;
        s[i] = Math.min(Math.max(si - step, 0), 1);
      }
      s[0] = 0;
      s[n - 1] = 1;
    }
    let err = 0;
    for (let i = 0; i < n; i++) {
      const si = s[i];
      const u = 1 - si;
      const b0 = u * u * u;
      const b1 = 3 * u * u * si;
      const b2 = 3 * u * si * si;
      const b3 = si * si * si;
      const o = (a + i) * 3;
      let sq = 0;
      for (let c = 0; c < 3; c++) {
        const d = b0 * p0[c] + b1 * p1[c] + b2 * p2[c] + b3 * p3[c] - q[o + c];
        sq += d * d;
      }
      const e = Math.sqrt(sq);
      if (e > err || Number.isNaN(e)) err = e;
    }
    return { p1, p2, err };
  }
  function fitStroke(q, from, to, tol, emit) {
    const last = to - 1;
    if (to - from === 1) {
      const p = [q[from * 3], q[from * 3 + 1], q[from * 3 + 2]];
      emit(from, from, p, p);
      return;
    }
    let a = from;
    while (a < last) {
      let good = a + 1;
      let best = [
        [0, 1, 2].map((c) => q[a * 3 + c] + (q[good * 3 + c] - q[a * 3 + c]) / 3),
        [0, 1, 2].map((c) => q[good * 3 + c] - (q[good * 3 + c] - q[a * 3 + c]) / 3)
      ];
      let bad = -1;
      let step = 4;
      while (good < last) {
        const b = Math.min(a + step, last);
        const fit = fitCubic(q, a, b);
        if (fit.err <= tol) {
          good = b;
          best = [fit.p1, fit.p2];
          step *= 2;
        } else {
          bad = b;
          break;
        }
      }
      if (bad >= 0) {
        while (bad - good > 1) {
          const mid = Math.floor((good + bad) / 2);
          const fit = fitCubic(q, a, mid);
          if (fit.err <= tol) {
            good = mid;
            best = [fit.p1, fit.p2];
          } else {
            bad = mid;
          }
        }
      }
      emit(a, good, best[0], best[1]);
      a = good;
    }
  }
  function curvesFromFeatures(f, frames, tol, channels = CURVE_RAW) {
    if (channels < CURVE_RAW) throw new Error(`a curve needs ${CURVE_RAW} channels`);
    const x = new Float64Array(frames);
    const y = new Float64Array(frames);
    const t = new Float64Array(frames);
    const stroke = new Int32Array(frames);
    let cx = 0;
    let cy = 0;
    let ct = 0;
    let ns = 0;
    for (let i = 0; i < frames; i++) {
      cx += f[i * 4];
      cy += f[i * 4 + 1];
      ct += f[i * 4 + 2];
      if (f[i * 4 + 3] > 0.5) ns++;
      x[i] = cx;
      y[i] = cy;
      t[i] = ct;
      stroke[i] = Math.max(ns - 1, 0);
    }
    const starts = [0];
    for (let i = 1; i < frames; i++) if (stroke[i] !== stroke[i - 1]) starts.push(i);
    starts.push(frames);
    let ink = 0;
    for (let k2 = 0; k2 + 1 < starts.length; k2++) {
      const a = starts[k2];
      const b = starts[k2 + 1];
      const seg = new Float64Array(Math.max(b - a - 1, 0));
      for (let i = a + 1; i < b; i++) {
        const dx = x[i] - x[i - 1];
        const dy = y[i] - y[i - 1];
        seg[i - a - 1] = Math.sqrt(dx * dx + dy * dy);
      }
      ink += npSum(seg);
    }
    const dur = t[frames - 1] - t[0];
    const k = dur > 0 && ink > 0 ? ink / dur : 1;
    const q = new Float64Array(frames * 3);
    for (let i = 0; i < frames; i++) {
      q[i * 3] = x[i];
      q[i * 3 + 1] = y[i];
      q[i * 3 + 2] = (t[i] - t[0]) * k;
    }
    const rows = [];
    const src = [];
    let prev = -1;
    for (let s = 0; s + 1 < starts.length; s++) {
      const a = starts[s];
      const b = starts[s + 1];
      if (prev >= 0) {
        const d0 = q[a * 3] - q[prev * 3];
        const d1 = q[a * 3 + 1] - q[prev * 3 + 1];
        const d2 = q[a * 3 + 2] - q[prev * 3 + 2];
        rows.push(d0, d1, d0 / 3, d1 / 3, -d0 / 3, -d1 / 3, d2, 0, 0, 1);
        src.push(stroke[a]);
      }
      fitStroke(q, a, b, tol, (i, j, p1, p2) => {
        const t0 = q[i * 3 + 2];
        const t3 = q[j * 3 + 2];
        const t1 = p1[2];
        const t2 = p2[2];
        rows.push(
          q[j * 3] - q[i * 3],
          q[j * 3 + 1] - q[i * 3 + 1],
          p1[0] - q[i * 3],
          p1[1] - q[i * 3 + 1],
          p2[0] - q[j * 3],
          p2[1] - q[j * 3 + 1],
          3 * (t1 - t0),
          3 * (t2 - 2 * t1 + t0),
          t3 - 3 * t2 + 3 * t1 - t0,
          0
        );
        src.push(stroke[a]);
      });
      prev = b - 1;
    }
    const n = src.length;
    const features = new Float32Array(n * channels);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < CURVE_RAW; c++) features[r * channels + c] = rows[r * CURVE_RAW + c];
    }
    return { features, frames: n, curveStroke: Int32Array.from(src) };
  }
  function networkInput(input, inputs, features, frames) {
    const line = networkFrames(input, inputs, features, frames, null);
    return { features: line.features, frames: line.frames };
  }
  function networkFrames(input, inputs, features, frames, frameStroke) {
    if (!input) return { features, frames, frameStroke };
    let curves = curvesFromFeatures(features, frames, input.tol, inputs);
    if (input.order === "delayed") curves = orderCurves(curves, inputs);
    return { features: curves.features, frames: curves.frames, frameStroke: curves.curveStroke };
  }
  var CORE = 0.4;
  var SMALL_W = 1.5;
  var SMALL_H = 0.6;
  var BACK = 0.5;
  function orderCurves(c, channels = CURVE_RAW) {
    const f = c.features;
    const runs = [];
    let x = 0;
    let y = 0;
    let t = 0;
    let cur = null;
    const close = () => {
      if (!cur) return;
      cur.ex = x;
      cur.ey = y;
      cur.et = t;
      runs.push(cur);
    };
    const open = (r) => ({
      a: r,
      b: r,
      sx: x,
      sy: y,
      st: t,
      ex: 0,
      ey: 0,
      et: 0,
      x0: 0,
      x1: 0,
      y0: 0,
      y1: 0,
      stroke: c.curveStroke[r] ?? 0
    });
    for (let r = 0; r < c.frames; r++) {
      const o = r * channels;
      if (f[o + 9] > 0.5) {
        close();
        x += f[o];
        y += f[o + 1];
        t += f[o + 6];
        cur = open(r + 1);
        cur.stroke = c.curveStroke[r];
        continue;
      }
      if (!cur) cur = open(r);
      cur.b = r + 1;
      x += f[o];
      y += f[o + 1];
      t = t + f[o + 6] + f[o + 7] + f[o + 8];
    }
    close();
    if (runs.length < 2) return c;
    for (const s of runs) {
      let px = s.sx;
      let py = s.sy;
      let x0 = px, x1 = px, y0 = py, y1 = py;
      for (let r = s.a; r < s.b; r++) {
        const o = r * channels;
        const qx = px + f[o];
        const qy = py + f[o + 1];
        for (const [vx, vy] of [
          [px + f[o + 2], py + f[o + 3]],
          [qx + f[o + 4], qy + f[o + 5]],
          [qx, qy]
        ]) {
          if (vx < x0) x0 = vx;
          if (vx > x1) x1 = vx;
          if (vy < y0) y0 = vy;
          if (vy > y1) y1 = vy;
        }
        px = qx;
        py = qy;
      }
      s.x0 = x0;
      s.x1 = x1;
      s.y0 = y0;
      s.y1 = y1;
    }
    const placed = [];
    let right = -Infinity;
    let moved = 0;
    runs.forEach((s, k) => {
      const xc = 0.5 * (s.x0 + s.x1);
      const small = s.x1 - s.x0 <= SMALL_W * CORE && s.y1 - s.y0 <= SMALL_H * CORE;
      if (placed.length > 0 && small && xc < right - BACK * CORE) {
        let j = -1;
        for (let i = 0; i < placed.length; i++) if (runs[placed[i]].x0 <= xc) j = i;
        if (j !== placed.length - 1) moved++;
        placed.splice(j + 1, 0, k);
      } else {
        placed.push(k);
      }
      if (s.x1 > right) right = s.x1;
    });
    if (moved === 0) return c;
    const rows = [];
    const src = [];
    let prev = null;
    for (const k of placed) {
      const s = runs[k];
      if (prev) {
        const d0 = s.sx - prev.ex;
        const d1 = s.sy - prev.ey;
        rows.push(d0, d1, d0 / 3, d1 / 3, -d0 / 3, -d1 / 3, Math.max(0, s.st - prev.et), 0, 0, 1);
        src.push(s.stroke);
      }
      for (let r = s.a; r < s.b; r++) {
        for (let q = 0; q < CURVE_RAW; q++) rows.push(f[r * channels + q]);
        src.push(c.curveStroke[r]);
      }
      prev = s;
    }
    const n = src.length;
    const features = new Float32Array(n * channels);
    for (let r = 0; r < n; r++) {
      for (let q = 0; q < CURVE_RAW; q++) features[r * channels + q] = rows[r * CURVE_RAW + q];
    }
    return { features, frames: n, curveStroke: Int32Array.from(src) };
  }

  // finenotes/src/recognition/hwr/bundle.ts
  var MAGIC = 1464356422;
  var BUNDLE_FORMAT_POINTS = 1;
  var BUNDLE_FORMAT_INPUT = 2;
  var HwrFormatError = class extends Error {
    constructor(message) {
      super(message);
      this.name = "HwrFormatError";
    }
  };
  var Reader = class {
    constructor(buffer, start, end) {
      this.buffer = buffer;
      this.start = start;
      this.end = end;
      __publicField(this, "pos", 0);
      this.pos = start;
    }
    take(bytes) {
      const at = this.pos;
      if (at + bytes > this.end) throw new HwrFormatError("the file ends inside the network");
      this.pos += bytes + (4 - bytes % 4) % 4;
      return at;
    }
    f32(n) {
      return new Float32Array(this.buffer, this.take(n * 4), n);
    }
    i8(n) {
      return new Int8Array(this.buffer, this.take(n), n);
    }
    get consumed() {
      return this.pos - this.start;
    }
  };
  function readNet(meta, buffer, start, end) {
    const { inputs, hidden: H, layers, classes, standardize: standardize2 } = meta.net;
    const r = new Reader(buffer, start, end);
    const mean = standardize2 ? r.f32(inputs) : null;
    const std = standardize2 ? r.f32(inputs) : null;
    const out = [];
    for (let k = 0; k < layers; k++) {
      const n = k === 0 ? inputs : 2 * H;
      const dir = () => {
        const wihScale = r.f32(4 * H);
        const whhScale = r.f32(4 * H);
        const bias = r.f32(4 * H);
        const wih = r.i8(4 * H * n);
        const whh = r.i8(4 * H * H);
        return { inputs: n, wih, wihScale, whh, whhScale, bias };
      };
      out.push([dir(), dir()]);
    }
    const outScale = r.f32(classes);
    const outBias = r.f32(classes);
    const weights = r.i8(classes * 2 * H);
    if (start + r.consumed !== end)
      throw new HwrFormatError("the network section has a size its header does not explain");
    return { inputs, hidden: H, classes, mean, std, layers: out, out: weights, outScale, outBias };
  }
  function checkInput(meta) {
    const input = meta.input;
    if (!input) throw new HwrFormatError("a version 2 model file must say what its network reads");
    if (input.kind !== "curves" || input.encoding !== "raw") {
      throw new HwrFormatError(
        `the model reads ${String(input.kind)} (${String(input.encoding)}); this build computes raw curves`
      );
    }
    if (input.order !== void 0 && input.order !== "delayed")
      throw new HwrFormatError(`stroke order ${String(input.order)}`);
    if (!(input.tol > 0 && Number.isFinite(input.tol)))
      throw new HwrFormatError(`curve tolerance ${input.tol}`);
    if (meta.net.inputs < CURVE_RAW)
      throw new HwrFormatError(`${meta.net.inputs} network inputs for ${CURVE_RAW} curve values`);
  }
  function parseBundle(bytes) {
    const src = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const buffer = new ArrayBuffer(src.byteLength);
    new Uint8Array(buffer).set(src);
    const view = new DataView(buffer);
    if (buffer.byteLength < 12 || view.getUint32(0, true) !== MAGIC) {
      throw new HwrFormatError("not a FineNotes handwriting model (no FNHW header)");
    }
    const version = view.getUint32(4, true);
    if (version !== BUNDLE_FORMAT_POINTS && version !== BUNDLE_FORMAT_INPUT)
      throw new HwrFormatError(
        `model file version ${version}; this build reads ${BUNDLE_FORMAT_POINTS} and ${BUNDLE_FORMAT_INPUT}`
      );
    const metaLength = view.getUint32(8, true);
    if (12 + metaLength > buffer.byteLength)
      throw new HwrFormatError("the file ends inside its header");
    const meta = JSON.parse(
      new TextDecoder().decode(new Uint8Array(buffer, 12, metaLength))
    );
    if (meta.features?.version !== "v2" || meta.features.norm !== "skew=0,slant=0,scale=core") {
      throw new HwrFormatError(
        `the model expects ${meta.features?.version} features with "${meta.features?.norm}"; this build computes v2 with core scaling only`
      );
    }
    if (version === BUNDLE_FORMAT_POINTS) delete meta.input;
    else checkInput(meta);
    if (meta.net.classes !== meta.alphabet.length + 1) {
      throw new HwrFormatError(`${meta.net.classes} classes for ${meta.alphabet.length} characters`);
    }
    let o = 12 + metaLength;
    let net = null;
    let lm = null;
    while (o + 8 <= buffer.byteLength) {
      const tag = String.fromCharCode(...new Uint8Array(buffer, o, 4));
      const size = view.getUint32(o + 4, true);
      const start = o + 8;
      if (start + size > buffer.byteLength)
        throw new HwrFormatError(`section ${tag} runs past the end of the file`);
      if (tag === "NET1") net = readNet(meta, buffer, start, start + size);
      else if (tag === "LM01" && meta.lm) lm = CharLm.fromSection(meta.lm, buffer, start, size);
      o = start + size + (4 - size % 4) % 4;
    }
    if (!net) throw new HwrFormatError("the file has no network");
    return { meta, net, lm };
  }

  // finenotes/src/recognition/hwr/simd.ts
  function u32(n) {
    const out = [];
    do {
      let byte = n & 127;
      n >>>= 7;
      if (n !== 0) byte |= 128;
      out.push(byte);
    } while (n !== 0);
    return out;
  }
  function s32(n) {
    const out = [];
    for (; ; ) {
      const byte = n & 127;
      n >>= 7;
      if (n === 0 && (byte & 64) === 0 || n === -1 && (byte & 64) !== 0) {
        out.push(byte);
        return out;
      }
      out.push(byte | 128);
    }
  }
  var vec = (items) => [...u32(items.length), ...items.flat()];
  var section = (id, body) => [id, ...u32(body.length), ...body];
  var str = (s) => [...u32(s.length), ...Array.from(s, (c) => c.charCodeAt(0))];
  var I32 = 127;
  var V128 = 123;
  var get = (i) => [32, ...u32(i)];
  var set = (i) => [33, ...u32(i)];
  var tee = (i) => [34, ...u32(i)];
  var i32c = (v) => [65, ...s32(v)];
  var ADD = [106];
  var SHL = [116];
  var GE_U = [79];
  var block = (body) => [2, 64, ...body, 11];
  var loop = (body) => [3, 64, ...body, 11];
  var br = (depth) => [12, ...u32(depth)];
  var brIf = (depth) => [13, ...u32(depth)];
  var f32Load = (offset) => [42, 2, ...u32(offset)];
  var f32Store = (offset) => [56, 2, ...u32(offset)];
  var F32_ADD = [146];
  var simd = (op, ...imm) => [253, ...u32(op), ...imm];
  var V128_LOAD = simd(0, 4, 0);
  var V128_ZERO = simd(12, ...new Array(16).fill(0));
  var lane = (i) => simd(31, i);
  var F32X4_ADD = simd(228);
  var F32X4_MUL = simd(230);
  var F32X4_SUB = simd(229);
  var F32X4_DIV = simd(231);
  var F32X4_MIN = simd(232);
  var F32X4_MAX = simd(233);
  var F32X4_NEG = simd(225);
  var F32X4_NEAREST = simd(106);
  var I32X4_TRUNC_SAT_F32X4_S = simd(248);
  var I32X4_ADD = simd(174);
  var I32X4_SHL = simd(171);
  var V128_STORE = simd(11, 4, 0);
  var F32X4_SPLAT = simd(19);
  function splat(value, int = false) {
    const view = new DataView(new ArrayBuffer(16));
    for (let i = 0; i < 4; i++) {
      if (int) view.setInt32(i * 4, value, true);
      else view.setFloat32(i * 4, value, true);
    }
    return simd(12, ...new Uint8Array(view.buffer));
  }
  var [W, N, X, B, OUT, ROWS] = [0, 1, 2, 3, 4, 5];
  var [R, J, ROW_BYTES, P0, P1, P2, P3, OB, BB] = [6, 7, 8, 9, 10, 11, 12, 13, 14];
  var [A0, A1, A2, A3, XV] = [15, 16, 17, 18, 19];
  var madd = (acc, p) => [
    ...get(acc),
    ...get(p),
    ...get(J),
    ...ADD,
    ...V128_LOAD,
    ...get(XV),
    ...F32X4_MUL,
    ...F32X4_ADD,
    ...set(acc)
  ];
  var finish = (acc, k) => [
    ...get(OB),
    ...get(BB),
    ...f32Load(4 * k),
    ...get(acc),
    ...lane(0),
    ...get(acc),
    ...lane(1),
    ...F32_ADD,
    ...get(acc),
    ...lane(2),
    ...get(acc),
    ...lane(3),
    ...F32_ADD,
    ...F32_ADD,
    ...F32_ADD,
    ...f32Store(4 * k)
  ];
  function affineBody() {
    const cols = loop([
      ...get(J),
      ...get(ROW_BYTES),
      ...GE_U,
      ...brIf(1),
      ...get(X),
      ...get(J),
      ...ADD,
      ...V128_LOAD,
      ...set(XV),
      ...madd(A0, P0),
      ...madd(A1, P1),
      ...madd(A2, P2),
      ...madd(A3, P3),
      ...get(J),
      ...i32c(16),
      ...ADD,
      ...set(J),
      ...br(0)
    ]);
    const rows = loop([
      ...get(R),
      ...get(ROWS),
      ...GE_U,
      ...brIf(1),
      ...get(P0),
      ...get(ROW_BYTES),
      ...ADD,
      ...tee(P1),
      ...get(ROW_BYTES),
      ...ADD,
      ...tee(P2),
      ...get(ROW_BYTES),
      ...ADD,
      ...set(P3),
      ...V128_ZERO,
      ...set(A0),
      ...V128_ZERO,
      ...set(A1),
      ...V128_ZERO,
      ...set(A2),
      ...V128_ZERO,
      ...set(A3),
      ...i32c(0),
      ...set(J),
      ...block(cols),
      ...get(OUT),
      ...get(R),
      ...i32c(2),
      ...SHL,
      ...ADD,
      ...set(OB),
      ...get(B),
      ...get(R),
      ...i32c(2),
      ...SHL,
      ...ADD,
      ...set(BB),
      ...finish(A0, 0),
      ...finish(A1, 1),
      ...finish(A2, 2),
      ...finish(A3, 3),
      ...get(R),
      ...i32c(4),
      ...ADD,
      ...set(R),
      ...get(P3),
      ...get(ROW_BYTES),
      ...ADD,
      ...set(P0),
      ...br(0)
    ]);
    const code = [
      ...get(N),
      ...i32c(2),
      ...SHL,
      ...set(ROW_BYTES),
      ...i32c(0),
      ...set(R),
      ...get(W),
      ...set(P0),
      ...block(rows),
      11
    ];
    const locals = vec([
      [9, I32],
      [5, V128]
    ]);
    const body = [...locals, ...code];
    return [...u32(body.length), ...body];
  }
  var [CZ, CC, CH, COUT, CHN] = [0, 1, 2, 3, 4];
  var [K, HB, Z1, Z2, Z3] = [5, 6, 7, 8, 9];
  var [VI, VF, VG, VO, VC, TX, TN, TR, TP, TS] = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
  var expTx = () => [
    ...get(TX),
    ...splat(1.4426950408889634),
    ...F32X4_MUL,
    ...F32X4_NEAREST,
    ...set(TN),
    ...get(TX),
    ...get(TN),
    ...splat(0.693359375),
    ...F32X4_MUL,
    ...F32X4_SUB,
    ...get(TN),
    ...splat(-21219444e-11),
    ...F32X4_MUL,
    ...F32X4_SUB,
    ...set(TR),
    ...splat(198756915e-12),
    ...get(TR),
    ...F32X4_MUL,
    ...splat(0.0013981999507),
    ...F32X4_ADD,
    ...get(TR),
    ...F32X4_MUL,
    ...splat(0.0083334519073),
    ...F32X4_ADD,
    ...get(TR),
    ...F32X4_MUL,
    ...splat(0.041665795894),
    ...F32X4_ADD,
    ...get(TR),
    ...F32X4_MUL,
    ...splat(0.16666665459),
    ...F32X4_ADD,
    ...get(TR),
    ...F32X4_MUL,
    ...splat(0.50000001201),
    ...F32X4_ADD,
    ...get(TR),
    ...get(TR),
    ...F32X4_MUL,
    ...F32X4_MUL,
    ...get(TR),
    ...F32X4_ADD,
    ...splat(1),
    ...F32X4_ADD,
    ...set(TP),
    // 2^n, built in the exponent bits.
    ...get(TN),
    ...I32X4_TRUNC_SAT_F32X4_S,
    ...splat(127, true),
    ...I32X4_ADD,
    ...i32c(23),
    ...I32X4_SHL,
    ...set(TS),
    ...get(TP),
    ...get(TS),
    ...F32X4_MUL
  ];
  var sigmoidOf = (v) => [
    ...get(v),
    ...splat(-60),
    ...F32X4_MAX,
    ...splat(60),
    ...F32X4_MIN,
    ...F32X4_NEG,
    ...set(TX),
    ...splat(1),
    ...splat(1),
    ...expTx(),
    ...F32X4_ADD,
    ...F32X4_DIV,
    ...set(v)
  ];
  var tanhOf = (v) => [
    ...get(v),
    ...splat(2),
    ...F32X4_MUL,
    ...splat(-87),
    ...F32X4_MAX,
    ...splat(87),
    ...F32X4_MIN,
    ...set(TX),
    ...splat(1),
    ...splat(2),
    ...expTx(),
    ...splat(1),
    ...F32X4_ADD,
    ...F32X4_DIV,
    ...F32X4_SUB,
    ...set(v)
  ];
  var loadAt = (base) => [...get(base), ...get(K), ...ADD, ...V128_LOAD];
  var storeAt = (base, v) => [
    ...get(base),
    ...get(K),
    ...ADD,
    ...get(v),
    ...V128_STORE
  ];
  function cellBody() {
    const units = loop([
      ...get(K),
      ...get(HB),
      ...GE_U,
      ...brIf(1),
      ...loadAt(CZ),
      ...set(VI),
      ...loadAt(Z1),
      ...set(VF),
      ...loadAt(Z2),
      ...set(VG),
      ...loadAt(Z3),
      ...set(VO),
      ...sigmoidOf(VI),
      ...sigmoidOf(VF),
      ...tanhOf(VG),
      ...sigmoidOf(VO),
      // c = f·c + i·g
      ...get(VF),
      ...loadAt(CC),
      ...F32X4_MUL,
      ...get(VI),
      ...get(VG),
      ...F32X4_MUL,
      ...F32X4_ADD,
      ...set(VC),
      ...storeAt(CC, VC),
      // h = o·tanh(c)
      ...get(VC),
      ...set(VG),
      ...tanhOf(VG),
      ...get(VO),
      ...get(VG),
      ...F32X4_MUL,
      ...set(VG),
      ...storeAt(CH, VG),
      ...storeAt(COUT, VG),
      ...get(K),
      ...i32c(16),
      ...ADD,
      ...set(K),
      ...br(0)
    ]);
    const code = [
      ...get(CHN),
      ...i32c(2),
      ...SHL,
      ...tee(HB),
      ...get(CZ),
      ...ADD,
      ...tee(Z1),
      ...get(HB),
      ...ADD,
      ...tee(Z2),
      ...get(HB),
      ...ADD,
      ...set(Z3),
      ...i32c(0),
      ...set(K),
      ...block(units),
      11
    ];
    const locals = vec([
      [5, I32],
      [10, V128]
    ]);
    const body = [...locals, ...code];
    return [...u32(body.length), ...body];
  }
  var [YD, YDS, YS, YSS, YDV, YROWS, YN] = [0, 1, 2, 3, 4, 5, 6];
  var [YR, YJ, YNB, YPD, YPS, YA] = [7, 8, 9, 10, 11, 12];
  function axpyBody() {
    const cols = loop([
      ...get(YJ),
      ...get(YNB),
      ...GE_U,
      ...brIf(1),
      ...get(YPD),
      ...get(YJ),
      ...ADD,
      ...get(YPD),
      ...get(YJ),
      ...ADD,
      ...V128_LOAD,
      ...get(YPS),
      ...get(YJ),
      ...ADD,
      ...V128_LOAD,
      ...get(YA),
      ...F32X4_MUL,
      ...F32X4_ADD,
      ...V128_STORE,
      ...get(YJ),
      ...i32c(16),
      ...ADD,
      ...set(YJ),
      ...br(0)
    ]);
    const rows = loop([
      ...get(YR),
      ...get(YROWS),
      ...GE_U,
      ...brIf(1),
      ...get(YDV),
      ...get(YR),
      ...i32c(2),
      ...SHL,
      ...ADD,
      ...f32Load(0),
      ...F32X4_SPLAT,
      ...set(YA),
      ...i32c(0),
      ...set(YJ),
      ...block(cols),
      ...get(YPD),
      ...get(YDS),
      ...ADD,
      ...set(YPD),
      ...get(YPS),
      ...get(YSS),
      ...ADD,
      ...set(YPS),
      ...get(YR),
      ...i32c(1),
      ...ADD,
      ...set(YR),
      ...br(0)
    ]);
    const code = [
      ...get(YN),
      ...i32c(2),
      ...SHL,
      ...set(YNB),
      ...i32c(0),
      ...set(YR),
      ...get(YD),
      ...set(YPD),
      ...get(YS),
      ...set(YPS),
      ...block(rows),
      11
    ];
    const locals = vec([
      [5, I32],
      [1, V128]
    ]);
    const body = [...locals, ...code];
    return [...u32(body.length), ...body];
  }
  function kernelModule() {
    const i32s = (n) => new Array(n).fill([I32]);
    const type = vec([
      [96, ...vec(i32s(6)), ...vec([])],
      [96, ...vec(i32s(5)), ...vec([])],
      [96, ...vec(i32s(7)), ...vec([])]
    ]);
    const imports = vec([[...str("env"), ...str("memory"), 2, 0, ...u32(1)]]);
    const functions = vec([u32(0), u32(1), u32(2)]);
    const exports = vec([
      [...str("affine"), 0, ...u32(0)],
      [...str("cell"), 0, ...u32(1)],
      [...str("axpy"), 0, ...u32(2)]
    ]);
    const code = vec([affineBody(), cellBody(), axpyBody()]);
    return new Uint8Array([
      0,
      97,
      115,
      109,
      1,
      0,
      0,
      0,
      ...section(1, type),
      ...section(2, imports),
      ...section(3, functions),
      ...section(7, exports),
      ...section(10, code)
    ]);
  }
  function simdKernel(bytes) {
    try {
      const wasm = kernelModule();
      if (typeof WebAssembly !== "object" || !WebAssembly.validate(wasm)) return null;
      const memory = new WebAssembly.Memory({ initial: Math.max(1, Math.ceil(bytes / 65536)) });
      const instance = new WebAssembly.Instance(new WebAssembly.Module(wasm), { env: { memory } });
      const affine = instance.exports.affine;
      const cell = instance.exports.cell;
      const axpy = instance.exports.axpy;
      return { memory, affine, cell, axpy };
    } catch {
      return null;
    }
  }

  // finenotes/src/recognition/hwr/blstm.ts
  function sigmoid(x) {
    return 1 / (1 + Math.exp(x < -60 ? 60 : x > 60 ? -60 : -x));
  }
  function project(x, frames, d, pre) {
    const n = d.inputs;
    const G = d.bias.length;
    const w = d.wih;
    const scale = d.wihScale;
    const bias = d.bias;
    for (let t = 0; t < frames; t++) {
      const xo = t * n;
      const po = t * G;
      let r = 0;
      for (; r + 3 < G; r += 4) {
        const w0 = r * n;
        const w1 = w0 + n;
        const w2 = w1 + n;
        const w3 = w2 + n;
        let a0 = 0;
        let a1 = 0;
        let a2 = 0;
        let a3 = 0;
        for (let j = 0; j < n; j++) {
          const v = x[xo + j];
          a0 += w[w0 + j] * v;
          a1 += w[w1 + j] * v;
          a2 += w[w2 + j] * v;
          a3 += w[w3 + j] * v;
        }
        pre[po + r] = bias[r] + scale[r] * a0;
        pre[po + r + 1] = bias[r + 1] + scale[r + 1] * a1;
        pre[po + r + 2] = bias[r + 2] + scale[r + 2] * a2;
        pre[po + r + 3] = bias[r + 3] + scale[r + 3] * a3;
      }
      for (; r < G; r++) {
        let a = 0;
        for (let j = 0; j < n; j++) a += w[r * n + j] * x[xo + j];
        pre[po + r] = bias[r] + scale[r] * a;
      }
    }
  }
  function recur(pre, frames, d, reverse, out, offset, stride) {
    const G = d.bias.length;
    const H = G >> 2;
    const w = d.whh;
    const scale = d.whhScale;
    const h = new Float64Array(H);
    const c = new Float64Array(H);
    const z = new Float64Array(G);
    for (let step = 0; step < frames; step++) {
      const t = reverse ? frames - 1 - step : step;
      const po = t * G;
      let r = 0;
      for (; r + 3 < G; r += 4) {
        const w0 = r * H;
        const w1 = w0 + H;
        const w2 = w1 + H;
        const w3 = w2 + H;
        let a0 = 0;
        let a1 = 0;
        let a2 = 0;
        let a3 = 0;
        for (let j = 0; j < H; j++) {
          const v = h[j];
          a0 += w[w0 + j] * v;
          a1 += w[w1 + j] * v;
          a2 += w[w2 + j] * v;
          a3 += w[w3 + j] * v;
        }
        z[r] = pre[po + r] + scale[r] * a0;
        z[r + 1] = pre[po + r + 1] + scale[r + 1] * a1;
        z[r + 2] = pre[po + r + 2] + scale[r + 2] * a2;
        z[r + 3] = pre[po + r + 3] + scale[r + 3] * a3;
      }
      for (; r < G; r++) {
        let a = 0;
        for (let j = 0; j < H; j++) a += w[r * H + j] * h[j];
        z[r] = pre[po + r] + scale[r] * a;
      }
      const oo = t * stride + offset;
      for (let u = 0; u < H; u++) {
        const cu = sigmoid(z[H + u]) * c[u] + sigmoid(z[u]) * Math.tanh(z[2 * H + u]);
        c[u] = cu;
        const hu = sigmoid(z[3 * H + u]) * Math.tanh(cu);
        h[u] = hu;
        out[oo + u] = hu;
      }
    }
  }
  function standardize(net, features, frames) {
    const n = net.inputs;
    const x = new Float32Array(frames * n);
    const { mean, std } = net;
    for (let t = 0; t < frames; t++) {
      for (let j = 0; j < n; j++) {
        const v = features[t * n + j];
        x[t * n + j] = mean && std ? Math.fround(v - mean[j]) / std[j] : v;
      }
    }
    return x;
  }
  function classify(net, x, frames) {
    const n = 2 * net.hidden;
    const C = net.classes;
    const w = net.out;
    const out = new Float32Array(frames * C);
    const logits = new Float64Array(C);
    for (let t = 0; t < frames; t++) {
      const xo = t * n;
      let max = -Infinity;
      for (let k = 0; k < C; k++) {
        const wo = k * n;
        let a = 0;
        for (let j = 0; j < n; j++) a += w[wo + j] * x[xo + j];
        const l = net.outBias[k] + net.outScale[k] * a;
        logits[k] = l;
        if (l > max) max = l;
      }
      let sum = 0;
      for (let k = 0; k < C; k++) sum += Math.exp(logits[k] - max);
      const lse3 = Math.log(sum);
      for (let k = 0; k < C; k++) out[t * C + k] = logits[k] - max - lse3;
    }
    return out;
  }
  function logSoftmax(logits, at, frames, C, Cp) {
    const out = new Float32Array(frames * C);
    for (let t = 0; t < frames; t++) {
      const o = at + t * Cp;
      let max = -Infinity;
      for (let k = 0; k < C; k++) if (logits[o + k] > max) max = logits[o + k];
      let sum = 0;
      for (let k = 0; k < C; k++) sum += Math.exp(logits[o + k] - max);
      const lse3 = Math.log(sum);
      for (let k = 0; k < C; k++) out[t * C + k] = logits[o + k] - max - lse3;
    }
    return out;
  }
  function forwardJs(net, features, frames) {
    const H = net.hidden;
    let x = standardize(net, features, frames);
    const pre = new Float32Array(frames * 4 * H);
    for (const [fwd, bwd] of net.layers) {
      const y = new Float32Array(frames * 2 * H);
      project(x, frames, fwd, pre);
      recur(pre, frames, fwd, false, y, 0, 2 * H);
      project(x, frames, bwd, pre);
      recur(pre, frames, bwd, true, y, H, 2 * H);
      x = y;
    }
    return classify(net, x, frames);
  }
  var simdNets = /* @__PURE__ */ new WeakMap();
  function dequantise(f, at, q, scale, n) {
    for (let r = 0; r < scale.length; r++) {
      const s = scale[r];
      for (let j = 0; j < n; j++) f[at + r * n + j] = q[r * n + j] * s;
    }
  }
  function simdNet(net) {
    if (simdNets.has(net)) return simdNets.get(net) ?? null;
    const H = net.hidden;
    const G = 4 * H;
    const Cp = Math.ceil(net.classes / 4) * 4;
    let made = null;
    if (H % 4 === 0 && net.inputs % 4 === 0) {
      let floats = 0;
      for (const dirs of net.layers) for (const d of dirs) floats += G * d.inputs + G * H + G;
      floats += Cp * 2 * H + Cp;
      const kernel = simdKernel(floats * 4 + (1 << 20));
      if (kernel) {
        const f = new Float32Array(kernel.memory.buffer);
        let at = 0;
        const layers = net.layers.map(
          (dirs) => dirs.map((d) => {
            const wih = at;
            dequantise(f, at, d.wih, d.wihScale, d.inputs);
            at += G * d.inputs;
            const whh = at;
            dequantise(f, at, d.whh, d.whhScale, H);
            at += G * H;
            const bias = at;
            f.set(d.bias, at);
            at += G;
            return { wih: wih * 4, whh: whh * 4, bias: bias * 4, inputs: d.inputs };
          })
        );
        const out = at;
        dequantise(f, at, net.out, net.outScale, 2 * H);
        at += Cp * 2 * H;
        const outBias = at;
        f.set(net.outBias, at);
        at += Cp;
        made = {
          kernel,
          layers,
          out: out * 4,
          outBias: outBias * 4,
          classesPadded: Cp,
          free: at * 4
        };
      }
    }
    simdNets.set(net, made);
    return made;
  }
  function simdAvailable(net) {
    return simdNet(net) !== null;
  }
  function forwardSimd(s, net, features, frames) {
    const H = net.hidden;
    const G = 4 * H;
    const n0 = net.inputs;
    const Cp = s.classesPadded;
    const width = Math.max(n0, 2 * H);
    const A = s.free / 4;
    const B2 = A + frames * width;
    const PRE = B2 + frames * width;
    const Z = PRE + frames * G;
    const HS = Z + G;
    const CS = HS + H;
    const LOG = CS + H;
    const need = (LOG + frames * Cp) * 4;
    const memory = s.kernel.memory;
    if (need > memory.buffer.byteLength) {
      memory.grow(Math.ceil((need - memory.buffer.byteLength) / 65536));
    }
    const f = new Float32Array(memory.buffer);
    f.set(standardize(net, features, frames), A);
    const { affine, cell } = s.kernel;
    let input = A;
    let output = B2;
    for (let k = 0; k < s.layers.length; k++) {
      const n = s.layers[k][0].inputs;
      for (let dir = 0; dir < 2; dir++) {
        const L = s.layers[k][dir];
        for (let t = 0; t < frames; t++)
          affine(L.wih, n, (input + t * n) * 4, L.bias, (PRE + t * G) * 4, G);
        f.fill(0, HS, HS + 2 * H);
        const offset = dir * H;
        for (let step = 0; step < frames; step++) {
          const t = dir === 0 ? step : frames - 1 - step;
          affine(L.whh, H, HS * 4, (PRE + t * G) * 4, Z * 4, G);
          cell(Z * 4, CS * 4, HS * 4, (output + t * 2 * H + offset) * 4, H);
        }
      }
      const swap = input;
      input = output;
      output = swap;
    }
    for (let t = 0; t < frames; t++) {
      affine(s.out, 2 * H, (input + t * 2 * H) * 4, s.outBias, (LOG + t * Cp) * 4, Cp);
    }
    return logSoftmax(f, LOG, frames, net.classes, Cp);
  }
  function forward(net, features, frames, options = {}) {
    if (frames === 0) return new Float32Array(0);
    const s = options.simd === false ? null : simdNet(net);
    return s ? forwardSimd(s, net, features, frames) : forwardJs(net, features, frames);
  }

  // finenotes/src/recognition/hwr/ctc.ts
  function greedyDecode(logp, frames, alphabet) {
    const C = alphabet.length + 1;
    let text = "";
    const spans = [];
    let prev = 0;
    let confSum = 0;
    let confN = 0;
    for (let t = 0; t < frames; t++) {
      const o = t * C;
      let best = 0;
      for (let k = 1; k < C; k++) if (logp[o + k] > logp[o + best]) best = k;
      if (best !== 0 && best !== prev) {
        text += alphabet[best - 1];
        spans.push([t, t]);
      } else if (best !== 0 && best === prev && spans.length > 0) {
        spans[spans.length - 1][1] = t;
      }
      if (best !== 0) {
        confSum += Math.exp(logp[o + best]);
        confN++;
      }
      prev = best;
    }
    return { text, spans, confidence: confN ? confSum / confN : 0 };
  }
  var DEFAULT_BEAM = { alpha: 0.3, beta: 0, beam: 16, topk: 8, prune: -9 };
  var NEG = -1e30;
  function lse(a, b) {
    if (a < b) {
      const s = a;
      a = b;
      b = s;
    }
    if (b <= NEG) return a;
    return a + Math.log1p(Math.exp(b - a));
  }
  function wordTrie(words) {
    const root = { kids: /* @__PURE__ */ new Map(), word: false };
    for (const w of new Set([...words].map((x) => x.toLowerCase()))) {
      let n = root;
      for (const ch of w) {
        let k = n.kids.get(ch);
        if (!k) {
          k = { kids: /* @__PURE__ */ new Map(), word: false };
          n.kids.set(ch, k);
        }
        n = k;
      }
      n.word = true;
    }
    return root;
  }
  var WORD_CHAR = /[\p{L}\p{N}]/u;
  function topClasses(logp, o, C, n) {
    const out = [];
    for (let k = 0; k < C; k++) {
      const v = logp[o + k];
      let i = out.length;
      while (i > 0 && logp[o + out[i - 1]] <= v) i--;
      if (i < n) {
        out.splice(i, 0, k);
        if (out.length > n) out.pop();
      }
    }
    return out;
  }
  var MATH_SIGNS = new Set("0123456789+-*/=^()<>.∑∫≤≥√π");
  var MATH_SIGN_REWARD = 3;
  var MATH_LETTERS = new Set("xyf");
  var MATH_LETTER_REWARD = 1.5;
  function mathLogp(logp, frames, alphabet) {
    const out = new Float32Array(logp);
    const K2 = alphabet.length + 1;
    alphabet.forEach((c, i) => {
      const reward = MATH_SIGNS.has(c) ? MATH_SIGN_REWARD : MATH_LETTERS.has(c) ? MATH_LETTER_REWARD : 0;
      if (reward === 0) return;
      for (let t = 0; t < frames; t++) out[t * K2 + i + 1] += reward;
    });
    return out;
  }
  var LM_UNSEEN = /* @__PURE__ */ new Set(["∑", "∫", "≤", "≥", "√", "π"]);
  function beamDecode(logp, frames, alphabet, lm, options = {}, bias = null) {
    const { alpha, beta, beam, topk, prune } = { ...DEFAULT_BEAM, ...options };
    const C = alphabet.length + 1;
    const codes = lm ? alphabet.map((c) => lm.codeOf(LM_UNSEEN.has(c) ? "(" : c)) : [];
    const contextOf = (p) => p.context ?? (p.context = lm.context(p.text));
    const step = (e, parent, ch) => {
      if (!bias) return;
      if (WORD_CHAR.test(ch)) {
        if (parent.node === null) {
          e.node = null;
          e.acc = parent.acc;
          return;
        }
        const k = parent.node.kids.get(ch.toLowerCase());
        if (k) {
          e.node = k;
          e.acc = parent.acc + bias.weight;
          e.delta = bias.weight;
        } else {
          e.node = null;
          e.acc = 0;
          e.delta = -parent.acc;
        }
        return;
      }
      const done = parent.node !== null && parent.node.word;
      e.node = bias.root;
      e.acc = 0;
      e.delta = done ? 0 : -parent.acc;
    };
    let beams = [
      { text: "", pb: 0, pnb: NEG, context: null, node: bias ? bias.root : null, acc: 0, delta: 0 }
    ];
    for (let t = 0; t < frames; t++) {
      const o = t * C;
      const cand = topClasses(logp, o, C, topk + 1).filter((k) => k !== 0 && logp[o + k] > prune).slice(0, topk);
      const next = /* @__PURE__ */ new Map();
      const entry = (text, parent, ch) => {
        let e = next.get(text);
        if (!e) {
          e = {
            text,
            pb: NEG,
            pnb: NEG,
            context: null,
            node: parent.node,
            acc: parent.acc,
            delta: 0
          };
          if (ch !== null) step(e, parent, ch);
          next.set(text, e);
        }
        return e;
      };
      const blank = logp[o];
      for (const b of beams) {
        const ptot = lse(b.pb, b.pnb);
        const e = entry(b.text, b, null);
        e.context ?? (e.context = b.context);
        e.pb = lse(e.pb, ptot + blank);
        const last = b.text.length ? b.text[b.text.length - 1] : null;
        for (const k of cand) {
          const ch = alphabet[k - 1];
          const p = logp[o + k];
          const n = entry(b.text + ch, b, ch);
          let bonus = lm ? alpha * Math.log(lm.probIn(contextOf(b), codes[k - 1])) + beta : 0;
          if (bias) bonus += n.delta;
          if (ch === last) {
            e.pnb = lse(e.pnb, b.pnb + p);
            n.pnb = lse(n.pnb, b.pb + p + bonus);
          } else {
            n.pnb = lse(n.pnb, ptot + p + bonus);
          }
        }
      }
      const scored = [...next.values()].map((e) => ({ e, s: lse(e.pb, e.pnb) }));
      scored.sort((a, b) => b.s - a.s);
      beams = scored.slice(0, beam).map((x) => x.e);
    }
    let best = beams[0];
    let bestScore = -Infinity;
    const end = lm ? lm.codeOf("\n") : -1;
    for (const b of beams) {
      let score = lse(b.pb, b.pnb);
      if (lm) score += alpha * Math.log(lm.probIn(contextOf(b), end));
      if (bias && !(b.node !== null && b.node.word)) score -= b.acc;
      if (score > bestScore) {
        best = b;
        bestScore = score;
      }
    }
    return best.text;
  }

  // finenotes/src/recognition/hwr/char-readings.ts
  var ALTERNATIVE_MIN_P = 5e-3;
  var ALTERNATIVES = 3;
  function charReadings(logp, frames, alphabet, text, spans, frameStroke, order) {
    const C = alphabet.length + 1;
    const chars = Array.from(text);
    if (chars.length !== spans.length) return [];
    return chars.map((char, i) => {
      const [a, b] = spans[i];
      const own = alphabet.indexOf(char) + 1;
      let confidence = 0;
      const strokes = /* @__PURE__ */ new Set();
      for (let t = a; t <= b && t < frames; t++) {
        confidence = Math.max(confidence, Math.exp(logp[t * C + own]));
        const s = frameStroke[t];
        if (s !== void 0 && s >= 0 && s < order.length) strokes.add(order[s]);
      }
      const best = new Float64Array(C);
      for (let t = Math.max(0, a - 1); t <= Math.min(frames - 1, b + 1); t++) {
        for (let k = 1; k < C; k++) best[k] = Math.max(best[k], Math.exp(logp[t * C + k]));
      }
      const alternatives = [];
      for (let k = 1; k < C; k++) {
        if (k === own || best[k] < ALTERNATIVE_MIN_P) continue;
        alternatives.push({ char: alphabet[k - 1], p: best[k] });
      }
      alternatives.sort((x, y) => y.p - x.p);
      return {
        char,
        strokes: [...strokes].sort((x, y) => x - y),
        confidence,
        alternatives: alternatives.slice(0, ALTERNATIVES)
      };
    });
  }

  // finenotes/src/recognition/hwr/lines.ts
  function boxOf(pts) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let i = 0; i + 1 < pts.length; i += 3) {
      const x = pts[i];
      const y = pts[i + 1];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
  }
  function union(boxes) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const b of boxes) {
      x0 = Math.min(x0, b[0]);
      y0 = Math.min(y0, b[1]);
      x1 = Math.max(x1, b[2]);
      y1 = Math.max(y1, b[3]);
    }
    return [x0, y0, x1, y1];
  }
  function xHeightOf(items) {
    const hs = items.map((it) => it.box[3] - it.box[1]).filter((h) => h > 1.5);
    return hs.length ? median(hs) : 10;
  }
  function isDrawing(box, xh) {
    const w = box[2] - box[0];
    const h = box[3] - box[1];
    return w > 8 * xh && h < 0.8 * xh || h > 4.5 * xh || w > 4.5 * xh && h > 3 * xh;
  }
  var centreY = (b) => (b[1] + b[3]) / 2;
  var centreX = (b) => (b[0] + b[2]) / 2;
  function localCy(line, x, xh) {
    let near = line.filter((it) => Math.abs(centreX(it.box) - x) < 6 * xh).map((it) => centreY(it.box));
    if (near.length === 0) near = line.slice(-5).map((it) => centreY(it.box));
    return median(near);
  }
  function bandsByTime(items, xh) {
    const lines = [];
    const left = [];
    const right = [];
    const join = (k, it) => {
      lines[k].push(it);
      left[k] = Math.min(left[k], it.box[0]);
      right[k] = Math.max(right[k], it.box[2]);
    };
    let cur = -1;
    const byTime = [...items].sort((a, b) => a.s.t0 - b.s.t0);
    for (const it of byTime) {
      const [x0, , x1] = it.box;
      const xc = (x0 + x1) / 2;
      const cy = centreY(it.box);
      if (cur >= 0 && x0 > right[cur] - 3 * xh && Math.abs(cy - localCy(lines[cur], xc, xh)) < 1 * xh) {
        join(cur, it);
        continue;
      }
      let best = -1;
      let bestD = 0.8 * xh;
      for (let k = 0; k < lines.length; k++) {
        if (left[k] - 2 * xh <= xc && xc <= right[k] + 6 * xh) {
          const d = Math.abs(cy - localCy(lines[k], xc, xh));
          if (d < bestD) {
            best = k;
            bestD = d;
          }
        }
      }
      if (best >= 0) {
        join(best, it);
        cur = best;
      } else {
        lines.push([it]);
        left.push(x0);
        right.push(x1);
        cur = lines.length - 1;
      }
    }
    return mergeRows(lines, left, right, xh);
  }
  function mergeRows(input, left, right, xh) {
    const lines = input.map((l) => [...l]);
    const x0s = [...left];
    const x1s = [...right];
    const n = lines.length;
    const alive = new Array(n).fill(true);
    const bestDy = new Float64Array(n).fill(Infinity);
    const bestJ = new Int32Array(n).fill(-1);
    const distance = (i, j) => {
      const ax0 = x0s[i];
      const ax1 = x1s[i];
      const bx0 = x0s[j];
      const bx1 = x1s[j];
      const gap = Math.max(bx0 - ax1, ax0 - bx1);
      if (gap > 6 * xh) return Infinity;
      const ax = Math.min(Math.max(bx0, ax0), ax1);
      const bx = Math.min(Math.max(ax0, bx0), bx1);
      const b = lines[j];
      const dy = Math.abs(localCy(lines[i], ax, xh) - localCy(b, bx, xh));
      const small = b.length <= 3 && bx1 - bx0 < 3 * xh;
      const limit = (small ? 1.6 : 1.2) * xh;
      return dy < limit ? dy : Infinity;
    };
    const findBest = (i) => {
      bestDy[i] = Infinity;
      bestJ[i] = -1;
      for (let j = 0; j < n; j++) {
        if (j === i || !alive[j]) continue;
        const d = distance(i, j);
        if (d < bestDy[i]) {
          bestDy[i] = d;
          bestJ[i] = j;
        }
      }
    };
    for (let i = 0; i < n; i++) findBest(i);
    for (; ; ) {
      let i = -1;
      for (let k = 0; k < n; k++) if (alive[k] && bestDy[k] < (i < 0 ? Infinity : bestDy[i])) i = k;
      if (i < 0) return lines.filter((_, k) => alive[k]);
      const j = bestJ[i];
      lines[i].push(...lines[j]);
      x0s[i] = Math.min(x0s[i], x0s[j]);
      x1s[i] = Math.max(x1s[i], x1s[j]);
      alive[j] = false;
      findBest(i);
      for (let k = 0; k < n; k++) {
        if (k === i || !alive[k]) continue;
        if (bestJ[k] === j) {
          findBest(k);
          continue;
        }
        const d = distance(k, i);
        if (bestJ[k] === i) {
          if (d <= bestDy[k]) bestDy[k] = d;
          else findBest(k);
        } else if (d < bestDy[k] || d === bestDy[k] && d < Infinity && i < bestJ[k]) {
          bestDy[k] = d;
          bestJ[k] = i;
        }
      }
    }
  }
  function bandsByHeight(items, xh, lineOverlap) {
    const bands = [];
    const bandBox = [];
    for (const it of [...items].sort((a, b) => centreY(a.box) - centreY(b.box))) {
      const [x0, y0, x1, y1] = it.box;
      let best = -1;
      let bestOv = 0;
      bandBox.forEach((bb, i) => {
        const centre = (bb[1] + bb[3]) / 2;
        const core0 = centre - xh * 0.9;
        const core1 = centre + xh * 0.9;
        const ov = Math.min(y1, core1) - Math.max(y0, core0);
        const rel = ov / Math.max(1e-6, Math.min(y1 - y0, core1 - core0) || 1);
        if (rel > bestOv) {
          best = i;
          bestOv = rel;
        }
      });
      if (best >= 0 && bestOv >= lineOverlap) {
        bands[best].push(it);
        const b = bandBox[best];
        bandBox[best] = [
          Math.min(b[0], x0),
          Math.min(b[1], y0),
          Math.max(b[2], x1),
          Math.max(b[3], y1)
        ];
      } else {
        bands.push([it]);
        bandBox.push([x0, y0, x1, y1]);
      }
    }
    return bands;
  }
  function wordsInBands(bands, wordGap) {
    const startCy = (band) => {
      let first = band[0];
      for (const it of band) if (it.box[0] < first.box[0]) first = it;
      return centreY(first.box);
    };
    const lines = [];
    for (const band of [...bands].sort((a, b) => startCy(a) - startCy(b))) {
      const lxh = xHeightOf(band);
      const groups = [];
      let right = -Infinity;
      for (const it of [...band].sort((a, b) => a.box[0] - b.box[0])) {
        if (groups.length && it.box[0] - right <= wordGap * lxh) groups[groups.length - 1].push(it);
        else groups.push([it]);
        right = Math.max(...groups[groups.length - 1].map((g) => g.box[2]));
      }
      const words = groups.map((g) => ({
        strokes: g.map((x) => x.s),
        box: union(g.map((x) => x.box))
      }));
      lines.push({ words, box: union(words.map((w) => w.box)), xHeight: lxh });
    }
    return lines;
  }
  function gapsOf(lines) {
    const out = [];
    for (const line of lines) {
      const boxes = line.words.flatMap((w) => w.strokes.map((s) => boxOf(s.pts)));
      boxes.sort((a, b) => a[0] - b[0]);
      let right = -Infinity;
      for (const b of boxes) {
        if (right > -Infinity) out.push((b[0] - right) / line.xHeight);
        right = Math.max(right, b[2]);
      }
    }
    return out;
  }
  function autoWordGap(rawGaps, lo = 0.6, hi = 2) {
    const g = rawGaps.filter((x) => x > 0.05).map((x) => Math.log(Math.min(Math.max(x, 0.05), 20)));
    if (g.length < 8) return 1;
    const s = sorted(g);
    let a = percentileSorted(s, 25);
    let b = percentileSorted(s, 85);
    for (let i = 0; i < 30; i++) {
      const cut = (a + b) / 2;
      const left = g.filter((v) => v <= cut);
      const right = g.filter((v) => v > cut);
      if (left.length === 0 || right.length === 0) break;
      a = npMean(left);
      b = npMean(right);
    }
    return Math.min(Math.max(Math.exp((a + b) / 2), lo), hi);
  }
  function writingStrokes(strokes) {
    return strokes.filter((s) => s.tool === "pen" && s.shape == null && s.pts.length >= 3).map((s) => ({ s, box: boxOf(s.pts) }));
  }
  function bandsOf(strokes, lineOverlap) {
    const all = writingStrokes(strokes);
    if (all.length === 0) return [];
    const xh = xHeightOf(all);
    const items = all.filter((it) => !isDrawing(it.box, xh));
    if (items.length === 0) return [];
    return items.every((it) => it.s.t0 != null) ? bandsByTime(items, xh) : bandsByHeight(items, xh, lineOverlap);
  }
  function segmentPage(strokes, options = {}) {
    const bands = bandsOf(strokes, options.lineOverlap ?? 0.35);
    const wordGap = options.wordGap ?? autoWordGap(gapsOf(wordsInBands(bands, 1e9)));
    const lines = wordsInBands(bands, wordGap);
    return { lines: options.rows ? rowOrder(lines).map((i) => lines[i]) : lines, wordGap };
  }
  function rowOrder(lines) {
    const items = lines.map((l, i) => ({
      i,
      cy: (l.box[1] + l.box[3]) / 2,
      h: Math.max(4, l.box[3] - l.box[1]),
      x: l.box[0]
    }));
    items.sort((a, b) => a.cy - b.cy);
    const rows = [];
    for (const it of items) {
      const row = rows.find((r) => Math.abs(r.cy - it.cy) < 0.5 * Math.min(r.h, it.h));
      if (row) row.items.push(it);
      else rows.push({ cy: it.cy, h: it.h, items: [it] });
    }
    rows.sort((a, b) => a.cy - b.cy);
    return rows.flatMap((r) => r.items.sort((a, b) => a.x - b.x)).map((it) => it.i);
  }

  // finenotes/src/recognition/hwr/features.ts
  var POINTS_PER_UNIT_LENGTH = 20;
  var HEIGHTS_PER_SECOND = 5.3;
  var CORE_UNITS = 0.4;
  var MIN_LINE_HEIGHT = 1;
  var MAX_LINE_FRAMES = 6e3;
  var LineTooLongError = class extends Error {
    constructor(frames) {
      super(`a line of ${frames} frames is past the ${MAX_LINE_FRAMES} the recogniser reads`);
      this.frames = frames;
    }
  };
  function minX(s) {
    let m = Infinity;
    for (let i = 0; i < s.pts.length; i += 3) if (s.pts[i] < m) m = s.pts[i];
    return m;
  }
  function writingOrder(strokes) {
    if (strokes.every((s) => s.t0 != null)) {
      return [...strokes].sort((a, b) => a.t0 - b.t0);
    }
    return [...strokes].sort((a, b) => minX(a) - minX(b));
  }
  var LATE_STROKE_CORE = 0.5;
  function boxOf2(pts) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let i = 0; i + 1 < pts.length; i += 3) {
      const x = pts[i];
      const y = pts[i + 1];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
  }
  function xHeightOf2(strokes) {
    const hs = strokes.map((s) => {
      const b = boxOf2(s.pts);
      return b[3] - b[1];
    }).filter((h) => h > 1.5);
    return hs.length ? median(hs) : 10;
  }
  function inkRows(strokes) {
    const ink = strokes.map((s, i) => ({ ...s, id: String(i), tool: "pen" }));
    const { lines } = segmentPage(ink);
    const rows = lines.map(
      (l) => l.words.flatMap((w) => w.strokes.map((x) => strokes[Number(x.id)]))
    );
    const placed = new Set(rows.flat());
    const centre = (s) => {
      const b = boxOf2(s.pts);
      return (b[1] + b[3]) / 2;
    };
    for (const s of strokes) {
      if (placed.has(s) || rows.length === 0) continue;
      const cy = centre(s);
      let best = 0;
      let bestD = Infinity;
      rows.forEach((r, i) => {
        const d = Math.abs(median(r.map(centre)) - cy);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      rows[best].push(s);
    }
    if (rows.length === 0) rows.push([...strokes]);
    const start = (r) => Math.min(...r.map((x) => x.t0));
    rows.sort((a, b) => start(a) - start(b));
    return rows;
  }
  function lateStrokesInRow(row) {
    const xh = xHeightOf2(row);
    const out = [];
    let right = -Infinity;
    for (const s of [...row].sort((a, b) => a.t0 - b.t0)) {
      const b = boxOf2(s.pts);
      const cx = (b[0] + b[2]) / 2;
      if (out.length && cx < right - LATE_STROKE_CORE * xh) {
        let at = -1;
        for (let i = out.length - 1; i >= 0; i--) {
          if (boxOf2(out[i].pts)[0] < cx) {
            at = i;
            break;
          }
        }
        out.splice(at + 1, 0, s);
      } else out.push(s);
      right = Math.max(right, b[2]);
    }
    return out;
  }
  function lateStrokeOrder(strokes) {
    if (strokes.length === 0 || !strokes.every((s) => s.t0 != null)) return writingOrder(strokes);
    return inkRows(strokes).flatMap((row) => lateStrokesInRow(row));
  }
  var LONGEST_PEN_TRAVEL_MS = 3e3;
  function penStayed(strokes) {
    if (!strokes.every((s) => s.t0 != null)) return strokes.map(() => true);
    const inTime = [...strokes].sort((a, b) => a.t0 - b.t0);
    const rank = new Map(inTime.map((s, i) => [s, i]));
    return strokes.map((s, i) => {
      if (i === 0) return true;
      const before = strokes[i - 1];
      return rank.get(s) === rank.get(before) + 1 && s.t0 - before.t0 <= LONGEST_PEN_TRAVEL_MS;
    });
  }
  function timeStrokes(xy, t0s, speed, seam) {
    const timed = [];
    let tEnd = 0;
    let prevX = 0;
    let prevY = 0;
    for (let i = 0; i < xy.length; i++) {
      const { x, y } = xy[i];
      let tStart;
      if (i === 0) {
        tStart = 0;
      } else {
        const a = t0s[i - 1];
        const b = t0s[i];
        if (a != null && b != null && b > a && (!seam || seam[i])) {
          tStart = Math.max(tEnd + 0.01, timed[i - 1].t[0] + (b - a) / 1e3);
        } else {
          const dx = x[0] - prevX;
          const dy = y[0] - prevY;
          tStart = tEnd + Math.sqrt(dx * dx + dy * dy) / speed + 0.15;
        }
      }
      const t = new Float64Array(x.length);
      let cum = 0;
      t[0] = tStart;
      for (let k = 1; k < x.length; k++) {
        const dx = x[k] - x[k - 1];
        const dy = y[k] - y[k - 1];
        cum += Math.sqrt(dx * dx + dy * dy);
        t[k] = tStart + cum / speed;
      }
      timed.push({ x, y, t });
      tEnd = t[t.length - 1];
      prevX = x[x.length - 1];
      prevY = y[y.length - 1];
    }
    return timed;
  }
  function localMinima(strokes) {
    const xs = [];
    const ys = [];
    for (const s of strokes) {
      const n = s.y.length;
      if (n < 3) {
        let k = 0;
        for (let i = 1; i < n; i++) if (s.y[i] < s.y[k]) k = i;
        xs.push(s.x[k]);
        ys.push(s.y[k]);
        continue;
      }
      for (let i = 1; i < n - 1; i++) {
        if (s.y[i] <= s.y[i - 1] && s.y[i] <= s.y[i + 1]) {
          xs.push(s.x[i]);
          ys.push(s.y[i]);
        }
      }
    }
    return { x: xs, y: ys };
  }
  function ptp(a) {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < a.length; i++) {
      if (a[i] < lo) lo = a[i];
      if (a[i] > hi) hi = a[i];
    }
    return hi - lo;
  }
  function robustLine(xs, ys) {
    const n = xs.length;
    if (n < 2 || ptp(xs) <= 0) return [0, n ? median(ys) : 0];
    let keep = new Array(n).fill(true);
    let a = 0;
    let b = median(ys);
    for (let iter = 0; iter < 3; iter++) {
      const kx = [];
      const ky = [];
      for (let i = 0; i < n; i++) {
        if (keep[i]) {
          kx.push(xs[i]);
          ky.push(ys[i]);
        }
      }
      if (kx.length < 2 || ptp(kx) <= 0) break;
      [a, b] = fitLine(kx, ky);
      const r = xs.map((x, i) => ys[i] - (a * x + b));
      const kept = r.filter((_, i) => keep[i]);
      const mid = median(kept);
      const mad = median(kept.map((v) => Math.abs(v - mid))) + 1e-9;
      keep = r.map((v) => Math.abs(v - mid) <= 1.5 * 1.4826 * mad);
    }
    return [a, b];
  }
  function normalizeCore(strokes) {
    let count = 0;
    for (const s of strokes) count += s.x.length;
    const allX = new Float64Array(count);
    const allY = new Float64Array(count);
    let o = 0;
    for (const s of strokes) {
      allX.set(s.x, o);
      allY.set(s.y, o);
      o += s.x.length;
    }
    const full = Math.max(ptp(allY), MIN_LINE_HEIGHT);
    const cx = npMean(allX);
    const cy = npMean(allY);
    const centred = strokes.map((s) => ({
      x: s.x.map((v) => v - cx),
      y: s.y.map((v) => v - cy),
      t: s.t
    }));
    const mins = localMinima(centred);
    let base;
    if (mins.x.length >= 2) {
      base = robustLine(mins.x, mins.y)[1];
    } else {
      base = Infinity;
      for (const s of centred) for (const v of s.y) base = Math.min(base, v);
    }
    const step = full / 60;
    const ys = [];
    for (const s of centred) {
      const n = s.x.length;
      const arc = new Float64Array(n);
      for (let k = 1; k < n; k++) {
        const dx = s.x[k] - s.x[k - 1];
        const dy = s.y[k] - s.y[k - 1];
        arc[k] = arc[k - 1] + Math.sqrt(dx * dx + dy * dy);
      }
      const length = arc[n - 1];
      if (length > 0) {
        const m = Math.max(Math.trunc(length / step), 1);
        for (const v of interp(linspace(0, length, m + 1), arc, s.y)) ys.push(v);
      } else {
        ys.push(s.y[0]);
      }
    }
    const sortedYs = sorted(ys);
    let core = (percentileSorted(sortedYs, 80) - percentileSorted(sortedYs, 20)) / 0.6;
    if (!(0.2 * full <= core && core <= 0.9 * full)) core = 0.45 * full;
    const scale = CORE_UNITS / Math.max(core, 1e-6);
    let x0 = Infinity;
    for (const s of centred) for (const v of s.x) x0 = Math.min(x0, v);
    const out = centred.map((s) => ({
      x: s.x.map((v) => (v - x0) * scale),
      y: s.y.map((v) => (v - base) * scale),
      t: s.t
    }));
    return { strokes: out, info: { full, base, core, scale } };
  }
  function frameFeatures(strokes) {
    const counts = strokes.map((s) => {
      const n0 = s.x.length;
      if (n0 === 1) return 1;
      const seg = new Float64Array(n0 - 1);
      for (let k = 0; k < n0 - 1; k++) {
        const dx = s.x[k + 1] - s.x[k];
        const dy = s.y[k + 1] - s.y[k];
        seg[k] = Math.sqrt(dx * dx + dy * dy);
      }
      return Math.max(Math.ceil(npSum(seg) * POINTS_PER_UNIT_LENGTH), 2);
    });
    const frames = counts.reduce((sum, n) => sum + n, 0);
    if (!(frames <= MAX_LINE_FRAMES)) throw new LineTooLongError(frames);
    const xs = [];
    const ys = [];
    const ts = [];
    let total = 0;
    for (const [i, s] of strokes.entries()) {
      if (s.x.length === 1) {
        xs.push(s.x);
        ys.push(s.y);
        ts.push(s.t);
        total += 1;
        continue;
      }
      const n = counts[i];
      let tmin = Infinity;
      let tmax = -Infinity;
      for (const v of s.t) {
        if (v < tmin) tmin = v;
        if (v > tmax) tmax = v;
      }
      const span = Math.max(1e-9, tmax - tmin);
      const tn = s.t.map((v) => (v - tmin) / span);
      const grid = linspace(0, 1, n);
      xs.push(interp(grid, tn, s.x));
      ys.push(interp(grid, tn, s.y));
      ts.push(interp(grid, tn, s.t));
      total += n;
    }
    const features = new Float32Array(total * 4);
    const frameStroke = new Int32Array(total);
    let f = 0;
    let px = 0;
    let py = 0;
    let pt = 0;
    for (let k = 0; k < xs.length; k++) {
      const x = xs[k];
      const y = ys[k];
      const t = ts[k];
      for (let i = 0; i < x.length; i++, f++) {
        if (f > 0) {
          features[f * 4] = x[i] - px;
          features[f * 4 + 1] = y[i] - py;
          features[f * 4 + 2] = t[i] - pt;
          features[f * 4 + 3] = i === 0 ? 1 : 0;
        } else {
          features[3] = 1;
        }
        frameStroke[f] = k;
        px = x[i];
        py = y[i];
        pt = t[i];
      }
    }
    return { features, frameStroke };
  }
  function lineFeatures(input, heightsPerSecond = HEIGHTS_PER_SECOND, options = {}) {
    const order = options.lateStrokes ? lateStrokeOrder : writingOrder;
    const strokes = order(input.filter((s) => s.pts.length >= 3));
    if (strokes.length === 0) throw new Error("a line needs at least one stroke with points");
    const xy = strokes.map((s) => {
      const n = Math.floor(s.pts.length / 3);
      const x = new Float64Array(n);
      const y = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        x[i] = s.pts[i * 3];
        y[i] = -s.pts[i * 3 + 1];
      }
      return { x, y };
    });
    let lo = Infinity;
    let hi = -Infinity;
    for (const { y } of xy) {
      for (const v of y) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }
    const speed = heightsPerSecond * Math.max(hi - lo, 1);
    const timed = timeStrokes(
      xy,
      strokes.map((s) => s.t0),
      speed,
      options.lateStrokes ? penStayed(strokes) : void 0
    );
    const { strokes: norm, info } = normalizeCore(timed);
    const { features, frameStroke } = frameFeatures(norm);
    return { features, frames: frameStroke.length, frameStroke, strokes, norm: info };
  }

  // finenotes/src/recognition/hwr/lexicon.ts
  var NEG2 = -1e30;
  function lse2(a, b) {
    if (a < b) {
      const s = a;
      a = b;
      b = s;
    }
    const d = b - a;
    return d < -40 ? a : a + Math.log1p(Math.exp(d));
  }
  function forceAlign(logp, frames, C, labels) {
    const S = 2 * labels.length + 1;
    const ext = new Int32Array(S);
    labels.forEach((c, i) => ext[2 * i + 1] = c);
    const skip = new Uint8Array(S);
    for (let s2 = 2; s2 < S; s2++) skip[s2] = ext[s2] !== 0 && ext[s2] !== ext[s2 - 2] ? 1 : 0;
    if (frames === 0) return labels.length === 0 ? new Int32Array(0) : null;
    let dp = new Float64Array(S).fill(NEG2);
    let next = new Float64Array(S);
    dp[0] = logp[ext[0]];
    if (S > 1) dp[1] = logp[ext[1]];
    const back = new Uint8Array(frames * S);
    for (let t = 1; t < frames; t++) {
      const o = t * C;
      for (let s2 = 0; s2 < S; s2++) {
        const stay = dp[s2];
        const step1 = s2 >= 1 ? dp[s2 - 1] : NEG2;
        const step2 = s2 >= 2 && skip[s2] ? dp[s2 - 2] : NEG2;
        const best = Math.max(stay, step1, step2);
        back[t * S + s2] = best === stay ? 0 : best === step1 ? 1 : 2;
        next[s2] = Math.max(best + logp[o + ext[s2]], NEG2);
      }
      const swap = dp;
      dp = next;
      next = swap;
    }
    let s = S === 1 || dp[S - 1] >= dp[S - 2] ? S - 1 : S - 2;
    if (dp[s] < NEG2 / 2) return null;
    const pos = new Int32Array(frames);
    for (let t = frames - 1; t >= 0; t--) {
      pos[t] = s % 2 === 1 ? (s - 1) / 2 : -1;
      s -= back[t * S + s];
    }
    return pos;
  }
  function wordWindow(pos, cs, ce, n) {
    const T = pos.length;
    let start = 0;
    if (cs > 0) {
      for (let t = T - 1; t >= 0; t--) {
        if (pos[t] === cs - 1) {
          start = t + 1;
          break;
        }
      }
    }
    let end = T - 1;
    if (ce < n) {
      for (let t = 0; t < T; t++) {
        if (pos[t] === ce) {
          end = t - 1;
          break;
        }
      }
    }
    return [start, Math.max(end, start)];
  }
  function ctcScore(logp, C, start, end, labels) {
    const S = 2 * labels.length + 1;
    const ext = new Int32Array(S);
    labels.forEach((c, i) => ext[2 * i + 1] = c);
    let a = new Float64Array(S).fill(NEG2);
    let b = new Float64Array(S);
    const o0 = start * C;
    a[0] = logp[o0 + ext[0]];
    if (S > 1) a[1] = logp[o0 + ext[1]];
    for (let t = start + 1; t <= end; t++) {
      const o = t * C;
      for (let s = 0; s < S; s++) {
        let v = a[s];
        if (s >= 1) v = lse2(v, a[s - 1]);
        if (s >= 2 && ext[s] !== 0 && ext[s] !== ext[s - 2]) v = lse2(v, a[s - 2]);
        b[s] = v <= NEG2 ? NEG2 : v + logp[o + ext[s]];
      }
      const swap = a;
      a = b;
      b = swap;
    }
    const score = S > 1 ? lse2(a[S - 1], a[S - 2]) : a[S - 1];
    return score <= NEG2 / 2 ? -Infinity : score;
  }
  function bestWords(logp, C, start, end, words, k, wordLm = null) {
    const root = { cls: 0, ch: "", kids: /* @__PURE__ */ new Map(), word: null };
    for (const { word, ids } of words) {
      let node = root;
      ids.forEach((c, i) => {
        let next = node.kids.get(c);
        if (!next) {
          next = { cls: c, ch: word[i], kids: /* @__PURE__ */ new Map(), word: null };
          node.kids.set(c, next);
        }
        node = next;
      });
      node.word ?? (node.word = word);
    }
    const T = end - start + 1;
    const best = [];
    const floor = () => best.length < k ? -Infinity : best[k - 1].score;
    const keep = (word, score, ctc) => {
      let i = best.length;
      while (i > 0 && best[i - 1].score < score) i--;
      if (i >= k) return;
      best.splice(i, 0, { word, score, ctc });
      if (best.length > k) best.pop();
    };
    const lmLog = (history, ch) => wordLm ? wordLm.alpha * Math.log(wordLm.lm.prob(wordLm.before + history, ch)) : 0;
    const scale = new Float64Array(T);
    const p = new Float64Array(T * C);
    for (let t = 0; t < T; t++) {
      const o = (start + t) * C;
      let m = -Infinity;
      for (let c = 0; c < C; c++) if (logp[o + c] > m) m = logp[o + c];
      scale[t] = m;
      for (let c = 0; c < C; c++) p[t * C + c] = Math.exp(logp[o + c] - m);
    }
    const upTo = new Float64Array(T);
    let sum = 0;
    for (let t = 0; t < T; t++) upTo[t] = sum += scale[t];
    const total = upTo[T - 1];
    const tail = new Float64Array(T);
    let exact = true;
    for (let t = 0; t < T; t++) {
      const r = upTo[t] - total;
      if (r > 700) exact = false;
      tail[t] = Math.exp(Math.min(r, 700));
    }
    const logOf = (v) => v > 0 ? Math.log(v) + total : NEG2;
    const heap = [];
    const push = (item) => {
      let i = heap.push(item) - 1;
      while (i > 0) {
        const up = i - 1 >> 1;
        if (heap[up].bound >= item.bound) break;
        heap[i] = heap[up];
        i = up;
      }
      heap[i] = item;
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length > 0) {
        let i = 0;
        for (; ; ) {
          const l = 2 * i + 1;
          if (l >= heap.length) break;
          const r = l + 1;
          const c = r < heap.length && heap[r].bound > heap[l].bound ? r : l;
          if (heap[c].bound <= last.bound) break;
          heap[i] = heap[c];
          i = c;
        }
        heap[i] = last;
      }
      return top;
    };
    const expand = (parent) => {
      const isRoot = parent.node === root;
      const from = isRoot ? 0 : parent.first + 1;
      if (from >= T) return;
      const { gn: gnP, gb: gbP } = parent;
      const context = wordLm ? wordLm.lm.context(wordLm.before + parent.text) : null;
      for (const kid of parent.node.kids.values()) {
        const diff = isRoot || kid.cls !== parent.node.cls;
        const cls = kid.cls;
        const gn = new Float64Array(T);
        const gb = new Float64Array(T);
        let bound = 0;
        let gnPrev = 0;
        let gbPrev = 0;
        for (let t = from; t < T; t++) {
          const enter = t === 0 ? isRoot ? 1 : 0 : diff ? gbP[t - 1] + gnP[t - 1] : gbP[t - 1];
          const emit = p[t * C + cls];
          bound += emit * enter * tail[t];
          const n = emit * (gnPrev + enter);
          gbPrev = gb[t] = p[t * C] * (gbPrev + gnPrev);
          gnPrev = gn[t] = n;
        }
        if (!(bound > 0)) continue;
        const lm = wordLm && context ? parent.lm + wordLm.alpha * Math.log(wordLm.lm.probIn(context, wordLm.lm.codeOf(kid.ch))) : 0;
        const b = exact ? logOf(bound) + lm : Infinity;
        if (b < floor()) continue;
        push({ node: kid, gn, gb, first: from, text: parent.text + kid.ch, lm, bound: b });
      }
    };
    const rootGb = new Float64Array(T);
    let blanks = 1;
    for (let t = 0; t < T; t++) rootGb[t] = blanks *= p[t * C];
    const rootGn = new Float64Array(T);
    expand({ node: root, gn: rootGn, gb: rootGb, first: -1, text: "", lm: 0, bound: 0 });
    while (heap.length > 0) {
      const item = pop();
      if (item.bound < floor()) break;
      if (item.node.word !== null) {
        const ctc = logOf(item.gn[T - 1] + item.gb[T - 1]);
        if (ctc > NEG2 / 2) {
          const score = ctc + item.lm + (wordLm ? lmLog(item.text, wordLm.after) : 0);
          keep(item.node.word, score, ctc);
        }
      }
      if (item.node.kids.size > 0) expand(item);
    }
    return best;
  }
  function wordCore(word) {
    let cs = word.start;
    let ce = word.end;
    const letter = /\p{L}/u;
    while (cs < ce && !letter.test(word.text[cs])) cs++;
    while (ce > cs && !letter.test(word.text[ce - 1])) ce--;
    return { cs, ce };
  }
  function lmWord(lm, before, word, after) {
    let sum = 0;
    let history = before;
    for (const ch of word + after) {
      sum += Math.log(lm.prob(history, ch));
      history += ch;
    }
    return sum;
  }
  var REREAD_MARGIN = -1;
  function rereadOutOfList(line, alphabet, lm, alpha, text, list, margin = REREAD_MARGIN) {
    const C = alphabet.length + 1;
    const index = /* @__PURE__ */ new Map();
    alphabet.forEach((c, i) => index.set(c, i + 1));
    const toIds = (s) => {
      const ids2 = [];
      for (const ch of s) {
        const k = index.get(ch);
        if (k === void 0) return null;
        ids2.push(k);
      }
      return ids2;
    };
    const spell = (w) => index.has("’") ? w : w.replace(/’/g, "'");
    const ids = toIds(text);
    if (!ids || ids.length !== text.length || text.length === 0) return text;
    const pos = forceAlign(line.logp, line.frames, C, ids);
    if (!pos) return text;
    const swaps = [];
    const re = /\S+/g;
    let m;
    while (m = re.exec(text)) {
      const { cs, ce } = wordCore({ text, start: m.index, end: m.index + m[0].length });
      if (ce <= cs) continue;
      const core = text.slice(cs, ce);
      if (list.words.has(core.toLowerCase())) continue;
      const [s, e] = wordWindow(pos, cs, ce, text.length);
      const before = text.slice(0, cs);
      const after = ce < text.length ? text[ce] : "\n";
      let open = ctcScore(line.logp, C, s, e, ids.slice(cs, ce));
      if (lm) open += alpha * lmWord(lm, before, core, after);
      const upper = core.length > 1 && core === core.toUpperCase() && core !== core.toLowerCase();
      const variants = /* @__PURE__ */ new Set();
      for (const near of list.lexicon.near(core)) {
        const w = spell(near);
        variants.add(w);
        variants.add(w.charAt(0).toUpperCase() + w.slice(1));
        if (upper) variants.add(w.toUpperCase());
      }
      variants.delete(core);
      const entries = [];
      for (const v of variants) {
        const vi = toIds(v);
        if (vi) entries.push({ word: v, ids: vi });
      }
      if (entries.length === 0) continue;
      const context = lm && { lm, alpha, before, after };
      const top = bestWords(line.logp, C, s, e, entries, 1, context);
      if (top.length === 0) continue;
      if ((top[0].score - open) / core.length > margin) swaps.push({ cs, ce, word: top[0].word });
    }
    let out = text;
    for (const w of swaps.reverse()) out = out.slice(0, w.cs) + w.word + out.slice(w.ce);
    return out;
  }

  // finenotes/src/recognition/hwr/math-route.ts
  var MATH_ROUTE_SHARE = 0.5;
  var MATHS_MODEL_SYMBOLS = ["∑", "∫", "≤", "≥", "√", "π"];
  function mathShare(text) {
    let all = 0;
    let maths = 0;
    for (const c of text) {
      if (/\s/u.test(c)) continue;
      all++;
      if (MATH_SIGNS.has(c)) maths++;
    }
    return all === 0 ? 0 : maths / all;
  }
  function routesMaths(alphabet) {
    return MATHS_MODEL_SYMBOLS.every((s) => alphabet.includes(s));
  }
  function isMathsLine(greedy) {
    return mathShare(greedy) >= MATH_ROUTE_SHARE;
  }

  // finenotes/src/recognition/hwr/page-language.ts
  var PAGE_LANGUAGES = ["en", "nl", "de", "fr", "es", "pt", "it"];
  var WORDS = {
    en: "the and of to is in that it for with on are be this as by at or from not we you have an was if can when each every before after which there their will would should do no per",
    nl: "de het een en van voor met op niet dat zijn wordt ook maar naar bij aan om er je ik wat hoe deze die dit tot uit nog kan moet elke geen worden heeft wel dan",
    de: "der die das und ist nicht mit ein eine den dem des zu von auf fur sich auch es im wir sie bei nach wird oder wenn jede jeder vor aus sind werden kann noch",
    fr: "le la les des et est un une du dans pour que qui pas sur au avec ce se il nous vous sont par plus chaque avant ou mais leur cette entre",
    es: "el la los las es un una del en que por con para se no lo al como mas pero su cada antes esta este son entre sobre",
    pt: "os as da do das dos em um uma que para com nao se por mais na no cada antes esta sao ao pelo pela entre sobre",
    it: "il lo la gli le di del della che per con non un una sono nel alla al ogni prima questo questa piu si tra"
  };
  var INDEX = (() => {
    const out = /* @__PURE__ */ new Map();
    for (const lang of PAGE_LANGUAGES) {
      for (const w of WORDS[lang].split(" ")) out.set(w, [...out.get(w) ?? [], lang]);
    }
    return out;
  })();

  // finenotes/src/recognition/hwr/word-ink.ts
  function wordInk(logp, frames, alphabet, text, frameStroke, strokes) {
    const C = alphabet.length + 1;
    const index = /* @__PURE__ */ new Map();
    alphabet.forEach((c, i) => index.set(c, i + 1));
    const ids = [];
    const wordOf = [];
    let words = 0;
    let inWord = false;
    for (const ch of text) {
      const k = index.get(ch);
      if (k === void 0) return null;
      ids.push(k);
      const space = /\s/.test(ch);
      if (!space && !inWord) words++;
      inWord = !space;
      wordOf.push(space ? -1 : words - 1);
    }
    if (words === 0) return [];
    const pos = forceAlign(logp, frames, C, ids);
    if (!pos) return null;
    const frameWord = new Int32Array(frames).fill(-1);
    let from = -1;
    let fromWord = -1;
    for (let t = 0; t <= frames; t++) {
      const w = t < frames && pos[t] >= 0 ? wordOf[pos[t]] : -1;
      if (t < frames && w < 0) continue;
      if (fromWord < 0) frameWord.fill(w, 0, t);
      else if (t === frames || w === fromWord) frameWord.fill(fromWord, from, t);
      else {
        let cut = (from + t) / 2;
        let space = false;
        for (let u = from + 1; u < t && !space; u++) {
          if (pos[u] >= 0) {
            cut = u;
            space = true;
          }
        }
        for (let u = from; u < t; u++) {
          frameWord[u] = u < cut || u === cut && !space ? fromWord : u > cut ? w : -1;
        }
      }
      if (t < frames) frameWord[t] = w;
      from = t;
      fromWord = w;
    }
    const votes = Array.from({ length: strokes }, () => /* @__PURE__ */ new Map());
    for (let t = 0; t < frames; t++) {
      const s = frameStroke[t];
      const w = frameWord[t];
      if (s === void 0 || s < 0 || s >= strokes || w < 0) continue;
      votes[s].set(w, (votes[s].get(w) ?? 0) + 1);
    }
    const out = Array.from({ length: words }, () => []);
    let last = 0;
    for (let s = 0; s < strokes; s++) {
      let best = -1;
      let bestN = 0;
      for (const [w, n] of votes[s]) {
        if (n > bestN || n === bestN && w < best) {
          best = w;
          bestN = n;
        }
      }
      if (best < 0) best = last;
      out[best].push(s);
      last = best;
    }
    return out;
  }

  // finenotes/src/recognition/hwr/recognizer.ts
  var PAGE_WORD_WEIGHT = 1;
  var MATH_LM_SCALE = 0.5;
  var MATH_BIAS = {
    root: wordTrie(["ln", "log", "mod", "sin", "cos", "tan"]),
    weight: 1
  };
  function biasOf(options) {
    if (options.bias !== void 0) return options.bias;
    if (options.pageWordBias === false || !options.pageWords || options.pageWords.length === 0) {
      return null;
    }
    return {
      root: wordTrie(options.pageWords),
      weight: options.pageWordWeight ?? PAGE_WORD_WEIGHT
    };
  }
  function lineNetwork(bundle, strokes, options) {
    const now = options.now ?? (() => 0);
    const t0 = now();
    let line;
    let order = [];
    try {
      const points = lineFeatures(strokes, bundle.meta.features.heightsPerSecond, {
        lateStrokes: options.lateStrokes !== false
      });
      line = networkFrames(
        bundle.meta.input,
        bundle.net.inputs,
        points.features,
        points.frames,
        points.frameStroke
      );
      if (options.chars || options.wordInk) order = points.strokes.map((s) => strokes.indexOf(s));
    } catch (error) {
      if (!(error instanceof LineTooLongError)) throw error;
      const timings = { features: now() - t0, network: 0, greedy: 0, beam: 0 };
      return { logp: null, frames: 0, frameStroke: null, order, greedy: null, timings, done: 0 };
    }
    const { features, frames } = line;
    const t1 = now();
    const logp = forward(bundle.net, features, frames);
    const t2 = now();
    const greedy = greedyDecode(logp, frames, bundle.meta.alphabet);
    const t3 = now();
    return {
      logp,
      frames,
      frameStroke: line.frameStroke,
      order,
      greedy,
      timings: { features: t1 - t0, network: t2 - t1, greedy: t3 - t2, beam: 0 },
      done: t3
    };
  }
  function decodeLine(bundle, net, options, start = net.done) {
    const now = options.now ?? (() => 0);
    const { logp, frames, greedy, order } = net;
    if (!logp || !greedy)
      return { greedy: "", text: "", confidence: 0, frames: 0, timings: net.timings };
    const t3 = start;
    const alphabet = bundle.meta.alphabet;
    const lm = options.useLm === false ? null : options.lm ?? bundle.lm;
    const decoder = { ...bundle.meta.decoder, ...options.beam };
    const routed = options.math === void 0 && options.mathRoute !== false && lm !== null && lm === bundle.lm && routesMaths(alphabet) && isMathsLine(greedy.text);
    const math = options.math === true || routed;
    let text = greedy.text;
    const read = math && lm ? mathLogp(logp, frames, alphabet) : logp;
    if (lm) {
      text = math ? beamDecode(
        read,
        frames,
        alphabet,
        lm,
        { ...decoder, alpha: decoder.alpha * MATH_LM_SCALE },
        routed ? void 0 : MATH_BIAS
      ) : beamDecode(logp, frames, alphabet, lm, decoder, biasOf(options));
    }
    let asWritten;
    if (lm && !math && options.reread !== false && options.rereadList) {
      const margin = options.rereadMargin ?? REREAD_MARGIN;
      const before = text;
      text = rereadOutOfList(
        { logp, frames },
        alphabet,
        lm,
        decoder.alpha,
        text,
        options.rereadList,
        margin
      );
      if (text !== before) asWritten = before;
    }
    const t4 = now();
    let wordStrokes = null;
    if (options.wordInk && net.frameStroke) {
      const found = wordInk(read, frames, alphabet, text, net.frameStroke, order.length);
      wordStrokes = found && found.map((word) => word.map((s) => order[s]).sort((a, b) => a - b));
    }
    return {
      greedy: greedy.text,
      text,
      confidence: greedy.confidence,
      frames,
      timings: { ...net.timings, beam: t4 - t3 },
      ...options.chars && net.frameStroke ? {
        chars: charReadings(
          logp,
          frames,
          alphabet,
          greedy.text,
          greedy.spans,
          net.frameStroke,
          order
        )
      } : {},
      ...wordStrokes ? { wordStrokes } : {},
      ...asWritten !== void 0 ? { asWritten } : {}
    };
  }
  function readLine(bundle, strokes, options = {}) {
    const net = lineNetwork(bundle, strokes, options);
    if (net.logp) options.logp?.(0, net.logp, net.frames);
    return decodeLine(bundle, net, options);
  }

  // finenotes/src/recognition/hwr/train.ts
  function dequantise2(q, scale, n) {
    const out = new Float32Array(q.length);
    for (let r = 0; r < scale.length; r++) {
      const s = scale[r];
      for (let j = 0; j < n; j++) out[r * n + j] = q[r * n + j] * s;
    }
    return out;
  }
  function trainNetFrom(net) {
    const H = net.hidden;
    const dir = (d) => ({
      inputs: d.inputs,
      wih: dequantise2(d.wih, d.wihScale, d.inputs),
      whh: dequantise2(d.whh, d.whhScale, H),
      bias: Float32Array.from(d.bias)
    });
    return {
      inputs: net.inputs,
      hidden: H,
      classes: net.classes,
      mean: net.mean ? Float32Array.from(net.mean) : null,
      std: net.std ? Float32Array.from(net.std) : null,
      layers: net.layers.map(([f, b]) => [dir(f), dir(b)]),
      out: dequantise2(net.out, net.outScale, 2 * H),
      outBias: Float32Array.from(net.outBias)
    };
  }
  function quantiseRows(w, n) {
    const rows = w.length / n;
    const q = new Int8Array(w.length);
    const scale = new Float32Array(rows);
    for (let r = 0; r < rows; r++) {
      let max = 0;
      for (let j = 0; j < n; j++) max = Math.max(max, Math.abs(w[r * n + j]));
      const s = Math.fround(Math.fround(max / 127) + 1e-12);
      scale[r] = s;
      for (let j = 0; j < n; j++) {
        q[r * n + j] = Math.max(-127, Math.min(127, Math.round(w[r * n + j] / s)));
      }
    }
    return { q, scale };
  }
  function netWeightsFrom(net) {
    const H = net.hidden;
    const dir = (d) => {
      const ih = quantiseRows(d.wih, d.inputs);
      const hh = quantiseRows(d.whh, H);
      return {
        inputs: d.inputs,
        wih: ih.q,
        wihScale: ih.scale,
        whh: hh.q,
        whhScale: hh.scale,
        bias: Float32Array.from(d.bias)
      };
    };
    const out = quantiseRows(net.out, 2 * H);
    return {
      inputs: net.inputs,
      hidden: H,
      classes: net.classes,
      mean: net.mean ? Float32Array.from(net.mean) : null,
      std: net.std ? Float32Array.from(net.std) : null,
      layers: net.layers.map(([f, b]) => [dir(f), dir(b)]),
      out: out.q,
      outScale: out.scale,
      outBias: Float32Array.from(net.outBias)
    };
  }
  function zerosLike(net) {
    const z = (a) => new Float32Array(a.length);
    return {
      ...net,
      layers: net.layers.map(([f, b]) => [
        { inputs: f.inputs, wih: z(f.wih), whh: z(f.whh), bias: z(f.bias) },
        { inputs: b.inputs, wih: z(b.wih), whh: z(b.whh), bias: z(b.bias) }
      ]),
      out: z(net.out),
      outBias: z(net.outBias)
    };
  }
  function arrays(net) {
    const out = [];
    for (const dirs of net.layers) for (const d of dirs) out.push(d.wih, d.whh, d.bias);
    out.push(net.out, net.outBias);
    return out;
  }
  function isBias(net, i) {
    const lstm = net.layers.length * 2 * 3;
    return i < lstm && i % 3 === 2;
  }
  var sigmoid2 = (x) => 1 / (1 + Math.exp(-x));
  function runDirection(d, x, frames, reverse, H) {
    const n = d.inputs;
    const G = 4 * H;
    const run = {
      i: new Float64Array(frames * H),
      f: new Float64Array(frames * H),
      g: new Float64Array(frames * H),
      o: new Float64Array(frames * H),
      c: new Float64Array(frames * H),
      tanhC: new Float64Array(frames * H),
      h: new Float64Array(frames * H)
    };
    const z = new Float64Array(G);
    let prev = -1;
    for (let step = 0; step < frames; step++) {
      const t = reverse ? frames - 1 - step : step;
      for (let r = 0; r < G; r++) {
        let a = d.bias[r];
        const wo = r * n;
        for (let j = 0; j < n; j++) a += d.wih[wo + j] * x[t * n + j];
        if (prev >= 0) {
          const ho = r * H;
          for (let j = 0; j < H; j++) a += d.whh[ho + j] * run.h[prev * H + j];
        }
        z[r] = a;
      }
      for (let u = 0; u < H; u++) {
        const at = t * H + u;
        const ig = sigmoid2(z[u]);
        const fg = sigmoid2(z[H + u]);
        const gg = Math.tanh(z[2 * H + u]);
        const og = sigmoid2(z[3 * H + u]);
        const cPrev = prev >= 0 ? run.c[prev * H + u] : 0;
        const c = fg * cPrev + ig * gg;
        const tc = Math.tanh(c);
        run.i[at] = ig;
        run.f[at] = fg;
        run.g[at] = gg;
        run.o[at] = og;
        run.c[at] = c;
        run.tanhC[at] = tc;
        run.h[at] = og * tc;
      }
      prev = t;
    }
    return run;
  }
  function forward2(net, line, options) {
    const { frames } = line;
    const H = net.hidden;
    const n0 = net.inputs;
    let x = new Float32Array(frames * n0);
    for (let t = 0; t < frames; t++) {
      for (let j = 0; j < n0; j++) {
        const v = line.features[t * n0 + j];
        x[t * n0 + j] = net.mean && net.std ? Math.fround(v - net.mean[j]) / net.std[j] : v;
      }
    }
    const inputs = [];
    const masks = [];
    const dirs = [];
    net.layers.forEach(([fd, bd], l) => {
      let mask = null;
      if (l > 0 && options.dropout > 0) {
        const keep = 1 / (1 - options.dropout);
        mask = new Float32Array(x.length);
        for (let k = 0; k < x.length; k++) {
          mask[k] = options.random() < options.dropout ? 0 : keep;
          x[k] *= mask[k];
        }
      }
      inputs.push(x);
      masks.push(mask);
      const fr = runDirection(fd, x, frames, false, H);
      const br2 = runDirection(bd, x, frames, true, H);
      dirs.push([fr, br2]);
      const y = new Float32Array(frames * 2 * H);
      for (let t = 0; t < frames; t++) {
        for (let u = 0; u < H; u++) {
          y[t * 2 * H + u] = fr.h[t * H + u];
          y[t * 2 * H + H + u] = br2.h[t * H + u];
        }
      }
      x = y;
    });
    const C = net.classes;
    const n = 2 * H;
    const logp = new Float64Array(frames * C);
    const logits = new Float64Array(C);
    for (let t = 0; t < frames; t++) {
      let max = -Infinity;
      for (let k = 0; k < C; k++) {
        let a = net.outBias[k];
        for (let j = 0; j < n; j++) a += net.out[k * n + j] * x[t * n + j];
        logits[k] = a;
        if (a > max) max = a;
      }
      let sum = 0;
      for (let k = 0; k < C; k++) sum += Math.exp(logits[k] - max);
      const lse3 = max + Math.log(sum);
      for (let k = 0; k < C; k++) logp[t * C + k] = logits[k] - lse3;
    }
    return { frames, inputs, masks, dirs, top: x, logp };
  }
  function logAdd(a, b) {
    if (a === -Infinity) return b;
    if (b === -Infinity) return a;
    return a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b));
  }
  function ctcLossGrad(logp, frames, C, target) {
    const S = 2 * target.length + 1;
    const label = (s) => s % 2 === 0 ? 0 : target[s - 1 >> 1];
    const alpha = new Float64Array(frames * S).fill(-Infinity);
    const beta = new Float64Array(frames * S).fill(-Infinity);
    const skip = (s) => s >= 2 && label(s) !== 0 && label(s) !== label(s - 2);
    alpha[0] = logp[0];
    if (S > 1) alpha[1] = logp[label(1)];
    for (let t = 1; t < frames; t++) {
      for (let s = 0; s < S; s++) {
        let a = alpha[(t - 1) * S + s];
        if (s >= 1) a = logAdd(a, alpha[(t - 1) * S + s - 1]);
        if (skip(s)) a = logAdd(a, alpha[(t - 1) * S + s - 2]);
        alpha[t * S + s] = a === -Infinity ? a : a + logp[t * C + label(s)];
      }
    }
    const last = frames - 1;
    beta[last * S + S - 1] = 0;
    if (S > 1) beta[last * S + S - 2] = 0;
    for (let t = last - 1; t >= 0; t--) {
      for (let s = 0; s < S; s++) {
        const next = (s2) => beta[(t + 1) * S + s2] + logp[(t + 1) * C + label(s2)];
        let b = next(s);
        if (s + 1 < S) b = logAdd(b, next(s + 1));
        if (s + 2 < S && skip(s + 2)) b = logAdd(b, next(s + 2));
        beta[t * S + s] = b;
      }
    }
    let logProb = alpha[last * S + S - 1];
    if (S > 1) logProb = logAdd(logProb, alpha[last * S + S - 2]);
    if (logProb === -Infinity) return { loss: Infinity, grad: null };
    const grad = new Float64Array(frames * C);
    for (let t = 0; t < frames; t++) {
      for (let k = 0; k < C; k++) grad[t * C + k] = Math.exp(logp[t * C + k]);
      for (let s = 0; s < S; s++) {
        const occ = alpha[t * S + s] + beta[t * S + s] - logProb;
        if (occ > -700) grad[t * C + label(s)] -= Math.exp(occ);
      }
    }
    return { loss: -logProb, grad };
  }
  function backwardDirection(d, g, run, x, dH, dX, frames, reverse, H) {
    const n = d.inputs;
    const G = 4 * H;
    const dz = new Float64Array(G);
    let dhNext = new Float64Array(H);
    let dcNext = new Float64Array(H);
    for (let step = frames - 1; step >= 0; step--) {
      const t = reverse ? frames - 1 - step : step;
      const prevT = step > 0 ? reverse ? t + 1 : t - 1 : -1;
      const dhPrev = new Float64Array(H);
      const dcPrev = new Float64Array(H);
      for (let u = 0; u < H; u++) {
        const at = t * H + u;
        const dh = dH[at] + dhNext[u];
        const o = run.o[at];
        const tc = run.tanhC[at];
        const dc = dh * o * (1 - tc * tc) + dcNext[u];
        const i = run.i[at];
        const f = run.f[at];
        const gg = run.g[at];
        const cPrev = prevT >= 0 ? run.c[prevT * H + u] : 0;
        dz[u] = dc * gg * i * (1 - i);
        dz[H + u] = dc * cPrev * f * (1 - f);
        dz[2 * H + u] = dc * i * (1 - gg * gg);
        dz[3 * H + u] = dh * tc * o * (1 - o);
        dcPrev[u] = dc * f;
      }
      for (let r = 0; r < G; r++) {
        const v = dz[r];
        if (v === 0) continue;
        g.bias[r] += v;
        const wo = r * n;
        for (let j = 0; j < n; j++) {
          g.wih[wo + j] += v * x[t * n + j];
          dX[t * n + j] += d.wih[wo + j] * v;
        }
        if (prevT >= 0) {
          const ho = r * H;
          for (let j = 0; j < H; j++) {
            g.whh[ho + j] += v * run.h[prevT * H + j];
            dhPrev[j] += d.whh[ho + j] * v;
          }
        }
      }
      dhNext = dhPrev;
      dcNext = dcPrev;
    }
  }
  function lineLossGrad(net, line, grads, weight, options) {
    const run = forward2(net, line, options);
    const C = net.classes;
    const { loss, grad } = ctcLossGrad(run.logp, run.frames, C, line.target);
    if (!grad || !Number.isFinite(loss)) return 0;
    const scale = weight / line.target.length;
    const frames = run.frames;
    const H = net.hidden;
    const n = 2 * H;
    let dY = new Float64Array(frames * n);
    for (let t = 0; t < frames; t++) {
      for (let k = 0; k < C; k++) {
        const v = grad[t * C + k] * scale;
        if (v === 0) continue;
        grads.outBias[k] += v;
        const wo = k * n;
        for (let j = 0; j < n; j++) {
          grads.out[wo + j] += v * run.top[t * n + j];
          dY[t * n + j] += net.out[wo + j] * v;
        }
      }
    }
    for (let l = net.layers.length - 1; l >= 0; l--) {
      const [fd, bd] = net.layers[l];
      const [fg, bg] = grads.layers[l];
      const [fr, br2] = run.dirs[l];
      const x = run.inputs[l];
      const dHf = new Float64Array(frames * H);
      const dHb = new Float64Array(frames * H);
      for (let t = 0; t < frames; t++) {
        for (let u = 0; u < H; u++) {
          dHf[t * H + u] = dY[t * n + u];
          dHb[t * H + u] = dY[t * n + H + u];
        }
      }
      const dX = new Float64Array(frames * fd.inputs);
      backwardDirection(fd, fg, fr, x, dHf, dX, frames, false, H);
      backwardDirection(bd, bg, br2, x, dHb, dX, frames, true, H);
      const mask = run.masks[l];
      if (mask) for (let k = 0; k < dX.length; k++) dX[k] *= mask[k];
      dY = dX;
    }
    return loss * scale;
  }
  function clipGrads(net, grads, max) {
    let sq = 0;
    arrays(grads).forEach((a, i) => {
      const twice = isBias(net, i) ? 2 : 1;
      for (const v of a) sq += twice * v * v;
    });
    const norm = Math.sqrt(sq);
    const factor = max / (norm + 1e-6);
    if (factor < 1) for (const a of arrays(grads)) for (let k = 0; k < a.length; k++) a[k] *= factor;
    return norm;
  }
  function adamState(net) {
    return { m: zerosLike(net), v: zerosLike(net), step: 0 };
  }
  function adamStep(net, grads, state, lr, beta1 = 0.9, beta2 = 0.999, eps = 1e-8) {
    state.step += 1;
    const bc1 = 1 - beta1 ** state.step;
    const bc2 = 1 - beta2 ** state.step;
    const ps = arrays(net);
    const gs = arrays(grads);
    const ms = arrays(state.m);
    const vs = arrays(state.v);
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const g = gs[i];
      const m = ms[i];
      const v = vs[i];
      const times = isBias(net, i) ? 2 : 1;
      for (let k = 0; k < p.length; k++) {
        m[k] = beta1 * m[k] + (1 - beta1) * g[k];
        v[k] = beta2 * v[k] + (1 - beta2) * g[k] * g[k];
        const denom = Math.sqrt(v[k]) / Math.sqrt(bc2) + eps;
        p[k] -= times * (lr / bc1) * (m[k] / denom);
      }
    }
  }
  function trainStep(net, state, batch, options) {
    const grads = zerosLike(net);
    let loss = 0;
    for (const line of batch) loss += lineLossGrad(net, line, grads, 1 / batch.length, options);
    clipGrads(net, grads, options.clip);
    adamStep(net, grads, state, options.lr);
    return loss;
  }

  // finenotes/src/recognition/hwr/train-engine.ts
  var sigmoid3 = (x) => 1 / (1 + Math.exp(-x));
  var TrainEngine = class _TrainEngine {
    constructor(net, maxFrames) {
      __publicField(this, "kernel");
      __publicField(this, "H");
      __publicField(this, "G");
      __publicField(this, "C");
      /** Classes rounded up to the kernel's four rows. */
      __publicField(this, "Cp");
      __publicField(this, "layers");
      __publicField(this, "inputs");
      __publicField(this, "params");
      __publicField(this, "grads");
      /** Scratch for one line, sized for `maxFrames` (float offsets). */
      __publicField(this, "scratch");
      __publicField(this, "maxFrames");
      /** The network's arrays, as views on the kernel's memory. */
      __publicField(this, "net");
      __publicField(this, "gradNet");
      __publicField(this, "adam");
      const H = net.hidden;
      const G = 4 * H;
      this.H = H;
      this.G = G;
      this.C = net.classes;
      this.Cp = Math.ceil(net.classes / 4) * 4;
      this.layers = net.layers.length;
      this.inputs = net.inputs;
      this.maxFrames = maxFrames;
      let at = 0;
      const layout = () => {
        const dirs = [];
        for (const pair of net.layers) {
          for (const d of pair) {
            const wih = at;
            at += G * d.inputs;
            const whh = at;
            at += G * H;
            const bias = at;
            at += G;
            dirs.push({ inputs: d.inputs, wih, whh, bias });
          }
        }
        const out = at;
        at += this.Cp * 2 * H;
        const outBias = at;
        at += this.Cp;
        return { dirs, out, outBias };
      };
      this.params = layout();
      this.grads = layout();
      this.scratch = at;
      const kernel = simdKernel((at + this.scratchFloats()) * 4);
      if (!kernel) throw new Error("no SIMD");
      this.kernel = kernel;
      const f = this.f32();
      net.layers.forEach(
        (pair, l) => pair.forEach((d, k) => {
          const p = this.params.dirs[l * 2 + k];
          f.set(d.wih, p.wih);
          f.set(d.whh, p.whh);
          f.set(d.bias, p.bias);
        })
      );
      f.set(net.out, this.params.out);
      f.set(net.outBias, this.params.outBias);
      this.net = this.view(this.params, net);
      this.gradNet = this.view(this.grads, net);
      this.adam = adamState(this.net);
    }
    /**
     * An engine for `net`, with room for lines of up to `maxFrames` frames;
     * null where WebAssembly SIMD cannot run it (the caller trains with
     * train.ts instead).
     */
    static create(net, maxFrames) {
      const H = net.hidden;
      if (H % 4 !== 0 || net.inputs % 4 !== 0) return null;
      const engine = new _TrainEngine(net, maxFrames);
      return engine.kernel ? engine : null;
    }
    /** How many floats one line's scratch needs. */
    scratchFloats() {
      const T = this.maxFrames;
      const { H, G, Cp } = this;
      const In = Math.max(this.inputs, 2 * H);
      const perLayer = 2 * T * In + 2 * (T * G + 7 * T * H);
      return this.layers * perLayer + 3 * T * Cp + G * T + 3 * T * In + 2 * G + 64;
    }
    f32() {
      return new Float32Array(this.kernel.memory.buffer);
    }
    /** A TrainNet whose arrays are views on the kernel's memory. */
    view(at, like) {
      const f = this.f32();
      const { G, H } = this;
      const dir = (d) => ({
        inputs: d.inputs,
        wih: f.subarray(d.wih, d.wih + G * d.inputs),
        whh: f.subarray(d.whh, d.whh + G * H),
        bias: f.subarray(d.bias, d.bias + G)
      });
      return {
        inputs: like.inputs,
        hidden: H,
        classes: like.classes,
        mean: like.mean,
        std: like.std,
        layers: like.layers.map((_, l) => [dir(at.dirs[l * 2]), dir(at.dirs[l * 2 + 1])]),
        out: f.subarray(at.out, at.out + this.C * 2 * H),
        outBias: f.subarray(at.outBias, at.outBias + this.C)
      };
    }
    /** A copy of the network as it is now, outside the kernel. */
    snapshot() {
      const copy = (a) => Float32Array.from(a);
      const n = this.net;
      return {
        ...n,
        layers: n.layers.map(([f, b]) => [
          { inputs: f.inputs, wih: copy(f.wih), whh: copy(f.whh), bias: copy(f.bias) },
          { inputs: b.inputs, wih: copy(b.wih), whh: copy(b.whh), bias: copy(b.bias) }
        ]),
        out: copy(n.out),
        outBias: copy(n.outBias)
      };
    }
    /** One step on a batch: mean loss, clipped, Adam. Returns the mean loss. */
    step(batch, options) {
      this.f32().fill(0, this.grads.dirs[0].wih, this.scratch);
      let loss = 0;
      for (const line of batch) loss += this.lineLossGrad(line, 1 / batch.length, options);
      clipGrads(this.net, this.gradNet, options.clip);
      adamStep(this.net, this.gradNet, this.adam, options.lr);
      return loss;
    }
    /** The gradient this engine holds now (for tests). */
    gradients() {
      return this.gradNet;
    }
    /** Zero the gradient (for tests that call `lineLossGrad` alone). */
    zeroGrads() {
      this.f32().fill(0, this.grads.dirs[0].wih, this.scratch);
    }
    /**
     * One line's loss (divided by its label's length), its gradient added in
     * with weight `weight`. A line longer than the engine's room is skipped.
     */
    lineLossGrad(line, weight, options) {
      const T = line.frames;
      if (T > this.maxFrames || T === 0) return 0;
      const { H, G, C, Cp, kernel } = this;
      const f = this.f32();
      const In0 = this.inputs;
      const InMax = Math.max(In0, 2 * H);
      let at = this.scratch;
      const take = (n) => {
        const p = at;
        at += n;
        return p;
      };
      const layerIn = [];
      const layerMask = [];
      const dirZ = [];
      const dirGates = [];
      for (let l = 0; l < this.layers; l++) {
        layerIn.push(take(T * InMax));
        layerMask.push(take(T * InMax));
        dirZ.push([take(T * G), take(T * G)]);
        dirGates.push(
          [0, 1].map(() => ({
            i: take(T * H),
            f: take(T * H),
            g: take(T * H),
            o: take(T * H),
            c: take(T * H),
            tc: take(T * H),
            h: take(T * H)
          }))
        );
      }
      const logits = take(T * Cp);
      const dL = take(T * Cp);
      const dLT = take(Cp * T);
      const dZT = take(G * T);
      const dTop = take(T * InMax);
      const dXb = take(T * InMax);
      const dz = take(G);
      const dhPrev = take(H);
      const bytes = (p) => p * 4;
      const { mean, std } = this.net;
      const x0 = layerIn[0];
      for (let t = 0; t < T; t++) {
        for (let j = 0; j < In0; j++) {
          const v = line.features[t * In0 + j];
          f[x0 + t * In0 + j] = mean && std ? Math.fround(v - mean[j]) / std[j] : v;
        }
      }
      let prevOut = -1;
      for (let l = 0; l < this.layers; l++) {
        const In = l === 0 ? In0 : 2 * H;
        const x = layerIn[l];
        if (l > 0) {
          const mask = layerMask[l];
          const keep = 1 / (1 - options.dropout);
          for (let k = 0; k < T * In; k++) {
            let m = 1;
            if (options.dropout > 0) m = options.random() < options.dropout ? 0 : keep;
            f[mask + k] = m;
            f[x + k] = f[prevOut + k] * m;
          }
        }
        const out = l + 1 < this.layers ? layerIn[l + 1] : take(T * 2 * H);
        for (let d = 0; d < 2; d++) {
          const p = this.params.dirs[l * 2 + d];
          const z = dirZ[l][d];
          const gs = dirGates[l][d];
          for (let t = 0; t < T; t++) {
            kernel.affine(bytes(p.wih), In, bytes(x + t * In), bytes(p.bias), bytes(z + t * G), G);
          }
          let prev = -1;
          for (let step = 0; step < T; step++) {
            const t = d === 0 ? step : T - 1 - step;
            const zt = z + t * G;
            if (prev >= 0) {
              kernel.affine(bytes(p.whh), H, bytes(gs.h + prev * H), bytes(zt), bytes(zt), G);
            }
            for (let u = 0; u < H; u++) {
              const k = t * H + u;
              const ig = sigmoid3(f[zt + u]);
              const fg = sigmoid3(f[zt + H + u]);
              const gg = Math.tanh(f[zt + 2 * H + u]);
              const og = sigmoid3(f[zt + 3 * H + u]);
              const cPrev = prev >= 0 ? f[gs.c + prev * H + u] : 0;
              const c = fg * cPrev + ig * gg;
              const tc = Math.tanh(c);
              f[gs.i + k] = ig;
              f[gs.f + k] = fg;
              f[gs.g + k] = gg;
              f[gs.o + k] = og;
              f[gs.c + k] = c;
              f[gs.tc + k] = tc;
              const h = og * tc;
              f[gs.h + k] = h;
              f[out + t * 2 * H + d * H + u] = h;
            }
            prev = t;
          }
        }
        prevOut = out;
      }
      const top = prevOut;
      const logp = new Float64Array(T * C);
      for (let t = 0; t < T; t++) {
        kernel.affine(
          bytes(this.params.out),
          2 * H,
          bytes(top + t * 2 * H),
          bytes(this.params.outBias),
          bytes(logits + t * Cp),
          Cp
        );
        let max = -Infinity;
        for (let k = 0; k < C; k++) max = Math.max(max, f[logits + t * Cp + k]);
        let sum = 0;
        for (let k = 0; k < C; k++) sum += Math.exp(f[logits + t * Cp + k] - max);
        const lse3 = max + Math.log(sum);
        for (let k = 0; k < C; k++) logp[t * C + k] = f[logits + t * Cp + k] - lse3;
      }
      const { loss, grad } = ctcLossGrad(logp, T, C, line.target);
      if (!grad || !Number.isFinite(loss)) return 0;
      const scale = weight / line.target.length;
      f.fill(0, dL, dL + T * Cp);
      for (let t = 0; t < T; t++) {
        for (let k = 0; k < C; k++) {
          const v = grad[t * C + k] * scale;
          f[dL + t * Cp + k] = v;
          f[dLT + k * T + t] = v;
          f[this.grads.outBias + k] += v;
        }
      }
      for (let k = C; k < Cp; k++) f.fill(0, dLT + k * T, dLT + (k + 1) * T);
      for (let k = 0; k < C; k++) {
        kernel.axpy(
          bytes(this.grads.out + k * 2 * H),
          0,
          bytes(top),
          2 * H * 4,
          bytes(dLT + k * T),
          T,
          2 * H
        );
      }
      f.fill(0, dTop, dTop + T * 2 * H);
      for (let t = 0; t < T; t++) {
        kernel.axpy(
          bytes(dTop + t * 2 * H),
          0,
          bytes(this.params.out),
          2 * H * 4,
          bytes(dL + t * Cp),
          C,
          2 * H
        );
      }
      let dY = dTop;
      for (let l = this.layers - 1; l >= 0; l--) {
        const In = l === 0 ? In0 : 2 * H;
        const x = layerIn[l];
        const dX = dY === dTop ? dXb : dTop;
        f.fill(0, dX, dX + T * In);
        for (let d = 0; d < 2; d++) {
          const p = this.params.dirs[l * 2 + d];
          const g = this.grads.dirs[l * 2 + d];
          const gs = dirGates[l][d];
          const dhNext = new Float64Array(H);
          const dcNext = new Float64Array(H);
          for (let step = T - 1; step >= 0; step--) {
            const t = d === 0 ? step : T - 1 - step;
            const prevT = step > 0 ? d === 0 ? t - 1 : t + 1 : -1;
            for (let u = 0; u < H; u++) {
              const k = t * H + u;
              const dh = f[dY + t * 2 * H + d * H + u] + dhNext[u];
              const o = f[gs.o + k];
              const tc = f[gs.tc + k];
              const dc = dh * o * (1 - tc * tc) + dcNext[u];
              const i = f[gs.i + k];
              const fg = f[gs.f + k];
              const gg = f[gs.g + k];
              const cPrev = prevT >= 0 ? f[gs.c + prevT * H + u] : 0;
              const zi = dc * gg * i * (1 - i);
              const zf = dc * cPrev * fg * (1 - fg);
              const zg = dc * i * (1 - gg * gg);
              const zo = dh * tc * o * (1 - o);
              f[dz + u] = zi;
              f[dz + H + u] = zf;
              f[dz + 2 * H + u] = zg;
              f[dz + 3 * H + u] = zo;
              f[dZT + u * T + t] = zi;
              f[dZT + (H + u) * T + t] = zf;
              f[dZT + (2 * H + u) * T + t] = zg;
              f[dZT + (3 * H + u) * T + t] = zo;
              dcNext[u] = dc * fg;
            }
            kernel.axpy(bytes(dX + t * In), 0, bytes(p.wih), In * 4, bytes(dz), G, In);
            if (prevT >= 0) {
              f.fill(0, dhPrev, dhPrev + H);
              kernel.axpy(bytes(dhPrev), 0, bytes(p.whh), H * 4, bytes(dz), G, H);
              for (let u = 0; u < H; u++) dhNext[u] = f[dhPrev + u];
            } else {
              dhNext.fill(0);
            }
          }
          for (let r = 0; r < G; r++) {
            const row = dZT + r * T;
            let sum = 0;
            for (let t = 0; t < T; t++) sum += f[row + t];
            f[g.bias + r] += sum;
            kernel.axpy(bytes(g.wih + r * In), 0, bytes(x), In * 4, bytes(row), T, In);
            if (T > 1) {
              if (d === 0)
                kernel.axpy(bytes(g.whh + r * H), 0, bytes(gs.h), H * 4, bytes(row + 1), T - 1, H);
              else kernel.axpy(bytes(g.whh + r * H), 0, bytes(gs.h + H), H * 4, bytes(row), T - 1, H);
            }
          }
        }
        if (l > 0 && options.dropout > 0) {
          const mask = layerMask[l];
          for (let k = 0; k < T * In; k++) f[dX + k] *= f[mask + k];
        }
        dY = dX;
      }
      return loss * scale;
    }
  };

  // finenotes/src/recognition/hwr/tune.ts
  var TUNE_MAX_FRAMES = 1e3;
  var TUNE_MAX_CURVES = 400;
  var ROOMY_DEVICE_GB = 8;
  function tuneRoom(longest, deviceMemory) {
    const roomy = deviceMemory !== void 0 && deviceMemory >= ROOMY_DEVICE_GB;
    return Math.ceil(longest * (roomy ? 2.5 : 1.3)) + 16;
  }
  var TUNE_DEFAULTS = {
    steps: 100,
    batch: 8,
    lr: 3e-4,
    clip: 5,
    dropout: 0.25,
    seed: 1
  };
  function seededRandom(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function normal(random) {
    const u = Math.max(random(), 1e-12);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
  }
  function encodeLabel(text, alphabet) {
    const index = new Map(alphabet.map((c, i) => [c, i + 1]));
    const out = [];
    for (const ch of text) {
      const k = index.get(ch);
      if (k === void 0) return null;
      out.push(k);
    }
    return out.length > 0 ? out : null;
  }
  function augmentStrokes(strokes, random) {
    const uniform = (lo, hi) => lo + (hi - lo) * random();
    const sx = uniform(0.85, 1.15);
    const sy = sx * uniform(0.9, 1.1);
    const shear = uniform(-0.25, 0.25);
    const rot = uniform(-3, 3) * Math.PI / 180;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    return strokes.map((stroke) => {
      const pts = Array.from(stroke.pts);
      for (let i = 0; i + 1 < pts.length; i += 3) {
        const y = pts[i + 1] * sy;
        const x = pts[i] * sx - shear * y;
        pts[i] = c * x - s * y + normal(random) * 0.25;
        pts[i + 1] = s * x + c * y + normal(random) * 0.25;
      }
      return { pts, t0: stroke.t0 };
    });
  }
  function augmentFeatures(features, frames, random) {
    const th = normal(random) * 0.05;
    const sh = (random() - 0.5) * 0.5;
    const sx = 1 + (random() - 0.5) * 0.3;
    const sy = sx * (1 + (random() - 0.5) * 0.2);
    const c = Math.cos(th);
    const s = Math.sin(th);
    const m00 = c * sx;
    const m01 = (c * sh - s) * sy;
    const m10 = s * sx;
    const m11 = (s * sh + c) * sy;
    const speed = Math.exp((random() - 0.5) * 0.7);
    for (let t = 0; t < frames; t++) {
      const x = features[t * 4];
      const y = features[t * 4 + 1];
      features[t * 4] = m00 * x + m01 * y;
      features[t * 4 + 1] = m10 * x + m11 * y;
      features[t * 4 + 2] *= speed;
    }
  }
  function prepareLine(line, alphabet, random, augment, model2) {
    const target = encodeLabel(line.text, alphabet);
    if (!target || line.strokes.length === 0) return null;
    try {
      const strokes = augment ? augmentStrokes(line.strokes, random) : line.strokes;
      const speed = augment ? 3.5 + 4 * random() : void 0;
      const { features, frames } = lineFeatures(strokes, speed);
      if (augment) augmentFeatures(features, frames, random);
      if (model2?.input)
        return { ...networkInput(model2.input, model2.inputs, features, frames), target };
      return { features, frames, target };
    } catch {
      return null;
    }
  }
  function editDistance(a, b) {
    const x = Array.from(a);
    const y = Array.from(b);
    let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
    for (let i = 1; i <= x.length; i++) {
      const cur = [i];
      for (let j = 1; j <= y.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[y.length];
  }
  function scoreLines(bundle, lines) {
    let errors = 0;
    let chars = 0;
    for (const line of lines) {
      let text = "";
      try {
        text = readLine(bundle, line.strokes, { mathRoute: false, math: false, reread: false, pageWordBias: false }).text;
      } catch {
        text = "";
      }
      errors += editDistance(text, line.text);
      chars += Array.from(line.text).length;
    }
    return { errors, chars };
  }
  function splitHoldout(lines) {
    const train = [];
    const holdout = [];
    lines.forEach((line, i) => (i % 5 === 4 ? holdout : train).push(line));
    if (holdout.length === 0 && train.length >= 2) holdout.push(train.pop());
    return { train, holdout };
  }
  function trainSteps(start, train, room, o, random, onStep, prepare) {
    const { engine, fallback } = makeTrainer(start, room);
    for (let step = 1; step <= o.steps; step++) {
      const pool = [...train];
      const batch = [];
      while (batch.length < Math.min(o.batch, train.length) && pool.length > 0) {
        const pick = pool.splice(Math.floor(random() * pool.length), 1)[0];
        const prepared = prepare(pick);
        if (prepared) batch.push(prepared);
      }
      const stepOptions = { dropout: o.dropout, random, lr: o.lr, clip: o.clip };
      const loss = engine ? engine.step(batch, stepOptions) : trainStep(fallback.net, fallback.adam, batch, stepOptions);
      if (onStep(step, loss) === false) return null;
    }
    return netWeightsFrom(engine ? engine.snapshot() : fallback.net);
  }
  function makeTrainer(start, room) {
    const net = trainNetFrom(start);
    const engine = TrainEngine.create(net, room);
    return { engine, fallback: engine ? null : { net, adam: adamState(net) } };
  }
  function rivalOf(bytes, alphabet) {
    try {
      const rival = parseBundle(bytes);
      return JSON.stringify(rival.meta.alphabet) === JSON.stringify(alphabet) ? rival : null;
    } catch {
      return null;
    }
  }
  function tune(bytes, lines, options = {}, onStep = () => {
  }) {
    const o = { ...TUNE_DEFAULTS, ...options };
    const base = parseBundle(bytes);
    const alphabet = base.meta.alphabet;
    const model2 = { input: base.meta.input, inputs: base.net.inputs };
    const random = seededRandom(o.seed);
    let maxFrames = 0;
    const usable = lines.filter((line) => {
      if (encodeLabel(line.text, alphabet) === null || line.strokes.length === 0) return false;
      const prepared = prepareLine(line, alphabet, random, false, model2);
      if (!prepared || prepared.frames > (model2.input ? TUNE_MAX_CURVES : TUNE_MAX_FRAMES))
        return false;
      maxFrames = Math.max(maxFrames, prepared.frames);
      return true;
    });
    const { train, holdout } = splitHoldout(usable);
    if (train.length === 0) return null;
    const tuned = trainSteps(
      base.net,
      train,
      tuneRoom(maxFrames, o.deviceMemory),
      o,
      random,
      onStep,
      (line) => prepareLine(line, alphabet, random, true, model2)
    );
    if (!tuned) return null;
    const candidate = { ...base, net: tuned };
    const before = scoreLines(base, holdout);
    const after = scoreLines(candidate, holdout);
    const rivalBundle = o.rivalNet ? { ...base, net: o.rivalNet } : o.rival ? rivalOf(o.rival, alphabet) : null;
    const rival = rivalBundle ? scoreLines(rivalBundle, holdout) : void 0;
    return {
      net: tuned,
      before,
      after,
      rival,
      better: holdout.length > 0 && after.errors < before.errors && (rival === void 0 || after.errors < rival.errors),
      trained: train.length,
      heldOut: holdout.length
    };
  }

  // course-worker.js
  var model;
  self.onmessage = ({ data }) => {
    const { line, rev, ink, bytes } = data;
    try {
      if (data.examples) {
        const result = tune(bytes, data.examples, { steps: 70, rivalNet: data.personal }, (step) => postMessage({ step }));
        if (!result) throw Error();
        const { net, ...score } = result;
        postMessage({ score, net: score.better ? net : null });
        return;
      }
      if (bytes) {
        model = parseBundle(bytes);
        if (data.personal) model = { ...model, net: data.personal };
        postMessage({ ready: true, simd: simdAvailable(model.net) });
        return;
      }
      const start = performance.now();
      const { text, greedy } = readLine(model, ink, {
        mathRoute: false,
        math: false,
        reread: false,
        pageWordBias: false
      });
      postMessage({ line, rev, text, greedy, ms: Math.round(performance.now() - start) });
    } catch {
      postMessage({ line, rev, error: true });
    }
  };
})();
