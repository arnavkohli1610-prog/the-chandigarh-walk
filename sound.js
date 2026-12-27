/* All the sound of the website. Every sound is worked out in code (no files to download).
   1. Interface: small quiet sounds for buttons, menus, pictures and the map. One at a time.
   2. The scroll, kept almost out of hearing: a little warm air that follows the speed, a trickle right beside the fountains, one soft note at each of three places.
      While the gold dots gather a quiet chord hangs open. It stays when the page rests, and when the name lands it resolves.
   The music is played once into finished pieces, echo and all, before anyone can hear it. After that a phone or tablet only has to turn four volumes up and down.
   Browsers allow sound only after the first tap or key press. Sound on / Sound off is remembered on the device. */
window.TCWSound=(()=>{
const SR=44100,LO=22050,TAU=Math.PI*2,root=document.documentElement;let ctx=null,out=null,bank=null,now=null,last=-1e9,lastRank=0,idle=0,overEl=null,overAt=-1e9,scrolled=-1e9,air=null,main=null,nod=0;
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
  for(const d of D){let p=0,q=0;for(let i=0;i<n+x;i++){const w=r();p+=.42*(w-p);q+=.09*(p-q);d[i]+=(p-q)*.028}}return D.map(d=>loopable(d,n,x))}};
/* The two chords, the air and the notes are played once into finished pieces, one after the other and away from the page's work.
   wait: the open chord under the gathering dots, A, D, E and A without a third, so it hangs in the air. Eight seconds without a seam, the two ears a hair apart.
   land: the name lands and the same hands close on D major with a ninth. Low strings first, then soft mallets one after the other like an open hand, and a long breath out */
