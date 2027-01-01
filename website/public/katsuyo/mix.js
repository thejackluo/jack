'use strict'
const lineCards=spokenLines.map(([w,k,j,en,data],i)=>{
 const v=verbs.find(v=>v.jp===j),f=j==='分かる'?'pp':w.endsWith('ましょう')?'lets':'pol'
 recordings[w]=[k,data]
 return {v,f,line:{i,w,k,en}}
})
function grammarRoom(id=-1){
 section='grammar';activeLesson=null
 if(id<0){
  page(`<div class="narrow column">${back()}<div class="dojoBanner"><div><div class="eyebrow">文法 · Reference & drills</div><h1>Grammar dojo</h1><p>Numbers, verb pairs, speech levels and ten more verb patterns.</p></div>${pixel('tengu',78)}</div>
  ${studyIndex()}<div class="spread wrap"><h2>Verb patterns</h2>${btn('Mix all ten '+icon('next',16),"practiceTopic(-1)",'btn primary')}</div>
  <div class="box">${dojo.map((t,i)=>`<button class="lessonRow" onclick="grammarRoom(${i})"><span class="node">${two(i+1)}</span><span class="grow">${t.title}<small>${t.label}</small></span><b class="jp dojoWord">${forms(t.examples[0])[t.forms[0]]}</b>${icon('right',16)}</button>`).join('')}</div></div>`)
  return
 }
 const t=dojo[id]
 page(`<div class="narrow column">${btn(icon('back',16)+'Grammar dojo','grammarRoom()','link')}<article class="box lessonBody column"><div><div class="eyebrow">Dojo · ${two(id+1)} / 10</div><h1>${t.title}</h1></div><div class="tip">${t.rule}</div>
 ${grammarTable(t.examples,t.forms)}${examplesBlock(t.lines)}
 ${btn('Practice '+t.label+' '+icon('next'),'practiceTopic('+id+')','btn primary')}
 <div class="spread wrap">${btn('Try a conversation','tryScene('+id+')','chip')}${id<9?btn('Next pattern','grammarRoom('+(id+1)+')','link'):''}</div></article></div>`)
}
function practiceTopic(id){
 configure('free')
 $('#scope').value=id<0?'dojo':String(id+25)
 $('#pool').value='all'
}
function tryScene(id){begin('scene',situations.filter(c=>c.f===dojo[id].forms[0]))}
function trailTools(){
 const n=Object.keys(state.hunts).length
 return `<div class="trailTools"><button onclick="grammarRoom()">${pixel('scroll',32)}<span>Grammar dojo<small>Tables & drills</small></span>${icon('right',16)}</button>
 <button onclick="collection()">${pixel('oni',34)}<span>Spirit guide<small>${n} / ${bestiary.length} defeated</small></span>${icon('right',16)}</button>
 <button onclick="phraseSetup()">${pixel('listen',32)}<span>Listen in context<small>Recorded phrases</small></span>${icon('right',16)}</button></div>`
}
function phraseSetup(){
 configure('listen');$('#ear').value='phrase';listenCount()
}
function styleChoices(v,f){
 const options=v.adj?adjForms:['pol','neg','past','np','te','pn','pp','ppn','ing','want','can','lets','vol','pass','cause','must','may','prep','try','ba','advice','easy','hard','ever','plan']
 const same=v.adj?adjLessons.find(l=>l.forms.includes(f)):lessonOf(f)
 const jp=forms(v),k=forms(v,true)
 const candidates=shuffled(same?.forms||[]).concat(shuffled(options))
 const choices=[f]
 for(const alt of candidates){
  if(!valid(v,alt)||choices.some(t=>jp[alt]===jp[t]||k[alt]===k[t]))continue
  choices.push(alt)
  if(choices.length===4)break
 }
 return choices
}
function variedDeck(cards,scenes=[]){
 const pool=shuffled(scenes)
 let bag=[]
 return cards.map((card,i)=>{
  if(!bag.length){
   bag=shuffled(['repair','pick','meaning',pool.length?'scene':'rewrite'])

   bag.splice(0,0,'form')
  }
  let kind=bag.shift()
  if(kind==='scene'){
   const at=pool.findIndex(c=>c.v===card.v&&c.f===card.f)
   const fresh=pool.findIndex(c=>!cards.some(old=>old.v===c.v))
   const match=at>=0?at:card.ensure?-1:fresh
   const hit=match<0?null:pool.splice(match,1)[0]
   if(hit)return {...hit,kind}
   kind='rewrite'
  }
  const {v,f}=card
  const alt=styleChoices(v,f).slice(1)
  if(kind==='meaning'&&['ba','tara','pass','can'].includes(f))kind='rewrite'
  if(kind==='pick'&&alt.length<2)kind='repair'
  return {...card,kind,alt}
 })
}
function mixedPrompt(r){
 const {v,f,kind,alt}=r.q
 if(!kind||kind==='form')return ''
 const jp=forms(v),k=forms(v,true)
 const hint=`<div class="reading">${v.jp}${state.reading&&v.jp!==v.kana?' · '+v.kana:''} · ${v.en}</div>`
 const tag=`<span class="tag">${labels[f]}</span>`
 if(kind==='pick'){
  r.choices=shuffled([f,...alt])
  return `<div class="eyebrow">Choose the right form</div><h2 class="target jp">${v.jp}</h2>${tag}`
 }
 if(kind==='meaning'){
  return `<div class="eyebrow">Say it in Japanese</div><h2 class="meaning">${gloss(v,f)}</h2>${hint}${tag}`
 }
 const x=kind==='repair'||v.adj?alt[0]:(f==='pol'?'neg':'pol')
 return `<div class="eyebrow">${kind==='repair'?'Fix the wrong ending':'Change the form'}</div><h2 class="target jp ${kind==='repair'?'correction':''}">${jp[x]}</h2>${hint}${tag}`
}
function optionButtons(r){
 return `<div class="answers jp">${r.choices.map((f,i)=>btn(forms(r.q.v)[f],'grade('+i+')','answer')).join('')}</div><details class="mt8 manual"><summary>Type or speak instead</summary>${entry('grade()')}</details>`
}
function campaignCards(id,size,mixed){
 const l=lessons[id],cards=[],seen=new Set()
 const key=c=>c.v.id+'/'+c.f
 while(cards.length<size){
  const batch=battleDeck(id,dueNow()).sort((a,b)=>+seen.has(key(a)) - +seen.has(key(b)))
  for(const c of batch){if(cards.length===size)break;cards.push(c);seen.add(key(c))}
 }
 const vs=verbs.slice(0,(id+1)*10)
 const focus=l.forms
 ensureGroups(cards,vs,focus)
 if(id>0){
  // If the focus verb cannot take an ending, use a previously learned form.
  for(const name of ['来る','する']){
   const existing=cards.find(c=>c.v.jp===name)
   if(existing){existing.ensure=true;continue}
   const i=cards.findIndex(c=>!c.ensure)
   if(i>=0)cards[i]={v:verbs.find(v=>v.jp===name),f:pick(lessons.slice(0,id).flatMap(l=>l.forms).filter(f=>valid(verbs.find(v=>v.jp===name),f))),ensure:true}
  }
 }
 const scenes=situations.filter(c=>l.forms.includes(c.f)&&c.v.id<(id+1)*10)
 const result=mixed?variedDeck(cards,scenes):cards
 if(mixed&&!result.some(c=>c.scene)&&scenes.length){
  const spot=result.findIndex(c=>scenes.some(s=>s.v===c.v&&s.f===c.f))
  if(spot>=0)result[spot]={...scenes.find(s=>s.v===result[spot].v&&s.f===result[spot].f),kind:'scene'}
  else{
   const i=result.findIndex(c=>!c.ensure&&c.kind!=='pick')
   const fresh=scenes.filter(s=>!result.some(c=>c.v===s.v))
   if(i>=0&&fresh.length)result[i]={...pick(fresh),kind:'scene'}
  }
 }
 // Preserve every lesson target when short sets or a scene replaced a focus question.
 const reserved=new Set()
 for(const f of l.forms){
  let i=result.findIndex(c=>c.f===f)
  if(i<0){
   i=result.findIndex((c,j)=>!reserved.has(j)&&!c.scene&&valid(c.v,f))
   if(i>=0)result[i]={...result[i],f,kind:'form'}
  }
  reserved.add(i)
 }
 // When a longer battle cycles through the lesson, use earlier vocabulary
 // for repeats while keeping the requested ending and all required examples.
 const used=new Set(result.filter(c=>c.ensure||c.scene).map(key))
 for(let i=0;i<result.length;i++){
  const c=result[i]
  if(c.ensure||c.scene)continue
  if(used.has(key(c))){
   const choices=vs.filter(v=>valid(v,c.f)&&!used.has(key({v,f:c.f})))
   if(choices.length){
    const v=pick(choices)
    result[i]={...c,v,alt:styleChoices(v,c.f).slice(1)}
   }
  }
  used.add(key(result[i]))
 }
 return result
}
function varyPractice(cards,vs,fs){
 const eligible=new Set(vs.map(v=>v.id))
 return variedDeck(cards,situations.filter(c=>eligible.has(c.v.id)&&fs.includes(c.f)))
}

