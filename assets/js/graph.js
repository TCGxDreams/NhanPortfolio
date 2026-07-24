/**
 * Hero background: a molecular graph where the cursor acts as a ligand.
 *
 * The whole visual language of the site comes from the owner's research —
 * predicting protein–ligand binding sites with a GNN. Here that is literal:
 * nodes and edges sit in the page like a faint paper watermark, and wherever
 * the pointer goes, the nodes inside its radius light up and their edges
 * thicken into gold — a binding site being activated.
 *
 * Performance notes:
 *  - Edges are computed once from the nodes' *home* positions, not per frame.
 *    Nodes only breathe a few pixels around home, so the lattice stays stable
 *    and drawing costs O(E) instead of an O(n²) proximity scan every frame.
 *  - The frame budget is watched; sustained slow frames shed nodes (§5.2).
 *  - Rendering stops when the tab is hidden or the hero scrolls away.
 *  - Under prefers-reduced-motion it paints exactly one static frame.
 */
import { sunPoints } from './emblem.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Read a hex custom property as an "r,g,b" string so themes can retint the canvas. */
function rgbVar(name, fallback){
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  if(!m) return fallback;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function createGraph(canvas){
  const ctx = canvas.getContext('2d', { alpha: true });

  let W = 0, H = 0, dpr = 1;
  let nodes = [], edges = [];
  let raf = 0, running = false, painted = false;
  let mode = 'chaos';                 // chaos → converge → disperse → ambient
  let phaseStart = 0;
  let frameEMA = 16, slowFrames = 0;
  let visible = true, onScreen = true;

  const pointer = { x: -1e4, y: -1e4, active: false };

  let CEL = rgbVar('--celeste', '107,167,221');
  let GOLD = rgbVar('--gold', '184,145,47');

  /* Edge threshold is derived from node density, never fixed: when the frame
     budget sheds nodes they spread out, and a constant threshold would drop
     every edge and leave a field of loose dots instead of a lattice. */
  let linkDist = 112;
  const LIGAND = 180;  // cursor activation radius (§3.2)

  const countFor = w => (w < 640 ? 34 : w < 1100 ? 68 : 104);

  /* ── layout ─────────────────────────────────────────────── */

  function layout(n){
    const out = [];
    const minD = Math.sqrt((W * H) / Math.max(1, n)) * 0.62;
    const minD2 = minD * minD;
    let guard = 0;
    while(out.length < n && guard < n * 240){
      guard++;
      const x = Math.random() * W, y = Math.random() * H;
      let ok = true;
      for(let i = 0; i < out.length; i++){
        const dx = out[i].x - x, dy = out[i].y - y;
        if(dx * dx + dy * dy < minD2){ ok = false; break }
      }
      if(ok) out.push({ x, y });
    }
    return out;
  }

  function build(n){
    const spacing = Math.sqrt((W * H) / Math.max(1, n));
    linkDist = Math.max(70, spacing * 1.15);   // ≈1.85× the layout's min distance
    const homes = layout(n);
    nodes = homes.map(h => ({
      hx: h.x, hy: h.y,
      x: h.x, y: h.y,
      fx: h.x, fy: h.y,       // tween origin
      tx: h.x, ty: h.y,       // tween target
      ph: Math.random() * Math.PI * 2,
      amp: 5 + Math.random() * 9,
      sp: 0.00022 + Math.random() * 0.00035,
      r: 1.3 + Math.random() * 1.7,
      glow: 0
    }));

    edges = [];
    const L2 = linkDist * linkDist;
    for(let i = 0; i < nodes.length; i++){
      for(let j = i + 1; j < nodes.length; j++){
        const dx = nodes[i].hx - nodes[j].hx, dy = nodes[i].hy - nodes[j].hy;
        const d2 = dx * dx + dy * dy;
        if(d2 < L2) edges.push({ a: i, b: j, w: 1 - Math.sqrt(d2) / linkDist });
      }
    }
  }

  function resize(){
    const r = canvas.getBoundingClientRect();
    if(r.width < 2 || r.height < 2) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build(countFor(W));
    if(mode === 'ambient' || REDUCED) snapHome();
    if(REDUCED) draw(0);
  }

  function snapHome(){
    for(const n of nodes){ n.x = n.hx; n.y = n.hy; n.fx = n.hx; n.fy = n.hy }
  }

  /* ── choreography ───────────────────────────────────────── */

  /** Scatter the nodes; used while the loader is still covering the hero. */
  function scatter(){
    mode = 'chaos';
    for(const n of nodes){
      n.x = n.fx = Math.random() * W;
      n.y = n.fy = Math.random() * H;
    }
  }

  /** Pull every node onto the Sol de Mayo ray coordinates. */
  function converge(){
    if(REDUCED){ snapHome(); mode = 'ambient'; return }
    const cx = W / 2;
    const cy = Math.min(H / 2, 260);
    const scale = Math.min(W, H) / 120 * 0.62;
    const pts = sunPoints(cx, cy, scale);
    nodes.forEach((n, i) => {
      const p = pts[i % pts.length];
      const ring = Math.floor(i / pts.length);          // extra nodes bloom outward
      const k = 1 + ring * 0.22;
      n.fx = n.x; n.fy = n.y;
      n.tx = cx + (p.x - cx) * k;
      n.ty = cy + (p.y - cy) * k;
    });
    mode = 'converge';
    phaseStart = performance.now();
  }

  /** Release them from the emblem back out into the lattice. */
  function disperse(){
    if(REDUCED){ snapHome(); mode = 'ambient'; return }
    for(const n of nodes){ n.fx = n.x; n.fy = n.y; n.tx = n.hx; n.ty = n.hy }
    mode = 'disperse';
    phaseStart = performance.now();
  }

  /* ── frame ──────────────────────────────────────────────── */

  const CONVERGE_MS = 520;
  const DISPERSE_MS = 820;

  function step(now){
    if(mode === 'converge' || mode === 'disperse'){
      const dur = mode === 'converge' ? CONVERGE_MS : DISPERSE_MS;
      const t = easeOutExpo(Math.min(1, (now - phaseStart) / dur));
      for(const n of nodes){
        n.x = n.fx + (n.tx - n.fx) * t;
        n.y = n.fy + (n.ty - n.fy) * t;
      }
      if(t >= 1){
        if(mode === 'converge'){ /* held until disperse() is called */ }
        else { snapHome(); mode = 'ambient' }
      }
    } else if(mode === 'ambient'){
      for(const n of nodes){
        n.x = n.hx + Math.sin(now * n.sp + n.ph) * n.amp;
        n.y = n.hy + Math.cos(now * n.sp * 0.8 + n.ph) * n.amp * 0.7;
      }
    }

    // ligand activation, with an ease-out tail when the pointer leaves
    const R2 = LIGAND * LIGAND;
    for(const n of nodes){
      let target = 0;
      if(pointer.active){
        const dx = n.x - pointer.x, dy = n.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if(d2 < R2) target = 1 - Math.sqrt(d2) / LIGAND;
      }
      n.glow += (target - n.glow) * (target > n.glow ? 0.22 : 0.06);
    }
  }

  function draw(){
    ctx.clearRect(0, 0, W, H);

    ctx.lineCap = 'round';
    for(const e of edges){
      const a = nodes[e.a], b = nodes[e.b];
      const g = Math.max(a.glow, b.glow);
      if(g > 0.02){
        ctx.strokeStyle = `rgba(${GOLD},${(0.10 + g * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1 + g * 1.1;
      }else{
        ctx.strokeStyle = `rgba(${CEL},${(e.w * 0.18).toFixed(3)})`;
        ctx.lineWidth = 1;
      }
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    for(const n of nodes){
      const g = n.glow;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + g * 1.9, 0, 6.2832);
      ctx.fillStyle = g > 0.02
        ? `rgba(${GOLD},${(0.35 + g * 0.5).toFixed(3)})`
        : `rgba(${CEL},0.5)`;
      ctx.fill();
    }
    painted = true;
  }

  let last = 0;
  function loop(now){
    if(!running) return;
    if(last){
      const dt = now - last;
      frameEMA += (dt - frameEMA) * 0.1;
      // §5.2: shed load rather than stutter on weaker hardware
      if(frameEMA > 20 && nodes.length > 24){
        if(++slowFrames > 45){ slowFrames = 0; build(Math.round(nodes.length * 0.75)); }
      }else slowFrames = 0;
    }
    last = now;
    step(now);
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start(){
    if(running || REDUCED) return;
    running = true; last = 0;
    raf = requestAnimationFrame(loop);
  }
  function stop(){
    running = false;
    if(raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  /** Only run when the tab is focused *and* the hero is actually on screen. */
  function sync(){ (visible && onScreen) ? start() : stop() }

  /* ── wiring ─────────────────────────────────────────────── */

  resize();

  if(REDUCED){
    snapHome();
    draw();
  }else{
    scatter();
    draw();
  }

  addEventListener('resize', resize, { passive: true });

  document.addEventListener('visibilitychange', () => {
    visible = document.visibilityState === 'visible';
    sync();
  });

  new IntersectionObserver(es => {
    onScreen = es[0].isIntersecting;
    sync();
  }, { threshold: 0 }).observe(canvas);

  if(!REDUCED && matchMedia('(hover:hover) and (pointer:fine)').matches){
    addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= W && pointer.y <= H;
    }, { passive: true });
    addEventListener('pointerleave', () => { pointer.active = false }, { passive: true });
  }

  return {
    start, stop, sync, converge, disperse,
    get reduced(){ return REDUCED },
    get ready(){ return painted },
    get nodeCount(){ return nodes.length },
    get fps(){ return Math.round(1000 / frameEMA) }
  };
}
