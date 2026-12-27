import {createRequire} from 'module';import fs from 'fs';
// Writes the cut-paper mock-ups as artboards for the design canvas, one file per screen:
//   node docs/mockups/paper-mockups.mjs <empty folder>
// M is the depth: T3() near the end draws light (.5), medium (1) and deep (1.75) side by side.
// The game's own version of this look is src/ui/paper.js, src/games/hogwash/paper-pigs.js and src/pop.css.
const out=`${process.argv[2]}/`;
const qrcode=createRequire(import.meta.url)('qrcode-generator');
const INK='#111111',Y='#ffe500',B='#3cbcf5',K='#ff94cb',R='#f0242e',P='#ff5fae',W='#ffffff',O='#ff8a1f';
const F="font-family: Bangers, sans-serif; font-weight: 400; letter-spacing: .04em;";
let M=1; // depth multiplier
const sh=(l)=>{const [x,y,b,a]=[[1.5,2,1.5,.38],[3,5,3.5,.36],[5,9,7,.36],[8,15,12,.38]][l-1];return [x*M,y*M,b*M,a]};
const drop=(l)=>{const [x,y,b,a]=sh(l);return `drop-shadow(${x}px ${y}px ${b}px rgba(30,0,25,${a})) drop-shadow(${(x*.25).toFixed(1)}px ${(y*.25).toFixed(1)}px 0 rgba(30,0,25,.22))`};
// slightly wobbly hand-cut edges
const CUTS=['polygon(2px 3px, 38% 0, calc(100% - 3px) 2px, 100% 45%, calc(100% - 2px) calc(100% - 1px), 60% 100%, 1px calc(100% - 3px), 0 52%)',
'polygon(0 1px, 55% 3px, 100% 0, calc(100% - 3px) 60%, 100% 100%, 35% calc(100% - 3px), 3px 100%, 2px 40%)',
'polygon(3px 0, 70% 2px, calc(100% - 1px) 3px, calc(100% - 2px) 35%, 100% calc(100% - 3px), 45% 100%, 0 calc(100% - 1px), 3px 65%)'];
let n=0;const cut=()=>CUTS[n++%3];
const sheet=(html,{bg=W,rot=0,lvl=2,pad='12px 16px',rim=5,ink=3,x='',inner='',under=''}={})=>`<div style="position: relative; filter: ${drop(lvl)}; transform: rotate(${rot}deg); ${x}">${under?`<div style="position: absolute; inset: 3px -2px -7px 2px; background: ${under}; clip-path: ${cut()}; transform: rotate(${rot>0?-1:1}deg)"></div>`:''}<div style="position: relative; background: ${W}; padding: ${rim}px; clip-path: ${cut()}"><div style="background: ${bg}; border: ${ink}px solid ${INK}; padding: ${pad}; ${inner}">${html}</div></div></div>`;
const btn=(t,{bg=R,fg=W,h=60,size=32,x='',rot=-.5,on=''}={})=>{const u=bg===R?'#9c0f1c':bg===Y?'#d99a00':'#b9b3bd';return `<button type="button" ${on} style="all: unset; box-sizing: border-box; cursor: pointer; display: block; width: 100%; color: ${fg}; ${x}">${sheet(t,{bg,rot,lvl:2,under:u,pad:'0 10px',rim:4,inner:`${F} min-height: ${h}px; display: flex; align-items: center; justify-content: center; font-size: ${size}px;${fg===W?`text-shadow: 2px 3px 2px rgba(0,0,0,.45);`:''}`})}</button>`};
// letters cut out one by one
const ring=(r,c)=>Array.from({length:24},(_,i)=>`${(r*Math.cos(i*Math.PI/12)).toFixed(1)}px ${(r*Math.sin(i*Math.PI/12)).toFixed(1)}px 0 ${c}`).join(', ');
const TILT=[-4,3,-2,5,-3,2,-5,4],UP=[0,-3,2,-1,3,-2,1,0];
const cutText=(t,s,{c=W,lvl=2,tag='h1',tilt=1,x='',ink=.06,rim=.115}={})=>`<${tag} aria-label="${t}" style="${F} margin: 0; font-size: ${s}px; line-height: 1.02; color: ${c}; display: flex; flex-wrap: wrap; justify-content: center; column-gap: ${(s*.24).toFixed(0)}px; ${x}">${t.split(' ').map(w=>`<span aria-hidden="true" style="display: inline-flex; gap: ${(s*.075).toFixed(1)}px">${[...w].map(ch=>{const i=n++%8;return `<span style="display: inline-block; transform: translateY(${(UP[i]*s/60*tilt).toFixed(1)}px) rotate(${TILT[i]*tilt}deg); filter: ${drop(lvl)}; text-shadow: ${ring(s*ink,INK)}, ${ring(s*rim*.75,W)}, ${ring(s*rim,W)}">${ch}</span>`}).join('')}</span>`).join('')}</${tag}>`;
const h1=(t,s,o={})=>cutText(t,s,o);
const p=(t,s=17,x='')=>`<p style="margin: 0; font-size: ${s}px; line-height: 1.32; ${x}">${t}</p>`;
const b=(t,s,x='')=>`<span style="${F} font-size: ${s}px; line-height: 1.05; ${x}">${t}</span>`;
let uid=0;
const fe=(id,l,rot=0,flip=false,m=1)=>{let [x,y,bl,a]=sh(l);x*=m;y*=m;bl*=m;const f=-rot*Math.PI/180;let X=x*Math.cos(f)-y*Math.sin(f),Z=x*Math.sin(f)+y*Math.cos(f);if(flip)Z=-Z;return `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="${X.toFixed(2)}" dy="${Z.toFixed(2)}" stdDeviation="${(bl*.55).toFixed(2)}" flood-color="#1e0019" flood-opacity="${a+.1}"/></filter>`};
const C={pink:['#ff7db8','#ee2a86','#ff9fcb'],peach:['#ffa22e','#ee6405','#ffbd63'],white:[W,W,W],ink:[INK,INK,INK]};
const EYE=`<circle cx="46" cy="56" r="7" fill="#fff"/><circle cx="45" cy="57" r="5" fill="${INK}"/>`,SQ=`<path d="M38 60q8-10 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
const L=(id,s)=>`<g filter="url(#${id})">${s}</g>`;
const parts=(side,c,id,o={})=>{const [a,d,l]=c;const hoof=(x)=>`<path d="M${x} 138h21v4a8 8 0 0 1-8 8h-5a8 8 0 0 1-8-8z" fill="${INK}"/>`;
 if(side)return [`<path class="t" d="M174 104q20-2 16-16t-14-2 12 10" fill="none" stroke="${d}" stroke-width="8" stroke-linecap="round"/>`,
 `<rect x="44" y="68" width="136" height="82" rx="41" fill="${a}"/><rect x="70" y="72" width="100" height="30" rx="15" fill="url(#${id}dots)"/>`,
 ...(o.spot?[`<path d="M122 76q17-1 16 15t-16 16-16-15 16-16z" fill="${INK}"/>`]:[]),
 ...[170,150,128,106].map(x=>`<rect x="${x-10}" y="116" width="20" height="30" rx="10" fill="${d}"/><circle cx="${x}" cy="138" r="8" fill="${INK}"/>`),
 `<path d="M62 80q4-24 24-24 6 20-8 36z" fill="${d}"/>`,`<circle cx="54" cy="112" r="38" fill="${a}"/>`,`<path d="M28 90q-14-20-2-34 20 6 22 26z" fill="${d}"/>`,
 `<rect x="32" y="109" width="40" height="28" rx="13" fill="${l}"/><g fill="${INK}"><ellipse cx="45" cy="123" rx="4" ry="5"/><ellipse cx="59" cy="123" rx="4" ry="5"/></g>`];
 return [`<path class="t" d="M168 66q22-4 16-18t-14-2 14 10" fill="none" stroke="${d}" stroke-width="8" stroke-linecap="round"/>`,
 `<rect x="82" y="96" width="20" height="46" rx="8" fill="${d}"/><rect x="146" y="96" width="20" height="46" rx="8" fill="${d}"/>`,
 `<rect x="38" y="30" width="138" height="88" rx="44" fill="${a}"/><rect x="66" y="82" width="104" height="34" rx="17" fill="url(#${id}dots)"/>`,
 `<rect x="64" y="92" width="21" height="58" rx="8" fill="${a}"/>${hoof(64)}<rect x="128" y="92" width="21" height="58" rx="8" fill="${a}"/>${hoof(128)}`,
 `<circle cx="54" cy="66" r="36" fill="${a}"/>`,`<path d="M58 40q2-26 26-28 6 24-8 38z" fill="${d}"/>`,
 `<rect x="6" y="60" width="28" height="32" rx="12" fill="${l}"/><g fill="${INK}"><ellipse cx="15" cy="76" rx="3" ry="5"/><ellipse cx="25" cy="76" rx="3" ry="5"/></g>`]};
const pig=(pose,col,w,{x='',faint=false}={})=>{const id='p'+(++uid)+pose;const T={back:'matrix(1 0 0 -1 0 180)',nose:'translate(14 -2) rotate(-42 100 80) scale(.92)',cheek:'translate(14 0) rotate(-128 100 80) scale(.88)'}[pose]||'';const rot={nose:-42,cheek:-128}[pose]||0,flip=pose==='back',side=pose.startsWith('side');
 const o={spot:pose==='sideSpot'},ps=parts(side,C[col],id,o);const flat=(c)=>parts(side,C[c],id,o).join('').replace(/fill="(?!none)[^"]*"/g,`fill="${C[c][0]}"`);
 const face=side?`<path d="M29 102q6 6 12 0M63 102q6 6 12 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`:(pose==='feet'||pose==='nose'?EYE:SQ);
 const st=(c,w1,t)=>`<g stroke="${c}" stroke-width="${w1}" stroke-linejoin="round">${flat(c===W?'white':'ink').replace(/stroke="[^"]*" stroke-width="8"/,`stroke="${c}" stroke-width="${t}"`)}</g>`;
 return `<div style="width: ${w}px; flex: none; ${faint?'opacity: .5;':''} ${x}"><svg viewBox="-14 -30 228 200" width="100%" aria-hidden="true" style="display: block; overflow: visible"><defs>${fe(id+'big',3,rot,flip)}${fe(id+'s',2,rot,flip,.62)}<pattern id="${id}dots" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="5.5" cy="5.5" r="2.7" fill="#000" opacity=".25"/></pattern></defs><g transform="${T}">${L(id+'big',st(W,26,30))}${st(INK,11,18)}${ps.map((q,i)=>i?L(id+'s',q):q).join('')}${face}</g></svg></div>`};
