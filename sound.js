/* All the sound of the website. Every sound is worked out in code (no files to download).
   1. Interface: small quiet sounds for buttons, menus, pictures and the map. One at a time.
   2. The scroll, kept almost out of hearing: a little warm air that follows the speed, a trickle right beside the fountains, one soft note at each of three places.
      While the gold dots gather a quiet chord hangs open, and when the name lands it resolves.
   Browsers allow sound only after the first tap or key press. Sound on / Sound off is remembered on the device. */
window.TCWSound=(()=>{
const SR=44100,LO=22050,TAU=Math.PI*2,root=document.documentElement;let ctx=null,out=null,bank=null,now=null,last=-1e9,lastRank=0,idle=0,overEl=null,overAt=-1e9,scrolled=-1e9,air=null;
/* on unless the visitor said no, or asked the device for less motion. Their own choice always wins */
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||root.classList.contains('calm');let own=null;try{own=localStorage.getItem('tcw-sound')}catch(e){}
const quiet=()=>own===null?still():own==='0';
/* ---- the workshop: small bursts of filtered noise and short damped tones ---- */
const dice=seed=>{let r=seed;return()=>((r=(r*1664525+1013904223)>>>0)/2147483648-1)};
function make(ms,peak,parts,seed){const n=Math.round(SR*ms/1000),d=new Float32Array(n),rnd=dice(seed);
 for(const p of parts){const at=Math.round((p.at||0)*SR/1000);
  if(p.tone){for(let i=0;at+i<n;i++){const t=i/SR*1000;d[at+i]+=p.g*Math.sin(TAU*p.tone*i/SR)*Math.min(1,t/(p.a||1))*Math.exp(-t/p.decay)}}
  else{let lo=0,bd=0;const N=p.len?Math.round(p.len*SR/1000):n-at;for(let i=0;i<N&&at+i<n;i++){const t=i/SR*1000,k=p.len?i/N:0,f=p.f+(p.to?(p.to-p.f)*k:0),c=2*Math.sin(Math.PI*f/SR);const hi=rnd()-lo-(p.q||1)*bd;bd+=c*hi;lo+=c*bd;d[at+i]+=p.g*(p.air?lo:bd)*(p.len?Math.sin(Math.PI*Math.pow(k,p.skew||1))**2:Math.min(1,t/.3)*Math.exp(-t/p.decay))}}}
 let m=0;for(let i=0;i<n;i++){d[i]*=Math.min(1,(n-i)/(SR*.006));m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]*=peak/m;return d}
const DEF={
 hover:[26,.010,[{f:950,decay:2.4,g:1}]],
 press:[95,.046,[{f:1250,decay:3.2,g:1},{tone:205,decay:13,g:.32,a:1.5},{at:40,f:850,decay:3.5,g:.42}]],
 tab:[70,.038,[{f:1050,decay:3,g:1},{tone:310,decay:11,g:.22,a:1.5}]],
 step:[48,.024,[{f:900,decay:2.8,g:1},{tone:262,decay:9,g:.3,a:1.5}]],
 floor:[190,.040,[{f:900,decay:3.4,g:1},{tone:233,decay:42,g:.24,a:5},{at:52,f:700,decay:3,g:.35}]],
 view:[210,.034,[{f:1000,decay:2.8,g:.9},{at:26,f:420,to:1050,len:150,g:.35,air:1,skew:.7},{at:172,f:760,decay:3,g:.4}]],
 open:[230,.026,[{f:380,to:1300,len:190,g:1,air:1,skew:.8},{at:176,f:820,decay:3.4,g:.7}]],
 close:[180,.024,[{f:1150,to:340,len:140,g:1,air:1,skew:.6},{at:132,f:620,decay:3.4,g:.75}]],
 page:[280,.021,[{f:340,to:900,len:260,g:1,air:1,skew:.75}]],
 no:[240,.034,[{f:520,decay:4,g:.6},{tone:196,decay:34,g:.6,a:4},{at:96,f:460,decay:4,g:.5},{at:96,tone:165,decay:44,g:.62,a:4}]],
 confirm:[260,.032,[{f:950,decay:3,g:.55},{at:8,tone:392,decay:58,g:.5,a:9},{at:44,tone:587,decay:52,g:.26,a:9}]],
 on:[520,.040,[{f:900,decay:3,g:.3},{at:4,tone:294,decay:120,g:.5,a:12},{at:110,tone:440,decay:130,g:.42,a:12},{at:110,tone:587,decay:90,g:.14,a:14}]],
 off:[380,.034,[{f:800,decay:3,g:.3},{at:4,tone:440,decay:70,g:.42,a:10},{at:96,tone:294,decay:90,g:.5,a:10}]]};
const RANK={hover:0,step:0,page:1,close:1,press:2,tab:2,view:2,floor:3,open:3,no:4,confirm:4,on:5,off:5};
const raw={},cook=k=>raw[k]=raw[k]||[11,97].map((s,i)=>make(...DEF[k],s*(k.length+3)+i)),render=()=>{for(const k in DEF)cook(k);return raw};
/* ---- material for the street, at half the sample rate: air, water, something going by, a car, a small bell ---- */
const loopable=(d,n,x)=>{for(let i=0;i<x;i++){const k=i/x;d[i]=d[i]*Math.sqrt(k)+d[n+i]*Math.sqrt(1-k)}return d.subarray(0,n)};
const STUFF={
 /* soft (pink) noise, different left and right, without a seam */
 wind:()=>[5,77].map(s=>{const n=LO*3,x=LO*.3|0,d=new Float32Array(n+x),r=dice(s);let a=0,b=0,c=0;for(let i=0;i<n+x;i++){const w=r();a=.99765*a+w*.099046;b=.963*b+w*.2965164;c=.57*c+w*1.0526913;d[i]=(a+b+c+w*.1848)*.11}return loopable(d,n,x)}),
 /* a fountain: hundreds of tiny drops, each a short rising blip, over a little spray */
 water:()=>{const n=LO*3,x=LO*.3|0,D=[new Float32Array(n+x),new Float32Array(n+x)],r=dice(31),u=()=>r()*.5+.5;for(let k=0;k<760;k++){const at=u()*(n+x-900)|0,f=420*Math.pow(6.2,u()),dc=LO*(.0035+.010*u()),g=.12*Math.pow(u(),1.6)*Math.sqrt(700/f),pl=u(),L=Math.min(900,dc*6|0),up=1+.5*u();let ph=0;for(let i=0;i<L;i++){ph+=TAU*f*(1+(up-1)*i/L)/LO;const v=Math.sin(ph)*g*Math.min(1,i/14)*Math.exp(-i/dc);D[0][at+i]+=v*Math.sqrt(1-pl);D[1][at+i]+=v*Math.sqrt(pl)}}
  for(const d of D){let p=0,q=0;for(let i=0;i<n+x;i++){const w=r();p+=.42*(w-p);q+=.09*(p-q);d[i]+=(p-q)*.028}}return D.map(d=>loopable(d,n,x))},
 /* a soft mallet on felt in D, played faster or slower for the other notes */
 felt:()=>{const n=LO*2|0,d=new Float32Array(n);for(let i=0;i<n;i++){const t=i/LO,a=1-Math.exp(-t/.009);d[i]=a*(Math.sin(TAU*587.33*t)*Math.exp(-t/.42)+.14*Math.sin(TAU*1174.66*t+.4)*Math.exp(-t/.12)+.10*Math.sin(TAU*293.66*t)*Math.exp(-t/.5))*Math.min(1,(n-i)/2000)}return[norm(d,1)]}};
/* The two chords are played once into a file of their own, away from the page's work.
   wait: the open chord under the gathering dots, A, D, E and A without a third, so it hangs in the air. Four seconds without a seam, the two ears a hair apart.
   land: the name lands and the same hands close on D major with a ninth. Low strings first, then soft mallets one after the other like an open hand, and a long breath out */
const CHORD={wait:[4,[[110,.9],[146.75,.55],[164.75,.6],[220,.5],[293.75,.22],[329.5,.16]]],land:[7,[[73.42,.46,0],[110,.42,.06],[146.83,.62,.12],[220,.50,.24],[329.63,.31,.37],[369.99,.38,.50],[440,.21,.65],[587.33,.10,.98]]]};
async function cast(kind){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,[L,P]=CHORD[kind],C=new O(2,LO*L,LO),w=C.createPeriodicWave(new Float32Array(4),new Float32Array([0,1,.18,.05])),M=C.createChannelMerger(2);M.connect(C.destination);
 P.forEach(([f,g,at=0],k)=>{for(const e of[0,1])for(const q of kind==='wait'?[0,.25,.5]:[-1,1]){const o=C.createOscillator(),v=C.createGain();o.setPeriodicWave(w);o.connect(v).connect(M,0,e);
  if(kind==='wait'){o.frequency.value=f+(e?q:-q);v.gain.value=g/3}
  else{o.frequency.value=f*(1+(e?1:-1)*q*.0009);const D=L-at,c=new Float32Array(400),pan=k>2?1+(e?1:-1)*(k%2?.22:-.22):1;for(let i=0;i<400;i++){const t=i/399*D;c[i]=g*pan*(.62*(1-Math.exp(-t/.30))*Math.exp(-t/1.7)+(k<2?.08:.34)*(1-Math.exp(-t/.012))*Math.exp(-t*2.4))*Math.min(1,(D-t)/1.3)}v.gain.value=0;v.gain.setValueCurveAtTime(c,at,D)}
  o.start(at)}});
 const b=await C.startRendering();let m=0;for(const e of[0,1])for(const v of b.getChannelData(e))m=Math.max(m,Math.abs(v));for(const e of[0,1]){const d=b.getChannelData(e);for(let i=0;i<d.length;i++)d[i]/=m}return b}
const norm=(d,p)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=p/m;return d};
const mat={},brew=k=>mat[k]=mat[k]||STUFF[k]();
/* worked out one at a time while the page is idle, so the first tap never waits */
{const todo=[...Object.keys(DEF).map(k=>()=>cook(k)),...Object.keys(STUFF).map(k=>()=>brew(k))],soon=window.requestIdleCallback||(f=>setTimeout(f,200)),next=()=>{if(todo.length){todo.shift()();soon(next)}};/* not before the street is open: until then every moment goes to the loading */let on=0;const go=()=>{if(!on&&!quiet()){on=1;soon(next)}};addEventListener('tcw3d',()=>setTimeout(go,2600));addEventListener('load',()=>setTimeout(()=>{if(root.matches('.sub,.flat'))go()},1500))}

/* ---- the street. Everything here is a place on the plan, in feet: x to the right, y away from the highway ---- */
/* one soft note as you come in at the gate, at the first fountain and in front of Block D: [place, note] */
const MARKS=[[16,0],[196,4],[405,2]];
const WATER=[[134.5,23,1.15],[126.5,104.5,1],[126,200.5,1],[126,403.5,1],[202,30,.6]];
const NOTES=[293.66,369.99,440,493.88,587.33,659.26,739.99,880,987.77,1174.66,1318.51,1479.98],FROM=.70,TO=.90;
let way=null;const N=400;/* where the camera is, how far it has flown (turning counts as well) and which way it looks, for every 1/400 of the scroll */
function chart(pose){const w={y:[],x:[],z:[],s:[0]};let p=null;for(let i=0;i<=N;i++){const q=pose(i/N);w.x[i]=q[0];w.y[i]=q[1];w.z[i]=q[2];const a=[q[3]-q[0],q[4]-q[1],q[5]-q[2]],L=Math.hypot(...a);for(let j=0;j<3;j++)a[j]/=L;if(p)w.s[i]=w.s[i-1]+Math.hypot(q[0]-p.q[0],q[1]-p.q[1],q[2]-p.q[2])+Math.hypot(a[0]-p.a[0],a[1]-p.a[1],a[2]-p.a[2])*85;p={q,a}}return w}
const read=(a,u)=>{const t=Math.max(0,Math.min(1,u))*N,i=Math.min(N-1,t|0);return a[i]+(a[i+1]-a[i])*(t-i)};
/* one set of players in one sound room. It is told where the camera is about 30 times a second */
function Street(C,to){
 const gain=v=>{const n=C.createGain();n.gain.value=v;return n},filt=(t,f,q)=>{const n=C.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=q;return n},side=()=>C.createStereoPanner?C.createStereoPanner():null;
 const buf=k=>{const d=brew(k),b=C.createBuffer(d.length,d[0].length,LO);d.forEach((c,i)=>b.getChannelData(i).set(c));return b},B={};for(const k in STUFF)B[k]=buf(k);
 const bus=gain(1);bus.connect(to);
 /* an open court: a short soft echo for the notes */
 const hall=C.createConvolver(),wet=gain(1);{const n=C.sampleRate*2.2|0,h=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const d=h.getChannelData(c),r=dice(7+c*50);let lp=0;for(let i=0;i<n;i++){const t=i/C.sampleRate,k=.34*Math.exp(-t*1.4)+.05;lp+=k*(r()-lp);d[i]=lp*Math.exp(-t/.46)*Math.min(1,t/.02)}}hall.buffer=h}hall.connect(wet).connect(bus);
 const loop=(k,rate,from)=>{const s=C.createBufferSource();s.buffer=B[k];s.loop=true;s.playbackRate.value=rate;s.start(0,from||0);return s};
 const wl=filt('lowpass',300,.2),wh=filt('highpass',140,.4),wg=gain(0);loop('wind',1).connect(wl).connect(wh).connect(wg).connect(bus);
 const pf=filt('lowpass',420,.2),pg=gain(0);pf.connect(pg).connect(bus);const cast_=Promise.all(['wait','land'].map(k=>cast(k).then(b=>{B[k]=b}))).then(()=>{if(B.wait)loop('wait',1).connect(pf)}).catch(()=>{});{const x=gain(.5);pg.connect(x).connect(hall)}
 const ag=gain(0),ap=side();loop('water',1).connect(ag);ap?ag.connect(ap).connect(bus):ag.connect(bus);
 let s=0,here=0,open_=0,chordAt=-99,markAt=-99;const set=(p,v,at,tc)=>p.setTargetAtTime(v,at,tc);
 function shot(k,at,g,rate,p0,p1,len,echo){const b=C.createBufferSource(),v=gain(g),p=side();b.buffer=B[k];b.playbackRate.value=rate;b.connect(v);let e=v;if(p){p.pan.setValueAtTime(p0,at);p.pan.linearRampToValueAtTime(p1,at+len);v.connect(p);e=p}e.connect(bus);if(echo){const x=gain(echo);e.connect(x).connect(hall)}b.start(at);b.onended=()=>{e.disconnect();v.disconnect()}}
 const note=(i,at,g,pan)=>{const f=NOTES[i];shot('felt',at,g*Math.sqrt(420/Math.max(420,f)),f/587.33,pan,pan,.4,.9)};
 /* the name has landed: the open chord closes, slowly and warm */
 function chord(at,g){if(at-chordAt<4||!B.land)return;chordAt=at;const b=C.createBufferSource(),v=gain(g),l=filt('lowpass',1500,.2),x=gain(.45);b.buffer=B.land;l.frequency.setValueAtTime(900,at);l.frequency.linearRampToValueAtTime(2100,at+.9);l.frequency.linearRampToValueAtTime(900,at+4.5);b.connect(l).connect(v).connect(bus);v.connect(x).connect(hall);b.start(at);b.onended=()=>v.disconnect();set(pg.gain,0,at,.55)}
 /* two soft notes as the street comes into view */
 function arrive(at){note(0,at+.30,.030,-.2);note(4,at+.62,.022,.2)}
 function step(u,was,dt,at){
  const y=read(way.y,u),x=read(way.x,u),z=read(way.z,u),y0=read(way.y,was),run=Math.abs(read(way.s,u)-read(way.s,was))/dt;
  s+=((1-Math.exp(-run/130))-s)*(1-Math.exp(-dt*5));const go=run>1||u!==was||s>.02?1:0;here+=(go-here)*(1-Math.exp(-dt*(go?4:1.1)));if(here<.001)here=0;
  /* air: warm and low, only just there, a little lighter up in the sky */
  const high=Math.max(0,Math.min(1,(z-26)/30))*(y>300?1:0);set(wg.gain,.034*Math.pow(s,1.3),at,.14);set(wl.frequency,260+520*s+260*high,at,.16);set(wh.frequency,120+140*high,at,.3);
  /* water: heard only from close by */
  let wa=0,wp=0;for(const[a,b,k]of WATER){const d=Math.hypot(a-x,b-y,z*.55),v=k/(1+(d/11)**2);wa+=v;wp+=v*Math.max(-1,Math.min(1,(a-x)/(d+6)))}set(ag.gain,.17*Math.pow(wa,1.2)*here,at,.25);if(ap)set(ap.pan,wa>.01?wp/wa*.5:0,at,.25);
  /* three soft notes along the street, on the way in only */
  if(y>y0&&at-markAt>.6)for(const[m,i]of MARKS)if(m>y0&&m<=y){markAt=at;note(i,at,.015,i%4?-.2:.2)}
  /* the dots gather: the chord opens with them and stays out of the way */
  open_=Math.max(0,Math.min(1,(u-FROM)/(TO-FROM)));set(pg.gain,(at-chordAt<5||u>=.93?0:.030*open_*(2-open_)*here),at,at-chordAt<5?.5:.35);set(pf.frequency,360+620*open_,at,.2);
  return s}
 const hush=at=>{for(const g of[wg,ag,pg])set(g.gain,0,at,.5);here=0;s=0};
 return{step,hush,note,chord,arrive,bus,ready:cast_,get level(){return Math.max(s,here*.25)}}}

