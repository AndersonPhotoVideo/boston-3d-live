const trits = new Uint8Array(243), widen = new Uint8Array(192), nearest = new Uint8Array(256), widen48 = new Uint8Array(48), nearest48 = new Uint8Array(256);
for (let t = 255; t >= 0; t--) {
  let c, a, b, d, e, f;
  if ((t >> 2 & 7) === 7) { c = t >> 5 << 2 | t & 3; f = e = 2; }
  else { c = t & 31; if ((t >> 5 & 3) === 3) { f = 2; e = t >> 7; } else { f = t >> 7; e = t >> 5 & 3; } }
  if ((c & 3) === 3) { d = 2; b = c >> 4; a = (c >> 3 & 1) << 1 | c >> 2 & 1 & ~(c >> 3 & 1); }
  else if ((c >> 2 & 3) === 3) { d = 2; b = 2; a = c & 3; }
  else { d = c >> 4; b = c >> 2 & 3; a = (c >> 1 & 1) << 1 | c & 1 & ~(c >> 1 & 1); }
  trits[a + 3 * b + 9 * d + 27 * e + 81 * f] = t;
}
for (let v = 0; v < 192; v++) {
  const a = v & 1 ? 511 : 0, m = v >> 1 & 31, t = (v >> 6) * 5 + (m << 4 | m >> 4) ^ a;
  widen[v] = a & 128 | t >> 2;
}
for (let v = 0; v < 48; v++) {
  const a = v & 1 ? 511 : 0, m = v >> 1 & 7, t = (v >> 4) * 22 + (m << 6 | m) ^ a;
  widen48[v] = a & 128 | t >> 2;
}
for (const [wide, near] of [[widen, nearest], [widen48, nearest48]]) for (let i = 0; i < 256; i++) { let best = 999; for (let v = 0; v < wide.length; v++) { const d = Math.abs(wide[v] - i); if (d < best) { best = d; near[i] = v; } } }

const W8 = Float32Array.from([0, 9, 18, 27, 37, 46, 55, 64], v => v / 64), W4 = Float32Array.from([0, 21, 43, 64], v => v / 64);
const W16 = Float32Array.from([0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64], v => v / 64);
const px = new Float32Array(100), word = new Uint32Array(4), code = new Uint8Array(8), lo = new Float32Array(4), hi = new Float32Array(4), axis = new Float32Array(4), mean = new Float32Array(4);
const pickC = new Uint8Array(16), pickA = new Uint8Array(25), pickB = new Uint8Array(25), endA = new Uint8Array(8), endB = new Uint8Array(8), from = new Float32Array(8), codeA = new Uint8Array(8), codeB = new Uint8Array(8);
const ROUGH = 48;
const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v;

function put(at, value, bits) {
  const w = at >> 5, s = at & 31;
  word[w] |= value << s;
  if (s + bits > 32) word[w + 1] |= value >>> 32 - s;
}

