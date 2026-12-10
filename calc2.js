/* ===== 化学 計算問題の追加（第2版）。calc.js の後に読み込む ===== */
const mkStr=(a,cands,fill=[])=>{const seen=new Set([a]);const d=[];[...cands,...fill].forEach(x=>{if(x!=null&&d.length<3&&!seen.has(x)){seen.add(x);d.push(x)}});return {a,d}};
const sg=x=>(x<0?'−':'＋')+f3(Math.abs(x));
const sb=n=>n===1?'':String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join('');
const fm=(c,h,o)=>'C'+sb(c)+'H'+sb(h)+(o>0?'O'+sb(o):'');
const NA='6.0×10²³';
const ints=(ans,cands,unit='')=>{const fill=[ans+1,ans-1,ans+2,ans-2,ans+3].filter(x=>x>0);return mkStr(ans+unit,cands.filter(x=>x>0).map(x=>f3(x)+unit),fill.map(x=>x+unit))};
const withU=(r,u)=>({a:r.a+u,d:r.d.map(x=>x+u)});

/* ---------- 化学：熱 ---------- */
G('d14','chem','熱とエネルギー','結合エネルギーと反応熱',()=>{
  const X=pick([['Cl₂','HCl'],['Br₂','HBr'],['I₂','HI']]);
  const a=436,b=rnd(15,25)*10,c=rnd(28,44)*10;const dH=a+b-2*c;
  const r=mkStr(sg(dH)+' kJ',[sg(-dH)+' kJ',sg(a+b-c)+' kJ',sg(a+b+2*c)+' kJ'],[sg(dH+10)+' kJ',sg(dH-10)+' kJ']);
  return {p:`結合エネルギー（kJ/mol）は、H−H が ${a}、${X[0].slice(0,-1)}−${X[0].slice(0,-1)} が ${b}、H−${X[0].slice(0,-1)} が ${c} である。H₂ ＋ ${X[0]} → 2${X[1]} の反応熱 ΔH は何 kJ か。（符号に注意）`,...r,why:`ΔH ＝（切る結合の和）−（つくる結合の和）＝ (${a}＋${b}) − 2×${c} ＝ <b>${sg(dH)} kJ</b>。${dH<0?'負なので発熱反応。':'正なので吸熱反応。'}`};
});
const RXN2=[
 ['CH₄ ＋ 2O₂ → CO₂ ＋ 2H₂O（液）','CH₄ −75、CO₂ −394、H₂O（液）−286',[[-75,1]],[[-394,1],[-286,2]]],
 ['C₂H₄ ＋ 3O₂ → 2CO₂ ＋ 2H₂O（液）','C₂H₄ ＋52、CO₂ −394、H₂O（液）−286',[[52,1]],[[-394,2],[-286,2]]],
 ['C₃H₈ ＋ 5O₂ → 3CO₂ ＋ 4H₂O（液）','C₃H₈ −104、CO₂ −394、H₂O（液）−286',[[-104,1]],[[-394,3],[-286,4]]],
 ['CaCO₃ → CaO ＋ CO₂','CaCO₃ −1207、CaO −635、CO₂ −394',[[-1207,1]],[[-635,1],[-394,1]]],
 ['N₂ ＋ 3H₂ → 2NH₃','NH₃ −46',[],[[-46,2]]],
 ['2C₂H₂ ＋ 5O₂ → 4CO₂ ＋ 2H₂O（液）','C₂H₂ ＋227、CO₂ −394、H₂O（液）−286',[[227,2]],[[-394,4],[-286,2]]]];
