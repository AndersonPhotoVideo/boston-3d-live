import { SURF, inside, beam, inset, tidy, PROFILE } from './kit.js';
import { face as gface } from './georgian.js';
import { convert } from './maps.js';
import { onTod } from '../night.js';
import { front, xyz, pane, slab, archBand } from './theatres-parts.js';

// Iconic Boston signs and shopfronts, built onto the buildings the map already has. Nothing here replaces or removes a
// building (`bare`): each hero only adds the sign work in front of an existing wall, so the building list is untouched.
//   Union Oyster House, 41 Union St: the blade sign at the bend of the front, the oval hanging sign of The Union Bar on its
//     iron bracket, the brown shop awnings, and the red neon UNION OYSTER HOUSE lettering on the roof behind.
//   Cheers (Bull & Finch Pub), 84 Beacon St, Hampshire House: limestone base with its three shell awnings, the iron fence round
//     the area-way, the Cheers plaque and menu boards, the stairs down to the pub, the Hampshire House canopy, the iron balcony and flags.
// Sources: Wikimedia Commons photographs, listed with authors and licences in _review/iconic-signs/SOURCES.txt.
// Every wall is found from the map's own footprint and oriented so its normal points out of the building (`outer`), so a sign can only
// stand on the street side. Lettering is canvas painted and faces the street, so it reads the right way round.
// Night: every lit face, lamp and glow goes through onTod, so it follows ?tod= like the theatre marquees and the Citgo sign.

const GROUND = .15;          // pavement level in world.js (kit.js adds it to every y)
const lits = new Map();      // material -> [day, night] emissive intensity
const glows = new Map();     // additive halo material -> its opacity at full night
const lamps = new Map();     // small lamp materials, by colour pair
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
let night = 0;
onTod('iconic-signs', cur => {
  night = cur.night;
  for (const [m, [d, n]] of lits) m.emissiveIntensity = d + (n - d) * night;
  for (const [m, peak] of glows) m.opacity = peak * night;
  for (const m of lamps.values()) m.color.setRGB(...mix(m.userData.day, m.userData.night, night));
});

// A cloth face seen from both sides: the same polygon again with the opposite normal, a shade darker underneath.
function cloth(k, P, colour, n, under = colour) {
  k.poly(P, colour, 0, n);
  k.poly(P.slice().reverse(), under, 0, n.map(v => -v));
}

// ---------- walls ----------
// The wall from a to b as a front() whose normal points out of `ring`, whichever way round a and b were given.
function outer(a, b, ring) {
  let f = front(a, b);
  if (inside(f.at(f.L / 2, .4), ring)) f = front(b, a);
  return f;
}

// ---------- lit faces ----------
// A canvas painted flat face. facing = [nx, nz]; at = [x, y, z] its middle; glow = [day, night] emissive.
function panel(k, at, facing, w, h, draw, { px = 512, glow = [.12, 1.1], double = false, alpha = .4, flat = false } = {}) {
  const T = k.T, cv = document.createElement('canvas');
  cv.width = px; cv.height = Math.max(16, Math.round(px * h / w));
  draw(cv.getContext('2d'), cv.width, cv.height);
  const t = new T.CanvasTexture(cv);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, roughness: .6, alphaTest: alpha, side: double ? T.DoubleSide : T.FrontSide });
  lits.set(m, glow); m.emissiveIntensity = glow[0] + (glow[1] - glow[0]) * night;
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), m);
  mesh.position.set(at[0], at[1] + GROUND, at[2]);
  // flat: lies on the ground with the top of the picture toward -facing (facing is the wall's outward normal)
  if (flat) { mesh.rotation.order = 'YXZ'; mesh.rotation.set(-Math.PI / 2, Math.atan2(facing[0], facing[1]), 0); } else mesh.rotation.y = Math.atan2(facing[0], facing[1]);
  k.extras.push(mesh);
  return mesh;
}
// Flat face standing on a front: s along the wall, d out from it, y up, facing the street.
const face = (k, f, s, y, d, w, h, draw, o) => panel(k, xyz(f, s, d, y), f.n, w, h, draw, o);
// Vertical face that looks along the street (blades, hanging signs, banners). dir +1 looks the way the wall runs (a to b).
const side = (k, f, s, y, d, w, h, dir, draw, o) => panel(k, xyz(f, s, d, y), [f.u[0] * dir, f.u[1] * dir], w, h, draw, o);

// A small lamp that burns at night: one shared material per colour pair.
function lampMat(T, key, day, nightRgb) {
  if (!lamps.has(key)) { const m = new T.MeshBasicMaterial({ color: 0xffffff }); m.userData = { day, night: nightRgb }; m.color.setRGB(...mix(day, nightRgb, night)); lamps.set(key, m); }
  return lamps.get(key);
}
function lamp(k, x, y, z, r = .11, warm = true) {
  const T = k.T, m = lampMat(T, warm ? 'warm' : 'white', warm ? [.55, .46, .3] : [.7, .72, .7], warm ? [3, 2.2, 1.1] : [2.6, 2.6, 2.4]);
  const o = new T.Mesh(new T.SphereGeometry(r, 8, 6), m);
  o.position.set(x, y + GROUND, z); k.extras.push(o);
}
// A soft halo round a lamp, only seen at night.
let halo = null;
function glow(k, x, y, z, size, peak = .5) {
  if (k.lod > 0) return;
  const T = k.T;
  if (!halo) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,236,190,.95)'); q.addColorStop(.3, 'rgba(255,210,140,.35)'); q.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
    halo = new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 });
    glows.set(halo, peak); halo.opacity = peak * night;
  }
  const s = new T.Sprite(halo); s.scale.set(size, size, 1); s.position.set(x, y + GROUND, z); s.renderOrder = 3;
  k.extras.push(s);
}

// ---------- painting ----------
const fit = (ctx, text, w) => { const m = ctx.measureText(text).width; return m > w ? w / m : 1; };
// Centred text squeezed to fit w, at font size px.
function line(ctx, text, x, y, px, w, font, fill, stroke = null, lw = 0) {
  ctx.font = `${px}px ${font}`;
  const k = fit(ctx, text, w); ctx.font = `${px * k}px ${font}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y); }
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}
// Letters round a circle, upright, from angle a0 to a1 (radians, canvas angles: PI is left, 1.5 PI is the top).
function arcText(ctx, text, cx, cy, r, a0, a1, px, font, fill) {
  ctx.font = `${px}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fill;
  [...text].forEach((c, i) => { const a = a0 + (a1 - a0) * (i + .5) / text.length; ctx.save(); ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.rotate(a + Math.PI / 2); ctx.fillText(c, 0, 0); ctx.restore(); });
}
const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Arial Narrow", "Arial Black", Arial, sans-serif', SCRIPT = '"Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive';
const GOLD = '#e2b650';

// ============================================================================================================================
// UNION OYSTER HOUSE, 41-43 Union Street (civic metres). The house is the map's 2-storey footprint on Union Street; its front
// bends once, where the blade sign hangs. The Union Bar front runs north along the next building. The roof lettering stands on the
// next roof back, facing east: seen from Union Street it is the back of the letters, as in the photographs.
const UOH = [[-11.4, -160.5], [-8.9, -153.9], [-0.6, -158.0], [1.2, -154.4], [8.1, -157.8], [-3.1, -167.2], [-7.6, -164.6], [-8.5, -166.2], [-9.8, -165.5], [-11.0, -166.1]];
const BAR = [[-11, -166.1], [-9.5, -173.1], [-5.8, -182.6], [9.5, -168.9], [15.3, -175.2], [21.6, -168.8], [23.3, -165.4], [8.1, -157.8], [-3.1, -167.2], [-7.6, -164.6], [-8.5, -166.2], [-9.8, -165.5]];
const BAR_H = 14.6, BRICKS = 7.9;
const brown = '#4a2f27', brownDk = '#3a241d', cream = '#efe7d3', ivory = '#d9cfb8';

// The blade at the bend: a dark box with gold lettering, white cornice above and a deeper scalloped one below, lit from above.
function bladeFace(ctx, W, H) {
  ctx.fillStyle = '#251a13'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#2f6f58'; ctx.lineWidth = W * .018; ctx.strokeRect(W * .06, H * .03, W * .88, H * .94);
  ctx.strokeStyle = '#6d5326'; ctx.lineWidth = 2; ctx.strokeRect(W * .09, H * .05, W * .82, H * .9);
  line(ctx, 'ye olde', W / 2, H * .15, H * .075, W * .6, 'italic ' + SERIF, GOLD);
  line(ctx, 'UNION', W / 2, H * .30, H * .105, W * .78, 'bold ' + SERIF, GOLD, '#6d5326', 2);
  line(ctx, 'OYSTER', W / 2, H * .46, H * .105, W * .8, 'bold ' + SERIF, GOLD, '#6d5326', 2);
  line(ctx, 'HOUSE', W / 2, H * .62, H * .115, W * .72, 'bold ' + SERIF, GOLD, '#6d5326', 2);
  line(ctx, 'est.1826', W / 2, H * .83, H * .07, W * .58, 'italic ' + SERIF, GOLD);
}
function blade(k, f, s, y0, y1, d0, d1) {
  const T = .3, w = d1 - d0, dm = (d0 + d1) / 2;
  slab(k, f, s - T / 2, s + T / 2, d0, d1, y0 + .25, y1 - .25, '#2a1c15');                                  // the dark box
  slab(k, f, s - T / 2 - .12, s + T / 2 + .12, d0 - .1, d1 + .1, y1 - .25, y1, '#e8e4d8');                    // white cornice
  slab(k, f, s - T / 2 - .06, s + T / 2 + .06, d0 - .05, d1 + .05, y1, y1 + .12, '#d9d4c6');
  slab(k, f, s - T / 2 - .16, s + T / 2 + .16, d0 - .16, d1 + .16, y0, y0 + .25, '#e8e4d8');                  // deeper foot
  slab(k, f, s - T / 2 - .08, s + T / 2 + .08, d0 + .1, d1 - .1, y0 - .1, y0, '#d9d4c6');
  const h = y1 - y0 - .5;
  for (const dir of [1, -1]) side(k, f, s + dir * (T / 2 + .012), (y0 + y1) / 2, dm, w, h, dir, bladeFace, { px: 256, glow: [.2, 1.1] });
  k.box(...f.at(s, d0 / 2), .1, d0, y1 - .25, y1 - .15, '#26221f', { rot: f.rot, metal: true });                // the arm into the brick
  k.box(...f.at(s, d0 / 2), .1, d0, y0 + .3, y0 + .4, '#26221f', { rot: f.rot, metal: true });
  if (k.lod < 2) { const [x, , z] = xyz(f, s, dm, y1 + .5); k.cyl(x, z, .02, .02, y1 + .12, y1 + .5, '#26221f', { seg: 5, metal: true }); lamp(k, x, y1 + .6, z, .13); glow(k, x, y1 + .6, z, 2.4); }
}

