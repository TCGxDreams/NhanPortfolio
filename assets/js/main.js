import { initEmblems } from './emblem.js';
import { createGraph } from './graph.js';
import { initI18n } from './i18n.js';

initEmblems();
initI18n();

/* Hero canvas — the signature element. Exposed for the loader choreography. */
const graph = createGraph(document.getElementById('gcanvas'));

/* ── Marquee ── */
const words=['Graph Neural Networks','Bioinformatics','AI for Drug Discovery','Protein Structure','AI for Education','Computational Biology'];
const mk=()=>words.map(w=>`<span>${w}</span>`).join('');
document.getElementById('track').innerHTML=mk();
document.getElementById('track2').innerHTML=mk();

/* ── Loader ──────────────────────────────────────────────────────────────
   The counter tracks real work, not a random walk: fonts decoded, window
   load, and the hero canvas having painted its first frame. The displayed
   number eases toward the true ratio so it still reads smoothly.
   On completion the graph converges onto the Sol de Mayo ray coordinates
   just as the curtain lifts, then releases into the background lattice. */
(function(){
  const el=document.getElementById('load'), num=document.getElementById('lnum');
  const MIN_MS=800, FALLBACK_MS=3200;
  const t0=performance.now();

  const tasks=[
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(r=>{ if(document.readyState==='complete') r();
                     else window.addEventListener('load',r,{once:true}) }),
    new Promise(r=>{ const tick=()=>graph.ready?r():requestAnimationFrame(tick); tick() })
  ];

  let done=0;
  tasks.forEach(p=>Promise.resolve(p).then(()=>{done++}).catch(()=>{done++}));

  let shown=0, raf=0;
  (function tick(){
    const real=(done/tasks.length)*100;
    const floor=Math.min(100,((performance.now()-t0)/MIN_MS)*100);
    shown+=(Math.min(real,floor)-shown)*0.14;
    num.textContent=String(Math.min(100,Math.round(shown))).padStart(3,'0');
    if(shown<99.4) raf=requestAnimationFrame(tick);
    else finish();
  })();

  let fired=false;
  function finish(){
    if(fired)return; fired=true;
    cancelAnimationFrame(raf);
    num.textContent='100';

    graph.converge();
    graph.sync();
    el.classList.add('off');

    setTimeout(()=>graph.disperse(), 560);

    document.getElementById('heroName').classList.add('go');
    document.querySelectorAll('.hero .fade').forEach(e=>e.classList.add('go'));

    /* Drop it from the DOM once it has slid away. While it lingers as a
       full-viewport navy layer, contrast tooling reads the header text as
       sitting on #0a2440 and (correctly) fails it. */
    const drop=()=>el.remove();
    el.addEventListener('transitionend',drop,{once:true});
    setTimeout(drop,1400);
  }

  setTimeout(finish,FALLBACK_MS); /* a hung font must never trap the page */
})();

/* ── Header: hide on scroll down, progress bar ── */
let last=0;const hd=document.getElementById('hd'),bar=document.getElementById('bar');
addEventListener('scroll',()=>{
  const y=scrollY;
  hd.classList.toggle('solid',y>30);
  hd.classList.toggle('up',y>last&&y>340&&!document.getElementById('sheet').classList.contains('open'));
  last=y;
  const h=document.documentElement.scrollHeight-innerHeight;
  bar.style.width=(h>0?(y/h)*100:0)+'%';
},{passive:true});

/* ── Theme toggle ─────────────────────────────────────────────────────────
   The pre-paint script in <head> already set data-theme. Here we only handle
   the click: flip it, mirror it into the URL (shareable, no localStorage),
   and keep the address-bar tint in step. The hero canvas and emblems use the
   same celeste/gold hues in both themes, so nothing there needs repainting. */
(function(){
  const btn=document.getElementById('themebtn');
  if(!btn)return;
  const meta=document.querySelector('meta[name="theme-color"]');
  const root=document.documentElement;
  const sync=()=>{
    const dark=root.dataset.theme==='dark';
    btn.setAttribute('aria-pressed',String(dark));
    if(meta) meta.content = dark ? '#071a2e' : '#fafbfd';
  };
  sync();
  btn.addEventListener('click',()=>{
    const dark = root.dataset.theme!=='dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    const url=new URL(location.href);
    url.searchParams.set('theme', dark ? 'dark' : 'light');
    history.replaceState(null,'',url);
    sync();
  });
})();

