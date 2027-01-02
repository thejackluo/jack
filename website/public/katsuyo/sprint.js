'use strict'
// A picker edits a draft. Only starting a sprint changes the remembered selection.
let draft
const unlockedWords=()=>verbs.slice(0,unlocked()?verbs.length:250)
const pathForms=()=>lessons.slice(0,nextId()+1).flatMap(l=>l.forms)
const pathWords=()=>verbs.slice(0,(nextId()+1)*10)
const secs=[20,30,60,120]
function sprintSetup(customIds,customForms){
 const last=state.sprint||{}
 const chosen=customIds||last.ids||pathWords().map(v=>v.id)
 draft={
  ids:new Set(chosen.filter(id=>unlockedWords().some(v=>v.id===id))),
  forms:new Set((customForms||last.forms||pathForms()).filter(f=>labels[f])),
  seconds:secs.includes(last.seconds)?last.seconds:60,
  tab:'forms',filter:'all',query:'',only:false,pack:'all'
 }
 show(pixel('bolt',25)+' Sprint setup',`<div class="pickerTop">
 <div class="spread"><b>Time</b><div class="flex gap6">${secs.map(n=>`<button class="chip time" id="s${n}" onclick="setTime(${n})">${n}s</button>`).join('')}</div></div>
 <div class="tabs"><button id="fTab" onclick="pickTab('forms')"></button><button id="vTab" onclick="pickTab('verbs')"></button></div>
 </div><div id="tools"></div><div id="pickList"></div>
 <div class="pickFoot spread"><div id="preview" aria-live="polite"></div><button id="run" class="btn primary" onclick="runSprint()">Start sprint ${icon('next',17)}</button></div>`)
 modal.classList.add('builder')
 setTime(draft.seconds);pickTab('forms')
}
function setTime(n){
 draft.seconds=n
 secs.forEach(t=>$('#s'+t).setAttribute('aria-pressed',String(n===t)))
 if($('#pickList').children.length)previewSprint()
}
function pickTab(tab){
 draft.tab=tab
 const verbsTab=tab==='verbs'
 $('#fTab').setAttribute('aria-pressed',String(!verbsTab))
 $('#vTab').setAttribute('aria-pressed',String(verbsTab))
 const common=`<div class="quickSelect flex wrap gap6">${btn('My lessons',"preset('path')",'chip')}${btn('All',"preset('all')",'chip')}${btn('Clear',"preset('clear')",'chip')}`
 $('#tools').innerHTML=verbsTab?common+`
 ${['g','i','sk'].map((g,j)=>`<button class="chip" data-set="${g}" onclick="toggleGroup('${g}')">${['Godan','Ichidan','Irregular'][j]}</button>`).join('')}</div>
 <div class="wordFilter"><input id="narrow" aria-label="Find a verb" placeholder="Search verbs" value="${esc(draft.query)}" oninput="draft.query=this.value;listPicks()">
 <select aria-label="Filter by group or ending" id="typeFilter" onchange="draft.filter=this.value;listPicks()">
 <option value="all">All types</option><option value="g">Godan</option><option value="i">Ichidan</option><option value="sk">Irregular</option>
 ${[...'うくぐすつぶむる'].map(ch=>'<option value="'+ch+'">Ends in '+ch+'</option>').join('')}</select>
 <select aria-label="Filter by pack or set" id="packFilter" onchange="draft.pack=this.value;listPicks()"><option value="all">All sets</option>${unlocked()?'<option value="0">Pack 1</option><option value="1">Pack 2</option>':''}
 <optgroup label="Everyday">${lessons.map(l=>'<option value="l'+l.id+'">'+two(l.id+1)+' · '+l.title+'</option>').join('')}</optgroup>${unlocked()?'<optgroup label="Festival">'+themes.map((n,i)=>'<option value="t'+i+'">'+n+'</option>').join('')+'</optgroup>':''}</select>
 </div><div class="spread pickTools"><button class="small" id="pickedOnly" onclick="draft.only=!draft.only;listPicks()"></button><div class="flex"><button id="useSet" onclick="bulk('only')">Use shown</button><button id="addSet" onclick="bulk(true)">Add shown</button><button onclick="bulk(false)">Remove</button></div></div>`:
 common+`<select id="scope" aria-label="Select a lesson" onchange="if(this.value!==''){draft.forms=new Set(grammarTopics[this.value].forms);listPicks()}"><option value="">Pick one lesson</option>${grammarTopics.map(l=>'<option value="'+l.id+'">'+two(l.id+1)+' · '+l.title+'</option>').join('')}</select></div>`
 if(verbsTab){$('#typeFilter').value=draft.filter;if($('#packFilter'))$('#packFilter').value=draft.pack}
 listPicks()
}
function preset(mode){
 const isForm=draft.tab==='forms'
 if(isForm)draft.forms=new Set(mode==='all'?allForms:mode==='clear'?[]:pathForms())
 else draft.ids=new Set((mode==='all'?unlockedWords():mode==='clear'?[]:pathWords()).map(v=>v.id))
 if(mode==='clear')draft.only=false
 pickTab(draft.tab)
}
function selectionWords(){
 return unlockedWords().filter(v=>(draft.pack==='all'||+draft.pack===+(v.id>=250)||(v.id<250?'l'+Math.floor(v.id/10):'t'+themeIndex(v))===draft.pack)&&(!draft.only||draft.ids.has(v.id))&&
 (draft.filter==='all'||draft.filter.includes(v.type)||v.kana.endsWith(draft.filter))&&searchVerb(v,draft.query))
}
function bulk(add){
 const words=selectionWords()
 if(add==='only'){draft.ids.clear();draft.only=false}
 for(const v of words)if(add)draft.ids.add(v.id);else draft.ids.delete(v.id)
 listPicks()
}
function toggleGroup(g){
 const vs=unlockedWords().filter(v=>g.includes(v.type))
 const remove=vs.every(v=>draft.ids.has(v.id))
 for(const v of vs)remove?draft.ids.delete(v.id):draft.ids.add(v.id)
 listPicks()
}
function togglePick(node,item){
 const s=draft.tab==='forms'?draft.forms:draft.ids
 if(s.has(item))s.delete(item);else s.add(item)
 node.setAttribute('aria-pressed',String(s.has(item)))
 if($('#scope'))$('#scope').value=''
 if(draft.tab==='verbs'&&draft.only)listPicks(true)
 else previewSprint()
}
function listPicks(keep=false){
 const list=$('#pickList'),top=list.scrollTop
 if(draft.tab==='forms'){
  list.innerHTML=[...chapters,'Grammar dojo'].map((name,i)=>`<div class="groupTitle">${name}</div><div class="pickGrid">${(i===5?dojo:lessons.slice(i*5,i*5+5)).flatMap(l=>l.forms).map(f=>`<button class="toggleForm" aria-pressed="${draft.forms.has(f)}" onclick="togglePick(this,'${f}')"><i>${icon('check',14)}</i>${labels[f]}</button>`).join('')}</div>`).join('')
 }else{
  const listV=selectionWords()
  $('#pickedOnly').textContent=draft.only?'Show all':'Selected only'
  $('#pickedOnly').setAttribute('aria-pressed',String(draft.only))
  $('#useSet').disabled=!listV.length
  $('#addSet').textContent='Add ('+listV.length+')'
  list.innerHTML='<div class="pickGrid">'+listV.map(v=>`<button class="toggleForm" aria-pressed="${draft.ids.has(v.id)}" onclick="togglePick(this,${v.id})"><i>${icon('check',14)}</i><span>${v.jp}<small>${v.kana} · ${v.en}</small></span></button>`).join('')+'</div>'+(listV.length?'':'<p class="pad muted">No matching verbs.</p>')
 }
 list.scrollTop=keep?top:0;previewSprint()
}
function previewSprint(){
 $('#vTab').textContent='Verbs · '+draft.ids.size
 $('#fTab').textContent='Forms · '+draft.forms.size
 for(const el of modal.querySelectorAll('[data-set]')){
  const group=unlockedWords().filter(v=>el.dataset.set.includes(v.type))
  el.setAttribute('aria-pressed',String(group.every(v=>draft.ids.has(v.id))))
 }
 let pairs=0,words=0,matched=new Set()
 for(const id of draft.ids){
  let found=false
  for(const f of draft.forms)if(valid(verbs[id],f)){pairs++;found=true;matched.add(f)}
  if(found)words++
 }
 $('#run').disabled=!pairs
 const info=words!==draft.ids.size||matched.size!==draft.forms.size?
  words+' eligible verbs · '+matched.size+' forms':draft.seconds+' seconds · Best '+(state.records[draft.seconds]||0)
 $('#preview').innerHTML=pairs?'<b>'+pairs.toLocaleString()+' possible '+(pairs===1?'pair':'pairs')+'</b><small>'+info+'</small>':
 '<small class="accent">'+(!draft.forms.size?'Pick at least one form.':!draft.ids.size?'Pick at least one verb.':'No compatible pairs. Change forms or verbs.')+'</small>'
}
function runSprint(){
 const ids=Array.from(draft.ids),forms=Array.from(draft.forms)
 if(!ids.some(i=>forms.some(f=>valid(verbs[i],f))))return
 state.sprint={ids,forms,seconds:draft.seconds}
 save();replaySprint()
}
function replaySprint(){
 const {ids,forms,seconds}=state.sprint
 const pool=unlockedWords().filter(v=>ids.includes(v.id))
 const queues=pool.map(v=>({v,forms:forms.filter(f=>valid(v,f)),bag:[]})).filter(q=>q.forms.length)
 if(!queues.length)return sprintSetup()
 let prev
 const refill=()=>{
  const shuffledQ=shuffled(queues)
  if(shuffledQ.length>1&&shuffledQ[0].v===prev)shuffledQ.push(shuffledQ.shift())
  prev=shuffledQ.at(-1).v
  return shuffledQ.map(q=>{
   if(!q.bag.length){
    q.bag=shuffled(q.forms)
    if(q.bag.length>1&&q.bag.at(-1)===q.last)q.bag.unshift(q.bag.pop())
   }
   q.last=q.bag.pop()
   return {v:q.v,f:q.last}
  })
 }
 begin('sprint',refill(),null,refill,seconds)
}