// The oval: a carved board, "THE UNION BAR" round the top, the house in a medallion, "ye olde UNION OYSTER HOUSE" and a green ribbon.
function ovalFace(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2, cy = H * .46, rx = W * .485, ry = H * .46;
  ctx.fillStyle = '#18110c'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5b4723'; ctx.lineWidth = W * .012; ctx.beginPath(); ctx.ellipse(cx, cy, rx - W * .02, ry - W * .02, 0, 0, 7); ctx.stroke();
  arcText(ctx, 'THE UNION BAR', cx, cy, ry * .8, Math.PI * 1.06, Math.PI * 1.94, H * .082, 'bold ' + SERIF, GOLD);
  const mx = cx, my = H * .30, mr = W * .165;                                                                // the medallion: the house under a pale sky
  ctx.fillStyle = '#6f4a3a'; ctx.beginPath(); ctx.arc(mx, my, mr + 5, 0, 7); ctx.fill();
  const sky = ctx.createLinearGradient(0, my - mr, 0, my + mr); sky.addColorStop(0, '#8fb4d8'); sky.addColorStop(.5, '#d9dad0'); sky.addColorStop(1, '#8c5d49');
  ctx.save(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.clip(); ctx.fillStyle = sky; ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  ctx.fillStyle = '#9a5f48'; ctx.fillRect(mx - mr, my - mr * .25, mr * 2, mr * 1.4); ctx.fillStyle = '#3f6d58'; ctx.fillRect(mx - mr, my + mr * .35, mr * 2, mr * .14);
  ctx.fillStyle = '#e6d6a8'; for (let i = 0; i < 4; i++) ctx.fillRect(mx - mr * .85 + i * mr * .45, my - mr * .1, mr * .22, mr * .22);
  ctx.restore();
  line(ctx, 'ye olde', cx, H * .565, H * .06, W * .4, 'italic ' + SERIF, GOLD);
  line(ctx, 'UNION OYSTER', cx, H * .655, H * .083, W * .8, 'bold ' + SERIF, GOLD);
  line(ctx, 'HOUSE', cx, H * .755, H * .105, W * .5, 'bold ' + SERIF, GOLD);
  ctx.fillStyle = '#2d5a45'; ctx.beginPath(); ctx.moveTo(W * .1, H * .86); ctx.quadraticCurveTo(cx, H * .91, W * .9, H * .86); ctx.lineTo(W * .93, H * .94); ctx.quadraticCurveTo(cx, H * .99, W * .07, H * .94); ctx.closePath(); ctx.fill();
  line(ctx, 'est.1826', cx, H * .905, H * .055, W * .4, 'italic ' + SERIF, GOLD);
}
// Hanging sign on an iron bracket from the wall at s of front f: arm, scroll, two hooks, oval both sides, lamp over.
function oval(k, f, s, y, d) {
  const w = 1.15, h = 1.45, top = y + h / 2;
  for (const dir of [1, -1]) side(k, f, s + dir * .045, y, d, w, h, dir, ovalFace, { px: 512, glow: [.2, 1.1] });
  const iron = '#1c1b1b';
  beam(k, xyz(f, s, .03, top + .5), xyz(f, s, d + .55, top + .5), .06, iron, { metal: true });               // the arm
  beam(k, xyz(f, s, .06, top - .55), xyz(f, s, d * .55, top + .45), .04, iron, { metal: true });              // its brace
  for (const e of [-.3, .3]) beam(k, xyz(f, s, d + e, top + .5), xyz(f, s, d + e * .8, top - .1), .025, iron, { metal: true });   // hooks
  if (k.lod < 2) { const [x, , z] = xyz(f, s, d + .15, top + .78); k.cyl(x, z, .12, .04, top + .52, top + .66, iron, { seg: 8, metal: true }); lamp(k, x, top + .76, z, .1); glow(k, x, top + .76, z, 2); }
}

// Shop awning: a sloping brown cloth from the wall at y1 down to a valance at y0, d out.
function awning(k, f, s0, s1, y0, y1, d, colour = brown) {
  const P = (s, dd, y) => xyz(f, s, dd, y), v = .32;
  cloth(k, [P(s0, 0, y1), P(s1, 0, y1), P(s1, d, y0 + v), P(s0, d, y0 + v)], colour, [f.n[0] * (y1 - y0 - v), d, f.n[1] * (y1 - y0 - v)], brownDk);
  cloth(k, [P(s0, d, y0 + v), P(s1, d, y0 + v), P(s1, d, y0), P(s0, d, y0)], colour, [f.n[0], 0, f.n[1]], brownDk);
  for (const [s, dir] of [[s0, -1], [s1, 1]]) cloth(k, [P(s, 0, y1), P(s, d, y0 + v), P(s, d, y0), P(s, 0, y0 + v * .3)], brownDk, [f.u[0] * dir, 0, f.u[1] * dir]);
}

// The red neon lettering on its steel frame: a flat run of letters on two rails, readable from the east, mirrored from behind.
function neonFace(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  const draw = (stroke, lw, fill) => { ctx.font = `bold ${H * .96}px ${SANS}`; const kf = fit(ctx, 'UNION OYSTER HOUSE', W * .975); ctx.font = `bold ${H * .96 * kf}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText('UNION OYSTER HOUSE', W / 2, H * .53); } if (fill) { ctx.fillStyle = fill; ctx.fillText('UNION OYSTER HOUSE', W / 2, H * .53); } };
  draw('#7e2222', H * .035, '#cf3a3a');                                         // red channel letters with a darker edge
  draw('#ff9c8a', H * .008, null);                                              // the paler neon tube along each face
}
function haloFace(ctx, W, H) {
  ctx.clearRect(0, 0, W, H); ctx.shadowColor = 'rgba(255,60,50,1)'; ctx.shadowBlur = H * .25; ctx.fillStyle = 'rgba(255,70,60,.9)';
  ctx.font = `bold ${H * .96}px ${SANS}`; const kf = fit(ctx, 'UNION OYSTER HOUSE', W * .975); ctx.font = `bold ${H * .96 * kf}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('UNION OYSTER HOUSE', W / 2, H * .53);
}
function neonSign(k, c, ang, len, base, tall) {
  const u = [Math.sin(ang), -Math.cos(ang)], n = [-u[1], u[0]];       // reading direction (south-east to north-west) and the face's normal (east-north-east)
  const at = (t, d, y) => [c[0] + u[0] * t + n[0] * d, y, c[1] + u[1] * t + n[1] * d];
  const steel = '#33363a', yc = base + tall / 2, top = yc + tall / 2 + .35;
  panel(k, at(0, .06, yc), n, len, tall, neonFace, { px: 2048, glow: [.12, 2.2], double: true });
  if (k.lod > 1) return;
  if (k.lod === 0) {                                                  // the red glow it throws at night: one soft additive plane behind the letters
    const T = k.T, cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * tall * 2 / len);
    haloFace(cv.getContext('2d'), cv.width, cv.height);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, side: T.DoubleSide, fog: false });
    glows.set(m, .6); m.opacity = .6 * night;
    const mesh = new T.Mesh(new T.PlaneGeometry(len, tall * 2), m);
    mesh.position.set(...at(0, -.02, yc)); mesh.position.y += GROUND; mesh.rotation.y = Math.atan2(n[0], n[1]); mesh.renderOrder = 2; k.extras.push(mesh);
  }
  for (const y of [yc - tall / 2 - .15, top]) beam(k, at(-len / 2, -.05, y), at(len / 2, -.05, y), .09, steel, { metal: true });   // rails
  const n4 = Math.max(3, Math.round(len / 3.4));
  for (let i = 0; i <= n4; i++) {
    const t = -len / 2 + len * i / n4;
    const roof = roofAt(...(p => [p[0], p[2]])(at(t, -.05, 0)));                                                      // each post stands on whichever roof lies under it
    beam(k, at(t, -.05, roof - .1), at(t, -.05, top), .09, steel, { metal: true });                                 // posts down to the roof
    if (i && k.lod === 0) { const r0 = roofAt(...(p => [p[0], p[2]])(at(t - len / n4, -.05, 0))); beam(k, at(t - len / n4, -.05, r0), at(t, -.05, roof + 1.5), .06, steel, { metal: true }); beam(k, at(t - len / n4, -.05, r0 + 1.5), at(t, -.05, roof), .06, steel, { metal: true }); }
  }
}