/* ---- waking up. A tap or a key press is needed once ---- */
function start(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
 /* on iPhone and iPad: mix with the visitor's own music and obey the silent switch */
 try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
 try{ctx=new C({latencyHint:'interactive'})}catch(e){return false}
 out=ctx.createBiquadFilter();out.type='lowpass';out.frequency.value=3400;out.Q.value=.4;const loud=ctx.createGain();loud.gain.value=1.2;out.connect(loud).connect(ctx.destination);bank={};render();for(const k in raw)bank[k]=raw[k].map(d=>{const b=ctx.createBuffer(1,d.length,SR);b.getChannelData(0).set(d);return b});ctx.onstatechange=tell;tell();return true}
const LAZY=25000,rest=()=>{if(ctx&&ctx.state==='running'){air&&air.hush(ctx.currentTime);ctx.suspend().catch(()=>{})}},later=()=>{clearTimeout(idle);idle=setTimeout(rest,LAZY)};
function wake(){if(quiet()||(!ctx&&!start()))return;if(ctx.state!=='running')ctx.resume().catch(()=>{});later();look()}
const mine=e=>e&&e.target&&e.target.closest&&e.target.closest('[data-sound]');/* the Sound button looks after itself */
for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,e=>{if(mine(e)||t==='touchend'&&!ctx&&!(navigator.userActivation&&navigator.userActivation.isActive)||t==='keydown'&&/^(Escape|Tab|Shift|Control|Alt|Meta)$/.test(e.key))return;wake()},{capture:true,passive:true});addEventListener('pointerdown',e=>{if(ctx&&!mine(e))wake()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)rest()});
/* the street's players are put together once, when the home page is open and sound is allowed */
const open=()=>!root.matches('.sub,.flat,.wait,.past');let busy=0;function look(){if(air||busy||!ctx||quiet()||still()||root.matches('.sub,.flat')||!window.TCWScroll)return;busy=1;/* one small piece at a time, so the picture never waits for it */const next=()=>{const k=Object.keys(STUFF).find(k=>!mat[k]);if(k){brew(k);setTimeout(next,50)}else if(!way){way=chart(TCWScroll.pose);setTimeout(next,30)}else{air=Street(ctx,ctx.destination);busy=0;greet()}};setTimeout(next,60)}
/* ---- following the scroll ---- */
let on=0,pu=0,pt=0,calmFor=0,bars=[];
function kick(){if(on||!ctx||quiet()||document.hidden||!open()||!window.TCWScroll||still())return;if(scrollY>document.getElementById('fly').offsetHeight)return;look();if(ctx.state==='suspended')ctx.resume().catch(()=>{});on=1;pu=TCWScroll.u;pt=0;calmFor=0;requestAnimationFrame(follow)}
function follow(t){if(!on)return;if(quiet()||document.hidden||!open()||!ctx){on=0;air&&air.hush(ctx.currentTime);show(0);return}
 if(!pt)pt=t;const dt=(t-pt)/1000;if(dt<.028){requestAnimationFrame(follow);return}pt=t;const u=TCWScroll.u;
 if(air&&ctx.state==='running'){/* after a jump (Home, End, Skip) nothing is played for what lies between */const far=Math.abs(u-pu)>.22;air.step(u,far?u:pu,Math.min(dt,.2),ctx.currentTime);show(air.level)}calmFor=u===pu?calmFor+dt:0;pu=u;if(calmFor>3){on=0;air&&air.hush(ctx.currentTime);show(0);later();return}later();requestAnimationFrame(follow)}
