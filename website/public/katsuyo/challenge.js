'use strict'
const level=()=>1+Math.floor(state.xp/250)
function rankStrip(){
 const xp=state.xp%250,n=today()
 return `<button class="rankStrip" onclick="go('stats')"><span class="rankNo">${pixel('star',24)} Lv. ${level()}</span><div class="grow"><div class="spread"><b>${state.xp} XP</b><small>${250-xp} to next level</small></div>${meter(xp,250)}</div><div class="grow"><div class="spread"><b>${pixel('flame',16)} Daily goal</b><small>${n} / ${state.goal}</small></div>${meter(n,state.goal)}</div>${icon('right',17)}</button>`
}
const roundSize=(campaign=false,id=nextId())=>`<label>${campaign?'Battle length':'Round length'}<select id="length" onchange="lengthHint(this,${campaign})">${[5,10,15,20,30,50,...(campaign?[]:[0])].map(n=>'<option value="'+n+'" '+(n===suggested(id)?'selected':'')+'>'+(n?n+' questions':'Endless · 3 hearts')+'</option>').join('')}</select></label><small id="lengthNote">20 seconds each · ${campaign?Math.ceil(suggested(id)*.8)+' to pass':'Quick answers earn bonus XP'}</small>`
function lengthHint(el,campaign){
 const n=+el.value
 $('#lengthNote').textContent=n?'20 seconds each · '+(campaign?Math.ceil(n*.8)+' to pass':'Quick answers earn bonus XP'):'Lose a heart on a miss. Every five prompts, the clock drops by one second, down to 3s.'
}
function configure(mode,vid=-1,topic=-1){
 if(mode==='sprint')return sprintSetup()
 if(vid>=250&&vid<400&&!unlocked())return openPack()
 if(mode==='review'){
  const n=dueNow().length
  show('Spaced review',`<div class="stack"><div class="tip"><b>${n} due now</b><p class="small">Mistakes return first. Correct recalls are spaced by 1, 3, 7, 14 and 30 days.</p></div>${n?btn('Review '+Math.min(n,10)+' cards · 20s each',"begin('review',dueNow().slice(0,10))",'btn primary'):'<p>All caught up. New answers will schedule your next reviews.</p>'+btn('Practice verbs',"configure('free')")}</div>`)
  return
 }
 if(mode==='study')return studySetup(vid)
 const adj=mode==='adj',scene=mode==='scene',single=vid>=0?wordById(vid):null
 const select=scene?`<label>Situations<select id="scope"><option value="all">All ${situations.length} conversations</option><option value="v">Verbs</option><option value="a">Adjectives</option>${adjLessons.map(l=>'<option value="garden'+l.id+'">'+two(l.id+1)+' · '+l.title+'</option>').join('')}</select></label><p class="small">Read the exchange. Fill the gap using the word given. You decide the ending.</p>`:adj?
 `<label>Patterns<select id="scope"><option value="all">All ${adjForms.length} adjective patterns</option>${adjLessons.map(l=>'<option value="'+l.id+'" '+(topic===l.id?'selected':'')+'>'+l.title+'</option>').join('')}</select></label>`:
 `<label>Forms<select id="scope"><option value="path">My lessons so far</option><option value="all" ${single?'selected':''}>All 47 verb forms</option><option value="dojo">Grammar dojo · 10 patterns</option>${grammarTopics.map(l=>'<option value="'+l.id+'">'+two(l.id+1)+' · '+l.title+'</option>').join('')}</select></label>`
 show(modeTitle(mode),`<div class="stack">${mode==='translate'?'<label>Direction<select id="direction"><option value="translate">Japanese → English · pick a meaning</option><option value="produce">English → Japanese · type or speak</option></select></label>':''}
 ${select}${single?'<div class="tip">'+single.jp+' · '+single.en+'</div>':scene?'':adj?'<label>Words<select id="pool"><option value="all">All 40 adjectives</option><option value="ai">い-adjectives</option><option value="an">な-adjectives</option></select></label>':'<label>Verb pool<select id="pool"><option value="path">Encountered verbs + exceptions</option><option value="all">All '+unlockedWords().length+' verbs</option>'+(unlocked()?'<option value="one">Pack 1 · Everyday</option><option value="two">Pack 2 · Festival</option>':'')+'<option value="g">Godan</option><option value="i">Ichidan</option><option value="sk">Irregular</option></select></label>'}
 ${mode==='listen'?'<label>Task<select id="ear"><option value="write">Transcribe a conjugated form</option><option value="change">Hear a dictionary form and conjugate it</option><option value="phrase">Catch the verb in a sentence</option></select></label><label>Audio<select id="source"><option value="auto">Recordings first · device fallback</option><option value="only">Recordings only</option><option value="device">Device only</option></select></label><small id="clipCount"></small>'+btn(icon('speak')+'Test audio',"testAudio()"):''}
 ${roundSize()}${btn('Start '+icon('next'),"launch('"+mode+"',"+vid+")",'btn primary')}</div>`)
 if(adj){
  const words=$('#pool')
  const sync=()=>{
   const unit=adjLessons[$('#scope').value]
   const fs=unit?.forms||adjForms
   if(words){
    for(const option of words.options)option.disabled=!adjectives.some(v=>(option.value==='all'||v.type===option.value)&&fs.some(f=>valid(v,f)))
    if(words.selectedOptions[0]?.disabled)words.value='all'
   }
   const blocked=!!single&&!fs.some(f=>valid(single,f))
   modal.querySelector('.primary').disabled=blocked
   $('#modalNote').textContent=blocked?'This word does not normally use this pattern. Try another lesson.':unit?.forms.includes('aMi')?'Five common nouns in み. Other adjectives are excluded.':''
  }
  $('#scope').onchange=sync
  sync()
 }
 if(mode==='listen'){
  $('#source').value=state.humanOnly||!navigator.onLine?'only':'auto'
  for(const el of modal.querySelectorAll('select:not(#length)'))el.onchange=listenCount
  listenCount()
 }
}
function verbChoice(vid){
 const scope=$('#scope').value,pool=$('#pool')?.value
 const fs=scope==='path'?lessons.slice(0,nextId()+1).flatMap(l=>l.forms):scope==='all'?allForms:scope==='dojo'?dojo.flatMap(t=>t.forms):grammarTopics[+scope].forms
 const vs=vid>=0?[verbs[vid]]:pool==='path'?encountered():pool==='all'?unlockedWords():pool==='one'?verbs.slice(0,250):pool==='two'?unlockedWords().slice(250):unlockedWords().filter(v=>pool.includes(v.type))
 return {vs,fs}
}
function recordedCards(vs,fs){
 return vs.flatMap(v=>{
  const j=forms(v),k=forms(v,true)
  return fs.filter(f=>valid(v,f)&&hasClip(k[f],j[f])).map(f=>({v,f}))
 })
}
function listenCount(){
 const phrase=$('#ear').value==='phrase'
 const recordingsOnly=!navigator.onLine&&!jpVoices().length
 const source=$('#source')
 for(const option of source.options)option.disabled=recordingsOnly&&option.value!=='only'
 if(recordingsOnly)source.value='only'
 for(const id of ['#scope','#pool','#source'])$(id).parentElement.hidden=phrase
 if(phrase){
  $('#clipCount').textContent=availableLines().length+' human recordings. Answer with the final verb as you hear it.'
  $('dialog .primary').disabled=false
  return
 }
 const {vs,fs}=verbChoice(-1),change=$('#ear').value==='change'
 const n=change?vs.filter(v=>hasClip(v.kana,v.jp)&&fs.some(f=>valid(v,f))).length:recordedCards(vs,fs).length
 $('#clipCount').textContent=(recordingsOnly?'Offline · Human recordings. ':'')+n+(change?' recorded verbs':' recorded forms')+' in this selection. '+(n?'':'Try all forms and all verbs.')
 $('dialog .primary').disabled=$('#source').value==='only'&&!n
}
for(const name of ['online','offline'])window.addEventListener(name,()=>{
 if(modal.open&&$('#ear')&&$('#source'))listenCount()
})
function testAudio(){
 if($('#ear').value==='phrase')say('くすりをのみます',false,undefined,'薬を飲みます',true)
 else if($('#source').value==='device')say('こんにちは',false,undefined,'こんにちは',false,true)
 else say('たべます',false,undefined,'食べます',true)
}
function launch(mode,vid=-1){
 const scope=$('#scope').value,pool=$('#pool')?.value,n=+$('#length').value,source=$('#source')?.value,change=$('#ear')?.value==='change'
 let refill
 if(mode==='listen'&&$('#ear').value==='phrase'){
  const lines=availableLines(),refill=()=>shuffled(lines)
  const cards=refill()
  while(cards.length<n)cards.push(...refill())
  return begin(mode,n?cards.slice(0,n):cards,null,refill,60,{endless:!n,source:'only',phrase:true,scopeKey:['listen',-1,'phrases','all','only',false,lines.length,'',n].join('/')})
 }
 if(mode==='scene'){
  const topic=scope.startsWith('garden')?adjLessons[+scope.slice(6)]:null
  const list=situations.filter(c=>topic?topic.forms.includes(c.f):scope==='all'||(c.v.adj?'a':'v')===scope)
  refill=()=>shuffled(list)
 }else{
  const {vs,fs}=mode==='adj'?{vs:vid>=400?[wordById(vid)]:adjectives.filter(v=>pool==='all'||v.type===pool),fs:scope==='all'?adjForms:adjLessons[+scope].forms}:verbChoice(vid)
  if(source==='only'&&change){
   const list=vs.filter(v=>hasClip(v.kana,v.jp))
   refill=()=>balanced(list,fs,n||15)
  }else if(source==='only'){
   refill=()=>balanced(vs,fs,n||15,true)
  }else if(['free','adj'].includes(mode)){
   refill=()=>{
    const raw=vid>=0?shuffled(fs.filter(f=>valid(vs[0],f)).map(f=>({v:vs[0],f}))):mode==='adj'?deck(vs,fs):balanced(vs,fs,n||15)
    return state.mixed?varyPractice(raw,vs,fs):raw
   }
  }else refill=()=>balanced(vs,fs,n||15)
 }
 mode=$('#direction')?.value||mode
 const cards=refill()
 if(!cards.length)return notice('No matching forms. Try a wider selection.')
 while(cards.length<n)cards.push(...refill())
 const scopeKey=[mode,vid,scope,pool,source,change,scope==='path'||pool==='path'?nextId():'',pool==='all'&&mode!=='adj'?unlockedWords().length:'',n,state.mixed&&['adj','free'].includes(mode)?'mix':''].join('/')
 begin(mode,n?cards.slice(0,n):cards,null,refill,60,{endless:!n,source,change,scopeKey})
}
function startBattle(id,size=+$('#length')?.value||suggested(id)){
 if(id>nextId()||!state.open[id])return
 const cards=campaignCards(id,size,state.mixed)
 begin('battle',cards,id,null,60,{scopeKey:'lesson/'+id+'/'+size+(state.mixed?'/mix':'')})
}
const needed=r=>Math.ceil(.8*r.cards.length)
const lives=r=>Math.max(0,(r.endless?3:r.cards.length-needed(r)+1)-(r.results.length-r.right))
const wave=r=>1+Math.floor(r.results.length/5)
const complete=r=>r.endless?!lives(r):!r.sprint&&r.results.length>=r.cards.length
function tick(){
 const r=round
 if(!r)return
 const now=Date.now()
 if(r.sprint&&r.until<=now)return finish()
 if(r.scored||r.audioFail)return
 const left=r.deadline-now
 if(left<=0)return grade(-1,true)
 const seconds=Math.ceil(left/1000)
 $('#timeLeft').textContent=seconds+'s'
 $('.runway i').style.width=Math.max(0,left/(r.limit*10))+'%'
 $('.round').classList.toggle('urgent',left<5000)
 if(r.sprint)$('#counter').textContent=Math.ceil((r.until-now)/1000)+'s total'
 if(seconds<=3&&seconds!==r.tickSound){r.tickSound=seconds;tapSound(true)}
}
function speedSummary(r){
 const n=r.results.length,total=r.results.reduce((sum,x)=>sum+x.ms,0)
 const target=r.scopeKey
 let message=''
 if(target&&n&&(r.endless||n===r.cards.length)){
  const prev=state.bests[target]
  const beat=!prev||r.right>prev.right||(!r.endless&&r.right===prev.right&&total<prev.ms)
  if(beat&&r.right){
   state.bests[target]={right:r.right,n,ms:total,mode:r.mode,id:r.id,endless:r.endless}
   message=prev?'New personal best!':'First record!'
  }
  const b=state.bests[target]
  if(b)message+=' Best · '+(r.endless?b.right+' correct':b.right+'/'+b.n+' in '+(b.ms/1000).toFixed(2)+'s')
 }
 return `<div class="xpResult">+${r.xp} XP · ${(total/1000).toFixed(2)}s answering${r.endless?' · Wave '+Math.ceil(n/5):''}${level()>r.level?' · Level up!':''}</div><b class="green">${message}</b>`
}
function recordsPanel(){
 const list=Object.values(state.bests),a=adjProgress()
 return `<div class="box pad"><div class="spread"><h2>Battle records</h2><b>${done()} / 25 cleared</b></div><p class="small mt8">Highest accuracy first, then fastest combined answer time for that length. Feedback time is excluded.</p>
 <div class="stamps">${lessons.map(l=>`<button class="stamp ${state.best[l.id]>=8?'won':''}" ${l.id>nextId()?'disabled':''} onclick="lesson(${l.id})" title="${l.title}">${two(l.id+1)}<small>${state.best[l.id]!=null?Math.round(state.best[l.id]*10)+'%':'—'}</small></button>`).join('')}</div>
 <details><summary>All lesson scores and times</summary>${lessons.map(l=>{
 const times=list.filter(b=>b.id===l.id)
 return `<div class="line"><b>${two(l.id+1)} · ${l.title}</b><small>${times.map(b=>b.right+'/'+b.n+' in '+(b.ms/1000).toFixed(2)+'s').join(' · ')||(state.best[l.id]!=null?'Best '+state.best[l.id]+'/10':'No results')}</small></div>`
 }).join('')}</details>
 <details class="mt8"><summary>Practice records by setup</summary>${Object.entries(state.bests).filter(([,b])=>b.id==null&&!b.endless).map(([key,b])=>{
 const [,id,scope,pool,source,change]=key.split('/')
 const title=b.mode==='study'?studySections[+scope]?.title:scope==='phrases'?'Sentence listening':scope==='dojo'?'Grammar dojo':b.mode==='adj'?adjLessons[scope]?.title:b.mode==='scene'?scope.startsWith('garden')?adjLessons[+scope.slice(6)]?.title:({a:'Adjectives',v:'Verbs',all:'Mixed'})[scope]:grammarTopics[scope]?.title
 const set=b.mode==='study'?'':+id>=0?wordById(+id)?.jp:({one:'Everyday',two:'Festival',g:'Godan',i:'Ichidan',sk:'Irregular',ai:'い',an:'な',path:'My words',all:'All words'})[pool]
 return `<div class="line"><b>${modeTitle(b.mode)} · ${b.right}/${b.n} in ${(b.ms/1000).toFixed(2)}s</b><small>${[title||(scope==='path'?'My lessons':'All forms'),set,source?({auto:'Mixed audio',device:'Device',only:'Recorded'})[source]:'',source?(change==='true'?'Conjugate':'Transcribe'):''].filter(Boolean).join(' · ')}</small></div>`
 }).join('')||'<p class="small mt8">Finish a practice set to record your time.</p>'}</details>
 <div class="spread mt"><h3>Endless bests</h3>${btn('Play',"configure('free')",'chip')}</div>${['free','listen','scene','adj','study','translate','produce'].map(m=>`<div class="spread line">${modeTitle(m)}<b>${Math.max(0,...list.filter(b=>b.endless&&b.mode===m).map(b=>b.right))} correct</b></div>`).join('')}
 <div class="spread mt"><h3>Adjective garden</h3>${btn('Open',"go('adjectives')",'chip')}</div>${meter(a.known,40)}<small>${a.known} / 40 words · ${a.patterns} / ${adjForms.length} patterns correct</small></div>`
}
