/* As the camera looks up into the evening sky, points of light come in from every edge of the screen. They run in long fine threads, circle towards the middle and settle into the TCW symbol, which then stands there as a solid object.
   Two fingers turn it any way, one finger only moves the dots; it stays where you leave it.
   Everything a dot does is worked out on the graphics chip from three numbers: how far the scroll has come, the time, and the finger. Nothing is stored per frame. */
{
const T = THREE, cv = document.getElementById('dots'), host = cv, phone = matchMedia('(pointer:coarse)').matches;
const less = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm'); let still = less(); addEventListener('tcwcalm', () => { still = less(); });
/* structured dots need far fewer of them than noise does: every one sits on an edge, a panel or a window */
const weak = window.TCW_TINY ? 2 : window.TCW_Q === 'low' ? 1 : 0, MAX = weak === 2 ? {symbol: 130000, dust: 16000, dunes: 36000} : weak ? {symbol: 230000, dust: 28000, dunes: 70000} : phone ? {symbol: 460000, dust: 60000, dunes: 150000} : {symbol: 900000, dust: 110000, dunes: 300000};
const PULL = 4.8;   // how eagerly the dots follow the scroll
let form = 0, vel = 0, told = 0, amt = 0, on = false, asleep = false;               // form: how far the dots have come together, 0 to 1. amt: where the scroll wants it
const R = new T.WebGLRenderer({canvas: cv, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance'});
/* the canvas starts out clear, so the first dots shine over the real sky. The navy comes in with `back` */
R.setClearColor(0, 0); R.debug.checkShaderErrors = !!window.TCW_CHECK;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .5, 300);

/* the symbol, from the logo drawing, in logo px. PIECES: the outline of each solid. BOX: left, right, bottom, top of the plain blocks they are made of */
const K = .04, MID = 512.25, HALF = 126, RANGE = 8, D = 1.25, FOLD = .5, VIEW = -.47;   // D: half depth, FOLD: half size in the fourth dimension, VIEW: the angle it stands at
const PIECES = [[394,0,427.5,0,427.5,182.5,416.2,182.5,416.2,11.4,405.2,11.4,405.2,252,394,252],[439,0,450.2,0,450.2,129,439,129],
  [461.5,0,495.2,0,495.2,29.6,529.3,29.6,529.3,0,563,0,563,73.5,551.8,73.5,551.8,11.4,540.4,11.4,540.4,41,484.1,41,484.1,11.4,472.7,11.4,472.7,73.5,461.5,73.5],
  [574.3,0,585.5,0,585.5,129,574.3,129],[597,0,630.5,0,630.5,252,619.3,252,619.3,11.4,608.3,11.4,608.3,182.5,597,182.5],[506.6,0,517.9,0,517.9,20,506.6,20]];
const BOX = [[394,405.2,0,252],[416.2,427.5,0,182.5],[439,450.2,0,129],[461.5,472.7,0,73.5],[551.8,563,0,73.5],[574.3,585.5,0,129],[597,608.3,0,182.5],[619.3,630.5,0,252],
  [405.2,416.2,0,11.4],[608.3,619.3,0,11.4],[472.7,484.1,0,11.4],[540.4,551.8,0,11.4],[484.1,495.2,0,41],[529.3,540.4,0,41],[495.2,529.3,29.6,41],[506.6,517.9,0,20]];
const rnd = Math.random;

/* the dots are laid out in a worker, so the film never stutters while they are made.
   Every bar is built like a tower: floors of 6.3 px with a fine open joint, two panels wide, bays along the sides, some of them lit, framed roofs, and a clean line of light on every corner */
const MAKE = `const rnd = Math.random, FL = 6.3, BAY = 8.93, DEEP = 2 * D / K;
const hash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const parts = []; let all = 0; const put = (w, f) => { all += w; parts.push([all, f]); };
/* a front: three round ribs from foot to top, and a belt course at every fourth floor */
BOX.forEach((b, n) => { const w = b[1] - b[0], h = b[3] - b[2], slim = w < 14 && h > 14;
  const face = z => o => { const x = rnd() * w, y = rnd() * h, fy = (b[2] + y) / (FL * 4), j = (fy - Math.floor(fy)) * 4, q = x / w * 3, m = q - Math.floor(q), rib = slim && j > .55 ? Math.sin(Math.PI * m) : .8; if (slim && (j < .13 || j > .42 && j < .55) || rib < rnd() * .9) return 0; o[0] = b[0] + x; o[1] = b[2] + y; o[2] = z; o[3] = z ? 0 : 3; o[4] = j < .5 && slim ? 1 : .35 + .65 * rib; o[5] = hash(n, Math.floor(fy), Math.floor(q)); return 1; };
  put(w * h * 1.7, face(1)); put(w * h * .22, face(0)); });
PIECES.forEach((p, n) => { const N = p.length / 2; for (let i = 0; i < N; i++) { const x0 = p[i*2], y0 = p[i*2+1], q = (i + 1) % N, x1 = p[q*2], y1 = p[q*2+1], L = Math.hypot(x1 - x0, y1 - y0);
  /* the outline, front and back, and the line running back from each corner */
  const line = (z, k) => o => { const t = rnd(); o[0] = x0 + (x1 - x0) * t; o[1] = y0 + (y1 - y0) * t; o[2] = z; o[3] = z ? 0 : 3; o[4] = 1; o[5] = hash(n, i, 9); o[6] = 1; const g = (rnd() + rnd() - 1) * .26; if (x0 === x1) o[0] += g; else o[1] += g; return 1; };
  put(L * 1.15, line(1)); put(L * .45, line(0));
  put(DEEP * .85, o => { o[0] = x0 + (rnd() + rnd() - 1) * .3; o[1] = y0 + (rnd() + rnd() - 1) * .3; o[2] = rnd(); o[3] = 0; o[4] = .9; o[5] = hash(n, i, 5); o[6] = 1; return 1; });
  if (x0 === x1) { const up = y1 > y0, lo = Math.min(y0, y1), h = Math.abs(y1 - y0);
    /* a side: bays between the floors. About one in four is a lit window */
    put(h * DEEP * .40, o => { const y = lo + rnd() * h, z = rnd() * DEEP, fy = y / FL, bz = z / BAY, j = fy - Math.floor(fy), k = bz - Math.floor(bz), c = hash(n * 7 + i, Math.floor(fy), Math.floor(bz)), win = c < .27 && h > 14; if (win ? j < .24 || j > .86 || k < .16 || k > .84 : j < .13 || k < .055 || k > .945) return 0; o[0] = x0; o[1] = y; o[2] = z / DEEP; o[3] = up ? 1 : 4; o[4] = win ? 1 : .55 + .35 * j; o[5] = c * (win ? 3.7 : 1); o[6] = win ? 2 : 0; return 1; }); }
  else if (x1 < x0) { const l = x1, w = x0 - x1;
    /* a roof: a frame, an open joint, and the plate inside it */
    put(w * DEEP * .55, o => { const x = rnd() * w, z = rnd() * DEEP, e = Math.min(x, w - x, z, DEEP - z); if (e > 1.5 && e < 2.3) return 0; o[0] = l + x; o[1] = y0; o[2] = z / DEEP; o[3] = 2; o[4] = e < 1.5 ? 1 : .7; o[5] = hash(n, i, 3); return 1; }); } } });
function shape(n) {
  const p = new Int16Array(n * 4), r = new Uint8Array(n * 4), l = new Uint8Array(n * 4), q = 32767 / RANGE, o = [0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    let t, lo, hi; do { t = rnd() * all; lo = 0; hi = parts.length - 1; while (lo < hi) { const m = lo + hi >> 1; if (parts[m][0] < t) lo = m + 1; else hi = m; } o[6] = 0; } while (!parts[lo][1](o));
    const w = rnd() < .012 ? (rnd() < .5 ? -1 : 1) : 0;
    p[i*4] = (o[0] - MID) * K * q; p[i*4+1] = (o[1] - HALF) * K * q; p[i*4+2] = (o[2] * 2 - 1) * D * q; p[i*4+3] = w * FOLD * q;
    for (let j = 0; j < 4; j++) r[i*4+j] = rnd() * 256;
    l[i*4] = o[3] * 51; l[i*4+1] = Math.min(255, o[4] * 255); l[i*4+2] = (o[5] % 1) * 255; l[i*4+3] = o[6] * 120;
  }
  return [p, r, l];
}
function field(n) { const p = new Int16Array(n * 4), r = new Uint8Array(n * 4); for (let i = 0; i < n * 4; i++) { p[i] = rnd() * 32767; r[i] = rnd() * 256; } return [p, r]; }
onmessage = e => { const o = e.data[0] === 'dunes' ? field(e.data[1]) : shape(e.data[1]); postMessage(o, o.map(a => a.buffer)); };`;
const makers = () => new Worker(URL.createObjectURL(new Blob([`const K=${K},MID=${MID},HALF=${HALF},RANGE=${RANGE},D=${D},FOLD=${FOLD},BOX=${JSON.stringify(BOX)},PIECES=${JSON.stringify(PIECES)};` + MAKE], {type: 'text/javascript'})));
const make = (w, kind) => new Promise((ok, no) => { w.onmessage = e => ok(e.data); w.onerror = no; w.postMessage([kind, MAX[kind]]); });
const U = {time: {value: 0}, rise: {value: 0}, turn: {value: new T.Matrix3()}, fold: {value: new T.Vector2()}, px: {value: 1}, far: {value: 40}, spread: {value: new T.Vector2(1, 1)},
  half_: {value: new T.Vector2(7, 15)}, back: {value: 0},
  finger: {value: new T.Vector4(0, 0, 0, 0)}, pull: {value: new T.Vector2()}, wave: {value: [0,1,2,3].map(() => new T.Vector4(0, 0, 99, 0))}, thin: {value: 1}};
const COMMON = `
attribute vec4 dot4;attribute vec4 seed;attribute vec4 face;varying vec4 vC;
uniform float time,rise,back,px,far,thin;uniform mat3 turn;uniform vec2 fold,spread,pull,half_;uniform vec4 finger;uniform vec4 wave[4];
/* the order the symbol fills in: the doorway first, then outwards bar by bar, each bar from its foot up. 0 to 1 */
float when(float x,float y){return clamp(abs(x)*.125+(y+5.04)*.041,0.,1.);}
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 flow(vec3 p,float t){return vec3(sin(p.y*.9+t*.7+sin(p.z*1.3+t*.4)*1.4),sin(p.z*1.1-t*.5+sin(p.x*.8+t*.3)*1.6),sin(p.x*.7+t*.6+sin(p.y*1.2-t*.5)*1.5));}
/* the finger parts the dots and stirs them; each tap leaves a ring that travels outwards */
vec3 touch(vec3 p,float ease,float k){
 if(finger.w>.002){vec2 d=p.xy-finger.xy;float l=length(d)+.001,f=finger.w*exp(-l*l/(finger.z*finger.z))*ease;vec2 n=d/l;
 p.xy+=(n*1.35+vec2(-n.y,n.x)*.85*sin(time*1.3+k*6.3))*f*(.35+k*1.25);p.xy+=pull*f*(.25+k);p.z+=f*(k*3.4-.7);}
 for(int i=0;i<4;i++){float a=wave[i].z;if(a<4.){vec2 e=p.xy-wave[i].xy;float m=length(e)+.001,g=m-a*7.5,b=exp(-g*g*.55)*exp(-a*1.15)*wave[i].w;p.xy+=e/m*b*(.4+k*1.5);p.z+=b*(k*4.6-.9);}}
 return p;}
void put(vec3 p,float size){vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(size*px*far/max(1.,-m.z),1.,px*9.);}
`;
const FRAG = `precision mediump float;varying vec4 vC;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.2,length(c));gl_FragColor=vec4(vC.rgb*vC.a*a,0.);}`;
/* e: how far this one dot has come. It enters at the edge of the screen as part of a thread, circles in, and settles where it belongs */
const SYMBOL = COMMON + `
void main(){vec4 q=dot4*${RANGE.toFixed(1)};q.xyz*=1./(1.-q.w*cos(fold.x)*.30);
 vec3 rest=q.xyz;rest+=flow(rest*.8+seed.xzw*2.,time)*pow(seed.y,40.)*1.5;rest=turn*rest;
 float late=seed.y+seed.z/256.,turn_=when(q.x,q.y)*.20,e=clamp((rise-turn_-late*.26)/.54,0.,1.),f=1.-pow(1.-e,2.5),land=smoothstep(.30,.985,e);land=land*land*(3.-2.*land);
 /* where a thread enters: spread evenly round the whole screen, top and foot as well as the sides. Most dots take a thread on their own side, every fourth one any */
 float side=atan(q.y+.4,q.x*1.2)/6.28319,mix_=fract(seed.x*53.3+seed.w*17.9),k=floor(fract(side+(seed.z-.5)*(mix_<.26?1.:.42))*58.),h=hash(k),h2=hash(k+31.7);
 float a=(k+h*.9)/58.*6.28319-.55,ca=cos(a),sa=sin(a),edge=min(half_.x/max(.08,abs(ca)),half_.y/max(.08,abs(sa)));edge=min(edge,length(half_))*(1.03+h2*.30)+.6;
 float bend=a+f*(1.25+.55*h)+.22*sin(h*9.+f*3.2+time*.10),wide=.06+(1.-f)*(.35+h*1.3)+f*.34,off=(seed.x-.5)*2.;off*=abs(off);
 float rad=mix(edge,3.0+h2*3.4,f)+off*wide*1.4;
 vec3 s=vec3(cos(bend)*rad,sin(bend)*rad*1.04-.3,mix(-9.+h*20.,(h2-.5)*4.,f)+(seed.w-.5)*wide*3.);
 /* two slow currents, a wide one and a fine one, keep every thread alive even when the page stands still */
 s+=flow(s*.20+vec3(h*7.),time*.55)*(.28+.70*(1.-f))+flow(s*.62+vec3(h2*5.),time*.8)*.16;
 vec3 at=mix(s,rest,land);float air=(1.-land)*smoothstep(0.,.05,e);at=touch(at,land,seed.w);
 /* light: key from the front left and above, a low copper light from the right. The faces of the object each catch it differently */
 float id=floor(face.x*5.+.5),ax=mod(id,3.),sg=id<2.5?1.:-1.;vec3 nr=turn*(sg*(ax<.5?vec3(0.,0.,1.):ax<1.5?vec3(1.,0.,0.):vec3(0.,1.,0.)));
 float lit=.15+.95*pow(max(0.,dot(nr,normalize(vec3(-.50,.42,.76)))),1.2)+.20*max(0.,dot(nr,normalize(vec3(.95,-.10,.25))));
 float kind=face.w*2.125,edge_=step(.5,kind)*step(kind,1.5),win=step(1.5,kind);
 /* the logo's own gold: deep, pale, deep, along its diagonal */
 float g=((q.x/${K}+${(MID - 399).toFixed(2)})*167.+(${(258 - 20 - HALF).toFixed(1)}-q.y/${K})*269.)/100250.;
 vec3 gold=g<.47?mix(vec3(.945,.655,.27),vec3(1.,.875,.545),clamp(g/.47,0.,1.)):mix(vec3(1.,.875,.545),vec3(.90,.60,.24),clamp((g-.47)/.53,0.,1.));
 /* a slow band of light crosses the face now and then */
 float run=fract(time*.075)*2.6-.8,band=exp(-pow((g-run)*7.,2.))*step(.999,rise);
 float shine=lit*(.20+.86*face.y)*(.72+.42*seed.x);shine=mix(shine,.20+.48*lit,edge_);
 float glow=.82+.30*sin(time*(.25+face.z*.6)+face.z*40.);shine=mix(shine,(.62+.55*step(.72,face.z))*glow,win);
 vec3 c=mix(gold*vec3(1.,.93,.74),vec3(1.,.86,.60),clamp(edge_*.40*lit+band*.6,0.,1.));c=mix(c,mix(vec3(1.,.60,.24),vec3(1.,.84,.54),step(.72,face.z)),win);c=mix(c,c*vec3(1.,.72,.46),(1.-lit)*.7*(1.-win));shine+=band*.45*lit;
 /* on the way: warm gold dust, a few of them burning bright. A dot lights up once more in the moment it settles */
 vec3 hot=mix(vec3(.98,.56,.20),vec3(1.,.80,.46),seed.x);float q0=fract(seed.x*37.7+seed.z*91.3+seed.w*13.1),spark=pow(q0,7.);
 vec3 fly=hot*(.13+2.4*spark)*mix(.78,.20,smoothstep(.35,.95,f));float glad=exp(-pow((land-.93)*13.,2.))*step(rise,.999);
 float ghost=step(.02,abs(dot4.w)),solid=clamp((rise-turn_-.62)/.13,0.,1.);
 vC=vec4((mix(fly,c*shine*mix(.40,1.,solid),land*land)+vec3(1.,.72,.38)*glad*.35)*thin,smoothstep(0.,.05,e)*mix(1.,.35,ghost*land));
 put(at,mix(1.10+seed.x*seed.x*.8,.98+.22*edge_+seed.x*.25,land)+air*.30);}`;
const DUST = COMMON + `
void main(){vec4 q=dot4*${RANGE.toFixed(1)};
 /* dust that keeps leaving the bars, drifts off and is replaced */
 float life=fract(time*(.035+seed.w*.05)+seed.x),g=life*life;vec3 p=q.xyz+flow(q.xyz*.45+seed.yzw*1.7,time*.5)*(g*3.2+.06);
 p=turn*p;p.y+=g*(2.4+seed.z*3.4)*(.3+.7*step(.35,seed.y));p=touch(p,1.,seed.w);
 float up=smoothstep(.90,1.,rise);vC=vec4(mix(vec3(.80,.46,.20),vec3(.97,.86,.66),seed.z),thin*up*pow(1.-life,1.4)*smoothstep(0.,.06,life)*(.08+.40*seed.y*seed.y));
 put(p,.85+seed.y*.6);}`;
const DUNES = COMMON + `
float hill(vec2 p){return sin(p.x*.17+time*.10)*.95+sin(p.x*.31-p.y*.23+time*.13)*.62+sin(p.y*.37+p.x*.09-time*.11)*.75;}
void main(){float d=mix(9.,120.,pow(dot4.x,1.45));vec2 g=vec2((dot4.y*2.-1.)*d*spread.x*1.2,far-d);
 float h=hill(g);vec3 p=vec3(g.x,-11.2+h,g.y);
 float patch_=.5+.5*sin(g.x*.42+sin(g.y*.33)*1.7+time*.07)*sin(g.y*.38-g.x*.12),in_=smoothstep(.16,.62,rise);
 p.y+=pow(seed.y,9.)*1.8+sin(time*.8+seed.x*40.)*.05-pow(1.-in_,2.)*(5.+seed.w*7.);
 for(int i=0;i<4;i++){float a=wave[i].z;if(a<4.){float m=length(p.xz-vec2(wave[i].x,0.)),k=m-a*9.;p.y+=exp(-k*k*.18)*exp(-a*.9)*wave[i].w*1.5*(.4+seed.w);}}
 vec2 e=p.xy-finger.xy;p.y+=finger.w*exp(-dot(e,e)/(finger.z*finger.z*2.))*seed.w*2.2;
 float glow=exp(-dot(g*vec2(.11,.12),g*vec2(.11,.12))),crest=smoothstep(-.6,2.1,h),nearby=smoothstep(34.,9.,d);
 vec3 c=mix(vec3(.56,.25,.11),vec3(.98,.68,.36),clamp(crest*.65+glow*.5+seed.z*.4,0.,1.));
 vC=vec4(c,thin*(.10+.9*pow(seed.x,3.))*(.10+.9*patch_*patch_+crest*.35+glow*.7)*smoothstep(120.,60.,d)*smoothstep(17.,31.,d)*mix(1.,.42,nearby)*in_*back);
 put(p,(1.05+seed.x*1.1)*(1.+nearby*.9));vC.a*=smoothstep(-1.,-.70,gl_Position.y/gl_Position.w);}`;

const parts = [];
function add(kind, code, data, share) {
  const g = new T.BufferGeometry(), a = new T.BufferAttribute(data[0], 4, true);
  g.setAttribute('dot4', a); g.setAttribute('position', a); g.setAttribute('seed', new T.BufferAttribute(data[1], 4, true)); if (data[2]) g.setAttribute('face', new T.BufferAttribute(data[2], 4, true));
  /* the numbers belong to the graphics chip now; the page need not keep a second copy */
  for (const k in g.attributes) g.attributes[k].onUpload(function () { this.array = null; });
  const m = new T.Points(g, new T.ShaderMaterial({uniforms: Object.assign({}, U, {thin: {value: 1}}), vertexShader: code, fragmentShader: FRAG, transparent: true, depthTest: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor}));
  m.frustumCulled = false; scene.add(m); parts.push({m, n: MAX[kind], share, kind});
}

/* a dark bronze body just inside the dots: near bars hide what is behind them, and the joints between the plates read as metal in shadow. They grow with the towers, and open where a finger or a wave opens the dots */
{ const P = [], N = [], I = []; BOX.forEach(b => { const s = .06, g = new T.BoxGeometry((b[1] - b[0]) * K - s, (b[3] - b[2]) * K - s, 2 * D - s); g.translate(((b[0] + b[1]) / 2 - MID) * K, ((b[2] + b[3]) / 2 - HALF) * K, 0); const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); I.push(...[...g.index.array].map(i => i + o)); g.dispose(); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({uniforms: U, transparent: true, blending: T.NoBlending, vertexShader: 'varying vec3 vP;varying float vL,vX;uniform mat3 turn;void main(){vec3 p=position,n=turn*normal;vL=.10+.80*max(0.,dot(n,normalize(vec3(-.50,.42,.76))))+.22*max(0.,dot(n,normalize(vec3(.95,-.10,.25))));vP.z=p.y;vX=p.x;p=turn*p;vP.xy=p.xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: 'precision highp float;varying vec3 vP;varying float vL,vX;uniform vec4 finger;uniform vec4 wave[4];uniform float rise;void main(){float b=(rise-clamp(abs(vX)*.125+(vP.z+5.04)*.041,0.,1.)*.20-.62)/.13;if(b<=0.||b<fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))))discard;vec2 d=vP.xy-finger.xy;if(finger.w*exp(-dot(d,d)/(finger.z*finger.z))>.10)discard;for(int i=0;i<4;i++){float a=wave[i].z;if(a<4.){float g=length(vP.xy-wave[i].xy)-a*7.5;if(exp(-g*g*.55)*exp(-a*1.15)*wave[i].w>.12)discard;}}gl_FragColor=vec4(mix(vec3(.040,.034,.036),vec3(.34,.215,.095),vL*vL),1.);}'}));
  m.frustumCulled = false; m.renderOrder = -1; scene.add(m); }

/* ---- atmosphere: the navy opens into depth. A soft light low behind the symbol and mist that drifts along the dunes. It is soft by nature, so it is painted at a fifth of the size and stretched: the same picture for a twenty-fifth of the work ---- */
const QUAD = new T.PlaneGeometry(2, 2), FLAT = 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', AIR = {asp: {value: 1}, mid: {value: new T.Vector2()}, air: {value: null}};
const half = R.capabilities.isWebGL2 && (R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float')), mist = new T.WebGLRenderTarget(4, 4, {type: half ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: false, magFilter: T.LinearFilter, minFilter: T.LinearFilter});
const fogS = new T.Scene(); { const m = new T.Mesh(QUAD, new T.ShaderMaterial({uniforms: Object.assign({}, U, AIR), vertexShader: FLAT, depthTest: false, depthWrite: false, blending: T.NoBlending, fragmentShader: `precision highp float;varying vec2 v;uniform float time,rise,asp;uniform vec2 mid;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fog(vec2 p){float a=n2(p);a=a*.55+.30*n2(p*2.03+17.+a*.6);return a+.15*n2(p*4.1-9.);}
void main(){vec2 p=(v-mid)*vec2(asp,1.);float k=smoothstep(.10,.70,rise),full=smoothstep(.55,1.,rise);
 float back=exp(-dot(p*vec2(.82,1.15),p*vec2(.82,1.15))*1.5),low=exp(-pow((v.y-mid.y+.52)*2.5,2.));
 float f=fog(vec2(v.x*asp*.8+time*.016,v.y*1.9-time*.006)),g=fog(vec2(v.x*asp*1.3-time*.024+5.,v.y*3.1));
 vec3 c=vec3(14.,28.,54.)/255.;
 c+=k*vec3(.026,.046,.080)*back*(.55+.9*f)+k*vec3(.044,.060,.086)*low*smoothstep(.30,.78,g);
 c+=full*vec3(.150,.088,.036)*exp(-dot(p*vec2(.95,1.9)+vec2(0.,.62),p*vec2(.95,1.9)+vec2(0.,.62))*1.7)*(.7+.6*f);
 c*=1.-k*.34*smoothstep(.55,1.55,length(v*vec2(min(asp,1.2),1.)));c=mix(vec3(14.,28.,54.)/255.,c,smoothstep(-1.,-.66,v.y));
 float y=v.y-mid.y+.50,m=exp(-y*y*11.)*smoothstep(.36,.86,fog(vec2(v.x*asp*1.05+time*.034,v.y*2.6+time*.01)))*smoothstep(.2,.8,rise)*smoothstep(-1.,-.66,v.y);
 gl_FragColor=vec4(c,m);}`})); m.frustumCulled = false; fogS.add(m); }
const GRAIN = '+(fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.98,78.2)))*43758.5)-.5)/255.';                      // keeps the soft light free of bands
function veil(code, order, add) {
  const m = new T.Mesh(QUAD, new T.ShaderMaterial({uniforms: Object.assign({}, U, AIR), vertexShader: FLAT, fragmentShader: 'precision highp float;varying vec2 v;uniform float time,rise,back;uniform sampler2D air;' + code, depthTest: false, depthWrite: false, transparent: true, blending: add ? T.CustomBlending : T.NoBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor}));
  m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m;
}
/* the navy behind it all. It comes in over the sky as the camera looks up */
veil(`void main(){if(back<=0.)discard;vec3 c=texture2D(air,v*.5+.5).rgb;gl_FragColor=vec4((c${GRAIN})*back,back);}`, -3, false);
/* a thinner layer in front, so the foot of the symbol stands in the mist */
const front = veil(`void main(){float m=texture2D(air,v*.5+.5).a;if(m<.004)discard;gl_FragColor=vec4(vec3(.066,.070,.082)*m*back,0.);}`, 5, true);
{ const n = 60, a = new Float32Array(n * 4), g = new T.BufferGeometry(); for (let i = 0; i < n * 4; i++) a[i] = rnd(); const b = new T.BufferAttribute(a, 4); g.setAttribute('position', b); g.setAttribute('s', b);
  const m = new T.Points(g, new T.ShaderMaterial({uniforms: Object.assign({}, U, AIR), transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    vertexShader: 'attribute vec4 s;uniform float time,rise,px,back;varying float a;void main(){float z=s.z*s.z,y=fract(s.y+time*(.006+z*.012)),x=fract(s.x+time*(.004+s.w*.006)*(s.w>.5?1.:-1.)+sin(time*.13+s.w*30.)*.02);gl_Position=vec4(x*2.2-1.1,y*2.2-1.1,0.,1.);gl_PointSize=px*(3.+z*30.);a=back*smoothstep(.25,.9,rise)*mix(.18,.040,sqrt(z))*sin(3.1416*y)*(.6+.4*sin(time*.5+s.w*40.));}',
    fragmentShader: 'precision mediump float;varying float a;void main(){float l=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.72,.40)*a*smoothstep(1.,.35,l),0.);}'}));
  m.frustumCulled = false; m.renderOrder = 6; scene.add(m); }

/* ---- as many dots as this device can move smoothly ---- */
let level = weak ? .85 : phone ? .78 : .7, top = 1, slow = 0, frames = 0, sum = 0, dens = 1, ground = 1; const least = weak === 2 ? .5 : weak ? .6 : .16;
function amount() {
  for (const p of parts) { p.m.geometry.setDrawRange(0, Math.round(p.n * level)); p.m.material.uniforms.thin.value = p.share * (p.kind === 'dunes' ? ground * 300000 : dens * (p.kind === 'dust' ? 110000 : 150000)) / (p.n * Math.pow(level, .8)); }
}
function judge(ms) {
  if (window.__hold === false) { frames = sum = 0; return; }                          // while the street is still being drawn behind, slow pictures are not the dots' doing
  if (ms > 1500) return; sum += Math.min(ms, 400); /* a very slow device cannot wait for thirty pictures */if (++frames < 30 && !(frames > 7 && sum > frames * 55)) return; const avg = sum / frames; frames = 0; sum = 0;
  if (avg > 22 && level > least) { top = level * .85; level = Math.max(least, level * .66); amount(); }
  else if (avg < 17.6 && level < top) { level = Math.min(top, level * 1.2); amount(); }
}

/* ---- size ---- */
let W = 0, H = 0;
function size() {
  const w = host.clientWidth, h = host.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h;
  const dpr = Math.min(devicePixelRatio || 1, weak === 2 ? 1.25 : weak ? 1.5 : 2.5), a = w / h, tall = a < 1; R.setPixelRatio(dpr); R.setSize(w, h, false); mist.setSize(Math.ceil(w * dpr / 5), Math.ceil(h * dpr / 5)); AIR.air.value = mist.texture;
  const see = Math.max(10.1 / (tall ? .44 : .47), 12.6 / (a * .90)), dist = see / 2 / Math.tan(18 * Math.PI / 180);
  cam.aspect = a; cam.position.set(0, dist * .25, dist * .97); cam.lookAt(0, tall ? -3.9 : -3.1, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  AIR.asp.value = a; AIR.mid.value.set(0, new T.Vector3(0, 0, 0).project(cam).y); U.far.value = dist; U.px.value = dpr; U.spread.value.set(Math.tan(18 * Math.PI / 180) * a, 1); U.half_.value.set(see / 2 * a, see / 2);
  /* same brightness whether the symbol covers many pixels or few */
  dens = Math.min(4, Math.max(.3, Math.pow(h / see, 2) / 720)); ground = Math.min(5, Math.max(.4, w * h / 330000)); amount();
}

/* ---- turning: like a ball under the finger, any way round, no stops ---- */
const pose = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), VIEW), more = new T.Quaternion(), axis = new T.Vector3(), roll = new T.Vector2(), m4 = new T.Matrix4();
function turnBy(x, y) { const a = Math.hypot(x, y); if (a < 1e-6) return; more.setFromAxisAngle(axis.set(y / a, x / a, 0), a); pose.premultiply(more).normalize(); }

/* ---- touch ---- */
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), v2 = new T.Vector2();
let drag = null, press = 0, next = 0, quiet = 4, now = 0;
const spot = {x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0};
function at(e) { const b = cv.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v2, cam); return ray.ray.intersectPlane(plane, hit) || hit; }
function ring(x, y, f) { U.wave.value[next++ % 4].set(x, y, 0, f); quiet = 9; }
/* one finger opens and drags the dots; two fingers together turn the object. After a turn, both must lift before one finger works again */
const down = new Map(), stands = () => on && form > .72; let turning = null;
const middle = () => { let x = 0, y = 0; for (const q of down.values()) { x += q.x; y += q.y; } return {x: x / down.size, y: y / down.size}; };
cv.addEventListener('pointerdown', e => {
  if (e.button || !stands()) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  down.set(e.pointerId, {x: e.clientX, y: e.clientY}); roll.set(0, 0);
  if (down.size > 1) { drag = null; const c = middle(); turning = {x: c.x, y: c.y, t: performance.now()}; return; }
  if (turning) return;
  const p = at(e); drag = {id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), far: 0};
  if (press < .05) { spot.x = p.x; spot.y = p.y; } spot.tx = p.x; spot.ty = p.y;
});
cv.addEventListener('pointermove', e => {
  const q = down.get(e.pointerId); if (!q) return; q.x = e.clientX; q.y = e.clientY;
  if (turning) {
    if (down.size < 2) return; const c = middle(), t = performance.now(), dt = Math.max(4, t - turning.t) / 1000, g = 4.4 / Math.min(W, H, 620), dx = (c.x - turning.x) * g, dy = (c.y - turning.y) * g;
    turnBy(dx, dy); const k = 1 - Math.exp(-dt * 40); roll.x += (dx / dt - roll.x) * k; roll.y += (dy / dt - roll.y) * k; turning = {x: c.x, y: c.y, t, held: 1}; return;
  }
  if (!drag || drag.id !== e.pointerId) return; const p = at(e);
  /* the dots under a finger can be heard: one note for every short stretch */
  drag.run = (drag.run || 0) + Math.hypot(e.clientX - (drag.px ?? drag.x0), e.clientY - (drag.py ?? drag.y0)); drag.px = e.clientX; drag.py = e.clientY; if (drag.run > 34) { drag.run = 0; /* a thumb that scrolls up or down plays nothing */ if (e.pointerType === 'mouse' || Math.abs(e.clientX - drag.x0) > 1.4 * Math.abs(e.clientY - drag.y0)) heard(e.clientX, 0); } spot.tx = p.x; spot.ty = p.y; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0));
});
const heard = (x, tap) => dispatchEvent(new CustomEvent('tcwdots', {detail: {x: Math.max(0, Math.min(1, x / innerWidth)), tap}}));
function up(e) {
  if (!down.delete(e.pointerId)) return;
  if (turning) {
    if (down.size > 1) { const c = middle(); turning.x = c.x; turning.y = c.y; return; }
    if (down.size === 1) { if (performance.now() - turning.t > 90) roll.set(0, 0); roll.clampLength(0, 10); turning.done = 1; return; }
    turning = null; return;
  }
  const d = drag; drag = null; if (d && e.type === 'pointerup' && d.far < 7 && performance.now() - d.t0 < 350) { const p = at(e); ring(p.x, p.y, 1.5); heard(e.clientX, 1); }
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
/* two fingers belong to the symbol; one finger up or down is left to the page, so scrolling always works */
cv.addEventListener('touchmove', e => { if (e.touches.length > 1 && stands() && e.cancelable) e.preventDefault(); }, {passive: false});
/* on a laptop: a sideways swipe on the trackpad turns it, up and down still scrolls */
cv.addEventListener('wheel', e => { if (e.ctrlKey || !stands() || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); roll.set(0, 0); turnBy(-e.deltaX * 2.6 / Math.min(W, H, 620), 0); }, {passive: false});
cv.addEventListener('keydown', e => {
  const k = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key]; if (k && stands() && k[0]) { e.preventDefault(); roll.set(k[0] * 2, k[1] * 2); return; }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ring(0, 0, 1.5); heard(innerWidth / 2, 1); }
});