function line(n, k) {
  mean.fill(0);
  for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) mean[c] += px[i * 4 + c];
  for (let c = 0; c < k; c++) mean[c] /= n;
  let rr = 0, rg = 0, rb = 0, ra = 0, gg = 0, gb = 0, ga = 0, bb = 0, ba = 0, aa = 0;
  for (let i = 0; i < n; i++) {
    const r = px[i * 4] - mean[0], g = px[i * 4 + 1] - mean[1], b = px[i * 4 + 2] - mean[2];
    rr += r * r; rg += r * g; rb += r * b; gg += g * g; gb += g * b; bb += b * b;
    if (k === 4) { const a = px[i * 4 + 3] - mean[3]; ra += r * a; ga += g * a; ba += b * a; aa += a * a; }
  }
  const top = Math.max(rr, gg, bb, aa);
  if (top < .001) return false;
  let x, y, z, w;
  if (top === rr) { x = rr; y = rg; z = rb; w = ra; } else if (top === gg) { x = rg; y = gg; z = gb; w = ga; } else if (top === bb) { x = rb; y = gb; z = bb; w = ba; } else { x = ra; y = ga; z = ba; w = aa; }
  for (let i = 0; i < 6; i++) {
    const p = rr * x + rg * y + rb * z + ra * w, q = rg * x + gg * y + gb * z + ga * w, r = rb * x + gb * y + bb * z + ba * w, s = ra * x + ga * y + ba * z + aa * w;
    const m = 1 / (Math.max(Math.abs(p), Math.abs(q), Math.abs(r), Math.abs(s)) || 1);
    x = p * m; y = q * m; z = r * m; w = s * m;
  }
  const l = 1 / (Math.hypot(x, y, z, w) || 1);
  axis[0] = x * l; axis[1] = y * l; axis[2] = z * l; axis[3] = w * l;
  let a = Infinity, b = -Infinity;
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let c = 0; c < k; c++) t += (px[i * 4 + c] - mean[c]) * axis[c];
    if (t < a) a = t; if (t > b) b = t;
  }
  for (let c = 0; c < k; c++) { from[c] = mean[c] + axis[c] * a; from[c + 4] = mean[c] + axis[c] * b; }
  return true;
}

function round(mode, k, ends, codes) {
  if (mode === 7) {
    for (let e = 0; e < 8; e += 4) {
      let best = Infinity, p = 1;
      for (let q = 0; q < 2; q++) {
        let d = k === 3 ? (q ? 0 : 4) : 0;
        for (let c = 0; c < k; c++) { const v = clamp(from[e + c]), u = Math.max(0, Math.min(127, Math.round((v - q) / 2))) * 2 + q; d += (u - v) * (u - v); }
        if (d < best) { best = d; p = q; }
      }
      for (let c = 0; c < 4; c++) { const m = c < k ? Math.max(0, Math.min(127, Math.round((clamp(from[e + c]) - p) / 2))) : 127; codes[e + c] = m; ends[e + c] = m * 2 + p; }
    }
    return;
  }
  if (mode > 10) {
    const b = mode - 10, top = (1 << b) - 1;
    for (let e = 0; e < 8; e++) { const m = Math.round(clamp(from[e]) * top / 255); codes[e] = m; ends[e] = m << 8 - b | m >> 2 * b - 8; }
    return;
  }
  for (let e = 0; e < 8; e++) {
    const v = Math.round(clamp(from[e]));
    if (mode === 4) { codes[e] = nearest48[v]; ends[e] = widen48[codes[e]]; }
    else if (k === 4) { codes[e] = nearest[v]; ends[e] = widen[codes[e]]; }
    else if (mode === 6) { const m = Math.min(63, Math.round(v * 63 / 255)); codes[e] = m; ends[e] = m << 2 | m >> 4; }
    else codes[e] = ends[e] = v;
  }
}

function choose(n, k, ends, W, picks) {
  let len = 0, sum = 0;
  const last = W.length - 1;
  for (let c = 0; c < k; c++) { lo[c] = ends[c]; hi[c] = ends[c + 4] - ends[c]; len += hi[c] * hi[c]; }
  const inv = len ? 1 / len : 0;
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let c = 0; c < k; c++) t += (px[i * 4 + c] - lo[c]) * hi[c];
    t *= inv;
    let j = Math.round(t * last);
    j = j < 0 ? 0 : j > last ? last : j;
    if (j < last && Math.abs(W[j + 1] - t) < Math.abs(W[j] - t)) j++; else if (j > 0 && Math.abs(W[j - 1] - t) < Math.abs(W[j] - t)) j--;
    picks[i] = j;
    for (let c = 0; c < k; c++) { const d = lo[c] + hi[c] * W[j] - px[i * 4 + c]; sum += d * d; }
  }
  return sum;
}