const NOTES=[293.66,369.99,440,493.88,587.33,659.26,739.99,880],RATE=48000,CHORD={wait:[[110,.9],[146.75,.55],[164.75,.6],[220,.5],[293.75,.22],[329.5,.16]],land:[[73.42,.46,0],[110,.42,.06],[146.83,.62,.12],[220,.50,.24],[329.63,.31,.37],[369.99,.38,.50],[440,.21,.65],[587.33,.10,.98]]},TUNE=[0,1,2,4,5,7];
const done={},room=(secs)=>{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;return new O(2,RATE*secs|0,RATE)};
/* an open court: a short soft echo */
const echo=RATE=>[0,1].map(c=>{const n=RATE*2.2|0,d=new Float32Array(n),r=dice(7+c*50);let lp=0;for(let i=0;i<n;i++){const t=i/RATE,k=.34*Math.exp(-t*1.4)+.05;lp+=k*(r()-lp);d[i]=lp*Math.exp(-t/.46)*Math.min(1,t/.02)}return d});
/* bring a piece to full height and fade a closing end */
const trim=(D,loop,RATE)=>{let m=1e-9;const n=D[0].length;for(const d of D)for(const v of d)m=Math.max(m,Math.abs(v));for(const d of D)for(let i=0;i<n;i++)d[i]*=(loop?1:Math.min(1,(n-1-i)/(RATE*.5)))/m;return D};
/* the long sums (echo, wind, water, loudness) are done beside the page, so scrolling never waits for the music */
let hand;const aside=(job,...a)=>new Promise(ok=>{const here=()=>ok(job==='echo'?echo(...a):job==='trim'?trim(...a):job==='mallet'?mallet(...a):STUFF[job]());try{hand??=(()=>{const w=new Worker(URL.createObjectURL(new Blob([`const LO=${LO},TAU=${TAU},dice=${dice},loopable=${loopable},echo=${echo},trim=${trim},mallet=${mallet},STUFF={wind:${STUFF.wind},water:${STUFF.water}};onmessage=e=>{const[n,job,a]=e.data,r=(job==='echo'?echo(...a):job==='trim'?trim(...a):job==='mallet'?mallet(...a):STUFF[job]()).map(d=>d.slice());postMessage([n,r],r.map(d=>d.buffer))}`],{type:'text/javascript'}))),wait={};let k=0;w.onmessage=e=>{wait[e.data[0]][0](e.data[1]);delete wait[e.data[0]]};w.onerror=()=>{hand=false;for(const q in wait)wait[q][1]();};return{ask:(j,a,f,no)=>{wait[++k]=[f,no];w.postMessage([k,j,a])}}})();if(!hand)here();else hand.ask(job,a,ok,here)}catch(e){hand=false;here()}});
let echo_=null;
const court=C=>{const n=RATE*2.2|0,h=C.createBuffer(2,n,RATE),v=C.createConvolver();(echo_||(echo_=echo(RATE))).forEach((d,c)=>h.getChannelData(c).set(d));v.buffer=h;v.connect(C.destination);return v};
const node=(C,k,o)=>{const n=C['create'+k]();for(const p in o)n[p]&&typeof n[p]==='object'?n[p].value=o[p]:n[p]=o[p];return n};
/* cut a piece out (a loop is cut from the middle, where every echo of the time before is already in it), bring it to full height, fade a closing end */
async function piece(b,from,secs,loop){const n=Math.round(RATE*secs),a=Math.round(RATE*from),D=[0,1].map(e=>b.getChannelData(e).slice(a,a+n));return aside('trim',D,loop,RATE)}
/* a soft mallet on felt */
const mallet=(f,RATE)=>{const n=RATE*1.6|0,d=new Float32Array(n),k=f/587.33;for(let j=0;j<n;j++){const t=j/RATE*k;d[j]=(1-Math.exp(-t/.009))*(Math.sin(TAU*587.33*t)*Math.exp(-t/.42)+.14*Math.sin(TAU*1174.66*t+.4)*Math.exp(-t/.12)+.10*Math.sin(TAU*293.66*t)*Math.exp(-t/.5))*Math.min(1,(n-j)/4000)}return[d]};
/* every piece: how long it needs on the tape, where the wanted part starts, how long that is, whether it goes round, and how it is played from second T on. All share one echo */
const PIECES={
 wait:{room:14,from:3.2,secs:8,loop:1,play(C,T,echo){const M=C.createChannelMerger(2),l=node(C,'BiquadFilter',{type:'lowpass',frequency:760,Q:.2}),x=node(C,'Gain',{gain:.5}),r=dice(3);M.connect(l);l.connect(C.destination);l.connect(x).connect(echo);
  /* seven starting points of the same wave are enough for all voices */let turn_=1;const W=[...Array(7)].map((_,i)=>{const p=(i+.35*r())/7*TAU,R=[0],I=[0];[1,.18,.05].forEach((h,n)=>{R.push(h*Math.sin(p*(n+1)));I.push(h*Math.cos(p*(n+1)))});return C.createPeriodicWave(new Float32Array(R),new Float32Array(I),{disableNormalization:true})});
  /* each note is one steady voice with two faint ones beside it, all at different moments of their swing, so the chord shimmers but never swells or sinks */for(const[f,g]of CHORD.wait)for(const e of[0,1])[[0,.8],[.125,.11],[-.25,.09]].forEach(([q,k])=>{const o=C.createOscillator(),v=node(C,'Gain',{gain:g*k});o.setPeriodicWave(W[(turn_=(turn_*3+2)%7)]);o.frequency.value=f+(e?q:-q);o.connect(v).connect(M,0,e);o.start(T);o.stop(T+11.4)})}},
 land:{room:12,from:0,secs:9,play(C,T,echo){const L=7,w=C.createPeriodicWave(new Float32Array(4),new Float32Array([0,1,.18,.05])),M=C.createChannelMerger(2),l=node(C,'BiquadFilter',{type:'lowpass',frequency:900,Q:.2}),x=node(C,'Gain',{gain:.45});l.frequency.setValueAtTime(900,T);l.frequency.linearRampToValueAtTime(2100,T+.9);l.frequency.linearRampToValueAtTime(900,T+4.5);M.connect(l);l.connect(C.destination);l.connect(x).connect(echo);
  CHORD.land.forEach(([f,g,at],k)=>{for(const e of[0,1])for(const q of[-1,1]){const o=C.createOscillator(),v=C.createGain(),D=L-at,c=new Float32Array(400),pan=k>2?1+(e?1:-1)*(k%2?.22:-.22):1;o.setPeriodicWave(w);o.frequency.value=f*(1+(e?1:-1)*q*.0009);for(let i=0;i<400;i++){const t=i/399*D;c[i]=g*pan*(.62*(1-Math.exp(-t/.30))*Math.exp(-t/1.7)+(k<2?.08:.34)*(1-Math.exp(-t/.012))*Math.exp(-t*2.4))*Math.min(1,(D-t)/1.3)}v.gain.value=0;v.gain.setValueCurveAtTime(c,T+at,D);o.connect(v).connect(M,0,e);o.start(T+at);o.stop(T+L+.1)}})}},
 air:{room:9.5,from:3,secs:6,loop:1,play(C,T){const b=C.createBuffer(2,LO*3,LO),s=node(C,'BufferSource',{loop:true}),l=node(C,'BiquadFilter',{type:'lowpass',frequency:430,Q:.2}),t=node(C,'BiquadFilter',{type:'highpass',frequency:150,Q:.4});brew('wind').forEach((d,i)=>b.getChannelData(i).set(d));s.buffer=b;s.connect(l).connect(t).connect(C.destination);s.start(T);s.stop(T+9.2)}}};
