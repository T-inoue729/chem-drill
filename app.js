const $=id=>document.getElementById(id);
const KEY='chem-drill-v1',SKEY='chem-drill-subj';
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const SUBJ={kiso:'化学基礎',chem:'化学'};
const DR={know:{name:'基本知識・用語',desc:'意味・法則・しくみを4択で',ic:'知'},fact:{name:'暗記（性質・色・反応）',desc:'色・におい・製法・分類など',ic:'暗'},calc:{name:'計算',desc:'数値は毎回かわる',ic:'計'},graph:{name:'グラフ・図の読み取り',desc:'滴定曲線・溶解度曲線・エネルギー図など',ic:'図'},dist:{name:'見分け・判別',desc:'試薬と反応で、物質を見分ける',ic:'別'}};
/* ===== 問題リストを作る ===== */
const Q=[];
K.forEach((r,i)=>Q.push({id:'k'+i,subj:r[0],unit:r[1],drill:'know',make:()=>({p:r[2],a:r[3],d:shuf(r[4]).slice(0,3),why:r[5]})}));
(()=>{
 const pool={};F.forEach((r,i)=>{const key=r[0]+'|'+r[1]+'|'+r[3];(pool[key]=pool[key]||[]).push({r,i})});
 Object.values(pool).forEach(rows=>{
  const vals=uniq(rows.map(x=>x.r[4]));
  rows.forEach(({r,i})=>{
   const [s,u,n,at,v]=r;
   const others=vals.filter(x=>x!==v);
   if(others.length>=2)Q.push({id:'f'+i,subj:s,unit:u,drill:'fact',make:()=>({p:at==='答え'?`${n}は？`:`「${n}」の${at}は？`,a:v,d:shuf(others).slice(0,3),why:`${n}の${at}：<b>${v}</b>`})});
   const uniqV=rows.filter(x=>x.r[4]===v).length===1;
   const names=uniq(rows.filter(x=>x.r[4]!==v).map(x=>x.r[2]));
   if(uniqV&&at!=='答え'&&names.length>=2)Q.push({id:'r'+i,subj:s,unit:u,drill:'fact',make:()=>({p:`${at}が「${v}」なのはどれ？`,a:n,d:shuf(names).slice(0,3),why:`${n}の${at}：<b>${v}</b>`})});
  });
 });
})();
CALC.forEach(g=>Q.push({id:g.id,subj:g.subj,unit:g.unit,drill:g.drill||'calc',make:()=>{const q=g.fn();return {...q,p:q.p.replace(/\n/g,'<br>')}}}));
DQ.forEach(q=>Q.push({...q,drill:'dist'}));
let P=LS(KEY,{});
let subj=LS(SKEY,'kiso');if(!SUBJ[subj])subj='kiso';
let unit='';
const mastered=id=>(P[id]?.s||0)>=2;
const stat=qs=>({n:qs.length,m:qs.filter(q=>mastered(q.id)).length});
const sq=()=>Q.filter(q=>q.subj===subj);
const unitsOf=()=>uniq(sq().map(q=>q.unit));
const pool=(t)=>{let a=sq();if(t==='wrong')return a.filter(q=>P[q.id]?.last==='ng');if(unit)a=a.filter(q=>q.unit===unit);return t==='all'?a:a.filter(q=>q.drill===t)};
/* ===== 画面 ===== */
function home(){
 const all=stat(sq()),wr=pool('wrong').length,us=unitsOf();
 if(unit&&!us.includes(unit))unit='';
 $('app').innerHTML=`
 <header class="top"><div><h1>共通テスト 化学ドリル</h1><div class="sub">化学基礎・化学を、すきま時間のクイズで｜日南学園高等学校</div></div>
 <div class="total"><b>${all.m}</b> / ${all.n} 習得<div class="bar"><i style="width:${all.m/all.n*100}%"></i></div></div></header>
 <div class="seg">${Object.keys(SUBJ).map(k=>`<button data-s="${k}" aria-pressed="${k===subj}">${SUBJ[k]}</button>`).join('')}</div>
 <h2>範囲をえらぶ</h2><div class="chips"><button class="chip" data-u="" aria-pressed="${unit===''}">全範囲</button>${us.map(u=>`<button class="chip" data-u="${u}" aria-pressed="${unit===u}">${u}</button>`).join('')}</div>
 <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button><button class="big ghost" data-go="wrong" ${wr?'':'disabled'}>${wr?`復習する<small>まちがえた問題 あと${wr}問（最大10問）</small>`:`復習する<small>復習する問題はありません</small>`}</button></div>
 <h2>ドリルをえらぶ</h2><div class="grid">${Object.keys(DR).map(t=>{const qs=pool(t),s=stat(qs);
  return `<button class="card" data-go="${t}" ${qs.length?'':'disabled'}><span class="ic">${DR[t].ic}</span><span class="tx"><b>${DR[t].name}</b><small>${DR[t].desc}</small>
  <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${s.n?s.m/s.n*100:0}%"></i></span></span></button>`}).join('')}</div>
 <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button></div>
 <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
 <p class="foot">共通テスト範囲の学習用に作成した問題です（問題文・解説は独自作成）。2回続けて正解すると「習得」。計算問題は数値が毎回かわります。内容は教科書・参考書で確認してください。</p>`;
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
 document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{subj=b.dataset.s;unit='';setLS(SKEY,subj);home()});
 document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{unit=b.dataset.u;home()});
 backup();
}
let run=null;
function start(t){
 const pl=pool(t);if(!pl.length)return;
 const ng=shuf(pl.filter(q=>!mastered(q.id))),ok=shuf(pl.filter(q=>mastered(q.id)));
 run={t,qs:[...ng,...ok].slice(0,10),i:0,sc:0,miss:[]};show();
}
function show(){
 const q=run.qs[run.i],m=q.make();run.cur={q,m,opts:shuf([m.a,...m.d]),done:false};
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${q.unit}</span></div>
 <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
 <div class="qbox"><div class="qtext">${m.p}</div></div>
 <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
 <div class="opts" id="opts" hidden>${run.cur.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
 <div id="fb"></div>`;
 $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
 $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
 window.scrollTo(0,0);
}
function answer(i){
 const c=run.cur;if(c.done)return;c.done=true;const q=c.q,m=c.m,ok=c.opts[i]===m.a;
 const p=P[q.id]||{s:0,n:0,w:0};p.n++;if(ok){p.s++;p.last='ok';run.sc++}else{p.s=0;p.w++;p.last='ng';run.miss.push({q,m})}P[q.id]=p;setLS(KEY,P);
 document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===m.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
 $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b><div>${ok?'':'正解：<b>'+m.a+'</b><br>'}${m.why}</div></div>
 <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
 $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
 $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function result(){
 const n=run.qs.length,s=run.sc,w=pool('wrong').length;
 $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1>
 <div class="bar lg"><i style="width:${s/n*100}%"></i></div>
 <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
 ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(({m})=>`<div class="miss"><div class="qtext">${m.p}</div><div class="fb ng"><div>正解：<b>${m.a}</b><br>${m.why}</div></div></div>`).join('')}`:''}
 <p class="sub" id="pend">${w?`復習待ち：あと${w}問`:'復習待ち：なし'}</p>
 <div class="row2">${run.t==='wrong'&&!w?'':`<button class="big" id="again">${run.t==='wrong'?'もう一度（次の復習へ）':'もう10問'}</button>`}<button class="big ghost" id="hm">ホーム</button></div>`;
 if($('again'))$('again').onclick=()=>start(run.t);$('hm').onclick=home;
 window.scrollTo(0,0);
}
function backup(){
 const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
 const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))));
 let mode='';
 const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
  if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:'chem-drill',v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする';}
  else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む';}};
 $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
 $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(KEY,P);home()}};
 $('bkok').onclick=async()=>{
  if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
  let o;try{o=b64d($('bkt').value);if(o.app!=='chem-drill'||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
  let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}setLS(KEY,P);$('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';
  setTimeout(home,900)};
}
home();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