addEventListener('scroll',kick,{passive:true});
const playing=()=>ctx&&air&&ctx.state==='running'&&!quiet()&&!document.hidden;
addEventListener('tcwsymbol',e=>{if(e.detail&&playing()&&on)air.chord(ctx.currentTime+.05,.12)});
/* once, as the street comes into view. If the players are a moment late, so is the greeting; later than that it stays away */
let came=0;function greet(){if(!came||performance.now()-came>3000||!playing()||!open()||scrollY>innerHeight)return;came=0;air.arrive(ctx.currentTime)}
addEventListener('tcw3d',()=>setTimeout(()=>{came=performance.now();look();greet()},(window.TCW_LIFT||0)+160));
let brush=0;/* a finger over the gold dots plays them, low on the left and high on the right; a tap sends a chord through */
addEventListener('tcwdots',e=>{if(!playing())return;later();const{x,tap}=e.detail,t=ctx.currentTime;if(t-brush<.11&&!tap)return;brush=t;if(tap)[0,2,4,7].forEach((i,j)=>air.note(i+(x>.6?2:0),t+j*.09,.026,(x-.5)*.8));else air.note(Math.max(0,Math.min(11,Math.round(x*11))),t,.020,(x-.5)*.9)});
/* ---- Sound on, Sound off. The five uprights of the button stand still when it is off and move with the sound when it is on ---- */
const live=()=>!quiet()&&!!ctx;let shown=-1;
function tell(){const v=live()?1:0;for(const b of document.querySelectorAll('[data-sound]')){b.classList.toggle('on',!!v);const w=b.querySelector('b');if(w)w.textContent=v?'Sound on':'Sound off'}bars=[...document.querySelectorAll('#bar [data-sound] i')]}
const REST=[1,.62,.4,.62,1];function show(l){l=Math.round(Math.min(1,l)*20)/20;if(l===shown&&l===0)return;shown=l;const t=performance.now()/90;bars.forEach((b,i)=>{b.style.transform=l?`scaleY(${(REST[i%5]*(1-.55*l*(.5+.5*Math.sin(t*(1+.23*(i%5))+i*1.9)))).toFixed(2)})`:''})}
function toggle(){if(live()){play('off',1);own='0';if(air)air.hush(ctx.currentTime);setTimeout(()=>{if(quiet())rest()},700)}else{own='1';if(!ctx&&!start())return;const f=()=>{play('on',1);look();later()};ctx.state==='running'?f():ctx.resume().then(f).catch(()=>{})}try{localStorage.setItem('tcw-sound',own)}catch(e){}tell()}
document.addEventListener('click',e=>{if(mine(e))toggle()});
/* ---- one voice for the interface ---- */
function play(k,sure){if(!ctx||!bank||!bank[k]||!sure&&quiet()||document.hidden)return;const t=performance.now(),r=RANK[k],gap=t-last;if(!r?gap<170:lastRank&&(gap<70||gap<190&&r<=lastRank))return;last=t;lastRank=r;
 const go=()=>{if(performance.now()-t>160)return;if(now){try{now.g.gain.setTargetAtTime(0,ctx.currentTime,.004);now.s.stop(ctx.currentTime+.03)}catch(e){}}
  const s=ctx.createBufferSource(),g=ctx.createGain(),B=bank[k];s.buffer=B[Math.random()*B.length|0];s.playbackRate.value=.97+Math.random()*.06;g.gain.value=.86+Math.random()*.14;s.connect(g).connect(out);s.start();const me=now={s,g};s.onended=()=>{g.disconnect();if(now===me)now=null}};
 ctx.state==='running'?go():ctx.resume().then(go).catch(()=>{});play.log&&play.log.push(k)}