function refit(n, k, W, picks) {
  let aa = 0, ab = 0, bb = 0;
  for (let i = 0; i < n; i++) { const t = W[picks[i]], s = 1 - t; aa += s * s; ab += s * t; bb += t * t; }
  const det = aa * bb - ab * ab;
  if (Math.abs(det) < 1e-4) return false;
  for (let c = 0; c < k; c++) {
    let p = 0, q = 0;
    for (let i = 0; i < n; i++) { const t = W[picks[i]], v = px[i * 4 + c]; p += (1 - t) * v; q += t * v; }
    from[c] = (p * bb - q * ab) / det; from[c + 4] = (q * aa - p * ab) / det;
  }
  return true;
}

function fit(n, k, mode, W, ends, codes, picks) {
  round(mode, k, ends, codes);
  let error = choose(n, k, ends, W, picks);
  for (let i = 0; i < 2 && error > .5 && refit(n, k, W, picks); i++) {
    round(mode, k, endB, codeB);
    const e = choose(n, k, endB, W, pickB);
    if (e >= error) break;
    error = e; ends.set(endB); codes.set(codeB); picks.set(pickB);
  }
  return error;
}

function spell(bits) {
  const mask = (1 << bits) - 1;
  let at = 17;
  for (let g = 0; g < 8; g += 5) {
    let t = 0;
    for (let i = 4; i >= 0; i--) t = t * 3 + (g + i < 8 ? code[g + i] >> bits : 0);
    t = trits[t];
    for (let i = 0; i < 5 && g + i < 8; i++) {
      put(at, code[g + i] & mask, bits); at += bits;
      const s = i < 3 ? i * 2 : i === 3 ? 5 : 7, m = i === 2 || i === 4 ? 1 : 2;
      put(at, t >> s & (1 << m) - 1, m); at += m;
    }
  }
}

function edge(limit) {
  let a = 255, b = 0;
  for (let i = 3; i < 64; i += 4) { a = Math.min(a, px[i]); b = Math.max(b, px[i]); }
  if (!line(16, 3)) for (let c = 0; c < 3; c++) from[c] = from[c + 4] = px[c];
  from[3] = a; from[7] = b;
  let error = fit(16, 3, 4, W4, endA, codeA, pickA);
  codeA[3] = nearest48[a]; codeA[7] = nearest48[b]; endA[3] = widen48[codeA[3]]; endA[7] = widen48[codeA[7]];
  const from3 = endA[3], span = endA[7] - from3;
  for (let i = 0; i < 16; i++) {
    let best = Infinity;
    for (let j = 0; j < 4; j++) { const d = from3 + span * W4[j] - px[i * 4 + 3]; if (d * d < best) { best = d * d; pickC[i] = j; } }
    error += best;
  }
  if (error >= limit) return limit;
  const swap = endA[4] + endA[5] + endA[6] < endA[0] + endA[1] + endA[2];
  word.fill(0);
  put(0, 1090, 11); put(13, 12, 4); put(62, 3, 2);
  for (let c = 0; c < 4; c++) { code[c * 2] = codeA[swap ? c + 4 : c]; code[c * 2 + 1] = codeA[swap ? c : c + 4]; }
  spell(4);
  for (let i = 0; i < 32; i++) {
    const p = i & 1 ? pickC[i >> 1] : pickA[i >> 1], v = swap ? 3 - p : p;
    for (let b = 0; b < 2; b++) if (v >> b & 1) { const at = 127 - i * 2 - b; word[at >> 5] |= 1 << (at & 31); }
  }
  return error;
}

function astc(n, k, block, bits, codes, ends, picks) {
  const swap = ends[4] + ends[5] + ends[6] < ends[0] + ends[1] + ends[2], top = (1 << bits) - 1;
  put(0, block, 11); put(13, k === 4 ? 12 : 8, 4);
  for (let c = 0; c < k; c++) { code[c * 2] = codes[swap ? c + 4 : c]; code[c * 2 + 1] = codes[swap ? c : c + 4]; }
  if (k === 4) spell(6);
  else {
    const wide = block === 243 ? 6 : 8;
    for (let i = 0; i < 6; i++) put(17 + i * wide, code[i], wide);
  }
  for (let i = 0; i < n; i++) {
    const v = swap ? top - picks[i] : picks[i];
    for (let b = 0; b < bits; b++) if (v >> b & 1) { const at = 127 - i * bits - b; word[at >> 5] |= 1 << (at & 31); }
  }
}

