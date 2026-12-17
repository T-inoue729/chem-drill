/* ===== 計算問題ジェネレーター（数値は毎回ランダム） ===== */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const sup=n=>String(n).split('').map(c=>SUP[c]||c).join('');
const f3=x=>{
  if(x===0)return'0';
  const a=Math.abs(x);
  if(a>=1e5||a<1e-3){let e=Math.floor(Math.log10(a));let m=Number((x/Math.pow(10,e)).toPrecision(3));if(Math.abs(m)>=10){m=Number((m/10).toPrecision(3));e++}return `${m}×10${sup(e)}`}
  return String(Number(x.toPrecision(3)));
};
// 数値の答え＋まちがい候補 → {a,d} （単位つき・重複なし）
function mkNum(ans,wrongs,unit=''){
  const s=x=>f3(x)+unit;
  const A=s(ans);const seen=new Set([A]);const d=[];
  const add=x=>{if(!isFinite(x)||x<=0&&ans>0)return;const t=s(x);if(!seen.has(t)){seen.add(t);d.push(t)}};
  wrongs.forEach(add);
  [10,.1,2,.5,3,1/3,1.5].forEach(k=>{if(d.length<3)add(ans*k)});
  return {a:A,d:d.slice(0,3)};
}
const AM={H:1.0,C:12,N:14,O:16,Na:23,Mg:24,Al:27,S:32,Cl:35.5,K:39,Ca:40,Fe:56,Cu:64,Zn:65};
const amText=els=>'（'+els.map(e=>`${e}=${AM[e]}`).join('，')+'）';

const CALC=[];
const G=(id,subj,unit,name,fn)=>CALC.push({id,subj,unit,name,fn});