function availableLines(){return lineCards.filter(c=>c.v.id<250||unlocked())}
function encountered(){
 const ids=new Set(Object.keys(state.cards).map(k=>+k.split('/')[0]))
 return unlockedWords().filter(v=>v.id<(nextId()+1)*10||ids.has(v.id)||['ある','いる','買う','帰る','行く','する','来る'].includes(v.jp))
}
function ensureGroups(cards,vs,fs,eligible=valid){
 const formFor=v=>fs.filter(f=>eligible(v,f))
 const neg=['neg','np'],aRow=[...neg,'must','free','dont','without','pass','cause','forced','made','notMade']
 const te=['te','past','tara','list','ever','after','advice','oops','req','ing','was','may','forbid','prep','try']
 const includes=group=>fs.some(f=>group.includes(f))
 const needed=['する','来る','i']
 if(includes(aRow))needed.push('買う')
 if(includes(neg))needed.push('ある')
 if(includes(te))needed.push('行く')
 needed.push('g','帰る')
 if(includes(neg))needed.push('いる')
 const reserved=[]
 for(const name of needed){
  if(!cards.length)break
  const match=v=>v.jp===name||v.type===name
  if(reserved.some(c=>match(c.v)))continue
  const choices=vs.filter(v=>match(v)&&formFor(v).length)
  if(!choices.length)continue
  const v=pick(choices)
  let i=cards.findIndex(c=>c.v===v)
  if(i<0){
   // Prefer replacing a repeat or an older review over a lesson word.
   i=cards.findIndex((c,j)=>!fs.includes(c.f)||cards.slice(0,j).some(x=>x.v===c.v))
   if(i<0)i=cards.length-1
  }
  const [slot]=cards.splice(i,1)
  const target=name==='ある'?neg:name==='買う'?aRow:name==='行く'?te:[]
  const options=formFor(v)
  const f=target.find(x=>options.includes(x))||(slot.v===v&&options.includes(slot.f)?slot.f:pick(options))
  reserved.push({v,f,ensure:true})
 }
 cards.splice(0,cards.length,...shuffled([...reserved,...cards]))
 return cards
}
function balanced(vs,fs,size,recorded=false){
 const all=recorded?shuffled(recordedCards(vs,fs)):deck(vs,fs)
 if(!all.length)return []
 const pack=all.slice(0,Math.max(size,5))
 const eligible=recorded?(v,f)=>valid(v,f)&&hasClip(forms(v,true)[f],forms(v)[f]):valid
 ensureGroups(pack,vs,fs,eligible)
 // A new player can have fewer verbs than questions. Cycle the words with
 // unused endings before repeating an identical verb and form.
 while(pack.length<size){
  const cycle=[]
  for(const v of shuffled(vs)){
   const available=fs.filter(f=>eligible(v,f)&&!pack.some(c=>c.v===v&&c.f===f))
   if(available.length)cycle.push({v,f:pick(available)})
   if(cycle.length+pack.length===size)break
  }
  if(!cycle.length)break
  pack.push(...cycle)
 }
 return pack
}
