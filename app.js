const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const btn=(id,t,c='')=>`<button id="${id}" class="${c}">${t}</button>`;
const on=o=>{for(const k in o){const b=document.getElementById(k);if(b)b.onclick=o[k]}};
const ROM=['i','ii','iii','iv','v','vi','vii','viii','ix','x'],num=n=>(ROM[n]||n+1)+'.';

// Saved on this computer only. Words and speeds from the first practice page are picked up too.
const K='read-write-app';let st={words:{},wpm:{},sets:{},voice:'neerja'};
try{const old=JSON.parse(localStorage.getItem('eng-poems-practice')||'{}'),now=JSON.parse(localStorage.getItem(K)||'null');st={...st,...(now||old)}}catch{}
const low={};for(const w in st.words)low[w.toLowerCase()]=st.words[w];st.words=low;
const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch{}};
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const due=()=>Object.keys(st.words).filter(w=>st.words[w].d<=day(0));
const addWord=w=>{w=w.toLowerCase();if(!w)return;st.words[w]={s:0,d:day(0)};save()};
let mt;const msg=t=>{$('#msg').textContent=t;clearTimeout(mt);if(t)mt=setTimeout(()=>$('#msg').textContent='',5000)};

// ---------- voice ----------
const VOICES={neerja:'Neerja (Indian)',andrew:'Andrew (American)',sonia:'Sonia (British)'};
let slow=false,run=0,cur=null;
const hush=()=>{run++;window.speechSynthesis?.cancel();cur?.pause();cur=null;$$('.lit').forEach(e=>e.classList.remove('lit'));$$('.w.on').forEach(e=>e.classList.remove('on'))};
const clip=(key,me)=>new Promise(done=>{const f=AUD[key];if(me!==run)return done();if(!f)return /^[a-z]/i.test(key)?speak(key,me).then(done):done();const a=cur=new Audio(`audio/${st.voice}/${f}.mp3`);a.playbackRate=slow?.78:1;
 a.onended=done;a.onpause=()=>{if(me!==run)done()};a.onerror=()=>{msg('This sound is missing.');done()};a.play().catch(e=>{if(e.name!=='AbortError')msg('Press the button again to hear it.');done()})});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Each step: a clip name, or [clip name, element to light up]
async function say(...steps){hush();const me=run;for(const s of steps){if(me!==run)return;const [k,el]=[].concat(s);el?.classList.add('lit');await clip(k,me);el?.classList.remove('lit');if(me===run)await wait(130)}}
const spell=(w,box)=>{box.innerHTML=[...w].map(c=>`<span class="lt">${esc(c)}</span>`).join('');const L=[...box.children];say(w.toLowerCase(),...L.map((e,i)=>['@'+w[i].toUpperCase(),e]).filter(x=>AUD[x[0]]),w.toLowerCase())};
const parts=w=>CUT[w.toLowerCase()]||'';

// ---------- screens ----------
let goBack=null;
function show(title,html,back=null){hush();msg('');goBack=back;$('#title').textContent=title;$('#main').innerHTML=html;$('#home').hidden=$('#back').hidden=!back;scrollTo(0,0)}
const ALL=[...SETS,...SILENT],best=s=>st.sets[s.id]||0,full=s=>best(s)>=s.q.length;
function grammar(){const cards=a=>a.map(s=>`<button data-id="${s.id}" class="${full(s)?'full':''}">${s.t}<small>${best(s)?'Best: '+best(s)+' of '+s.q.length:s.q.length+' words'}${s.tag?'. '+s.tag+' exam':''}</small></button>`).join('');
 show('Grammar',`<h2>Spellings: Textbook 1</h2><p class="tip">Exam question 13, pages 93 and 94. Missing letters: any 8 words, 4 marks.</p><div class="sets">${cards(SETS.slice(0,3))}</div>
 <h3>Missing letters</h3><div class="sets">${cards(SETS.slice(3))}</div>
 <h2 style="margin-top:30px">Silent letters: Textbook 1</h2><p class="tip">Exam question 14, page 95. Any 8 words, 4 marks.</p><div class="sets">${cards(SILENT)}</div>`,english);
 $$('.sets button').forEach(b=>b.onclick=()=>exercise(ALL.find(s=>s.id===b.dataset.id)))}

