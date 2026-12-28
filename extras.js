// Search, random question, easy reading, progress backup, offline use and sharing.

// ---------- easy reading ----------
const BG={cream:'Cream',white:'White',blue:'Blue',green:'Green',dark:'Dark'},SIZE=['Normal','Big','Bigger'];
st.look={size:0,bg:'cream',space:false,...st.look};
const applyLook=()=>{const l=st.look,h=document.documentElement;h.dataset.bg=BG[l.bg]?l.bg:'cream';h.dataset.size=SIZE[l.size]?l.size:0;h.classList.toggle('space',!!l.space);
 $('meta[name=theme-color]').content={cream:'#fffaf0',white:'#ffffff',blue:'#e8f2fb',green:'#ecf6ea',dark:'#14130f'}[h.dataset.bg]};
function looks(){const pick=(key,list)=>`<div class="row" data-k="${key}">${list.map(([v,t])=>`<button data-v="${v}" aria-pressed="${String(st.look[key])===String(v)}">${t}</button>`).join('')}</div>`;
 show('Easy reading',`<div class="panel"><h2>Text size</h2>${pick('size',SIZE.map((t,i)=>[i,t]))}<h3>Page colour</h3>${pick('bg',Object.entries(BG))}<h3>Space between letters and words</h3>${pick('space',[[false,'Normal'],[true,'Wide']])}<p class="ln">Read this line to check. The quick brown fox jumps over the lazy dog.</p></div>`,home);
 $$('[data-k] button').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.k,v=b.dataset.v;st.look[k]=k==='size'?+v:k==='space'?v==='true':v;save();applyLook();b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))})}

// ---------- open any question from anywhere ----------
function openItem(id){if(id.startsWith('eng-poem-'))return poemPage(+id.slice(9));if(id.startsWith('eng-prose-'))return prosePage(+id.slice(10));SEC=null;filt='';answer(id)}
const NAMES={eng:'English',civ:'Civics',eco:'Economics',com:'Commerce',acc:'Accountancy'};
const textOf=h=>{const d=document.createElement('div');d.innerHTML=(h||'').replace(/></g,'> <');return d.textContent};
let INDEX,lastQ='';
function search(){INDEX=INDEX||Object.values(ITEMS).map(i=>({id:i.id,q:i.topic||i.q,all:((i.topic||'')+' '+i.q+' '+textOf(i.h)).toLowerCase()}));
 show('Search',`<input id="find" type="search" placeholder="Type a word, like demand" aria-label="Search all questions and answers" autocomplete="off"><p class="tip" id="found" role="status"></p><div class="list" id="hits"></div>`,home);
 const go=()=>{lastQ=$('#find').value;const w=lastQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!w.length){$('#found').textContent='Search all questions and answers.';$('#hits').innerHTML='';return}
  const inQ=x=>w.every(t=>x.q.toLowerCase().includes(t)),H=INDEX.filter(x=>w.every(t=>x.all.includes(t))).sort((a,b)=>inQ(b)-inQ(a));
  $('#found').textContent=H.length?H.length+(H.length===1?' question':' questions')+(H.length>40?'. Showing the first 40.':''):'Nothing found. Try a shorter word.';
  $('#hits').innerHTML=H.slice(0,40).map(x=>row(x.id,x.q,0,NAMES[x.id.slice(0,3)])).join('');
  $$('#hits .row1').forEach(b=>b.onclick=()=>{openItem(b.dataset.id);goBack=search})};
 $('#find').oninput=go;$('#find').value=lastQ;go();if(!lastQ)$('#find').focus()}

// ---------- one random question: wrong ones first, then ones not tried ----------
function surprise(){const L=Object.values(ITEMS).filter(i=>i.h&&stat(i.id)!=='y');
 if(!L.length){msg('You have marked every ready answer right.');return}
 const weak=L.filter(i=>stat(i.id)),pool=weak.length&&Math.random()<.6?weak:L,i=pool[Math.floor(Math.random()*pool.length)];
 openItem(i.id);$('#main').insertAdjacentHTML('afterbegin','<div class="act top0">'+btn('again','Another random question')+'</div>');
 // the answer starts hidden, so say it first
 $('#hide')?.click();on({again:surprise});goBack=home;$('#home').hidden=false}

