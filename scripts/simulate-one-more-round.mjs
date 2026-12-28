// Balance check for One More Round, before it is built. The players are guesses at how people behave:
// each has a nerve level that wobbles from choice to choice. Run: node scripts/simulate-one-more-round.mjs
// Or try other numbers: node scripts/simulate-one-more-round.mjs '[{"nights":7,"jar":6}]'
const R=Math.random, sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const person=nerve=>v=>{const p=v.seen*(v.C.copies-1)/Math.max(1,v.left);const now=v.pocket+v.jar/(1+(v.inn-1)*.35);
 const lose=v.cab?v.pocket*v.C.cab:0;const beh=Math.max(0,Math.min(.35,v.gap/80));
 return now>((1-p)*(now+v.next+v.C.jar*.6)+p*lose)*(nerve+beh+(R()-.5)*.35)};
function play(C,n){const nerves=Array.from({length:n},()=>.55+R()*.6),P=nerves.map(person),s=Array(n).fill(0),st={cards:0,ch:0,outs:0,zero:0,caught:0,alone:0};let before;
 for(let k=0;k<C.nights;k++){const mult=k===C.nights-1?C.last:1,o=[...s].sort((a,b)=>a-b);if(k===C.nights-1)before=[...s];
  const cut=o[Math.max(0,Math.ceil(n*C.cabPart)-1)],has=s.map(x=>C.cab>0&&k>0&&x<=cut&&x<o.at(-1));
  const deck=sh([...Array(C.kinds*C.copies).keys()].map(i=>'w'+(i%C.kinds)).concat(Array(C.prizes).fill('p')));
  let inn=[...Array(n).keys()],pocket=0,jar=0,seen=new Set,pr=0,got=Array(n).fill(0),home=[],out=false;
  while(inn.length&&deck.length){const c=deck.pop();st.cards++;
   if(c==='p'){pocket+=(C.base+Math.floor(C.step*pr))*mult;jar+=C.jar*mult;pr++}
   else if(seen.has(c)){out=true;st.caught+=inn.length;for(const i of inn)if(has[i])got[i]+=Math.floor(pocket*C.cab);break}else{seen.add(c);jar+=(C.wjar??0)*mult}
   if(!pocket)continue;st.ch++;
   const go=inn.filter(i=>P[i]({C,seen:seen.size,pocket,jar,cab:has[i],inn:inn.length,left:deck.length,gap:(Math.max(...s)-s[i])/mult,next:(C.base+C.step*pr)*mult*C.prizes/(C.prizes+C.kinds*C.copies)}));
   if(go.length){st.alone+=go.length===1;go.forEach(i=>got[i]+=pocket+(C.sneak?(go.length===1?jar:0):Math.floor(jar/go.length)));if(!C.sneak||go.length===1)jar=C.sneak?0:jar%go.length;home.push(...go);inn=inn.filter(i=>!go.includes(i))}}
  if(C.call)home.forEach(i=>{if(inn.length||out)got[i]+=R()<.6?C.call*mult:0});
  st.outs+=out;got.forEach((g,i)=>{s[i]+=g;st.zero+=!g})}
 const top=Math.max(...s),so=[...s].sort((a,b)=>b-a),w=s.indexOf(top),bo=[...before].sort((a,b)=>a-b);
 return{st,top,low:so.at(-1),sec:so[1],last:before[w]===bo[0],lead:before[w]===bo.at(-1),bot:before[w]<=bo[Math.ceil(n/2)-1],bold:nerves[w]>.95,timid:nerves[w]<.75}}
const base={kinds:5,copies:3,prizes:15,base:2,step:1,jar:4,nights:5,last:3,cab:.5,cabPart:.5,call:3};const T=6000;
for(const o of JSON.parse(process.argv[2]??'[{"nights":3},{},{"nights":7},{"sneak":true,"jar":8}]')){const C={...base,...o};console.log('\n##',JSON.stringify(o));for(const n of [2,3,5,8]){const a={};const t={top:0,low:0,sec:0,last:0,lead:0,bot:0,bold:0,timid:0};for(let i=0;i<T;i++){const g=play(C,n);for(const k in g.st)a[k]=(a[k]||0)+g.st[k];for(const k in t)t[k]+=+g[k]}
 const N=T*C.nights,f=(x,d=0)=>x.toFixed(d);console.log(`${n}p cards ${f(a.cards/N,1)} choices ${f(a.ch/N,1)} thrown ${f(a.outs/N*100)}% caught ${f(a.caught/N/n*100)}% nothing ${f(a.zero/N/n*100)}% | top ${f(t.top/T)} 2nd ${f(t.sec/T)} low ${f(t.low/T)} | winner was: last ${f(t.last/T*100)}% bottom half ${f(t.bot/T*100)}% leading ${f(t.lead/T*100)}% (even ${f(100/n)}) bold third ${f(t.bold/T*100)}% timid third ${f(t.timid/T*100)}%`)}}