// The house itself, rebuilt as a hero (`wide`, so the two plain boxes the map had here turn into zero-height placeholders and every
// other building keeps its id and colour): the map's 2-storey footprint 41 Union St joined to the little gabled building beside it on
// the south, which the photographs show as one front, 16.7 m long with a single bend. Dark red Flemish-bond brick over a timber shopfront,
// two floors of small-pane sash windows, each under a brown scalloped awning, a cream cornice, a hipped slate roof with three cream
// dormers, a fire escape on the south end, the lobster plaque by the blade sign.
const Q1 = [-7.1, -150.3];
const UNION = [UOH[0], UOH[1], Q1, UOH[3], UOH[4], UOH[5], UOH[6], UOH[7], UOH[8], UOH[9]];
const ROOF_RING = [UOH[0], UOH[1], Q1, UOH[3], UOH[4], UOH[5], UOH[9]];      // the roof ignores the small steps at the back (they belong to the Union Bar)
const EAVE = 10.4, RUN = 3.0, RISE = 3.3, TOP = EAVE + RISE;
const BRICKC = '#8c4032', BRICKDK = '#4c211a', TRIM = '#eadfbd', SLATEC = '#464a50', TARC = '#58595b', GLASSC = '#222c35';
const SILL2 = 4.75, SILL3 = 7.75, WIN_H = 1.7, WIN_W = 1.0;
const UGOODS = [[-6.2, -147.6], [8.6, -155.4], [24.8, -162.2], [29.6, -146.9], [-2.5, -137.0]];        // the 4-storey Union Goods building next door, 17.9 m
const roofAt = (x, z) => inside([x, z], UNION) ? TOP : inside([x, z], BAR) ? BAR_H : inside([x, z], UGOODS) ? 17.9 : 12;

// A polygon whose normal is made to point away from `ref` (a point inside the solid), whatever way round the corners were given.
function solid(k, P, colour, ref, finish = 0, metal = false) {
  const [a, b, c] = P, n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
  const m = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length), sg = Math.sign(n[0] * (m[0] - ref[0]) + n[1] * (m[1] - ref[1]) + n[2] * (m[2] - ref[2])) || 1;
  k.poly(P, colour, finish, n.map(v => v * sg), metal);
}

// A dormer on the roof slope of front f (eaves at E, the slope rising `rise` over `run`): a face with a small-pane window, a gable, two cheeks and two slate planes.
function dormer(k, f, s, { E = EAVE, run = RUN, rise = RISE, trim = TRIM, slate = SLATEC } = {}) {
  const d0 = -1.25, w = .46, wt = w + .26, m = rise / run, yb = -d0 * m - .075;
  const P = (ss, d, y) => xyz(f, s + ss, d, E + y), ref = P(0, -2.2, .9);
  const S = (pts, col, fin = 0) => solid(k, pts, col, ref, fin), back = -2.95, yr = -back * m;
  S([P(-wt, d0, yb), P(wt, d0, yb), P(wt, d0, yb + 1.7), P(-wt, d0, yb + 1.7)], trim);
  S([P(-w, d0 + .05, yb + .2), P(w, d0 + .05, yb + .2), P(w, d0 + .05, yb + 1.45), P(-w, d0 + .05, yb + 1.45)], GLASSC);
  if (k.lod === 0) {
    S([P(-.025, d0 + .07, yb + .2), P(.025, d0 + .07, yb + .2), P(.025, d0 + .07, yb + 1.45), P(-.025, d0 + .07, yb + 1.45)], trim);
    for (const y of [.63, 1.05]) S([P(-w, d0 + .07, yb + y), P(w, d0 + .07, yb + y), P(w, d0 + .07, yb + y + .045), P(-w, d0 + .07, yb + y + .045)], trim);
  }
  S([P(-wt - .1, d0, yb + 1.7), P(wt + .1, d0, yb + 1.7), P(0, d0, yb + 2.6)], trim);
  for (const sg of [-1, 1]) {
    S([P(sg * wt, d0, yb), P(sg * wt, back, yr - .05), P(sg * wt, back, yr + .25), P(sg * wt, d0, yb + 1.7)], trim);
    S([P(sg * (wt + .1), d0, yb + 1.7), P(0, d0, yb + 2.6), P(0, back, yr + .4), P(sg * (wt + .1), back, yr + .05)], slate, SURF.SLATE);
  }
}

// Fire escape on front f: two iron balconies in front of the windows with a stair between them.
function fireEscape(k, f, s0, s1) {
  const iron2 = '#17181a', rail = .95, near = k.lod === 0, d = 1.1;
  for (const y of [SILL2 - .02, SILL3 - .02]) {
    slab(k, f, s0, s1, 0, d, y - .07, y, iron2, { metal: true });
    beam(k, xyz(f, s0, d, y + rail), xyz(f, s1, d, y + rail), .05, iron2, { metal: true });
    for (const s of [s0, s1]) { beam(k, xyz(f, s, d, y), xyz(f, s, d, y + rail), .05, iron2, { metal: true }); beam(k, xyz(f, s, 0, y + rail), xyz(f, s, d, y + rail), .05, iron2, { metal: true }); }
    if (near) for (let s = s0 + .3; s < s1 - .1; s += .32) beam(k, xyz(f, s, d, y), xyz(f, s, d, y + rail), .025, iron2, { metal: true });
  }
  const y0 = SILL2, y1 = SILL3, a = s1 - .3, b = s0 + .4;
  for (const dd of [d - .05, d - .6]) beam(k, xyz(f, a, dd, y0), xyz(f, b, dd, y1 - .1), .06, iron2, { metal: true });
  if (near) for (let i = 1; i < 9; i++) { const t = i / 9, s = a + (b - a) * t, y = y0 + (y1 - .1 - y0) * t; beam(k, xyz(f, s, d - .02, y), xyz(f, s, d - .62, y), .05, iron2, { metal: true }); }
  beam(k, xyz(f, a, d - .05, y0), xyz(f, a, d - .05, y0 - 1.0), .05, iron2, { metal: true });                       // the drop ladder
}

// The cast lobster by the blade sign: a dark bronze plaque with the lobster in relief.
function lobsterFace(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#3b2a1f'; ctx.beginPath(); ctx.ellipse(W / 2, H / 2, W * .47, H * .47, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a07a46'; ctx.lineWidth = W * .02; ctx.beginPath(); ctx.ellipse(W / 2, H / 2, W * .43, H * .43, 0, 0, 7); ctx.stroke();
  ctx.save(); ctx.translate(W / 2, H * .52); ctx.fillStyle = '#b4713f'; ctx.strokeStyle = '#6b3d1f'; ctx.lineWidth = W * .012;
  for (const sg of [-1, 1]) {                                                          // claws, antennae and walking legs
    ctx.beginPath(); ctx.moveTo(sg * W * .08, -H * .08); ctx.quadraticCurveTo(sg * W * .3, -H * .2, sg * W * .28, -H * .34); ctx.quadraticCurveTo(sg * W * .2, -H * .3, sg * W * .22, -H * .38); ctx.quadraticCurveTo(sg * W * .08, -H * .36, sg * W * .1, -H * .2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sg * W * .03, -H * .2); ctx.quadraticCurveTo(sg * W * .08, -H * .36, sg * W * .02, -H * .42); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(sg * W * .06, -H * .02 + i * H * .06); ctx.lineTo(sg * W * .2, H * (.02 + i * .07)); ctx.stroke(); }
  }
  ctx.beginPath(); ctx.ellipse(0, -H * .05, W * .08, H * .15, 0, 0, 7); ctx.fill(); ctx.stroke();      // carapace
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0, H * (.12 + i * .055), W * (.075 - i * .005), H * .03, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-W * .1, H * .42); ctx.lineTo(0, H * .34); ctx.lineTo(W * .1, H * .42); ctx.closePath(); ctx.fill(); ctx.stroke();       // the tail fan
  ctx.restore();
}
function shopGlass(ctx, W, H) {
  ctx.fillStyle = '#1d150e'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2d2216'; ctx.fillRect(W * .04, H * .05, W * .92, H * .9);
  ctx.strokeStyle = '#120c07'; ctx.lineWidth = Math.max(2, W * .018);
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(W * i / 5, 0); ctx.lineTo(W * i / 5, H); ctx.stroke(); }
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 3); ctx.lineTo(W, H * i / 3); ctx.stroke(); }
  ctx.fillStyle = 'rgba(190,178,150,.5)'; for (const [x, y] of [[.1, .15], [.34, .55], [.55, .2], [.78, .6], [.2, .72]]) ctx.fillRect(W * x, H * y, W * .1, H * .17);       // notices and photographs
}
function doorFaceUOH(ctx, W, H) {
  ctx.fillStyle = '#2b1d15'; ctx.fillRect(0, 0, W, H);
  for (const x of [.08, .54]) { ctx.fillStyle = '#3a2b1b'; ctx.fillRect(W * x, H * .07, W * .38, H * .46); ctx.strokeStyle = '#150e09'; ctx.lineWidth = 2; ctx.strokeRect(W * x, H * .07, W * .38, H * .46); ctx.fillStyle = '#3a291c'; ctx.fillRect(W * x, H * .6, W * .38, H * .34); }
}

