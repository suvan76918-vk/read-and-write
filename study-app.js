// ---------- marks you give yourself: right (3 points), not right, read but not understood ----------
const MARKS={y:['✓','I got it right','3 points'],n:['✗','Not right yet','0 points'],o:['0','I read it but didn’t understand','0 points']};
st.done=st.done||{};st.log=st.log||[];
const ITEMS={},WHERE={};
for(const k in STUDY)for(const s of STUDY[k].s)for(const g of s.g)for(const i of g.i){ITEMS[i.id]=i;WHERE[i.id]=[k,s]}
const POEM_MARKS=[1,.5,2,.5,.5,.5],PROSE=['Box and Cox','The Dinner Party','Short-Sighted Brothers','Thimmakka'];
const ENG=[...POEMS.map((p,i)=>'eng-poem-'+i),...PROSE.map((p,i)=>'eng-prose-'+i)];
POEMS.forEach((p,i)=>ITEMS['eng-poem-'+i]={id:'eng-poem-'+i,q:p.t,m:5});PROSE.forEach((p,i)=>ITEMS['eng-prose-'+i]={id:'eng-prose-'+i,q:p,m:5});
const stat=id=>st.done[id]?.s||'',setStat=id=>{const s=ALL.find(x=>x.id===id);return full(s)?'y':best(s)?'n':''};
const count=a=>{const c={y:0,n:0,o:0,t:a.length};a.forEach(x=>{if(x)c[x]++});return c};
const secIds=s=>s.g.flatMap(g=>g.i.map(i=>i.id)),engStats=()=>[...ALL.map(s=>setStat(s.id)),...ENG.map(stat)];
const subStats=k=>k==='english'?engStats():STUDY[k].s.filter(s=>!s.again).flatMap(secIds).map(stat);
const mark=(id,s)=>{if(stat(id)===s)delete st.done[id];else{st.done[id]={s,d:day(0)};st.log.push([id,s,day(0)]);if(st.log.length>3000)st.log.shift()}save()};
const bar=c=>`<span class="bar" aria-hidden="true">${['y','n','o'].map(s=>`<i class="${s}" style="width:${100*c[s]/c.t}%"></i>`).join('')}</span>`;
const line=c=>`<span class="cnt"><b class="y">✓ ${c.y}</b> <b class="n">✗ ${c.n}</b> <b class="o">0: ${c.o}</b> <span>${c.t-c.y-c.n-c.o} left</span></span>`;
const markBox=id=>`<div class="mark" role="group" aria-label="How did it go?">${Object.entries(MARKS).map(([s,[a,b,c]])=>`<button class="m-${s}" data-s="${s}" aria-pressed="${stat(id)===s}"><i aria-hidden="true">${a}</i>${b}<small>${c}</small></button>`).join('')}</div>`;
const wireMarks=id=>$$('.mark button').forEach(b=>b.onclick=()=>{mark(id,b.dataset.s);$$('.mark button').forEach(x=>x.setAttribute('aria-pressed',stat(id)===x.dataset.s));msg({y:'Well done. 3 points.',n:'Saved. Try it again later.',o:'Saved. Ask someone to explain this one.','':'Mark removed.'}[stat(id)])});
const link=(id,b,t,c,n='')=>`<button class="big-link" id="${id}"><b>${n?`<em>${n}</em>`:''}${b}</b>${t}${c?bar(c)+line(c):''}</button>`;