for(const i of TUNE)PIECES['n'+i]={room:4.2,from:0,secs:2.4,play(C,T,echo,d){const b=C.createBuffer(1,d.length,RATE),x=node(C,'Gain',{gain:.9}),s=C.createBufferSource();b.getChannelData(0).set(d);s.buffer=b;s.connect(C.destination);s.connect(x).connect(echo);s.start(T)}};
let baking=null;const nap=t=>new Promise(r=>setTimeout(r,t)),/* not while the page is moving, and only after a moment of rest */calm_=async()=>{let ok=0;for(let i=0;i<120&&ok<4;i++){await nap(200);ok=window.TCWScroll&&TCWScroll.moving&&!document.hidden?0:ok+1}};
/* two tapes: first the notes and the closing chord, then what goes round. The playing itself is done by the browser beside the page */
const tape=async names=>{const sums={},at=[];let T=.05;for(const k of names){if(k[0]==='n')sums[k]=(await aside('mallet',NOTES[+k.slice(1)],RATE))[0];at.push([k,T]);T+=PIECES[k].room}await calm_();const C=room(T),e=court(C);for(const[k,t]of at)PIECES[k].play(C,t,e,sums[k]);const b=await C.startRendering();for(const[k,t]of at){const q=PIECES[k];done[k]=await piece(b,t+q.from,q.secs,q.loop);await nap(12)}},
 bake=()=>baking=baking||(async()=>{echo_=echo_||await aside('echo',RATE);await fetchStuff();await tape([...TUNE.map(i=>'n'+i),'land']);await tape(['wait','air'])})().catch(()=>{});
const norm=(d,p)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=p/m;return d};
const mat={},brew=k=>mat[k]=mat[k]||STUFF[k]();let asked=null;const fetchStuff=()=>asked=asked||(async()=>{for(const k in STUFF)if(!mat[k]){const r=await aside(k);mat[k]=mat[k]||r}})();
/* worked out one at a time while the page is idle, so the first tap never waits */
{const todo=[...Object.keys(DEF).map(k=>()=>cook(k)),()=>fetchStuff(),()=>bake()],soon=window.requestIdleCallback||(f=>setTimeout(f,200)),next=()=>{if(todo.length){todo.shift()();soon(next)}};/* not before the street is open: until then every moment goes to the loading */let on=0;const go=()=>{if(!on&&!quiet()){on=1;soon(next)}};addEventListener('tcw3d',()=>setTimeout(go,2600));addEventListener('load',()=>setTimeout(()=>{if(root.matches('.sub,.flat'))go()},1500))}

/* ---- the street. Everything here is a place on the plan, in feet: x to the right, y away from the highway ---- */
/* one soft note as you come in at the gate, at the first fountain and in front of Block D: [place, note] */
const MARKS=[[16,0],[196,4],[405,2]];
const WATER=[[134.5,23,1.15],[126.5,104.5,1],[126,200.5,1],[126,403.5,1],[202,30,.6]];
const FROM=.70,TO=.90;
let way=null;const N=400;/* where the camera is, how far it has flown (turning counts as well) and which way it looks, for every 1/400 of the scroll */
function chart(pose){const w={y:[],x:[],z:[],s:[0]};let p=null;for(let i=0;i<=N;i++){const q=pose(i/N);w.x[i]=q[0];w.y[i]=q[1];w.z[i]=q[2];const a=[q[3]-q[0],q[4]-q[1],q[5]-q[2]],L=Math.hypot(...a);for(let j=0;j<3;j++)a[j]/=L;if(p)w.s[i]=w.s[i-1]+Math.hypot(q[0]-p.q[0],q[1]-p.q[1],q[2]-p.q[2])+Math.hypot(a[0]-p.a[0],a[1]-p.a[1],a[2]-p.a[2])*85;p={q,a}}return w}
const read=(a,u)=>{const t=Math.max(0,Math.min(1,u))*N,i=Math.min(N-1,t|0);return a[i]+(a[i+1]-a[i])*(t-i)};
/* A volume that glides. The browser never gets more than one order at a time for it: the old one is taken back first, and the glide goes on from exactly where it is */
function Fader(C,to){const n=C.createGain();n.gain.value=0;n.connect(to);let a=0,aim=0,t0=0,tc=.2;const at=t=>aim+(a-aim)*Math.exp(-Math.max(0,t-t0)/tc);
 return{in:n,at,set(v,t,c,now){if(!now&&(Math.abs(v-aim)<=Math.max(aim,v)*.03||t-t0<.09))return;if(v===aim&&!now)return;a=at(t);aim=v;t0=t;tc=c;const p=n.gain;p.cancelScheduledValues(0);p.setValueAtTime(a,t);p.setTargetAtTime(v,t,c)}}}