/* ── Mobile sheet: aria state, focus trap, Esc, focus restore ── */
const burg=document.getElementById('burg'),sheet=document.getElementById('sheet');
const sheetLinks=[...sheet.querySelectorAll('a')];

function setSheet(open){
  sheet.classList.toggle('open',open);
  burg.classList.toggle('x',open);
  document.body.classList.toggle('lock',open);
  burg.setAttribute('aria-expanded',String(open));
  sheet.setAttribute('aria-hidden',String(!open));
  /* keep the panel out of the tab order entirely while closed */
  sheetLinks.forEach(a=>a.tabIndex=open?0:-1);
  if(open)sheetLinks[0].focus();
  else burg.focus();
}
setSheet(false);

burg.addEventListener('click',()=>setSheet(!sheet.classList.contains('open')));
sheetLinks.forEach(a=>a.addEventListener('click',()=>setSheet(false)));

document.addEventListener('keydown',e=>{
  if(!sheet.classList.contains('open'))return;
  if(e.key==='Escape'){e.preventDefault();setSheet(false);return}
  if(e.key!=='Tab')return;
  /* trap: cycle focus between the close button and the last link */
  const focusables=[burg,...sheetLinks];
  const i=focusables.indexOf(document.activeElement);
  if(i===-1)return;
  const next=e.shiftKey?(i-1+focusables.length)%focusables.length:(i+1)%focusables.length;
  e.preventDefault();
  focusables[next].focus();
});

/* ── Reveal ── */
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('go');io.unobserve(e.target)}
}),{threshold:.12,rootMargin:'0px 0px -60px 0px'});
document.querySelectorAll('.fade,.stag').forEach(el=>{if(!el.closest('.hero'))io.observe(el)});

/* ── Active nav ── */
const links=[...document.querySelectorAll('.hd-nav a')];
const spy=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));
}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('section[id]').forEach(s=>spy.observe(s));

/* ── Smooth scroll (Lenis, self-hosted) ──────────────────────────────────
   Vendored rather than hand-rolled: intercepting the wheel is easy to get
   wrong in ways that break keyboard paging, scrollbar dragging and INP.

   Deliberately NOT enabled for reduced-motion or touch — phones already have
   momentum scrolling, and overriding it there costs responsiveness for nothing. */
const useLenis = !matchMedia('(prefers-reduced-motion: reduce)').matches
              && matchMedia('(hover:hover) and (pointer:fine)').matches;

let lenis=null;
if(useLenis){
  const { default: Lenis } = await import('./vendor/lenis.mjs');
  lenis = new Lenis({ duration:1.05, smoothWheel:true, syncTouch:false });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf) };
  requestAnimationFrame(raf);
  /* No bridge to a synthetic native 'scroll' here: Lenis scrolls the real
     window (it is not a virtual scroll), so native scroll events already fire
     and the scroll-linked drivers pick them up. Re-dispatching one from inside
     Lenis's own scroll callback re-entered Lenis and overflowed the stack. */
}

document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',ev=>{
  const t=document.querySelector(a.getAttribute('href'));
  if(!t)return;
  ev.preventDefault();
  if(lenis) lenis.scrollTo(t,{offset:-70});
  else window.scrollTo({top:t.getBoundingClientRect().top+scrollY-70,behavior:'smooth'});
  /* keep the keyboard with the reader: move focus to the section landed on */
  t.setAttribute('tabindex','-1'); t.focus({preventScroll:true});
}));

/* Never let a smooth-scroll animation swallow a menu interaction. */
if(lenis){
  const sheetEl=document.getElementById('sheet');
  new MutationObserver(()=>sheetEl.classList.contains('open')?lenis.stop():lenis.start())
    .observe(sheetEl,{attributes:true,attributeFilter:['class']});
}

