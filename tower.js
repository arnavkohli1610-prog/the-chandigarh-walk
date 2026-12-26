/* Website copy: only what the scroll needs. Built from the main model by web_build.py. */
/* TCW highway tower: 40 ft, V plan, one face for each direction of traffic. Size and shape are a proposal, not from the drawings.
   Place it with AT (plan feet: x right, y away from the highway) and TURN. TOWER.add(THREE, parent, toWorld, logo) then TOWER.night(0..1). */
const TOWER=(()=>{
const AT=[69.9,43.6,.3],TURN=18.5*Math.PI/180,K=3*.3048,TOP=40/3,UP=TOP-11,BD=6.25; /* 1 drawing unit = 3 ft; TOP is the full height, BD the middle of the brand boards */
const mats={};let T3,HALO;
function add(three,parent,V,LOGO){T3=three;const c=(h,o={})=>new T3.MeshStandardMaterial({color:h,...o}),q=Math.SQRT1_2,bag={};
 const map=SHOW('t/tower_brands.webp');map.encoding=T3.sRGBEncoding;map.anisotropy=16;
 Object.assign(mats,{slab:c(0xddd0bf,{roughness:.85,emissive:0xffc58a,emissiveIntensity:0}),core:c(0xbfae99,{roughness:.88,emissive:0xffb877,emissiveIntensity:0}),joint:c(0x4a4038,{roughness:.9}),plinth:c(0x55504a,{roughness:.7}),ink:c(0x0d0c0c,{roughness:.6}),gold:c(0xd9a441,{roughness:.32,metalness:.75,emissive:0xffb347,emissiveIntensity:0}),board:c(0xdcdcdc,{map,roughness:.5,emissive:0xffffff,emissiveMap:map,emissiveIntensity:0})});
 const put=(k,g,m)=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);(bag[k]??=[]).push(g)};
 const ext=(o,h,d,b)=>{const p=a=>a.map(v=>new T3.Vector2(...v)),s=new T3.Shape(p(o));for(const x of h||[])s.holes.push(new T3.Path(p(x)));const g=new T3.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1,curveSegments:1});g.translate(0,0,b-d/2);return g};
 const M=(x,y,z,rx=0,ry=0)=>new T3.Matrix4().makeRotationFromEuler(new T3.Euler(rx,ry,0)).setPosition(x,y,z),Z0=1.45,e=3.2*q,t=.6*q;
 const plan=(k,p,a,b,v)=>put(k,ext(p.map(r=>[r[0],-r[1]]),0,b-a,v),M(0,(a+b)/2,0,-Math.PI/2));
 plan('plinth',[[-.4,Z0+.3],[.4,Z0+.3],[3.2,Z0-2.3],[3.2,Z0-3],[-3.2,Z0-3],[-3.2,Z0-2.3]],-.3,.2,.01);
 plan('core',[[0,Z0],[e,Z0-e],[e-t,Z0-e-t],[0,Z0-2*t],[t-e,Z0-e-t],[-e,Z0-e]],.2,TOP,.008);
 const k=2.86/823.5,L=(p,sg)=>[(p[0]-511.75)*k+sg*1.6,(p[1]-256.75)*k+10+UP],halo=[];
 for(const sg of[-1,1]){const F=M(0,0,Z0,0,sg*Math.PI/4),on=(m,g,x,y,z)=>put(m,g,F.clone().multiply(M(x,y,z)));
  on('slab',ext([[.65,.2],[3.65,.2],[3.65,8.84+UP],[3.635,8.885+UP],[3.59,8.9+UP],[3.22,8.9+UP],[3.14,8.88+UP],[.65,8.15+UP]].map(p=>[sg*p[0],p[1]]),0,.42,.008),0,0,.211);
  on('joint',new T3.BoxGeometry(2.724,6.324,.03),sg*2.15,BD,.436);
  for(let i=0;i<12;i++){const c=i%2,r=i>>1,g=new T3.BoxGeometry(1.338,1.038,.03),u=g.attributes.uv;for(let j=0;j<24;j++){const f=j>15&&j<20;u.setXY(j,(c+(f?u.getX(j):.01))/2,1-(r+1-(f?u.getY(j):.99))/6)}on('board',g,sg*2.15+(c-.5)*1.35,BD+(2.5-r)*1.05,.466)}
  for(const s of LOGO)on(s.g==='tower'?'gold':'ink',ext(s.o.map(p=>L(p,sg)),s.h.map(h=>h.map(p=>L(p,sg))),.05,.004),0,0,.05);
  const h=new T3.PlaneGeometry(3.2,1.96),hu=h.attributes.uv;for(let j=0;j<4;j++)hu.setY(j,.5+(hu.getY(j)-.5)*1.96/2.4);h.applyMatrix4(F.clone().multiply(M(sg*1.6,10+UP,.016)));halo.push(h.toNonIndexed())}
 const join=(L,uv)=>{const g=new T3.BufferGeometry();for(const[n,s]of[['position',3],['normal',3],...(uv?[['uv',2]]:[])]){const a=new Float32Array(L.reduce((v,x)=>v+x.attributes[n].array.length,0));let o=0;for(const x of L){a.set(x.attributes[n].array,o);o+=x.attributes[n].array.length}g.setAttribute(n,new T3.BufferAttribute(a,s))}return g};
 const G=new T3.Group();G.name='TCW_Highway_Tower';for(const n in bag){const m=new T3.Mesh(join(bag[n],n==='board'),mats[n]);m.name='Tower_'+n;m.castShadow=/slab|core|plinth/.test(n);m.receiveShadow=true;G.add(m)}
 /* a wide, even wash of light on the stone behind the logo. It has no rim, so the letters keep a clean edge */
 {const cv=document.createElement('canvas');cv.width=512;cv.height=384;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,384);x.shadowColor='#ffd9a0';x.shadowOffsetX=2000;const sc=160;for(const b of[96]){x.shadowBlur=b;for(const s of LOGO){x.beginPath();for(const l of[s.o,...s.h]){l.forEach((p,i)=>{const a=(p[0]-511.75)*k*sc+256-2000,y=192-(p[1]-256.75)*k*sc;i?x.lineTo(a,y):x.moveTo(a,y)});x.closePath()}x.fillStyle='#fff';x.fill('evenodd')}}
  const tx=new T3.CanvasTexture(cv);tx.encoding=T3.sRGBEncoding;mats.halo=new T3.MeshBasicMaterial({map:tx,transparent:true,opacity:0,blending:T3.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});HALO=new T3.Mesh(join(halo,true),mats.halo);HALO.name='Tower_halo';HALO.renderOrder=4;HALO.visible=false;G.add(HALO)}
 G.scale.setScalar(K);G.rotation.y=TURN;G.position.copy(V(...AT));parent.add(G);return G}
/* v: 0 day, 1 dusk */
function night(v){if(!HALO)return;mats.board.emissiveIntensity=.36*v;mats.gold.emissiveIntensity=.62*v;mats.slab.emissiveIntensity=.03*v;mats.core.emissiveIntensity=0;mats.halo.color.setRGB(1,.80,.52);mats.halo.opacity=.42*v;HALO.visible=v>.02}
return{add,night,AT}})();
