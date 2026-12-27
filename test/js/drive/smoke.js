// Tyre smoke: soft puffs from the rear tyres while they spin or slide. A fixed pool of sprites (fewer on
// phones), each growing and fading over about 1.8 s; nothing is allocated per frame.
import * as THREE from 'three';

function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.45, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createSmoke(scene, { lite = false } = {}) {
  const N = lite ? 28 : 64, LIFE = 1.8, tex = puffTexture();
  const group = new THREE.Group(); group.name = 'TyreSmoke'; scene.add(group);
  const pool = [];
  for (let i = 0; i < N; i++) {
    const m = new THREE.SpriteMaterial({ map: tex, color: 0xdcdcdc, transparent: true, opacity: 0, depthWrite: false, fog: true });
    const s = new THREE.Sprite(m); s.visible = false; s.renderOrder = 2; group.add(s);
    pool.push({ s, m, age: LIFE, vx: 0, vy: 0, vz: 0, a: 0, spin: 0 });
  }
  let next = 0, carry = [0, 0], shade = 1;
  const p = new THREE.Vector3();
  function emit(x, y, z, k, cvx, cvz) {
    const q = pool[next]; next = (next + 1) % N;
    q.age = 0; q.a = 0.07 + 0.2 * k;
    q.vx = cvx * 0.25 + (Math.random() - 0.5) * 1.2; q.vz = cvz * 0.25 + (Math.random() - 0.5) * 1.2; q.vy = 0.5 + Math.random() * 0.6;
    q.s.position.set(x, y + 0.25, z); q.s.visible = true; q.spin = (Math.random() - 0.5) * 0.8;
    q.m.rotation = Math.random() * 6.28;
  }
  return {
    // night 0..1 from the time of day: the unlit puffs dim with the scene instead of glowing.
    setNight(n) { shade = 1 - 0.72 * n; for (const q of pool) q.m.color.setScalar(0.86 * shade); },
    // wheels: the rear wheel meshes [left, right]; tw: the car's rear tyre states; car velocity in world m/s.
    update(dt, wheels, tw, cvx, cvz, cam) {
      for (let i = 0; i < 2; i++) {
        const t = tw[i], w = wheels[i];
        const slide = t ? Math.hypot(t.sv || 0, t.vlat || 0) : 0;
        const k = Math.min(1, Math.max(0, (slide - 2) / 9));
        if (k > 0 && w) {
          carry[i] += dt * (lite ? 6 : 12) * (0.4 + k);
          if (carry[i] >= 1) { w.getWorldPosition(p); while (carry[i] >= 1) { carry[i] -= 1; emit(p.x, p.y - 0.25, p.z, k, cvx, cvz); } }
        } else carry[i] = 0;
      }
      for (const q of pool) {
        if (!q.s.visible) continue;
        q.age += dt;
        if (q.age >= LIFE) { q.s.visible = false; q.m.opacity = 0; continue; }
        const u = q.age / LIFE, drag = Math.exp(-1.6 * dt);
        q.vx *= drag; q.vz *= drag; q.vy *= Math.exp(-0.6 * dt);
        q.s.position.x += q.vx * dt; q.s.position.y += q.vy * dt; q.s.position.z += q.vz * dt;
        const size = 0.7 + 2.6 * Math.sqrt(u); q.s.scale.set(size, size, 1);
        q.m.rotation += q.spin * dt;
        // Puffs right at the chase camera would fog the whole screen: thin them out within ~8 m of it.
        const near = cam ? Math.min(1, Math.max(0.15, (q.s.position.distanceTo(cam) - 2.5) / 6)) : 1;
        q.m.opacity = q.a * near * Math.min(1, u * 8) * Math.pow(1 - u, 1.4);
      }
    },
    clear() { for (const q of pool) { q.s.visible = false; q.m.opacity = 0; q.age = LIFE; } carry = [0, 0]; },
  };
}