/* ── Scroll-linked progress (motion level L2) ─────────────────────────────
   Unlike the one-shot reveal observer, this tracks position continuously so
   an element resolves *as* the reader moves through it. Shared by the GNN
   diagram and the career/education timelines. */
function linkProgress(el,{from=0.86,to=0.34,onChange}={}){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    el.style.setProperty('--p','1'); onChange?.(1); return;
  }
  let ticking=false, inView=false;
  const update=()=>{
    ticking=false;
    const r=el.getBoundingClientRect();
    const a=innerHeight*from, b=innerHeight*to;
    const span=Math.max(1,(a-b)+r.height*0.6);
    const p=Math.min(1,Math.max(0,(a-r.top)/span));
    el.style.setProperty('--p',p.toFixed(4));
    onChange?.(p);
  };
  const onScroll=()=>{ if(inView&&!ticking){ticking=true;requestAnimationFrame(update)} };
  new IntersectionObserver(es=>{ inView=es[0].isIntersecting; if(inView)update(); },
    {rootMargin:'140px 0px'}).observe(el);
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',onScroll,{passive:true});
  el.style.setProperty('--p','0');
  update();
}

const dg=document.querySelector('.dgwrap');
if(dg) linkProgress(dg);

/* Timelines: light each dot as the rail passes it. */
document.querySelectorAll('.tl').forEach(tl=>{
  const ents=[...tl.querySelectorAll('.ent')];
  linkProgress(tl,{from:0.92,to:0.30,onChange(p){
    const rail=tl.getBoundingClientRect().height*p;
    ents.forEach(e=>e.classList.toggle('lit', e.offsetTop<=rail+16));
  }});
});

/* ── Skills graph: hover isolates a skill and its neighbours ── */
(function(){
  const svg=document.querySelector('.skillgraph');
  if(!svg)return;
  const nodes=[...svg.querySelectorAll('.sg-n')];
  const edges=[...svg.querySelectorAll('.sg-e')];
  const nbr=new Map(nodes.map(n=>[n.dataset.i,new Set([n.dataset.i])]));
  for(const e of edges){
    nbr.get(e.dataset.a)?.add(e.dataset.b);
    nbr.get(e.dataset.b)?.add(e.dataset.a);
  }
  const clear=()=>{
    svg.classList.remove('focus');
    nodes.forEach(n=>n.classList.remove('on'));
    edges.forEach(e=>e.classList.remove('on'));
  };
  nodes.forEach(n=>{
    n.addEventListener('pointerenter',()=>{
      const set=nbr.get(n.dataset.i);
      svg.classList.add('focus');
      nodes.forEach(o=>o.classList.toggle('on',set.has(o.dataset.i)));
      edges.forEach(e=>e.classList.toggle('on',
        (e.dataset.a===n.dataset.i)||(e.dataset.b===n.dataset.i)));
    });
  });
  svg.addEventListener('pointerleave',clear);

  /* Label de-collision.
     Geometry alone can't guarantee separation here: the labels range from "C++"
     to "Protein Structure Analysis", so any fixed radial stagger still collides
     for some pairs. Measure the real boxes once the font is ready and nudge the
     outer label of each colliding pair further from the centre. */
  const CY = svg.viewBox.baseVal.y + svg.viewBox.baseVal.height / 2;
  function deCollide(){
    const texts=[...svg.querySelectorAll('.sg-n text')];
    /* cluster captions are fixed furniture: they push node labels but never move */
    const fixed=[...svg.querySelectorAll('.sg-cl')];
    const pad=b=>({x:b.x-2,y:b.y-1.5,width:b.width+4,height:b.height+3});
    const hit=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
    /* clamp to the viewBox: pushing a label out of frame trades one defect
       for a worse one, since the svg is no longer overflow:visible */
    const vb=svg.viewBox.baseVal;
    const top=vb.y+10, bot=vb.y+vb.height-10;
    const shove=(k,boxes)=>{
      const y=parseFloat(texts[k].getAttribute('y'));
      const next=y+(y<CY?-13:13);
      if(next<top||next>bot) return false;
      texts[k].setAttribute('y',next.toFixed(1));
      boxes[k]=pad(texts[k].getBBox());
      return true;
    };
    for(let pass=0; pass<8; pass++){
      const boxes=texts.map(t=>pad(t.getBBox()));
      const fixedBoxes=fixed.map(t=>pad(t.getBBox()));
      let moved=false;
      for(let i=0;i<texts.length;i++){
        for(const fb of fixedBoxes)
          if(hit(boxes[i],fb)) moved = shove(i,boxes) || moved;
        for(let j=i+1;j<texts.length;j++){
          if(!hit(boxes[i],boxes[j])) continue;
          /* push whichever label already sits further out, further out again */
          moved = shove(Math.abs(boxes[i].y-CY) >= Math.abs(boxes[j].y-CY) ? i : j, boxes) || moved;
        }
      }
      if(!moved) break;
    }
  }
  (document.fonts?.ready ?? Promise.resolve()).then(deCollide);
})();