const TIP={blank:'Press ▶ to hear the word. Type the missing letters. Then write the whole word on paper.',fix:'Each word is spelt wrong. Press ▶ to hear it, then type it correctly.',pick:'Tap the right word.',silent:'Press ▶ to hear the word. Tap every letter you cannot hear.'};
function exercise(s){const body=q=>s.k==='blank'?`${esc(q.a)}<input maxlength="4" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Missing letters">${esc(q.b)}`:
  s.k==='fix'?`${q.bad} <input class="long" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Correct spelling of ${q.bad}">`:
  s.k==='pick'?`<span class="sent">${esc(q.a)}${q.c.map(c=>`<button class="ch" aria-pressed="false">${c}</button>`).join('')}${esc(q.b)}</span>`:
  [...q.w].map((c,i)=>`<button class="lt" data-i="${i}" aria-pressed="false">${c}</button>`).join('');
 show(s.id[0]==='s'?'Silent letters':'Spellings',`<div class="panel"><h2>${s.t}${s.tag?' ('+s.tag+' exam)':''}</h2><p class="tip">${TIP[s.k]}</p>
 ${s.q.map((q,i)=>`<div class="q"><span class="n">${num(i)}</span>${s.k==='pick'?'<span></span>':'<button class="pl" aria-label="Hear word '+(i+1)+'">▶</button>'}<div class="word">${body(q)}</div><div class="res"></div></div>`).join('')}
 <p class="score" id="score" role="status"></p><div class="act">${btn('check','Check my answers','main')}${btn('again','Clear and try again')}${btn('bk','All exercises')}</div></div>`,grammar);
 const R=$$('.q'),ins=$$('.word input');
 R.forEach((r,i)=>{const p=r.querySelector('.pl');if(p)p.onclick=()=>say(s.q[i].w.toLowerCase())});
 ins.forEach((x,i)=>x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ins[i+1]?ins[i+1].focus():$('#check').focus()}});
 $$('.ch').forEach(b=>b.onclick=()=>{b.parentNode.querySelectorAll('.ch').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $$('.word .lt').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
 on({bk:grammar,again:()=>exercise(s),check:()=>{hush();let right=0,tried=0;
  s.q.forEach((q,i)=>{const r=R[i],res=r.querySelector('.res');let mine='',ok=false,hint='';
   if(s.k==='blank'||s.k==='fix'){mine=ins[i].value.trim().toLowerCase();ok=q.ok.includes(mine);
    // typing the whole word also counts
    if(s.k==='blank'&&!ok)ok=q.ok.some(o=>q.a+o+q.b===mine);
    if(!ok&&q.also?.includes(mine))hint=` “${esc(q.a+mine+q.b)}” is a real word too, but the book's answer is this one.`}
   else if(s.k==='pick'){mine=r.querySelector('.ch[aria-pressed=true]')?.textContent||'';ok=mine===q.w}
   else{const t=[...r.querySelectorAll('.word .lt[aria-pressed=true]')].map(b=>+b.dataset.i);mine=t.join();ok=mine===q.i.join();
    if(!ok&&t.length&&t.every(n=>q.i.includes(n)))hint=' You found part of it.'}
   if(mine)tried++;if(ok)right++;
   const w=s.k==='blank'?`${q.a}<mark>${ok&&q.ok.includes(mine)?mine:q.ok[0]}</mark>${q.b}`:s.k==='silent'?[...q.w].map((c,n)=>q.i.includes(n)?`<mark>${c}</mark>`:c).join(''):q.w;
   const other=s.k==='blank'&&q.ok[1]?` The book also accepts “${q.a+q.ok.find(o=>o!==(ok?mine:q.ok[0]))+q.b}”.`:'';
   res.innerHTML=(ok?'<span class="ok1">Right.</span> ':`<span class="no1">${mine?'Not yet.':'Left empty.'}</span> `)+`Answer: <b>${w}</b>${parts(q.w)?` (${parts(q.w)})`:''}.${hint}${other}${q.note?' '+esc(q.note):''}<br><button class="sp">▶ Spell it</button>${q.s?' <button class="se">▶ Sentence</button>':''} <span class="box"></span>`;
   res.querySelector('.sp').onclick=()=>spell(q.w,res.querySelector('.box'));const se=res.querySelector('.se');if(se)se.onclick=()=>say(q.s);
   if(!ok&&mine)addWord(q.w)});
  if(!tried){R.forEach(r=>r.querySelector('.res').innerHTML='');$('#score').textContent='Try at least one word first.';return}
  if(right>best(s)){st.sets[s.id]=right;save()}
  const m=Math.min(8,right)/2,ex=/^[es]\d/.test(s.id)&&s.id!=='s0';
  $('#score').textContent=`${right} of ${s.q.length} right.`+(ex?` In the exam that is ${m} out of 4 marks.`:'')+(right<s.q.length?' The words you got wrong are in My words.':' All correct. This one is done.');$('#score').scrollIntoView({block:'center'})}})}

function mine(){const q=due(),n=Object.keys(st.words).length;
 if(!q.length){show('My words',`<div class="panel"><h2>${n?'Nothing to practise today':'No words yet'}</h2><p class="tip">${n?n+' saved. Each one comes back on its day.':'Words you get wrong come here by themselves. They come back after 1, 3 and 7 days.'}</p></div>`,english);return}
 const w=q[0],name=Object.values(POEMS).flatMap(p=>p.w).find(x=>x.toLowerCase()===w)||w;
 show('My words',`<div class="panel"><h2>${q.length} to practise</h2><p class="tip">Listen. Say the parts aloud. Write it on paper. Then press Show.</p><div class="big" id="hint">?</div><div class="act" id="a">${btn('rep','▶ Say it')}${btn('see','Show','main')}</div></div>`,english);
 say(w);on({rep:()=>say(w),see:()=>{$('#hint').innerHTML='<span id="sb"></span>'+(parts(w)?`<small>${parts(w)}</small>`:'');spell(name,$('#sb'));
  $('#a').innerHTML=btn('no','Not yet')+btn('yes','I got it right','good');
  const set=s=>{st.words[w]={s,d:day([1,1,3,7][s])};save();mine()};on({no:()=>set(0),yes:()=>set(Math.min(3,st.words[w].s+1))})}})}

// ---------- poems ----------
const plain=w=>w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,'').replace(/['’]s?$/,'');
const words=l=>l.split(' ').map(w=>`<span class="w">${esc(w)}</span>`).join(' ');
const MARK={'.':'#full stop',',':'#comma',';':'#semicolon','!':'#exclamation mark'};
function poems(P,M,S){const poem=POEMS[P],part=poem.p[S],L=part.l,key=P+'-'+S,last=S===poem.p.length-1,go=(p,m,s)=>poems(p,m,s);
 const tabs=(id,a,c)=>`<div class="row ${id==='pt'?'small':''}" id="${id}">${a.map((x,n)=>`<button aria-pressed="${n===c}">${x}</button>`).join('')}</div>`;
 show('Literature',tabs('po',POEMS.map(p=>p.t),P)+tabs('mo',['Read','Write'],M==='read'?0:1)+tabs('pt',poem.p.map(p=>p.n),S)+'<div class="panel" id="panel"></div>',()=>poemPage(P));
 const tab=(id,f)=>[...document.getElementById(id).children].forEach((b,n)=>b.onclick=()=>f(n));
 tab('po',n=>go(n,M,0));tab('mo',n=>go(P,n?'write':'read',S));tab('pt',n=>go(P,M,n));
 const put=h=>{$('#panel').innerHTML=h},tap=()=>$$('#panel .w').forEach(s=>s.onclick=()=>say(plain(s.textContent).toLowerCase()));
 async function hear(i){const l=L[i],el=$$('.now .w');hush();const me=run,T=(TIMES[st.voice]||{})[AUD[l]]||[],iv=setInterval(()=>{if(me!==run)return clearInterval(iv);if(!cur)return;
   // light the word being spoken: spoken words are matched to the line in order
   let k=-1;T.forEach(([t],n)=>{if(t<=cur.currentTime+.04)k=n});el.forEach(e=>e.classList.remove('on'));if(k>=0)el[Math.min(map[k]??0,el.length-1)]?.classList.add('on')},50);
  const norm=s=>s.toLowerCase().replace(/’/g,"'").replace(/[^a-z0-9']/g,'');let at=0;const map=T.map(([,t])=>{const n=norm(t);for(let j=at;j<Math.min(at+3,el.length);j++)if(norm(el[j].textContent).includes(n)){at=j;return j}return at});
  await clip(l,me);clearInterval(iv);if(me===run)el.forEach(e=>e.classList.remove('on'))}
 function read(i){hush();if(i>=L.length)return readAll();
  put(`<h2>${part.n}: line ${i+1} of ${L.length}</h2><p class="tip">Listen first. Then read it aloud yourself. Tap a word to hear it alone.</p>${L.map((l,n)=>`<div class="line${n===i?' now':''}">${n===i?words(l):esc(l)}</div>`).join('')}<div class="act">${btn('hear','▶ Listen')}${btn('next','I read it. Next','main')}</div>`);
  tap();on({hear:()=>hear(i),next:()=>{read(i+1);if(i+1<L.length)hear(i+1)}})}
 function readAll(){const n=L.join(' ').split(' ').length,old=st.wpm[key];let t0=0;
  put(`<h2>${part.n}: now read it all</h2><p class="tip">No voice this time. Press Start, read aloud, press Finished. Go at your own speed.</p>${L.map(l=>`<div class="line now">${words(l)}</div>`).join('')}<p id="res">${old?'Last time: '+old+' words a minute':''}</p><div class="act">${btn('go','Start','main')}${btn('ag','Line by line again')}${last?'':btn('np','Next part')}</div>`);
  tap();on({go:e=>{if(!t0){hush();t0=Date.now();e.target.textContent='Finished';return}
   const w=Math.max(1,Math.round(n*60000/Math.max(1000,Date.now()-t0)));t0=0;e.target.textContent='Read once more';
   if(w>300){$('#res').textContent='That was too quick to count. Press the button and read it aloud.';return}
   const p=st.wpm[key];st.wpm[key]=w;save();$('#res').innerHTML=`<b>${w} words a minute.</b> ${p?(w>p?'Faster than last time ('+p+').':'Last time: '+p+'.'):'This is your starting number.'}`},ag:()=>read(0),np:()=>go(P,M,S+1)})}
 const Q=part.d.flatMap((d,n)=>d.map(p=>({p,n})));
 const dict=c=>{const m=c.match(/[.,;!](?=[”)]*$)/);say('~'+c,...(m?[MARK[m[0]]]:[]))};
 function write(i){hush();
  if(i<0){put(`<h2>Write: ${part.n}</h2><p class="tip">Take a pen and paper. The voice says a few words. Write them, then press Next. Don't stop to fix spelling. We do that at the end.</p><div class="act">${btn('go','Start','main')}</div>`);on({go:()=>write(0)});return}
  if(i>=Q.length)return check();const c=Q[i].p;
  put(`<h2>${part.n}: piece ${i+1} of ${Q.length}</h2><p class="tip">Sentence ${Q[i].n+1} of ${L.length}${!i||Q[i].n!==Q[i-1].n?' (new sentence)':''}</p><div class="big" id="hint"></div><div class="act">${btn('rep','▶ Say again')}${btn('peek','First letters')}${btn('nx','I wrote it. Next','main')}</div>`);
  dict(c);on({rep:()=>dict(c),peek:()=>{$('#hint').textContent=c.split(' ').map(w=>w.replace(/([a-z0-9])[a-z0-9’'-]*/i,'$1__')).join(' ')},nx:()=>write(i+1)})}
 function check(){put(`<h2>Check: ${part.n}</h2><p class="tip">Look at your paper. Tap each word you spelt wrong. It goes to My words.</p>${L.map(l=>`<div class="line now">${words(l)}</div>`).join('')}<div class="act">${btn('ag','Write it again')}${last?'':btn('np','Next part','main')}</div>`);
  $$('#panel .w').forEach(s=>{const w=plain(s.textContent).toLowerCase();if(!AUD[w]||/^\d/.test(w))return;const old=st.words[w];s.onclick=()=>{if(s.classList.toggle('bad'))addWord(w);else{if(old)st.words[w]=old;else delete st.words[w];save()}say(w)}});
  on({ag:()=>write(-1),np:()=>go(P,M,S+1)})}
 M==='read'?read(0):write(-1)}

const voices=()=>{$('#voices').innerHTML=Object.keys(VOICES).map(v=>`<button data-v="${v}" aria-pressed="${v===st.voice}">${VOICES[v].replace(/ (\(.*\))/,'<em> $1</em>')}</button>`).join('');$$('#voices button').forEach(b=>b.onclick=()=>{st.voice=b.dataset.v;save();voices();say('keep','going')})};
if(!VOICES[st.voice])st.voice='neerja';