function unionBody(k, FA, FB, FQ) {
  const lod = k.lod, near = lod === 0;
  // ---- walls: Flemish-bond brick, the headers darker (the finish), no openings here: every window is drawn on the three street fronts below
  k.prism(UNION, 0, EAVE, { wall: BRICKC, finish: SURF.FLEMISH, blank: true }, null);
  // ---- the roof: a hipped slate slope round all sides, a flat tarred top, a chimney
  const A = tidy(ROOF_RING), Bi = inset(ROOF_RING, RUN);
  k.loft(A, EAVE, Bi, TOP, SLATEC, SURF.SLATE);
  k.cap(Bi, TOP, TARC);
  if (lod < 2) { const c = [-1.5, -159.6]; k.box(c[0], c[1], 1.5, 1.1, TOP - .3, TOP + 2.2, BRICKC, { finish: SURF.FLEMISH }); k.box(c[0], c[1], 1.8, 1.4, TOP + 2.2, TOP + 2.4, '#8d867b'); }
  if (lod > 1) return;
  for (const fr of [FA, FB, FQ]) k.sweep([fr.a, fr.b], EAVE - .12, PROFILE.cornice, '#dccfb0', { closed: false });
  // ---- the two floors of windows: tall small-pane sashes with a darker brick head, a cream sill, a brown scalloped awning over each
  const rows = [[FA, [1.4, 4.0]], [FB, [1.9, 4.9]], [FQ, [2.0]]];
  for (const [fr, list] of rows) {
    const G = gface(k, fr.a, fr.b);
    for (const s of list) for (const y of [SILL2, SILL3]) {
      G.sash(s - fr.L / 2, y, WIN_W, WIN_H, { glass: GLASSC, trim: TRIM, bars: [3, 4], lintel: BRICKDK, lintelH: .32, d: 0 });
      awning(k, fr, s - .64, s + .64, y + WIN_H - .8, y + WIN_H + .12, .7);
    }
  }
  // ---- the shopfront on all three fronts: timber pilasters, a fascia, glazed bays with notices, the doors; the brown awning runs along them
  const shop = [[FA, 3, [1]], [FB, 3, [2]], [FQ, 2, []]];
  for (const [fr, n, doors] of shop) {
    slab(k, fr, 0, fr.L, 0, .12, 2.55, 2.95, brownDk);
    for (let i = 0; i <= n; i++) slab(k, fr, fr.L * i / n - .13, fr.L * i / n + .13, 0, .14, 0, 2.95, brownDk);
    for (let i = 0; i < n; i++) {
      const s0 = fr.L * i / n + .14, s1 = fr.L * (i + 1) / n - .14;
      if (doors.includes(i)) face(k, fr, (s0 + s1) / 2, 1.2, .08, s1 - s0 - .2, 2.4, doorFaceUOH, { px: 128, glow: [.1, .9] });
      else face(k, fr, (s0 + s1) / 2, 1.7, .05, s1 - s0, 1.55, shopGlass, { px: 192, glow: [.12, 1.9] });
    }
    if (lod === 0) slab(k, fr, 0, fr.L, 0, .06, 0, .85, '#6b2f25', { finish: SURF.BRICK });
  }
  slab(k, FB, -.12, .12, 0, .2, 0, 3.8, brownDk);
  awning(k, FQ, .15, FQ.L - .15, 2.95, 3.75, 1.45);
  // ---- dormers, fire escape, the lobster
  dormer(k, FA, 2.8); dormer(k, FB, 1.1); dormer(k, FB, 5.3);
  fireEscape(k, FQ, .2, FQ.L - .25);
  face(k, FB, .9, 4.3, .07, .85, .8, lobsterFace, { px: 128, glow: [.1, .5] });
}

const NEON_AT = [1.7, -158.2], NEON_BASE = 19.4;
export const unionOyster = {
  name: 'Union Oyster House', home: 'civic', anchor: [-6, -164], height: 24, wide: true,
  outline: [UNION], error: [.12, .6, 2.5],
  build(k) {
    const FB = outer(UOH[0], UOH[1], UNION), FA = outer(UOH[9], UOH[0], UNION), FQ = outer(UOH[1], Q1, UNION), W5 = outer(BAR[1], BAR[0], BAR);
    // the red neon letters on their steel frame behind the roof
    neonSign(k, NEON_AT, -.61, 15, NEON_BASE, 2.4);
    unionBody(k, FA, FB, FQ);
    if (k.lod > 1) return;
    // ---- the shop awnings under the blade: one run of brown cloth along the front
    awning(k, FA, .15, FA.L - .15, 2.95, 3.75, 1.45);
    awning(k, FB, .15, FB.L - .2, 2.95, 3.75, 1.45);
    face(k, FB, 4.35, 2.55, .06, .3, .34, (ctx, W, H) => { ctx.fillStyle = '#e9e2d0'; ctx.fillRect(0, 0, W, H); line(ctx, '41', W / 2, H / 2, H * .72, W, 'bold ' + SERIF, '#1d1a17'); }, { px: 64, glow: [.05, .6] });
    // Deeper continuous valance, brass rails and diagonal stays.
    for (const f of [FA, FB, FQ]) {
      slab(k,f,.15,f.L-.2,1.39,1.48,2.84,3.06,'#64392b');
      slab(k,f,.15,f.L-.2,1.46,1.52,2.87,2.91,'#c19862');
      for (const s of [.22,f.L-.26]) beam(k,xyz(f,s,.15,2.42),xyz(f,s,1.4,2.98),.047,brownDk);
      if (f === FQ) slab(k,f,.12,f.L-.12,.14,.26,.82,.93,'#52372a');
    }
    // ---- the blade at the bend, up by the second and third floors, a lamp over it
    blade(k, FB, 0, 5.15, 8.35, .12, 1.4);
    // ---- The Union Bar: dark front with gold lettering, and the oval sign on its bracket
    slab(k, W5, .3, W5.L - .2, 0, .14, 3.0, 3.62, '#2c2f27');
    face(k, W5, W5.L / 2 + .05, 3.31, .16, W5.L - 1.0, .5, (ctx, W, H) => { ctx.fillStyle = '#26301f'; ctx.fillRect(0, 0, W, H); line(ctx, 'THE UNION BAR', W / 2, H * .53, H * .62, W * .62, 'bold ' + SERIF, GOLD); ctx.strokeStyle = '#6d5326'; ctx.lineWidth = 3; ctx.strokeRect(3, 3, W - 6, H - 6); }, { px: 512, glow: [.1, .8] });
    awning(k, W5, .4, W5.L - .4, 2.6, 3.0, .8, '#3b2a24');
    oval(k, W5, 2.4, 5.1, 1.55);
  },
};

// ============================================================================================================================
// CHEERS, 84 Beacon Street (beacon metres, drawn in backbay so it can be placed by the district that shows it). Hampshire House: red brick
// above a rusticated limestone base, with the Bull & Finch pub in the area-way, down the stairs behind the iron fence.
const BEACON_84 = [[-251.4, 258.0], [-266.5, 262.5], [-273.2, 240.8], [-257.8, 236.4]];
const B = p => convert('beacon', 'backbay', p[0], p[1]);
const ring84 = BEACON_84.map(B);
const stone = '#cdc7b8', stoneDk = '#a9a59b', iron = '#19191b', brass = '#b89a46', awn = '#e8dfc8';

