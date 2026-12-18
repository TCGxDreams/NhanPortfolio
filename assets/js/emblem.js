/**
 * Sol de Mayo emblem — generative, drawn with maths rather than shipped as a raster.
 * The alternating pointed/straight rays are the same geometry as edges radiating
 * from a high-degree node in a molecular graph; that shared form is what lets the
 * mark morph between "sun" and "graph" later on.
 *
 * @param {SVGElement} el   target <svg viewBox="0 0 120 120">
 * @param {object}     opt  a = ray colour, b = spoke/ring colour, w = stroke width
 */
export function sun(el,{a='#D99A4E',b='#E9D9BC',w=1.5,orbit=false}={}){
  if(!el)return;const cx=60,cy=60,N=28;let s='';
  /* An optional tilted orbit reads two ways at once — a planet's path around
     the sun (aerospace) and an electron's around a nucleus (the molecular work).
     Drawn behind the rays so it only peeks out at the wide sides; the traveller
     dot goes on top. Kept off the tiny header mark, which must stay crisp. */
  if(orbit){
    s+=`<g transform="rotate(-24 60 60)"><ellipse cx="60" cy="60" rx="56" ry="20" fill="none" stroke="${b}" stroke-width="${(w*.7).toFixed(2)}" opacity=".5"/></g>`;
  }
  for(let i=0;i<N;i++){
    const ang=(i/N)*Math.PI*2,r1=30,r2=(i%2===0)?53:43;
    const x2=cx+Math.cos(ang)*r2,y2=cy+Math.sin(ang)*r2;
    if(i%2===0){
      const k=.06;
      const xa=cx+Math.cos(ang-k)*r1,ya=cy+Math.sin(ang-k)*r1;
      const xb=cx+Math.cos(ang+k)*r1,yb=cy+Math.sin(ang+k)*r1;
      s+=`<path d="M${xa} ${ya}L${x2} ${y2}L${xb} ${yb}" fill="none" stroke="${a}" stroke-width="${w}" stroke-linejoin="round"/>`;
    }else{
      const x1=cx+Math.cos(ang)*r1,y1=cy+Math.sin(ang)*r1;
      s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${b}" stroke-width="${w*.8}" stroke-linecap="round"/>`;
    }
  }
  s+=`<circle cx="60" cy="60" r="29" fill="none" stroke="${b}" stroke-width="${w}"/>`;
  s+=`<circle cx="60" cy="60" r="22" fill="none" stroke="${a}" stroke-width="${w*.7}"/>`;
  s+=`<circle cx="60" cy="60" r="11" fill="none" stroke="${b}" stroke-width="${w*.7}"/>`;
  if(orbit){
    const rot=-24*Math.PI/180, r=56;
    const px=(60+r*Math.cos(rot)).toFixed(1), py=(60+r*Math.sin(rot)).toFixed(1);
    s+=`<circle cx="${px}" cy="${py}" r="${(w*1.4).toFixed(1)}" fill="${a}"/>`;
  }
  el.innerHTML=s;
}

/**
 * The emblem's geometry as a point cloud: ray tips first, then the inner ring.
 * This is the bridge between the two readings of the mark — a sun's rays and the
 * edges leaving a high-degree node are the same shape, so the hero graph can
 * converge onto these coordinates and read as the Sol de Mayo for a moment.
 *
 * @param {number} cx    centre x, in canvas pixels
 * @param {number} cy    centre y
 * @param {number} scale 1 = the 120-unit viewBox at native size
 * @param {number} N     ray count (must stay even: rays alternate long/short)
 * @returns {{x:number,y:number}[]} 2N points, ordered outside-in
 */
export function sunPoints(cx, cy, scale, N = 28){
  const pts = [];
  for(let i = 0; i < N; i++){
    const a = (i / N) * Math.PI * 2;
    const r = (i % 2 === 0 ? 53 : 43) * scale;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  for(let i = 0; i < N; i++){
    const a = ((i + .5) / N) * Math.PI * 2;
    const r = 29 * scale;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return pts;
}

/** Paint every emblem on the page. */
export function initEmblems(){
  /* Arrakis palette: spice-gold pointed rays, cream spokes and rings. The sun
     of the emblem is the setting sun of the cover — the same mark, in sand. */
  sun(document.getElementById('sunA'),{a:'#E0A35A',b:'#EFE2CB',w:2,orbit:true});   // loader
  sun(document.getElementById('sunB'),{a:'#E0A35A',b:'#C9A06E',w:4});              // tab-bar mark — tiny, kept clean
  sun(document.getElementById('sunC'),{a:'#E0A35A',b:'#EFE2CB',w:1.6,orbit:true}); // profile sigil
  sun(document.getElementById('sunD'),{a:'#F0A04B',b:'#EFE2CB',w:2,orbit:true});   // finale
}