G('d15','chem','熱とエネルギー','生成熱から反応熱',()=>{
  const [eq,gv,re,pr]=pick(RXN2);const S=l=>l.reduce((s,[h,n])=>s+h*n,0);const dH=S(pr)-S(re);
  const r=mkStr(sg(dH)+' kJ',[sg(-dH)+' kJ',sg(S(pr.map(([h])=>[h,1]))-S(re.map(([h])=>[h,1])))+' kJ',sg(S(pr)+S(re))+' kJ'],[sg(dH+100)+' kJ',sg(dH-100)+' kJ']);
  return {p:`次の反応の反応熱 ΔH（kJ）を求めよ。単体の生成熱は 0 とし、生成熱（kJ/mol）は ${gv} とする。<br>${eq}`,...r,why:`ΔH ＝（生成物の生成熱の和）−（反応物の生成熱の和）＝ (${pr.map(([h,n])=>`(${h})×${n}`).join('＋')}) − ${re.length?'('+re.map(([h,n])=>`(${h})×${n}`).join('＋')+')':'0'} ＝ <b>${sg(dH)} kJ</b>`};
});
/* ---------- 化学：平衡・pH ---------- */
G('d17','chem','反応速度・平衡','平衡定数（量的関係）',()=>{
  const a=pick([1.0,2.0]),b=pick([1.0,2.0]),x=pick([0.4,0.5,0.6,0.8].filter(v=>v<Math.min(a,b)));const V=pick([1.0,2.0,4.0]);
  const Kc=(2*x)*(2*x)/((a-x)*(b-x));
  const r=mkNum(Kc,[2*x/((a-x)*(b-x)),x*x/((a-x)*(b-x)),Kc*V]);
  return {p:`容積 ${V} L の容器に H₂ ${a} mol と I₂ ${b} mol を入れて加熱したところ、平衡状態で HI が ${f3(2*x)} mol 生じた。H₂ ＋ I₂ ⇌ 2HI の平衡定数 K は、およそいくらか。（単位なし）`,...r,why:`平衡時の物質量は H₂ ${f3(a-x)} mol、I₂ ${f3(b-x)} mol、HI ${f3(2*x)} mol。この反応は気体の分子数が変わらないので、容積が消えて K ＝ (${f3(2*x)})²÷(${f3(a-x)}×${f3(b-x)}) ＝ <b>${f3(Kc)}</b>`};
});
G('d18','chem','反応速度・平衡','平衡定数（濃度）',()=>{
  const q=pick([0.10,0.20,0.40]),p=pick([0.050,0.10,0.20,0.40]);const K=q*q/p;
  if(Math.random()<.5){const r=mkNum(K,[q/p,q*q*p,q*q]);
    return {p:`N₂O₄ ⇌ 2NO₂ の平衡状態で、[N₂O₄] ＝ ${f3(p)} mol/L、[NO₂] ＝ ${f3(q)} mol/L であった。この温度での平衡定数 K は何 mol/L か。`,a:r.a+' mol/L',d:r.d.map(x=>x+' mol/L'),why:`K ＝ [NO₂]² ÷ [N₂O₄] ＝ ${f3(q)}²÷${f3(p)} ＝ <b>${f3(K)} mol/L</b>`};}
  const r=mkNum(q,[q*q,K*p,Math.sqrt(q)]);
  return {p:`N₂O₄ ⇌ 2NO₂ の平衡定数が、ある温度で ${f3(K)} mol/L である。平衡状態で [N₂O₄] ＝ ${f3(p)} mol/L のとき、[NO₂] は何 mol/L か。`,a:r.a+' mol/L',d:r.d.map(x=>x+' mol/L'),why:`K ＝ [NO₂]²÷[N₂O₄] より [NO₂]² ＝ ${f3(K)}×${f3(p)} ＝ ${f3(q*q)}。[NO₂] ＝ <b>${f3(q)} mol/L</b>`};
});
G('d19','chem','反応速度・平衡','強酸・強塩基の pH',()=>{
  const t=rnd(0,2);let p,ans,w;
  if(t===0){const c=pick([0.10,0.010]),k=pick([2,3]);const H=c/Math.pow(10,k);ans=Math.round(-Math.log10(H));
    p=`${c} mol/L の塩酸を、水で ${Math.pow(10,k)} 倍にうすめた。溶液の pH はいくらか。（電離度は 1）`;w=`[H⁺] ＝ ${c}÷${Math.pow(10,k)} ＝ ${f3(H)} mol/L より pH ＝ <b>${ans}</b>`;}
  else if(t===1){const c=pick([0.0050,0.050,0.00050]);const OH=2*c;ans=Math.round(14+Math.log10(OH));
    p=`${f3(c)} mol/L の水酸化バリウム Ba(OH)₂ 水溶液の pH はいくらか。（電離度は 1、水のイオン積 Kw＝1.0×10⁻¹⁴ (mol/L)²）`;w=`Ba(OH)₂ は 2 価の塩基なので [OH⁻] ＝ 2×${f3(c)} ＝ ${f3(OH)} mol/L。pOH ＝ ${14-ans} より pH ＝ <b>${ans}</b>`;}
  else{const c=pick([0.10,0.010,0.0010]);ans=Math.round(14+Math.log10(c));
    p=`${f3(c)} mol/L の水酸化ナトリウム水溶液の pH はいくらか。（水のイオン積 Kw＝1.0×10⁻¹⁴ (mol/L)²）`;w=`[OH⁻] ＝ ${f3(c)} mol/L より pOH ＝ ${14-ans}、pH ＝ <b>${ans}</b>`;}
  const r=ints(ans,[14-ans,ans+2,ans-2]);
  return {p,...r,why:w};
});
G('d20','chem','反応速度・平衡','中和滴定と pH',()=>{
  const v=pick([5,10,15,30,40]);const V1=20;let pH,w;
  if(v<V1){const H=0.10*(V1-v)/(V1+v);pH=-Math.log10(H);w=`HCl が過剰。[H⁺] ＝ 0.10×(${V1}−${v})÷(${V1}＋${v}) ＝ ${f3(H)} mol/L（体積は合計 ${V1+v} mL）。pH ＝ <b>${pH.toFixed(1)}</b>`;}
  else{const OH=0.10*(v-V1)/(V1+v);pH=14+Math.log10(OH);w=`NaOH が過剰。[OH⁻] ＝ 0.10×(${v}−${V1})÷(${V1}＋${v}) ＝ ${f3(OH)} mol/L。pOH ＝ ${(14-pH).toFixed(1)}、pH ＝ <b>${pH.toFixed(1)}</b>`;}
  const A=pH.toFixed(1);
  const naive=v<V1?-Math.log10(0.10*(V1-v)/V1):14+Math.log10(0.10*(v-V1)/V1);
  const r=mkStr(A,[naive.toFixed(1),'7.0',(14-pH).toFixed(1),'1.0','13.0'],[(pH+1).toFixed(1),(pH-1).toFixed(1)]);
  return {p:`0.10 mol/L の塩酸 ${V1} mL に、0.10 mol/L の水酸化ナトリウム水溶液を ${v} mL 加えた。混合溶液の pH はおよそいくらか。（log₁₀2＝0.30、log₁₀3＝0.48 などを用いてよい）`,...r,why:w};
});
/* ---------- 化学：溶液・固体 ---------- */
G('d21','chem','溶液','溶解度積',()=>{
  const Ksp=pick([1.0e-10,4.0e-10,9.0e-10,1.6e-9]);
  if(Math.random()<.5){const s=Math.sqrt(Ksp);const r=mkNum(s,[Ksp,s*s,Ksp/2],' mol/L');
    return {p:`難溶性の塩 AB（AB ⇌ A⁺ ＋ B⁻）の溶解度積が Ksp ＝ ${f3(Ksp)} (mol/L)² である。純水に溶ける AB の飽和溶液の濃度は何 mol/L か。`,...r,why:`[A⁺]＝[B⁻]＝s とおくと Ksp ＝ s² より s ＝ √${f3(Ksp)} ＝ <b>${f3(s)} mol/L</b>`};}
  const c=pick([0.10,0.010,0.20]);const s=Ksp/c;const r=mkNum(s,[Math.sqrt(Ksp),Ksp*c,Ksp/c/10],' mol/L');
  return {p:`溶解度積 Ksp ＝ ${f3(Ksp)} (mol/L)² の難溶性の塩 AB を、B⁻ を ${c} mol/L 含む水溶液に溶かした。飽和溶液中の A⁺ の濃度は何 mol/L か。（溶けた AB から生じる B⁻ は無視できるとする）`,...r,why:`Ksp ＝ [A⁺][B⁻] より [A⁺] ＝ ${f3(Ksp)}÷${c} ＝ <b>${f3(s)} mol/L</b>。共通イオン（B⁻）があるので、純水よりも溶けにくい。`};
});
G('d22','chem','溶液','沸点上昇',()=>{
  const S=pick([['塩化ナトリウム NaCl',58.5,2],['グルコース C₆H₁₂O₆',180,1],['塩化カルシウム CaCl₂',111,3],['尿素 CO(NH₂)₂',60,1]]);
  const n=pick([0.10,0.20,0.050]),W=pick([100,200,500]);const w=n*S[1];const m=n*S[2]/(W/1000);const dt=0.52*m;
  const r=mkNum(dt,[0.52*n/(W/1000),dt/S[2]*(S[2]>1?S[2]-1:2),dt*10]);
  return {p:`水 ${W} g に ${S[0]} を ${f3(w)} g 溶かした水溶液の沸点上昇度は何 K か。（水のモル沸点上昇 Kb＝0.52 K·kg/mol、電解質は完全に電離するとする）`,a:r.a+' K',d:r.d.map(x=>x+' K'),why:`溶質は ${f3(n)} mol。電離後の粒子は ${f3(n*S[2])} mol。質量モル濃度 ＝ ${f3(n*S[2])}÷${W/1000} kg ＝ ${f3(m)} mol/kg。Δt ＝ 0.52×${f3(m)} ＝ <b>${f3(dt)} K</b>`};
});
G('d23','chem','溶液','結晶格子と密度',()=>{
  const M=pick([['銅 Cu','面心立方格子',4,64,0.36],['アルミニウム Al','面心立方格子',4,27,0.40],['鉄 Fe','体心立方格子',2,56,0.29],['ナトリウム Na','体心立方格子',2,23,0.43]]);
  const a=M[4]*1e-7;const rho=M[2]*M[3]/(6.0e23*a*a*a);
  const r=mkNum(rho,[rho*M[2]/(M[2]===4?2:4),rho/M[2],rho*1000]);
  return {p:`${M[0]} は ${M[1]}で、単位格子の一辺の長さは ${M[4]} nm（1 nm＝10⁻⁷ cm）である。この金属の密度は何 g/cm³ か。（原子量 ${M[0].split(' ')[1]}＝${M[3]}、アボガドロ定数 ${NA} /mol）`,a:r.a+' g/cm³',d:r.d.map(x=>x+' g/cm³'),why:`単位格子中の原子数は ${M[2]} 個。質量 ＝ ${M[2]}×${M[3]}÷(${NA}) g。体積 ＝ (${M[4]}×10⁻⁷)³ cm³。密度 ＝ <b>${f3(rho)} g/cm³</b>`};
});
G('d26','chem','気体','気体反応の体積変化',()=>{
  const H=pick([['CH₄',1,4],['C₂H₄',2,4],['C₂H₆',2,6],['C₃H₈',3,8],['C₂H₂',2,2]]);
  const x=pick([10,20,30]);const need=x*(H[1]+H[2]/4);const y=need+pick([0,10,20,30]);
  const rest=y-need;const tot=x*H[1]+rest;
  const r=mkNum(tot,[x+y,rest,tot+x*H[2]/2],' mL');
  return {p:`同温・同圧で、${H[0]} ${x} mL と O₂ ${y} mL を混合して完全燃焼させ、もとの温度に戻した。残った気体の全体積は何 mL か。（生じた水は液体とし、その体積は無視する）`,...r,why:`${H[0]} 1 体積に O₂ ${f3(H[1]+H[2]/4)} 体積が必要。${x} mL の燃焼に O₂ ${f3(need)} mL を使い、CO₂ が ${x*H[1]} mL 生じる。残る O₂ は ${rest} mL。合計 ＝ <b>${tot} mL</b>`};
});
/* ---------- 化学：電池・電気分解 ---------- */
G('d24','chem','電池・電気分解','鉛蓄電池の質量変化',()=>{
  const e=pick([0.10,0.20,0.50,1.0]);const T=pick([['負極（Pb）の質量','増加',48],['正極（PbO₂）の質量','増加',32],['電解液中で消費される H₂SO₄ の質量','',98]]);
  const v=e*T[2];const r=mkNum(v,[e*T[2]*2,e*T[2]/2,e*(T[2]===98?96:98)]);
  const why=T[2]===48?`負極：Pb ＋ SO₄²⁻ → PbSO₄ ＋ 2e⁻。2 mol の e⁻ で Pb(207) が PbSO₄(303) に変わり 96 g 増加。e⁻ 1 mol あたり 48 g。${f3(e)}×48 ＝ <b>${f3(v)} g</b>`:T[2]===32?`正極：PbO₂ ＋ 4H⁺ ＋ SO₄²⁻ ＋ 2e⁻ → PbSO₄ ＋ 2H₂O。2 mol の e⁻ で PbO₂(239) が PbSO₄(303) に変わり 64 g 増加。e⁻ 1 mol あたり 32 g。${f3(e)}×32 ＝ <b>${f3(v)} g</b>`:`全体の反応 Pb ＋ PbO₂ ＋ 2H₂SO₄ → 2PbSO₄ ＋ 2H₂O より、e⁻ 2 mol で H₂SO₄ 2 mol を消費。e⁻ 1 mol で H₂SO₄ 1 mol（98 g）。${f3(e)}×98 ＝ <b>${f3(v)} g</b>`;
  return {p:`鉛蓄電池を放電したところ、${f3(e)} mol の電子が流れた。${T[0]}は何 g ${T[1]?T[1]+'する':''}か。（Pb＝207、S＝32、O＝16、H＝1.0）`,a:r.a+' g',d:r.d.map(x=>x+' g'),why};
});
G('d25','chem','電池・電気分解','ダニエル電池',()=>{
  const I=pick([0.50,1.0,2.0]),t=pick([1930,3860,9650]);const e=I*t/9.65e4;const Z=pick([['亜鉛板（負極）','溶けて減少する','Zn',65],['銅板（正極）','析出して増加する','Cu',64]]);
  const m=e/2*Z[3];const r=mkNum(m,[e*Z[3],e/2*Z[3]*2,m/2]);
  return {p:`ダニエル電池で ${I} A の電流を ${t} 秒間流した。${Z[0]}は何 g ${Z[1].includes('減')?'減少':'増加'}するか。（${Z[2]}＝${Z[3]}、ファラデー定数 9.65×10⁴ C/mol）`,a:r.a+' g',d:r.d.map(x=>x+' g'),why:`電子 ${I}×${t}÷9.65×10⁴ ＝ ${f3(e)} mol。${Z[2]} は 2 価なので、${Z[2]} ${f3(e/2)} mol の変化。質量 ＝ ${f3(e/2)}×${Z[3]} ＝ <b>${f3(m)} g</b>`};
});