/* ── Contact form (Web3Forms) ─────────────────────────────────────────────
   Posts to Web3Forms, which relays to the owner's inbox — no backend needed,
   works on GitHub Pages and Vercel alike. The access key is public by design
   (it only permits sending TO the owner), so embedding it client-side is fine.

   ▸ TO ACTIVATE: create a free key at https://web3forms.com (enter the
     destination email, confirm it), then replace the placeholder below.
   Until then the form validates and points visitors to the email instead —
   it never silently fails.

   States (aria-live, never alert()): idle → sending → sent → error. */
(function(){
  const form = document.getElementById('cform');
  if(!form) return;

  const WEB3FORMS_KEY = '0717e39c-f99f-42f6-a84e-5383cf1aa002';
  const btn    = document.getElementById('cf-btn');
  const status = document.getElementById('cf-status');
  const label  = btn.querySelector('span');

  const T = {
    en:{ sending:'Sending…', sent:'Thanks — your message is on its way.',
         err:'Something went wrong. Please try again, or email me directly.',
         invalid:'Please fill in your name, a valid email, and a message.',
         nokey:'The form isn’t wired up yet — please email me directly for now.',
         send:'Send message', sending_btn:'Sending…' },
    vi:{ sending:'Đang gửi…', sent:'Cảm ơn bạn — tin nhắn đang được gửi đi.',
         err:'Đã có lỗi xảy ra. Vui lòng thử lại, hoặc email trực tiếp cho mình.',
         invalid:'Vui lòng nhập tên, email hợp lệ và nội dung tin nhắn.',
         nokey:'Biểu mẫu chưa được kết nối — tạm thời vui lòng email trực tiếp cho mình.',
         send:'Gửi tin nhắn', sending_btn:'Đang gửi…' }
  };
  const tr = () => T[document.documentElement.lang === 'vi' ? 'vi' : 'en'];

  function setStatus(msg, kind){
    status.textContent = msg || '';
    status.className = 'cf-status' + (kind ? ' ' + kind : '');
  }
  function busy(on){
    btn.disabled = on;
    label.textContent = on ? tr().sending_btn : tr().send;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if(form.botcheck.value){ return; }              // honeypot tripped → drop
    if(!form.checkValidity()){
      setStatus(tr().invalid, 'err');
      form.querySelector(':invalid')?.focus();
      return;
    }
    if(WEB3FORMS_KEY === 'YOUR_WEB3FORMS_ACCESS_KEY'){
      setStatus(tr().nokey, 'err');                 // graceful: never fake success
      return;
    }

    busy(true);
    setStatus(tr().sending, 'busy');
    try{
      const res = await fetch('https://api.web3forms.com/submit', {
        method:'POST',
        headers:{ 'Content-Type':'application/json', Accept:'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: form.name.value.trim(),
          email: form.email.value.trim(),
          message: form.message.value.trim(),
          subject: 'Portfolio contact from ' + form.name.value.trim(),
          from_name: 'Portfolio — nguyenvutrongnhan'
        })
      });
      const data = await res.json().catch(() => ({}));
      if(res.ok && data.success){
        form.reset();
        setStatus(tr().sent, 'ok');
      }else{
        setStatus(tr().err, 'err');
      }
    }catch(_){
      setStatus(tr().err, 'err');
    }finally{
      busy(false);
    }
  });
})();