/* one set of players in one sound room. It is told where the camera is about 30 times a second */
const PATIENCE=u=>u>=FROM?20:3;/* how long the page may rest before the sound goes to sleep: the music under the dots waits for the reader */
function Street(C,to){
 const buf=(D,r)=>{const b=C.createBuffer(D.length,D[0].length,r);D.forEach((c,i)=>b.getChannelData(i).set(c));return b},B={};for(const k in done)B[k]=buf(done[k],RATE);B.water=buf(brew('water'),LO);
 const bus=C.createGain();bus.connect(to);const loop=(k,f)=>{if(!B[k])return;const s=C.createBufferSource();s.buffer=B[k];s.loop=true;s.connect(f.in);s.start()},air_=Fader(C,bus),wet=Fader(C,bus),pad=Fader(C,bus);loop('air',air_);loop('water',wet);loop('wait',pad);
 let s=0,here=0,formed=0,chordAt=-99,ring=null,markAt=-99;const heardAt={},live=new Set();
 function shot(k,at,g,pan){if(!B[k]||live.size>5)return;const b=C.createBufferSource(),v=C.createGain(),p=pan&&C.createStereoPanner?C.createStereoPanner():null;v.gain.value=g;b.buffer=B[k];b.connect(v);if(p){p.pan.value=pan;v.connect(p).connect(bus)}else v.connect(bus);b.start(at);const me={stop(){try{b.stop()}catch(e){}}};live.add(me);b.onended=()=>{live.delete(me);v.disconnect();p&&p.disconnect()};return me}
 const note=(i,at,g,pan)=>{let k=TUNE[0];for(const q of TUNE)if(Math.abs(q-i)<Math.abs(k-i))k=q;shot('n'+k,at,g*Math.sqrt(420/Math.max(420,NOTES[k])),pan)};
 /* the name has landed: the open chord closes, slowly and warm. Scrolling back and forth over the logo does not strike it again while it still rings; it only steps back and comes forward */
 function symbol(v,at,loud=.12){formed=v;if(v&&at-chordAt>9&&B.land){chordAt=at;ring=Fader(C,bus);ring.set(loud,Math.max(0,at-.05),.004,1);const b=C.createBufferSource(),me=ring;b.buffer=B.land;b.connect(me.in);b.start(at);const h={stop(){try{b.stop()}catch(e){}}};live.add(h);b.onended=()=>{live.delete(h);me.in.disconnect();if(ring===me)ring=null}}else if(ring)ring.set(v?loud:loud*.3,at,v?.5:.8,1);if(v)pad.set(0,at,.8,1)}
 /* two soft notes as the street comes into view */
 function arrive(at){note(0,at+.30,.030,-.2);note(4,at+.62,.022,.2)}
 function step(u,was,dt,at){
  const y=read(way.y,u),x=read(way.x,u),z=read(way.z,u),y0=read(way.y,was),run=Math.abs(read(way.s,u)-read(way.s,was))/dt;
  s+=((1-Math.exp(-run/130))-s)*(1-Math.exp(-dt*3));const go=run>1||u!==was||s>.02?1:0;here+=(go-here)*(1-Math.exp(-dt*(go?4:1.1)));if(here<.001)here=0;if(s<.001)s=0;
  /* air: warm and low, only just there */air_.set(.030*Math.pow(s,1.3),at,.22);
  /* water: heard only from close by */let wa=0;for(const[a,b,k]of WATER){const d=Math.hypot(a-x,b-y,z*.55);wa+=k/(1+(d/11)**2)}wa=.17*Math.pow(wa,1.2);wet.set(wa<.0004?0:wa,at,.3);
  /* three soft notes along the street, on the way in only, and none of them twice in a row */
  if(y>y0&&at-markAt>1.2)for(const[m,i]of MARKS)if(m>y0&&m<=y&&at-(heardAt[m]??-99)>8){markAt=heardAt[m]=at;note(i,at,.015,i%4?-.2:.2)}
  /* the dots gather: the chord opens with them. It does not care whether the page moves or rests */
  const o=Math.max(0,Math.min(1,(u-FROM)/(TO-FROM))),want=formed?0:.026*o*(2-o);pad.set(want,at,want>pad.at(at)?.9:1.4);
  return s}
 const hush=(at,tc=1)=>{air_.set(0,at,Math.min(tc,.4),1);wet.set(0,at,Math.min(tc,.5),1);pad.set(0,at,tc,1);here=0;s=0},stop=()=>{for(const h of[...live])h.stop()};
 return{step,hush,stop,note,symbol,chord:(at,g)=>symbol(1,at,g),arrive,bus,ready:Promise.resolve(),get voices(){return live.size},get level(){return Math.max(s,here*.25)}}}