// The "Cheers" plaque: cream-grey board with a black edge and notched corners, gold script, EST. 1895 and the pointing hand.
function cheersFace(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  const n = W * .12, path = (i) => { ctx.beginPath(); ctx.moveTo(i + n, i); ctx.lineTo(W - i - n, i); ctx.quadraticCurveTo(W - i - n, i + n, W - i, i + n); ctx.lineTo(W - i, H - i - n); ctx.quadraticCurveTo(W - i - n, H - i - n, W - i - n, H - i); ctx.lineTo(i + n, H - i); ctx.quadraticCurveTo(i + n, H - i - n, i, H - i - n); ctx.lineTo(i, i + n); ctx.quadraticCurveTo(i + n, i + n, i + n, i); ctx.closePath(); };
  path(2); ctx.fillStyle = '#16120f'; ctx.fill(); path(W * .03); ctx.fillStyle = '#b9b19b'; ctx.fill();
  path(W * .06); ctx.strokeStyle = '#3a342b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.translate(W / 2, H * .36); ctx.rotate(-.07);
  ctx.font = `italic bold ${H * .27}px ${SCRIPT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = H * .035; ctx.strokeStyle = '#2a1a10'; ctx.strokeText('Cheers', 5, 7); ctx.fillStyle = '#e6b83c'; ctx.fillText('Cheers', 0, 0);
  ctx.restore();
  ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = H * .02; ctx.beginPath(); ctx.moveTo(W * .26, H * .55); ctx.quadraticCurveTo(W * .5, H * .5, W * .78, H * .5); ctx.stroke();
  line(ctx, 'EST. 1895', W / 2, H * .66, H * .075, W * .5, SERIF, '#2c261e');
  ctx.fillStyle = '#e7e1d2'; ctx.beginPath();                                                              // the pointing hand
  ctx.moveTo(W * .36, H * .76); ctx.lineTo(W * .58, H * .75); ctx.lineTo(W * .68, H * .83); ctx.lineTo(W * .62, H * .85); ctx.lineTo(W * .56, H * .81); ctx.lineTo(W * .58, H * .88); ctx.lineTo(W * .4, H * .89); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8f8878'; ctx.lineWidth = 2; ctx.stroke();
}
function menuFace(ctx, W, H, cheers) {
  ctx.fillStyle = '#7b5e32'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = cheers ? '#d9d1ba' : '#efe9d9'; ctx.fillRect(W * .07, H * .05, W * .86, H * .9);
  if (cheers) { ctx.font = `italic bold ${H * .2}px ${SCRIPT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#6a5a2a'; ctx.fillText('Cheers', W / 2, H * .4); line(ctx, 'EST. 1895', W / 2, H * .62, H * .07, W * .7, SERIF, '#3a342b'); }
  else { ctx.fillStyle = '#b73a2c'; ctx.fillRect(W * .12, H * .09, W * .76, H * .12); ctx.fillStyle = '#4a4338'; for (let i = 0; i < 9; i++) ctx.fillRect(W * .14, H * (.28 + i * .07), W * (.4 + (i % 3) * .12), H * .02); }
}
// The Bull & Finch banner on its pole: yellow, pointed foot, script and a crest.
function bannerFace(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H * .86); ctx.lineTo(W / 2, H); ctx.lineTo(0, H * .86); ctx.closePath(); ctx.fillStyle = '#d6a32a'; ctx.fill();
  ctx.strokeStyle = '#5c4210'; ctx.lineWidth = W * .035; ctx.stroke();
  ctx.save(); ctx.translate(W / 2, H * .36); ctx.rotate(-.08); ctx.font = `italic bold ${H * .15}px ${SCRIPT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3a280c'; ctx.fillText('Cheers', 0, 0); ctx.restore();
  ctx.fillStyle = '#3a280c'; ctx.beginPath(); ctx.arc(W / 2, H * .62, W * .2, 0, 7); ctx.fill(); ctx.fillStyle = '#d6a32a'; ctx.beginPath(); ctx.arc(W / 2, H * .62, W * .15, 0, 7); ctx.fill();
  line(ctx, 'BULL & FINCH', W / 2, H * .83, H * .04, W * .8, SERIF, '#3a280c');
}
function flagFace(ctx, W, H) {
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#b5242c'; for (let i = 0; i < 13; i += 2) ctx.fillRect(0, i * H / 13, W, H / 13);
  ctx.fillStyle = '#243a78'; ctx.fillRect(0, 0, W * .42, H * 7 / 13);
  ctx.fillStyle = '#fff'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) ctx.fillRect(W * (.04 + c * .065), H * (.04 + r * .09), 3, 3);
}
// Rusticated stone arch window: stone ring, white sash window, warm lit room behind the glass.
function archFace(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  const r = W / 2, p = (i) => { ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i, r); ctx.arc(r, r, r - i, Math.PI, 0); ctx.lineTo(W - i, H); ctx.closePath(); };
  p(0); ctx.fillStyle = '#e6e0d0'; ctx.fill(); p(W * .06); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6f5a3a'); g.addColorStop(.5, '#caa769'); g.addColorStop(1, '#8a6c3c'); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#efeadc'; ctx.lineWidth = W * .035;
  ctx.beginPath(); ctx.moveTo(W / 2, W * .12); ctx.lineTo(W / 2, H); ctx.moveTo(W * .06, H * .62); ctx.lineTo(W * .94, H * .62); ctx.moveTo(W * .06, W * .5); ctx.lineTo(W * .94, W * .5); ctx.stroke();
  ctx.lineWidth = W * .05; p(W * .05); ctx.stroke();
}
// The railing of the balcony: rails, balusters and a repeating scroll, painted with clear gaps.
function railFace(ctx, W, H, pitch) {
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#19191b'; ctx.strokeStyle = '#19191b';
  ctx.fillRect(0, 0, W, H * .08); ctx.fillRect(0, H * .9, W, H * .1); ctx.fillRect(0, H * .72, W, H * .035);
  for (let x = pitch / 2; x < W; x += pitch) { ctx.fillRect(x - 1.5, 0, 3, H); ctx.beginPath(); ctx.arc(x + pitch / 2, H * .45, pitch * .22, 0, 7); ctx.lineWidth = 2.2; ctx.stroke(); }
}
// The pit of the stair down to the pub, seen from above: steps going down into the dark.
function pitFace(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#040404'); g.addColorStop(1, '#4a4a46'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const y = H * (.05 + i * .13); ctx.fillStyle = `rgba(${14 + i * 9},${14 + i * 9},${12 + i * 9},1)`; ctx.fillRect(W * .05, y, W * .9, H * .035); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(W * .05, y + H * .035, W * .9, H * .05); }
}
const doorFace = (ctx, W, H) => { ctx.fillStyle = '#18251d'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#2c4a3a'; for (const x of [.1, .54]) { ctx.fillRect(W * x, H * .06, W * .36, H * .38); ctx.fillRect(W * x, H * .52, W * .36, H * .4); } ctx.fillStyle = brass; ctx.fillRect(W * .46, H * .5, W * .02, H * .1); };

// A dome awning over an arched window: a half-ellipsoid cut by the wall, with a short valance round its rim.
function shell(k, f, s, y0, rx, ry, rd, colour = awn) {
  const seg = k.lod ? 10 : 24, rings = k.lod ? 3 : 7, P = (th, ph) => { const cp = Math.cos(ph), sp = Math.sin(ph); return xyz(f, s + Math.cos(th) * rx * cp, Math.sin(th) * rd * cp, y0 + .22 + sp * ry); };
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
    const a0 = Math.PI * i / seg, a1 = Math.PI * (i + 1) / seg, b0 = Math.PI / 2 * j / rings, b1 = Math.PI / 2 * (j + 1) / rings, am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
    const nrm = [f.u[0] * Math.cos(am) * Math.cos(bm) / rx + f.n[0] * Math.sin(am) * Math.cos(bm) / rd, Math.sin(bm) / ry, f.u[1] * Math.cos(am) * Math.cos(bm) / rx + f.n[1] * Math.sin(am) * Math.cos(bm) / rd];
    const q = [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];
    cloth(k, j === rings - 1 ? q.slice(0, 3) : q, i % 2 ? '#e6dcc2' : colour, nrm, '#cfc6ae');
  }
  for (let i = 0; i < seg; i++) { const a0 = Math.PI * i / seg, a1 = Math.PI * (i + 1) / seg, am = (a0 + a1) / 2; const lo = th => xyz(f, s + Math.cos(th) * rx, Math.sin(th) * rd, y0), hi = th => xyz(f, s + Math.cos(th) * rx, Math.sin(th) * rd, y0 + .22); cloth(k, [lo(a0), lo(a1), hi(a1), hi(a0)], colour, [f.u[0] * Math.cos(am) + f.n[0] * Math.sin(am), 0, f.u[1] * Math.cos(am) + f.n[1] * Math.sin(am)], '#cfc6ae'); }
}
// A barrel-vault canopy that runs out from the wall: half a cylinder, axis along d.
function vault(k, f, s, y0, r, ry, d1, colour = awn) {
  const seg = k.lod ? 6 : 10, P = (a, d) => xyz(f, s + Math.cos(a) * r, d, y0 + Math.sin(a) * ry);
  for (let i = 0; i < seg; i++) { const a0 = Math.PI * i / seg, a1 = Math.PI * (i + 1) / seg, am = (a0 + a1) / 2; cloth(k, [P(a0, 0), P(a1, 0), P(a1, d1), P(a0, d1)], i % 2 ? '#e6dcc2' : colour, [f.u[0] * Math.cos(am) / r, Math.sin(am) / ry, f.u[1] * Math.cos(am) / r], '#cfc6ae'); }
  for (const [e, dir] of [[-1, 1], [1, -1]]) cloth(k, [xyz(f, s + e * r, 0, y0 - .25), xyz(f, s + e * r, d1, y0 - .25), xyz(f, s + e * r, d1, y0), xyz(f, s + e * r, 0, y0)], colour, [f.u[0] * e, 0, f.u[1] * e], '#cfc6ae');
}
// Iron fence along s0..s1 at d: posts with a finial, a top and bottom rail, and spear-tipped bars.
function fence(k, f, s0, s1, d, h = 1.25) {
  const L = s1 - s0, pitch = .13, n = Math.max(2, Math.round(L / pitch)), post = Math.max(1, Math.round(L / 3.1));
  const bx = (s, dd, w, y0, y1) => { const [x, , z] = xyz(f, s, dd, 0); k.box(x, z, w, w, y0, y1, iron, { rot: f.rot, metal: true }); };
  slab(k, f, s0 - .1, s1 + .1, d - .16, d + .16, 0, .32, stoneDk, { finish: SURF.GRANITE });
  k.box(...f.at((s0 + s1) / 2, d), L, .05, .45, .5, iron, { rot: f.rot, metal: true }); k.box(...f.at((s0 + s1) / 2, d), L, .05, h - .08, h, iron, { rot: f.rot, metal: true });
  if (k.lod) {                                                                                  // far off: the bars as one painted screen
    face(k, f, (s0 + s1) / 2, .32 + (h - .32) / 2, d + .02, L, h - .32, (ctx, W, H) => { ctx.clearRect(0, 0, W, H); ctx.fillStyle = iron; const p = W / n; for (let i = 0; i <= n; i++) ctx.fillRect(i * p - 1.5, 0, 3, H); ctx.fillRect(0, H * .08, W, H * .05); ctx.fillRect(0, H * .86, W, H * .05); }, { px: Math.min(2048, Math.round(L * 110)), glow: [0, 0], double: true });
  } else for (let i = 0; i <= n; i++) {
    const s = s0 + L * i / n; bx(s, d, .05, .32, h);
    if (i % 2 === 0) { const [x, , z] = xyz(f, s, d, 0); k.cyl(x, z, .035, 0, h, h + .13, iron, { seg: 4, metal: true }); }
  }
  for (let i = 0; i <= post; i++) { const s = s0 + L * i / post; bx(s, d, .1, .32, h + .22); const [x, , z] = xyz(f, s, d, 0); k.cyl(x, z, .08, 0, h + .22, h + .46, iron, { seg: 6, metal: true }); }
}

export const cheers = {
  name: 'Cheers, Hampshire House front', home: 'backbay', anchor: B([-259, 260]), height: 15, bare: true, open: true,
  outline: [ring84], error: [.12, .6, 2.5],
  build(k, district) {
    if (district && district !== 'beacon') return;   // backbay and common draw 84 Beacon St as a different building: the front is placed against beacon's wall
    const near = k.lod === 0, west = B([-266.5, 262.5]);
    const f = outer(west, B([-251.4, 258.0]), ring84), L = f.L;                         // the Beacon Street front, s from the Brimmer Street corner eastward
    const fw = outer(west, B([-273.2, 240.8]), ring84);                                 // the flank on Brimmer Street
    const wc = Math.hypot(fw.a[0] - west[0], fw.a[1] - west[1]) < 1 ? 0 : fw.L, wd = wc ? -1 : 1, S = t => wc + wd * t;   // s measured from the corner
    const span = (fr, t0, t1) => [Math.min(S(t0), S(t1)), Math.max(S(t0), S(t1))];
    // ---- paving: the map's street runs right up to this whole row of walls, so lay the sidewalk the photographs show, in the world's own brick and granite,
    // level with the pavement the rest of the map has (the surface 4 mm up, the kerb top 12 mm up and its face down to the road at 0.15 m, like world.js's kerbs).
    // It runs the length of the block, from the Brimmer Street corner to the side street, with a kerb return at each end, so it starts and stops where a sidewalk does.
    const PAVE = '#7a4535', KERB = '#9a978f', END = 115, DEPTH = 3.4, FLANK = 2.6;
    const walk = (fr, s0, s1, d1) => {
      k.poly([xyz(fr, s0, 0, .004), xyz(fr, s1, 0, .004), xyz(fr, s1, d1, .004), xyz(fr, s0, d1, .004)], PAVE, SURF.PAVING, [0, 1, 0]);
      slab(k, fr, s0, s1, d1 - .3, d1, -.15, .012, KERB, { finish: SURF.GRANITE });
    };
    walk(f, -.4, END, DEPTH);
    slab(k, f, END, END + .3, 0, DEPTH, -.15, .012, KERB, { finish: SURF.GRANITE });                      // the kerb return where the block ends
    walk(fw, ...span(fw, 0, 11.5), FLANK);
    { const C = f.at(0, 0), K = [C[0] + f.n[0] * DEPTH + fw.n[0] * FLANK, C[1] + f.n[1] * DEPTH + fw.n[1] * FLANK];                   // the corner between the two walks
      const up = q => [q[0], .004, q[1]];
      k.poly([up(C), up(f.at(0, DEPTH)), up(K), up(fw.at(wc, FLANK))], PAVE, SURF.PAVING, [0, 1, 0]);
      k.box(K[0], K[1], .36, .36, -.15, .012, KERB, { rot: f.rot, finish: SURF.GRANITE }); }
    slab(k, fw, ...span(fw, 11.5, 11.8), 0, FLANK, -.15, .012, KERB, { finish: SURF.GRANITE });           // the kerb return at the far end of the flank walk
    if (k.lod > 1) return;
    // ---- the limestone base with a granite plinth, and a string course under the balcony
    pane(k, f, 0, L, 0, 4.35, stone, { d: .05, finish: SURF.ASHLAR });
    slab(k, f, -.02, L + .02, 0, .22, 0, .55, stoneDk, { finish: SURF.GRANITE });
    slab(k, f, -.02, L + .02, 0, .5, 4.2, 4.38, '#b9b3a4', { finish: SURF.ASHLAR });
    pane(k, fw, ...span(fw, 0, 15), 0, 4.35, stone, { d: .05, finish: SURF.ASHLAR });
    slab(k, fw, ...span(fw, 0, 15), 0, .22, 0, .55, stoneDk, { finish: SURF.GRANITE });
    // ---- arched windows: a stone ring, white sashes and a lit room behind the glass
    for (const [fr, s] of [[f, 2.8], [f, 7.1], [f, 10.8], [fw, S(3.2)], [fw, S(7.6)], [fw, S(12.0)]]) {
      const w = 1.85, y0 = 1.3, h = 2.6, ring = '#e9e3d4';
      archBand(k, fr, s, y0 + h - w / 2, w / 2, w / 2 + .3, 0, .16, ring, { finish: SURF.ASHLAR, seg: near ? 14 : 7 });
      for (const e of [-1, 1]) slab(k, fr, s + e * (w / 2 + .15) - .15, s + e * (w / 2 + .15) + .15, 0, .16, y0 - .1, y0 + h - w / 2, ring, { finish: SURF.ASHLAR });
      face(k, fr, s, y0 + h / 2, .08, w, h, archFace, { px: 192, glow: [.1, 1.6] });
    }
    // ---- the three shell awnings over the front windows
    for (const s of [2.8, 7.1, 10.8]) shell(k, f, s, 2.85, 1.15, 1.05, 1.25);
    // ---- the iron balcony on its scroll brackets, and the two flagpoles with the Stars and Stripes and the Bull & Finch banner
    const B0 = .1, B1 = L - .3, by = 4.4, bl = B1 - B0;
    slab(k, f, B0, B1, 0, 1.0, by - .12, by, iron, { metal: true });
    k.box(...f.at((B0 + B1) / 2, 1.0), bl, .06, by + .96, by + 1.04, iron, { rot: f.rot, metal: true });
    face(k, f, (B0 + B1) / 2, by + .5, 1.0, bl, 1.0, (ctx, W, H) => railFace(ctx, W, H, W / (bl / .13)), { px: 2048, glow: [0, 0], double: true });
    for (const [s, dir] of [[B0, -1], [B1, 1]]) side(k, f, s, by + .5, .5, 1.0, 1.0, dir, (ctx, W, H) => railFace(ctx, W, H, W / 7), { px: 128, glow: [0, 0], double: true });
    for (let s = B0 + .8; s < B1; s += 2.9) { beam(k, xyz(f, s, .95, by - .12), xyz(f, s, .08, by - .8), .07, iron, { metal: true }); if (near) beam(k, xyz(f, s, .6, by - .12), xyz(f, s, .08, by - .5), .04, iron, { metal: true }); }
    for (const [s, flag] of [[5.2, 'us'], [12.4, 'banner']]) {
      beam(k, xyz(f, s, .08, 5.9), xyz(f, s, 2.6, 8.2), .07, '#8e8e8a', { metal: true });
      if (flag === 'us') side(k, f, s, 7.05, 1.55, 1.5, 1.0, 1, flagFace, { px: 256, glow: [0, .15], double: true });
      else side(k, f, s, 6.75, 1.55, .85, 1.75, 1, bannerFace, { px: 256, glow: [.05, .7], double: true });
    }
    // ---- the area-way: iron fence, a return at the corner, the stairs down to the pub, the menu boards
    fence(k, f, -.1, 12.55, 2.35);
    side(k, f, -.1, .78, 1.3, 2.15, .95, -1, (ctx, W, H) => { ctx.clearRect(0, 0, W, H); ctx.fillStyle = iron; for (let i = 0; i <= 16; i++) ctx.fillRect(i * W / 16 - 1.5, 0, 3, H); ctx.fillRect(0, H * .08, W, H * .05); ctx.fillRect(0, H * .86, W, H * .05); }, { px: 256, glow: [0, 0], double: true });
    panel(k, xyz(f, 11.95, 1.35, .03), f.n, 1.5, 1.7, pitFace, { px: 128, glow: [0, 0], flat: true });
    beam(k, xyz(f, 12.75, .5, .85), xyz(f, 12.75, 2.2, 1.05), .05, brass, { metal: true });            // the brass handrail down the stairs
    // ---- steps up to the Hampshire House door, under the canopy on brass poles
    for (let i = 0; i < 4; i++) slab(k, f, 13.0, 15.1, 0, 2.3 - .55 * i, 0, .16 * (i + 1), stoneDk, { finish: SURF.GRANITE });
    face(k, f, 14.05, 2.1, .08, 1.5, 3.0, doorFace, { px: 160, glow: [.1, 1.0] });
    face(k, f, 12.35, 2.4, .08, .32, .34, (ctx, W, H) => { ctx.fillStyle = '#ece6d6'; ctx.fillRect(0, 0, W, H); line(ctx, '84', W / 2, H / 2, H * .7, W, 'bold ' + SERIF, '#1d1a17'); }, { px: 64, glow: [.05, .5] });
    for (const sg of [-1, 1]) { const s = 14.05 + sg * 1.1; beam(k, xyz(f, s, .15, 1.0), xyz(f, s, 2.4, .26 + .9), .045, iron, { metal: true }); beam(k, xyz(f, s, .15, .55), xyz(f, s, 2.4, .26 + .35), .03, iron, { metal: true }); }
    vault(k, f, 14.05, 2.95, 1.35, 1.2, 3.0);
    for (const s of [12.7, 15.4]) { const [x, , z] = xyz(f, s, 3.0, 0); k.cyl(x, z, .035, .035, 0, 2.95, brass, { seg: 6, metal: true }); }
    face(k, f, 14.05, 3.12, 3.03, 2.7, .3, (ctx, W, H) => { ctx.fillStyle = awn; ctx.fillRect(0, 0, W, H); line(ctx, 'HAMPSHIRE HOUSE', W / 2, H * .55, H * .52, W * .94, SERIF, '#3b342a'); }, { px: 384, glow: [.04, .5] });
    // ---- the Cheers plaque on its tall iron gatepost by the stairs, bracket arm over it and a goose-neck lamp on top
    const sp = 11.3, sd = 2.35;
    k.box(...f.at(sp, sd), .12, .12, 0, 3.95, iron, { rot: f.rot, metal: true });
    { const [x, , z] = xyz(f, sp, sd, 0); k.cyl(x, z, .09, 0, 3.95, 4.2, iron, { seg: 6, metal: true }); }
    beam(k, xyz(f, sp, sd, 3.9), xyz(f, sp + .1, sd - .1, 4.25), .04, iron, { metal: true });                  // the lamp's goose neck
    beam(k, xyz(f, sp + .1, sd - .1, 4.25), xyz(f, sp + .5, sd - .1, 4.3), .04, iron, { metal: true });
    for (const dir of [1, -1]) side(k, f, sp + dir * .02, 3.05, sd, 1.0, 1.1, dir, cheersFace, { px: 512, glow: [.18, 1.2] });
    { const [x, , z] = xyz(f, sp + .5, sd - .1, 4.3); k.cyl(x, z, .17, .05, 4.12, 4.3, iron, { seg: 8, metal: true }); lamp(k, x, 4.28, z, .08); glow(k, x, 4.3, z, 2.4); }
    for (const [s, c, w] of [[9.55, false, .5], [10.15, true, .55], [10.75, false, .5]]) face(k, f, s, .85, 2.39, w, .8, (ctx, W, H) => menuFace(ctx, W, H, c), { px: 128, glow: [.15, .8] });
    { const [x, , z] = xyz(f, 14.05, 3.2, 3.15); glow(k, x, 3.0, z, 3.2, .4); }
  },
};

// ============================================================================================================================
// JACOB WIRTH, 31-37 Stuart Street (common metres), the Theatre District's German beer hall since 1868. The map's plain 3-storey block
// here drew a brownstone row house with a stoop; the photographs show a cream-painted brick house of 1844 with two bow fronts, brown-stone
// heads and sills, black louvred shutters, a green copper gutter, a slate roof with four brown dormers and a chimney, standing on a black
// cast-iron shopfront under a long dark sign board in gold letters. Rebuilt as a hero (`wide`: the map's box becomes a zero-height
// placeholder, so no other building changes). The party wall on the west end is the red brick the 2010 photograph shows.
// Facing Stuart Street to the south; s runs west to east.
const JW = [[140.0, 445.1], [125.8, 442.7], [121.2, 471.3], [135.5, 472.8]];
const JW_E = 11.4, JW_RUN = 3.0, JW_RISE = 2.7, JW_TOP = JW_E + JW_RISE;
const CREAM = '#d8c9a5', JW_RED = '#8a4537', COPPER = '#5f8a76', STONE = '#a0704e', SHUT = '#262c27', CAST = '#1c1f22', WOOD = '#34261b', DORM = '#5a3c2b';

function jwBand(ctx, W, H) {
  ctx.fillStyle = '#2b1e14'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#6d5326'; ctx.lineWidth = H * .025; ctx.strokeRect(H * .05, H * .07, W - H * .1, H * .86);
  ctx.letterSpacing = `${H * .09}px`;
  line(ctx, 'JACOB   WIRTH   CO.', W / 2, H * .43, H * .62, W * .93, 'bold ' + SERIF, GOLD);
  ctx.letterSpacing = `${H * .03}px`;
  line(ctx, '31 - 37   STUART   ST.', W * .42, H * .82, H * .17, W * .38, 'bold ' + SERIF, GOLD);
  ctx.letterSpacing = '0px';
}
function jwBoard(ctx, W, H) {
  ctx.fillStyle = '#2a1f15'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#7a6128'; ctx.lineWidth = W * .035; ctx.strokeRect(W * .05, W * .05, W * .9, H - W * .1);
  line(ctx, '31-37', W / 2, H * .12, H * .06, W * .6, SERIF, GOLD); line(ctx, 'STUART ST.', W / 2, H * .18, H * .045, W * .6, SERIF, GOLD);
  line(ctx, 'JACOB WIRTH', W / 2, H * .33, H * .075, W * .78, 'bold ' + SERIF, GOLD); line(ctx, 'CO.', W / 2, H * .41, H * .07, W * .4, 'bold ' + SERIF, GOLD);
  line(ctx, 'Restaurant', W / 2, H * .55, H * .085, W * .84, 'italic bold ' + SERIF, GOLD);
  line(ctx, 'ESTABLISHED', W / 2, H * .75, H * .045, W * .72, SERIF, GOLD); line(ctx, '1868', W / 2, H * .81, H * .06, W * .5, 'bold ' + SERIF, GOLD);
}
function jwGlass(ctx, W, H) {                       // a lit tavern window: dark wood, warm lamps, a shelf of glasses
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c130b'); g.addColorStop(.55, '#3a2a18'); g.addColorStop(1, '#241a10'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#6a4a22'; ctx.fillRect(0, H * .5, W, H * .03);
  for (let i = 0; i < 3; i++) { const x = W * (.2 + i * .3); ctx.fillStyle = '#e0b060'; ctx.beginPath(); ctx.arc(x, H * .2, W * .035, 0, 7); ctx.fill(); ctx.fillRect(x - 1, 0, 2, H * .17); }
  ctx.fillStyle = 'rgba(210,170,100,.45)'; for (let i = 0; i < 10; i++) ctx.fillRect(W * (.06 + i * .09), H * .36, W * .04, H * .13);
  ctx.strokeStyle = '#0e0905'; ctx.lineWidth = W * .02; for (const x of [.5]) { ctx.beginPath(); ctx.moveTo(W * x, 0); ctx.lineTo(W * x, H); ctx.stroke(); }
}
function jwDoor(ctx, W, H) {
  ctx.fillStyle = '#7b5230'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#2a2218'; ctx.fillRect(W * .14, H * .1, W * .72, H * .5); ctx.fillStyle = 'rgba(224,176,96,.5)'; ctx.fillRect(W * .14, H * .1, W * .72, H * .5);
  ctx.strokeStyle = '#3d2814'; ctx.lineWidth = W * .05; ctx.strokeRect(W * .12, H * .08, W * .76, H * .54); ctx.fillStyle = '#5b3c20'; ctx.fillRect(W * .14, H * .68, W * .72, H * .26);
}
function neonText(text, col) {
  return (ctx, W, H) => { ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#17110c'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(3, 3, W - 6, H - 6); line(ctx, text, W / 2, H / 2, H * .58, W * .86, 'bold ' + SANS, col); };
}
function clockFace(ctx, W, H) {
  ctx.clearRect(0, 0, W, H); const r = W / 2;
  ctx.fillStyle = '#17120d'; ctx.beginPath(); ctx.arc(r, r, r, 0, 7); ctx.fill(); ctx.fillStyle = '#efe7d0'; ctx.beginPath(); ctx.arc(r, r, r * .82, 0, 7); ctx.fill();
  ctx.fillStyle = '#17120d'; ctx.font = `bold ${r * .26}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; ctx.fillText(String(i), r + Math.sin(a) * r * .64, r - Math.cos(a) * r * .64); }
  ctx.strokeStyle = '#17120d'; ctx.lineCap = 'round'; for (const [a, l, w] of [[-.55, .48, r * .07], [1.9, .66, r * .05]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(r, r); ctx.lineTo(r + Math.sin(a) * r * l, r - Math.cos(a) * r * l); ctx.stroke(); }
}

