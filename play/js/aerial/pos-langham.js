import { SURF, PROFILE, tidy, rng, arch, beam } from './kit.js';
import { lit, nightOnly } from './hub.js';

// The Langham, Boston (250 Franklin Street): the Federal Reserve Bank of Boston of 1922 (Cram & Ferguson), converted to a hotel in 1981.
// A limestone palazzo over a rock-faced base: arched ground-floor windows under red awnings, a belt course, three upper rows of windows,
// a deep cornice, a row of attic windows and a hipped roof of glass. Its short front looks across Pearl Street at the park.
// Sources (Wikimedia Commons, listed in _review/post-office-square/SOURCES-langham.txt): lang1 (front across the park), lang2 (front corner
// from Franklin Street), lang3, lang4, lang5 and lang7-lang10 (stone, arches, awnings), lang6 (aerial of the glass roof).
// Footprint: OpenStreetMap building 3112 m2 (record 93) and its parts 991-998, a 41.8 x 79 m block. BPDA model "The Langham" (BOS_I_4):
// flat glass top at 40 m with a 5-8 m sloped skirt all round, two small stair heads to 46 m, the inner court 16-22 m.
// Everything sits on one grid turned with the block: s runs from the Pearl Street front along the long side, t across it.
const OUT = [[200.8, 325.2], [228.4, 354.3], [164.3, 400.7], [140, 366.7], [181.7, 336.5], [185, 339.9]];
const C = [164.3, 400.7], U = [.8101, -.5864], V = [-.5864, -.8101];
const at = (s, t) => [C[0] + U[0] * s + V[0] * t, C[1] + U[1] * s + V[1] * t];
const local = p => [(p[0] - C[0]) * U[0] + (p[1] - C[1]) * U[1], (p[0] - C[0]) * V[0] + (p[1] - C[1]) * V[1]];

// Warm cream/buff granite as in lang1-lang10. PAINT is a plain tinted wall (broad weathering only): the ASHLAR texture's per-block tone read as a patchy checkerboard.
const STONE = '#a99a7c', BASE = '#91856d', TRIM = '#baae90', DARK = '#283239', AWN = '#b1292f', FRAME = '#b3bdc4', ROOFGLASS = '#7d9db3';
// Levels above the pavement: rock-faced base, belt course, cornice, eave of the glass roof, flat glass top.
const Y = { base: 4.3, belt: 10.6, cor: 30.6, eave: 32.6, top: 40.4 };
const CORNICE = [[0, -1.9], [.18, -1.9], [.18, -1.55], [.5, -1.45], [.5, -1.1], [1.0, -.95], [1.0, -.7], [1.55, -.35], [1.6, .05], [1.6, .2], [0, .2]];
const BELT = [[0, -.5], [.22, -.5], [.3, -.3], [.3, .1], [0, .1]];
const upper = { wall: STONE, finish: SURF.CONCRETE, glass: '#2b353e', refl: .3, bay: 4.6, floor: 4.5, win: [.44, .6], recess: .4, bars: [1, 1] };
const attic = { wall: STONE, finish: SURF.CONCRETE, glass: '#2b353e', refl: .3, bay: 4.6, floor: 2, win: [.3, .5], recess: .3, bars: [1, 0] };

