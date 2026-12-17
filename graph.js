/* ===== グラフ・図の読み取り（第3版）。calc.js と calc2.js の後に読み込む ===== */
const GR=(id,subj,unit,name,fn)=>CALC.push({id,subj,unit,name,fn,drill:'graph'});
const fT=v=>(v<0?'−':'')+Math.abs(v)+' ℃';
const mn=s=>String(s).replace(/-/g,'−');
/* ---- SVG 描画 ---- */
function plot(o){
 const W=o.W||330,H=o.H||240,L=o.L||50,R=o.R||16,T=o.T||14,B=o.B||42;
 const [x0,x1]=o.xr,[y0,y1]=o.yr;
 const X=x=>L+(x-x0)/(x1-x0)*(W-L-R),Y=y=>H-B-(y-y0)/(y1-y0)*(H-T-B);
 const fx=o.fx||(v=>mn(+v.toFixed(4))),fy=o.fy||(v=>mn(+v.toFixed(4)));
 let s=`<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt||'グラフ'}"><rect class="gf" x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}"/>`;
 if(o.xt){const n=Math.round((x1-x0)/o.xt);for(let i=0;i<=n;i++){const v=x0+i*o.xt,x=X(v);if(i>0&&i<n)s+=`<line class="gg" x1="${x}" y1="${T}" x2="${x}" y2="${H-B}"/>`;if(!o.xlab||i%o.xlab===0)s+=`<text x="${x}" y="${H-B+14}" text-anchor="middle">${fx(v)}</text>`}}
 if(o.yt){const n=Math.round((y1-y0)/o.yt);for(let i=0;i<=n;i++){const v=y0+i*o.yt,y=Y(v);if(i>0&&i<n)s+=`<line class="gg" x1="${L}" y1="${y}" x2="${W-R}" y2="${y}"/>`;if(!o.ylab||i%o.ylab===0)s+=`<text x="${L-5}" y="${y+4}" text-anchor="end">${fy(v)}</text>`}}
 if(o.xl)s+=`<text x="${(L+W-R)/2}" y="${H-6}" text-anchor="middle">${o.xl}</text>`;
 if(o.yl)s+=`<text transform="translate(12 ${(T+H-B)/2}) rotate(-90)" text-anchor="middle">${o.yl}</text>`;
 (o.hl||[]).forEach(v=>{s+=`<line class="ref" x1="${L}" y1="${Y(v)}" x2="${W-R}" y2="${Y(v)}"/>`});
 (o.series||[]).forEach((a,i)=>{const c=a.cls||'s1';
  s+=`<path class="${c}${a.dash?' d':''}" d="${a.pts.map((p,j)=>(j?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ')}"/>`;
  if(a.dots)a.pts.forEach(p=>{s+=`<circle class="dot${c.slice(1)}" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.6"/>`});
  if(a.label)s+=`<text class="t${c.slice(1)}" x="${X(a.label.x).toFixed(1)}" y="${Y(a.label.y).toFixed(1)}" text-anchor="${a.label.a||'middle'}">${a.label.t}</text>`});
 if(o.extra)s+=o.extra(X,Y);
 return s+'</svg>';
}
const txt=(x,y,t,cls='',a='middle')=>`<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}">${t}</text>`;
const letters=n=>shuf(['A','B','C','D','E'].slice(0,n));
const ABopts=(ans,extra)=>mkStr(ans,['A','B',...extra].filter(x=>x!==ans));
/* ---- 滴定曲線 ---- */
function titr(kind,c,V0,cb){
 const Kw=1e-14,K=1.8e-5;
 const solve=f=>{let lo=-14,hi=0;for(let i=0;i<70;i++){const m=(lo+hi)/2;f(Math.pow(10,m))>0?hi=m:lo=m}return(lo+hi)/2};
 return V=>{const Vt=V0+V,na=c*V0,nt=cb*V,net=nt-na;
  if(kind==='SASB'||kind==='SBSA'){const a=kind==='SASB'?1:-1;if(Math.abs(net)<1e-9)return 7;const ph=net<0?-Math.log10(-net/Vt):14+Math.log10(net/Vt);return a===1?ph:14-ph}
  if(kind==='WASB'){const Ca=na/Vt,Cb=nt/Vt;return -solve(h=>Cb+h-Ca*K/(K+h)-Kw/h)}
  const Ka=Kw/K,Cbs=na/Vt,Ca=nt/Vt;return -solve(h=>Cbs*h/(h+Ka)+h-Ca-Kw/h)};
}
function titrPlot(kind,c,V0,cb){
 const Ve=c*V0/cb,Vm=Math.max(2*Ve,10);const f=titr(kind,c,V0,cb);const pts=[];
 for(let i=0;i<=60;i++)pts.push(Vm*i/60);for(let d=-1;d<=1;d+=.1)pts.push(Ve+d);
 const P=[...new Set(pts.map(v=>+Math.max(0,Math.min(Vm,v)).toFixed(3)))].sort((a,b)=>a-b).map(v=>[v,Math.max(0.3,Math.min(13.7,f(v)))]);
 return plot({xr:[0,Vm],yr:[0,14],xt:5,yt:2,xl:'滴下量 (mL)',yl:'pH',series:[{pts:P,cls:'s1'}],alt:'滴定曲線'});
}
const TK={SASB:'強酸を強塩基で滴定',WASB:'弱酸を強塩基で滴定',SBSA:'強塩基を強酸で滴定',WBSA:'弱塩基を強酸で滴定'};
const mkTitrQ=(id,subj,unit,name,kinds)=>{
 GR(id+'a',subj,unit,name+'（濃度）',()=>{
  const k=pick(['SASB','SBSA']);const Ve=pick([10,15,20,25]),V0=pick([10,20]);const cb=0.10,c=cb*Ve/V0;
  const base=k==='SASB'?'水酸化ナトリウム水溶液':'塩酸',an=k==='SASB'?'塩酸':'水酸化ナトリウム水溶液';
  const r=mkNum(c,[cb,cb*Ve/(2*V0),cb*V0/Ve,cb*Ve*2/V0],' mol/L');
  return {p:`濃度が不明の${an} ${V0} mL を、0.10 mol/L の${base}で滴定したときの pH の変化を表したのが次のグラフである。この${an}の濃度は何 mol/L か。（中和点は、pH が急に変化する中央のところ）`+titrPlot(k,c,V0,cb),...r,why:`pH が急に変化する中央が中和点で、滴下量は <b>${Ve} mL</b>。酸と塩基は 1 価どうしなので、c×${V0} ＝ 0.10×${Ve} より c ＝ <b>${f3(c)} mol/L</b>`};});
 GR(id+'b',subj,unit,name+'（種類の判定）',()=>{
  const k=pick(kinds);const V0=pick([10,15,20,25]);
  const r=mkStr(TK[k],Object.keys(TK).filter(x=>x!==k).map(x=>TK[x]));
  return {p:`次のグラフは、ある酸または塩基の 0.10 mol/L 水溶液 ${V0} mL を、0.10 mol/L の水溶液で滴定したときの pH の変化である。どの滴定のグラフか。`+titrPlot(k,0.10,V0,0.10),...r,why:`最初の pH が${k==='SASB'?'小さい（約 1）ので強酸':k==='WASB'?'やや小さい（約 3）ので弱酸':k==='SBSA'?'大きい（約 13）ので強塩基':'やや大きい（約 11）ので弱塩基'}。${k.endsWith('SB')?'滴下とともに pH が上がるので、塩基を加えている。':'滴下とともに pH が下がるので、酸を加えている。'}${k[0]==='W'?'弱酸・弱塩基の滴定では、中和点の pH が 7 からずれる（弱酸＋強塩基は塩基性側、弱塩基＋強酸は酸性側）。':'強酸と強塩基の中和点は pH 7。'}`};});
 GR(id+'c',subj,unit,name+'（指示薬）',()=>{
  const k=pick(['WASB','WBSA']);const V0=pick([10,15,20,25]);
  const IND={mo:'メチルオレンジ（変色域 pH 3.1〜4.4）',bt:'BTB（変色域 pH 6.0〜7.6）',pp:'フェノールフタレイン（変色域 pH 8.0〜9.8）',tp:'チモールフタレイン（変色域 pH 9.3〜10.5）',mr:'メチルレッド（変色域 pH 4.2〜6.2）'};
  const a=k==='WASB'?IND.pp:IND.mo;const ds=k==='WASB'?[IND.mo,IND.bt,IND.mr]:[IND.pp,IND.bt,IND.tp];
  return {p:`次のグラフは、${TK[k]}ときの pH の変化である。中和点を知るのに最も適した指示薬はどれか。`+titrPlot(k,0.10,V0,0.10),a,d:ds,why:k==='WASB'?`pH が急変する範囲は、約 7〜11 の塩基性側。この範囲に変色域があるフェノールフタレインが適する。`:`pH が急変する範囲は、約 3〜7 の酸性側。この範囲に変色域があるメチルオレンジが適する。`};});
};
mkTitrQ('gt','chem','反応速度・平衡','滴定曲線',['SASB','WASB','SBSA','WBSA']);
mkTitrQ('gk_t','kiso','酸と塩基の反応','滴定曲線',['SASB','WASB','SBSA','WBSA']);
/* ---- 溶解度曲線 ---- */
GR('g1a','chem','溶液','溶解度曲線と析出量',()=>{
 const ys=[pick([10,15,20,25,30])];for(let i=0;i<4;i++)ys.push(ys[i]+pick([5,10,15,20,25]));
 const ymax=Math.ceil((ys[4]+10)/20)*20;const k=pick([1,2]);const s20=ys[1],s60=ys[3],m=k*(100+s60),ans=k*(s60-s20);
 const r=mkNum(ans,[ans/k*(k===2?1:2),s60*k,k*(ys[4]-s20),(s60-s20)*m/100],' g');
 return {p:`次のグラフは、ある固体の水への溶解度（水 100 g に溶ける最大の質量）を表す。60 ℃ の飽和水溶液 ${m} g を 20 ℃ まで冷やすと、結晶は何 g 析出するか。`+plot({xr:[0,80],yr:[0,ymax],xt:10,yt:10,ylab:2,xlab:2,xl:'温度 (℃)',yl:'溶解度 (g/水100 g)',H:260,series:[{pts:ys.map((y,i)=>[i*20,y]),dots:true}],alt:'溶解度曲線'}),...r,why:`グラフより 60 ℃ で ${s60} g、20 ℃ で ${s20} g。60 ℃ の飽和水溶液 ${100+s60} g（水 100 g＋溶質 ${s60} g）を 20 ℃ に冷やすと、${s60-s20} g 析出する。${k===2?m+' g は 2 倍の量なので ':''}<b>${ans} g</b>`};
});
const solubPair=()=>{for(;;){const c=pick([20,40,60]),v=pick([40,50,60,70]),ka=pick([15,20,25]),kb=pick([5,10]);const A=T=>v+ka*(T-c)/20,B=T=>v+kb*(T-c)/20;if(A(0)>=10&&B(0)>=10&&A(80)<=130)return{c,v,ka,kb,A,B}}};
const solubPlot=(p,ab)=>{const Ts=[0,20,40,60,80];const [la,lb]=ab;return plot({xr:[0,80],yr:[0,Math.ceil((p.A(80)+10)/20)*20],xt:10,yt:10,ylab:2,xlab:2,xl:'温度 (℃)',yl:'溶解度 (g/水100 g)',H:260,series:[{pts:Ts.map(t=>[t,p.A(t)]),cls:'s1',dots:true,label:{t:la,x:80,y:p.A(80)+6,a:'end'}},{pts:Ts.map(t=>[t,p.B(t)]),cls:'s2',dash:true,dots:true,label:{t:lb,x:80,y:p.B(80)-8,a:'end'}}],alt:'溶解度曲線'})};
GR('g1b','chem','溶液','溶解度曲線の交点',()=>{
 const p=solubPair();const r=mkStr(fT(p.c),[0,20,40,60,80].filter(x=>x!==p.c).map(fT));
 return {p:`次のグラフは、物質 A（実線）と物質 B（破線）の溶解度曲線である。A と B の溶解度が等しくなる温度は何 ℃ か。`+solubPlot(p,['A','B']),...r,why:`2 本の曲線が交わる温度を読む。<b>${p.c} ℃</b>（溶解度は ${p.v} g）`};
});
GR('g1c','chem','溶液','溶解度曲線と冷却',()=>{
 const p=solubPair();const sw=Math.random()<.5;const ab=sw?['B','A']:['A','B'];
 const q=sw?{A:p.B,B:p.A}:p;const dA=q.A(80)-q.A(20),dB=q.B(80)-q.B(20);const a=dA>dB?'A':'B';
 const r=mkStr(a,['A','B','どちらも同じ','グラフからは判断できない'].filter(x=>x!==a));
 return {p:`次のグラフは、物質 A（実線）と物質 B（破線）の溶解度曲線である。それぞれ水 100 g に溶けるだけ溶かした 80 ℃ の飽和水溶液を、20 ℃ まで冷やしたとき、析出する結晶が多いのはどちらか。`+plot({xr:[0,80],yr:[0,Math.ceil((Math.max(q.A(80),q.B(80))+10)/20)*20],xt:10,yt:10,ylab:2,xlab:2,xl:'温度 (℃)',yl:'溶解度 (g/水100 g)',H:260,series:[{pts:[0,20,40,60,80].map(t=>[t,q.A(t)]),cls:'s1',dots:true,label:{t:'A',x:80,y:q.A(80)+6,a:'end'}},{pts:[0,20,40,60,80].map(t=>[t,q.B(t)]),cls:'s2',dash:true,dots:true,label:{t:'B',x:80,y:q.B(80)-8,a:'end'}}],alt:'溶解度曲線'}),...r,why:`析出量 ＝ 80 ℃ の溶解度 − 20 ℃ の溶解度。A は ${q.A(80)}−${q.A(20)} ＝ ${dA} g、B は ${q.B(80)}−${q.B(20)} ＝ ${dB} g。多いのは <b>${a}</b>`};
});
/* ---- 反応速度 ---- */
const RT=[[1.00,0.60,0.40,0.30,0.25],[0.80,0.50,0.35,0.30,0.25],[0.60,0.35,0.20,0.15,0.10],[1.00,0.70,0.50,0.40,0.35]];
GR('g3a','chem','反応速度・平衡','濃度変化のグラフと反応速度',()=>{
 const c=pick(RT),D=pick([10,20,30]);const [i,j]=pick([[0,1],[0,2],[1,3],[2,4],[0,4]]);const v=(c[i]-c[j])/((j-i)*D);
 const r=mkNum(v,[(c[i]-c[j]),(c[i]-c[j])/D,c[j]/((j-i)*D),(c[0]-c[1])/D],' mol/(L·s)');
 return {p:`次のグラフは、ある反応物 A の濃度の時間変化である。${i*D} 秒から ${j*D} 秒の間の A の平均の反応速度は何 mol/(L·s) か。`+plot({xr:[0,4*D],yr:[0,1.1],xt:D/2,yt:0.1,xlab:2,ylab:1,xl:'時間 (秒)',yl:'[A] (mol/L)',fy:v=>v.toFixed(1),series:[{pts:c.map((y,k)=>[k*D,y]),dots:true}],alt:'濃度変化'}),...r,why:`グラフから ${i*D} 秒で ${c[i].toFixed(2)} mol/L、${j*D} 秒で ${c[j].toFixed(2)} mol/L。減少量 ${f3(c[i]-c[j])} mol/L を ${(j-i)*D} 秒で割る。<b>${f3(v)} mol/(L·s)</b>`};
});
GR('g3b','chem','反応速度・平衡','反応速度のグラフ（条件変更）',()=>{
 const slow=[1.0,0.8,0.65,0.5,0.4],fast=[1.0,0.6,0.35,0.2,0.1];const sw=Math.random()<.5;const D=20;
 const cond=pick(['触媒を加えた','温度を高くした']);const L=letters(2);const aL=sw?L[0]:L[1];
 const A=sw?fast:slow,B=sw?slow:fast;const ans=sw?'A':'B';
 const r=mkStr(ans,['A','B','どちらも同じ','グラフからは判断できない'].filter(x=>x!==ans));
 return {p:`同じ反応を、条件を 1 つだけ変えて 2 回行った。次のグラフの曲線 A、B は、一方がもとの条件、もう一方が「${cond}」場合の反応物の濃度の変化である。「${cond}」場合はどちらか。`+plot({xr:[0,80],yr:[0,1.1],xt:10,yt:0.1,xlab:2,ylab:1,xl:'時間 (秒)',yl:'反応物の濃度 (mol/L)',fy:v=>v.toFixed(1),series:[{pts:A.map((y,k)=>[k*D,y]),cls:'s1',label:{t:'A',x:80,y:A[4]+0.08,a:'end'}},{pts:B.map((y,k)=>[k*D,y]),cls:'s2',dash:true,label:{t:'B',x:80,y:B[4]+0.08,a:'end'}}],alt:'濃度変化'}),...r,why:`${cond}と、反応速度が大きくなり、濃度が速く減る。曲線 ${ans} のほうが傾きが急（速く減少）なので、答えは <b>${ans}</b>`};
});
GR('g4','chem','反応速度・平衡','平衡状態のグラフと平衡定数',()=>{
 const q=pick([0.10,0.20,0.40]),p=pick([0.05,0.10,0.20,0.40]);const c0=p+q/2,K=q*q/p;const tau=9;
 const ts=[];for(let t=0;t<=60;t+=2)ts.push(t);
 const A=ts.map(t=>[t,p+(c0-p)*Math.exp(-t/tau)]),B=ts.map(t=>[t,q*(1-Math.exp(-t/tau))]);
 const r=mkNum(K,[q/p,q*q*p,q*q/c0],' mol/L');
 return {p:`N₂O₄ ⇌ 2NO₂ の反応で、N₂O₄ だけを容器に入れて一定温度に保ったときの、各物質の濃度の変化が次のグラフである。この温度での平衡定数 K は何 mol/L か。`+plot({xr:[0,60],yr:[0,Math.ceil((Math.max(c0,q)+0.02)*20)/20],xt:10,yt:0.05,xlab:1,ylab:1,xl:'時間 (秒)',yl:'濃度 (mol/L)',fy:v=>v.toFixed(2),H:260,series:[{pts:A,cls:'s1',label:{t:'N₂O₄',x:56,y:p-0.035,a:'end'}},{pts:B,cls:'s2',dash:true,label:{t:'NO₂',x:56,y:q+0.025,a:'end'}}],alt:'濃度変化'}),...r,why:`十分に時間がたつと濃度が一定（平衡）。[N₂O₄] ＝ ${p.toFixed(2)} mol/L、[NO₂] ＝ ${q.toFixed(2)} mol/L。K ＝ [NO₂]²÷[N₂O₄] ＝ ${q.toFixed(2)}²÷${p.toFixed(2)} ＝ <b>${f3(K)} mol/L</b>`};
});
/* ---- エネルギー図 ---- */
function energyPlot(E1,Ets,E2){
 const f=(x,h)=>{const t=Math.min(1,Math.max(0,(x-25)/50));return E1+(E2-E1)*t*t*(3-2*t)+h*Math.exp(-Math.pow((x-50)/13,2))};
 let lo=0,hi=Ets*3,h=0;for(let i=0;i<50;i++){h=(lo+hi)/2;let m=-1e9;for(let x=0;x<=100;x+=.5)m=Math.max(m,f(x,h));m<Ets?lo=h:hi=h}
 const pts=[];for(let x=0;x<=100;x+=2)pts.push([x,f(x,h)]);
 const ym=Math.ceil((Ets+15)/20)*20;
 return plot({xr:[0,100],yr:[0,ym],yt:10,ylab:1,xl:'反応の進み方',yl:'エネルギー (kJ)',H:260,hl:[E1,E2,Ets],series:[{pts,cls:'s1'}],extra:(X,Y)=>txt(X(12),Y(E1)-6,'反応物','gm')+txt(X(88),Y(E2)-6,'生成物','gm'),alt:'エネルギー図'});
}
const energyCase=()=>{for(;;){const E1=pick([20,30,40,50,60]),dH=pick([-50,-30,-20,20,30,50]),Ea=pick([30,40,50,60,80]);const E2=E1+dH,Ets=E1+Ea;if(E2>=10&&Ets-E2>=20&&Ets-E1>=20)return{E1,E2,Ets,Ea,dH,Eb:Ets-E2}}};
GR('g5a','chem','熱とエネルギー','エネルギー図（活性化エネルギー）',()=>{
 const e=energyCase();const r=ints(e.Ea,[e.Eb,Math.abs(e.dH),e.Ets,e.E1],' kJ');
 return {p:`次のグラフは、ある反応のエネルギー変化を表している。この反応（正反応）の活性化エネルギーは何 kJ か。`+energyPlot(e.E1,e.Ets,e.E2),...r,why:`活性化エネルギー ＝ 山の頂上のエネルギー − 反応物のエネルギー ＝ ${e.Ets}−${e.E1} ＝ <b>${e.Ea} kJ</b>`};
});
GR('g5b','chem','熱とエネルギー','エネルギー図（逆反応の活性化エネルギー）',()=>{
 const e=energyCase();const r=ints(e.Eb,[e.Ea,Math.abs(e.dH),e.Ets,e.E2],' kJ');
 return {p:`次のグラフは、ある反応のエネルギー変化を表している。この反応の逆反応の活性化エネルギーは何 kJ か。`+energyPlot(e.E1,e.Ets,e.E2),...r,why:`逆反応は生成物から山の頂上まで。${e.Ets}−${e.E2} ＝ <b>${e.Eb} kJ</b>`};
});
GR('g5c','chem','熱とエネルギー','エネルギー図（反応熱）',()=>{
 const e=energyCase();const r=mkStr(sg(e.dH)+' kJ',[sg(-e.dH)+' kJ',sg(e.Ea)+' kJ',sg(-e.Eb)+' kJ'],[sg(e.dH+10)+' kJ',sg(e.dH-10)+' kJ']);
 return {p:`次のグラフは、ある反応のエネルギー変化を表している。この反応の反応熱 ΔH（エンタルピー変化）は何 kJ か。（符号に注意）`+energyPlot(e.E1,e.Ets,e.E2),...r,why:`ΔH ＝ 生成物のエネルギー − 反応物のエネルギー ＝ ${e.E2}−${e.E1} ＝ <b>${sg(e.dH)} kJ</b>。${e.dH<0?'生成物のほうが低いので発熱反応。':'生成物のほうが高いので吸熱反応。'}`};
});
GR('g5d','chem','熱とエネルギー','エネルギー図と触媒',()=>{
 const e=energyCase();const a='活性化エネルギーが小さくなる（反応熱は変わらない）';
 return {p:`次のグラフの反応に、適切な触媒を加えた。このとき、グラフはどのように変わるか。`+energyPlot(e.E1,e.Ets,e.E2),a,d:['反応熱が小さくなる','反応物のエネルギーが高くなる','生成物のエネルギーが低くなる'],why:`触媒は反応の道筋を変えて、山の高さ（活性化エネルギー）を低くする。反応物と生成物のエネルギーは変わらないので、反応熱も変わらない。`};
});
/* ---- 気体のグラフ ---- */
const AX=(xl,yl)=>({xl,yl,xr:[0,10],yr:[0,10]});
GR('g6a','chem','気体','圧力と体積のグラフ（温度）',()=>{
 const sw=Math.random()<.5;const k1=18,k2=40;const hyp=k=>{const p=[];for(let v=2;v<=9.6;v+=.4)p.push([v,k/v]);return p};
 const hot=sw?'A':'B';
 return {p:`次のグラフは、一定量の理想気体について、2 つの温度での圧力 P と体積 V の関係を表している。温度が高いのは曲線 A、B のどちらか。`+plot({xr:[0,10],yr:[0,10],xl:'体積 V',yl:'圧力 P',series:[{pts:hyp(sw?k2:k1).filter(p=>p[1]<=9.8),cls:'s1',label:{t:'A',x:9.4,y:(sw?k2:k1)/9.4+.8}},{pts:hyp(sw?k1:k2).filter(p=>p[1]<=9.8),cls:'s2',dash:true,label:{t:'B',x:9.4,y:(sw?k1:k2)/9.4+.8}}],alt:'P-Vグラフ'}),...mkStr(hot,['A','B','どちらも同じ','グラフからは判断できない'].filter(x=>x!==hot)),why:`PV ＝ nRT より、PV の値が大きい（原点から遠い）曲線ほど温度が高い。答えは <b>${hot}</b>`};
});
GR('g6b','chem','気体','体積と温度のグラフ（圧力）',()=>{
 const sw=Math.random()<.5;const sA=sw?1.0:2.0,sB=sw?2.0:1.0;const line=s=>[[-273,0],[-100,s*173],[100,s*373]];
 const hiP=sA<sB?'A':'B';
 const pl=(s)=>{const a=[];for(let t=-60;t<=100;t+=40)a.push([t,s*(t+273)]);return a};
 return {p:`次のグラフは、一定量の理想気体について、2 つの圧力での体積 V と温度 t（セルシウス温度）の関係を表している。圧力が高いのは直線 A、B のどちらか。`+plot({xr:[-300,100],yr:[0,1000],xt:100,xl:'温度 t (℃)',yl:'体積 V',ylab:99,series:[{pts:[[-273,0],[-60,sA*213]],cls:'s1',dash:true},{pts:pl(sA),cls:'s1',label:{t:'A',x:100,y:sA*373+55,a:'end'}},{pts:[[-273,0],[-60,sB*213]],cls:'s2',dash:true},{pts:pl(sB),cls:'s2',label:{t:'B',x:100,y:sB*373+55,a:'end'}}],alt:'V-Tグラフ'}),...mkStr(hiP,['A','B','どちらも同じ','グラフからは判断できない'].filter(x=>x!==hiP)),why:`V ＝ nRT/P より、同じ温度で体積が小さい直線ほど圧力が高い。答えは <b>${hiP}</b>。（どの直線も延長すると −273 ℃ で V＝0 になる）`};
});
GR('g6c','chem','気体','直線の延長と絶対零度',()=>{
 const s=pick([1.2,1.8,2.4]);
 const a='−273 ℃';
 return {p:`次のグラフは、一定圧力のもとでの理想気体の体積 V と温度 t の関係で、実線は測定値、破線は直線を延長したものである。体積が 0 になる温度は、およそ何 ℃ か。`+plot({xr:[-300,100],yr:[0,1000],xt:100,xl:'温度 t (℃)',yl:'体積 V',ylab:99,series:[{pts:[[-273,0],[-60,s*213]],cls:'s1',dash:true},{pts:[[-60,s*213],[100,s*373]],cls:'s1'}],alt:'V-Tグラフ'}),a,d:['−100 ℃','0 ℃','−373 ℃'],why:`V ＝ nRT/P で、V は絶対温度 T（＝ t＋273）に比例する。V＝0 になるのは T＝0 K、つまり t＝<b>−273 ℃</b>`};
});
GR('g6d','chem','気体','実在気体のずれ',()=>{
 const Z={'H₂':P=>1+0.0004*P+3e-7*P*P,'N₂':P=>1-0.0006*P+2e-6*P*P,'CH₄':P=>1-0.0033*P+1.0e-5*P*P};
 const names=shuf(Object.keys(Z));const L=['A','B','C'];const t=pick(['H₂','CH₄']);
 const series=names.map((n,i)=>{const pts=[];for(let P=0;P<=400;P+=20)pts.push([P,Z[n](P)]);return {pts,cls:['s1','s2','s3'][i],dash:i===1,label:{t:L[i],x:408,y:Z[n](400)-0.02,a:'start'}}});
 const ord=series.map((a,i)=>i).sort((a,b)=>series[a].label.y-series[b].label.y);for(let k=1;k<3;k++){const lo=series[ord[k-1]].label,hi=series[ord[k]].label;if(hi.y-lo.y<0.1)hi.y=lo.y+0.1}
 const ans=L[names.indexOf(t)];
 return {p:`次のグラフは、0 ℃ で、水素 H₂・窒素 N₂・メタン CH₄ の 1 mol について、圧力 P と PV/RT の関係を表したものである。細い点線（PV/RT＝1）は理想気体を表す。${t} にあたる曲線は A、B、C のどれか。`+plot({xr:[0,400],yr:[0.6,1.8],xt:100,yt:0.2,xl:'圧力 P (atm)',yl:'PV/RT',fy:v=>v.toFixed(1),H:260,R:34,hl:[1.0],series,alt:'実在気体'}),...mkStr(ans,L.filter(x=>x!==ans),['どれにもあてはまらない']),why:`H₂ は分子間力がきわめて小さく、圧力が高いと分子の体積の影響で、PV/RT が 1 より大きくなり続ける。CH₄ は分子間力が大きく、中圧で 1 より大きく下がる（最も深い谷）。N₂ は浅い谷をつくってから 1 を超える。H₂ は 1 を下回らない。答えは <b>${ans}</b>`};
});
/* ---- 状態図 ---- */
function phasePlot(kind,labels,mark){
 const sub=[],vap=[],mel=[];for(let s=0;s<=1.001;s+=.05){sub.push([35*s,28*Math.pow(s,2.2)]);vap.push([35+50*s,28+50*Math.pow(s,1.6)])}
 const xe=kind==='water'?22:52;for(let s=0;s<=1.001;s+=.1)mel.push([35+(xe-35)*s,28+72*s]);
 const reg=kind==='water'?{s:[12,72],l:[52,62],g:[68,10]}:{s:[17,72],l:[62,62],g:[68,10]};
 return plot({xr:[0,100],yr:[0,100],xl:'温度',yl:'圧力',H:260,W:330,series:[{pts:sub,cls:'s1'},{pts:vap,cls:'s1'},{pts:mel,cls:'s1'},{pts:vap.slice(-1).concat([[85,78]]),cls:'s1'}],
  extra:(X,Y)=>[['s',labels.s],['l',labels.l],['g',labels.g]].map(([k,t])=>txt(X(reg[k][0]),Y(reg[k][1]),t,'big12')).join('')+(mark?`<circle class="dot2" cx="${X(mark.x)}" cy="${Y(mark.y)}" r="4.5"/>`+txt(X(mark.x)+(mark.x>50?10:-8),Y(mark.y)+(mark.x>50?-6:16),'X','t2',mark.x>50?'start':'end'):''),alt:'状態図'});
}
GR('g7a','chem','気体','状態図（領域）',()=>{
 const kind=pick(['water','co2']);const nums=shuf(['①','②','③']);const lab={s:nums[0],l:nums[1],g:nums[2]};
 const pickR=pick(['s','l','g']);const nm={s:'固体',l:'液体',g:'気体'};
 const r=mkStr(nm[pickR],['固体','液体','気体'].filter(x=>x!==nm[pickR]),['超臨界流体']);
 const ex={s:'低温・高圧の領域',l:'中間の領域',g:'高温・低圧の領域'};
 return {p:`次の図は、ある物質の状態図である。領域 ${lab[pickR]} の物質の状態は何か。`+phasePlot(kind,lab),...r,why:`${ex[pickR]}は${nm[pickR]}。温度が低く圧力が高いほど固体になりやすく、温度が高く圧力が低いほど気体になりやすい。`};
});
GR('g7b','chem','気体','状態図（三重点・臨界点）',()=>{
 const kind=pick(['water','co2']);const lab={s:'固',l:'液',g:'気'};const trip=Math.random()<.5;const mark=trip?{x:35,y:28}:{x:85,y:78};
 const a=trip?'三重点':'臨界点';
 return {p:`次の図は、ある物質の状態図である。点 X の名称は何か。`+phasePlot(kind,lab,mark),...mkStr(a,['三重点','臨界点','沸点','融点'].filter(x=>x!==a)),why:trip?`固体・液体・気体の 3 つの境界線が交わる点を<b>三重点</b>という。3 つの状態が共存する。`:`気体と液体の境界線の終点を<b>臨界点</b>という。これより高温・高圧では超臨界状態になる。`};
});
GR('g7c','chem','気体','状態図（融解曲線）',()=>{
 const kind=pick(['water','co2']);const lab={s:'固',l:'液',g:'気'};const a=kind==='water'?'低くなる':'高くなる';
 return {p:`次の図は、ある物質の状態図である。この物質の融点は、圧力を高くするとどうなるか。（固体と液体の境界線に注目する）`+phasePlot(kind,lab),...mkStr(a,['低くなる','高くなる','変わらない','決まらない'].filter(x=>x!==a)),why:kind==='water'?`固体と液体の境界線（融解曲線）が左上にかたむいている（水の特徴）。圧力を高くすると融点は<b>低く</b>なる。`:`固体と液体の境界線（融解曲線）が右上にかたむいている（多くの物質）。圧力を高くすると融点は<b>高く</b>なる。`};
});
/* ---- 冷却曲線 ---- */
GR('g8','chem','溶液','冷却曲線と凝固点降下',()=>{
 const dt=pick([0.5,1.0,1.5,2.0]),M=pick([60,100,180,342]);const w=M*dt/20;
 const tk=(4+dt)/0.4;const sol=[[0,4],[tk,-dt],[30,-dt-(30-tk)*0.12]];
 const pure=[[0,4],[10,0],[20,0],[30,-2.2]];
 const r=mkNum(M,[M*2,M/2,M*dt,M*10]);
 return {p:`純溶媒 100 g（凝固点 0 ℃）に、ある非電解質 ${f3(w)} g を溶かした溶液を冷却した。次のグラフの実線が純溶媒、破線が溶液の冷却曲線である。この溶媒のモル凝固点降下を 2.0 K·kg/mol とすると、溶質の分子量はいくらか。`+plot({xr:[0,30],yr:[-5,5],xt:5,yt:0.5,xlab:1,ylab:2,xl:'時間 (分)',yl:'温度 (℃)',fy:v=>mn(v.toFixed(1)),H:270,series:[{pts:pure,cls:'s1',label:{t:'純溶媒',x:30,y:-1.6,a:'end'}},{pts:sol,cls:'s2',dash:true,label:{t:'溶液',x:30,y:-dt-(30-tk)*0.12-0.45,a:'end'}}],alt:'冷却曲線'}),...r,why:`溶液の冷却曲線の折れ曲がり点（凝固が始まる温度）は −${dt} ℃。凝固点降下度 Δt ＝ ${dt} K。Δt ＝ Kf×(w/M)÷0.100 kg より M ＝ Kf×w÷(Δt×0.100) ＝ 2.0×${f3(w)}÷(${dt}×0.100) ＝ <b>${M}</b>`};
});
/* ===== 化学基礎のグラフ ===== */
const IE=[1312,2372,520,900,801,1086,1402,1314,1681,2081,496,738,578,786,1012,1000,1251,1521,419,590];
const EL=['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca'];
const FAM={alkali:['Li','Na','K'],noble:['He','Ne','Ar'],halogen:['F','Cl'],other:['Be','B','C','N','O','Mg','Al','Si','P','S','Ca']};
GR('gk2','kiso','物質の成り立ち','イオン化エネルギーのグラフ',()=>{
 const t=pick(['alkali','noble','halogen']);const nm={alkali:'アルカリ金属',noble:'貴ガス（希ガス）',halogen:'ハロゲン'};
 const el=[pick(FAM.alkali),pick(FAM.noble),pick(FAM.halogen),pick(FAM.other)];const L=letters(4);
 const pts=IE.map((y,i)=>[i+1,y]);const mk=el.map((e,i)=>[EL.indexOf(e)+1,IE[EL.indexOf(e)],L[i]]);
 const ans=L[{alkali:0,noble:1,halogen:2}[t]];
 return {p:`次のグラフは、原子番号 1〜20 の元素の第一イオン化エネルギーを表している。印をつけた A〜D のうち、${nm[t]}の元素にあたる点はどれか。`+plot({xr:[0,21],yr:[0,2500],xt:1,yt:500,xlab:1,ylab:1,xl:'原子番号',yl:'第一イオン化エネルギー (kJ/mol)',W:410,H:290,L:60,series:[{pts,cls:'s1',dots:true}],extra:(X,Y)=>mk.map(m=>`<circle cx="${X(m[0])}" cy="${Y(m[1])}" r="8" fill="none" stroke="var(--red)" stroke-width="2"/>`+txt(X(m[0]),Y(m[1])-13,m[2],'t2')).join(''),alt:'イオン化エネルギー'}),...mkStr(ans,L.filter(x=>x!==ans)),why:`点は左から ${mk.slice().sort((a,b)=>a[0]-b[0]).map(m=>m[2]+'＝'+EL[m[0]-1]).join('、')}。貴ガスは極大（山のてっぺん）、アルカリ金属は極小（谷の底）、ハロゲンは貴ガスのひとつ手前。答えは <b>${ans}</b>`};
});
GR('gk3a','kiso','物質の成り立ち','加熱曲線（融点・沸点）',()=>{
 const Tm=pick([-20,0,20,40]),Tb=pick([60,80,100,120]);const ask=pick(['融点','沸点']);const v=ask==='融点'?Tm:Tb;
 const y0=Math.floor((Tm-30)/20)*20,y1=Math.ceil((Tb+30)/20)*20;
 const pts=[[0,Tm-30],[10,Tm],[20,Tm],[40,Tb],[55,Tb],[65,Tb+25]];
 const cand=[Tm,Tb,Tm+20,Tm-20,Tb+20,Tb-20].filter(x=>x!==v);
 const r=mkStr(fT(v),cand.map(fT));
 return {p:`ある純物質を、一定の割合で加熱し続けたときの温度の変化が次のグラフである。この物質の${ask}は何 ℃ か。`+plot({xr:[0,65],yr:[y0,y1],xt:5,yt:20,xlab:2,ylab:1,xl:'加熱時間 (分)',yl:'温度 (℃)',H:270,series:[{pts,cls:'s1'}],alt:'加熱曲線'}),...r,why:`温度が一定になっている部分（平らなところ）で状態変化が起こる。低いほうが融解（融点 ${fT(Tm)}）、高いほうが沸騰（沸点 ${fT(Tb)}）。答えは <b>${fT(v)}</b>`};
});
GR('gk3b','kiso','物質の成り立ち','加熱曲線（状態）',()=>{
 const Tm=pick([-20,0,20,40]),Tb=pick([60,80,100,120]);const y0=Math.floor((Tm-30)/20)*20,y1=Math.ceil((Tb+30)/20)*20;
 const pts=[[0,Tm-30],[10,Tm],[20,Tm],[40,Tb],[55,Tb],[65,Tb+25]];
 const S=['固体のみ','固体と液体が共存','液体のみ','液体と気体が共存','気体のみ'];const mid=[[5,Tm-18],[15,Tm],[30,(Tm+Tb)/2],[47.5,Tb],[60,Tb+14]];const L=['a','b','c','d','e'];
 const i=pick([0,1,2,3,4]);const ds=shuf(S.filter((_,j)=>j!==i)).slice(0,3);
 return {p:`ある純物質を一定の割合で加熱したときの温度の変化が次のグラフである。区間 ${L[i]} では、この物質はどのような状態か。`+plot({xr:[0,65],yr:[y0,y1],xt:5,yt:20,xlab:2,ylab:1,xl:'加熱時間 (分)',yl:'温度 (℃)',H:270,series:[{pts,cls:'s1'}],extra:(X,Y)=>mid.map((m,j)=>txt(X(m[0]),Y(m[1])-(j%2?12:-18),L[j],'t2')).join(''),alt:'加熱曲線'}),a:S[i],d:ds,why:`加熱を続けても温度が上がらない平らな部分（b と d）では、状態変化が起こっていて、2 つの状態が共存している。それ以外は、1 つの状態のまま温度が上がる。区間 ${L[i]} は <b>${S[i]}</b>`};
});
GR('gk4','kiso','物質量と化学反応式','量的関係のグラフ（炭酸カルシウムと塩酸）',()=>{
 const pl=pick([5,10,15]);const Vc=50;const cHCl=2*pl/Vc;const ms=pl/10;const pts=[[0,0],[ms,pl],[2,pl]];
 const kind=pick(['c','n','rest']);
 const plt=plot({xr:[0,2],yr:[0,20],xt:0.25,yt:5,xlab:2,ylab:1,xl:'加えた炭酸カルシウムの質量 (g)',yl:'発生した CO₂ (×10⁻³ mol)',H:250,series:[{pts,cls:'s1'}],alt:'量的関係'});
 const head=`塩酸 ${Vc} mL に、炭酸カルシウム CaCO₃ を少しずつ加えて、発生する二酸化炭素の物質量を調べたところ、次のグラフになった。（CaCO₃ ＋ 2HCl → CaCl₂ ＋ H₂O ＋ CO₂）`;
 if(kind==='c'){const r=mkNum(cHCl,[pl/Vc,cHCl*2,cHCl/2],' mol/L');return {p:head+'<br>この塩酸の濃度は何 mol/L か。'+plt,...r,why:`グラフが水平になった所では、HCl がすべて反応した。CO₂ は ${pl}×10⁻³ mol 発生したので、HCl は 2 倍の ${2*pl}×10⁻³ mol。濃度 ＝ ${2*pl}×10⁻³÷0.050 L ＝ <b>${f3(cHCl)} mol/L</b>`};}
 if(kind==='n'){const r=ints(pl,[2*pl,pl/2,20,pl+5],'×10⁻³ mol');return {p:head+'<br>CaCO₃ を 2.0 g 加えたとき、発生した CO₂ は何 mol か。'+plt,...r,why:`グラフが水平になっている部分の値を読む。<b>${pl}×10⁻³ mol</b>`};}
 return {p:head+`<br>CaCO₃ を 2.0 g 加えた後、反応が終わったとき、容器に残っているのは何か。`+plt,a:'CaCO₃',d:['HCl','反応物は何も残らない','CO₂ が水に溶けて残る'],why:`グラフが水平になった所からは、HCl がなくなって、加えた CaCO₃ が反応せずに残る。残るのは <b>CaCO₃</b>`};
});
