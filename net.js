/* Fetching: every 3D part comes through here. It retries, notices a stalled connection, counts bytes, and unpacks away from the main thread. */
window.TCWDiag={log:[],note(kind,msg){this.log.push({t:Math.round(performance.now()),kind,msg:String(msg).slice(0,300)});if(this.log.length>60)this.log.shift();if(kind==='error')console.warn('[TCW]',msg)}};
const NET=(()=>{
const pause=ms=>new Promise(r=>setTimeout(r,ms)),STALL=20000;
const kept=[];async function once(u,count,again){const c=new AbortController();let got=0,t=setTimeout(()=>c.abort(),STALL);const alive=()=>{clearTimeout(t);t=setTimeout(()=>c.abort(),STALL)};
 const tell=n=>{if(count){got+=n;window.TCW_BYTES=(window.TCW_BYTES||0)+n;dispatchEvent(new Event('tcwbytes'))}};
 const gone=new Promise((_,no)=>c.signal.addEventListener('abort',()=>no(Object.assign(new Error('stopped'),{name:'AbortError'}))));gone.catch(()=>{});
 try{const r=await Promise.race([gone,window.TCWGet?TCWGet(u,{signal:c.signal,again}):fetch(u,{signal:c.signal})]);if(!r.ok)throw new Error(u+' '+r.status);if(!r.body)return await r.blob();const d=r.body.getReader(),p=[];for(;;){const{done,value}=await Promise.race([gone,d.read()]);if(done)break;alive();p.push(value);tell(value.length)}const b=new Blob(p);if(/^(p|tl)\/|^light_|^logo3d|^t\/(brands|tower)/.test(u))kept.push([u,b,again]);return b}
 catch(e){if(count&&got)tell(-got);throw e.name==='AbortError'?new Error(u+' stopped arriving'):e}finally{clearTimeout(t)}}
/* three tries, waiting longer each time; `check` turns the bytes into something usable, so a damaged file is fetched again too */
/* files that are sure to be needed are asked for while the scripts are still on their way */
const first={},ahead=(L,count)=>Promise.all(L.map(u=>(first[u]=once(u,count)).catch(()=>{})));
async function get(u,check,count){let err;for(let i=0;i<3;i++){try{return await check(await(i||!first[u]?once(u,count,i>0):first[u]))}catch(e){err=e;TCWDiag.note(i<2?'retry':'error',e.message||e);if(i>1||/ 404$/.test(e.message))break;await pause(500*3**i)}}throw err}
const json=u=>get(u,async b=>{try{return JSON.parse(await b.text())}catch(e){throw new Error(u+' is not valid JSON')}});
/* A part is text on the way. Inside are a header and plain streams of small numbers. Corners that share a place hold it once, and every place is guessed from the triangle next door, so only small corrections travel. All of it is put back away from the main thread. */
const unpackCode=`async function open_(blob){
 const t=await blob.text(),i0=t.indexOf('"data":"')+8,s=t.slice(i0,t.lastIndexOf('"'));let z;if(Uint8Array.fromBase64)z=Uint8Array.fromBase64(s);else{const b=atob(s);z=new Uint8Array(b.length);for(let k=0;k<b.length;k++)z[k]=b.charCodeAt(k)}
 const a=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(a).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,n))),out=new ArrayBuffer(h.bytes),S={};
 let at=4+n;for(const[k,l]of h.st){S[k]=[new Uint8Array(a,at,l),0];at+=l}if(at!==a.byteLength)throw new Error('part is incomplete');
 const V=(w,o,n)=>w===1?new Uint8Array(out,o,n):w===2?new Uint16Array(out,o,n):new Uint32Array(out,o,n),un=x=>(x>>>1)^-(x&1);
 const take=(k,w,n)=>{const P=[];for(let q=0;q<w;q++){const s=S[k+q];P.push(s[0].subarray(s[1],s[1]+n));s[1]+=n}if(w===1)return P[0];const r=w===2?new Uint16Array(n):new Uint32Array(n);if(w===2)for(let i=0;i<n;i++)r[i]=P[0][i]|P[1][i]<<8;else for(let i=0;i<n;i++)r[i]=P[0][i]|P[1][i]<<8|P[2][i]<<16|P[3][i]<<24;return r};
 h.ops.forEach(([o,w,n,c,d,sh],j)=>{const R=take('o'+w+'_'+j,w,n),A=V(w,o,n),m=n/c,mk=w===1?255:w===2?65535:-1;for(let q=0;q<c;q++){let v=0;const f=sh?sh[q]:0;for(let i=0;i<m;i++){const x=R[q*m+i];v=d?(v+un(x))&mk:x;A[i*c+q]=f?v<<f:v}}});
 const H=new Int32Array(8192),hs=(a,b)=>((a<b?a*7919+b:b*7919+a)>>>0)&8191;
 for(const[nv,ni,nk,w4,op,on,oc,oi,oe,or,hn,ou,ov,sh]of h.mesh||[]){
  const w=w4?4:2,T=V(w,oi,ni),K=take('k',2,nv);{const R=take('i',w,ni);let q=0;for(let i=0;i<ni;i++){const x=R[i];T[i]=q-x;if(!x)q++}q=0;for(let v=0;v<nv;v++){const x=K[v];K[v]=q-x;if(!x)q++}}
  /* the same walk over the triangles as when the part was made */
  const near=new Int32Array(nv).fill(-1),A=new Int32Array(nk).fill(-1),B=new Int32Array(nk).fill(-1),C=new Int32Array(nk).fill(-1),sv=new Uint8Array(nv),sk=new Uint8Array(nk);H.fill(-1);
  for(let q=0;q<ni;q+=3){for(let j=0;j<3;j++){const v=T[q+j],v1=T[q+(j+1)%3],v2=T[q+(j+2)%3],k=K[v];
    if(!sk[k]){const a=K[v1],b=K[v2],sa=sk[a],sb=sk[b];if(sa&&sb&&a!==b){const e=H[hs(a,b)];let c=-1;if(e>=0){const x=K[T[e]],y=K[T[e+1]],z=K[T[e+2]];if(x!==a&&x!==b)c=x;if(y!==a&&y!==b)c=y;if(z!==a&&z!==b)c=z;if(!(x===a||y===a||z===a)||!(x===b||y===b||z===b))c=-1}A[k]=a;B[k]=b;C[k]=c}else if(sa||sb)A[k]=sa?a:b;sk[k]=1}
    if(!sv[v]){if(v2!==v&&sv[v2])near[v]=v2;else if(v1!==v&&sv[v1])near[v]=v1;sv[v]=1}}
   const a=K[T[q]],b=K[T[q+1]],c=K[T[q+2]];H[hs(a,b)]=H[hs(b,c)]=H[hs(c,a)]=q}
  const P=V(2,op,nv*3),g=new Uint16Array(nk);for(let q=0;q<3;q++){const R=take('p',2,nk),f=sh[q];for(let k=0;k<nk;k++)g[k]=(C[k]>=0?g[A[k]]+g[B[k]]-g[C[k]]:A[k]>=0?g[A[k]]:k?g[k-1]:0)+un(R[k]);for(let v=0;v<nv;v++)P[v*3+q]=g[K[v]]<<f}
  const attr=(name,o,c,w)=>{if(o==null)return;const X=V(w,o,nv*c);for(let q=0;q<c;q++){const R=take(name,w,nv);for(let v=0;v<nv;v++){const p=near[v]>=0?near[v]:v-1;X[v*c+q]=(p>=0?X[p*c+q]:0)+un(R[v])}}};
  attr(hn?'N':'n',on,3,hn?2:1);attr('c',oc,3,1);attr('e',oe,1,1);attr('r',or,4,1);attr('u',ou,2,2);attr('v',ov,2,2)}
 return{index:h.index,buf:out}}`;
let W;function worker(){if(W!==undefined)return W;try{const u=URL.createObjectURL(new Blob([unpackCode+';let q=Promise.resolve();onmessage=e=>{q=q.then(async()=>{try{const r=await open_(e.data.blob);postMessage({id:e.data.id,...r},[r.buf])}catch(x){postMessage({id:e.data.id,err:String(x.message||x)})}})}'],{type:'text/javascript'}));W=new Worker(u);W.wait=new Map();W.onmessage=e=>{const w=W.wait.get(e.data.id);W.wait.delete(e.data.id);e.data.err?w[1](new Error(e.data.err)):w[0](e.data)};W.onerror=()=>{const w=W&&W.wait;W=null;if(w)for(const x of w.values())x[1](new Error('worker'))}}catch(e){W=null}return W}
let ids=0;async function unpack(blob){const w=worker();if(w)try{return await new Promise((ok,no)=>{const id=++ids;w.wait.set(id,[ok,no]);w.postMessage({id,blob})})}catch(e){if(e.message!=='worker')throw e}
 return(0,eval)('('+unpackCode+')')(blob)}
/* parts travel as text in .json files, because raw .bin files are not served to people on a public link */
const part=(n,count)=>get('p/'+n+'.json',unpack,count);
addEventListener('tcw3d',()=>setTimeout(()=>window.TCWKeep&&TCWKeep(kept.splice(0)),6000));
return{get,json,part,pause,ahead}})();