// Red awning over a window or door: a sloped hood with its two side flaps. e = along the wall (left to right from outside), n = outward.
function hood(k, x, y, z, e, n, w, drop, out, dark = false) {
  const col = dark ? '#8f2025' : AWN, T = (d, o, yy) => [x + e[0] * d + n[0] * o, yy, z + e[1] * d + n[1] * o];
  k.poly([T(-w / 2, .04, y), T(-w / 2, out, y - drop), T(w / 2, out, y - drop), T(w / 2, .04, y)], col, 0, [n[0] * drop, out, n[1] * drop]);
  for (const s of [-1, 1]) {
    const a = T(s * w / 2, .04, y), b = T(s * w / 2, out, y - drop), c = T(s * w / 2, .04, y - drop);
    k.poly([a, b, c], '#9d2227', 0, [e[0] * s, 0, e[1] * s]);
    k.poly([a, c, b], '#9d2227', 0, [-e[0] * s, 0, -e[1] * s]);
  }
}
// Round-headed hood over an arched window: a half-cone springing from the arch, with a deep valance round its front edge.
function archHood(k, x, y, z, e, n, r, out, drop) {
  const seg = 8, A = [], B = [], two = (P, c, nrm) => { k.poly(P, c, 0, nrm); k.poly(P.slice().reverse(), c, 0, [-nrm[0], -nrm[1], -nrm[2]]); };
  for (let i = 0; i <= seg; i++) {
    const a = Math.PI * i / seg, c = Math.cos(a), s = Math.sin(a);
    A.push([x + e[0] * c * r + n[0] * .05, y + s * r, z + e[1] * c * r + n[1] * .05]);
    B.push([x + e[0] * c * (r + .25) + n[0] * out, y + s * (r + .25) - drop, z + e[1] * c * (r + .25) + n[1] * out]);
  }
  for (let i = 0; i < seg; i++) {
    const m = Math.PI * (i + .5) / seg;
    two([A[i], A[i + 1], B[i + 1], B[i]], AWN, [n[0] * (drop + .2), out + .6, n[1] * (drop + .2)]);
    two([B[i], B[i + 1], [B[i + 1][0], B[i + 1][1] - .4, B[i + 1][2]], [B[i][0], B[i][1] - .4, B[i][2]]], '#9d2227', [n[0] + e[0] * Math.cos(m) * .3, 0, n[1] + e[1] * Math.cos(m) * .3]);
  }
}

