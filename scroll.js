/* Scrolling flies the live model's own camera down the street to Block D and then up into the evening sky, where the dots come in and build the symbol.
   One number, u, follows the scroll: 0 highway, .60 in front of Block D, .80 the camera is in the sky, .92 the symbol stands, 1 it has rested.
   Positions are plan feet, like the rest of the model: x right, y away from the highway, z up.  [u, camera, looks at, lens] */
{
const KEYS=[
 [0,   [122,-98,32], [128,185,12],  46],
 [.10, [132,-36,21.5],[133.5,250,11.5],50],
 [.20, [143,40,15.5],[140,320,12.5],55],
 [.34, [144.5,165,15],[139.5,425,14],58],
 [.48, [143.5,300,16.5],[135.5,545,17],58],
 [.60, [134.5,420,27],[128.5,602,26],57],
 /* the look up into the sky is one long swell, without a kink where the climb ends */
 [.65, [129,465,38], [126,612,36],  55.5],
 [.69, [126.6,486,47.5],[126,614,58],54.5],
 [.728,[126,496.5,53.5],[126,611,94], 54.5],
 [.766,[126,499.6,57.5],[126,597,138],55.5],
 [.80, [126,500,59.5],[126,574,190],56]];
/* a wide screen starts a little higher and further back, so the whole front of the market fits in under the name */
const WIDE=[
 [0,   [121,-116,35],[128,180,9.5], 49],
 [.10, [131,-46,23], [133,245,11],  51]];
const FLY=.80,TURN=.62,STOP=.92,/* the dots start to come in, and the navy closes over the sky */DOTS=.695,NIGHT=[.765,.83],/* in hundredths of the screen: the sky with the dots, and the rest at the symbol. What is left of #fly is the street */MORPH=138,HOLD=34,stage=document.getElementById('mast'),halt=document.getElementById('halt'),lead=document.getElementById('lead'),road=document.getElementById('road'),root=document.documentElement,night=document.getElementById('night'),dots=document.getElementById('dots'),way=document.getElementById('fly');
/* headlines: [from, fully in, starts to go, gone]. The first is there from the start; the others follow the camera into the street and up to Block D */
const LINES=[[-1,-.5,.045,.095],[.135,.19,.35,.405],[.47,.52,.625,.675]],say=[...document.querySelectorAll('#say h1,#say h2')],shade=document.getElementById('shade'),sign=document.getElementById('sign');
let calm=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('calm');const coarse=matchMedia('(pointer:coarse)').matches;
const clamp=x=>x<0?0:x>1?1:x,soft=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
/* one smooth curve through all the points, without overshoot, so the camera never wobbles. It comes to rest at the last one by itself */
const curve=K=>{const U=K.map(k=>k[0]),COL=[...Array(7)].map((_,c)=>K.map(k=>c<3?k[1][c]:c<6?k[2][c-3]:k[3]));
const TAN=COL.map(v=>{const n=v.length,d=[...Array(n-1)].map((_,i)=>(v[i+1]-v[i])/(U[i+1]-U[i])),m=[0];for(let i=1;i<n-1;i++){const h0=U[i]-U[i-1],h1=U[i+1]-U[i];m[i]=d[i-1]*d[i]<=0?0:3*(h0+h1)/((2*h1+h0)/d[i-1]+(h1+2*h0)/d[i])}m[n-1]=0;m[0]=d[0]*.6;return m});
return u=>{u=Math.min(FLY,Math.max(0,u));let i=0;while(i<U.length-2&&u>U[i+1])i++;const h=U[i+1]-U[i],t=clamp((u-U[i])/h),a=t*t,b=a*t;return COL.map((v,c)=>(2*b-3*a+1)*v[i]+(b-2*a+t)*h*TAN[c][i]+(3*a-2*b)*v[i+1]+(b-a)*h*TAN[c][i+1])}};
const PATH=[curve(KEYS),curve([...WIDE,...KEYS.slice(2)])],pose=u=>PATH[innerWidth<innerHeight?0:1](u);
let A=null,sym=null,asked=0,goal=0,u=0,raf=0,last=0,top=0,was=-1;
const put=(el,o)=>{o=Math.round(o*1000)/1000;if(el._o!==o){el._o=o;el.style.opacity=o;el.style.visibility=o>0?'visible':'hidden'}};
/* coming in: as the loading screen clears, the camera glides the last few steps up to the first view. 1 is the start of that glide, 0 is there */
const STEPS=[2,-22,7];let enter=0;
function aim(){const p=pose(u);if(enter>0){const k=enter*(1-soft(0,.2,u));for(let i=0;i<3;i++)p[i]+=STEPS[i]*k}A.cam.position.copy(A.V(p[0],p[1],p[2]));A.ctl.target.copy(A.V(p[3],p[4],p[5]));const f=A.fitFov(p[6]);if(Math.abs(A.cam.fov-f)>.002){A.cam.fov=f;A.cam.updateProjectionMatrix()}A.cam.lookAt(A.ctl.target);A.redraw()}
/* the symbol's code comes in once the model is up and running */
function symbol(){if(asked)return;asked=1;const s=document.createElement('script');s.src='dots.js'+(window.TCW_V||'');const no=()=>{lost=true;wake()};s.onerror=no;s.onload=()=>window.TCWDots?TCWDots.ready.then(()=>{sym=TCWDots;wake()},no):no();document.head.append(s)}
/* The name stands in the evening sky behind the street, so roofs and trees cross in front of the letters. It is fixed out there: the camera flies in underneath and it fades.
   It belongs to the street: nothing is written on the loading screen, and as that lifts the name comes up from behind the roofs. */
let word=null,lit=0,rise=1;const NAME={at:285,sink:-.10,wide:-.46};
function paint(tall){/* twice as many pixels as it covers on the screen: fewer look soft, more are averaged away */const W=Math.max(1024,Math.min(4096,Math.round(innerWidth*(1-2*edge()/innerWidth)*Math.min(3,devicePixelRatio||1)*1.5/64)*64)),c=document.createElement('canvas'),x=c.getContext('2d'),F=(w,s)=>`${w} ${s}px Montserrat,"Avenir Next",system-ui,sans-serif`,fit=t=>{x.font=F(700,400);const m=x.measureText(t);return{k:W/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),l:m.actualBoundingBoxLeft,a:m.actualBoundingBoxAscent}};
 const L=(tall?['CHANDIGARH','WALK']:['CHANDIGARH WALK']).map(t=>({t,...fit(t)})),ls=W*(tall?.038:.0118),gap=W*(tall?.052:0),top=ls*.72,g1=W*(tall?.056:.019);let y=top+g1;for(const q of L){y+=q.a*q.k;q.y=y;y+=gap}c.width=W;c.height=Math.ceil(y-gap+6);x.fillStyle='#fff';x.font=F(600,ls);let X=0;for(const ch of(say[0].querySelector('small').textContent||'').trim().toUpperCase()){x.fillText(ch,X,top);X+=x.measureText(ch).width+ls*.2}for(const q of L){x.font=F(700,400*q.k);x.fillText(q.t,q.l*q.k,q.y)}
 const t=new THREE.CanvasTexture(c);t.anisotropy=16;return[t,c.height/W]}
