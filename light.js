/* Website copy: only what the scroll needs. Built from the main model by web_build.py. */
/* Light through the day. Everything here follows the height of the sun, so afternoon, sunset, dusk and night run into each other.
   The sky colours are read from the six project renders. The moon and the sun are where they really are over the site at that date and hour. */
const SKY=(()=>{const T=THREE,D=Math.PI/180;
const tab=(L,x)=>{if(x<=L[0][0])return L[0].slice(1);for(let i=1;i<L.length;i++)if(x<=L[i][0]){const a=L[i-1],b=L[i],k=(x-a[0])/(b[0]-a[0]);return a.slice(1).map((v,q)=>v+(b[q+1]-v)*k)}return L[L.length-1].slice(1)};
const smo=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
/* sun height | zenith | at about 27 degrees | at about 8 degrees | horizon away from the sun | horizon under the sun | cloud light side | cloud shade | cloud amount, stars */
const K=[
[-15,  6,10,27,   10,17,40,   21,28,54,   36,38,58,   46,42,56,   38,41,58,   13,18,37,  .20,1],
[-10.5,11,18,48,  19,30,71,   38,48,90,   56,58,92,   88,72,88,   56,56,82,   22,29,58,  .24,.55],
[-8,  16,28,72,   30,48,104,  62,78,132,  90,92,134,  148,112,112, 92,88,122,  38,50,92,  .26,.18],
[-5.6,26,44,98,   48,72,132,  98,114,164,  146,138,170, 208,156,142, 150,134,164, 72,84,128, .30,.03],
[-3,  44,68,124,  84,110,160, 150,160,188, 196,180,190, 232,190,160, 206,176,186, 104,110,146,.40,0],
[-.3, 62,90,140,  106,126,166, 178,174,196, 198,182,196, 255,214,170, 238,208,212, 136,134,164,.52,0],
[4,   72,108,158, 126,152,188, 188,190,204, 206,196,202, 255,226,180, 255,232,210, 160,156,182,.50,0],
[12,  72,120,174, 122,164,202, 172,200,220, 208,214,220, 250,232,204, 255,248,236, 172,182,204,.44,0],
[24,  64,114,176, 114,160,205, 168,198,222, 206,220,230, 226,226,222, 255,252,246, 178,192,212,.42,0],
[60,  58,108,176, 108,156,206, 166,198,224, 206,221,231, 214,222,228, 255,253,250, 182,196,216,.40,0]];
/* light from the open sky: strength, colour */
const FILL=[[-18,.0075,.62,.82,1.55],[-14,.0085,.62,.82,1.55],[-11,.0130,.62,.82,1.58],[-8,.0280,.70,.86,1.50],[-5.6,.0680,.80,.90,1.40],[-3,.110,.90,.93,1.26],[0,.150,1.02,.95,1.10],[4,.180,1.02,.97,1.06],[10,.215,.95,.99,1.12],[20,.240,.87,1,1.20],[60,.255,.85,1,1.23]];
const LAMP=[[-90,1],[-5,1],[-2,.84],[1,.60],[5,.42],[12,.33],[60,.27]];
const EXPO=[[-90,1.16],[-14,1.16],[-9,1.10],[-5.6,1.04],[-2,1.0],[3,.94],[12,.88],[60,.84]];
const EYES=[[-90,.084],[-14,.084],[-9,.100],[-5.6,.134],[-2,.18],[3,.22],[12,.25],[60,.26]];
const HEMI=[[-90,.030],[-14,.034],[-9,.075],[-5.6,.16],[-2,.30],[3,.36],[60,.36]];
const ENVG=[[-90,.16],[-14,.17],[-9,.30],[-5.6,.50],[-2,.80],[4,1],[60,1]];
const at=a=>{const k=tab(K,a),c=i=>[k[i]/255,k[i+1]/255,k[i+2]/255],f=tab(FILL,a);return{zen:c(0),mid:c(3),low:c(6),ha:c(9),hs:c(12),cl:c(15),cs:c(18),ca:k[21],st:k[22],
 fill:[f[1],f[2],f[3]].map(v=>v*f[0]),lamp:tab(LAMP,a)[0],expo:tab(EXPO,a)[0],eye:tab(EYES,a)[0],hemi:tab(HEMI,a)[0],eg:tab(ENVG,a)[0],
 /* what is switched on: ceilings and shops all day, cornice and signs from late afternoon, lanterns, posts, columns, fountains and bridge from sunset */
 inn:tab([[-90,1],[-2,1],[4,.85],[14,.66],[60,.58]],a)[0],acc:1-smo(-1.5,6,a),lan:1-smo(-3.2,1.6,a),nt:1-smo(-13,-7,a)}};
/* the moon over the site (short series, good to about half a degree). h = Indian standard time, n = day of the year */
const LAT=30.9064*D,LON=76.5463*D;
function moon(h,n){const y=new Date().getFullYear(),d=Date.UTC(y,0,n)/864e5+2440587.5+(h-5.5)/24-2451545,L=(218.316+13.176396*d)*D,M=(134.963+13.064993*d)*D,F=(93.272+13.22935*d)*D,l=L+6.289*D*Math.sin(M),b=5.128*D*Math.sin(F),e=23.4397*D,ra=Math.atan2(Math.sin(l)*Math.cos(e)-Math.tan(b)*Math.sin(e),Math.cos(l)),dec=Math.asin(Math.sin(b)*Math.cos(e)+Math.cos(b)*Math.sin(e)*Math.sin(l)),H=(280.16+360.9856235*d)*D+LON-ra,U=Math.sin(LAT)*Math.sin(dec)+Math.cos(LAT)*Math.cos(dec)*Math.cos(H),E=-Math.cos(dec)*Math.sin(H),N=Math.cos(LAT)*Math.sin(dec)-Math.sin(LAT)*Math.cos(dec)*Math.cos(H);return{alt:Math.asin(U)/D-.95*Math.sqrt(1-U*U),az:(Math.atan2(E,N)/D+360)%360,E,N,U}}
const world=s=>new T.Vector3(-s.N,s.U,-s.E).normalize();
/* ---- the sky itself ---- */
const V3=()=>({value:new T.Vector3()}),U={zc:V3(),mc:V3(),lc:V3(),ha:V3(),hs:V3(),cl:V3(),cs:V3(),sT:V3(),md:V3(),p1:{value:new T.Vector4()},p2:{value:new T.Vector4()},sg:V3(),ex:V3()};
/* p1: cloud amount, stars, sun glow, night. p2: moon brightness, moon warmth, facade light in reflections, brightness for reflections */
const FS=`uniform vec3 zc,mc,lc,ha,hs,cl,cs,sT,md,sg;uniform vec4 p1,p2;uniform float ref;uniform vec3 ex;varying vec3 v;
/* picture colour -> scene light: the exact way back through the tone curve in post.js, softly limited so that bright sky does not eat thin edges */
vec3 enc(vec3 d){vec3 t=mat3(.842479,.0423283,.0423757,.0784336,.878469,.0784336,.0792237,.0791661,.879143)*d;float l=dot(t,vec3(.2126,.7152,.0722));t=clamp(pow(max(l+(t-l)/1.2,0.),vec3(.819672)),.004,.985);t=log(t/(1.02-t));t=exp2((.61211+t*(.12117+t*(-.00089-t*.00129)))*16.5-12.47393);t=max(mat3(1.196879,-.0528969,-.0529716,-.0980209,1.151903,-.0980434,-.0990297,-.0989612,1.151074)*t,0.);return t/(1.+t/2.2);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<OCT;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s/(1.-a*2.);}
void main(){vec3 w=normalize(v);float y=max(w.y,0.),c0=dot(normalize(vec3(w.x,0.,w.z)+1e-5),normalize(vec3(sT.x,0.,sT.z)+1e-5)),az=pow(clamp(c0*.5+.5,0.,1.),3.2);
 vec3 H=mix(ha,hs,az),lo=mix(lc,mix(lc,hs,.55),az*az),c=mix(H,lo,smoothstep(0.,.17,y));c=mix(c,mc,smoothstep(.09,.50,y));c=mix(c,zc,smoothstep(.36,1.,y));
 float sa=dot(w,sT),g=max(sa,0.);
 /* thin high cloud drawn out by the wind, and heaped cloud lower down, lit from the side of the sun */
 if(p1.x>.01&&w.y>.012){vec2 p=w.xz/(y+.13);vec2 wp=vec2(fb(p*.42+3.1),fb(p*.42+vec2(9.2,1.7)))-.5;
  float ci=fb(vec2(p.x*.32+p.y*.16,p.y*.95-p.x*.35)*1.25+wp*1.5+4.);float a1=smoothstep(.50,.86,ci+(p1.x-.42)*.30)*smoothstep(.03,.26,y)*.62;
  vec2 q=p*1.05+wp*.9+vec2(2.3,5.1);float d0=fb(q),d1=fb(q+normalize(sT.xz+1e-4)*.17),th=mix(.655,.60,smoothstep(.5,.08,y))-(p1.x-.42)*.32,a2=smoothstep(th,th+.13,d0)*smoothstep(.012,.10,y)*(1.-smoothstep(.55,.95,y)*.6);
  float lit_=clamp(.52+(d0-d1)*4.2+(1.-smoothstep(th,th+.24,d0))*.35,0.,1.),near=pow(g,5.);
  vec3 L_=mix(cl,cl*1.04+sg*.45,near),c2=mix(cs,L_,lit_);c=mix(c,mix(mix(cl,cs,.18),L_,.6),a1);c=mix(c,c2,a2*.88);}
 /* sun and its glow */
 float up=smoothstep(-.02,.01,sT.y);c+=sg*p1.z*(pow(g,7.)*.20+pow(g,38.)*.26+pow(g,420.)*.55);c=mix(c,vec3(1.,.985,.94),up*smoothstep(.99985,.99997,sa));
 /* the Shivalik foothills, low in the east and north */
 if(w.y<.05){float a=atan(w.z,w.x),hl=.006+.012*fb(vec2(a*5.,1.))+(.012+.022*fb(vec2(a*9.,4.)))*smoothstep(-.1,.8,-w.z*.8-w.x*.3);if(w.y<hl&&w.y>0.)c=mix(H,mix(mix(ha,mc,.62),zc*1.1,p1.w*.5),smoothstep(0.,hl,w.y)*.62);
  /* night: the glow of Chandigarh and Mohali to the south-east, and scattered lights on the plain */
  if(p1.w>.01){float ct=max(0.,dot(normalize(vec3(w.x,0.,w.z)+1e-5),vec3(.45,0.,-.893)));c+=p1.w*vec3(.105,.070,.036)*exp(-y*26.)*(.30+.9*ct*ct*ct);if(ref<.5&&w.y>.0004){vec2 e=vec2(a*230.,w.y*430.),i=floor(e),f=fract(e)-.5;float r=h2(i+3.);if(i.y<2.&&r>.935-ct*.05)c+=p1.w*mix(vec3(1.,.72,.40),vec3(.85,.92,1.),step(.6,h2(i+9.)))*smoothstep(.30,.0,length(f*vec2(1.,.9)))*(.25+.55*h2(i+5.));}}}
 if(p1.y>.01&&ref<.5&&w.y>.02){vec3 e=w*118.,i=floor(e);float r=h3(i);if(r>.9978){vec3 o=vec3(h3(i+1.7),h3(i+5.1),h3(i+9.4))-.5,s=normalize(i+.5+o*.6);float px=length(dFdx(w))+length(dFdy(w)),rd=max(px*.62,.00055),b=pow(h3(i+13.),5.);c+=p1.y*mix(vec3(.80,.88,1.),vec3(1.,.90,.76),h3(i+21.))*(.12+.75*b)*smoothstep(rd,0.,length(w-s))*smoothstep(.03,.30,y);}}
 /* the moon, shaded by the true direction of the sun; drawn a little larger than life so that it reads on a phone */
 if(p2.x>.01){float d=length(w-md),rm=.0084;vec3 mc_=mix(vec3(1.,.97,.90),vec3(1.,.80,.55),p2.y);c+=p2.x*mc_*(exp(-d*9.)*.055+exp(-d*42.)*.16);if(ref<.5&&d<rm*1.06){vec3 tx=normalize(cross(vec3(0.,1.,0.),md)),ty=cross(md,tx),o=(w-md)/rm;vec2 e=vec2(dot(o,tx),dot(o,ty));float r2=dot(e,e);vec3 n=tx*e.x+ty*e.y-md*sqrt(max(0.,1.-r2));float li=smoothstep(-.06,.22,dot(n,sT)),ma=1.-.26*smoothstep(.42,.66,fb(e*1.5+vec2(4.,8.)))-.10*n2(e*7.);c=mix(c,mc_*(.06+.96*li*ma),p2.x*smoothstep(1.06,.94,sqrt(r2)));}}
 if(ref>.5){/* in reflections: the ground, and after dark the lit shop fronts on both sides of the court */
  if(w.y<0.)c=mix(H,mix(vec3(.17,.17,.155),vec3(.10,.10,.12),p1.w),smoothstep(0.,-.12,w.y));c*=p2.w;
  float ax=abs(w.x),al=w.z/max(ax,.05),el=w.y/max(ax,.05),b=smoothstep(.16,.42,ax)*(smoothstep(.02,.05,el)*(1.-smoothstep(.60,.66,el)));float fl=abs(fract(el/.215)-.42),bay=.55+.45*smoothstep(.12,.22,abs(fract(al*1.35)-.5));c=mix(c,vec3(1.,.77,.50)*(.10+.62*smoothstep(.36,.16,fl)*bay)+vec3(1.1,.60,.26)*smoothstep(.022,.0,abs(el-.635)),b*p2.z);}
 /* a single bad value here would spread through every reflection */
 c=vec3(c.r>=0.?c.r:0.,c.g>=0.?c.g:0.,c.b>=0.?c.b:0.);
 gl_FragColor=vec4(ref<.5&&ex.x>0.?enc(clamp(c,0.,1.))*ex:min(c,vec3(8.)),1.);}`;
function mat(ref,lite){return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,defines:{OCT:lite?4:5},uniforms:{...U,ref:{value:ref?1:0}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FS})}
function set(k,s,m,sunCol){const p=(u,a)=>U[u].value.set(...a);p('zc',k.zen);p('mc',k.mid);p('lc',k.low);p('ha',k.ha);p('hs',k.hs);p('cl',k.cl);p('cs',k.cs);U.sT.value.copy(world(s));U.md.value.copy(world(m));U.sg.value.set(sunCol.r,sunCol.g,sunCol.b);
 const mv=smo(-.6,3,m.alt)*(1-.75*smo(-7,1,s.alt));U.p1.value.set(k.ca,k.st*(1-.35*smo(5,40,m.alt)),smo(-7,1,s.alt)*(1-.35*smo(10,40,s.alt)),k.nt);U.p2.value.set(mv,1-smo(2,22,m.alt),k.lan*(.34+.20*k.nt),k.eg)}
/* ---- traced light: three grids (open sky, low afternoon sun, every lamp) mixed for the hour ---- */
const G={m:null,s:{},wait:null,tx:null,key:''};
async function grid(n){const m=G.m,im=new Image(),src=URL.createObjectURL(await NET.get('light_'+n+'.webp',b=>b,true));im.src=src;await im.decode();URL.revokeObjectURL(src);const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data,[nx,ny,nz]=m.n,N=nx*ny*nz,A=new Float32Array(N*6),mx=m.max[n],W=im.width,lut=new Float32Array(256);for(let i=0;i<256;i++)lut[i]=i?Math.pow(2,(i/255-1)*14)*mx:0;
 for(let k=0,o=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,o+=6){const p=(k*W+j*nx+i)*4,q=((k+nz)*W+j*nx+i)*4;A[o]=lut[d[p]];A[o+1]=lut[d[p+1]];A[o+2]=lut[d[p+2]];A[o+3]=(d[q]/255-.5)*m.dir*2;A[o+4]=(d[q+1]/255-.5)*m.dir*2;A[o+5]=(d[q+2]/255-.5)*m.dir*2}G.s[n]=A}
async function load(){G.m=await NET.json('light2.json');/* the scroll is always at dusk: open sky and lamps, no direct sun */await Promise.all([grid('sky'),lamps()])}
/* lamps are fetched as soon as the first picture is up, or at once if evening is asked for */
const lamps=()=>G.wait??=grid('lamps').catch(e=>{G.wait=null;TCWDiag.note('error','Lamp light: '+e.message)});
/* S sky, U sun, L lamps: strength for red, green, blue. knee softens the brightest cells after dark */
function mix(S,Q,L,knee){const m=G.m;if(!m||!G.s.sky)return null;const la=G.s.lamps,su=G.s.sun,key=[...S,...Q,...L,knee].map(v=>v.toPrecision(3)).join()+(la?1:0);if(key===G.key)return G.tx;G.key=key;const[nx,ny,nz]=m.n,N=nx*ny*nz,h=T.DataUtils.toHalfFloat,a=G.s.sky,us=su&&Q[0]+Q[1]>1e-4,ul=la&&L[0]>1e-4;
 if(!G.tx){G.tx=[0,1,2].map(()=>{const t=new T.Data3DTexture(new Uint16Array(N*4),nx,ny,nz);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;return t})}
 const o=G.tx.map(t=>t.image.data),v=[0,0,0],x=[0,0,0],y=[0,0,0],z=[0,0,0];
 for(let i=0,p=0;i<N;i++,p+=6){for(let c=0;c<3;c++){const s=a[p+c]*S[c];v[c]=s;x[c]=s*a[p+3];y[c]=s*a[p+4];z[c]=s*a[p+5]}
  if(us)for(let c=0;c<3;c++){const s=su[p+c]*Q[c];v[c]+=s;x[c]+=s*su[p+3];y[c]+=s*su[p+4];z[c]+=s*su[p+5]}
  if(ul)for(let c=0;c<3;c++){const s=la[p+c]*L[c];v[c]+=s;x[c]+=s*la[p+3];y[c]+=s*la[p+4];z[c]+=s*la[p+5]}
  const f=1/(1+knee*(.21*v[0]+.72*v[1]+.07*v[2])),q=i*4;for(let c=0;c<3;c++){const d=o[c];d[q]=h(v[c]*f);d[q+1]=h(x[c]*f);d[q+2]=h(y[c]*f);d[q+3]=h(z[c]*f)}}
 for(const t of G.tx)t.needsUpdate=true;return G.tx}
return{at,moon,world,mat,set,U,load,lamps,mix,smo,tab,get meta(){return G.m},get has(){return!!G.s.lamps},get raw(){return G.s}}})();