/* ---- the morph follows the scroll like something on a soft spring, forwards and backwards. The last tenth finishes on its own, so nobody is left with half a tower ---- */
const tell = v => { if (v !== !!told) { told = v ? 1 : 0; dispatchEvent(new CustomEvent('tcwsymbol', {detail: v})); } };
function gather(dt) {
  const to = amt >= .88 ? 1 : amt;
  if (still) { form = to > 0 ? 1 : 0; vel = 0; }
  else { const P = amt <= 0 ? 13 : PULL; /* thrown past in one go, it still takes long enough to be seen */ vel = Math.min(.80, vel + (P * P * (to - form) - 2 * P * vel) * dt); form += vel * dt; if (Math.abs(to - form) < .0015 && Math.abs(vel) < .02) { form = to; vel = 0; } form = Math.max(0, Math.min(1, form)); }
  if (form > .90) tell(true); else if (form < .78) tell(false);
}

/* ---- each picture ---- */
function step(dt) {
  now += dt; U.time.value = still ? 8 : now; gather(dt); U.rise.value = form;
  /* a short wait before the dots open, so a second finger can land first */
  const live = drag && performance.now() - drag.t0 > 90 ? 1 : 0; press += (live - press) * (1 - Math.exp(-dt * (live > press ? 11 : 3.2)));
  const k = 1 - Math.exp(-dt * 16); const ox = spot.x, oy = spot.y; spot.x += (spot.tx - spot.x) * k; spot.y += (spot.ty - spot.y) * k;
  /* the dots are dragged along behind a moving finger, then ease back */
  const v = 1 - Math.exp(-dt * 7), cap = x => Math.max(-2.4, Math.min(2.4, x)); spot.vx += (cap((spot.x - ox) / dt * .16) - spot.vx) * v; spot.vy += (cap((spot.y - oy) / dt * .16) - spot.vy) * v; U.pull.value.set(spot.vx, spot.vy);
  U.finger.value.set(spot.x, spot.y, 2.1, press);
  for (const w of U.wave.value) if (w.z < 9) w.z += dt;
  if (!turning || turning.done) { turnBy(roll.x * dt, roll.y * dt); roll.multiplyScalar(Math.exp(-dt * 2.1)); }
  U.turn.value.setFromMatrix4(m4.makeRotationFromQuaternion(pose));
  if (!still && !drag && form >= 1 && (quiet -= dt) < 0) ring((rnd() - .5) * 7, -4, .22);
  U.fold.value.set(still ? .6 : now * .33, 0);
}
let gone = false;
function draw() { if (gone) return; size(); for (const p of parts) p.m.visible = p.kind === 'dust' ? form > .9 : p.kind === 'dunes' ? form > .16 && U.back.value > 0 : true; front.visible = form > .2 && U.back.value > 0; R.setRenderTarget(mist); R.render(fogS, cam); R.setRenderTarget(null); R.render(scene, cam); }
let last = 0, run = 0;
function tick(t) { if (!run) return; const ms = last ? t - last : 16; last = t; judge(ms); step(Math.min(.05, ms / 1000)); draw(); requestAnimationFrame(tick); }
document.addEventListener('visibilitychange', () => go());
const pause = () => new Promise(r => setTimeout(r, 40));
/* sent to the graphics chip one part at a time */
const ready = (async () => { const maker = makers(); for (const [k, code, s] of [['symbol', SYMBOL, 1], ['dunes', DUNES, .36], ['dust', DUST, .20]]) { add(k, code, await make(maker, k), s); size(); amount(); if (!on) { U.rise.value = .5; U.back.value = 1; draw(); U.rise.value = 0; U.back.value = 0; R.clear(); } await pause(); } maker.terminate(); })();
/* a tablet takes the graphics chip back when other apps need it. The dots gave their numbers away, so they are laid out once more when it returns. Until then nothing is drawn, and the scroll goes on as if they were there */
let turnNo = 0;
const told_ = () => dispatchEvent(new Event('tcwgone'));
cv.addEventListener('webglcontextlost', () => { gone = true; turnNo++; told_(); });
cv.addEventListener('webglcontextrestored', async () => { const my = turnNo; try { await ready; const w = makers(); for (const p of parts) { const d = await make(w, p.kind), A = p.m.geometry.attributes; if (my !== turnNo) { w.terminate(); return; } A.dot4.array = d[0]; A.seed.array = d[1]; if (d[2]) A.face.array = d[2]; } w.terminate(); gone = false; W = 0; if (on) draw(); go(); told_(); } catch (e) { /* the navy and the gold drawing stay */ } });
const go = () => { const v = on && !asleep && !document.hidden; if (v && !run) { run = 1; last = 0; requestAnimationFrame(tick); } else if (!v) run = 0; };
/* set(k, b): how far the scroll wants the dots, 0 to 1, and how much of the navy has come in. Drawn as long as there is something to see. sleep(true): it has scrolled out of sight, so stop drawing but stay as it is */
window.TCWDots = {ready, get gone() { return gone; }, set(k, b = 1) { amt = k; U.back.value = b; const v = k > 0 || form > .004; if (v === on) return; on = v; if (on) { quiet = 3; size(); step(.001); draw(); } else { form = 0; vel = 0; tell(false); } go(); }, /* gone at once, for a jump back to the street */ clear() { amt = form = vel = 0; on = false; tell(false); go(); }, sleep(v) { if (v === asleep) return; asleep = v; go(); }, turnBy, state: () => ({pose: pose.toArray().map(x => +x.toFixed(3)), press: +press.toFixed(2), rings: next, now: +now.toFixed(2), one: !!drag, turning: !!turning}), hold() { run = 0; }, to(s, l, f) { level = l || level; W = 0; while (now < s) step(.03); if (f !== undefined) { form = U.rise.value = f; } draw(); }, form: () => +form.toFixed(3), count: () => parts.reduce((a, p) => a + p.m.geometry.drawRange.count, 0), size};
}