function hang(){if(!word)return;const v=stage.offsetHeight||innerHeight,asp=innerWidth/v,tall=asp<1,p=pose(0);if(word.tall!==tall){word.tall=tall;const[t,r]=paint(tall);word.material.map&&word.material.map.dispose();word.material.map=t;word.material.needsUpdate=true;word.r=r}
 /* square to the camera, its foot just under the line where the sky begins */
 const k=new THREE.PerspectiveCamera(),c=A.V(p[0],p[1],p[2]),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();k.position.copy(c);k.lookAt(A.V(p[3],p[4],p[5]));k.updateMatrixWorld();k.matrixWorld.extractBasis(X,Y,Z);const half=NAME.at*Math.tan(A.fitFov(p[6])*Math.PI/360),full=2*half*asp*(1-2*edge()/innerWidth),sky=NAME.at*Z.y/Y.y,sit=tall?NAME.sink:NAME.wide;
 /* on a phone held sideways there is little sky: the name gets smaller there, so it never runs into the bar above it */
 const wd=Math.min(full,Math.max(full*.5,(half*(1-2*58/v)-sky)/(word.r*(1-sit))));
 word.scale.set(wd,wd*word.r,1);word.quaternion.copy(k.quaternion);word.position.copy(c).addScaledVector(Z,-NAME.at).addScaledVector(X,(wd-full)/2).addScaledVector(Y,sky-wd*word.r*sit);word.userData={at:word.position.clone(),up:Y.clone().multiplyScalar(wd*word.r)};lift(rise)}