/* ---- what makes which sound ---- */
const RULES=[['[data-sound]',''],['#skip','page'],['#pf button','floor'],['#light .rd,.nx .rd','view'],['#fr a','confirm'],['[data-via]',''],['[data-search],#mb,[data-more],[data-con],#nav button[aria-expanded=false],.gal button,.shot','open'],['dialog .x',''],['.ch,#kinds label,.pw rect,.pw .mk,#rm .tn,#fr button','tab'],['a[href^="#"]:not(.skip)','link'],['button,a.bt,a.lk,a.row','press']];
document.addEventListener('click',e=>{const t=e.target.closest&&e.target;if(!t)return;for(const[q,k]of RULES){const n=t.closest(q);if(!n)continue;if(n.disabled||!k)return;if(k==='link'){play(n.getAttribute('href').slice(1)===(location.hash.slice(1)||'home')?'press':'page');return}play(k);return}},true);
document.addEventListener('close',()=>play('close'),true);
/* pointing at things, with a mouse only, never while scrolling or during the opening film */
addEventListener('scroll',()=>{scrolled=performance.now()},{passive:true});
if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!ctx)return;const n=e.target.closest('.bt,.bc,#nav a,#fr a,#menu a');if(!n){overEl=null;return}const t=performance.now();if(n===overEl||t-scrolled<250||t-overAt<140||n.closest('#site')&&!document.querySelector('#bar.solid')&&!n.closest('dialog'))return;overEl=n;overAt=t;play('hover')},{passive:true});
return{play,render,tell,toggle,DEF,Street,chart,map(w){way=w},brew,STUFF,get on(){return live()},get state(){return ctx?ctx.state:'none'},get air(){return air},get ctx(){return ctx}}})();
