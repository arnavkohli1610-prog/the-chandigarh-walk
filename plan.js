/* The outline of every shop, measured wall by wall on the layout plan by Rajat Arch Studio, 28 April 2026.
   The picture of the plan is 3200 dots wide and one dot is 0.2135 ft; q turns dots into the units of the map. An outline is also the area that answers a tap, so the two can never part. */
window.TCWShops=(()=>{
const q=1.3625,n=v=>+(v*q).toFixed(1);
/* walls, at the middle of their thickness. a0 to a1: Block A from the back to the shop fronts, b0 to b1: Block B from the fronts to the back */
const a0=115,a1=306.5,b0=903,b1=1118,sa=231.5,sb=977.5,wc=223;/* sa, sb: the wall behind a staircase. wc: the washroom wall beside shop 10 */
const A=['BK-01',324,'BK-02',402,'BK-03',481.5,'01',560.5,'02',640,'03',720,'04',799,'05',878,'06',957.5,'07',1037,'08',1116.5,'09',1196,'10',1275,null,1352,'11',1500,'12',1579,'13',1658.5,'14',1738,'15',1817.5,'16',1897,'17',1976,'18',2055.5,'19',2135,'20',2214.5,'21',2294,'22',2373.5,'23',2453,'24',2532.5,'25',2602.5,null,2671];
const B=['51',847,'50',965.5,'49',1051,'48',1135,'47',1219.5,'46',1303.5,'45',1387.5,null,1472,'44',1598,'43',1682,'42',1766,'41',1850.5,'40',1934,'39',2018.5,'38',2102.5,'37',2187,'36',2270.5,'35',2355,'34',2440,'33',2525,'32',2598,null,2671];
const D=[341.5,433,527,620,713.5,806.5,899],box=(x,y,X,Y)=>[x,y,X,y,X,Y,x,Y];
/* shops that go around a staircase or the washrooms. 51 is one full shop, the part behind its stairs included */
const ODD={'01':[560.5,a0,640,a0,640,sa,655,sa,655,a1,560.5,a1],'02':box(640,a0,720,sa),'10':[1275,a0,1352,a0,1352,wc,1373.5,wc,1373.5,a1,1275,a1],'22':[2373.5,a0,2453,a0,2453,sa,2421,sa,2421,a1,2373.5,a1],'23':[2453,a0,2532.5,a0,2532.5,a1,2485,a1,2485,sa,2453,sa],'35':[2355,b0,2407.5,b0,2407.5,sb,2440,sb,2440,b1,2355,b1],'34':[2472,b0,2525,b0,2525,b1,2440,b1,2440,sb,2472,sb]};
const S={},put=(id,p,x,y)=>{const X=p.filter((_,i)=>!(i%2)),Y=p.filter((_,i)=>i%2);S[id]={p:X.map((v,i)=>n(v)+','+n(Y[i])).join(' '),c:[n(x),n(y)],b:[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)].map(n)}};
const row=(R,y0,y1,ly)=>{for(let i=0;i<R.length-2;i+=2){const id=R[i],x=R[i+1],X=R[i+3];if(id)put(id,ODD[id]||box(x,y0,X,y1),(x+X)/2,ly)}};
row(A,a0,a1,176);row(B,b0,b1,1050);D.slice(0,-1).forEach((y,i)=>put(String(26+i),box(2850,y,3060,D[i+1]),2955,(y+D[i+1])/2));put('C',box(476.5,864.5,773.5,1117.5),625,991);
return{shops:S,at:(x,y)=>[n(x),n(y)]}})();