/* k: 0 below the roofs, 1 in its place */
function lift(k){rise=k;if(!word||!word.userData.at)return;word.position.copy(word.userData.at).addScaledVector(word.userData.up,-(1-k)*.62);word.updateMatrixWorld()}
const edge=()=>say[0].offsetLeft||22;
/* painted and put in the scene before the loading screen lifts, so that the chip has it ready */
async function sky(){const T=THREE;await Promise.race([FONT,new Promise(r=>setTimeout(r,1500))]);
 const g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);word=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,opacity:0,color:new T.Color(1.02,.985,.93)}));word.name='Sky_word';word.renderOrder=-1;word.frustumCulled=false;A.scene.add(word);if(!calm)rise=0;hang()}
/* one calm movement without overshoot, together with the lifting of the loading screen. Scrolling away in the middle of it is fine: the fade of the flight is multiplied in */
function arrive(){if(!word){lit=1;enter=0;return}const t0=performance.now(),D=calm?300:1500,G=2600;const f=()=>{const s=performance.now()-t0,t=Math.min(1,s/D),g=Math.min(1,s/G);if(enter){enter=g<1?(1-g)**3*(1+3*g*.55):0;if(!raf)aim()}const q=7.2*t,k=t<1?(1-(1+q)*Math.exp(-q))/(1-8.2*Math.exp(-7.2)):1;lit=calm?t:Math.min(1,t*2.4);lit=lit*lit*(3-2*lit);if(!calm)lift(k);words();A.redraw();if(t<1||enter)requestAnimationFrame(f)};requestAnimationFrame(f)}
function words(){let most=0;LINES.forEach((l,i)=>{if(!i)return;const a=soft(l[0],l[1],u),b=soft(l[2],l[3],u),o=a*(1-b);put(say[i],o);most=Math.max(most,o);const y=calm?0:(1-a)*5-b*5;if(say[i]._y!==y){say[i]._y=y;say[i].style.transform=y?`translate3d(0,${y.toFixed(2)}px,0)`:'none'}});put(shade,A?most:0);if(word){word.material.opacity=lit*(1-soft(LINES[0][2],LINES[0][3],u));word.visible=word.material.opacity>.003}}
/* the page's own heading stays readable for search engines and screen readers; to the eye the name is the one in the sky */
const FONT=Promise.resolve(window.TCWFonts).then(()=>document.fonts&&Promise.all(['700 90px Montserrat','600 40px Montserrat'].map(f=>document.fonts.load(f)))).catch(()=>{});
window.TCWReady=()=>{A=window.TCWapp;if(!calm)enter=1;return sky().catch(()=>{})};
addEventListener('tcw3d',()=>setTimeout(arrive,(window.TCW_LIFT||0)+190));
/* the dots went away or came back: the navy behind them stays either way */
addEventListener('tcwgone',()=>{if(A&&!off)show()});
addEventListener('tcwsymbol',e=>sign.classList.toggle('on',e.detail));
/* once the pages cover the opening, the dots rest too */
let near=true;new IntersectionObserver(e=>{near=e[0].isIntersecting;if(sym)sym.sleep(!near);if(A&&!off)show()}).observe(way);
/* the dots lie over the live sky: at first only their light is added to it, then the navy closes in behind them, and from then on the street rests. Thrown back up, they first let go of the symbol */
function show(){words();if(u>.2)symbol();const m=clamp((u-DOTS)/(STOP-DOTS)),form=sym?sym.form():0;
 /* a phone that is still making the dots simply sees the sky turn navy */
 const n=calm?(u>.5?1:0):Math.max(soft(NIGHT[0],NIGHT[1],u),soft(.30,.55,form)),on=!!sym&&(m>0||form>.004);put(night,sym&&!sym.gone?0:n);named();
 if(sym)try{sym.set(m,n);sym.sleep(!near)}catch(e){/* without the dots the gold drawing stands in, and the page goes on */sym=null;lost=true;put(night,n);window.TCWDiag&&TCWDiag.note('error','Dots: '+e.message)}put(dots,on&&sym?1:0);
 const d=calm?(m>=1?1:0):clamp((u-STOP-.006)/(1-STOP-.006));if(lead._d!==d){lead._d=d;lead.style.transform=`scaleY(${d.toFixed(3)})`}
 window.__hold=n>=1;document.getElementById('c').style.visibility=n>=1?'hidden':'visible'}
