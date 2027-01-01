const { sin, cos, min, max, hypot, atan2, exp, PI } = Math;
const near = a => a - Math.round(a / (PI * 2)) * PI * 2, sat = t => t < 0 ? 0 : t > 1 ? 1 : t;

export function createHero({ state, walker, guns }) {
  const S = { aim: 0, scope: false, crouch: false, play: '', t: 0, id: 0, hop: 0, vy: 0, dir: 0, busy: 0, cool: 0, from: 0, look: 0 }, page = document.documentElement, cam = { side: .46, far: 3.9, zoom: 1, tall: 0 };
  const live = () => !state.fly && !state.gunner && !state.drive && !state.overview && walker.mix > .6 && walker.hero && !/\b(bars|titled|menu|choosing)\b/.test(page.className) && !state.push;
  const moving = () => state.wish && hypot(state.wish.x, state.wish.z) > .3;
  function act(name, secs, lock) { S.play = name; S.t = 0; S.id++; S.busy = lock ?? secs; S.secs = secs; }
  function dodge() {
    if (!live() || S.busy > .05 || S.cool > 0 || S.hop > 0) return false; const go = moving(), w = state.wish, fast = go && hypot(w.x, w.z) > 3.4;
    if (!go && guns.now < 0) return leap(); S.dir = go ? atan2(w.x, -w.z) : state.yaw; if (fast && S.crouch) return slip(); if (guns.now < 0 && !S.crouch) return leap();
    act('roll', .74, .6); S.cool = .8; S.crouch = false; state.burst = dt => { const v = S.t < .52 ? 5.3 : 5.3 - (S.t - .52) * 11; return [sin(S.dir) * v, -cos(S.dir) * v]; }; return true;
  }
  function slip() { const w = state.wish; S.dir = atan2(w.x, -w.z); act('slide', .9, .78); S.cool = 1; S.crouch = false; state.burst = () => { const v = 6.4 - S.t * 4.6; return [sin(S.dir) * v, -cos(S.dir) * v]; }; return true; }
  function leap() { if (S.hop > 0 || S.vy) return false; act('jump', .7, .5); S.cool = .75; S.rise = .09; S.crouch = false; return true; }
  function duck() { if (!live()) return; if (!S.crouch && moving() && hypot(state.wish.x, state.wish.z) > 3.4 && S.busy <= 0) { slip(); return; } S.crouch = !S.crouch; }
  function struck(dx, dz, amount) { if (!live() || S.busy > .3 || S.play === 'roll') return; const f = near(atan2(dx, -dz) - (walker.body?.h || 0)); act(amount >= 12 ? 'stagger' : Math.abs(f) > PI / 2 ? 'hitf' : 'hitb', amount >= 12 ? 1.05 : .36, amount >= 12 ? .5 : 0); }
  const typing = e => e.repeat || e.metaKey || e.altKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '');
  addEventListener('keydown', e => { if (typing(e) || !live()) return; if (e.code === 'Space') { e.preventDefault(); dodge(); } else if (e.code === 'KeyZ') duck(); });
  addEventListener('mousedown', e => { if (e.button === 2 && guns.now >= 0 && live()) { S.scope = true; e.preventDefault(); } });
  addEventListener('mouseup', e => { if (e.button === 2) S.scope = false; });
  addEventListener('contextmenu', e => { if (guns.now >= 0) e.preventDefault(); }); addEventListener('blur', () => { S.scope = false; });
  const pad = document.getElementById('gunTouch'), b = document.createElement('button'); b.id = 'dodgeBtn'; b.type = 'button'; b.textContent = 'Roll'; let hold = 0;
  b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); hold = setTimeout(() => { hold = 0; duck(); navigator.vibrate?.(14); }, 330); }; b.onpointerup = b.onpointercancel = () => { if (hold) { clearTimeout(hold); hold = 0; dodge(); } }; pad?.append(b);
  const css = document.createElement('style'); css.textContent = `#dodgeBtn{display:none}html.touch body.armed.third #dodgeBtn{display:flex;align-items:center;justify-content:center}
html.game.touch body #gunTouch #dodgeBtn{inset-inline-end:calc(var(--side) + 136px);bottom:calc(var(--sb) + 94px);font:400 15px/1 "G Hub",sans-serif}
@media(orientation:portrait){html.game.touch body #gunTouch #dodgeBtn{inset-inline-end:calc(var(--side) + 12px);bottom:calc(var(--sb) + 218px)}}
html:is(.bars,.titled,.menu,.choosing) #dodgeBtn{display:none!important}`; document.head.append(css);

  const ctl = { armed: false, aim: 0, since: 9, reload: 0, crouch: false, vx: 0, vz: 0, pitch: 0, play: '', id: 0, at: undefined, guard: false, off: false }; let was = '';
  return {
    S, cam, dodge, duck, struck, get aim() { return S.aim; }, get ready() { return S.aim > .72 && !(S.busy > 0 && S.play === 'roll'); },
    step(dt) {
      const on = live(), gun = on && guns.now >= 0; document.body.classList.toggle('third', on); S.cool -= dt; S.t += dt; if (S.busy > 0) S.busy -= dt; if (S.play && S.t > S.secs) { S.play = ''; state.burst = null; } if (!on) { S.scope = S.crouch = false; S.play = ''; state.burst = null; S.hop = S.vy = S.rise = 0; }
      if (S.rise > 0 && (S.rise -= dt) <= 0) S.vy = 3.3; if (S.vy || S.hop > 0) { S.hop += S.vy * dt; S.vy -= 10.5 * dt; if (S.hop <= 0) { S.hop = 0; S.vy = 0; if (on) act('land', .4, .1); } }
      const up = gun && !(S.play === 'roll' && S.t < .6) && (S.scope || guns.held || guns.since < .8 || guns.mark?.hostile) && !guns.loading ? 1 : 0; S.aim += (up - S.aim) * (1 - exp(-dt * 15)); if (S.aim < .003) S.aim = 0;
      const wish = state.wish ? hypot(state.wish.x, state.wish.z) : 0, off = walker.body ? near(state.yaw - walker.body.h) : 0; S.turn = gun && wish < .1 && Math.abs(off) > (S.turn ? .05 : .55); S.strafe = gun && wish > .1 && wish < 2.6;
      state.square = gun && !state.burst && (S.aim > .25 || S.strafe || S.turn); state.fine = 1 - (S.scope ? .45 : 0) * S.aim; state.slow = S.aim > .25 ? (S.crouch ? 1.15 : 1.9) : S.crouch ? 1.35 : 0; state.hop = S.hop;
      const k = 1 - exp(-dt * 10), scope = S.scope || document.documentElement.classList.contains('touch') && up ? 1 : 0; cam.side += ((gun ? .58 : .46) - cam.side) * k; cam.far += ((gun ? scope ? 1.75 : 2.7 : 3.9) - cam.far) * k; cam.zoom += ((scope ? 1.28 : 1) - cam.zoom) * k; cam.tall += ((S.crouch ? -.42 : S.play === 'roll' || S.play === 'slide' ? -.45 : 0) - cam.tall) * (1 - exp(-dt * 8));
    },
    control(a, vx, vz) {
      const m = state.melee; ctl.armed = guns.now >= 0; ctl.aim = S.aim; ctl.since = guns.since; ctl.reload = guns.loading > 0 ? sat(1 - guns.loading / guns.guns[guns.now].reload) : 0; ctl.crouch = S.crouch; ctl.vx = vx; ctl.vz = vz; ctl.pitch = max(-1, min(1, state.pitch)); ctl.off = !!state.posed; ctl.guard = !!m?.guard;
      if (S.play) { ctl.play = S.play; ctl.id = S.id; ctl.at = undefined; } else if (m?.play) { ctl.play = m.play; ctl.id = m.id; ctl.at = m.at; } else { ctl.play = ''; ctl.at = undefined; }
      if (S.play && state.burst) a.h += near(S.dir - a.h) * .5; else if (state.square) {
        const off = near(state.yaw - a.h); a.h += off * (1 - exp(-(a.dt || .016) * (S.aim > .25 || S.strafe ? 20 : 9)));
        if (hypot(vx, vz) < .2) { S.spin = (S.spin || 0) + (max(-1, min(1, off * 3)) - (S.spin || 0)) * .25; if (Math.abs(S.spin) > .08) { ctl.vx = cos(a.h) * S.spin * .7; ctl.vz = sin(a.h) * S.spin * .7; } }
      } else S.spin = 0;
      ctl.square = !!S.strafe || S.turn; const on = live(); S.tilt = (S.tilt || 0) + ((on && !S.play ? max(-.45, min(.4, state.pitch * .6)) * (1 - S.aim) : 0) - (S.tilt || 0)) * .15; a.tilt = S.tilt; return ctl;
    },
  };
}
