const $=s=>document.querySelector(s), main=$('main'),dlg=$('dialog')
const paths={sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',miss:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9l6 6m0-6-6 6',
cards:'M6 5H3v16h14v-2 M8 3h13v13H8Z',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
folder:'M2 7V4h7l3 3h10v13H2Z M2 10h20',
moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
settings:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
plus:'M5 12h14M12 5v14',down:'M6 9l6 6 6-6',x:'M6 6l12 12M18 6 6 18',
letters:'M3 19 9 5l6 14M5 15h8M17 9h4v10h-4v-5h4',
list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
flip:'M3 10a9 9 0 0 1 15-5l3 3m0-5v5h-5M21 14a9 9 0 0 1-15 5l-3-3m0 5v-5h5',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
eye:'M2 12Q12 -4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(t,f,c='',i='',label='')=>'<button class="'+c+'" onclick="'+f+'" '+(label?'aria-label="'+label+'" title="'+label+'"':'')+'>'+(i?ic(i):'')+t+'</button>'
const icon=(i,t,f)=>btn('',f,'icon',i,t)
const fontLists={
 a:[['Без засечек','SansArabic'],['Куфи','KufiArabic'],['Насх · классический','NaskhArabic'],['Дамаск (iOS)','Damascus,serif'],['Системный','system-ui'],['С засечками','serif'],['Моноширинный','monospace']],
 r:[['Ното Санс','Sans'],['Ното Сериф','Serif'],['Times New Roman','"Times New Roman",serif'],['Arial','Arial,sans-serif'],['Системный','system-ui'],['Georgia','Georgia,serif'],['Ното Моно','SansMono']]
}
let storageOK=true
function readState(){
try{return JSON.parse(localStorage.getItem('arabus1')||'{}')}
catch{storageOK=false;return {}}
}
let d={own:[],removed:[],scores:{},src:0,af:2,rf:0,as:64,rs:30,night:false,rev:false,...readState()}
d.folders??=[{id:-1,title:'Мои слова'}]
d.serial??=-1
d.src=-1
const tones=['#24252a','#243850','#253e34','#57313a','#48344d','#503e31','#2b4449','#39374d','#564c33','#364339','#213e38','#86462f']
function bindBook(f){
let options=tones.filter(t=>!d.folders.some(x=>x.tone===t))
if(!options.length)options=tones.filter(t=>t!==d.folders.at(-1)?.tone)
f.tone=options[Math.floor(Math.random()*options.length)]
return f
}
if(d.folders.some(f=>!f.tone)){
for(let f of d.folders)if(!f.tone)bindBook(f)
save()
}
let advance,cardQueue=null,spelling=[]
function cancelTurn(){clearTimeout(advance);advance=null}

let tab=2,mode=0,cur=null,show=false,result=null,picks=[],tiles=[],manual=false,timer,query=''
function capital(s){return s.replace(/[а-яё]/i,c=>c.toUpperCase())}
let lesson=0
function folder(id=d.src){return d.folders.find(f=>f.id===id)}
function selectLesson(n,t=1){lesson=n;go(t)}
function showContents(){view="index";lesson=0;go(3)}
function contents(){
const f=folder()
let rows=d.own.filter(w=>w.p===f.id)
let groups=new Map()
for(const w of rows){
 const n=w.lesson||0
 if(!groups.has(n))groups.set(n,[])
 groups.get(n).push(w)
}
return btn('Курсы','go(2)','crumb','folder')+'<h1 style="font-size:clamp(22px,5vw,30px);overflow-wrap:anywhere">'+esc(f.title)+'</h1>'+'<section class="box stack"><div class="row between"><b>Карточек — '+rows.length+'</b>'+btn('Обложка','folderForm('+f.id+')','icon','book')+'</div><small>Заверши урок, чтобы открыть его слова и фразы в нижнем меню.</small><input type="search" placeholder="Номер урока или слово" oninput="filterLessons(this.value)"></section><div id="lessons">'+[...groups.keys()].sort((a,b)=>a-b).map(n=>{
const a=groups.get(n),k=a.filter(done).length
return '<section class="box '+(f.finished?.includes(n)?'ok':'')+'" data-n="'+n+'"><div class="row between"><div><h2>'+(n?'Урок '+n:'Дополнения')+'</h2><small>Усвоено '+k+' из '+a.length+(f.partial?.includes(n)?' · Неполный урок':'')+'</small></div><div class="row">'+btn('Открыть','readImported('+n+')')+(f.finished?.includes(n)?'✓ Пройден':btn('Проверка','importedCheck('+n+')','primary'))+'</div></div><progress value="'+k+'" max="'+a.length+'"></progress></section>'
}).join('')+'</div><p id="noLesson" hidden>Ничего не найдено</p>'
}
function filterLessons(q){
q=clean(q).toLowerCase()
const ids=new Set(d.own.filter(w=>w.p===d.src&&clean(w.a+' '+w.r).toLowerCase().includes(q)).map(w=>w.lesson))
let count=0
for(const el of document.querySelectorAll('#lessons section')){
 el.hidden=q!==''&&!ids.has(+el.dataset.n)&&el.dataset.n!==q
 if(!el.hidden)count++
}
$('#noLesson').hidden=!!count
}
function importCourse(book){
if(book?.arabusBook!==1||typeof book.title!=='string'||!book.title.trim()||!Array.isArray(book.lessons)||!book.lessons.length||book.lessons.length>1000)throw Error()
const prev=d
if([guideName,textbook.title].includes(book.title))throw Error()
const old=d.folders.find(x=>x.course&&x.title===book.title)
const p=old?.id??(d.serial-1)
const f={id:p,title:book.title,course:true,finished:old?.finished||[],solved:old?.solved||[],sentences:readLines(book.sentences??old?.sentences),rev:old?.rev===true,mark:old?.mark,tone:old?.tone||'#213e38',partial:Array.isArray(book.partial)?book.partial.filter(Number.isInteger):[]}
const own=[...d.own]
const seen=new Set(own.filter(w=>w.p===p).map(w=>[w.lesson,...(w.original||[w.a,w.r])].join('|')))
for(const [index,list] of book.lessons.entries()){
 if(!Array.isArray(list))throw Error()
 for(const pair of list){
 if(!Array.isArray(pair)||pair.length!==2||pair.some(s=>typeof s!=='string'||!s.trim()||s.length>500))throw Error()
 const a=pair[0],r=capital(pair[1]),lesson=index+1,key=[lesson,a,r].join('|')
 if(seen.has(key))continue
 seen.add(key);own.push({id:makeId(),p,lesson,a,r})
 }
}
if(!own.some(w=>w.p===p))throw Error()
d={...d,courseVersion:book===textbook?1:d.courseVersion,serial:Math.min(d.serial,p),folders:[f,...d.folders.filter(x=>x.id!==p)],own}
try{localStorage.setItem('arabus1',JSON.stringify(d))}catch(e){d=prev;throw e}
return p
}
async function loadCourse(input){
const file=input.files[0];if(!file)return
input.value=''
try{let id=importCourse(JSON.parse(await file.text()));source(id,3);note('Книга сохранена на устройстве')}
catch{alert('Не удалось добавить книгу. Проверь файл и свободное место.')}
}

const pool=(p=d.src)=>folder(p)?.guide?guideWords(p===d.src?lesson:0):d.own.filter(w=>w.p===p&&(!folder(p)?.finished||folder(p).finished.includes(w.lesson)||!w.lesson)&&(!lesson||p!==d.src||w.lesson===lesson))
for(const w of d.own)w.r=capital(w.r)

function sentenceMode(f=folder()){return !!f&&!f.course&&f.phraseMode===true}
let lap=0
const trainingWords=()=>sentenceMode()?pool():pool().filter(w=>!w.learned)
const nameOf=p=>esc(d.folders.find(f=>f.id===p)?.title||'Мои слова')
const levels=['Новое','1 минута','10 минут','1 час','5 часов','1 день','2 дня','3 дня','1 неделя','2 недели','1 месяц','2 месяца','3 месяца','4 месяца','5 месяцев','6 месяцев']
const maxLevel=levels.length-1
const intervalMinutes=[0,1,10,60,300,1440,2880,4320,10080,20160]
const reviewLabel=n=>n===1?'1 минуту':n===8?'1 неделю':levels[n]
function russianFirst(){return folder()?.rev===true}
const level=w=>d.scores[w.id]?.n||0,due=w=>w.learned?w.reviewAt:(d.scores[w.id]?.at||0),done=w=>w.learned||level(w)>=9
// Only a single Arabic word can ever become a letter exercise.
function singleWord(w){
 return /^[ء-ي]+$/.test(clean(w.a))&&!/[.!?…؟]$/.test(w.r.trim())
}
function canSpell(w){
 return singleWord(w)&&!sentenceMode(folder(w.p))
}
function removePhraseSpelling(){
 for(const w of d.own)if(w.spell&&!canSpell(w))delete w.spell
}
function initReviews(){
 // Convert the old hour-to-year scale once, including restored backups.
 if(d.reviewScale!==2){
  const mapping=[0,3,5,7,8,9,10,12,15,15]
  for(const score of Object.values(d.scores)){
   if(score.n===9&&score.at>Date.now())score.at=Math.max(Date.now(),monthsAhead(-6,new Date(score.at)))
   score.n=mapping[score.n]??0
  }
  for(const w of d.own){
   if(w.learned&&Number.isFinite(w.reviewAt)&&w.reviewAt>0){
    w.reviewAt=Math.min(later(maxLevel),monthsAhead(4,new Date(w.reviewAt)))
   }
  }
  d.reviewScale=2
 }
 for(const f of d.folders)if(typeof f.rev!=='boolean')f.rev=!!d.rev
 delete d.rev
 for(const f of d.folders){
  if(f.course||typeof f.phraseMode==='boolean')continue
  const cards=d.own.filter(w=>w.p===f.id)
  if(cards.length)f.phraseMode=cards.every(w=>!singleWord(w))
 }
 removePhraseSpelling()
 for(const w of d.own)if(w.learned&&!Number.isFinite(w.reviewAt))w.reviewAt=later(maxLevel)
}
const readyWord=w=>w.spell||due(w)<=Date.now()
const clean=s=>s.replace(/[\u0640\u064b-\u065f\u0670]/g,'').trim()
const plain=s=>clean(s).replace(/[^ء-ي]/g,'')
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function note(t){clearTimeout(timer);$('#msg').textContent=t;timer=setTimeout(()=>$('#msg').textContent='',3200)}
function save(){if(!storageOK)return;try{localStorage.setItem('arabus1',JSON.stringify(d))}catch{alert('Не удалось сохранить данные. Проверьте свободное место и разрешения браузера.')}}
function applyAppearance(){document.body.classList.toggle('dark',d.night);for(let k of ['as','rs','af','rf'])document.body.style.setProperty('--'+k,k.endsWith('s')?d[k]+'px':fontLists[k[0]][d[k]][1])}
function go(t){stopClip();endMicSession();if(t===0&&d.autoVoice)unlockSound();if(t===2||t>=4)lesson=0;cancelTurn();lap=0;cardQueue=null;spelling=[];mode=0;window.scrollTo(0,0);tab=t;query='';manual=false;cur=null;draw()}
function source(p,t=tab){view="index";lesson=0;d.src=p;if(folder()?.course&&t===1&&tab===2)t=3;save();dlg.close();go(t)}
function modal(t,s){dlg.innerHTML='<div class="stack"><div class="row between"><h2>'+t+'</h2>'+icon('x','Закрыть','dlg.close()')+'</div>'+s+'</div>';dlg.showModal()}
const visibleBooks=()=>d.folders.filter(f=>!(f.course&&f.title===textbook.title)&&(f.id!==-1||d.own.some(w=>w.p===-1)))
function sources(){modal('Набор слов',visibleBooks().map(f=>f.id).map(p=>btn(nameOf(p)+' · '+pool(p).length,'source('+p+')',p===d.src?'on':'','book')).join(''))}
// Keep audio outside localStorage so it doesn't consume the progress quota.
let voiceDB,editor,playing
function voiceStore(){
 if(!voiceDB)voiceDB=new Promise((resolve,reject)=>{
  const req=indexedDB.open('gharab-voice',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('clips')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 }).catch(e=>{voiceDB=null;throw e})
 return voiceDB
}
async function clipOp(op,key,data){
 const db=await voiceStore()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('clips',op==='get'?'readonly':'readwrite')
  const store=tx.objectStore('clips')
  const req=op==='put'?store.put(data,key):store[op](key)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 })
}
function dropClip(key){if(key)clipOp('delete',key).catch(()=>{})}
function validClip(data){
 return typeof data==='string'&&data.length<8000000&&/^data:audio\/(mp4|webm|ogg|aac|wav);base64,[A-Za-z0-9+/]+={0,2}$/i.test(data)
}
async function readClip(key){
 const data=await clipOp('get',key)
 if(!validClip(data))throw Error('Missing audio')
 return data
}
function voiceButton(w){
 return w.voice?icon('sound','Прослушать запись',"playClip('"+w.id+"')"):''
}
let soundContext,soundSource,clipVersion=0
function unlockSound(){
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 try{
  soundContext??=new Context()
  if(soundContext.state!=='running')soundContext.resume().catch(()=>{})
 }catch{}
}
function setAutoVoice(on){
 d.autoVoice=on;save()
 if(on)unlockSound()
 else stopClip()
}
function soundSettings(){
 return `<section class="voicePanel"><label class="row between"><b>Автоозвучка карточек</b><input type="checkbox" role="switch" style="width:24px;height:24px;flex:none" ${d.autoVoice?'checked':''} onchange="setAutoVoice(this.checked)"></label>
 <small>Проигрывать мою запись, когда первым показано арабское слово.</small>
 <details><summary>Доступ к микрофону на iPhone</summary><small>В Safari открой меню страницы → Настройки веб-сайта → Микрофон → Разрешить. Между записями микрофон выключен. При выходе из словаря доступ освобождается.</small></details></section>`
}
function autoVoice(){
 stopClip()
 if(!d.autoVoice||tab!==0||mode||russianFirst()||!cur?.voice||document.hidden||dlg.open)return
 playClip(cur.id,true)
}
function stopClip(){
 clipVersion++
 if(soundSource){soundSource.stop();soundSource.disconnect();soundSource=null}
 if(playing){playing.pause();playing.remove?.()}
 playing=null
}
async function playClip(id,automatic=false){
 const w=d.own.find(x=>x.id===id)
 if(!w?.voice)return
 stopClip()
 const version=clipVersion
 if(!automatic)unlockSound()
 const audio=playing=new Audio()
 try{
  const data=await readClip(w.voice)
  if(playing!==audio)return
  if(soundContext?.state==='running'){
   try{
    const bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))
    const decoded=await soundContext.decodeAudioData(bytes.buffer)
    if(version!==clipVersion)return
    if(soundContext.state==='running'){
     const src=soundSource=soundContext.createBufferSource()
     src.buffer=decoded;src.connect(soundContext.destination)
     src.onended=()=>{if(soundSource===src){src.disconnect();soundSource=null}}
     src.start();return
    }
   }catch{if(version!==clipVersion)return}
  }
  audio.src=data
  await audio.play()
 }catch(err){
  if(playing!==audio)return
  if(automatic){note('Нажми «Прослушать», чтобы включить воспроизведение.');return}
  if(err.name==='NotAllowedError'&&audio.src){
   const old=$('#manualVoice')
   if(old)old.remove()
   audio.id='manualVoice';audio.controls=true;audio.style.width='100%'
   if(dlg.open)dlg.prepend(audio)
   else{modal('Произношение',esc(w.r));dlg.firstElementChild.append(audio)}
  }else note('Не удалось воспроизвести запись. Открой карточку для редактирования.')
 }
}
let micSession
function endMicSession(){
 micSession?.getTracks().forEach(t=>t.stop())
 micSession=null
}
function releaseMic(e){
 clearTimeout(e.timer)
 if(e.rec?.state==='recording')e.rec.stop()
 if(e.stream&&e.stream===micSession)e.stream.getTracks().forEach(t=>t.enabled=false)
 e.stream=null
}
function closeEditor(){
 const e=editor
 if(!e)return
 editor=null
 releaseMic(e)
 e.player.pause();e.player.removeAttribute('src');e.player.load()
}
dlg.addEventListener('close',()=>{if(!dlg.open){closeEditor();stopClip()}})
window.addEventListener('pagehide',()=>{stopClip();endMicSession();if(editor){closeEditor();dlg.close()}})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  stopClip()
  if(editor?.rec?.state==='recording')stopRecording()
  endMicSession()
 }
})
function paintVoice(e,message=''){
 if(editor!==e)return
 const busy=e.busy
 $('#voiceStatus').textContent=message
 $('#recordVoice').textContent=e.recording?'Остановить':e.has?'Записать заново':'Записать голос'
 $('#recordVoice').disabled=busy&&!e.recording
 $('#recordVoice').classList.toggle('bad',!!e.recording)
 $('#clearVoice').hidden=!e.has||busy
 $('#saveEdit').disabled=busy
 e.player.hidden=!e.player.src||busy
}
async function editWord(id){
 const w=d.own.find(x=>x.id===id)
 if(!w)return
 stopClip()
 modal('Изменить карточку',`<label class="editLabel">Русский<input id="editRu" value="${esc(w.r)}" lang="ru"></label>
 <label class="editLabel">Арабский<input id="editAr" dir="rtl" lang="ar" value="${esc(w.a)}"></label>
 <div class="voicePanel"><b>Моё произношение</b>
 <audio id="editPlayer" controls hidden preload="metadata"></audio>
 <button id="recordVoice" onclick="toggleRecord()">Записать голос</button>
 <button id="clearVoice" class="bad" onclick="clearVoice()" hidden>Стереть запись</button>
 <small id="voiceStatus" role="status"></small></div>
 <button id="saveEdit" class="primary" onclick="saveEdit()">Сохранить</button>
 <button onclick="dlg.close()">Отмена</button>`)
 dlg.scrollTop=0
 const e=editor={w,player:$('#editPlayer'),has:!!w.voice,busy:!!w.voice}
 paintVoice(e,w.voice?'Загрузка…':'До 30 секунд. Запись хранится на этом устройстве.')
 if(w.voice){
  try{
   const data=await readClip(w.voice)
   if(editor!==e)return
   e.player.src=data;e.busy=false;paintVoice(e)
  }catch{e.busy=false;paintVoice(e,'Запись недоступна. Можно записать заново.')}
 }
}
function clearVoice(){
 const e=editor
 if(!e||e.busy)return
 e.player.pause();e.player.removeAttribute('src');e.player.load()
 e.has=false;e.data=null;paintVoice(e,'Запись удалится после сохранения.')
}
function stopRecording(){
 const e=editor
 if(!e?.recording)return
 e.recording=false;paintVoice(e,'Обработка записи…')
 clearTimeout(e.timer)
 if(e.rec.state==='recording')e.rec.stop()
}
async function toggleRecord(){
 const e=editor
 if(!e)return
 if(e.recording)return stopRecording()
 if(e.busy)return
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return paintVoice(e,'Запись недоступна. Открой приложение по ссылке HTTPS в Safari или Chrome.')
 e.player.pause();e.busy=true
 if(micSession&&!micSession.getAudioTracks().some(t=>t.readyState==='live'))endMicSession()
 paintVoice(e,micSession?'Подготовка записи…':'Подключение микрофона…')
 const fail=msg=>{e.busy=e.recording=false;releaseMic(e);paintVoice(e,msg)}
 try{
  const stream=micSession||await navigator.mediaDevices.getUserMedia({audio:true})
  if(e!==editor||!dlg.open||document.hidden){stream.getTracks().forEach(t=>t.stop());if(editor===e)fail('Запись отменена.');return}
  e.stream=micSession=stream
  stream.getAudioTracks().forEach(t=>t.enabled=true)
  const type=['audio/mp4','audio/webm;codecs=opus','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported?.(t))
  const rec=e.rec=new MediaRecorder(stream,type?{mimeType:type}:{})
  const chunks=[]
  rec.ondataavailable=ev=>{if(ev.data.size)chunks.push(ev.data)}
  rec.onerror=()=>{rec.onstop=null;fail('Не удалось записать звук. Попробуй ещё раз.')}
  rec.onstop=()=>{
   if(editor!==e)return
   e.recording=false;releaseMic(e)
   if(!chunks.length)return fail('Запись пустая. Попробуй ещё раз.')
   const mime=(rec.mimeType||chunks[0].type).split(';')[0]
   const reader=new FileReader()
   reader.onload=()=>{
    if(editor!==e)return
    if(!validClip(reader.result))return fail('Не удалось сохранить звук в этом формате.')
    e.data=reader.result;e.has=true;e.busy=false;e.player.src=e.data
    paintVoice(e,'Прослушай запись и нажми «Сохранить».')
   }
   reader.onerror=()=>fail('Не удалось прочитать запись.')
   reader.readAsDataURL(new Blob(chunks,{type:mime}))
  }
  rec.start();e.recording=true
  e.timer=setTimeout(stopRecording,30000)
  paintVoice(e,'Идёт запись… До 30 секунд.')
 }catch(err){fail(err.name==='NotAllowedError'?'Разреши доступ к микрофону в настройках браузера.':'Микрофон недоступен. Проверь разрешения и попробуй снова.')}
}
async function saveEdit(){
 const e=editor
 if(!e||e.busy)return
 const w=e.w,r=capital($('#editRu').value.trim()),a=$('#editAr').value.trim()
 if(!r||!plain(a))return paintVoice(e,'Заполни оба поля. В арабском слове нужны арабские буквы.')
 if(d.own.some(v=>v!==w&&v.p===w.p&&v.a.normalize()===a.normalize()&&v.r===r))return paintVoice(e,'Такая карточка уже есть в словаре.')
 e.busy=true;paintVoice(e,'Сохранение…')
 const updated={...w,a,r},key=e.data?makeId():null
 if(!canSpell(updated))delete updated.spell
 if(w.lesson&&!w.original&&(w.r!==r||w.a!==a))updated.original=[w.a,w.r]
 try{
  if(key){await clipOp('put',key,e.data);updated.voice=key}
  if(!e.has)delete updated.voice
  if(editor!==e||!dlg.open||!storageOK||!d.own.includes(w))throw Error()
  const own=d.own.map(v=>v===w?updated:v)
  localStorage.setItem('arabus1',JSON.stringify({...d,own}))
  d.own=own
 }catch{
  dropClip(key);e.busy=false
  return paintVoice(e,'Не удалось сохранить. Проверь свободное место на устройстве.')
 }
 if(w.voice!==updated.voice)dropClip(w.voice)
 closeEditor();dlg.close();draw();note('Карточка сохранена')
}

async function backup(){
const state=JSON.parse(JSON.stringify(d)),voices={}
try{
 for(const w of state.own)if(w.voice)voices[w.id]=await readClip(w.voice)
}catch{alert('Не удалось прочитать запись. Копия не создана.');return}
const link=document.createElement('a')
const url=URL.createObjectURL(new Blob([JSON.stringify({arabus:1,state,voices})],{type:'application/json'}))
link.href=url;link.download='Гъараб-'+new Date().toISOString().slice(0,10)+'.json'
document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function restoreFile(input){
const file=input.files[0];if(!file)return
input.value=''
let state,voices
try{
const raw=JSON.parse(await file.text()),v=raw.state
if(raw.arabus!==1||!Array.isArray(v.folders)||!Array.isArray(v.own)||!v.scores)throw Error()
voices=raw.voices||{}
const ids=new Set(),books=new Set(),scores={}
const folders=v.folders.map(f=>{
if(!Number.isSafeInteger(f.id)||f.id>=0||books.has(f.id)||typeof f.title!=='string'||!f.title.trim()||!tones.includes(f.tone)&&f.tone!=='#213e38')throw Error()
books.add(f.id);return {id:f.id,rev:typeof f.rev==='boolean'?f.rev:!!v.rev,phraseMode:typeof f.phraseMode==='boolean'?f.phraseMode:undefined,finished:Array.isArray(f.finished)?f.finished.filter(Number.isInteger):undefined,solved:Array.isArray(f.solved)?f.solved.filter(x=>typeof x==="string"):[],sentences:readLines(f.sentences),title:f.title,tone:f.tone,mark:validMark(f.mark)?f.mark:-1,course:f.course===true,guide:f.guide===true&&f.course===true&&f.title===guideName,partial:Array.isArray(f.partial)?f.partial.filter(Number.isInteger):[]}
})
if(!books.has(-1))throw Error()
const own=v.own.map(w=>{
if(!books.has(w.p)||typeof w.id!=='string'||!/^[a-f0-9-]{36}$/i.test(w.id)||ids.has(w.id)||typeof w.r!=='string'||typeof w.a!=='string'||!w.a||!w.r)throw Error()
ids.add(w.id)
const sc=v.scores[w.id]
if(sc){
if(!Number.isInteger(sc.n)||sc.n<0||sc.n>(v.reviewScale===2?maxLevel:9)||!Number.isFinite(sc.at)||sc.at<0||sc.at>8640000000000000)throw Error()
scores[w.id]={n:sc.n,at:sc.at}
}
if(voices[w.id]!==undefined&&!validClip(voices[w.id]))throw Error()
const original=Array.isArray(w.original)&&w.original.length===2&&w.original.every(x=>typeof x==='string')?{original:w.original}:{}
return {id:w.id,p:w.p,...original,...(w.learned===true?{learned:true,reviewAt:Number.isFinite(w.reviewAt)&&w.reviewAt>=0&&w.reviewAt<=8640000000000000?w.reviewAt:undefined}:{}),...(w.spell===true?{spell:true}:{}),r:capital(w.r),a:w.a,lesson:Number.isInteger(w.lesson)?w.lesson:undefined}
})
const range=(n,min,max,alt)=>Number.isInteger(n)&&n>=min&&n<=max?n:alt
state={reviewScale:v.reviewScale===2?2:1,autoVoice:v.autoVoice===true,verbSolved:Array.isArray(v.verbSolved)?v.verbSolved.filter(x=>typeof x==='string'&&/^\d+-\d+$/.test(x)):[],checks:v.checks&&typeof v.checks==='object'&&!Array.isArray(v.checks)?v.checks:{},passed:units.filter(u=>Array.isArray(v.passed)&&v.passed.includes(u.n)).map(u=>u.n),solved:Array.isArray(v.solved)?v.solved.filter(s=>typeof s==='string'&&/^\d+-\d+$/.test(s)):[],own,folders,scores,src:-1,serial:folders.reduce((n,f)=>Math.min(n,f.id),-1),night:!!v.night,rev:!!v.rev,af:range(v.af,0,6,2),rf:range(v.rf,0,6,0),as:range(v.as,34,96,64),rs:range(v.rs,20,48,30)}
}catch{alert('Файл не распознан. Выбери копию JSON из Гъараба.');return}
if(!confirm('Заменить текущие книги и прогресс данными из копии? Книг — '+state.folders.length+', карточек — '+state.own.length+'.'))return
const created=[]
try{
 for(const w of state.own)if(voices[w.id]){
  w.voice=makeId();await clipOp('put',w.voice,voices[w.id]);created.push(w.voice)
 }
 localStorage.setItem('arabus1',JSON.stringify(state))
}catch{created.forEach(dropClip);alert('Не удалось записать копию. Данные не изменены.');return}
d.own.forEach(w=>dropClip(w.voice));d=state;prepareGuide();initReviews();save();lesson=0;dlg.close();go(2);note('Копия восстановлена')
}
const release='25'
const cardDelay=known=>known?775:1825
const hosted=/^https?:$/.test(location.protocol)
let registration,available=false,busy=false,updateText='',offlineInfo='Данные хранятся на устройстве'
function paintUpdate(){
 const button=$('#updateApp'),info=$('#updateStatus')
 if(!button)return
 button.disabled=busy
 button.textContent=busy?'Проверяю…':available?'Установить обновление':'Проверить и обновить'
 info.textContent=updateText||(available?'Есть новая версия':offlineInfo)
}
function settings(){
 stopClip()
 const controls=(k,title,min,max)=>`<section class="typeBlock">
 <div class="row between"><b>${title}</b><output id="${k}Size">${d[k+'s']} пкс</output></div>
 <select aria-label="${title} шрифт" data-key="${k}f">${fontLists[k].map(([label],i)=>'<option value="'+i+'" '+(i===d[k+'f']?'selected':'')+'>'+label+'</option>').join('')}</select>
 <input aria-label="${title} размер" type="range" min="${min}" max="${max}" value="${d[k+'s']}" data-key="${k}s">
 <div class="sample"><div ${k==='a'?'class="ar" lang="ar">كِتَابٌ':'class="ru">Книга'}</div></div></section>`
 const updates=hosted?`<div class="updateRow"><button class="primary" id="updateApp">Проверить и обновить</button><small id="updateStatus" role="status"></small></div>`:'<small>Офлайн-файл · Версия '+release+'</small>'
 modal('Настройки',updates+soundSettings()+controls('a','Арабский',34,96)+controls('r','Русский',20,48)+btn('Готово','dlg.close()','primary')+
 '<details><summary>Резервная копия и перенос</summary><div class="stack">'+
 btn('Сохранить копию','backup()')+btn('Загрузить копию','chooseBackup()')+
 '<input hidden type="file" id="restore" accept=".json,application/json" onchange="restoreFile(this)"><small>Копия включает все книги, карточки, голосовые записи, даты повторений и настройки.</small>'+
 (hosted?'<a href="./offline.html" download="Гъараб.html" style="color:var(--hot)">Скачать офлайн-файл</a>':'')+'</div></details>')
 dlg.scrollTop=0
 for(const el of dlg.querySelectorAll('[data-key]')){
   const key=el.dataset.key
   const apply=()=>{
     d[key]=Number(el.value)
     applyAppearance()
     $('#'+key[0]+'Size').textContent=d[key[0]+'s']+' пкс'
   }
   el.addEventListener('input',apply)
   el.addEventListener('change',()=>{apply();save()})
 }
 if(hosted){$('#updateApp').onclick=updateApp;paintUpdate()}
}
function pickCourse(){document.getElementById('courseInput').click()}
function add(){
 const options=d.folders.filter(f=>!f.course).map(f=>'<option value="'+f.id+'" '+(f.id===d.src?'selected':'')+'>'+esc(f.title)+'</option>').join('')
 modal('Добавить карточку',`<label class="typeBlock">Словарь<select id="target" onchange="previewList()">${options}</select></label>
 <div class="modes entryTabs"><button id="oneTab" onclick="entryMode(false)">По одной</button><button id="listTab" onclick="entryMode(true)">Списком</button></div>
 <div class="stack" id="singleFields">
 <label class="editLabel">Русский<textarea id="singleRu" rows="2" lang="ru" enterkeyhint="next" placeholder="Слово или предложение" oninput="previewList()"></textarea></label>
 <label class="editLabel">Арабский<textarea id="singleAr" rows="2" lang="ar" dir="rtl" enterkeyhint="done" placeholder="كَلِمَةٌ أَوْ جُمْلَةٌ" oninput="previewList()"></textarea></label>
 </div>
 <div id="bulkFields" class="stack"><small>По одной паре на строку. Подойдут тире и дефис.</small><textarea rows="6" id="bulkText" aria-label="Список слов" oninput="previewList()" placeholder="Книга — كِتَابٌ&#10;Дом — بَيْتٌ"></textarea></div>
 <small id="count" role="status"></small><small id="error" role="alert"></small>
 <button id="submitList" class="primary" onclick="submitWords()">Сохранить</button>
 <button id="saveAnother" onclick="submitWords(true)">Сохранить и добавить ещё</button>`)
 $('#singleRu').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();$('#singleAr').focus()}}
 $('#singleAr').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();submitWords()}}
 entryMode(false)
}
function entryMode(bulk){
 $('#singleFields').hidden=bulk
 $('#bulkFields').hidden=!bulk
 $('#saveAnother').hidden=bulk
 for(const [id,on] of [['#oneTab',!bulk],['#listTab',bulk]]){
  $(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))
 }
 $('#submitList').textContent=bulk?'Создать карточки':'Сохранить'
 previewList()
 $(bulk?'#bulkText':'#singleRu').focus()
}
function previewList(){
const target=+$('#target').value,bulk=$('#singleFields').hidden
const key=w=>w.r.toLowerCase()+'|'+clean(w.a)
const seen=new Set(pool(target).map(key)),bad=[],out=[]
let skipped=0
const tidy=s=>s.replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ')
function pair(ru,ar,i){
 const w={a:tidy(ar),r:capital(tidy(ru)),p:target}
 if(!/[а-яё]/i.test(w.r)||!/[ء-ي]/.test(clean(w.a)))return bad.push(i)
 if(seen.has(key(w))){skipped++;return}
 out.push(w);seen.add(key(w))
}
if(bulk)$('#bulkText').value.split(/\r?\n/).forEach((row,i)=>{
 const s=tidy(row).replace(/^(?:[•*–—-]|\d+[.)])\s+/,'')
 if(!s)return
 const m=s.match(/^(.+?)\s*[-‐‑‒–—−]\s*([\p{Script=Arabic}\p{M}\p{P}\d\sـ]+)$/u)
 if(!m)return bad.push(i+1)
 pair(m[1],m[2],i+1)
})
else if($('#singleRu').value.trim()&&$('#singleAr').value.trim())pair($('#singleRu').value,$('#singleAr').value,1)
$('#count').hidden=!bulk&&!skipped
$('#count').textContent=bulk?'Новых карточек — '+out.length+(skipped?' · Повторов — '+skipped:''):skipped?'Такая карточка уже есть в этом словаре.':''
$('#error').textContent=bad.length?(bulk?'Проверь строки № '+bad.join(', ')+'. Формат «русское слово — арабское слово».':'Сверху нужен русский текст, снизу — арабский.'):''
$('#error').hidden=!bad.length
$('#saveAnother').disabled=$('#submitList').disabled=!!bad.length||!out.length
return {target,out,bad}
}
function submitWords(again=false){
const {target,out,bad}=previewList()
if(bad.length||!out.length||folder(target)?.course||!folder(target))return
const prev=d.own
d.own=prev.concat(out.map(w=>({...w,id:makeId()})))
try{localStorage.setItem('arabus1',JSON.stringify(d))}catch{d.own=prev;$('#error').hidden=false;$('#error').textContent='Не удалось сохранить. Проверь свободное место на устройстве.';return}
if(again){
 $('#singleRu').value=$('#singleAr').value=''
 previewList()
 $('#count').hidden=false;$('#count').textContent='Карточка сохранена'
 if(tab===1||tab===4)draw()
 $('#singleRu').focus()
 return
}
source(target,1);note('Добавлено карточек — '+out.length)
}
function remove(id){let w=d.own.find(w=>w.id===id);modal('Удалить карточку?','<center><div class="ar">'+esc(w.a)+'</div>'+esc(w.r)+'</center><small>Прогресс по этому слову тоже удалится.</small>'+btn('Удалить','erase(\''+id+'\')','primary')+btn('Отмена','dlg.close()'))}
function erase(id){const clip=d.own.find(w=>w.id===id)?.voice;d.own=d.own.filter(w=>w.id!==id);delete d.scores[id];save();dropClip(clip);dlg.close();if(d.src===-1&&!pool().length)go(4);else draw()}
function learnedWords(all=false){
 if(!all)return pool().filter(w=>w.learned)
 const ids=new Set(visibleBooks().map(f=>f.id))
 return d.own.filter(w=>w.learned&&ids.has(w.p))
}
function brainButton(all=false){
 const count=learnedWords(all).length
 return `<div class="brainSpace"><button class="brain" onclick="showLearned(${all})"><span aria-hidden="true">🧠</span>Изучено <b>${count}</b></button></div>`
}
function showLearned(all=false){
 modal('Изученные слова','<small>'+(all?'Все словари':nameOf(d.src))+(all?'':sentenceMode()?' · Все предложения идут по кругу':' · Повтор раз в полгода')+'</small><input type="search" aria-label="Поиск по изученным словам" placeholder="Поиск по изученным словам" id="learnedQuery"><div id="learnedRows"></div>')
 dlg.scrollTop=0
 $('#learnedQuery').oninput=()=>renderLearned(all)
 renderLearned(all)
}
const matchesWord=(w,q)=>clean(w.a+' '+w.r).toLowerCase().includes(clean(q).toLowerCase())
function renderLearned(all){
 const words=learnedWords(all),q=$('#learnedQuery').value
 const list=words.filter(w=>matchesWord(w,q))
 $('#learnedRows').innerHTML=list.map(w=>`<div class="knownRow"><div class="row item"><div><div class="ru">${esc(w.r)}</div><small>${all?nameOf(w.p):''}${w.lesson?(all?' · ':'')+'Урок '+w.lesson:''}</small><small style="display:block">${sentenceMode(folder(w.p))?'По кругу':w.spell?'Собрать по буквам':readyWord(w)?'Пора повторить':'Повтор '+new Date(w.reviewAt).toLocaleDateString('ru-RU')}</small></div><div lang="ar">${esc(w.a)}</div>${voiceButton(w)}</div><button onclick="dlg.close();editWord('${w.id}')">Изменить</button><button onclick="restoreWord('${w.id}',${all})">${sentenceMode(folder(w.p))?'Снять отметку':'Вернуть в тренировку'}</button></div>`).join('')||(words.length?'Ничего не найдено':'Здесь появятся слова, которые ты отметишь как изученные.')
}
function restoreWord(id,all){
 const w=d.own.find(w=>w.id===id)
 if(!w)return
 delete w.learned;delete w.reviewAt;delete w.spell
 if(d.scores[id])d.scores[id].at=0
 save()
 if(tab===1)dictionary();else draw()
 if(dlg.open)renderLearned(all)
}
function markLearned(id){
 const w=pool().find(w=>w.id===id)
 if(!w)return
 if(w.learned){if(sentenceMode())restoreWord(id,false);return}
 w.learned=true;w.reviewAt=later(maxLevel);delete w.spell;save();dictionary()
}
function toggleActions(row,open=!row.classList.contains('revealed')){
 const prev=$('.wordSwipe.revealed')
 if(prev&&prev!==row)toggleActions(prev,false)
 row.classList.toggle('revealed',open)
 row.querySelector('.wordFace').setAttribute('aria-expanded',String(open))
 row.querySelector('.wordActions').inert=!open
}
function bindSwipes(root){
 let drag=null,ignoreUntil=0
 root.onpointerdown=e=>{
  if(e.isPrimary===false||e.button!==0)return
  const face=e.target.closest('.wordFace')
  const prev=$('.wordSwipe.revealed')
  if(prev&&!prev.contains(e.target))toggleActions(prev,false)
  if(!face)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,face,row:face.parentElement,open:face.parentElement.classList.contains('revealed')}
 }
 root.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.started){
   if(Math.max(Math.abs(dx),Math.abs(dy))<8)return
   if(Math.abs(dy)>=Math.abs(dx)){drag=null;return}
   drag.started=true
   drag.face.setPointerCapture(e.pointerId)
   drag.face.style.transition='none'
   drag.width=drag.row.querySelector('.wordActions').offsetWidth
  }
  drag.dx=dx
  const shift=Math.min(0,Math.max(-drag.width,dx-(drag.open?drag.width:0)))
  drag.face.style.transform='translateX('+shift+'px)'
 }
 function end(e){
  if(!drag||drag.id!==e.pointerId)return
  const g=drag;drag=null
  if(!g.started)return
  g.face.style.transition='';g.face.style.transform=''
  toggleActions(g.row,e.type==='pointercancel'?g.open:g.open?g.dx<30:g.dx< -32)
  ignoreUntil=Date.now()+320
 }
 root.onpointerup=root.onpointercancel=end
 root.onclick=e=>{
  if(Date.now()<ignoreUntil&&e.target.closest('.wordFace'))return
  const row=e.target.closest('.wordSwipe')
  if(!row)return
  if(e.target.closest('.wordFace'))toggleActions(row,false)
 }
 root.onkeydown=e=>{
  const row=e.target.closest('.wordSwipe')
  if(!row)return
  if(e.key==='ArrowLeft'){e.preventDefault();toggleActions(row,true);row.querySelector('.editWord').focus()}
  if(e.key==='Escape'||e.key==='ArrowRight'){toggleActions(row,false);row.querySelector('.wordFace').focus()}
 }
}
function dictionary(){
 const active=trainingWords(),a=active.filter(w=>matchesWord(w,query))
 const root=$('#rows')
 const train=$('#trainWords'),reviews=sentenceMode()?0:learnedWords().filter(readyWord).length
 if(train){
  train.hidden=!active.length&&!reviews
  train.textContent=sentenceMode()?'Предложения · тренироваться по кругу':reviews?'Тренироваться · из изученных '+reviews:'Тренироваться'
 }
 root.innerHTML='<small>В тренировке · '+a.length+(a.length?' &nbsp; Смахни влево':'')+'</small>'+a.map(w=>`<div class="wordSwipe"><div class="row item wordFace" tabindex="0" role="group" aria-expanded="false" aria-label="Действия с карточкой ${esc(w.r)}" aria-keyshortcuts="ArrowLeft"><div><div class="ru">${esc(w.r)}</div><small>${w.lesson?'Урок '+w.lesson:nameOf(w.p)} · ${sentenceMode()?(w.learned?'Изучено':'Предложение'):levels[level(w)]}</small></div><div lang="ar">${esc(w.a)}</div>${voiceButton(w)}</div><div class="wordActions" inert><button class="editWord" onclick="editWord('${w.id}')">Изменить</button><button class="learnWord" onclick="markLearned('${w.id}')">${w.learned?'Снять отметку':'Изучено'}</button>${icon('trash','Удалить','remove(\''+w.id+'\')')}</div></div>`).join('')+(a.length?'':active.length?'<p>Ничего не найдено</p>':pool().length?'<p>Все слова отмечены как изученные.</p>':'<p>Слов пока нет</p>')+brainButton()
 bindSwipes(root)
}
const emblems=[
 ['Звезда','M12 2l2.9 6.4 7.1.8-5.3 4.9 1.5 7-6.2-3.6-6.2 3.6 1.5-7L2 9.2l7.1-.8Z'],
 ['Книга',paths.book],['Полумесяц',paths.moon],
 ['Дом','M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7'],
 ['Чашка','M3 9h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM17 10h2a3 3 0 0 1 0 6h-2M6 3v3m4-4v4m4-3v3'],
 ['Разговор','M3 4h18v13H10l-6 4v-4H3ZM7 9h10m-10 4h6'],
 ['Путешествия','M10 10V4a2 2 0 0 1 4 0v6l8 5v2l-8-2v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 2v-2Z'],
 ['Работа','M3 7h18v14H3ZM8 7V3h8v4M3 12q9 5 18 0M12 13v3'],
 ['Солнце',paths.sun],['Время',paths.clock],
 ['Лист','M20 3C10 7 3 4 4 15a6 6 0 0 0 8 4c7-2 8-10 8-16ZM3 22l12-12'],
 ['Сердце','M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z']
]
const toneNames=['Графит','Тёмно-синий','Хвойный','Бордовый','Сливовый','Шоколадный','Морская волна','Индиго','Оливковый','Мох','Изумрудный','Терракотовый']
const validMark=m=>Number.isInteger(m)&&m>=0&&m<emblems.length
function coverSymbol(m){
 if(!validMark(m))return ''
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+emblems[m][1]+'"/></svg>'
}
let coverDraft
function chooseCover(field,value){
 coverDraft[field]=value
 $('#coverPreview').style.backgroundColor=coverDraft.tone
 $('#coverPreview').innerHTML=coverSymbol(coverDraft.mark)
 for(const el of dlg.querySelectorAll('[data-cover]'))el.setAttribute('aria-pressed',String(el.value===String(coverDraft[el.dataset.cover])))
}
function modeBar(){
 if(folder()?.course)return ''
 const loop=sentenceMode()
 return `<div class="modes entryTabs" aria-label="Режим тренировки"><button class="${loop?'':'on'}" aria-pressed="${!loop}" onclick="setBookMode(false)">Слова</button><button class="${loop?'on':''}" aria-pressed="${loop}" onclick="setBookMode(true)">Предложения</button></div>`
}
function setBookMode(loop){
 if(folder()?.course)return
 folder().phraseMode=loop
 removePhraseSpelling();save();draw()
}
function chooseMode(phrases){
 coverDraft.phraseMode=phrases
 for(const [id,on] of [['#wordsMode',!phrases],['#phrasesMode',phrases]]){
  $(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))
 }
 $('#modeHint').textContent=phrases?'Все карточки по кругу, без расписания и сборки по буквам.':'Повторы по расписанию. По буквам собираются только отдельные слова.'
}
function folderForm(id=0){
 const f=folder(id)
 if(id&&(!f||f.guide))return
 coverDraft={tone:f?.tone||bindBook({}).tone,mark:validMark(f?.mark)?f.mark:(id?-1:0)}
 const palette=tones.map((tone,i)=>`<button data-cover="tone" value="${tone}" aria-label="${toneNames[i]}" onclick="chooseCover('tone',this.value)" style="background:${tone}">${ic('check')}</button>`).join('')
 const marks=emblems.map(([label],i)=>`<button data-cover="mark" value="${i}" aria-label="${label}" onclick="chooseCover('mark',${i})">${coverSymbol(i)}</button>`).join('')
 modal(id?'Оформление книги':'Новый словарь',`<div class="bookPreview"><span class="miniBook" id="coverPreview"></span><label class="editLabel">Название<input id="title" maxlength="70" placeholder="В путешествии" value="${esc(f?.title||'')}" ${f?.course?'readonly':''}></label></div>
 ${f?.course?'':'<div class="typeBlock"><b>Режим тренировки</b><div class="modes entryTabs"><button id="wordsMode" onclick="chooseMode(false)">Слова</button><button id="phrasesMode" onclick="chooseMode(true)">Предложения</button></div><small id="modeHint"></small></div>'}
 <b>Цвет обложки</b><div class="coverGrid">${palette}</div>
 <b>Значок</b><div class="coverGrid">${marks}</div>
 <button data-cover="mark" value="-1" onclick="chooseCover('mark',-1)">Без значка</button>
 <small id="error" role="alert" hidden></small>${btn(id?'Сохранить':'Создать','saveFolder('+id+')','primary')}`)
 if(!f?.course)chooseMode(sentenceMode(f))
 chooseCover('tone',coverDraft.tone)
 dlg.scrollTop=0
 $('#title').onkeydown=e=>{if(e.key==='Enter')saveFolder(id)}
}
function saveFolder(id){
 const f=folder(id),title=f?.course?f.title:$('#title').value.trim()
 if(!title||d.folders.some(x=>x.id!==id&&x.title.toLowerCase()===title.toLowerCase())){
  $('#error').hidden=false;$('#error').textContent=title?'Такое название уже есть':'Введи название';return
 }
 if(f)Object.assign(f,{title,...coverDraft})
 else d.folders.push({id:id=--d.serial,title,...coverDraft})
 removePhraseSpelling()
 if(f&&tab===3){save();dlg.close();draw();return}
 source(id,1)
}
function deleteFolder(id){
modal('Удалить коллекцию?','<p>«'+nameOf(id)+'» · Карточек — '+pool(id).length+'. Удалятся все её слова и прогресс.</p>'+btn('Удалить коллекцию','eraseFolder('+id+')','bad')+btn('Отмена','dlg.close()'))
}
function eraseFolder(id){
if(id>=-1)return
d.own.filter(w=>w.p===id).forEach(w=>{delete d.scores[w.id];dropClip(w.voice)})
d.folders=d.folders.filter(f=>f.id!==id);d.own=d.own.filter(w=>w.p!==id);source(-1,4)
}
function summary(p){
let a=pool(p),n=a.filter(done).length
return '<small>Усвоено '+n+' из '+a.length+'</small><progress value="'+n+'" max="'+(a.length||1)+'"></progress>'
}
function openBook(el,id){
if($('.opening'))return
const enter=()=>{if(el.isConnected&&!dlg.open)source(id,1);else el.classList.remove('opening')}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return enter()
el.classList.add('opening')
setTimeout(enter,440)
}
function volume(f){
const id=f.id,title=nameOf(id)
if(f.guide)return `<button class="volume" onclick="openBook(this,${id})"><span class="slot"><span class="tome" style="--cloth:#8a1725"><span class="binding photo"></span></span></span><strong>Учебник арабского языка</strong><small>Курс · Первый год обучения</small><small>Пройдено ${d.passed.length} из ${units.length}</small><progress value="${d.passed.length}" max="${units.length}"></progress></button>`
let decoration='<span class="gilt"><i>'+(coverSymbol(f.mark)||'✧')+'</i><b style="font-size:'+ (f.title.length>35?'7':f.title.length>18?'9':'12')+'cqw">'+title+'</b><i>✧</i></span>'
return '<button class="volume" onclick="openBook(this,'+id+')"><span class="slot"><span class="tome" style="--cloth:'+(f?.tone||'#14372c')+'"><span class="binding cloth">'+decoration+'</span></span></span><strong>'+title+'</strong>'+(f.course?'<small>'+new Set(d.own.filter(w=>w.p===id).map(w=>w.lesson)).size+' уроков</small>':'')+summary(id)+'</button>'
}
function home(){
return '<div class="row between"><h1>Курсы</h1>'+btn('Загрузить курс','pickCourse()','loadCourse','book')+'</div><div class="library">'+courses().map(volume).join('')+'</div>'
}
function draw(){applyAppearance()
$('.logo').onclick=()=>go(2)
const active=tab>=6?5:tab<2?4:tab===3?2:tab
$('nav').innerHTML=[[2,'Курсы','book'],[4,'Словари','cards'],[5,'Практика','letters']].map(([i,title,key])=>btn(title,'go('+i+')',active===i?'on':'',key)).join('')
$('.tools').innerHTML=icon(d.night?'sun':'moon',d.night?'Дневной режим':'Ночной режим','d.night=!d.night;save();draw()')+icon('settings','Шрифты и размер','settings()')+btn('Добавить','add()','primary','plus')
if(available) $('.tools [aria-label="Шрифты и размер"]')?.classList.add('updateDot')
if(tab===4||tab===5){main.innerHTML=sectionList(tab);return}
if(tab===7){main.innerHTML='<div class="guide">'+practiceHub()+'</div>';return}
if(tab===8){main.innerHTML='<div class="guide card sentenceCard"><div class="sentencePage">'+verbView()+'</div></div>';return}
if(tab===6){main.innerHTML='<div class="guide card sentenceCard"><div class="sentencePage">'+buildView()+'</div></div>';return}
if(tab===2){main.innerHTML=home()+'<input hidden type="file" id="courseInput" accept=".json,application/json" onchange="loadCourse(this)">';return}
if(tab===3){main.innerHTML=folder()?.guide?renderGuide():view==='study'&&stage===2?'<div class="guide folio">'+btn('К урокам','showContents()','crumb','book')+'<h2>Урок '+unit.n+'</h2>'+checkView()+'</div>':contents();return}
main.innerHTML=(tab===0?btn('К словарю','go(1)','crumb','cards'):btn('Словари','go(4)','crumb','cards'))+'<div class="row between"><h1>'+['Тренировка','Словарь'][tab]+'</h1>'+btn((lesson?'Урок '+lesson:nameOf(d.src))+ic('down'),'sources()','source','book')+'</div>'
if(folder()?.course&&!pool().length){main.innerHTML+='<div class="box stack">Пройди урок, чтобы добавить слова в словарь.'+btn('К урокам','showContents()','primary')+'</div>';return}
if(tab===0&&!sentenceMode()&&pool().length&&!trainingWords().length&&!learnedWords().some(readyWord)&&cardQueue===null){main.innerHTML+='<div class="box">Все слова изучены.</div>'+brainButton();return}
if(tab===1){main.innerHTML+='<div class="box stack">'+(d.src<0&&!lesson?'<div class="row between">'+(folder().guide?'<b>Пройденные уроки</b>':btn(folder().course?'Обложка':'Настройки книги','folderForm('+d.src+')','icon','book'))+(d.src< -1&&!folder().guide?icon('trash','Удалить коллекцию','deleteFolder('+d.src+')'):'')+'</div>':'')+modeBar()+(pool().length?directionButton()+'<button class="primary" id="trainWords" onclick="go(0)">Тренироваться</button>'+'<input type="search" placeholder="Поиск по словарю" value="'+esc(query)+'" oninput="query=this.value;dictionary()">':d.src<0?btn('Добавить карточку','add()','primary','plus'):'')+'<div id="rows"></div></div>';dictionary();return}
main.innerHTML+='<div id="practice" style="margin-top:16px"></div>'
if(!cur)next();else practice()}
function startManual(){
 if(d.autoVoice)unlockSound()
 manual=true;cardQueue=shuffle(trainingWords());spelling=[];next()
}
function next(){
 if(sentenceMode()){
  if(!cardQueue?.length){
   cardQueue=shuffle(pool());lap++
   if(cardQueue.length>1&&cardQueue[0]===cur)cardQueue.push(cardQueue.shift())
  }
  spelling=[]
 }else if(cardQueue===null){
  const words=pool().filter(readyWord)
  spelling=words.filter(w=>w.spell&&canSpell(w))
  cardQueue=words.filter(w=>!w.spell||!canSpell(w)).sort((a,b)=>(due(a)||Infinity)-(due(b)||Infinity))
 }
 while(spelling.length&&!canSpell(spelling[0]))spelling.shift()
 mode=!cardQueue.length&&spelling.length?1:0
 cur=mode?spelling.shift():cardQueue.shift()
 show=false;result=null;picks=[]
 if(mode){
  const a=plain(cur.a)
  tiles=shuffle([...a,...shuffle([...'ابتجحدرسعقلمنوه']).filter(l=>!a.includes(l)).slice(0,3)])
 }
 practice();autoVoice()
}
function later(n,t=new Date()){
 return n<intervalMinutes.length?+t+intervalMinutes[n]*60000:monthsAhead(n-intervalMinutes.length+1,new Date(t))
}
function monthsAhead(count,t=new Date()){
let day=t.getDate();t.setDate(1);t.setMonth(t.getMonth()+count);t.setDate(Math.min(day,new Date(t.getFullYear(),t.getMonth()+1,0).getDate()));return +t}
function glow(ok,rect,card){
if(!rect)return
let box=card.getBoundingClientRect(),layer=document.createElement('span')
let x=rect.left+rect.width/2-box.left,y=rect.top+rect.height/2-box.top,life=ok?705:1060
layer.className='dust'
layer.setAttribute('aria-hidden','true')
layer.style.cssText='--x:'+x+'px;--y:'+y+'px;--life:'+life+'ms;color:'+(ok?'#25c888':'#f35347')
card.parentElement.append(layer)
for(let i=0;i<48;i++){
const dot=document.createElement('i'),dx=(Math.random()-.5)*rect.width,dy=(Math.random()-.5)*30,size=1+Math.random()*3
dot.style.width=dot.style.height=size+'px'
layer.append(dot)
const move=(a,b)=>'translate('+a+'px,'+b+'px)'
dot.animate([{opacity:0,transform:move(dx,dy)},{opacity:.95,offset:.24},{opacity:0,transform:move(dx*1.6,dy-24-Math.random()*105)+' scale(.25)'}],{duration:life*(.56+.31*Math.random()),delay:Math.random()*life*.13,easing:'ease-out',fill:'both'})
}
setTimeout(()=>layer.remove(),life)
}
function grade(ok){stopClip();
if(!cur||result!==null)return
if(!ok&&canSpell(cur))spelling.push(cur)
if(!sentenceMode()&&!manual){
 if(ok){
  delete cur.spell
  if(cur.learned)cur.reviewAt=later(maxLevel)
  else{
   const n=mode?1:Math.min(maxLevel,level(cur)+1)
   d.scores[cur.id]={n,at:later(n)}
  }
 }else{
  if(canSpell(cur)){
   cur.spell=true
   if(!cur.learned)d.scores[cur.id]={n:0,at:Date.now()}
  }else{
   delete cur.spell
   if(cur.learned)cur.reviewAt=later(1)
   else d.scores[cur.id]={n:1,at:later(1)}
  }
 }
 save()
}
const front=$('#practice .card'),rect=front.querySelector(ok?'.rate.ok':'.rate.bad')?.getBoundingClientRect()
result=ok;show=true;practice()
if(mode)return
const card=$('#practice .card')
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
const half=ok?85:117.5
front.inert=true
front.style.cssText='position:absolute;inset:0 0 auto;z-index:1;pointer-events:none'
card.parentElement.style.position='relative'
card.after(front);glow(ok,rect,card)
front.animate([{transform:'perspective(1100px) rotateY(0)'},{transform:'perspective(1100px) rotateY(-90deg)'}],{duration:half,easing:'ease-in',fill:'forwards'}).onfinish=()=>front.remove()
card.animate([{transform:'perspective(1100px) rotateY(90deg)'},{transform:'perspective(1100px) rotateY(0deg)'}],{duration:half,delay:half,fill:'backwards',easing:'ease-out'})
}
advance=setTimeout(()=>{if(document.hidden||dlg.open){advance=setTimeout(resumeCard,300);return}resumeCard()},cardDelay(ok))
}
function resumeCard(){
if(document.hidden||dlg.open){advance=setTimeout(resumeCard,300);return}
advance=null;next()
}
function pick(i){if(result!==null||picks.includes(i))return;picks.push(i);practice()}
function turnFace(){
 if(!cur||mode||result!==null)return
 show=!show;practice()
}
function directionButton(){
 const label=russianFirst()?'Русский → Арабский':'Арабский → Русский'
 return btn(label,'switchDirection()','direction','flip',label+'. Поменять языки местами')
}
function switchDirection(){
 folder().rev=!russianFirst();show=false;save()
 if(tab===0){if(d.autoVoice)unlockSound();practice();autoVoice()}else draw()
}
function practice(){
const loop=sentenceMode(),a=pool(),wait=loop?[]:a.filter(readyWord),n=loop?0:a.filter(done).length
let top='<div class="row between"><small class="row">'+ic(mode?'letters':'cards')+(loop&&cur?'Круг '+lap+' · '+(a.length-cardQueue.length)+' из '+a.length:mode?'По буквам · осталось '+(spelling.length+1):manual?'Свободная практика':cur?cur.learned?'Изучено · 6 месяцев':levels[level(cur)]:'Тренировка')+'</small>'+(!mode&&cur&&result===null?directionButton():'' )+'</div>'
let body='',act=''
if(!cur){body=a.length?'<h2>На сейчас всё!</h2><p>Ближайшее повторение — '+new Date(Math.min(...a.map(due))).toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</p>':'<h2>Здесь пока нет слов</h2>';act=trainingWords().length?btn('Повторять без оценки','startManual()','primary'):a.length?btn('К словарю','go(1)','primary'):btn('Добавить слова','add()','primary')}
else{
let ar='<div class="ar" lang="ar">'+esc(cur.a)+'</div>',ru='<div class="ru">'+esc(cur.r)+'</div>'
if(!mode){
body=show===russianFirst()?ar:ru
if(cur.voice&&result===null)body+=btn('Прослушать','event.stopPropagation();playClip(cur.id)','reveal','sound')
if(result===null){
act=btn('Не узнал','grade(false)','bad rate','miss')+btn('Знаю','grade(true)','ok rate','check')
body+=btn(show?'Назад':'Показать перевод','event.stopPropagation();turnFace()','reveal','eye')
}else{
act='<div role="status" class="feedback '+(result?'ok':'bad')+'" style="--delay:'+cardDelay(result)+'ms">'+(loop?(result?'Знаю':'Ещё раз в следующем круге'):result?(manual?'Знаю':'Повтор через '+(reviewLabel(cur.learned?maxLevel:level(cur)))):canSpell(cur)?'В конце соберём по буквам':manual?'Не узнал':'Повтор через 1 минуту')+'</div>'
}
}
else if(result!==null){body='<span class="pill '+(result?'ok':'bad')+'">'+(result?'Верно!':'Правильный ответ')+'</span>'+ar+ru;act=btn('Дальше','next()','primary')}
else{let s=picks.map(i=>tiles[i]).join('');body='<small>Собери слово без огласовок</small>'+ru+'<div class="row" style="width:100%"><div class="answer" style="min-width:0;flex:1;overflow-wrap:anywhere" lang="ar">'+esc(s)+'</div>'+icon('x','Стереть букву','picks.pop();practice()')+'</div><div class="row tiles">'+tiles.map((l,i)=>'<button lang="ar" '+(picks.includes(i)?'disabled':'')+' onclick="pick('+i+')">'+esc(l)+'</button>').join('')+'</div>';act=btn('Не помню','grade(false)')+btn('Проверить','grade(picks.map(i=>tiles[i]).join(\'\')===plain(cur.a))','primary')}
}
$('#practice').innerHTML='<section class="card"><div class="face">'+top+'<div class="center" '+(!mode&&cur&&result===null?'style="cursor:pointer" onclick="turnFace()"':'')+'>'+body+'</div><div class="actions">'+act+'</div></div></section>'+(loop?'':'<div class="box stats">'+
[['cards','Новые',a.filter(w=>!w.learned&&!d.scores[w.id]).length,'#f3e7d2','#875a26'],['clock','К повторению',wait.filter(w=>w.learned||d.scores[w.id]).length,'#fff0dd','#96511e'],['check','Усвоено',n,'#e1f4eb','#27633f']].map(([i,t,v,b,c])=>'<div class="row"><div class="badge" style="background:'+b+';color:'+c+'">'+ic(i)+'</div><div><b>'+v+'</b><small>'+t+'</small></div></div>').join('')+'</div>'+(manual?btn('По расписанию','go(0)'):''))}
function refreshReviews(){
 if(document.hidden||sentenceMode())return
 if(tab===1&&$('#trainWords')?.hidden&&learnedWords().some(readyWord))dictionary()
 if(!tab&&!cur&&!manual&&pool().some(readyWord)){cardQueue=null;draw()}
}
document.addEventListener('visibilitychange',refreshReviews)
setInterval(refreshReviews,10000)
prepareGuide();initReviews();save();draw()
function makeId(){
if(crypto.randomUUID)return crypto.randomUUID()
return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,k=>{let n=crypto.getRandomValues(new Uint8Array(1))[0]%16;return (k==='x'?n:n%4+8).toString(16)})
}
if(!storageOK)alert('Хранилище недоступно. Открой приложение в другом браузере с разрешённым сохранением данных.')
function chooseBackup(){document.getElementById("restore").click()}
function detectUpdate(){
 available=true
 updateText=''
 paintUpdate()
 $('.tools [aria-label="Шрифты и размер"]')?.classList.add('updateDot')
}
function watchWorker(worker){
 if(!worker)return
 const check=()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)detectUpdate()}
 worker.addEventListener('statechange',check)
 check()
}
async function connectWorker(){
 const service=navigator.serviceWorker
 const reg=await service.register('./sw.js',{updateViaCache:'none'})
 registration=reg
 if(reg.waiting)detectUpdate()
 watchWorker(reg.installing)
 reg.addEventListener('updatefound',()=>watchWorker(reg.installing))
 service.ready.then(()=>{
   offlineInfo='Версия '+release+' · Готово к работе без сети'
   paintUpdate()
 })
 return reg
}
function workerFinished(worker,activate){
 return new Promise((resolve,reject)=>{
  const finish=err=>{
    clearTimeout(limit)
    worker.removeEventListener('statechange',check)
    if(err)reject(err);else resolve()
  }
  const check=()=>{
    if(worker.state==='redundant')finish(new Error('install'))
    else if(worker.state==='activated')finish()
    else if(worker.state==='installed'){
      if(activate)worker.postMessage({type:'ACTIVATE'})
      else finish()
    }
  }
  const limit=setTimeout(()=>finish(new Error('timeout')),25000)
  worker.addEventListener('statechange',check)
  check()
 })
}
async function updateApp(){
 if(busy)return
 busy=true
 updateText='Проверяю наличие новой версии…'
 paintUpdate()
 try{
  if(!('serviceWorker' in navigator)){
    if(!navigator.onLine)throw Error('offline')
    location.reload();return
  }
  const reg=registration||await connectWorker()
  if(!reg.waiting&&!reg.installing&&!available){
   if(!navigator.onLine)throw Error('offline')
   await reg.update()
  }
  const candidate=reg.waiting||reg.installing
  if(candidate){
    updateText='Устанавливаю обновление…'
    paintUpdate()
    await workerFinished(candidate,true)
  }
  if(candidate||available){
    updateText='Обновление установлено'
    paintUpdate()
    try{sessionStorage.setItem('arabusUpdated',release)}catch{}
    location.reload()
    return
  }
  updateText='Установлена последняя версия · '+release
 }catch{
  updateText=navigator.onLine?'Не удалось обновить. Повтори попытку.':'Нет интернета. Текущая версия работает офлайн.'
 }finally{busy=false;paintUpdate()}
}
if(hosted&&'serviceWorker' in navigator){
 const service=navigator.serviceWorker
 let controller=service.controller
 service.addEventListener('controllerchange',()=>{
   if(controller&&service.controller!==controller)detectUpdate()
   controller=service.controller
 })
 connectWorker().catch(()=>{offlineInfo='Офлайн-кэш недоступен';paintUpdate()})
 window.addEventListener('online',()=>{updateText='';paintUpdate()})
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&navigator.onLine&&registration&&!busy&&!available)registration.update().catch(()=>{})
 })
 try{
   if(sessionStorage.getItem('arabusUpdated')){
     sessionStorage.removeItem('arabusUpdated')
     note('Гъараб обновлён · Версия '+release)
   }
 }catch{}
}