/* the camera hangs on the scroll by a spring that never overshoots: it gathers speed and slows down instead of jumping to a new speed at every notch of a wheel. The step is exact, so it feels the same at 30, 60 or 120 pictures a second */
const PULL=coarse?20:13;let vel=0;
function tick(t){raf=0;if(off)return;const dt=last?Math.min(.1,(t-last)/1000):.016;last=t;if(calm)u=goal;else{const x=u-goal,e=Math.exp(-PULL*dt),c=vel+PULL*x;u=goal+(x+c*dt)*e;vel=(vel-PULL*c*dt)*e;if(Math.abs(goal-u)<.00004&&Math.abs(vel)<.0006){u=goal;vel=0}}if(u!==was){was=u;aim();show()}/* back in the street, the last dots are still on their way out */if(u!==goal||sym&&u<DOTS&&sym.form()>.004&&near)raf=requestAnimationFrame(tick);else{last=0;show()}if(u===goal&&raf)show()}
/* the 3D asks for the newest camera right before it draws, so the picture is never one step behind the finger */
const now=t=>{if(raf){cancelAnimationFrame(raf);tick(t)}};
function wake(){if(A&&!raf)raf=requestAnimationFrame(tick)}
let off=false;/* a small stop: on a phone, one flick down the street comes to rest at the symbol instead of flying past it. The next flick goes on to the website */
let fv=1,vh=1,rest_=0,held=false,from=0;root.classList.toggle('firm','onscrollsnapchange' in window);const brake=v=>{if(v!==held){held=v;root.classList.toggle('stop',v)}};
/* the name normally follows the dots. If they are late it does not wait for them, and if they cannot be made the gold drawing stands in */
let lost=false,late=0,shown=false;const named=()=>{if(u<TURN){if(shown){shown=false;sign.classList.remove('on')}clearTimeout(late);late=0;return}if(sym||u<STOP-.01)return;if(lost){shown=true;sign.classList.add('plain','on')}else if(!late)late=setTimeout(()=>{if(!sym&&u>STOP-.01){shown=true;sign.classList.add('on')}},1600)};
/* y, in hundredths of the screen, to u: an even flight down the street, then the sky and the dots, then the rest */
const share=y=>y<fv?TURN*y/fv:y<fv+MORPH?TURN+(STOP-TURN)*(y-fv)/MORPH:Math.min(1,STOP+(1-STOP)*(y-fv-MORPH)/HOLD);
/* turned round, or in and out of full screen: the street gets longer or shorter, and whoever is in it stays at the same spot. Further down, the page stays where it was read */
let flyH=0,foot=0;const back=g=>g<=TURN?fv*g/TURN:g<=STOP?fv+MORPH*(g-TURN)/(STOP-TURN):fv+MORPH+HOLD*(g-STOP)/(1-STOP),moved=()=>A&&!off&&flyH&&Math.abs(way.offsetHeight-flyH)>2;
let seen=0;function where(){if(off)return;if(moved()){size();return}const y=scrollY,dn=y>from||(y===from&&held);from=y;goal=share(Math.max(0,(y-top)/vh));foot=top+flyH-y;if(calm)goal=goal>.5?1:0;brake(coarse&&!calm&&!!A&&dn&&y<rest_-3);wake()}
/* the symbol stands at STOP; from there it holds for a third of a screen, then the whole screen scrolls away */
function size(){if(off)return;const h0=flyH,g=goal,h=way.offsetHeight,v0=vh;vh=stage.offsetHeight/100;top=way.offsetTop;fv=Math.max(40,h/vh-100-HOLD-MORPH);rest_=top+(fv+MORPH)*vh;flyH=h;if(A&&h0&&Math.abs(h-h0)>2&&(g>=1||!calm)){const y=Math.round(g<1?top+back(g)*vh:top+h-(foot>0?foot*vh/v0:foot));if(Math.abs(y-scrollY)>2)scrollTo({top:y,behavior:'instant'})}{const s=getComputedStyle(root);halt.style.top=rest_-top+(parseFloat(s.scrollPaddingTop)||0)+'px';road.style.height=rest_-top+stage.offsetHeight-(parseFloat(s.scrollPaddingBottom)||0)+'px'}hang();was=-1;where()}
addEventListener('scroll',()=>{seen=performance.now();where()},{passive:true});let rt;addEventListener('resize',()=>{clearTimeout(rt);if(moved())size();rt=setTimeout(size,120)});
addEventListener('tcw3d',()=>{A=window.TCWapp;A.ctl.enabled=false;A.ctl.enableDamping=false;A.ctl.maxPolarAngle=Math.PI;A.ctl.minDistance=.1;A.ctl.maxDistance=5000;A.setLight(1);if(calm)way.style.height='300vh';size();u=goal;vel=0;was=-1;wake();setTimeout(symbol,1200)});
/* less motion switched on or off while the street is open: it stands at its first view, and one step further the symbol is simply there */
addEventListener('tcwcalm',e=>{calm=e.detail;enter=0;if(!A)return;if(A.motion)A.motion(!calm);way.style.height=calm?'300vh':'';if(!off){size();u=goal;at()}});
/* straight to a place, without the way there */
const at=()=>{vel=0;was=-1;if(u<DOTS&&sym)sym.clear();aim();show()};
window.TCWScroll={/* before a jump past the opening: the small stop at the symbol lets go, or it would catch the jump */free(){brake(false)},relabel(){if(word){word.tall=null;hang();A.redraw()}},settle(){if(!A||off)return;where();u=goal;at()},rest(v){off=v;flyH=0;if(v)brake(false);if(!v&&A){A.ctl.enabled=false;A.ctl.enableDamping=false;A.ctl.maxPolarAngle=Math.PI;A.ctl.minDistance=.1;A.ctl.maxDistance=5000;size();u=goal;at()}},get u(){return u},get moving(){return !!raf||performance.now()-seen<320},now,share,jump(v){enter=0;u=goal=v;at()},symbol,pose,FLY,STOP,/* back to a place in the street that was left before */place(g,up){if(!A||off)return;brake(false);enter=0;scrollTo({top:Math.round(g>=1&&up!=null?top+flyH-up:top+back(g)*vh),behavior:'instant'});where();u=goal;at()},get state(){return{vh,fv,form:sym?sym.form():-1,goal}}};
/* whatever goes wrong in here, the page itself stays usable */
for(const k of['free','relabel','settle','rest','now','jump','place']){const f=TCWScroll[k];TCWScroll[k]=(...a)=>{try{return f(...a)}catch(e){window.TCWDiag&&TCWDiag.note('error','Scroll '+k+': '+e.message)}}}
}