/* ---- waking up. A tap or a key press is needed once ---- */
function start(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
 /* on iPhone and iPad: mix with the visitor's own music and obey the silent switch */
 try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
 /* a little more time in hand than for a game: the picture may be busy and the sound still never runs dry */
 try{ctx=new C({latencyHint:.05})}catch(e){try{ctx=new C()}catch(e2){return false}}main=Fader(ctx,ctx.destination);main.set(1,ctx.currentTime,.02,1);
 out=ctx.createBiquadFilter();out.type='lowpass';out.frequency.value=3400;out.Q.value=.4;const loud=ctx.createGain();loud.gain.value=1.2;out.connect(loud).connect(main.in);/* each small sound is made when it is first needed (or beforehand, in a quiet moment), so the first touch is never held up */bank=new Proxy({},{get:(o,k)=>o[k]||(k in DEF?o[k]=cook(k).map(d=>{const b=ctx.createBuffer(1,d.length,SR);b.getChannelData(0).set(d);return b}):undefined)});ctx.onstatechange=tell;tell();return true}
const LAZY=25000,rest=()=>{if(!ctx||ctx.state!=='running'||nod)return;main.set(0,ctx.currentTime,.03,1);nod=setTimeout(()=>{nod=0;if(air){air.hush(ctx.currentTime,.01);air.stop()}ctx.suspend().catch(()=>{})},180)},later=()=>{clearTimeout(idle);idle=setTimeout(rest,LAZY)};
const rise=()=>{clearTimeout(nod);nod=0;const f=()=>main.at(ctx.currentTime)<.99&&main.set(1,ctx.currentTime,.09,1);ctx.state==='running'?f():ctx.resume().then(f).catch(()=>{})};
function wake(){if(quiet()||document.hidden||(!ctx&&!start()))return;rise();later();look()}
const mine=e=>e&&e.target&&e.target.closest&&e.target.closest('[data-sound]');/* the Sound button looks after itself */
for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,e=>{if(mine(e)||t==='touchend'&&!ctx&&!(navigator.userActivation&&navigator.userActivation.isActive)||t==='keydown'&&/^(Escape|Tab|Shift|Control|Alt|Meta)$/.test(e.key))return;wake()},{capture:true,passive:true});addEventListener('pointerdown',e=>{if(ctx&&!mine(e))wake()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)rest()});
/* less motion also means a silent website, unless sound was asked for. The buttons say so at once */addEventListener('tcwcalm',()=>setTimeout(()=>{if(ctx&&quiet()){if(air)air.hush(ctx.currentTime);rest()}tell()}));
/* the street's players are put together once, when the home page is open and sound is allowed */
const open=()=>!root.matches('.sub,.flat,.wait,.past');let busy=0;function look(){if(air||busy||!ctx||quiet()||still()||root.matches('.sub,.flat')||!window.TCWScroll)return;busy=1;/* one small piece at a time, so the picture never waits for it */const next=()=>{const k=Object.keys(STUFF).find(k=>!mat[k]);if(k){fetchStuff().then(()=>setTimeout(next,30))}else if(!way){way=chart(TCWScroll.pose);setTimeout(next,30)}else bake().then(()=>{air=Street(ctx,main.in);air.symbol(set_,0,0);busy=0;greet()})};setTimeout(next,60)}
/* ---- following the scroll ---- */
let on=0,pu=0,pt=0,calmFor=0,bars=[];
function kick(){if(on||!ctx||quiet()||document.hidden||!open()||!window.TCWScroll||still())return;if(scrollY>document.getElementById('fly').offsetHeight)return;look();rise();on=1;pu=TCWScroll.u;pt=0;calmFor=0;requestAnimationFrame(follow)}
function follow(t){if(!on)return;if(quiet()||document.hidden||!open()||!ctx){on=0;air&&air.hush(ctx.currentTime);show(0);return}
 if(!pt)pt=t;const dt=(t-pt)/1000;if(dt<.028){requestAnimationFrame(follow);return}pt=t;const u=TCWScroll.u;
 if(air&&ctx.state==='running'){/* after a jump (Home, End, Skip) nothing is played for what lies between */const far=Math.abs(u-pu)>.22;air.step(u,far?u:pu,Math.min(dt,.2),ctx.currentTime);show(air.level)}calmFor=u===pu?calmFor+dt:0;pu=u;if(calmFor>PATIENCE(u)){on=0;air&&air.hush(ctx.currentTime);show(0);later();return}later();requestAnimationFrame(follow)}