const star=(k,inner,cx,cy,rx,ry,ph=0)=>Array.from({length:k*2},(_,i)=>{const r=i%2?inner:[.86,1,.93][(i/2)%3|0],a=Math.PI*i/k+ph;return `${(cx+r*rx*Math.sin(a)).toFixed(1)},${(cy-r*ry*Math.cos(a)).toFixed(1)}`}).join(' ');
const rays=(cx,cy,k,c,id)=>Array.from({length:k},(_,i)=>{const a=2*Math.PI*i/k+.1,w=Math.PI/k*.52,r=1100;return `<polygon points="${cx},${cy} ${(cx+r*Math.sin(a-w)).toFixed(0)},${(cy-r*Math.cos(a-w)).toFixed(0)} ${(cx+r*Math.sin(a+w)).toFixed(0)},${(cy-r*Math.cos(a+w)).toFixed(0)}" fill="${c}"/>`}).join('');
const hills=(y,c,id,k=0)=>`<path filter="url(#${id})" d="M-20 ${y+20} C 40 ${y-30-k}, 110 ${y-26}, 170 ${y+6+k} S 300 ${y+34}, 420 ${y-22+k} V 900 H -20 Z" fill="${c}"/>`;
const bg=(html,w=390,h=844)=>{const id='g'+(++uid);return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" style="position: absolute; left: 0; top: 0; display: block"><defs>${fe(id+'a',2)}${fe(id+'b',3)}${fe(id+'c',4)}<pattern id="${id}d" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.2" fill="#000" opacity=".13"/></pattern></defs>${html(id)}</svg>`};
const grain=(w=390,h=844)=>{const id='n'+(++uid);return `<svg width="${w}" height="${h}" aria-hidden="true" style="position: absolute; left: 0; top: 0; pointer-events: none; mix-blend-mode: multiply; opacity: .3"><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .3  .9 0 0 0 -.33"/></filter><rect width="100%" height="100%" filter="url(#${id})"/></svg>`};
const field=(c,extra=()=>'' )=>bg(id=>`<rect width="390" height="844" fill="${c}"/><rect width="390" height="844" fill="url(#${id}d)"/>${extra(id)}`);
const round=(t,label,s=26)=>`<button type="button" aria-label="${label}" style="all: unset; cursor: pointer; flex: none; filter: ${drop(2)}"><span style="display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: ${W}; box-shadow: inset 0 0 0 3px ${INK}; border: 3px solid ${W}; ${F} letter-spacing: 0; font-size: ${s}px">${t}</span></button>`;
const back=round('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>','Back'),help=round('?','How scoring works');
const bar=(l,t,r)=>`<div style="display: flex; align-items: center; justify-content: space-between; min-height: 50px; gap: 10px">${l}<span style="font-size: 17px">${t}</span>${r}</div>`;
const disc=(t,c,s=52)=>`<span style="flex: none; display: grid; place-items: center; width: ${s}px; height: ${s}px; box-sizing: border-box; border-radius: 50%; background: ${c}; border: 3px solid ${W}; box-shadow: inset 0 0 0 3px ${INK}; filter: ${drop(2)}; ${F} letter-spacing: 0; font-size: ${s*.44}px">${t}</span>`;
const PL=[['Jack',62,W],['Mia',48,P],['Tom',30,'#7fd4ff']];
const scores=(a,o={})=>`<div style="display: flex; gap: 10px">${PL.map(([m,s],i)=>`<div style="flex: 0 0 82px">${sheet(`<div style="font-size: 14px; line-height: 1.1">${m}</div>${b(o[m]??s,25)}`,{bg:i===a?INK:W,rim:3,ink:2,pad:'4px 2px',rot:[-1.5,1,-.8][i],lvl:i===a?2:1,inner:`text-align: center; color: ${i===a?Y:INK}`})}</div>`).join('')}</div>`;
const tag=(t,rot=1,c=Y)=>sheet(t,{bg:c,rim:2,ink:2,pad:'2px 9px',rot,lvl:1,inner:'font-size: 15px; white-space: nowrap',x:'flex: none'});
const tape=(x,rot)=>`<div aria-hidden="true" style="position: absolute; ${x}; width: 62px; height: 20px; background: rgba(255,255,255,.62); transform: rotate(${rot}deg); box-shadow: 1px 2px 3px rgba(30,0,25,.22); z-index: 2"></div>`;
const q=qrcode(0,'M');q.addData('https://awebbnz.github.io/scanjam/#K7PQ');q.make();let d='';const N=q.getModuleCount();for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(q.isDark(r,c))d+=`M${c} ${r}h1v1h-1z`;
const QR=(s)=>`<svg viewBox="-2 -2 ${N+4} ${N+4}" width="${s}" height="${s}" role="img" aria-label="QR code to join room K7PQ" style="display: block"><path d="${d}" fill="${INK}" shape-rendering="crispEdges"/></svg>`;
const gap='<div style="flex: 1"></div>';
const wrap=(back,front)=>`${back}<div style="position: relative; height: 844px; box-sizing: border-box; padding: 14px 20px 24px; display: flex; flex-direction: column; gap: 14px">${front}</div>`;
const pair=(a,c,w=172,cls=['',''])=>`<div style="display: flex; justify-content: center; gap: 6px"><div class="${cls[0]}">${pig(a,'pink',w)}</div><div class="${cls[1]}">${pig(c,'peach',w)}</div></div>`;
const stage=(c1,c2,y=600)=>id=>hills(y-60,c1,id+'b',14)+hills(y+20,c2,id+'b',-10);
const burst=(lines,note,cs,{word=Y,cls=false}={})=>{const [sky,ray,s1,s2,s3]=cs;const k=(i)=>cls?`class="pop${i}"`:'';const one=(pts,c,l,i)=>`<g ${k(i)} style="transform-origin: 195px 410px"><polygon filter="url(#ID${l})" points="${pts}" fill="${c}"/></g>`;
 return bg(id=>`<rect width="390" height="844" fill="${sky}"/><rect width="390" height="844" fill="url(#${id}d)"/><g filter="url(#${id}a)">${rays(195,410,12,ray)}</g>${(one(star(15,.68,195,410,225,302,.0),INK,'c',1)+one(star(15,.68,195,410,216,292,.0),s1,'c',1)+one(star(14,.7,195,410,188,246,.12),s2,'b',2)+one(star(13,.76,195,410,160,196,.05),s3,'b',3)).replace(/ID/g,id)}<g ${k(3)} filter="url(#${id}a)">${[[40,120,Y],[330,90,B],[352,700,P],[30,690,R],[70,770,W],[300,770,Y],[190,60,W]].map(([x,y,c],i)=>`<polygon points="${x},${y} ${x+26},${y+8+i} ${x+9},${y+27}" fill="${c}"/>`).join('')}</g>`)+
 `<div style="position: absolute; left: 0; top: 0; width: 390px; height: 820px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; transform: rotate(-6deg)"><div ${k(4)} style="display: flex; flex-direction: column; gap: 6px">${lines.map(l=>h1(l,Math.min(66,520/l.length),{c:word,lvl:3,tag:'div'})).join('')}</div><div ${k(5)}>${cutText(note,62,{c:W,lvl:3,tag:'div'})}</div></div>`};
const ripped=(cls=false)=>{const zig='0 47%, 9% 50%, 17% 46%, 27% 51%, 36% 48%, 47% 52%, 56% 48%, 66% 51%, 75% 47%, 86% 50%, 100% 46%';const z=zig.split(', ');const shift=(k)=>z.map(q=>{const [a,c]=q.split(' ');return `${a} ${parseFloat(c)+k}%`});
 const art=bg(id=>`<polygon points="${star(15,.68,195,410,216,300)}" fill="${W}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="${star(15,.68,195,410,170,236)}" fill="${Y}"/><polygon points="${star(15,.68,195,410,170,236)}" fill="url(#${id}d)"/>`)+`<div style="position: absolute; left: 0; top: 0; width: 390px; height: 790px; display: flex; align-items: center; justify-content: center">${cutText('Split!',128,{c:R,lvl:2,tilt:.5,tag:'div'})}</div>`;
 const half=(up)=>{const pts=(k)=>up?`polygon(-10% -10%, 110% -10%, ${[...shift(k)].reverse().join(', ')})`:`polygon(${shift(k).join(', ')}, 110% 110%, -10% 110%)`;return `<div ${cls?`class="${up?'ripA':'ripB'}"`:''} style="position: absolute; left: 0; top: 0; width: 390px; height: 844px; filter: ${drop(4)}; transform: ${up?'translate(-7px, -15px) rotate(-5deg)':'translate(9px, 17px) rotate(3deg)'}"><div style="position: absolute; inset: 0; clip-path: ${pts(0)}">${art}</div></div>`};
 return bg(id=>`<rect width="390" height="844" fill="${R}"/><rect width="390" height="844" fill="url(#${id}d)"/><g filter="url(#${id}b)">${rays(195,410,12,'#ff6a6d')}</g>`)+half(false)+half(true)+`<div ${cls?'class="pop5"':''} style="position: absolute; left: 0; top: 566px; width: 390px">${cutText('−15',72,{c:W,lvl:3,tag:'div'})}</div>`};
const GOOD=[K,'#ffc2e1',R,O,Y],GREAT=[Y,W,B,P,R];
const landed=(toss)=>wrap(field(B,stage('#1c93d6','#ffe500',572)),`${bar('<span></span>'.slice(0,0)+'<span style="font-size: 17px">Pop Pub Pigs @ The White Swan</span>','',help)}${scores(0)}<div style="padding-top: 8px">${h1('+15',104,{c:Y,lvl:3})}</div><div style="align-self: center">${sheet(b('Back Flop + Nose Dive',25),{rot:-1.5,pad:'5px 14px',lvl:2})}</div>${gap}${pair('back','nose')}${gap}${sheet(`<span style="font-size: 17px">Not banked yet</span>${b('15',36)}`,{rot:.6,pad:'4px 14px',inner:'display: flex; justify-content: space-between; align-items: center'})}<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; padding-top: 4px">${btn('Bank 15',{bg:W,fg:INK,h:64,size:29,rot:-.8})}${btn('Roll again',{h:64,size:29,rot:.7,on:toss})}</div>`);
const S={
PaperHome:['Home',()=>wrap(bg(id=>`<rect width="390" height="844" fill="${Y}"/><g filter="url(#${id}a)">${rays(195,250,12,'#fff27a')}</g><polygon filter="url(#${id}b)" points="${star(16,.8,195,235,190,190)}" fill="${O}"/><circle filter="url(#${id}b)" cx="195" cy="235" r="128" fill="${W}"/><circle filter="url(#${id}a)" cx="195" cy="235" r="112" fill="${B}"/><circle cx="195" cy="235" r="112" fill="url(#${id}d)"/>${hills(612,P,id+'c',16)}${hills(672,B,id+'c',-6)}`),
 `<div style="height: 104px"></div><div style="display: flex; justify-content: center">${pig('feet','pink',216)}</div><div style="transform: rotate(-4deg); padding-top: 34px">${h1('ScanJam',86,{c:R,lvl:3})}</div><div style="align-self: center; padding-top: 6px">${sheet('Party games for the phones already in the room.',{rot:1,pad:'7px 14px',inner:'width: 270px; text-align: center; font-size: 17px; line-height: 1.25'})}</div>${gap}${btn('Open a pub',{h:62})}${btn('Join a pub',{bg:W,fg:INK,h:62,rot:.6})}`)],
PaperLobby:['Pub lobby, host',()=>wrap(field(Y,id=>`<g filter="url(#${id}a)">${rays(195,90,10,'#fff06a')}</g>${hills(664,O,id+'c',10)}`),`${bar(back,'Your pub',`<span style="display: flex; align-items: center; gap: 6px; font-size: 15px">Pop art<span style="filter: ${drop(1)}"><span style="display: block; position: relative; width: 44px; height: 26px; border-radius: 99px; background: ${R}; box-sizing: border-box; border: 3px solid ${INK}"><span style="position: absolute; right: -2px; top: -2px; width: 18px; height: 18px; border-radius: 50%; background: ${W}; border: 3px solid ${INK}; filter: ${drop(1)}"></span></span></span></span>`)}
 <div style="align-self: center; position: relative; padding-top: 12px"><svg width="230" height="24" aria-hidden="true" style="position: absolute; left: 50%; top: -4px; transform: translateX(-50%); overflow: visible; filter: ${drop(1)}"><path d="M45 3v24M185 3v24" stroke="${INK}" stroke-width="4"/><rect width="230" height="8" fill="#8a4a1c"/></svg>${sheet('The White Swan',{bg:R,rot:-1.2,lvl:3,under:'#9c0f1c',pad:'9px 20px',inner:`${F} color: ${W}; font-size: 31px; line-height: 1; text-shadow: 2px 3px 2px rgba(0,0,0,.45)`})}</div>
 <div style="align-self: center; position: relative">${tape('left: -24px; top: -4px',-38)}${tape('right: -24px; top: -4px',36)}${sheet(`${QR(186)}<span style="font-size: 15px">Scan to come in, or enter code</span>${b('K7PQ',44,'letter-spacing: 8px; padding-left: 8px')}`,{rot:.8,lvl:3,pad:'8px 16px 6px',inner:'display: flex; flex-direction: column; align-items: center'})}</div>
 <div style="display: flex; justify-content: space-between; align-items: baseline">${b('3 in the pub',25)}<span style="font-size: 15px">5 stools free</span></div>
 <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px">${PL.map(([a,,c],i)=>`<div style="display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 15px">${disc(a[0],c)}${i?a:'Jack (you)'}</div>`).join('')}</div>${gap}
 ${sheet(`<button type="button" aria-label="Shorter" style="all: unset; cursor: pointer; ${F} font-size: 26px; min-width: 44px; min-height: 44px; display: grid; place-items: center">‹</button><span style="text-align: center; line-height: 1.15">${b('The usual',23)}<br><span style="font-size: 15px">Medium game, race to 100</span></span><button type="button" aria-label="Longer" style="all: unset; cursor: pointer; ${F} font-size: 26px; min-width: 44px; min-height: 44px; display: grid; place-items: center">›</button>`,{rot:-.5,pad:'3px 4px',inner:'display: flex; justify-content: space-between; align-items: center'})}
 ${btn('Choose a game',{rot:.5})}`)],
PaperPick:['Choose a game type',()=>wrap(field(Y,id=>`<g filter="url(#${id}a)">${rays(195,-40,14,'#fff06a')}</g>${hills(700,B,id+'c',12)}`),`${bar(back,'The White Swan','<span style="width: 50px"></span>')}<div>${h1('Which game type?',43,{c:R,lvl:2,x:'justify-content: flex-start;'})}</div>
 ${[['Classic','Race to 100','The full game. Best if you’re new.','feet',W],['Last Orders','5 turns each','Everyone gets the same number of turns.','sideSpot','#ffc2e1'],['Hog Wild','Race to 200','Every roll in a turn is worth more than the last.','nose','#ffd19c'],['Pork Scratchings','Race to 100','Bet in secret on other people’s pigs.','back','#b5e6ff']].map(([t,g,x,ps,c],i)=>`<button type="button" style="all: unset; cursor: pointer; display: block">${sheet(`<span style="flex: 1; display: flex; flex-direction: column; gap: 6px; align-items: flex-start">${b(t,27)}<span style="font-size: 16px; line-height: 1.25">${x}</span>${tag(g,-1)}</span>${pig(ps,i%2?'peach':'pink',88)}`,{bg:c,rot:[-.8,.7,-.5,.9][i],lvl:3,pad:'10px 14px',inner:'display: flex; align-items: center; gap: 10px'})}</button>`).join('')}${gap}${p('Tap one to see its rules before you start.',16,'text-align: center')}`)],
PaperRolled:['A good roll, on your turn',()=>landed('')],
PaperBet:['Betting on pig two',()=>wrap(field(K,stage('#ff5fae','#e2338b',470)),`${bar('<span style="font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Pork Scratchings @ The White Swan</span>','',help)}${scores(0,{Jack:40,Mia:0,Tom:20})}<div style="padding-top: 4px">${h1('Spot side up…',46,{c:Y,lvl:2})}</div><div style="align-self: center">${sheet('A plain side next is a Split.',{rot:1,pad:'4px 12px',rim:3,ink:2,lvl:1,inner:'font-size: 16px'})}</div>
 <div style="display: flex; justify-content: center; gap: 8px">${pig('sideSpot','pink',140)}${pig('feet','peach',140,{faint:true})}</div>${gap}
 ${sheet(`<div style="text-align: center">${b('Bet on pig two',25)}</div><div style="height: 10px; border: 3px solid ${INK}; background: linear-gradient(90deg, ${R} 68%, ${W} 68%)"></div><div style="text-align: center; font-size: 16px; line-height: 1.25">You’re out of points, so this half is on the house.</div><div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px">${[['Split','win 5'],['Same Side','win 5'],['Back Flop','win 7'],['Feet or better','win 8']].map(([a,c],i)=>`<button type="button" style="all: unset; cursor: pointer">${sheet(`${b(a,20)}<br><span style="font-size: 15px">${c}</span>`,{bg:Y,rim:3,ink:2,pad:'5px 2px',rot:[-1,.8,.9,-.8][i],lvl:2,under:'#d99a00',inner:'text-align: center; line-height: 1.15'})}</button>`).join('')}</div><button type="button" style="all: unset; cursor: pointer; text-align: center; min-height: 40px; line-height: 40px; font-size: 17px; text-decoration: underline; text-underline-offset: 4px">No bet</button>`,{rot:-.4,lvl:4,pad:'12px 14px 4px',inner:'display: flex; flex-direction: column; gap: 11px'})}`)],
PaperSplash:['Pop-up: a good roll',()=>burst(['Back Flop','+ Nose Dive'],'+15',GOOD,{word:R})],
PaperSplit:['Pop-up: a Split, ripped in half',()=>ripped()],
PaperWinner:['Winner',()=>wrap(bg(id=>`<rect width="390" height="844" fill="${P}"/><rect width="390" height="844" fill="url(#${id}d)"/><g filter="url(#${id}a)">${rays(195,190,12,'#ff94cb')}</g><polygon filter="url(#${id}c)" points="${star(16,.8,195,196,172,148)}" fill="${Y}"/><polygon filter="url(#${id}b)" points="${star(16,.84,195,196,138,120,.1)}" fill="${O}"/>${hills(650,'#c81e78',id+'c',12)}`),`<span style="font-size: 17px; line-height: 40px">Pop Pub Pigs @ The White Swan</span><div style="display: flex; justify-content: center; position: relative; padding-top: 26px">${pig('feet','peach',196)}<svg viewBox="0 0 90 60" width="84" aria-hidden="true" style="position: absolute; left: 88px; top: 0; transform: rotate(-16deg); overflow: visible; filter: ${drop(2)}"><path d="M4 56 L0 12 L23 32 L45 2 L67 32 L90 12 L86 56 Z" fill="${Y}" stroke="${W}" stroke-width="12" stroke-linejoin="round"/><path d="M4 56 L0 12 L23 32 L45 2 L67 32 L90 12 L86 56 Z" fill="${Y}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="45" cy="42" r="6" fill="${R}"/><circle cx="22" cy="45" r="4.5" fill="${B}"/><circle cx="68" cy="45" r="4.5" fill="${B}"/></svg></div><div style="transform: rotate(-3deg)">${h1('Mia wins!',78,{c:Y,lvl:3})}</div><div style="align-self: center">${sheet('Champion of The White Swan',{rot:1,rim:3,ink:2,pad:'4px 14px',bg:Y,lvl:2,inner:'font-size: 17px'})}</div>
 ${sheet([['Mia',104,P],['Jack',77,W],['Tom',30,'#7fd4ff']].map(([a,s,c],i)=>`<div style="display: flex; align-items: center; gap: 14px; min-height: 58px${i?'; border-top: 2px dashed #bbbbbb':''}">${b(i+1,22,'width: 16px')}${disc(a[0],c,44)}<span style="flex: 1; font-size: 20px">${a}</span>${b(s,31)}</div>`).join(''),{rot:-.6,lvl:3,pad:'4px 16px'})}${gap}${btn('Play again')}${btn('Back to games',{bg:W,fg:INK,rot:.6})}`)],
PaperTry:['Try it: tap Roll again',()=>`${landed('onClick="{{ toss }}"')}<sc-if value="{{ good }}" hint-placeholder-val="{{ false }}"><div class="over">${burst(['Back Flop','+ Nose Dive'],'+15',GOOD,{word:R,cls:true})}</div></sc-if><sc-if value="{{ split }}" hint-placeholder-val="{{ false }}"><div class="over">${ripped(true)}</div></sc-if><sc-if value="{{ great }}" hint-placeholder-val="{{ false }}"><div class="over">${burst(['Double','Cheeky Lean'],'+60',GREAT,{cls:true})}</div></sc-if>`],
};
const css=`button:focus-visible{outline:4px solid ${INK};outline-offset:3px}
button:active>div{transform:translate(2px,4px)}
.over{position:absolute;inset:0;overflow:hidden;pointer-events:none;animation:sheet .16s ease-out}
.pop1{animation:pop .34s cubic-bezier(.2,1.6,.4,1) both}.pop2{animation:pop .34s .07s cubic-bezier(.2,1.6,.4,1) both}.pop3{animation:pop .34s .14s cubic-bezier(.2,1.6,.4,1) both}
.pop4{animation:slap .3s .2s cubic-bezier(.2,1.5,.4,1) both}.pop5{animation:slap .3s .42s cubic-bezier(.2,1.5,.4,1) both}
.ripA{animation:ripA .32s .3s cubic-bezier(.2,1.5,.4,1) both}.ripB{animation:ripB .32s .3s cubic-bezier(.2,1.5,.4,1) both}
@keyframes sheet{from{transform:translateY(100%)}}@keyframes pop{from{transform:scale(.05) rotate(-30deg)}}@keyframes slap{from{transform:scale(2.4);opacity:0}}
@keyframes ripA{from{transform:none}}@keyframes ripB{from{transform:none}}
@media (prefers-reduced-motion:reduce){.over,.over *{animation:none!important}}`;
const file=(k,t,w,h,body,js='renderVals() { return {}; }',extra='')=>fs.writeFileSync(out+k+'.dc.html',`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${t}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bangers&family=Nunito:wght@700;800&display=swap">
<style>
body{margin:0}
a{color:${INK}}a:hover{color:${INK}}
${extra}
</style>
</helmet>
<div style="position: relative; width: ${w}px; height: ${h}px; overflow: hidden; color: ${INK}; font-family: Nunito, sans-serif; font-weight: 700">
${body}
${grain(w,h)}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
${js}
}
</script>
</body>
</html>
`);
const boards={},order=[];const add=(k,t,x,y,w,h,i)=>{order.push(k+'.dc.html');boards[k+'.dc.html']={x,y,w,h,title:t,page:'paper',...(i?{is_interactive:true}:{})}};
for(const [k,[t,f]] of Object.entries(S)){n=0;file(k,t,390,844,f(),k==='PaperTry'?`state = { show: '', turn: 0 };
componentWillUnmount() { clearTimeout(this.timer); }
renderVals() {
const s = this.state.show;
return { good: s === 'good', split: s === 'split', great: s === 'great', toss: () => {
clearTimeout(this.timer);
const t = this.state.turn;
this.setState({ show: ['good', 'split', 'great'][t % 3], turn: t + 1 });
this.timer = setTimeout(() => this.setState({ show: '' }), 2000);
} };
}`:undefined,k==='PaperTry'?css:css.split('\n')[0])}
const T3=(m,label,note)=>{M=m;const s=`<div style="display: flex; flex-direction: column; gap: 22px; align-items: stretch"><div>${cutText('+15',74,{lvl:3,tag:'div'})}</div><div style="display: flex; justify-content: center">${pig('feet','pink',180)}</div>${sheet(`${b(label,27)}<br><span style="font-size: 16px">${note}</span>`,{rot:-.6,lvl:3,inner:'text-align: center; line-height: 1.3'})}${btn('Roll again',{h:58,size:28})}</div>`;M=1;return s};
file('PaperDepth','How much depth',860,560,`${bg(id=>`<rect width="860" height="560" fill="${B}"/><rect width="860" height="560" fill="url(#${id}d)"/>`,860,560)}<div style="position: relative; box-sizing: border-box; height: 560px; padding: 34px 40px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px">${T3(.5,'A: light','Close to flat')}${T3(1,'B: medium','Used in these screens')}${T3(1.75,'C: deep','Lifts right off')}</div>`,undefined,css.split('\n')[0]);
file('PaperPigs','Every pig in layers',860,560,`${bg(id=>`<rect width="860" height="560" fill="${Y}"/><rect width="860" height="560" fill="url(#${id}d)"/>`,860,560)}<div style="position: relative; box-sizing: border-box; height: 560px; padding: 34px 40px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px 40px">${[['feet','On Its Feet'],['back','Back Flop'],['nose','Nose Dive'],['cheek','Cheeky Lean'],['sideSpot','Side, spot up'],['sidePlain','Side, plain']].map(([a,t],i)=>`<div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 10px">${pig(a,i%2?'peach':'pink',190)}${sheet(b(t,23),{rot:i%2?1:-1,pad:'3px 14px'})}</div>`).join('')}</div>`);
const go=['PaperHome','PaperLobby','PaperPick','PaperRolled'],g2=['PaperBet','PaperSplash','PaperSplit','PaperWinner'];
go.forEach((k,i)=>add(k,S[k][0],i*470,0,390,844));g2.forEach((k,i)=>add(k,S[k][0],i*470,1240,390,844));
add('PaperTry',S.PaperTry[0],0,2480,390,844,true);add('PaperDepth','Depth options: A, B or C',470,2480,860,560);add('PaperPigs','Every pig, in layers',1410,2480,860,560);
fs.writeFileSync(out+'boards.json',JSON.stringify({boards,order},null,1));