// ---------- marks are kept on one device, so let them be moved ----------
function backup(){show('Save my progress',`<div class="panel"><h2>Move your marks to another device</h2><p class="tip">Your marks and words are kept only in this browser. Save a file here, then open it on the other device.</p><div class="act">${btn('out','Save a progress file','main')}${btn('in','Open a progress file')}</div><input type="file" id="file" accept=".json,application/json" hidden></div>`,home);
 on({out:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(st)],{type:'application/json'}));a.download='my-study-progress-'+day(0)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);msg('Saved in your downloads.')},in:()=>$('#file').click()});
 $('#file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;const n=clean(JSON.parse(await f.text()));
   // add to what is already here, never wipe it
   const seen=new Set(st.log.map(String));st.words={...st.words,...n.words};st.done={...st.done,...n.done};st.sets={...st.sets,...n.sets};st.wpm={...st.wpm,...n.wpm};st.self={...st.self,...n.self};st.log=[...st.log,...n.log.filter(x=>!seen.has(String(x)))].sort((a,b)=>a[2]<b[2]?-1:a[2]>b[2]?1:0).slice(-3000);save();msg('Progress added.');home()}
  catch{msg('That is not a progress file from this app.')}}}
// A file from outside is rebuilt field by field, so nothing unexpected reaches the page
function clean(o){if(!o||typeof o!=='object'||!o.words||!o.done)throw 0;const date=d=>/^\d{4}-\d\d-\d\d$/.test(d),
  pick=(src,ok)=>Object.fromEntries(Object.entries(src||{}).filter(([k,v])=>/^[\w~’' -]{1,160}$/.test(k)&&k!=='__proto__'&&ok(v)));
 return{words:pick(o.words,v=>v&&Number.isInteger(v.s)&&date(v.d)),done:pick(o.done,v=>v&&MARKS[v.s]&&date(v.d)),sets:pick(o.sets,Number.isFinite),wpm:pick(o.wpm,Number.isFinite),self:pick(o.self,Number.isFinite),log:(Array.isArray(o.log)?o.log:[]).filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&Object.hasOwn(MARKS,x[1])&&date(x[2])).map(x=>x.slice(0,3))}}

// ---------- phone: add to home screen, use without internet ----------
let installAsk=null,saving=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installAsk=e});
function offline(){const web=location.protocol.startsWith('http')&&'serviceWorker'in navigator&&'caches'in window;
 show('Use on your phone',`<div class="panel"><h2>Add it to your home screen</h2><p class="ln"><b>Android (Chrome):</b> tap the three dots, then “Add to Home screen”.</p><p class="ln"><b>iPhone (Safari):</b> tap Share, then “Add to Home Screen”.</p>${installAsk?`<div class="act">${btn('inst','Add to home screen','main')}</div>`:''}
 <h3>Without internet</h3>${web?`<p class="tip">The questions and answers work offline after one visit. Save the recorded voice of ${VOICES[st.voice]} (about 7 MB) for spellings and poems.</p><div class="act">${btn('dl','Save the voice on this device','main')}</div><p class="score" id="prog" role="status"></p>`:'<p class="tip">Open the website link to use this.</p>'}</div>`,home);
 on({inst:()=>{installAsk.prompt();installAsk=null},dl:async()=>{if(saving)return;saving=true;const voice=st.voice,say_=t=>{const p=$('#prog');if(p)p.textContent=t};
  try{const c=await caches.open('audio'),L=[...new Set(Object.values(AUD))].map(f=>`audio/${voice}/${f}.mp3`);
   for(let n=0;n<L.length;n+=12){await Promise.all(L.slice(n,n+12).map(async u=>{if(!await c.match(u))await c.add(u)}));say_(Math.round(100*Math.min(L.length,n+12)/L.length)+'% saved')}
   say_('Done. The voice works without internet now.')}
  catch{say_('It stopped. Check the internet and press the button again.')}saving=false}})}

async function share(){const d={title:'Say it, then write it',url:location.href};
 try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.url);msg('Link copied.')}}catch(e){if(e.name!=='AbortError')msg('Copy the link from the address bar.')}}

applyLook();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