addEventListener('scroll',kick,{passive:true});
const playing=()=>ctx&&air&&ctx.state==='running'&&!quiet()&&!document.hidden;
let set_=0;addEventListener('tcwsymbol',e=>{set_=e.detail?1:0;if(playing())air.symbol(set_,ctx.currentTime+.05)});
/* once, as the street comes into view. If the players are a moment late, so is the greeting; later than that it stays away */
let came=0;function greet(){if(!came||performance.now()-came>3000||!playing()||!open()||scrollY>innerHeight)return;came=0;air.arrive(ctx.currentTime)}
addEventListener('tcw3d',()=>setTimeout(()=>{came=performance.now();look();greet()},(window.TCW_LIFT||0)+160));
let brush=0;/* a finger over the gold dots plays them, low on the left and high on the right; a tap sends a chord through */
addEventListener('tcwdots',e=>{if(!playing())return;later();const{x,tap}=e.detail,t=ctx.currentTime;if(t-brush<(tap?.35:.19))return;brush=t;if(tap)[0,2,4,7].forEach((i,j)=>air.note(i,t+.01+j*.10,.024,(x-.5)*.7));else air.note(TUNE[Math.max(0,Math.min(5,Math.floor(x*6)))],t+.01,.015,(x-.5)*.8)});
/* ---- Sound on, Sound off. The five uprights of the button stand still when it is off and move with the sound when it is on ---- */
const live=()=>!quiet()&&!!ctx;let shown=-1;
function tell(){const v=live()?1:0;for(const b of document.querySelectorAll('[data-sound]')){b.classList.toggle('on',!!v);const w=b.querySelector('b');if(w)w.textContent=v?'Sound on':'Sound off'}bars=[...document.querySelectorAll('#bar [data-sound] i')]}
const REST=[1,.62,.4,.62,1];function show(l){l=Math.round(Math.min(1,l)*20)/20;if(l===shown&&l===0)return;shown=l;const t=performance.now()/90;bars.forEach((b,i)=>{b.style.transform=l?`scaleY(${(REST[i%5]*(1-.55*l*(.5+.5*Math.sin(t*(1+.23*(i%5))+i*1.9)))).toFixed(2)})`:''})}
function toggle(){if(live()){play('off',1);own='0';if(air)air.hush(ctx.currentTime);setTimeout(()=>{if(quiet())rest()},700)}else{own='1';if(!ctx&&!start())return;const f=()=>{play('on',1);look();later()};rise();ctx.state==='running'?f():ctx.resume().then(f).catch(()=>{})}try{localStorage.setItem('tcw-sound',own)}catch(e){}tell()}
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
return{play,render,tell,toggle,DEF,Street,PATIENCE,bake,chart,map(w){way=w},brew,STUFF,get on(){return live()},get state(){return ctx?ctx.state:'none'},get air(){return air},get ctx(){return ctx}}})();