// A shuttered window on face G at t (from the middle of the wall): small-pane sash, stone head and sill, a louvred shutter each side.
function jwWindow(k, G, t, y, w, h, shut = .4) {
  G.sash(t, y, w, h, { glass: GLASSC, trim: '#e6e3d8', bars: [2, 3], lintel: STONE, lintelH: .3, sillColour: STONE, d: 0 });
  if (k.lod < 2) for (const e of [-1, 1]) G.box(t + e * (w / 2 + .1 + shut / 2), shut, y - .05, y + h + .08, 0, .09, SHUT);
}
// A bow front: three flat faces of a half-hexagon, two floors of windows, a copper cap.
function jwBow(k, f, sc, y0, y1) {
  const C = [[-2.2, 0], [-1.05, .85], [1.05, .85], [2.2, 0]].map(([s, d]) => f.at(sc + s, d));
  for (let i = 0; i < 3; i++) k.wall(C[i], C[i + 1], y0, y1, { wall: CREAM, finish: SURF.NONE, blank: true });
  k.cap(C, y1 + .05, COPPER); k.cap(C, y0, WOOD, 0, true);
  if (k.lod > 1) return;
  for (let i = 0; i < 3; i++) {
    const G = gface(k, C[i], C[i + 1]), mid = i === 1;
    for (const y of [JW_S1, JW_S2]) jwWindow(k, G, 0, y, mid ? .9 : .75, 1.7, mid ? .38 : .3);
    beam(k, [C[i][0], y1 + .08, C[i][1]], [C[i + 1][0], y1 + .08, C[i + 1][1]], .22, COPPER);
  }
}
const JW_S1 = 5.85, JW_S2 = 8.9;