// ---------- computer voice for the study answers (Edge has the same three natural voices online) ----------
const synth=window.speechSynthesis;
const pickVoice=()=>{const v=synth?.getVoices()||[],n=st.voice;return v.find(x=>x.name.toLowerCase().includes(n)&&/^en/i.test(x.lang))||v.find(x=>x.lang==={neerja:'en-IN',andrew:'en-US',sonia:'en-GB'}[n])||v.find(x=>/^en/i.test(x.lang))};
synth?.getVoices();
const sayText=t=>t.replace(/AD = AS/g,'A D equals A S').replace(/₹\s?([\d,]+) crores/g,'$1 crore rupees').replace(/₹\s?(\d+(?:,\d+)*)/g,'$1 rupees').replace(/\(₹\)/g,'in rupees').replace(/\(₹ crores\)/g,'in crore rupees').replace(/ = /g,' equals ').replace(/ ÷ /g,' divided by ').replace(/ − /g,' minus ').replace(/−(?=\d)/g,'minus ').replace(/[₀-₉ₙ]/g,c=>' '+('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)+1?'₀₁₂₃₄₅₆₇₈₉'.indexOf(c):'n')+' ').replace(/→/g,', then ').replace(/^([a-z])\) /,'$1. ').replace(/[“”*]/g,'');
// onWord gets the number of the word being spoken and how many words there are
const speak=(t,me,onWord)=>new Promise(done=>{if(!synth){msg('This browser cannot read aloud.');return done()}const s=sayText(t),n=x=>x.split(/\s+/).filter(Boolean).length,u=new SpeechSynthesisUtterance(s),v=pickVoice();if(v){u.voice=v;u.lang=v.lang}u.rate=slow?.7:.92;
 u.onboundary=e=>{if(me===run&&e.name!=='sentence')onWord?.(n(s.slice(0,e.charIndex)),n(s))};u.onend=done;u.onerror=x=>{if(!/cancel|interrupt/.test(x.error))msg('The voice did not start. Press the button again.');done()};window._u=u;synth.speak(u)});
async function readOut(els){hush();const me=run;for(const e of els){if(me!==run)return;e.classList.add('lit');if(els.length>1)e.scrollIntoView({block:'center',behavior:'smooth'});await speak(e.dataset.say||e.textContent,me);if(me===run)e.classList.remove('lit')}}

// ---------- home and subjects ----------
function home(){const keys=['english','civics','economics','commerce'],all=keys.flatMap(subStats),c=count(all),p=n=>100*n/c.t,a=p(c.y),b=a+p(c.n),d=b+p(c.o);
 show('My subjects',`<div class="panel prog"><div class="pie" role="img" aria-label="${c.y} of ${c.t} right" style="background:conic-gradient(var(--ok) ${a}%,var(--bad) 0 ${b}%,#e08e00 0 ${d}%,#e4e0ec 0)"><span>${Math.round(a)}%</span></div><div><h2>${c.y*3} points</h2><p class="tip" style="margin:0">${c.y} of ${c.t} right. Each right answer is 3 points.</p>${line(c)}</div></div>
 <div class="links">${link('english','English','Grammar, literature, my words',count(subStats('english')),1)}${link('civics','Civics','Long, short, very short, definitions',count(subStats('civics')),2)}${link('economics','Economics','Topics, diagrams, answers, definitions',count(subStats('economics')),3)}${link('commerce','Commerce','Commerce and Accountancy',count(subStats('commerce')),4)}</div>
 <div class="act">${btn('seek','Search','main')}${btn('luck','Random question','main')}</div><div class="act">${btn('hist','What I have done')}${btn('bak','Save my progress')}${btn('off','Use on your phone')}${btn('shr','Share')}</div>`);
 on({english,hist:history_,seek:search,luck:surprise,bak:backup,off:offline,shr:share,civics:()=>subject('civics'),economics:()=>subject('economics'),commerce:()=>subject('commerce')})}
function english(){const q=due().length;show('English',`<div class="links">${link('g','Grammar','Spellings and silent letters',count(ALL.map(s=>setStat(s.id))))}${link('l','Literature','Poems and prose, 5 marks',count(ENG.map(stat)))}${link('m','My words',q?q+' to practise today':'Nothing to practise today')}</div>`,home);on({g:grammar,l:literature,m:mine})}
function literature(){show('Literature',`<div class="links">${link('po','Poems','The first three are ready',count(ENG.slice(0,3).map(stat)))}${link('pr','Prose','Answers not written yet',count(ENG.slice(3).map(stat)))}</div>`,english);on({po:()=>engList('poem'),pr:()=>engList('prose')})}
const row=(id,q,m,x='')=>`<button class="row1" data-id="${id}"><i class="st ${stat(id)||'z'}">${stat(id)?MARKS[stat(id)][0]:''}</i><span>${esc(q)}${x?`<small>${x}</small>`:''}</span>${m?`<u>${m} marks</u>`:''}</button>`;
function engList(k){const L=ENG.filter(i=>i.includes(k));show(k==='poem'?'Poems':'Prose',`${k==='prose'?'<p class="tip">ams notes. Tell Claude what you understood, and the answer will be written from your words.’am’s notes. Tell Claude what you understood, and the answer will be written from your words.</p>':''}<div class="list">${L.map(i=>row(i,ITEMS[i].q,5,k==='prose'?'Answer not written yet':'')).join('')}</div>`,literature);
 $$('.row1').forEach((b,n)=>b.onclick=()=>k==='poem'?poemPage(n):prosePage(n))}
function prosePage(n){const id='eng-prose-'+n;show('Prose',`<div class="panel"><h2>${PROSE[n]}</h2><p class="tip">The answer is not written yet. ams notes, then mark how it went.’am’s notes, then mark how it went.</p></div>${markBox(id)}`,()=>engList('prose'));wireMarks(id)}
const half=n=>n===.5?'½':n%1?Math.floor(n)+'½':String(n);
function poemPage(n){const p=POEMS[n],id='eng-poem-'+n,old=st.self?.[id];show('Poems',`<div class="panel"><h2>${p.t} <u class="badge">5 marks</u></h2><p class="tip">The marks beside each part are our practice split, not the official Board scheme.</p>
 ${p.p.map((x,i)=>`<h4>${x.n} <u class="badge r">${half(POEM_MARKS[i])} M</u></h4>${x.l.map(l=>`<p class="ln">${esc(l)}</p>`).join('')}`).join('')}
 <div class="act">${btn('rd','Read aloud','main')}${btn('wr','Write from dictation','main')}${btn('sf','Mark my answer')}</div>${old!==undefined?`<p class="tip">Last time you gave yourself ${half(old)} out of 5.</p>`:''}</div>${markBox(id)}`,()=>engList('poem'));
 wireMarks(id);on({rd:()=>poems(n,'read',0),wr:()=>poems(n,'write',0),sf:()=>selfMark({id,t:p.t,m:5,p:p.p.map((x,i)=>({n:x.n,m:POEM_MARKS[i]})),back:()=>poemPage(n),again:i=>poems(n,'write',i)})})}
function selfMark({id,t:title,m,p:P,back,again}){const got=P.map(()=>null);
 show('Mark my answer',`<div class="panel"><h2>${esc(title)}</h2><p class="tip">Look at your paper and the real answer. Give each part its marks. Be honest: it only shows what to practise.</p>${P.map((x,i)=>{const o=[];for(let v=0;v<=x.m;v+=.5)o.push(v);return `<div class="sm"><b>${esc(x.n)}</b><span class="row small">${o.map(v=>`<button data-i="${i}" data-v="${v}" aria-pressed="false">${half(v)}</button>`).join('')}</span></div>`}).join('')}<p class="score" id="score" role="status"></p><div class="act" id="fx"></div></div>`,back);
 $$('.sm button').forEach(b=>b.onclick=()=>{got[b.dataset.i]=+b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(got.includes(null)){$('#score').textContent=got.filter(x=>x===null).length+' parts left to mark.';return}
  const t=got.reduce((a,x)=>a+x,0),weak=got.map((g,i)=>[P[i].m-g,i]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);st.self={...st.self,[id]:t};save();
  $('#score').textContent=`${half(t)} out of ${m}. `+(!weak.length?'Every part is there.':(t>=m*.8?'Good. ':'')+'Practise this part next: '+P[weak[0][1]].n+'.');
  $('#fx').innerHTML=weak.length?btn('fix','Write this part again','main'):'';on({fix:()=>again(weak[0][1])})})}

function subject(k){const S=STUDY[k];show(S.t,`<div class="links">${S.s.map(s=>link('s_'+s.id,s.t,s.s,count(secIds(s).map(stat)))).join('')}${k==='economics'?link('dgs','Diagrams',Object.keys(DIAGRAMS).length+' to draw, step by step'):''}</div>`,home);
 S.s.forEach(s=>on({['s_'+s.id]:()=>section(k,s.id)}));on({dgs:()=>diagramList(()=>subject(k))})}
let filt='',SEC=null;
function section(k,sid,f=''){const s=STUDY[k].s.find(x=>x.id===sid);filt=f;SEC=[k,s];const F=[['','All'],['z','Left'],['n','✗ Not right'],['o','0 Not understood'],['y','✓ Right']],ok=i=>!f||(stat(i.id)||'z')===f;
 const G=s.g.map(g=>[g.t,g.i.filter(ok)]).filter(g=>g[1].length);
 show(STUDY[k].t+': '+s.t,`${bar(count(secIds(s).map(stat)))}${line(count(secIds(s).map(stat)))}<div class="row small" style="margin-top:10px">${F.map(([v,t])=>`<button data-f="${v}" aria-pressed="${v===f}">${t}</button>`).join('')}</div>${G.map(([t,L])=>`<h3>${esc(t)}</h3><div class="list">${L.map(i=>row(i.id,i.topic||i.q,i.topic||i.d?0:i.m,i.topic?i.read+(i.stars?` <b class="star">${'★'.repeat(i.stars)} in your textbook</b>`:''):i.h?'':'Read it in the textbook: '+i.book)).join('')}</div>`).join('')||'<p class="tip" style="margin-top:16px">Nothing here yet.</p>'}`,()=>subject(k));
 $$('[data-f]').forEach(b=>b.onclick=()=>section(k,sid,b.dataset.f));$$('.row1').forEach(b=>b.onclick=()=>answer(b.dataset.id))}
function answer(id){const i=ITEMS[id],[k,s]=SEC&&secIds(SEC[1]).includes(id)?SEC:WHERE[id],old=st.self?.[id],L=secIds(s),n=L.indexOf(id),back=()=>section(k,s.id,filt);
 const dg=(i.dg||[]).map(d=>`<button class="dgb" data-d="${d}">✎ Draw: ${DIAGRAMS[d].t}</button>`).join('');
 show(STUDY[k].t+': '+s.t,`<div class="panel"><h2>${i.star?'★ ':''}${esc(i.topic||i.q)} ${i.topic||i.d?'':`<u class="badge">${i.m} marks</u>`}</h2>${i.book?`<p class="tip">${i.book}</p>`:''}
 ${i.topic?`<p class="ln">${i.read}</p>`:i.h?`${i.m>1?`<p class="tip">The marks beside each part are our practice split, not the official Board scheme.${old!==undefined?` Last time you gave yourself ${half(old)} out of ${i.m}.`:''}</p>`:''}<div class="act top0">${btn('rl','Read line by line','main')}${btn('wl','Write it','main')}${i.m>1?btn('sm','Mark my answer','main'):''}</div><div class="act top0 small">${btn('all','▶ Read it to me')}${btn('stop','■ Stop')}${btn('keys','Hide key words')}${btn('hide','Hide answer')}</div><div id="ans">${i.h}</div>`:`<p class="ln">The answer is not written yet. Read this in your textbook for now, then mark how it went.</p>`}
 ${dg?`<div class="act">${dg}</div>`:''}${i.to?`<div class="act">${btn('to','Open the question')}</div>`:''}</div>${markBox(id)}<div class="act">${n?btn('pv','← Before'):''}${n<L.length-1?btn('nx','Next →'):''}</div>`,back);
 wireMarks(id);$$('.dgb').forEach(b=>b.onclick=()=>diagram(b.dataset.d,()=>answer(id)));
 const A=$('#ans');if(A){A.querySelectorAll('td').forEach(d=>d.onclick=e=>(e.target.closest('.gap')||d).classList.remove('gap'));A.querySelectorAll('.ln').forEach(p=>p.onclick=e=>{if(e.target.closest('.gap')){e.target.closest('.gap').classList.remove('gap');return}if(!A.classList.contains('off'))readOut([p])});
  // Definitions and plain answers have few bold words, so long words are hidden there
  if(!A.querySelector('.ln b:not(:first-child)')&&A.querySelectorAll('.ln b').length<3)A.querySelectorAll('.ln').forEach(p=>{const w=document.createTreeWalker(p,4),T=[];while(w.nextNode())if(!w.currentNode.parentNode.closest('b'))T.push(w.currentNode);T.forEach(t=>{const x=document.createElement('span');x.innerHTML=esc(t.data).replace(/[A-Za-z’'-]{7,}/g,m=>`<b class="kw">${m}</b>`);t.replaceWith(...x.childNodes)})})}
 on({rl:()=>drill(id,'read',0),wl:()=>drill(id,'write',0),sm:()=>selfMark({id,t:i.q,m:i.m,p:drillParts(i,1).filter(p=>p.m).map(p=>({n:p.n,m:p.m})),back:()=>answer(id),again:n=>{const a=drillParts(i,1).filter(p=>p.m)[n].n;drill(id,'write',Math.max(0,drillParts(i).findIndex(p=>p.n===a)))}}),pv:()=>answer(L[n-1]),nx:()=>answer(L[n+1]),to:()=>answer(i.to),stop:hush,all:()=>{A.classList.remove('off');$('#hide').textContent='Hide answer';readOut([...A.querySelectorAll('h4,.ln,tr')])},
  keys:e=>{const h=A.classList.toggle('kh');hush();e.target.textContent=h?'Show key words':'Hide key words';const B=[...A.querySelectorAll('.ln b,td b')].filter(b=>!/^(Intro|Definition|Conclusion|Example|Meaning)\w*:?$/.test(b.textContent));(B.length?B:A.querySelectorAll('td:not(:first-child)')).forEach(b=>b.classList.toggle('gap',h));if(h)msg('Say the hidden words. Tap a box to check.')},
  hide:e=>{const h=A.classList.toggle('off');hush();e.target.textContent=h?'Show answer':'Hide answer';if(h)msg('Say it or write it. Then press Show answer.')}})}

// ---------- read line by line, then write: the same practice as the poems, for every answer ----------
const lines=t=>t.trim().replace(/\s+/g,' ').replace(/\b(Prof|Govt|Sri|Smt|vs|No|Dr|Cr|Eg)\. /g,'$1.\u00a0').split(/(?<=[A-Za-z)%”"’][a-z)%”"’][.?!][”"]?) (?=[“"(]?[A-Z₹])/).map(x=>x.replace(/\u00a0/g,' '));
function drillParts(i,all){const d=document.createElement('div');d.innerHTML=i.h;const P=[],one=!all&&(i.m<=2||i.d);
 const cur=()=>P[P.length-1]||(P.push({n:'Answer',m:i.m,L:[]}),P[0]);
 for(const e of d.children){if(e.tagName==='H4'){if(!one)P.push({n:e.dataset.say,m:+e.dataset.m,L:[]});continue}
  if(e.classList.contains('tb')){const [H,...R]=[...e.querySelectorAll('tr')].map(r=>[...r.cells]);
   R.forEach(r=>{const c=r.map(x=>x.textContent.trim());if(c.filter(Boolean).length<2)return;cur().L.push({t:c.map((x,j)=>x&&(H[j]?.textContent.trim()?H[j].textContent.trim()+': ':'')+x).filter(Boolean).join('; '),tb:`<table><tr>${H.map(h=>h.outerHTML).join('')}</tr>${r[0].parentNode.outerHTML}</table>`})})}
  else if(!/^(Memory trick|Diagram:)/.test(e.textContent))lines(e.textContent).forEach(t=>cur().L.push({t}))}
 return all?P:P.filter(p=>p.L.length)}
// A long line is dictated a few words at a time, cut at the commas first
const chunks=l=>l.split(/(?<=[.,;:!])(?<!^\d+\.)(?<!\s\d\.)\s/).flatMap(s=>{const w=s.split(' '),k=Math.ceil(w.length/4);return Array.from({length:k},(_,i)=>w.slice(Math.round(i*w.length/k),Math.round((i+1)*w.length/k)).join(' '))});
const SAYMARK={'.':'full stop',',':'comma',';':'semicolon',':':'colon','?':'question mark','!':'exclamation mark'};
function drill(id,M,S){const i=ITEMS[id],P=drillParts(i),part=P[S],L=part.L,key=id+'~'+S,last=S===P.length-1,go=(m,s)=>drill(id,m,s),T=esc(part.n);
 show(M==='read'?'Read':'Write',`<p class="ask"><b>Question:</b> ${esc(i.q)}${i.m?` <u class="badge">${i.m} marks</u>`:''}</p><div class="row" id="mo">${['Read','Write'].map((x,n)=>`<button aria-pressed="${(M==='read'?0:1)===n}">${x}</button>`).join('')}</div>${P.length>1?`<div class="row small" id="pt">${P.map((p,n)=>`<button aria-pressed="${n===S}">${esc(p.n)}${p.m?` (${half(p.m)} M)`:''}</button>`).join('')}</div>`:''}<div class="panel" id="panel"></div>`,()=>answer(id));
 $$('#mo button').forEach((b,n)=>b.onclick=()=>go(n?'write':'read',S));$$('#pt button').forEach((b,n)=>b.onclick=()=>go(M,n));
 const put=h=>$('#panel').innerHTML=h,tap=()=>$$('#panel .w').forEach(s=>s.onclick=()=>{const w=plain(s.textContent);if(w)say(w.toLowerCase())});
 const ends=last?btn('dn','Finished. Back to the answer','main'):btn('np','Next part','main'),end=()=>on({np:()=>go(M,S+1),dn:()=>answer(id)});
 async function hear(n){hush();const me=run,el=$$('.now .w');await speak(L[n].t,me,(a,b)=>{el.forEach(e=>e.classList.remove('on'));el[Math.min(el.length-1,Math.round(a*el.length/b))]?.classList.add('on')});if(me===run)el.forEach(e=>e.classList.remove('on'))}
 function read(n){hush();if(n>=L.length)return readAll();
  put(`<h2>${T}: line ${n+1} of ${L.length}</h2><p class="tip">Listen first. Then read it aloud yourself. Tap a word to hear it alone.</p>${L.map((l,j)=>`<div class="line${j===n?' now':''}">${j===n?words(l.t):esc(l.t)}</div>`).join('')}<div class="act">${btn('hear','▶ Listen')}${n?btn('pl','← Line before'):''}${btn('next','I read it. Next line','main')}</div>`);
  tap();if(n)$('.line.now').scrollIntoView({block:'center'});on({hear:()=>hear(n),pl:()=>{read(n-1);hear(n-1)},next:()=>{read(n+1);if(n+1<L.length)hear(n+1)}})}
 function readAll(){const n=L.map(l=>l.t).join(' ').split(' ').length,old=st.wpm[key];let t0=0;
  put(`<h2>${T}: now read it all</h2><p class="tip">No voice this time. Press Start, read aloud, press Finished. Go at your own speed.</p>${L.map(l=>`<div class="line now">${words(l.t)}</div>`).join('')}<p id="res">${old?'Last time: '+old+' words a minute':''}</p><div class="act">${btn('go','Start','main')}${btn('ag','Line by line again')}${ends}</div>`);
  tap();end();scrollTo(0,0);on({ag:()=>read(0),go:e=>{if(!t0){hush();t0=Date.now();e.target.textContent='Finished';return}
   const w=Math.max(1,Math.round(n*60000/Math.max(1000,Date.now()-t0)));t0=0;e.target.textContent='Read once more';
   if(w>300){$('#res').textContent='That was too quick to count. Press the button and read it aloud.';return}
   const p=st.wpm[key];st.wpm[key]=w;save();$('#res').innerHTML=`<b>${w} words a minute.</b> ${p?(w>p?'Faster than last time ('+p+').':'Last time: '+p+'.'):'This is your starting number.'}`}})}
 const Q=L.flatMap((l,n)=>l.tb?[{tb:l.tb,p:l.t,n}]:chunks(l.t).map(p=>({p,n})));
 const dict=async c=>{hush();const me=run,m=c.match(/[.,;:?!](?=[”")]*$)/);await speak(c,me);if(m&&me===run)await speak(SAYMARK[m[0]],me)};
 function write(n){hush();
  if(n<0){put(`<h2>Write: ${T}</h2><p class="tip">Take a pen and paper. ${part.n==='Answer'?'':'First write the side heading: <b>'+T+'</b>. '}The voice says a few words. Write them, then press Next. Don’t stop to fix spelling. We do that at the end.</p><div class="act">${btn('go','Start','main')}</div>`);on({go:()=>write(0)});return}
  if(n>=Q.length)return check();const q=Q[n];
  put(`<h2>${T}: piece ${n+1} of ${Q.length}</h2><p class="tip">Line ${q.n+1} of ${L.length}${!n||Q[n-1].n!==q.n?' (new line)':''}${q.tb?'. Copy this row into your table.':''}</p>${q.tb?`<div class="tb">${q.tb}</div>`:'<div class="big" id="hint"></div>'}<div class="act">${btn('rep','▶ Say again')}${q.tb?'':btn('peek','First letters')}${btn('nx','I wrote it. Next','main')}</div>`);
  if(!q.tb)dict(q.p);on({rep:()=>q.tb?speak(q.p,(hush(),run)):dict(q.p),peek:()=>{$('#hint').textContent=q.p.split(' ').map(w=>w.replace(/([a-z0-9])[a-z0-9’'-]*/i,'$1__')).join(' ')},nx:()=>write(n+1)})}
 function check(){put(`<h2>Check: ${T}</h2><p class="tip">Look at your paper. Tap each word you spelt wrong. It goes to My words.</p>${L.map(l=>`<div class="line now">${words(l.t)}</div>`).join('')}<div class="act">${btn('ag','Write it again')}${ends}</div>`);end();scrollTo(0,0);on({ag:()=>write(-1)});
  $$('#panel .w').forEach(s=>{const w=plain(s.textContent).toLowerCase();if(!/^[a-z’'-]{2,}$/.test(w))return;const old=st.words[w];s.onclick=()=>{if(s.classList.toggle('bad'))addWord(w);else{if(old)st.words[w]=old;else delete st.words[w];save()}say(w)}})}
 M==='read'?read(0):write(-1)}

function history_(){const by={};st.log.slice().reverse().forEach(([i,s,d])=>{if(ITEMS[i])(by[d]=by[d]||[]).push([i,s])});
 const N={eng:'English',civ:'Civics',eco:'Economics',com:'Commerce',acc:'Accountancy'};
 show('What I have done',Object.entries(by).slice(0,40).map(([d,L])=>`<h3>${d===day(0)?'Today':new Date(d+'T12:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}: ${L.length}</h3><div class="list">${L.map(([i,s])=>`<div class="row1"><i class="st ${s}">${MARKS[s][0]}</i><span>${esc(ITEMS[i].topic||ITEMS[i].q)}<small>${N[i.slice(0,3)]}</small></span></div>`).join('')}</div>`).join('')||'<p class="tip">Nothing yet. Mark one answer and it shows here.</p>',home)}

// ---------- diagrams ----------
function diagramList(back){show('Economics: Diagrams',`<p class="tip">Draw each one on paper while you follow the steps. Then test the labels.</p><div class="sets">${Object.entries(DIAGRAMS).map(([k,d])=>`<button data-d="${k}">${d.t}<small>${d.u}</small></button>`).join('')}</div>`,back);$$('[data-d]').forEach(b=>b.onclick=()=>diagram(b.dataset.d,()=>diagramList(back)))}
const svg=h=>`<svg viewBox="0 0 400 300" class="dg" role="img">${h}</svg>`;
function diagram(k,back,n=0){const D=DIAGRAMS[k],end=n>=D.steps.length-1,S=D.steps[n];
 show('Diagram',`<div class="panel"><h2>${D.t}</h2><p class="tip">${D.u}. Step ${n+1} of ${D.steps.length}</p>${svg((D.swap?'':D.steps.slice(0,n).map(s=>s[1]).join(''))+`<g class="new">${S[1]}</g>`)}<p class="say">${S[0]}</p>${end?`<p class="say good2">${D.end}</p>`:''}
 <div class="act">${btn('hr','▶ Hear it')}${n?btn('pv','← Before'):''}${end?btn('ag','Start again'):btn('nx','I drew it. Next','main')}</div>${end?`<div class="act">${D.swap?'':btn('qz','Test the labels','main')}${D.play?btn('pl','Move it and see','main'):''}</div>`:''}</div>`,back);
 $('.dg').setAttribute('aria-label',D.t+'. '+S[0]);
 on({hr:()=>readOut($$('.say')),pv:()=>diagram(k,back,n-1),nx:()=>diagram(k,back,n+1),ag:()=>diagram(k,back,0),qz:()=>labels(k,back),pl:()=>play(k,back)})}
function play(k,back){const D=DIAGRAMS[k],P=D.play;show('Diagram',`<div class="panel"><h2>${D.t}</h2>${svg(D.steps.map(s=>s[1]).join('')+'<g id="mv" class="mv"></g>')}<p class="say" id="pt" role="status"></p><label class="rng">${P.lab}<input type="range" id="rg" min="${P.min}" max="${P.max}" step="${P.step}" value="${P.v}"></label></div>`,()=>diagram(k,back,D.steps.length-1));
 const go=()=>{const [h,t]=P.f(+$('#rg').value);$('#mv').innerHTML=h;$('#pt').textContent=t};$('#rg').oninput=go;go()}
function labels(k,back){const D=DIAGRAMS[k];show('Test the labels',`<div class="panel"><h2>${D.t}</h2><p class="tip">Tap a label below, then tap the box where it goes.</p>${svg(D.steps.map(s=>s[1]).join(''))}<div class="row chips"></div><p class="score" id="score" role="status"></p><div class="act" id="fx"></div></div>`,()=>diagram(k,back,D.steps.length-1));
 const G=$$('.dg .lb'),names=G.map(g=>g.dataset.l);let pick=null,wrong=0,left=G.length;
 G.forEach(g=>{const b=g.firstChild.getBBox(),w=Math.max(30,b.width+8),x=b.x+b.width/2-w/2;g.insertAdjacentHTML('beforeend',`<rect class="hid" x="${x}" y="${b.y-4}" width="${w}" height="${b.height+8}" rx="5"/><text class="qm" x="${x+w/2}" y="${b.y+b.height-3}" text-anchor="middle">?</text>`);g.firstChild.style.visibility='hidden';g.setAttribute('tabindex',0);g.setAttribute('role','button');g.setAttribute('aria-label','Empty label');
  const go=()=>{if(g.classList.contains('okd'))return;if(!pick){msg('Tap a label first.');return}if(pick.textContent===g.dataset.l){g.classList.add('okd');g.querySelectorAll('.hid,.qm').forEach(e=>e.remove());g.firstChild.style.visibility='';g.setAttribute('aria-label',g.dataset.l);pick.remove();pick=null;if(!--left){$('#score').textContent=wrong?`Done, with ${wrong} wrong ${wrong===1?'try':'tries'}. Now draw it from memory.`:'All right the first time. Now draw it from memory.';$('#fx').innerHTML=btn('ag','Test again');on({ag:()=>labels(k,back)})}}else{wrong++;msg('Not that one. Try another box.')}};
  g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
 names.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).forEach(([,x])=>{const b=document.createElement('button');b.textContent=x;b.setAttribute('aria-pressed',false);b.onclick=()=>{pick=b;$$('.chips button').forEach(o=>o.setAttribute('aria-pressed',o===b))};$('.chips').append(b)})}

voices();on({look:()=>looks(),home,back:()=>goBack?.(),slow:e=>{slow=!slow;e.target.setAttribute('aria-pressed',slow)}});
// The phone's back button goes one screen back inside the app
history.pushState(1,'');onpopstate=()=>{if(goBack){history.pushState(1,'');goBack()}};
home();
