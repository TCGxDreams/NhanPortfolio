/**
 * Cover canvas — dusk over Arrakis.
 *
 * The page's signature element, restaged for the Dune theme. Every layer still
 * comes from the owner's work rather than decoration:
 *  - the stars are the molecular graph from the GNN research; the pointer is
 *    still a ligand, and the nodes it passes light up in spice orange;
 *  - on load the nodes converge into the Sol de Mayo around the setting sun,
 *    then disperse back into constellations (the sun of the emblem is the sun
 *    of the planet);
 *  - two moons, because Arrakis has two;
 *  - an ornithopter crosses the horizon now and then — Dune's aircraft, for a
 *    student of the (soon) Vietnam Aerospace Academy.
 *
 * The scene is cinema in both themes, so colours are fixed here rather than
 * read from theme tokens.
 *
 * Performance: edges are computed once from home positions (O(E) per frame);
 * radial gradients are built once at the origin and placed with translate();
 * dune outlines are rebuilt only on resize; sustained slow frames shed nodes;
 * rendering stops when the tab is hidden or the cover is off screen; under
 * prefers-reduced-motion exactly one static frame is painted.
 */
import { sunPoints } from './emblem.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const TAU = Math.PI * 2;

/* small deterministic PRNG so the dunes keep their shape across resizes */
function rng(seed){
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export function createGraph(canvas){
  const ctx = canvas.getContext('2d', { alpha: true });

  let W = 0, H = 0, dpr = 1, M = 1, horizon = 0;
  let nodes = [], edges = [], dunes = [], dust = [];
  let raf = 0, running = false, painted = false;
  let mode = 'chaos', phaseStart = 0;
  let frameEMA = 16, slowFrames = 0, visible = true, onScreen = true;
  let linkDist = 110;
  const pointer = { x: -1e4, y: -1e4, active: false, px: 0, sx: 0 };
  const sun = { x: 0, y: 0, r: 0 };
  const moons = [];
  let glowSun = null, glowMoon = null;
  const thopter = { on: false, t0: 0, dur: 9000, y: 0, next: 0, dir: 1 };

  const LIGAND = 170;
  const countFor = w => (w < 640 ? 26 : w < 1100 ? 48 : 70);

  /* ── layout ─────────────────────────────────────────────── */
  function layoutNodes(n){
    const top = H * 0.1, bot = horizon - H * 0.1;
    const out = [], minD = Math.sqrt((W * (bot - top)) / Math.max(1, n)) * 0.6, m2 = minD * minD;
    let guard = 0;
    while(out.length < n && guard++ < n * 260){
      const x = Math.random() * W, y = top + Math.random() * (bot - top);
      if(Math.hypot(x - sun.x, y - sun.y) < sun.r * 2.6) continue;   // keep the sun's sky clear
      let ok = true;
      for(const p of out){ const dx = p.x - x, dy = p.y - y; if(dx*dx + dy*dy < m2){ ok = false; break } }
      if(ok) out.push({ x, y });
    }
    return out;
  }

  function buildNodes(n){
    const homes = layoutNodes(n);
    const area = W * (horizon - H * 0.2);
    linkDist = Math.max(64, Math.sqrt(area / Math.max(1, n)) * 1.2);
    nodes = homes.map(h => ({ hx:h.x, hy:h.y, x:h.x, y:h.y, fx:h.x, fy:h.y, tx:h.x, ty:h.y,
      ph: Math.random() * TAU, amp: 2 + Math.random() * 4, sp: .0002 + Math.random() * .0003,
      r: .8 + Math.random() * 1.3, tw: Math.random() * TAU, glow: 0 }));
    edges = [];
    const L2 = linkDist * linkDist;
    for(let i = 0; i < nodes.length; i++) for(let j = i + 1; j < nodes.length; j++){
      const dx = nodes[i].hx - nodes[j].hx, dy = nodes[i].hy - nodes[j].hy, d2 = dx*dx + dy*dy;
      if(d2 < L2) edges.push({ a:i, b:j, w: 1 - Math.sqrt(d2) / linkDist });
    }
  }

  function buildDunes(){
    const R = rng(1965);                              // Dune, 1965
    const spec = [
      { base: .010, amp: .055, fill: ['#8a5328','#5e3519'], rim: 'rgba(255,196,128,.42)', par: 5 },
      { base: .085, amp: .065, fill: ['#4a2a15','#2a170c'], rim: 'rgba(255,180,110,.22)', par: 10 },
      { base: .190, amp: .075, fill: ['#1e120a','#0d0805'], rim: 'rgba(255,170,100,.10)', par: 17 }
    ];
    dunes = spec.map(s => {
      const waves = [0,1,2].map(() => ({ f: (.6 + R() * 1.6) * TAU / W, p: R() * TAU, a: .35 + R() * .65 }));
      const pts = [];
      for(let x = -40; x <= W + 40; x += 8){
        let y = 0; for(const w of waves) y += Math.sin(x * w.f + w.p) * w.a;
        pts.push(x, horizon + s.base * H - (y / 1.6) * s.amp * H);
      }
      const top = Math.min(...pts.filter((_, i) => i % 2));
      const g = ctx.createLinearGradient(0, top, 0, H);
      g.addColorStop(0, s.fill[0]); g.addColorStop(1, s.fill[1]);
      return { pts, grad: g, rim: s.rim, par: s.par };
    });
  }

  function buildDust(){
    const n = W < 640 ? 22 : 44;
    dust = Array.from({ length: n }, () => ({ x: Math.random() * W, y: H * (.25 + Math.random() * .75),
      v: .012 + Math.random() * .03, r: .5 + Math.random() * 1.3, a: .12 + Math.random() * .3,
      ph: Math.random() * TAU }));
  }

  function buildGradients(){
    glowSun = ctx.createRadialGradient(0, 0, 0, 0, 0, sun.r * 7);
    glowSun.addColorStop(0, 'rgba(255,214,150,.62)');
    glowSun.addColorStop(.18, 'rgba(240,160,75,.34)');
    glowSun.addColorStop(.5, 'rgba(224,122,46,.12)');
    glowSun.addColorStop(1, 'rgba(224,122,46,0)');
    glowMoon = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glowMoon.addColorStop(0, 'rgba(239,226,203,.22)');
    glowMoon.addColorStop(1, 'rgba(239,226,203,0)');
  }

  function resize(){
    const r = canvas.getBoundingClientRect();
    if(r.width < 2 || r.height < 2) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; M = Math.min(W, H);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    horizon = H * 0.665;
    sun.r = Math.max(20, M * 0.075);
    sun.x = W * (W < 640 ? 0.68 : 0.72);
    sun.y = horizon + sun.r * 0.15;                  // setting: its foot sinks behind the far dune
    moons.length = 0;
    /* below the HUD strip, so the frame labels never sit on a moon */
    moons.push({ bx: W * .16, by: H * .31, r: Math.max(9, M * .034), ph: 0 },
               { bx: W * .27, by: H * .2,  r: Math.max(5, M * .017), ph: 2 });
    buildGradients(); buildNodes(countFor(W)); buildDunes(); buildDust();
    thopter.next = performance.now() + 4500;
    if(mode === 'ambient' || REDUCED) snapHome();
    if(REDUCED) draw(performance.now());
  }

  function snapHome(){ for(const n of nodes){ n.x = n.fx = n.hx; n.y = n.fy = n.hy } }

  /* ── choreography ───────────────────────────────────────── */
  function scatter(){
    mode = 'chaos';
    for(const n of nodes){ n.x = n.fx = Math.random() * W; n.y = n.fy = Math.random() * horizon }
  }
  /** Gather every node onto the Sol de Mayo, centred on the setting sun. */
  function converge(){
    if(REDUCED){ snapHome(); mode = 'ambient'; return }
    const pts = sunPoints(sun.x, sun.y, (sun.r * 2.5) / 53);
    nodes.forEach((n, i) => {
      const p = pts[i % pts.length], k = 1 + Math.floor(i / pts.length) * 0.24;
      n.fx = n.x; n.fy = n.y; n.tx = sun.x + (p.x - sun.x) * k; n.ty = sun.y + (p.y - sun.y) * k;
    });
    mode = 'converge'; phaseStart = performance.now();
  }
  /** Release them from the emblem back into the constellations. */
  function disperse(){
    if(REDUCED){ snapHome(); mode = 'ambient'; return }
    for(const n of nodes){ n.fx = n.x; n.fy = n.y; n.tx = n.hx; n.ty = n.hy }
    mode = 'disperse'; phaseStart = performance.now();
  }

  /* ── frame ──────────────────────────────────────────────── */
  const CONVERGE_MS = 560, DISPERSE_MS = 980;

  function step(now, dt){
    if(mode === 'converge' || mode === 'disperse'){
      const t = easeOutExpo(Math.min(1, (now - phaseStart) / (mode === 'converge' ? CONVERGE_MS : DISPERSE_MS)));
      for(const n of nodes){ n.x = n.fx + (n.tx - n.fx) * t; n.y = n.fy + (n.ty - n.fy) * t }
      if(t >= 1 && mode === 'disperse'){ snapHome(); mode = 'ambient' }
    } else if(mode === 'ambient'){
      for(const n of nodes){
        n.x = n.hx + Math.sin(now * n.sp + n.ph) * n.amp;
        n.y = n.hy + Math.cos(now * n.sp * .8 + n.ph) * n.amp * .7;
      }
    }
    const R2 = LIGAND * LIGAND;
    for(const n of nodes){
      let target = 0;
      if(pointer.active){
        const dx = n.x - pointer.x, dy = n.y - pointer.y, d2 = dx*dx + dy*dy;
        if(d2 < R2) target = 1 - Math.sqrt(d2) / LIGAND;
      }
      n.glow += (target - n.glow) * (target > n.glow ? .2 : .055);
    }
    pointer.sx += (pointer.px - pointer.sx) * .05;    // eased parallax input, -0.5…0.5
    for(const d of dust){
      d.x += d.v * dt; d.y += Math.sin(now * .0006 + d.ph) * .05;
      if(d.x > W + 4) d.x = -4;
    }
    if(!thopter.on && now > thopter.next && mode === 'ambient'){
      thopter.on = true; thopter.t0 = now; thopter.dir = Math.random() < .5 ? 1 : -1;
      thopter.y = horizon - H * (.1 + Math.random() * .12);
    }
    if(thopter.on && now - thopter.t0 > thopter.dur){
      thopter.on = false; thopter.next = now + 14000 + Math.random() * 9000;
    }
  }

  function drawThopter(now){
    const t = (now - thopter.t0) / thopter.dur;
    const s = Math.max(11, Math.min(22, M * .03));
    const x = thopter.dir > 0 ? -60 + t * (W + 120) : W + 60 - t * (W + 120);
    const y = thopter.y + Math.sin(now * .002) * 4;
    const flap = Math.sin(now * .045) * .55;
    ctx.save();
    ctx.translate(x, y); ctx.scale(thopter.dir * s / 20, s / 20);
    ctx.fillStyle = 'rgba(18,11,6,.92)'; ctx.strokeStyle = 'rgba(18,11,6,.92)';
    for(const [ax, sgn] of [[-3, 1], [5, 1], [-3, -1], [5, -1]]){   // two pairs of dragonfly wings
      ctx.save(); ctx.translate(ax, -2); ctx.rotate(sgn * (.38 + flap));
      ctx.beginPath(); ctx.ellipse(0, -sgn * 9, 2.1, 10, 0, 0, TAU); ctx.globalAlpha = .7; ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 3.6, 0, 0, TAU); ctx.fill();          // fuselage
    ctx.beginPath(); ctx.arc(11, -.5, 3.4, 0, TAU); ctx.fill();                   // cockpit
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-22, -2); ctx.stroke();  // tail
    ctx.restore();
  }

  function draw(now){
    ctx.clearRect(0, 0, W, H);

    /* stars = the molecular graph */
    ctx.lineCap = 'round';
    for(const e of edges){
      const a = nodes[e.a], b = nodes[e.b], g = Math.max(a.glow, b.glow);
      if(a.y > horizon && b.y > horizon) continue;
      ctx.strokeStyle = g > .02 ? `rgba(240,160,75,${(.12 + g * .5).toFixed(3)})`
                                : `rgba(239,226,203,${(e.w * .13).toFixed(3)})`;
      ctx.lineWidth = g > .02 ? 1 + g : .8;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for(const n of nodes){
      const tw = .55 + .45 * Math.sin(now * .0014 + n.tw), g = n.glow;
      ctx.fillStyle = g > .02 ? `rgba(240,160,75,${(.45 + g * .5).toFixed(3)})`
                              : `rgba(246,235,214,${(.35 + tw * .45).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + g * 1.8, 0, TAU); ctx.fill();
    }

    /* two moons */
    for(const m of moons){
      const x = m.bx + Math.sin(now * .00002 + m.ph) * W * .012, y = m.by;
      ctx.save(); ctx.translate(x, y); ctx.scale(m.r * 4.5, m.r * 4.5);
      ctx.fillStyle = glowMoon; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
      const g = ctx.createRadialGradient(x - m.r * .35, y - m.r * .35, m.r * .1, x, y, m.r);
      g.addColorStop(0, '#f6ead2'); g.addColorStop(1, '#bba585');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, m.r, 0, TAU); ctx.fill();
    }

    /* the sun, and its haze */
    ctx.save(); ctx.translate(sun.x, sun.y);
    ctx.fillStyle = glowSun; ctx.beginPath(); ctx.arc(0, 0, sun.r * 7, 0, TAU); ctx.fill();
    ctx.restore();
    const sg = ctx.createRadialGradient(sun.x, sun.y - sun.r * .2, sun.r * .1, sun.x, sun.y, sun.r);
    sg.addColorStop(0, '#fff2d6'); sg.addColorStop(.7, '#ffd39a'); sg.addColorStop(1, '#f3a45a');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sun.x, sun.y, sun.r, 0, TAU); ctx.fill();

    /* dunes, far to near, with sunlit crests and a touch of pointer parallax */
    dunes.forEach((d, i) => {
      const ox = pointer.sx * d.par;
      ctx.save(); ctx.translate(ox, 0);
      ctx.beginPath(); ctx.moveTo(d.pts[0], H + 2);
      for(let k = 0; k < d.pts.length; k += 2) ctx.lineTo(d.pts[k], d.pts[k + 1]);
      ctx.lineTo(d.pts[d.pts.length - 2], H + 2); ctx.closePath();
      ctx.fillStyle = d.grad; ctx.fill();
      ctx.beginPath(); ctx.moveTo(d.pts[0], d.pts[1]);
      for(let k = 2; k < d.pts.length; k += 2) ctx.lineTo(d.pts[k], d.pts[k + 1]);
      ctx.strokeStyle = d.rim; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
      if(i === 0 && thopter.on) drawThopter(now);   // flies over the far dunes, behind the near ones
    });

    /* blowing sand */
    for(const p of dust){
      ctx.fillStyle = `rgba(239,214,170,${p.a})`;
      ctx.fillRect(p.x, p.y, p.r * 1.6, p.r);
    }
    painted = true;
  }

  let last = 0;
  function loop(now){
    if(!running) return;
    const dt = last ? Math.min(64, now - last) : 16;
    if(last){
      frameEMA += (dt - frameEMA) * .1;
      if(frameEMA > 20 && nodes.length > 20){
        if(++slowFrames > 45){ slowFrames = 0; buildNodes(Math.round(nodes.length * .75)); snapHome() }
      } else slowFrames = 0;
    }
    last = now;
    step(now, dt); draw(now);
    raf = requestAnimationFrame(loop);
  }
  function start(){ if(running || REDUCED) return; running = true; last = 0; raf = requestAnimationFrame(loop) }
  function stop(){ running = false; if(raf) cancelAnimationFrame(raf); raf = 0 }
  function sync(){ (visible && onScreen) ? start() : stop() }

  /* ── wiring ─────────────────────────────────────────────── */
  resize();
  if(!REDUCED) scatter();
  draw(performance.now());

  addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => { visible = document.visibilityState === 'visible'; sync() });
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; sync() }, { threshold: 0 }).observe(canvas);

  if(!REDUCED && matchMedia('(hover:hover) and (pointer:fine)').matches){
    addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= W && pointer.y <= H;
      pointer.px = pointer.active ? (pointer.x / W - .5) : 0;
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { pointer.active = false; pointer.px = 0 });
  }

  return {
    start, stop, sync, converge, disperse,
    get reduced(){ return REDUCED }, get ready(){ return painted },
    get nodeCount(){ return nodes.length }, get fps(){ return Math.round(1000 / frameEMA) }
  };
}
