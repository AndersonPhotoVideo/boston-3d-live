const { sin, cos, abs, max, min, exp, atan2 } = Math;
const smooth = t => { t = min(1, max(0, t)); return t * t * (3 - 2 * t); };
const here = () => globalThis.boston;

function shape(f, q, hl, hw, H) {
  const side = smooth((hw + 0.28 - abs(q)) / 0.15), end = smooth((hl + 0.55 - abs(f)) / 0.95);
  return side * end * (H * 0.56 + H * 0.36 * smooth((hl * 0.62 - abs(f)) / 0.7));
}

export function climber({ group, wheels, tuning }) {
  const held = new Map(), at = [0, 0, 0, 0], fall = [0, 0, 0, 0], L = tuning.L, W = tuning.trackF;
  let last = 0, timer = 0, heard = -9, clock = 0;
  const free = () => { for (const p of held.keys()) if (p.solid && !p.gone && !p.solid.gone) p.solid.minH = 0; held.clear(); };
  const watch = () => { if (performance.now() - last < 300) return; free(); clearInterval(timer); timer = 0; };
  const met = new WeakSet();
  return (dt, car) => {
    const city = here()?.city; if (!car || !city) return;
    clock += dt; last = performance.now();
    const parked = city.streets?.parked || [], moving = [...(city.life?.traffic?.list || []), ...(here()?.game?.mods?.motors?.cars || []).filter(o => !o.driven)], near = [];
    for (const p of parked) {
      if (p.gone || !p.solid) continue; const d = abs(p.x - car.x) + abs(p.z - car.z);
      if (d < 13) { if (!held.has(p) && p.solid.minH < 2) { held.set(p, 1); p.solid.minH = 99; } if (held.has(p)) near.push(p); }
      else if (held.has(p) && d > 16) { held.delete(p); p.solid.minH = 0; }
    }
    if (held.size && !timer) timer = setInterval(watch, 200);
    for (const o of moving) if (abs(o.x - car.x) + abs(o.z - car.z) < 13) near.push(o);
    const s = sin(car.heading), c = -cos(car.heading); let rising = 0, crushed = false;
    for (let i = 0; i < 4; i++) {
      const p = wheels[i].steer.position, x = car.x + s * p.z + c * p.x, z = car.z + c * p.z - s * p.x; let h = 0;
      for (const o of near) {
        const dx = x - o.x, dz = z - o.z, a = sin(o.h), b = -cos(o.h), flat = o.flat || 1, y = shape(dx * a + dz * b, dx * b - dz * a, o.hl || 2.3, o.hw || 0.92, o.kind === 1 || o.H > 1.7 ? 1.7 : 1.42) * flat;
        if (y > h) h = y;
        if (y > 0.35 && dt) {
          if (o.solid) { if (flat > 0.62) { o.flat = max(0.6, flat - dt * 1.7); crushed = true; } }
          else if (!met.has(o)) { met.add(o); o.knock?.(0, 0, x, z); setTimeout(() => met.delete(o), 4000); }
        }
      }
      const was = at[i];
      if (h >= was) { at[i] = was + (h - was) * (1 - exp(-dt * 13)); fall[i] = 0; rising += at[i] - was; } else { fall[i] += 13 * dt; at[i] = max(h, was - fall[i] * dt); }
    }
    if (dt && rising > 0.004 && abs(car.vx) > 4.5) car.vx -= Math.sign(car.vx) * min(abs(car.vx) - 4.5, rising * 0.55);
    if (crushed) {
      here()?.city.streets.update(here().state.x, here().state.z, true, false, here().camera);
      if (clock - heard > 0.5) { heard = clock; const m = here()?.game?.G?.mods || here()?.game?.mods; m?.sound?.play?.('crash', { vol: 0.8, rate: 0.75 }); m?.motors?.shake?.(0.35); }
    }
    const front = (at[0] + at[1]) / 2, rear = (at[2] + at[3]) / 2, left = (at[0] + at[2]) / 2, right = (at[1] + at[3]) / 2;
    group.position.y += (front + rear) / 2; group.rotation.x += atan2(rear - front, L); group.rotation.z += atan2(left - right, W);
    group.userData.aloft = (front + rear) / 2;
  };
}

function foam(THREE) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const g = cv.getContext('2d'); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) {
    const t = r(), side = r() < 0.5 ? -1 : 1, x = 64 + side * (16 + 40 * t) * (0.75 + 0.35 * r()) * (r() < 0.25 ? r() : 1), y = 20 + 230 * t, a = (1 - t) * 0.5 * (0.3 + r());
    g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(x, y, 1.5 + 5 * r(), 1.5 + 7 * r(), 0, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function floater({ THREE, group, shadow }, { draft, top }) {
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(7, 15).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshStandardMaterial({ map: foam(THREE), transparent: true, depthWrite: false, roughness: 1, opacity: 0 }));
  wake.position.set(0, draft + 0.05, -3.2); wake.visible = false; wake.renderOrder = 2; group.add(wake);
  let wet = 0, dip = 0, level = -0.6;
  const ray = new THREE.Raycaster(), pond = (x, z) => { const m = here()?.city?.group?.getObjectByName('ponds'); if (!m) return false; ray.set(new THREE.Vector3(x, 5, z), new THREE.Vector3(0, -1, 0)); return ray.intersectObject(m, false).length > 0; };
  return {
    data: { get afloat() { return wet > 0.5; } },
    tick(dt, car, t) {
      const world = here()?.city?.world; if (!car || !world) return;
      const s = sin(car.heading), c = -cos(car.heading), under = k => !!world.submerged?.(car.x + s * k, car.z + c * k);
      const mid = under(0), a = mid && (under(2) || under(-2)) ? 1 : 0, was = wet; wet += (a - wet) * (1 - exp(-dt * 2.6)); if (!a && wet < 0.004) wet = 0;
      if (a && was < 0.5 && wet >= 0.5) { dip = 1; level = pond(car.x, car.z) ? -0.3 : -0.6; here()?.game?.mods?.sound?.play?.('splash', { vol: 0.9 }); }
      dip *= exp(-dt * 1.6);
      if (shadow) shadow.visible = wet < 0.5; wake.visible = wet > 0.4 && abs(car.vx) > 0.4;
      if (!wet) return;
      const y = level - draft + 0.05 * sin(t * 1.3) + 0.03 * sin(t * 2.17 + 1) - dip * 0.22 * sin(t * 5);
      group.position.y += (y - group.position.y) * wet;
      group.rotation.x += wet * (0.018 * sin(t * 1.1) - min(0.07, max(0, car.vx) * 0.006) + dip * 0.09 * sin(t * 4)); group.rotation.z += wet * (0.03 * sin(t * 0.83 + 0.6) + (car.gLat || 0) * 0.10);
      if (a) { if (abs(car.vx) > top) car.vx -= Math.sign(car.vx) * min(abs(car.vx) - top, 9 * dt); car.vx *= exp(-dt * 0.12); car.vy *= exp(-dt * 2.2); }
      wake.material.opacity = min(0.75, abs(car.vx) * 0.09); wake.scale.set(0.8 + abs(car.vx) * 0.03, 1, 0.35 + abs(car.vx) * 0.085);
    },
  };
}