const W3 = Float32Array.from([0, .5, 1]), W2 = Float32Array.from([0, 1]);
const SPLIT = { 16: { 3: [[81, W3, 0, 6]], 4: [[66, W4, 2, 4]] }, 25: { 3: [[226, W4, 2, 4], [225, W2, 1, 6]] } };
const masks = {}, whole = new Float32Array(100), side = new Uint8Array(25), pickS = new Uint8Array(25), best = new Uint32Array(4), seeds = new Int32Array(4), miss = new Int32Array(4);
const count = v => { v -= v >>> 1 & 0x55555555; v = (v & 0x33333333) + (v >>> 2 & 0x33333333); return Math.imul(v + (v >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24; };

function halves(width) {
  const list = new Uint32Array(1024);
  for (let s = 0; s < 1024; s++) {
    const seed = s + 1024;
    let r = seed;
    r ^= r >>> 15; r = r - (r << 17) >>> 0; r = r + (r << 7) >>> 0; r = r + (r << 4) >>> 0; r = (r ^ r >>> 5) >>> 0; r = r + (r << 16) >>> 0; r = (r ^ r >>> 7) >>> 0; r = (r ^ r >>> 3) >>> 0; r = (r ^ r << 6) >>> 0; r = (r ^ r >>> 17) >>> 0;
    const sq = at => (r >>> at & 15) ** 2, one = seed & 2 ? 4 : 5, a = seed & 1 ? one : 5, b = seed & 1 ? 5 : one;
    const p = sq(0) >> a, q = sq(4) >> b, u = sq(8) >> a, v = sq(12) >> b;
    for (let y = 0; y < width; y++) for (let x = 0; x < width; x++) if ((p * x * 2 + q * y * 2 + (r >>> 14) & 63) < (u * x * 2 + v * y * 2 + (r >>> 10) & 63)) list[s] |= 1 << y * width + x;
  }
  return list;
}

function cluster(n, k) {
  const gap = (i, p) => { let d = 0; for (let c = 0; c < k; c++) d += (whole[i * 4 + c] - p[c]) ** 2; return d; };
  const far = p => { let j = 0, m = -1; for (let i = 0; i < n; i++) { const d = gap(i, p); if (d > m) { m = d; j = i; } } return Array.from(whole.subarray(j * 4, j * 4 + 4)); };
  const mid = [0, 0, 0, 0];
  for (let i = 0; i < n * 4; i++) mid[i & 3] += whole[i] / n;
  let a = far(mid), b = far(a), want = 0;
  for (let turn = 0; turn < 4; turn++) {
    const sa = [0, 0, 0, 0], sb = [0, 0, 0, 0];
    let na = 0, nb = 0, now = 0;
    for (let i = 0; i < n; i++) {
      const other = gap(i, b) < gap(i, a), s = other ? sb : sa;
      if (other) { now |= 1 << i; nb++; } else na++;
      for (let c = 0; c < 4; c++) s[c] += whole[i * 4 + c];
    }
    if (now === want || !na || !nb) break;
    want = now; a = sa.map(v => v / na); b = sb.map(v => v / nb);
  }
  return want;
}

function split(n, k, limit) {
  const ways = SPLIT[n][k], width = n === 25 ? 5 : 4, full = (1 << n) - 1, list = masks[n] ||= halves(width);
  whole.set(px);
  const want = cluster(n, k);
  if (!want) return limit;
  miss.fill(99);
  for (let s = 0; s < 1024; s++) {
    if (!list[s] || list[s] === full) continue;
    const d = count(list[s] ^ want), m = Math.min(d, n - d);
    if (m >= miss[3]) continue;
    let i = 3;
    for (; i > 0 && miss[i - 1] > m; i--) { miss[i] = miss[i - 1]; seeds[i] = seeds[i - 1]; }
    miss[i] = m; seeds[i] = s;
  }
  let least = limit;
  for (let t = 0; t < 4 && miss[t] < 99; t++) for (const [mode, W, bits, depth] of ways) {
    const mask = list[seeds[t]], values = [];
    let error = 0;
    for (let part = 0; part < 2 && error < least; part++) {
      let m = 0;
      for (let i = 0; i < n; i++) if ((mask >> i & 1) === part) { for (let c = 0; c < 4; c++) px[m * 4 + c] = whole[i * 4 + c]; side[m++] = i; }
      if (!line(m, k)) for (let c = 0; c < 4; c++) from[c] = from[c + 4] = px[c];
      error += fit(m, k, 10 + depth, W, endA, codeA, pickA);
      const swap = endA[4] + endA[5] + endA[6] < endA[0] + endA[1] + endA[2], last = W.length - 1;
      for (let i = 0; i < m; i++) pickS[side[i]] = swap ? last - pickA[i] : pickA[i];
      for (let c = 0; c < k; c++) values.push(codeA[swap ? c + 4 : c], codeA[swap ? c : c + 4]);
    }
    if (error >= least) continue;
    least = error;
    word.fill(0);
    put(0, mode, 11); put(11, 1, 2); put(13, seeds[t], 10); put(25, k === 4 ? 12 : 8, 4);
    values.forEach((v, i) => put(29 + i * depth, v, depth));
    const lay = (at, v, b) => { for (let i = 0; i < b; i++) if (v >> i & 1) { const q = 127 - at - i; word[q >> 5] |= 1 << (q & 31); } };
    if (bits) for (let i = 0; i < n; i++) lay(i * bits, pickS[i], bits);
    else for (let i = 0, at = 0; i < n; i += 5, at += 8) { let v = 0; for (let j = Math.min(4, n - 1 - i); j >= 0; j--) v = v * 3 + pickS[i + j]; lay(at, trits[v], i + 5 <= n ? 8 : 2); }
    best.set(word);
  }
  px.set(whole);
  if (least < limit) word.set(best);
  return least;
}

function flat(v) {
  word[0] = 0xfffffdfc; word[1] = 0xffffffff;
  word[2] = (v[0] * 257 | v[1] * 257 << 16) >>> 0; word[3] = (v[2] * 257 | v[3] * 257 << 16) >>> 0;
}

function bptc(codes, ends, picks) {
  const swap = picks[0] > 7;
  put(6, 1, 1);
  for (let c = 0; c < 4; c++) { put(7 + c * 14, codes[swap ? c + 4 : c], 7); put(14 + c * 14, codes[swap ? c : c + 4], 7); }
  put(63, ends[swap ? 4 : 0] & 1, 1); put(64, ends[swap ? 0 : 4] & 1, 1);
  for (let i = 0, at = 65; i < 16; i++) { put(at, swap ? 15 - picks[i] : picks[i], i ? 4 : 3); at += i ? 4 : 3; }
}

export const SIDE = { a4: 4, a5: 5, b7: 4 };
export const bytes = (w, h, kind) => Math.ceil(w / SIDE[kind]) * Math.ceil(h / SIDE[kind]) * 16;

export function encode(data, w, h, kind, out, start, tally) {
  const side = SIDE[kind], n = side * side, solid = new Uint8Array(4);
  let at = start;
  for (let y = 0; y < h; y += side) for (let x = 0; x < w; x += side, at += 4) {
    let same = true, seen = 255;
    const first = (y * w + x) * 4;
    for (let j = 0, p = 0; j < side; j++) {
      const row = Math.min(h - 1, y + j) * w;
      for (let i = 0; i < side; i++, p += 4) {
        const q = (row + Math.min(w - 1, x + i)) * 4;
        px[p] = data[q]; px[p + 1] = data[q + 1]; px[p + 2] = data[q + 2]; px[p + 3] = data[q + 3];
        seen = Math.min(seen, data[q + 3]);
        if (same && (data[q] !== data[first] || data[q + 1] !== data[first + 1] || data[q + 2] !== data[first + 2] || data[q + 3] !== data[first + 3])) same = false;
      }
    }
    word.fill(0);
    let error = 0;
    const k = seen < 255 ? 4 : 3;
    if (same && kind !== 'b7') { for (let c = 0; c < 4; c++) solid[c] = data[first + c]; flat(solid); }
    else {
      if (!line(n, k)) for (let c = 0; c < 4; c++) from[c] = from[c + 4] = px[c];
      if (kind === 'b7') { error = fit(n, k, 7, W16, endA, codeA, pickA); bptc(codeA, endA, pickA); }
      else if (kind === 'a4') { error = fit(n, k, 8, W8, endA, codeA, pickA); astc(n, k, 83, 3, codeA, endA, pickA); if (k === 4 && error > 16) error = edge(error); if (error > n * ROUGH) error = split(n, k, error); }
      else {
        const keep = from.slice();
        error = fit(n, 3, 6, W8, endA, codeA, pickA);
        if (error > 4) {
          const e = endA.slice(), c = codeA.slice(), p = pickA.slice();
          from.set(keep);
          const other = fit(n, 3, 8, W4, endA, codeA, pickA);
          if (other < error) { error = other; astc(n, 3, 226, 2, codeA, endA, pickA); } else astc(n, 3, 243, 3, c, e, p);
        } else astc(n, 3, 243, 3, codeA, endA, pickA);
        if (error > n * ROUGH) error = split(n, 3, error);
      }
    }
    out[at] = word[0]; out[at + 1] = word[1]; out[at + 2] = word[2]; out[at + 3] = word[3];
    if (tally) { tally.sum += error; const r = Math.min(63, Math.floor(Math.sqrt(error / n))); tally.spread[r]++; }
  }
  return at;
}

const LIGHT = new Float32Array(256), DARK = new Uint8Array(16385);
for (let i = 0; i < 256; i++) { const v = i / 255; LIGHT[i] = v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }
for (let i = 0; i <= 16384; i++) { const v = i / 16384; DARK[i] = Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); }

export function halve(data, w, h, top, limit, srgb, out, y) {
  const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), xs = new Int32Array(W * 2), xf = new Float32Array(W);
  for (let x = 0; x < W; x++) { const u = Math.max(0, (x + .5) * w / W - .5), a = Math.floor(u); xs[x * 2] = a * 4; xs[x * 2 + 1] = Math.min(w - 1, a + 1) * 4; xf[x] = u - a; }
  for (; y < H; y++) {
    const v = Math.max(0, (y + .5) * h / H - .5), a = Math.floor(v), f = v - a;
    if (a >= limit) break;
    const r0 = (a - top) * w * 4, r1 = (Math.min(h - 1, a + 1) - top) * w * 4;
    for (let x = 0, o = y * W * 4; x < W; x++, o += 4) {
      const g = xf[x], wa = (1 - g) * (1 - f), wb = g * (1 - f), wc = (1 - g) * f, wd = g * f;
      const i = r0 + xs[x * 2], j = r0 + xs[x * 2 + 1], k = r1 + xs[x * 2], l = r1 + xs[x * 2 + 1];
      for (let c = 0; c < 3; c++) out[o + c] = srgb
        ? DARK[Math.round(16384 * (LIGHT[data[i + c]] * wa + LIGHT[data[j + c]] * wb + LIGHT[data[k + c]] * wc + LIGHT[data[l + c]] * wd))]
        : data[i + c] * wa + data[j + c] * wb + data[k + c] * wc + data[l + c] * wd;
      out[o + 3] = data[i + 3] * wa + data[j + 3] * wb + data[k + 3] * wc + data[l + 3] * wd;
    }
  }
  return y;
}