/* ---------- 化学基礎 ---------- */
const CMP=[['H₂O',[['H',2],['O',1]]],['CO₂',[['C',1],['O',2]]],['NH₃',[['N',1],['H',3]]],['CH₄',[['C',1],['H',4]]],['NaCl',[['Na',1],['Cl',1]]],['CaCO₃',[['Ca',1],['C',1],['O',3]]],['H₂SO₄',[['H',2],['S',1],['O',4]]],['Ca(OH)₂',[['Ca',1],['O',2],['H',2]]],['Al₂O₃',[['Al',2],['O',3]]],['MgCl₂',[['Mg',1],['Cl',2]]],['Na₂CO₃',[['Na',2],['C',1],['O',3]]],['(NH₄)₂SO₄',[['N',2],['H',8],['S',1],['O',4]]],['Fe₂O₃',[['Fe',2],['O',3]]],['Al₂(SO₄)₃',[['Al',2],['S',3],['O',12]]],['Ca(NO₃)₂',[['Ca',1],['N',2],['O',6]]]];
const molM=c=>c[1].reduce((s,[e,n])=>s+AM[e]*n,0);
G('c1','kiso','物質量と化学反応式','分子量・式量',()=>{
  const c=pick(CMP),M=molM(c);const els=[...new Set(c[1].map(x=>x[0]))];
  const once=els.reduce((s,e)=>s+AM[e],0);
  const r=mkNum(M,[once,M+AM[els[0]],M-AM[els[els.length-1]]]);
  return {p:`${c[0]} の分子量（または式量）はいくらか。${amText(els)}`,...r,why:`各原子の原子量×個数 の和。${c[1].map(([e,n])=>`${e} ${AM[e]}×${n}`).join(' ＋ ')} ＝ <b>${f3(M)}</b>`};
});
G('c2','kiso','物質量と化学反応式','質量→物質量',()=>{
  const c=pick(CMP.slice(0,12)),M=molM(c),k=pick([0.5,2,3,4,0.25,5]);const m=M*k;
  const r=mkNum(k,[m*M,1/k,k*2],' mol');
  return {p:`${c[0]} ${f3(m)} g は何 mol か。（モル質量 ${f3(M)} g/mol）`,...r,why:`物質量 ＝ 質量 ÷ モル質量 ＝ ${f3(m)} ÷ ${f3(M)} ＝ <b>${f3(k)} mol</b>`};
});
G('c3','kiso','物質量と化学反応式','物質量→粒子数',()=>{
  const n=pick([0.5,2,3,0.10,0.25,5]);const N=n*6.0e23;
  const r=mkNum(N,[n*6.0e22,n*6.0e24,n/6.0e23],' 個');
  return {p:`${n} mol の分子の数は何個か。（アボガドロ定数 6.0×10²³/mol）`,...r,why:`粒子数 ＝ 物質量 × 6.0×10²³ ＝ ${n} × 6.0×10²³ ＝ <b>${f3(N)} 個</b>`};
});
G('c4','kiso','物質量と化学反応式','気体の体積と物質量',()=>{
  if(Math.random()<.5){const n=pick([0.5,2,3,0.25,0.10]);const V=22.4*n;
    const r=mkNum(V,[n/22.4,n*24.5,V*10],' L');
    return {p:`標準状態で、気体 ${n} mol の体積は何 L か。`,...r,why:`標準状態の気体 1 mol は 22.4 L。${n} × 22.4 ＝ <b>${f3(V)} L</b>`};}
  const V=pick([11.2,44.8,5.6,67.2,2.24]);const n=V/22.4;
  const r=mkNum(n,[V*22.4,22.4/V,n*2],' mol');
  return {p:`標準状態で、気体 ${V} L は何 mol か。`,...r,why:`物質量 ＝ 体積 ÷ 22.4 ＝ ${V} ÷ 22.4 ＝ <b>${f3(n)} mol</b>`};
});
G('c5','kiso','物質量と化学反応式','質量と気体の体積',()=>{
  const g=pick([['O₂',32],['N₂',28],['CO₂',44],['CH₄',16],['NH₃',17],['H₂',2.0]]);
  if(Math.random()<.5){const k=pick([0.5,2,3,0.25]);const m=g[1]*k;const V=22.4*k;
    const r=mkNum(V,[m*22.4,m/22.4,V*g[1]/10],' L');
    return {p:`標準状態で、${g[0]} ${f3(m)} g の体積は何 L か。（モル質量 ${g[1]} g/mol）`,...r,why:`物質量 ${f3(m)}÷${g[1]} ＝ ${f3(k)} mol。体積 ＝ ${f3(k)} × 22.4 ＝ <b>${f3(V)} L</b>`};}
  const k=pick([0.5,2,3,0.25]);const V=22.4*k;const m=g[1]*k;
  const r=mkNum(m,[V*g[1],V/g[1],m*22.4],' g');
  return {p:`標準状態で ${f3(V)} L の ${g[0]} の質量は何 g か。（モル質量 ${g[1]} g/mol）`,...r,why:`物質量 ${f3(V)}÷22.4 ＝ ${f3(k)} mol。質量 ＝ ${f3(k)} × ${g[1]} ＝ <b>${f3(m)} g</b>`};
});
G('c6','kiso','物質量と化学反応式','モル濃度',()=>{
  const s=pick([['NaOH',40],['NaCl',58.5],['C₆H₁₂O₆（グルコース）',180],['H₂SO₄',98],['Na₂CO₃',106]]);
  const n=pick([0.10,0.20,0.50,1.0,2.0]),V=pick([100,200,250,500]);const m=s[1]*n;const c=n/(V/1000);
  const r=mkNum(c,[n/V,n*V/1000,c*2],' mol/L');
  return {p:`${s[0]} ${f3(m)} g を水に溶かして ${V} mL にした。モル濃度は何 mol/L か。（モル質量 ${s[1]} g/mol）`,...r,why:`物質量 ${f3(m)}÷${s[1]} ＝ ${f3(n)} mol。モル濃度 ＝ 物質量 ÷ 体積(L) ＝ ${f3(n)} ÷ ${V/1000} ＝ <b>${f3(c)} mol/L</b>`};
});
G('c7','kiso','物質量と化学反応式','質量パーセント濃度',()=>{
  const [w,x]=pick([[20,180],[25,75],[10,90],[30,120],[50,150],[5,95]]);const T=w+x;const P=w/T*100;
  const r=mkNum(P,[w/x*100,w/T,x/T*100],' %');
  return {p:`溶質 ${w} g を水 ${x} g に溶かした水溶液の質量パーセント濃度は何 % か。`,...r,why:`溶液の質量は ${w}＋${x}＝${T} g。濃度 ＝ ${w}÷${T}×100 ＝ <b>${f3(P)} %</b>（分母は溶液全体）`};
});
G('c8','kiso','物質量と化学反応式','密度と濃度の換算',()=>{
  const t=pick([['濃塩酸','HCl',36.5,36.5,1.2],['水酸化ナトリウム水溶液','NaOH',40,20,1.2],['濃硫酸','H₂SO₄',98,98,1.8],['濃硝酸','HNO₃',63,63,1.4],['希硫酸','H₂SO₄',98,49,1.4]]);
  const c=10*t[3]*t[4]/t[2];
  const r=mkNum(c,[c/10,c*10,t[3]*t[4]/t[2]*100/10/10]);
  return {p:`質量パーセント濃度 ${t[3]} %、密度 ${t[4]} g/cm³ の${t[0]}（${t[1]}、モル質量 ${t[2]} g/mol）のモル濃度は何 mol/L か。`,a:r.a+' mol/L',d:r.d.map(x=>x+' mol/L'),why:`溶液 1 L ＝ 1000 cm³ ＝ ${1000*t[4]} g。溶質 ${f3(1000*t[4]*t[3]/100)} g ÷ ${t[2]} ＝ <b>${f3(c)} mol/L</b>`};
});
G('c9','kiso','物質量と化学反応式','希釈',()=>{
  const C=pick([1.0,2.0,0.50,6.0]),V1=pick([10,20,50,25]),V2=pick([100,200,250,500]);if(V2<=V1)return CALC[8].fn();
  const c=C*V1/V2;const r=mkNum(c,[C*V2/V1,C*V1,C/V1*V2/100]);
  return {p:`${C} mol/L の水溶液 ${V1} mL に水を加えて全体を ${V2} mL にした。濃度は何 mol/L か。`,a:r.a+' mol/L',d:r.d.map(x=>x+' mol/L'),why:`溶質の物質量は変わらない。${C}×${V1} ＝ c×${V2} より c ＝ <b>${f3(c)} mol/L</b>`};
});
const RXN=[['2H₂ ＋ O₂ → 2H₂O','H₂',2.0,2,'H₂O',18,2,0],['CH₄ ＋ 2O₂ → CO₂ ＋ 2H₂O','CH₄',16,1,'CO₂',44,1,1],['2Mg ＋ O₂ → 2MgO','Mg',24,2,'O₂',32,1,1],['C₃H₈ ＋ 5O₂ → 3CO₂ ＋ 4H₂O','C₃H₈',44,1,'CO₂',44,3,1],['Zn ＋ 2HCl → ZnCl₂ ＋ H₂','Zn',65,1,'H₂',2.0,1,1],['CaCO₃ ＋ 2HCl → CaCl₂ ＋ H₂O ＋ CO₂','CaCO₃',100,1,'CO₂',44,1,1],['N₂ ＋ 3H₂ → 2NH₃','N₂',28,1,'NH₃',17,2,1],['2Al ＋ 6HCl → 2AlCl₃ ＋ 3H₂','Al',27,2,'H₂',2.0,3,1]];
G('c10','kiso','物質量と化学反応式','反応量の計算',()=>{
  const x=pick(RXN);const nA=pick([0.50,1.0,2.0,0.25])*x[3];const mA=nA*x[2];const nB=nA*x[6]/x[3];
  if(x[7]&&Math.random()<.5){const V=nB*22.4;const r=mkNum(V,[nA*22.4,nB*x[5],V*x[6]/x[3]]);
    return {p:`${x[0]}\nの反応で、${x[1]} ${f3(mA)} g が完全に反応したとき、生じる ${x[4]} は標準状態で何 L か。（${x[1]}=${x[2]}）`,...r,a:r.a+' L',d:r.d.map(t=>t+' L'),why:`${x[1]} ${f3(nA)} mol。係数比より ${x[4]} は ${f3(nB)} mol。体積 ${f3(nB)}×22.4 ＝ <b>${f3(V)} L</b>`};}
  const mB=nB*x[5];const r=mkNum(mB,[nA*x[5],mA*x[6]/x[3],mA*x[5]/x[2]]);
  return {p:`${x[0]}\nの反応で、${x[1]} ${f3(mA)} g が完全に反応したとき、生じる ${x[4]} は何 g か。（${x[1]}=${x[2]}，${x[4]}=${x[5]}）`,a:r.a+' g',d:r.d.map(t=>t+' g'),why:`${x[1]} ${f3(mA)}÷${x[2]} ＝ ${f3(nA)} mol。係数比（${x[3]}：${x[6]}）より ${x[4]} は ${f3(nB)} mol。質量 ${f3(nB)}×${x[5]} ＝ <b>${f3(mB)} g</b>`};
});
G('c11','kiso','酸と塩基の反応','pHの計算',()=>{
  const t=rnd(0,4);const n=rnd(1,4);let p,a,why;
  if(t===0){p=`1.0×10${sup(-n)} mol/L の塩酸の pH はいくらか。`;a=n;why=`HCl は 1 価の強酸で完全電離。[H⁺]＝1.0×10${sup(-n)} より pH ＝ <b>${n}</b>`}
  else if(t===1){const m=rnd(2,4);p=`5.0×10${sup(-m-1)} mol/L の硫酸の pH はいくらか。（完全に電離するとする）`;a=m;why=`H₂SO₄ は 2 価。[H⁺]＝2×5.0×10${sup(-m-1)}＝1.0×10${sup(-m)} より pH ＝ <b>${m}</b>`}
  else if(t===2){const m=rnd(1,4);p=`1.0×10${sup(-m)} mol/L の水酸化ナトリウム水溶液の pH はいくらか。（25℃、水のイオン積 1.0×10⁻¹⁴）`;a=14-m;why=`[OH⁻]＝1.0×10${sup(-m)} より pOH＝${m}。pH ＝ 14−${m} ＝ <b>${14-m}</b>`}
  else if(t===3){const q=rnd(1,3),k=rnd(1,3);p=`pH ${q} の強酸の水溶液を水で ${'10'+(k>1?sup(k):'')} 倍にうすめた。pH はいくらか。`;a=q+k;why=`10${k>1?sup(k):''}倍にうすめると [H⁺] は 1/10${k>1?sup(k):''}。pH は ${k} 大きくなり <b>${q+k}</b>`}
  else{const m=rnd(2,4);p=`5.0×10${sup(-m-1)} mol/L の水酸化バリウム水溶液の pH はいくらか。（25℃）`;a=14-m;why=`Ba(OH)₂ は 2 価。[OH⁻]＝1.0×10${sup(-m)} より pH ＝ 14−${m} ＝ <b>${14-m}</b>`}
  const d=[];[a+1,a-1,14-a,a+2,a-2].forEach(x=>{if(x>=0&&x<=14&&x!==a&&!d.includes(x)&&d.length<3)d.push(x)});
  return {p,a:String(a),d:d.map(String),why};
});
G('c12','kiso','酸と塩基の反応','中和滴定',()=>{
  const A=pick([['塩酸',1],['硫酸',2],['酢酸',1]]),B=pick([['水酸化ナトリウム水溶液',1],['水酸化バリウム水溶液',2]]);
  const ca=pick([0.10,0.20,0.050]),Va=pick([10,20,25]);const Vb=pick([10,20,25,50]);const cb=A[1]*ca*Va/(B[1]*Vb);
  const r=mkNum(cb,[ca*Va/Vb,ca*Va*B[1]/Vb/A[1]*A[1],cb*2]);
  return {p:`${ca} mol/L の${A[0]} ${Va} mL を中和するのに、濃度不明の${B[0]}が ${Vb} mL 必要だった。この水溶液の濃度は何 mol/L か。`,a:r.a+' mol/L',d:r.d.map(x=>x+' mol/L'),why:`中和の条件：酸の価数×物質量 ＝ 塩基の価数×物質量。${A[1]}×${ca}×${Va} ＝ ${B[1]}×c×${Vb} より c ＝ <b>${f3(cb)} mol/L</b>`};
});
const OXN=[['Mn','KMnO₄',7],['Cr','K₂Cr₂O₇',6],['S','H₂SO₄',6],['S','SO₂',4],['N','HNO₃',5],['N','NH₃',-3],['N','NO₂',4],['Cl','HClO₄',7],['Cl','HClO',1],['C','CO₂',4],['C','CH₄',-4],['Mn','MnO₂',4],['S','H₂S',-2],['O','H₂O₂',-1],['Fe','Fe₂O₃',3],['Cr','CrO₄²⁻',6],['S','SO₄²⁻',6],['N','NH₄⁺',-3],['P','H₃PO₄',5],['I','KIO₃',5]];
const sgn=n=>n>0?'+'+n:n<0?'−'+(-n):'0';
G('c13','kiso','酸化還元反応','酸化数',()=>{
  const t=pick(OXN);const d=[];[t[2]*-1,t[2]-1,t[2]+1,t[2]-2,t[2]+2,0].forEach(x=>{if(x!==t[2]&&!d.includes(x)&&d.length<3)d.push(x)});
  return {p:`${t[1]} 中の ${t[0]} の酸化数はいくらか。`,a:sgn(t[2]),d:d.map(sgn),why:`単体は0、化合物中の H は＋1、O は−2（過酸化物は−1）、全体の和は化合物なら0、イオンならその電荷。これから ${t[0]} は <b>${sgn(t[2])}</b>`};
});
G('c14','chem','電池・電気分解','酸化還元滴定',()=>{
  const R=pick([['シュウ酸 (COOH)₂',2],['過酸化水素 H₂O₂',2],['硫酸鉄(II) FeSO₄',1]]);
  const c1=pick([0.020,0.040,0.010]),V1=pick([10,20]),c2=pick([0.050,0.10,0.20,0.25]);const V=5*c1*V1/(R[1]*c2);
  const r=mkNum(V,[c1*V1/(c2),5*c1*V1/c2,R[1]*c1*V1/(5*c2)],' mL');
  return {p:`${c1} mol/L の過マンガン酸カリウム水溶液（硫酸酸性）${V1} mL と過不足なく反応する、${c2} mol/L の${R[0]}水溶液は何 mL か。（MnO₄⁻ は 5 個の電子を受け取り、${R[0].split(' ')[0]}は電子を ${R[1]} 個放出する）`,...r,why:`受け取る電子の物質量 ＝ 放出する電子の物質量。5×${c1}×${V1} ＝ ${R[1]}×${c2}×V より V ＝ <b>${f3(V)} mL</b>`};
});