export const pos_langham = [{
  name: 'The Langham, Boston (Federal Reserve Bank of 1922)', home: 'civic', wide: true, ghost: true, height: 41, outline: [OUT], error: [.2, 1, 3.5],
  build(k) {
    const R = rng(4125), mid = k.lod < 2, hi = k.lod === 0, ring = tidy(OUT), n = ring.length;
    // ----- walls, one elevation at a time -----
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz);
      if (L < .5) { k.wall(p, q, 0, Y.cor, { wall: STONE, finish: SURF.PAINT, blank: true }); return; }
      const e = [dx / L, dz / L], nn = [-dz / L, dx / L], nb = Math.max(1, Math.round(L / 4.6)), bay = L / nb;
      const front = nn[0] * -U[0] + nn[1] * -U[1] > .9, ang = Math.atan2(e[1], e[0]);
      k.wall(p, q, 0, Y.base, { wall: BASE, finish: SURF.RUSTIC, blank: true });
      k.wall(p, q, Y.base, Y.belt, { wall: STONE, finish: SURF.CONCRETE, blank: true });
      k.wall(p, q, Y.belt, Y.cor - 1.9, upper);
      k.wall(p, q, Y.cor - 1.9, Y.cor, { wall: STONE, finish: SURF.CONCRETE, blank: true });
      k.wall(p, q, Y.cor, Y.eave, attic);
      if (!mid) return;
      const glow = [];
      for (let b = 0; b < nb; b++) {
        const d = bay * (b + .5), x = p[0] + e[0] * d, z = p[1] + e[1] * d, sc = local([x, z])[0];
        const door = front && b === (nb - 1) / 2, near = sc < 52;
        const P = (o, yy) => [x + nn[0] * o, yy, z + nn[1] * o];
        // ground floor: a stone-framed arched window, the glass set slightly back of the frame
        if (!door) glow.push(d);
        if (!door) arch(k, x + nn[0] * .03, Y.base + .75, z + nn[1] * .03, 3.0, 5.6, nn, TRIM, { rim: .4, foot: .25, out: .28 });
        if (!door) arch(k, x + nn[0] * .07, Y.base + 1.0, z + nn[1] * .07, 2.2, 4.85, nn, DARK);
        if (hi && !door) {
          k.box(x + nn[0] * .22, z + nn[1] * .22, 3.4, .5, Y.base + .55, Y.base + .85, TRIM, { rot: ang });
          arch(k, x + nn[0] * .09, Y.base + 3.3, z + nn[1] * .09, 2.2, 2.55, nn, '#33414b');
          // a thin mullion through the arch and a basement grating below the sill
          k.poly([[x + e[0] * -.04 + nn[0] * .1, Y.base + 1, z + e[1] * -.04 + nn[1] * .1], [x + e[0] * .04 + nn[0] * .1, Y.base + 1, z + e[1] * .04 + nn[1] * .1], [x + e[0] * .04 + nn[0] * .1, Y.base + 5.8, z + e[1] * .04 + nn[1] * .1], [x + e[0] * -.04 + nn[0] * .1, Y.base + 5.8, z + e[1] * -.04 + nn[1] * .1]], TRIM, 0, [nn[0], 0, nn[1]]);
          const g = [[-.55, 1.0], [.55, 1.0], [.55, 2.0], [-.55, 2.0]].map(([a, h]) => [x + e[0] * a + nn[0] * .06, h, z + e[1] * a + nn[1] * .06]);
          k.poly(g, '#2d3338', 0, [nn[0], 0, nn[1]]);
          for (const a of [-.3, 0, .3]) k.poly([[x + e[0] * (a - .02) + nn[0] * .08, 1.0, z + e[1] * (a - .02) + nn[1] * .08], [x + e[0] * (a + .02) + nn[0] * .08, 1.0, z + e[1] * (a + .02) + nn[1] * .08], [x + e[0] * (a + .02) + nn[0] * .08, 2.0, z + e[1] * (a + .02) + nn[1] * .08], [x + e[0] * (a - .02) + nn[0] * .08, 2.0, z + e[1] * (a - .02) + nn[1] * .08]], '#6b7076', 0, [nn[0], 0, nn[1]]);
        }
        if (!door && (near || R() < .35)) archHood(k, x, Y.base + 3.9, z, e, nn, 1.2, .85, .7);
        // the three rows of upper windows: awnings on the centre bays of the front, and thinning out down the sides
        // Round heads and keystones under the upper cornice.
        const spring=Y.cor-3.7;
        arch(k,x+nn[0]*.11,spring-1.3,z+nn[1]*.11,2.46,2.62,nn,TRIM,{rim:.22,out:.16});
        arch(k,x+nn[0]*.14,spring-1.3,z+nn[1]*.14,2.02,2.34,nn,DARK);
        k.box(x+nn[0]*.16,z+nn[1]*.16,.27,.37,spring+1,spring+1.71,TRIM,{rot:ang});
        if (hi || front) {
          const centre = front && Math.abs(b - (nb - 1) / 2) <= 1;
          for (let r = 0; r < 3; r++) {
            const wy = Y.belt + 4.5 * (r + .5) + .9;
            if (centre || (!front && near && R() < .85) || (!front && !near && R() < .22)) hood(k, x, wy, z, e, nn, 2.3, .9, .85);
          }
        }
      }
      // at night the arched windows of the ground floor are lit: one glowing sheet per wall, shown only after dusk
      if (glow.length) {
        const pxm = Math.min(40, 2048 / L), mx = p[0] + dx / 2 + nn[0] * .13, mz = p[1] + dz / 2 + nn[1] * .13, rr = rng(7 + i);
        k.sign(mx, Y.base + 1.0 + 2.425, mz, L, 4.85, nn, (c, W, H) => {
          for (const d of glow) {
            if (rr() < .22) continue;
            const cx = d * pxm, ww = 2.2 * pxm, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f7d28d'); g.addColorStop(1, '#c78d4b');
            c.fillStyle = g; c.beginPath(); c.moveTo(cx - ww / 2, H); c.lineTo(cx - ww / 2, ww / 2); c.arc(cx, ww / 2, ww / 2, Math.PI, 0); c.lineTo(cx + ww / 2, H); c.closePath(); c.fill();
            c.fillStyle = '#2b2f33'; c.fillRect(cx - .05 * pxm, 0, .1 * pxm, H); c.fillRect(cx - ww / 2, H * .43, ww, .09 * pxm);
          }
        }, { glow: 1, px: Math.round(L * pxm) });
        lit(k, 1.1, 0); nightOnly(k);
      }
    });
    // mouldings round the whole block
    if (mid) {
      k.sweep(ring, Y.base, BELT, TRIM, { finish: SURF.PAINT });
      k.sweep(ring, Y.belt, BELT, TRIM, { finish: SURF.PAINT });
      k.sweep(ring, Y.cor, CORNICE, TRIM, { finish: SURF.PAINT });
      k.sweep(ring, Y.eave, PROFILE.band, TRIM, { finish: SURF.PAINT });
    }
    k.cap(ring, Y.eave, '#7b7b77');
    // ----- the front entrance on Pearl Street: arched door, red canopy, balcony, flags -----
    const front = ring.findIndex((p, i) => { const q = ring[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return l > 20 && ((q[1] - p[1]) * U[0] - (q[0] - p[0]) * U[1]) / l > .9; });
    if (front >= 0 && mid) {
      const p = ring[front], q = ring[(front + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], nn = [-e[1], e[0]], nb = Math.max(1, Math.round(L / 4.6)), bay = L / nb;
      const cx = p[0] + e[0] * L / 2, cz = p[1] + e[1] * L / 2, ang = Math.atan2(e[1], e[0]), at2 = (d, o) => [cx + e[0] * d + nn[0] * o, cz + e[1] * d + nn[1] * o];
      arch(k, cx + nn[0] * .03, 0, cz + nn[1] * .03, 3.9, 6.2, nn, TRIM, { rim: .4, out: .3 });
      arch(k, cx + nn[0] * .08, 0, cz + nn[1] * .08, 3.1, 5.4, nn, '#1b2125');
      // the red canopy over the door, with its lit valance, sign and bulbs
      const cc = at2(0, 1.4);
      k.box(cc[0], cc[1], 6.4, 2.6, 3.25, 3.7, AWN, { rot: ang });
      for (const d of [-3.0, 3.0]) { const a = at2(d, 2.45); k.box(a[0], a[1], .16, .16, 0, 3.25, '#2a2e32', { rot: ang, metal: true }); }
      const sg = at2(0, 2.72), bl = [];
      for (let i = 0; i <= 12; i++) { const a = at2(-3 + i * .5, 2.65); bl.push([a[0], 3.15, a[1], '#ffd9a0']); }
      k.bulbs(bl, .06, 3); nightOnly(k);
      k.sign(sg[0], 3.32, sg[1], 5.6, .8, nn, (c, W, H) => {
        c.fillStyle = '#9c2127'; c.fillRect(0, 0, W, H); c.fillStyle = '#f5efe2'; c.font = `600 ${H * .62}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('The Langham', W / 2, H / 2 + H * .04);
      }, { glow: .12, px: 512 }); lit(k, .12, 1.4);
      const dg = at2(0, .13);
      k.sign(dg[0], .1, dg[1], 3.0, 3.2, nn, (c, W, H) => {
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6f5a38'); g.addColorStop(1, '#3f3322'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = '#1a1d20'; c.fillRect(W / 2 - 3, 0, 6, H);
      }, { glow: .1, px: 256 }); lit(k, .1, 3.2);
      // balcony over the entrance, three bays wide, with a balustrade
      const bw = bay * 3 - .5, bc = at2(0, .55);
      k.box(bc[0], bc[1], bw, 1.2, Y.belt - .5, Y.belt - .12, TRIM, { rot: ang, finish: SURF.PAINT });
      if (mid) {
        const rc = at2(0, 1.08);
        k.box(rc[0], rc[1], bw, .22, Y.belt + 1.0, Y.belt + 1.18, TRIM, { rot: ang });
        for (let d = -bw / 2 + .25; d <= bw / 2 - .2; d += .62) { const a = at2(d, 1.08); k.box(a[0], a[1], .16, .16, Y.belt - .12, Y.belt + 1.0, TRIM, { rot: ang }); }
      }
      // three flagpoles leaning out from the belt course: American, state and city flags, flying along the wall
      if (hi) for (const [d, flag] of [[-bay * 1.5, ['#b22234', '#f4f4f4', '#b22234', '#f4f4f4']], [-bay * .5, ['#e9edf2']], [bay * .5, ['#2f5f9e']]]) {
        const a = at2(d, 0), b = at2(d, 1.9);
        beam(k, [a[0], Y.belt - 1.4, a[1]], [b[0], Y.belt + 1.6, b[1]], .07, '#3a3d40', { metal: true });
        const bandH = 1.0 / flag.length;
        flag.forEach((c, i) => {
          const y1 = Y.belt + 1.55 - i * bandH, y2 = y1 - bandH, f0 = at2(d + .05, 1.88), f1 = at2(d + 1.6, 1.85);
          const P = [[f0[0], y1, f0[1]], [f1[0], y1 - .15, f1[1]], [f1[0], y2 - .15, f1[1]], [f0[0], y2, f0[1]]];
          k.poly(P, c, 0, [nn[0], 0, nn[1]]); k.poly(P.slice().reverse(), c, 0, [-nn[0], 0, -nn[1]]);
        });
        if (flag.length > 1) { const f0 = at2(d + .05, 1.89), f1 = at2(d + .65, 1.88), y1 = Y.belt + 1.55, y2 = y1 - .55; const P = [[f0[0], y1, f0[1]], [f1[0], y1 - .05, f1[1]], [f1[0], y2 - .05, f1[1]], [f0[0], y2, f0[1]]]; k.poly(P, '#3c3b6e', 0, [nn[0], 0, nn[1]]); k.poly(P.slice().reverse(), '#3c3b6e', 0, [-nn[0], 0, -nn[1]]); }
      }
    }
    // ----- the roof of glass: a hip rising from the eave to a flat top at 40 m, on a grid of mullions -----
    const eave = ring, top = ring.map(p => { const [s, t] = local(p); return at(s < 40 ? s + 6.4 : s - 6.4, t < 20 ? t + 5.6 : t - 5.6); });
    if (hi) k.loft(eave, Y.eave, top, Y.top, FRAME, 0, true);
    const col = R, tone = () => `hsl(${205 + (col() - .5) * 8}, ${26 + col() * 6}%, ${50 + col() * 8}%)`;
    const quad = (P, c) => {
      const a = P[0], b = P[1], d = P[2], nrm = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])];
      const l = Math.hypot(...nrm) || 1, f = nrm[1] < 0 ? -1 : 1, lift = hi ? .05 : 0, Q = P.map(v => [v[0] + nrm[0] / l * f * lift, v[1] + nrm[1] / l * f * lift, v[2] + nrm[2] / l * f * lift]);
      k.poly(f < 0 ? Q.reverse() : Q, c, 0, null, false);
    };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, A = eave[i], B = eave[j], A2 = top[i], B2 = top[j], len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      if (len < 1) continue;
      const nc = hi ? Math.max(2, Math.round(len / 1.4)) : 1, nr = hi ? 3 : 1, lerp = (a, b, f) => a + (b - a) * f;
      const pt = (fu, fv) => [lerp(lerp(A[0], B[0], fu), lerp(A2[0], B2[0], fu), fv), Y.eave + (Y.top - Y.eave) * fv, lerp(lerp(A[1], B[1], fu), lerp(A2[1], B2[1], fu), fv)];
      for (let c = 0; c < nc; c++) for (let r = 0; r < nr; r++) {
        const g = hi ? .02 : 0, u0 = (c + g * 4) / nc, u1 = (c + 1 - g * 4) / nc, v0 = (r + g * 6) / nr, v1 = (r + 1 - g * 6) / nr;
        quad([pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], hi ? tone() : ROOFGLASS);
      }
    }
    // the flat top of the roof, a skylight, with two small stair heads to 43 m on it
    k.cap(top, Y.top, '#7898ad');
    if (mid) for (const [s0, s1, t0, t1] of [[36, 46, 11, 17], [56, 64, 31.5, 36]]) {
      const a = at((s0 + s1) / 2, (t0 + t1) / 2); k.box(a[0], a[1], s1 - s0, t1 - t0, Y.top, 43.3, '#8f887b', { rot: Math.atan2(U[1], U[0]), finish: SURF.PAINT });
    }
  },
}];