/* a weak chip or a slow or metered line does without the finest detail */
const LEAN=()=>{const c=navigator.connection||{};return window.TCW_Q==='low'||!!c.saveData||/2g|3g/.test(c.effectiveType||'')};
/* a quiet moment: when the browser says so, or after a few pictures on a device that is always busy. While the loading screen is up nobody is waiting on smoothness, so the pause is as short as it can be */
const QUIET=()=>new Promise(r=>{let n=0;if(!window.TCW_WHOLE){setTimeout(r);return}if(window.requestIdleCallback)requestIdleCallback(r,{timeout:400});else setTimeout(r,40);const f=()=>++n>4?r():requestAnimationFrame(f);requestAnimationFrame(f)});
/* new shapes and sharper pictures are put in while the page rests, never in the middle of a scroll. After nine seconds without a rest they come anyway */
const STILL=async()=>{const t=performance.now();while(window.TCWScroll&&TCWScroll.moving&&performance.now()-t<9000)await new Promise(r=>setTimeout(r,90));await QUIET()};
/* pictures come in small first. When the street stands and the chip can take it, the sharp ones take their place, one at a time */
const PICS=[],SEEN=[];/* one picture for a surface. SEEN remembers it, so the loading screen can wait until every surface has its picture */
/* the browser unpacks a picture away from the page's own work and hands it over ready to use. Where it cannot, an ordinary image does */
const BITS={imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'};let test;const can=b=>test??=(async()=>{if(!window.createImageBitmap)return false;try{let asked=false;const i=await createImageBitmap(b,{...BITS,get imageOrientation(){asked=true;return'flipY'}});i.close();return asked}catch(e){return false}})();
const BMP=async b=>{if(await can(b))return[await createImageBitmap(b,BITS),false];const i=new Image(),u=URL.createObjectURL(b);i.src=u;try{await i.decode()}finally{URL.revokeObjectURL(u)}return[i,true]};
const LAY=(t,[i,flip])=>{t.image=i;t.flipY=flip;t.needsUpdate=true;window.TCWapp&&TCWapp.redraw()};
function SHOW(u){const t=new THREE.Texture();SEEN.push(NET.get(u,BMP).then(p=>LAY(t,p),()=>{}));return t}
function PIC(n,colour,aniso){const T=THREE,t=SHOW('tl/'+n+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso||8;if(colour)t.encoding=T.sRGBEncoding;PICS.push([t,n]);return t}
async function SHARPEN(rest){for(const[t,n]of PICS.splice(0)){let p;try{p=await NET.get('t/'+n+'.webp',BMP)}catch(e){continue}await rest();const old=t.image;t.dispose();LAY(t,p);old&&old.close&&old.close()}}