function jwBody(k, F) {
  const lod = k.lod, L = F.L;
  // ---- walls: cream painted brick on the street front and the east side, the red brick party wall on the west end
  k.prism(JW, 0, JW_E, (i, a, b) => ((a[1] + b[1]) / 2 > 466) ? { wall: CREAM, finish: SURF.NONE, blank: true } : ((a[0] + b[0]) / 2 < 128) ? { wall: JW_RED, finish: SURF.FLEMISH, blank: true } : { wall: '#b9a984', finish: SURF.NONE, blank: true }, null);
  // ---- hipped slate roof, tarred top, chimney
  const A = tidy(JW), Bi = inset(JW, JW_RUN);
  k.loft(A, JW_E, Bi, JW_TOP, SLATEC, SURF.SLATE);
  k.cap(Bi, JW_TOP, TARC);
  if (lod < 2) { const [x, z] = F.at(7.3, -4.4); k.box(x, z, 1.5, 1.1, JW_TOP - .4, JW_TOP + 3.0, '#92453a', { rot: F.rot, finish: SURF.BRICK }); k.box(x, z, 1.8, 1.4, JW_TOP + 3.0, JW_TOP + 3.2, '#8d867b', { rot: F.rot }); }
  if (lod > 1) return;
  // ---- the copper gutter along the front, bows, flat windows and dormers
  slab(k, F, -.05, L + .05, 0, .3, JW_E - .12, JW_E + .1, COPPER);
  const Gf = gface(k, F.a, F.b);
  for (const s of [1.3, L - 1.3]) jwWindow(k, Gf, s - L / 2, JW_S1, 1.0, 1.7, .42), jwWindow(k, Gf, s - L / 2, JW_S2, 1.0, 1.7, .42);
  for (const sc of [L * .353, L * .68]) jwBow(k, F, sc, 5.6, JW_E);
  for (const s of [L * .12, L * .35, L * .665, L * .88]) dormer(k, F, s, { E: JW_E, run: JW_RUN, rise: JW_RISE, trim: DORM });
  // ---- the cast-iron shopfront: stone plinth, black frame, tall lit windows, doors, slender columns with gilt capitals
  slab(k, F, -.05, L + .05, 0, .32, 0, .5, '#6a6258', { finish: SURF.GRANITE });
  pane(k, F, 0, L, .5, 4.0, CAST, { d: .1 });
  const bays = [[3.45, 5.4], [5.55, 6.9], [8.55, 9.9], [10.05, 11.8]];
  for (const [s0, s1] of bays) face(k, F, (s0 + s1) / 2, 2.35, .14, s1 - s0 - .05, 3.0, jwGlass, { px: 192, glow: [.12, 1.9] });
  for (const s of [2.45, L - 1.75]) face(k, F, s, 1.35, .14, 1.05, 2.5, jwDoor, { px: 128, glow: [.1, .7] });
  face(k, F, .95, 1.35, .14, 1.15, 2.5, (ctx, W, H) => { ctx.fillStyle = '#4a3220'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#5b3c20'; ctx.fillRect(W * .12, H * .1, W * .76, H * .8); }, { px: 64, glow: [.05, .3] });
  face(k, F, L - .55, 2.35, .14, .75, 3.0, jwGlass, { px: 96, glow: [.12, 1.6] });
  face(k, F, 7.65, 1.95, .2, 1.3, 3.5, jwBoard, { px: 256, glow: [.2, 1.1] });
  for (const s of [.18, 3.35, 5.45, 6.95, 8.45, 9.95, 11.9, L - .18]) {
    const [x, , z] = xyz(F, s, .28, 0);
    k.cyl(x, z, .11, .1, .5, 3.9, CAST, { seg: 8, metal: true });
    k.cyl(x, z, .15, .15, 3.75, 3.98, '#b89448', { seg: 8, metal: true });
    k.cyl(x, z, .15, .15, .5, .62, '#b89448', { seg: 8, metal: true });
  }
  face(k, F, 4.4, 3.2, .16, .95, .3, neonText('BEER', '#ff4a38'), { px: 128, glow: [.2, 2.4] });
  face(k, F, 10.9, 3.2, .16, .85, .3, neonText('ALE', '#5a8bff'), { px: 128, glow: [.2, 2.4] });
  // ---- the dark sign board with its gold lettering, the cornice over it, the EST. 1868 tab and the clock on its bracket
  slab(k, F, -.1, L + .1, 0, .42, 3.98, 5.55, WOOD);
  face(k, F, L / 2, 4.76, .44, L - .1, 1.45, jwBand, { px: 2048, glow: [.18, 1.1] });
  slab(k, F, -.2, L + .2, 0, .6, 5.55, 5.78, WOOD);
  slab(k, F, 7.15, 8.15, 0, .5, 5.78, 6.12, WOOD);
  face(k, F, 7.65, 5.95, .52, .9, .26, (ctx, W, H) => { ctx.fillStyle = '#2b1e14'; ctx.fillRect(0, 0, W, H); line(ctx, 'EST. 1868', W / 2, H / 2, H * .6, W * .9, 'bold ' + SERIF, GOLD); }, { px: 128, glow: [.2, 1.1] });
  { const s = 11.3; beam(k, xyz(F, s, .05, 6.5), xyz(F, s, 1.0, 6.5), .09, CAST, { metal: true }); beam(k, xyz(F, s, .05, 5.95), xyz(F, s, .85, 6.4), .05, CAST, { metal: true });
    for (const dir of [1, -1]) side(k, F, s + dir * .06, 6.5, 1.05, 1.0, 1.0, dir, clockFace, { px: 128, glow: [.25, 1.2], double: false }); }
}

export const jacobWirth = {
  name: 'Jacob Wirth, 31-37 Stuart St', home: 'common', anchor: [130, 470], height: 18, wide: true,
  outline: [JW], error: [.12, .6, 2.5],
  build(k) { jwBody(k, outer(JW[2], JW[3], JW)); },
};

// The rounded brick nose between Union and Marshall. Wrap the existing
// footprint with the tavern's glazed bays and cast-iron balcony.
function tavern(k, edge, title, bays) {
  const f = front(edge.b, edge.a);
  const iron = '#252824', gilt = '#d7b478';
  slab(k,f,0,f.L,0,.24,0,3.8,iron);
  slab(k,f,0,f.L,.23,.29,0,.5,'#85412f',{finish:SURF.BRICK});
  for (let i=0;i<bays;i++) {
    const a = i*f.L/bays+.09, b = (i+1)*f.L/bays-.09;
    pane(k,f,a,b,i ? .55 : .12,3.13,'#425356',{d:.26});
    slab(k,f,a,b,.26,.31,2.36,2.43,iron);
    if (!k.lod) slab(k,f,(a+b)/2-.03,(a+b)/2+.03,.25,.31,.53,2.42,iron);
  }
  slab(k,f,0,f.L,0,.52,3.72,3.87,iron);
  if (k.lod===2) return;
  slab(k,f,0,f.L,.43,.49,4.83,4.9,iron);
  for (let s=.08;s<f.L;s += k.lod ? .42 : .16) slab(k,f,s,s+.05,.43,.49,3.84,4.86,iron);
  if (title && (!k.mobile || !k.lod)) face(k,f,f.L/2,3.43,.27,f.L-.16,.48,(c,w,h)=>{
    c.fillStyle=iron;c.fillRect(0,0,w,h);
    line(c,title,w/2,h*.52,h*.76,w*.94,'bold '+SERIF,gilt);
  },{px:512,glow:[.32,1.3]});
}

function market(k) {
  const f = front([51.8,-177.4],[7.7,-230.4]), iron = '#66645c';
  const spacing = f.L/15;
  for (let i=0;i<15;i++) {
    const a = i*spacing+.09, b = a+spacing-.18;
    const cloth = i%5===2 ? '#426798' : i%3 ? '#eae5d6' : '#c7c9c4';
    for (const d of [1.1,4.35]) {
      const edge = xyz(f,a,d,2.32), ridge = xyz(f,a,2.72,3.12);
      const panel = [edge,xyz(f,b,d,2.32),xyz(f,b,2.72,3.12),ridge];
      k.poly(panel,cloth,0,[0,1,0]); k.poly(panel.slice().reverse(),'#aca898',0,[0,-1,0]);
      slab(k,f,a,b,d-.04,d+.04,2.08,2.33,cloth);
      for (const s of [a,b]) {
        slab(k,f,s-.035,s+.035,d-.035,d+.035,0,2.34,iron);
        if (!k.lod) beam(k,xyz(f,s,d,2.31),xyz(f,s,2.72,3.1),.065,iron);
      }
    }
    if (k.lod<2) {
      slab(k,f,a,b,3.27,4.26,.78,.88,'#986d48');
      for (const s of [a+.24,b-.24]) slab(k,f,s,s+.08,3.35,4.16,0,.8,iron);
      if (i<8) {
        slab(k,f,a,b,0,.22,.12,3.8,'#4a372e');
        for (let j=0;j<3;j++) pane(k,f,a+.15+j*1.32,a+1.31+j*1.32,.74,3.1,'#364048',{d:.24});
      }
    }
  }
}

const blackstone = [
  {name:'Blackstone Street market',home:'civic',bare:true,open:true,height:4,outline:[[[7,-230],[52,-177],[56,-180],[11,-233]]],
    error:[.06,.21,.55],build:market},
  {name:'Bell in Hand and Marshall Street',home:'civic',bare:true,open:true,height:6,outline:[[[-28,-204],[-6,-209],[-10,-173],[-19,-179]]],
    build(k) {
      tavern(k,front([-19,-179.8],[-23,-190.7]),'The Bell in Hand',7);
      tavern(k,front([-15.4,-177.6],[-19,-179.8]),'The Bell in Hand Tavern',3);
      tavern(k,front([-11.5,-180.7],[-15.4,-177.6]),'',3);
      tavern(k,front([-9.8,-193.2],[-11.5,-180.7]),'',8);
      tavern(k,front([-5.8,-182.6],[-3.2,-189.8]),'GREEN DRAGON',5);
      const lane = front([-11.5,-175.1],[-6.5,-194.6]);
      for (const side of [-1,1]) slab(k,lane,0,lane.L,side*2.34-.44,side*2.34+.44,-.15,.025,'#934f3a',{finish:SURF.PAVING});
    }},
];

export const signs = [...blackstone,unionOyster, cheers, jacobWirth];