/* ---------- 化学 ---------- */
G('d1','chem','気体','ボイルの法則',()=>{
  const P1=pick([1.0,2.0,4.0]),V1=pick([2.0,3.0,6.0,10]),P2=pick([0.50,1.0,2.0,4.0,5.0]);if(P1===P2)return CALC[14].fn();
  const V2=P1*V1/P2;const r=mkNum(V2,[P2*V1/P1,V1*P1*P2,V1+P1-P2]);
  return {p:`温度一定で、${P1}×10⁵ Pa、${V1} L の気体を ${P2}×10⁵ Pa にしたとき、体積は何 L か。`,a:r.a+' L',d:r.d.map(x=>x+' L'),why:`ボイルの法則 P₁V₁＝P₂V₂ より V₂ ＝ ${P1}×${V1}÷${P2} ＝ <b>${f3(V2)} L</b>`};
});
G('d2','chem','気体','シャルルの法則',()=>{
  const V1=pick([2.0,3.0,6.0,10]);const [t1,t2]=pick([[27,127],[27,327],[27,-73],[127,527],[-23,227]]);const T1=t1+273,T2=t2+273;const V2=V1*T2/T1;
  const r=mkNum(V2,[V1*t2/t1,V1*T1/T2,V1*(T2-T1)/T1+V1*2]);
  if(t1<=0||t2<=0){return CALC[15].fn()}
  return {p:`圧力一定で、${t1}℃、${V1} L の気体を ${t2}℃ にしたとき、体積は何 L か。`,a:r.a+' L',d:r.d.map(x=>x+' L'),why:`絶対温度に直す：${T1} K → ${T2} K。V₁/T₁＝V₂/T₂ より V₂ ＝ ${V1}×${T2}÷${T1} ＝ <b>${f3(V2)} L</b>`};
});
G('d3','chem','気体','気体の状態方程式',()=>{
  const n=pick([1.0,2.0,3.0]),T=pick([300,400,500]),P=pick([1.0e5,5.0e4]);const V=n*8.3e3*T/P;
  if(Math.random()<.5){const r=mkNum(V,[V*1000,V/1000,V*T/273]);
    return {p:`${n} mol の理想気体が ${T} K、${f3(P)} Pa のとき、体積は何 L か。（気体定数 R＝8.3×10³ Pa·L/(K·mol)）`,a:r.a+' L',d:r.d.map(x=>x+' L'),why:`PV＝nRT より V ＝ nRT/P ＝ ${n}×8.3×10³×${T}÷${f3(P)} ＝ <b>${f3(V)} L</b>`};}
  const r=mkNum(n,[n*1000,n/1000,n*2]);
  return {p:`${T} K、${f3(P)} Pa で ${f3(V)} L の理想気体は何 mol か。（気体定数 R＝8.3×10³ Pa·L/(K·mol)）`,a:r.a+' mol',d:r.d.map(x=>x+' mol'),why:`PV＝nRT より n ＝ PV/(RT) ＝ ${f3(P)}×${f3(V)}÷(8.3×10³×${T}) ＝ <b>${f3(n)} mol</b>`};
});
G('d4','chem','気体','混合気体の分圧',()=>{
  const [a,b]=pick([[1,3],[2,3],[1,1],[3,1],[2,8],[1,4]]);const P=pick([1.0,2.0,5.0,4.0]);const PA=P*a/(a+b);
  const r=mkNum(PA,[P*b/(a+b),P*a/b,P/2]);
  return {p:`気体A ${a} mol と気体B ${b} mol を混合した全圧 ${P}×10⁵ Pa の混合気体がある。気体Aの分圧は何 ×10⁵ Pa か。`,a:r.a+'×10⁵ Pa',d:r.d.map(x=>x+'×10⁵ Pa'),why:`分圧 ＝ 全圧 × モル分率 ＝ ${P}×${a}/${a+b} ＝ <b>${f3(PA)}×10⁵ Pa</b>`};
});
G('d5','chem','溶液','溶解度と析出量',()=>{
  const [s1,s2]=pick([[60,30],[80,40],[100,60],[40,20],[90,50]]);const k=pick([1,2,3]);const w=(100+s1)*k;const x=k*(s1-s2);
  const r=mkNum(x,[(s1-s2),w*(s1-s2)/100,w-s2]);
  return {p:`高温で溶解度が ${s1}（水100 gに溶ける g 数）、低温で ${s2} の固体がある。高温での飽和水溶液 ${w} g を低温に冷やすと、何 g の結晶が析出するか。`,a:r.a+' g',d:r.d.map(t=>t+' g'),why:`高温の飽和溶液 ${100+s1} g（水100g＋溶質${s1}g）あたり、析出量は ${s1}−${s2}＝${s1-s2} g。${w}g では ${k} 倍で <b>${f3(x)} g</b>`};
});
G('d6','chem','溶液','凝固点降下',()=>{
  const m=pick([18,36,9,45]),W=pick([100,200,500]);const mol=m/180/(W/1000);const dt=1.85*mol;
  const r=mkNum(dt,[1.85*m/180,1.85*m/W,1.85*mol*2]);
  return {p:`水 ${W} g にグルコース C₆H₁₂O₆（モル質量 180 g/mol）${m} g を溶かした溶液の凝固点降下は何 K か。（水のモル凝固点降下 1.85 K·kg/mol）`,a:r.a+' K',d:r.d.map(x=>x+' K'),why:`質量モル濃度 ＝ (${m}÷180)÷(${W}/1000) ＝ ${f3(mol)} mol/kg。Δt ＝ 1.85×${f3(mol)} ＝ <b>${f3(dt)} K</b>`};
});
G('d7','chem','溶液','浸透圧',()=>{
  const c=pick([0.10,0.20,0.050,0.30]),T=pick([300,290,310]);const P=c*8.3e3*T;
  const r=mkNum(P,[P/1000,P*1000,c*T*8.3]);
  return {p:`非電解質の水溶液 ${c} mol/L の、${T} K での浸透圧は何 Pa か。（R＝8.3×10³ Pa·L/(K·mol)）`,a:r.a+' Pa',d:r.d.map(x=>x+' Pa'),why:`ファントホッフの法則 Π＝cRT ＝ ${c}×8.3×10³×${T} ＝ <b>${f3(P)} Pa</b>`};
});
G('d8','chem','熱とエネルギー','ヘスの法則',()=>{
  if(Math.random()<.5){const A=rnd(390,400),B=rnd(280,290);const x=A-B;
    const r=mkNum(x,[A+B,B-A,A*2-B]);
    return {p:`C(黒鉛) ＋ O₂ → CO₂　ΔH＝−${A} kJ\nCO ＋ ½O₂ → CO₂　ΔH＝−${B} kJ\nこのとき C(黒鉛) ＋ ½O₂ → CO の反応熱 ΔH は何 kJ か。`,a:'−'+r.a+' kJ',d:r.d.map(t=>(t.startsWith('-')?t:'−'+t)+' kJ').map(s=>s.replace('--','−')),why:`（第1式）−（第2式）：ΔH ＝ −${A} −(−${B}) ＝ <b>−${x} kJ</b>`};}
  const x=rnd(70,90),y=rnd(390,400),z=rnd(280,290);const H=-y-2*z+x;
  const fm=v=>(v<0?'−'+(-v):'＋'+v)+' kJ';const ans=fm(H);const ws=[-y-2*z-x,-y-z+x,y+2*z-x,y+2*z+x].map(fm);
  return {p:`標準生成エンタルピー（kJ/mol）は CH₄(気) −${x}、CO₂(気) −${y}、H₂O(液) −${z} である。\nCH₄ ＋ 2O₂ → CO₂ ＋ 2H₂O(液) のエンタルピー変化 ΔH は何 kJ か。`,a:ans,d:ws.filter(w=>w!==ans).slice(0,3),why:`ΔH ＝（生成物の生成エンタルピーの和）−（反応物の生成エンタルピーの和）＝ {(−${y})＋2×(−${z})} − (−${x}) ＝ <b>${fm(H).replace('＋','+')}</b>（単体 O₂ は 0）`.replace('{','(').replace('}',')')};
});
G('d9','chem','熱とエネルギー','中和熱・熱量',()=>{
  const dT=pick([3.0,5.0,6.5,4.0,7.0]);const q=4.2*100*dT/1000;const n=0.050;const Hn=q/n;
  const r=mkNum(Hn,[q,Hn/10,Hn*2]);
  return {p:`1.0 mol/L の塩酸 50 mL と 1.0 mol/L の水酸化ナトリウム水溶液 50 mL を混合すると、溶液の温度が ${dT} K 上昇した。水溶液 1 g の温度を 1 K 上げるのに 4.2 J 必要とし、溶液は 100 g、熱の損失はないとすると、中和熱は 1 mol あたり何 kJ か。`,a:r.a+' kJ/mol',d:r.d.map(x=>x+' kJ/mol'),why:`発生した熱量 ＝ 4.2×100×${dT} ＝ ${f3(q*1000)} J ＝ ${f3(q)} kJ。生じた水は ${n} mol なので ${f3(q)}÷${n} ＝ <b>${f3(Hn)} kJ/mol</b>`};
});
G('d10','chem','反応速度・平衡','反応速度',()=>{
  if(Math.random()<.5){const x=pick([1.0,0.80,0.60,0.50]);const dc=pick([0.20,0.10,0.30]);if(x-dc<=0)return CALC.find(g=>g.id==='d10').fn();const t=pick([10,20,50,100]);const v=dc/t;
    const r=mkNum(v,[dc*t,v*10,x/t]);
    return {p:`ある反応物の濃度が、${t} 秒間で ${x} mol/L から ${f3(x-dc)} mol/L に減少した。この間の平均の反応速度は何 mol/(L·s) か。`,a:r.a+' mol/(L·s)',d:r.d.map(s=>s+' mol/(L·s)'),why:`平均の反応速度 ＝ 濃度の変化量 ÷ 時間 ＝ ${f3(dc)}÷${t} ＝ <b>${f3(v)} mol/(L·s)</b>`};}
  const [i,j]=pick([[1,1],[1,2],[2,1]]);const a=rnd(2,3),b=rnd(2,3);const ans=Math.pow(a,i)*Math.pow(b,j);
  const r=mkNum(ans,[a*b,a+b,Math.pow(a*b,2)],' 倍');
  return {p:`反応速度式が v＝k[A]${i>1?'²':''}[B]${j>1?'²':''} で表される反応で、[A] を ${a} 倍、[B] を ${b} 倍にすると、反応速度は何倍になるか。`,...r,why:`v は [A]${i>1?'²':''} と [B]${j>1?'²':''} に比例。${a}${i>1?'²':''}×${b}${j>1?'²':''} ＝ <b>${ans} 倍</b>`};
});
G('d11','chem','反応速度・平衡','平衡定数',()=>{
  if(Math.random()<.5){const [h,iod,hi]=pick([[0.20,0.20,0.40],[0.10,0.40,0.40],[0.50,0.50,1.0],[0.10,0.10,0.30],[0.25,0.20,0.50]]);const K=hi*hi/(h*iod);
    const r=mkNum(K,[hi/(h*iod),hi*hi*h*iod,(h*iod)/(hi*hi)]);
    return {p:`H₂ ＋ I₂ ⇌ 2HI の平衡で、[H₂]＝${h} mol/L、[I₂]＝${iod} mol/L、[HI]＝${hi} mol/L であった。この温度での平衡定数 K はいくらか。`,...r,why:`K ＝ [HI]²/([H₂][I₂]) ＝ ${hi}²÷(${h}×${iod}) ＝ <b>${f3(K)}</b>`};}
  const [a,b]=pick([[0.20,0.40],[0.10,0.20],[0.50,1.0],[0.25,0.50]]);const K=b*b/a;
  const r=mkNum(K,[b/a,b*b*a,b*2/a]);
  return {p:`N₂O₄ ⇌ 2NO₂ の平衡で、[N₂O₄]＝${a} mol/L、[NO₂]＝${b} mol/L であった。平衡定数 K（mol/L）はいくらか。`,a:r.a+' mol/L',d:r.d.map(x=>x+' mol/L'),why:`K ＝ [NO₂]²/[N₂O₄] ＝ ${b}²÷${a} ＝ <b>${f3(K)} mol/L</b>（係数は指数になる）`};
});
G('d12','chem','反応速度・平衡','電離平衡と pH',()=>{
  const [c,al]=pick([[0.10,0.010],[0.20,0.010],[0.050,0.020],[0.10,0.020],[1.0,0.010]]);const H=c*al;const Ka=c*al*al;const pH=-Math.log10(H);
  if(Math.random()<.5){const r=mkNum(H,[c,H*10,al]);return {p:`${c} mol/L の弱酸（電離度 ${al}）の水溶液中の [H⁺] は何 mol/L か。`,a:r.a+' mol/L',d:r.d.map(x=>x+' mol/L'),why:`[H⁺] ＝ c×α ＝ ${c}×${al} ＝ <b>${f3(H)} mol/L</b>`};}
  const r=mkNum(Ka,[c*al,c*al*al*10,al*al]);
  return {p:`${c} mol/L の弱酸 HA の電離度が ${al} のとき、電離定数 Kₐ は何 mol/L か。（α は 1 に比べて十分小さいとする）`,a:r.a+' mol/L',d:r.d.map(x=>x+' mol/L'),why:`Kₐ ＝ cα² ＝ ${c}×${al}² ＝ <b>${f3(Ka)} mol/L</b>`};
});
G('d13','chem','電池・電気分解','電気分解の計算',()=>{
  const I=pick([1.0,2.0,5.0]),t=pick([965*10,965*20,965*50].filter(x=>I*x/9.65e4>=0.05)||[9650]);const q=I*t;const e=q/9.65e4;
  const m=pick([['銅(II)イオン水溶液','Cu²⁺ ＋ 2e⁻ → Cu',64,2,'銅','Cu'],['硝酸銀水溶液','Ag⁺ ＋ e⁻ → Ag',108,1,'銀','Ag']]);
  const mass=e/m[3]*m[2];const r=mkNum(mass,[e*m[2],e/m[3],mass*m[3]]);
  return {p:`${m[0]}を、${I} A の電流で ${t} 秒間電気分解した。陰極に析出する${m[4]}は何 g か。（${m[5]}=${m[2]}、ファラデー定数 9.65×10⁴ C/mol）`,a:r.a+' g',d:r.d.map(x=>x+' g'),why:`電気量 ${I}×${t} ＝ ${f3(q)} C。電子 ${f3(q)}÷9.65×10⁴ ＝ ${f3(e)} mol。${m[1]} より ${m[5]} は ${f3(e/m[3])} mol。質量 ＝ <b>${f3(mass)} g</b>`};
});