/* ---------- 有機化合物 ---------- */
const OC=[[2,6,1],[3,8,1],[3,6,1],[2,4,2],[4,8,2],[6,12,6],[3,8,3],[6,6,0],[7,8,0],[6,6,1],[2,4,1],[4,10,1]];
G('o1','chem','有機化合物の基礎','元素分析と分子式',()=>{
  const [c,h,o]=pick(OC);const M=12*c+h+16*o;const w=0.10*M,co2=0.10*c*44,h2o=0.10*h/2*18;
  const g=(c0,h0,o0)=>(c0>0&&h0>0&&o0>=0)?fm(c0,h0,o0):null;
  const r=mkStr(fm(c,h,o),[g(c,h+2,o),g(c+1,h,o),g(c,h,o+1),g(c,h-2,o),g(c-1,h,o),g(c,h,o-1)]);
  return {p:`ある有機化合物 ${f3(w)} g を完全燃焼させたところ、CO₂ ${f3(co2)} g と H₂O ${f3(h2o)} g が生じた。この化合物の分子量が ${M} のとき、分子式はどれか。（H＝1.0、C＝12、O＝16）`,...r,why:`C ＝ ${f3(co2)}×12/44 ＝ ${f3(co2*12/44)} g、H ＝ ${f3(h2o)}×2.0/18 ＝ ${f3(h2o*2/18)} g、O ＝ ${f3(w)}−(${f3(co2*12/44)}＋${f3(h2o*2/18)}) ＝ ${f3(w-co2*12/44-h2o*2/18)} g。物質量の比 C：H：O ＝ ${c}：${h}：${o}。式量が分子量 ${M} と一致するので、分子式は <b>${fm(c,h,o)}</b>`};
});
G('o2','chem','有機化合物の基礎','付加する水素の量',()=>{
  const n=rnd(3,6),k=pick([1,2,3]);const m=2*n+2-2*k;const mol=pick([0.10,0.20,0.50]);const V=mol*k*22.4;
  const r=mkNum(V,[mol*22.4,V*2,mol*(k+1)*22.4],' L');
  return {p:`分子式 ${fm(n,m,0)} の鎖式炭化水素（不飽和度 ${k}）を ${mol} mol とり、触媒を用いてすべて飽和炭化水素にするには、標準状態で何 L の水素が必要か。（標準状態の気体 1 mol ＝ 22.4 L）`,...r,why:`${fm(n,m,0)} は飽和（C${sb(n)}H${sb(2*n+2)}）より H が ${2*k} 個少ない。1 mol につき H₂ が ${k} mol 付加する。${mol}×${k}×22.4 ＝ <b>${f3(V)} L</b>`};
});
const EST=[['酢酸エチル',88,'酢酸ナトリウム',82],['酢酸メチル',74,'酢酸ナトリウム',82],['ギ酸メチル',60,'ギ酸ナトリウム',68],['プロピオン酸メチル',88,'プロピオン酸ナトリウム',96],['ギ酸エチル',74,'ギ酸ナトリウム',68]];
G('o3','chem','脂肪族化合物','エステルのけん化',()=>{
  const E=pick(EST);const mol=pick([0.10,0.20,0.050]);const w=mol*E[1];
  if(Math.random()<.5){const v=mol*E[3];const r=mkNum(v,[w,mol*40,mol*E[3]*2]);
    return {p:`${E[0]} ${f3(w)} g（分子量 ${E[1]}）を水酸化ナトリウム水溶液で完全にけん化したとき、生じるカルボン酸のナトリウム塩（${E[2]}、式量 ${E[3]}）は何 g か。`,a:r.a+' g',d:r.d.map(x=>x+' g'),why:`エステル 1 mol から塩が 1 mol。エステルは ${f3(mol)} mol なので、${f3(mol)}×${E[3]} ＝ <b>${f3(v)} g</b>`};}
  const v=mol*40;const r=mkNum(v,[w,mol*E[3],mol*20]);
  return {p:`${E[0]} ${f3(w)} g（分子量 ${E[1]}）を完全にけん化するのに必要な水酸化ナトリウム NaOH（式量 40）は、少なくとも何 g か。`,a:r.a+' g',d:r.d.map(x=>x+' g'),why:`エステル 1 mol に NaOH が 1 mol 必要。${f3(mol)}×40 ＝ <b>${f3(v)} g</b>`};
});
const OIL=[['トリオレイン',884,3],['トリリノレイン',878,6],['トリステアリン',890,0],['トリパルミチン',806,0]];
G('o4','chem','脂肪族化合物','けん化価',()=>{
  const O=pick(OIL);const sv=3*56*1000/O[1];
  const r=mkNum(sv,[56*1000/O[1],3*40*1000/O[1],sv*3]);
  return {p:`油脂 1 g をけん化するのに必要な水酸化カリウムの質量（mg）をけん化価という。${O[0]}（分子量 ${O[1]}）のけん化価はいくらか。（KOH の式量 56）`,a:r.a,d:r.d,why:`油脂 1 mol に KOH が 3 mol 必要。1 g あたり (1/${O[1]})×3×56×1000 ＝ <b>${f3(sv)} mg</b>`};
});
G('o5','chem','脂肪族化合物','ヨウ素価',()=>{
  const O=pick(OIL.filter(x=>x[2]>0));const iv=O[2]*254/O[1]*100;
  const r=mkNum(iv,[iv/O[2],iv*3,O[2]*254/O[1]*1000/10*0.5]);
  return {p:`油脂 100 g に付加するヨウ素 I₂ の質量（g）をヨウ素価という。${O[0]}（分子量 ${O[1]}、C＝C を ${O[2]} 個もつ）のヨウ素価はいくらか。（I₂ の分子量 254）`,...r,why:`油脂 1 mol に I₂ が ${O[2]} mol 付加。100 g あたり (100/${O[1]})×${O[2]}×254 ＝ <b>${f3(iv)}</b>`};
});
const ALC=[['メタノール',32,1],['エタノール',46,1],['1-プロパノール',60,1],['1-ブタノール',74,1],['エチレングリコール',62,2]];
G('o9','chem','脂肪族化合物','アルコールとナトリウム',()=>{
  const A=pick(ALC);const mol=pick([0.10,0.20,0.050]);const w=mol*A[1];const V=mol*A[2]/2*22.4;
  const r=mkNum(V,[mol*22.4,V*2,V/2],' L');
  return {p:`${A[0]}（分子量 ${A[1]}、ヒドロキシ基 ${A[2]} 個）${f3(w)} g に十分な量のナトリウムを加えた。発生する水素は標準状態で何 L か。（標準状態の気体 1 mol ＝ 22.4 L）`,...r,why:`${A[0]} は ${f3(mol)} mol。−OH 1 個につき Na と反応して H₂ が 1/2 mol 発生するので、H₂ は ${f3(mol)}×${A[2]}×1/2 ＝ ${f3(mol*A[2]/2)} mol。体積は <b>${f3(V)} L</b>`};
});
G('o10','chem','脂肪族化合物','食酢の中和滴定',()=>{
  const v=pick([6.0,7.5,8.0,9.0,10.5,12.0]);const c=0.10*v;
  const r=mkNum(c,[c/10,0.10*v*2,c*10],' mol/L');
  return {p:`食酢 10.0 mL を水で正確に 10 倍にうすめ、その 10.0 mL を 0.10 mol/L の水酸化ナトリウム水溶液で滴定したところ、${v} mL で中和した。もとの食酢中の酢酸の濃度は何 mol/L か。（食酢中の酸は酢酸のみとする）`,...r,why:`うすめた液の濃度 ＝ 0.10×${v}÷10.0 ＝ ${f3(c/10)} mol/L。10 倍にうすめているので、もとの濃度は ${f3(c/10)}×10 ＝ <b>${f3(c)} mol/L</b>`};
});
G('o11','chem','脂肪族化合物','カーバイドとアセチレン',()=>{
  const mol=pick([0.10,0.050,0.20]);const w=mol*64;
  if(Math.random()<.5){const V=mol*22.4;const r=mkNum(V,[V*2,V/2,mol*44.8*2],' L');
    return {p:`炭化カルシウム CaC₂（式量 64）${f3(w)} g に十分な量の水を加えると、アセチレンが標準状態で何 L 発生するか。（CaC₂ ＋ 2H₂O → C₂H₂ ＋ Ca(OH)₂、標準状態の気体 1 mol ＝ 22.4 L）`,...r,why:`CaC₂ ${f3(mol)} mol から C₂H₂ が ${f3(mol)} mol。${f3(mol)}×22.4 ＝ <b>${f3(V)} L</b>`};}
  const m2=mol*74;const r=mkNum(m2,[w,mol*40,m2*2]);
  return {p:`炭化カルシウム CaC₂（式量 64）${f3(w)} g に十分な量の水を加えると、水酸化カルシウム Ca(OH)₂（式量 74）は何 g 生じるか。（CaC₂ ＋ 2H₂O → C₂H₂ ＋ Ca(OH)₂）`,a:r.a+' g',d:r.d.map(x=>x+' g'),why:`CaC₂ ${f3(mol)} mol から Ca(OH)₂ が ${f3(mol)} mol。${f3(mol)}×74 ＝ <b>${f3(m2)} g</b>`};
});
G('o12','chem','脂肪族化合物','炭化水素の燃焼',()=>{
  const H=pick([['CH₄',1,4],['C₂H₆',2,6],['C₂H₄',2,4],['C₃H₈',3,8],['C₂H₂',2,2],['C₄H₁₀',4,10]]);const mol=pick([0.10,0.20,0.50]);
  if(Math.random()<.5){const V=mol*(H[1]+H[2]/4)*22.4;const r=mkNum(V,[mol*H[1]*22.4,mol*(H[1]+H[2]/2)*22.4,mol*(H[1]+H[2]/4)*44.8],' L');
    return {p:`${H[0]} ${mol} mol を完全燃焼させるのに必要な酸素は、標準状態で何 L か。（標準状態の気体 1 mol ＝ 22.4 L）`,...r,why:`${H[0]} ＋ ${f3(H[1]+H[2]/4)}O₂ → ${H[1]}CO₂ ＋ ${f3(H[2]/2)}H₂O。O₂ は ${mol}×${f3(H[1]+H[2]/4)} ＝ ${f3(mol*(H[1]+H[2]/4))} mol。体積は <b>${f3(V)} L</b>`};}
  const w=mol*H[2]/2*18;const r=mkNum(w,[mol*H[1]*44,mol*H[2]*18,w/2],' g');
  return {p:`${H[0]} ${mol} mol を完全燃焼させたとき、生じる水は何 g か。（H₂O の分子量 18）`,...r,why:`${H[0]} 1 mol から H₂O が ${f3(H[2]/2)} mol（H が ${H[2]} 個）。${mol}×${f3(H[2]/2)}×18 ＝ <b>${f3(w)} g</b>`};
});
G('o13','chem','芳香族化合物','反応の収量',()=>{
  const R=pick([['ベンゼン',78,'ニトロベンゼン',123],['ニトロベンゼン',123,'アニリン',93],['アニリン',93,'アセトアニリド',135],['サリチル酸',138,'アセチルサリチル酸',180],['サリチル酸',138,'サリチル酸メチル',152]]);
  const mol=pick([0.10,0.20,0.050]);const w=mol*R[1],a=mol*R[3];
  const r=mkNum(a,[w,mol*R[3]*2,a/2]);
  return {p:`${R[0]}（分子量 ${R[1]}）${f3(w)} g から、${R[2]}（分子量 ${R[3]}）が理論上、最大で何 g 得られるか。（${R[0]} 1 mol から ${R[2]} が 1 mol 生じるとする）`,a:r.a+' g',d:r.d.map(x=>x+' g'),why:`${R[0]} は ${f3(mol)} mol。${R[2]} も ${f3(mol)} mol 生じるので、${f3(mol)}×${R[3]} ＝ <b>${f3(a)} g</b>`};
});
const AAS=[['グリシン',75],['アラニン',89],['セリン',105],['バリン',117],['システイン',121],['グルタミン酸',147],['フェニルアラニン',165]];
G('o6','chem','天然高分子（糖・アミノ酸）','ペプチドの分子量',()=>{
  const k=pick([2,3]);let s=[];while(s.length<k){const a=pick(AAS);if(!s.includes(a))s.push(a)}
  const sum=s.reduce((t,a)=>t+a[1],0);const M=sum-18*(k-1);
  const r=mkNum(M,[sum,sum-18*k,sum-18*(k===2?2:1)]);
  return {p:`${s.map(a=>a[0]+'（分子量 '+a[1]+'）').join('、')}が 1 分子ずつ縮合してできた${k===2?'ジ':'ト リ'.replace(' ','')}ペプチドの分子量はいくらか。（H₂O＝18）`,...r,why:`アミノ酸 ${k} 分子の分子量の和 ＝ ${sum}。ペプチド結合が ${k-1} か所できるので、水が ${k-1} 分子とれる。${sum}−18×${k-1} ＝ <b>${M}</b>`};
});
G('o7','chem','天然高分子（糖・アミノ酸）','糖の加水分解・発酵',()=>{
  const t=rnd(0,3);const mol=pick([0.10,0.20,0.050]);let p,ans,unit,w,wr;
  if(t===0){const g=mol*342;ans=mol*180;unit=' g';p=`スクロース ${f3(g)} g（分子量 342）を完全に加水分解した。生じるグルコース（分子量 180）は何 g か。`;w=`スクロース 1 mol → グルコース 1 mol ＋ フルクトース 1 mol。${f3(mol)}×180 ＝ <b>${f3(ans)} g</b>`;wr=[mol*360,mol*342,mol*90];}
  else if(t===1){const g=mol*342;ans=mol*360;unit=' g';p=`マルトース ${f3(g)} g（分子量 342）を完全に加水分解した。生じるグルコース（分子量 180）は何 g か。`;w=`マルトース 1 mol → グルコース 2 mol。${f3(mol)}×2×180 ＝ <b>${f3(ans)} g</b>`;wr=[mol*180,mol*342,mol*720];}
  else if(t===2){const g=mol*162;ans=mol*180;unit=' g';p=`デンプン（C₆H₁₀O₅）ₙ ${f3(g)} g を完全に加水分解すると、グルコース（分子量 180）は何 g 得られるか。（繰り返し単位の式量 162）`;w=`繰り返し単位 ${f3(mol)} mol が、水を加えて ${f3(mol)} mol のグルコースになる。${f3(mol)}×180 ＝ <b>${f3(ans)} g</b>`;wr=[g,mol*162*2,mol*90];}
  else{const g=mol*180;ans=mol*2*46;unit=' g';p=`グルコース ${f3(g)} g（分子量 180）をすべてアルコール発酵させると、エタノール（分子量 46）は何 g 得られるか。`;w=`C₆H₁₂O₆ → 2C₂H₅OH ＋ 2CO₂。グルコース ${f3(mol)} mol から ${f3(mol*2)} mol のエタノール。${f3(mol*2)}×46 ＝ <b>${f3(ans)} g</b>`;wr=[mol*46,mol*180,mol*4*46];}
  const r=mkNum(ans,wr,unit);return {p,...r,why:w};
});
const POLY=[['ポリエチレン','−CH₂−CH₂−',28],['ポリ塩化ビニル','−CH₂−CHCl−',62.5],['ポリスチレン','−CH₂−CH(C₆H₅)−',104],['ポリ酢酸ビニル','−CH₂−CH(OCOCH₃)−',86],['ナイロン 66','−NH(CH₂)₆NHCO(CH₂)₄CO−',226],['セルロース','−C₆H₁₀O₅−',162]];
G('o8','chem','合成高分子','重合度と分子量',()=>{
  const P=pick(POLY);const n=pick([200,500,1000,2000,5000]);const M=P[2]*n;
  if(Math.random()<.5){const r=mkNum(M,[P[2]*n*2,P[2]+n,P[2]*n/10]);
    return {p:`${P[0]}（繰り返し単位 ${P[1]}、式量 ${P[2]}）の重合度が ${n} のとき、平均分子量はおよそいくらか。`,...r,why:`平均分子量 ＝ 繰り返し単位の式量×重合度 ＝ ${P[2]}×${n} ＝ <b>${f3(M)}</b>`};}
  const r=ints(n,[n*2,n/2,n*10]);
  return {p:`平均分子量が ${f3(M)} の${P[0]}（繰り返し単位 ${P[1]}、式量 ${P[2]}）の平均の重合度はいくらか。`,...r,why:`重合度 ＝ 平均分子量÷式量 ＝ ${f3(M)}÷${P[2]} ＝ <b>${n}</b>`};
});
