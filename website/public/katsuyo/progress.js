'use strict'
const themes=['Home life','Cooking','Getting around','Shopping & money','Conversation','Feelings','Studying','Work','Technology','At the festival']
const searchVerb=(v,q)=>!q||[v.jp,v.kana,v.en,romaji(v.kana)].some(s=>clean(s).includes(clean(q)))
const themeIndex=v=>Math.floor((v.id-250)/15)
function progress(){
 const seen=new Set(),known=new Set(),retained=new Set(),patterns=new Set()
 let hits=0,count=0,pairs=0,held=0
 const byForm=Object.fromEntries(allForms.map(f=>[f,{f,n:0,r:0,known:0,retained:0}]))
 for(const [k,c] of Object.entries(state.cards)){
  const [id,f]=k.split('/'),x=byForm[f]
  if(!x||!verbs[+id])continue
  seen.add(+id);hits+=c.correct;count+=c.total
  x.r+=c.correct;x.n+=c.total
  if(c.correct){known.add(+id);patterns.add(f);pairs++;x.known++}
  if(c.retained){retained.add(+id);held++;x.retained++}
 }
 return {seen,known,retained,hits,count,pairs,held,patterns,byForm}
}
const unlocked=()=>!!state.festival
function checkFestival(){
 if(unlocked())return false
 const p=progress()
 if(p.hits<100||p.known.size<50)return false
 state.festival=true
 return true
}
if(checkFestival())save()
function remember(v,f,ok,mode){
 const key=v.id+'/'+f,c=state.cards[key],now=Date.now()
 const production=!['translate','listen'].includes(mode)
 const due=c?.step>0&&now>=c.due
 const card=state.cards[key]=schedule(c,ok,now)
 if(!ok){card.retained=false;delete card.firstProduction}
 else if(production){
  if(due&&card.firstProduction!=null&&now-card.firstProduction>=86400000)card.retained=true
  card.firstProduction??=now
 }
}
const meter=(a,b)=>'<div class="bar"><i style="width:'+Math.min(100,a/b*100)+'%"></i></div>'
function ticket(){
 const p=progress()
 return `<button class="ticket" onclick="openPack()"><span>${pixel(unlocked()?'star':'lock',18)} Pack 2 · ${unlocked()?'Unlocked':'150 new verbs'}</span><b>Lantern Festival</b>
 <span>${unlocked()?'Explore ten themed sets':Math.min(100,p.hits)+'/100 correct · '+Math.min(50,p.known.size)+'/50 verbs'} ${icon('next',16)}</span></button>`
}
function openPack(){section='verbs';verbBook(1)}
function packHero(p){
 const open=unlocked()
 return `<section class="hero festival"><div><div class="eyebrow">${pixel(open?'star':'lock',20)} Pack 2 · ${open?'Unlocked':'Locked'}</div><h1>Lantern Festival</h1>
 <p>150 more verbs in 10 themed sets.</p>
 ${open?btn('Sprint with Pack 2 '+icon('next',16),'sprintSetup(verbs.slice(250).map(v=>v.id),pathForms())','btn primary'):
 '<div class="requirements">'+[[p.hits,100,'correct answers'],[p.known.size,50,'different verbs correct']].map(([a,b,label])=>'<div><b>'+Math.min(a,b)+' / '+b+'</b> '+label+meter(a,b)+'</div>').join('')+'</div>'+btn('Practice new verbs '+icon('next',16),'explore(0)','btn primary')}</div></section>`
}
function explore(pack=0){
 const known=progress().known
 const vs=unlockedWords().filter(v=>+(v.id>=250)===pack&&!known.has(v.id))
 const cards=deck(vs,pathForms()).slice(0,10)
 if(cards.length)begin('free',cards)
 else configure('free')
}
let bookPack=0
function verbBook(pack=0){
 bookPack=pack
 const p=progress()
 page(`<div class="bookTop spread wrap"><h1>Verb book</h1><div class="tabs">
 <button aria-pressed="${!pack}" onclick="verbBook()">Pack 1 · Everyday</button>
 <button aria-pressed="${!!pack}" onclick="openPack()">${pixel(unlocked()?'star':'lock',15)} Pack 2 · Festival</button></div></div>
 ${pack?packHero(p):ticket()}
 ${!pack||unlocked()?`<div class="spread wrap mt"><h2>${pack?'Festival sets':'Everyday verbs'}</h2><small id="bookCount"></small></div>
 <div class="flex mt mb bookFilter"><input id="find" placeholder="Japanese, romaji or English" aria-label="Search verbs" oninput="words()">
 <select aria-label="Verb group" id="group" onchange="words()"><option value="">All groups</option><option value="g">Godan</option><option value="i">Ichidan</option><option value="sk">Irregular</option></select>
 ${pack?'<select id="theme" aria-label="Verb set" onchange="words()"><option value="">All sets</option>'+themes.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select>':''}
 <button id="sprintShown" class="btn" onclick="sprintSetup(bookMatches().map(v=>v.id),pathForms())">${pixel('bolt',18)} Sprint</button></div><div id="words" class="wordgrid"></div>`:
 '<h2 class="mt mb">Inside Pack 2</h2><div class="wordgrid">'+themes.map((t,i)=>'<div class="box lockedSet"><span class="setImage">'+pixel(['house','rice','train','coin','chat','heart','scroll','case','device','lantern'][i],32)+'</span><span class="tag">'+two(i+1)+'</span><b>'+t+'</b><small>15 verbs</small></div>').join('')+'</div>'}`)
 if($('#words'))words()
}
function bookMatches(){
 const q=$('#find').value,gr=$('#group').value,t=$('#theme')?.value
 return unlockedWords().filter(v=>+(v.id>=250)===bookPack&&(!gr||gr.includes(v.type))&&(!t||themeIndex(v)===+t)&&searchVerb(v,q))
}
function words(){
 const vs=bookMatches(),p=progress()
 $('#sprintShown').disabled=!vs.length
 $('#bookCount').textContent=vs.length+' shown · '+vs.filter(v=>p.known.has(v.id)).length+' correct at least once'
 $('#words').innerHTML=vs.map(v=>`<button class="box word" onclick="verbDetail(${v.id})"><div class="spread"><span class="jp">${v.jp}</span>${p.retained.has(v.id)?pixel('star',18):p.known.has(v.id)?icon('check',18):'<span class="tag">'+(bookPack?themes[themeIndex(v)]:two(Math.floor(v.id/10)+1))+'</span>'}</div><div class="reading">${v.kana}</div><small>${v.en} · ${names[v.type]}</small></button>`).join('')||'<p>No matching verbs.</p>'
}
function drillForm(f){
 const vs=unlockedWords().filter(v=>valid(v,f))
 const missed=vs.filter(v=>{const c=state.cards[v.id+'/'+f];return c&&c.total>c.correct})
 sprintSetup((missed.length?missed:vs).map(v=>v.id),[f])
}
function learningStats(p){
 const count=(arr,set)=>arr.filter(v=>set.has(v.id)).length
 const coverage=(name,arr,act,locked=false)=>{
  const n=count(arr,p.known),held=count(arr,p.retained)
  return `<div class="line flex"><div class="grow"><div class="spread"><b>${name}</b><b>${n} / ${arr.length}</b></div>${meter(n,arr.length)}<small>${arr.length-n} left · ${held} retained</small></div><button class="square" aria-label="${locked?'View unlock requirements':'Sprint with '+name}" onclick="${act}">${pixel(locked?'lock':'bolt',18)}</button></div>`
 }
 return `<div class="overview"><div class="spread"><div><div class="eyebrow">Verb progress</div><h1>${p.known.size} <span>/ 400</span></h1></div>
 ${foxArt('happy')}</div>
 ${meter(p.known.size,400)}
 <div class="spread wrap mt8"><b>${400-p.known.size} left to get right</b><span>${400-p.seen.size} unseen</span></div>
 <div class="totals">${[[p.seen.size,'Tried'],[p.known.size,'Got right'],[p.retained.size,'Retained'],[p.patterns.size+'/'+allForms.length,'Forms correct']].map(([n,l])=>'<div><strong>'+n+'</strong>'+l+'</div>').join('')}</div></div>
 <div class="box pad coverage"><h2>Verb packs</h2>
 ${coverage('Everyday',verbs.slice(0,250),'sprintSetup(verbs.slice(0,250).map(v=>v.id),pathForms())')}
 ${coverage('Lantern Festival',verbs.slice(250),unlocked()?'sprintSetup(verbs.slice(250).map(v=>v.id),pathForms())':'openPack()',!unlocked())}
 <p class="small mt8">${p.pairs} verb and form pairs correct at least once · ${p.held} retained</p>
 <details><summary>How progress works</summary><p class="small mt8">One correct form in any mode counts a verb once. Retained means you produced the same form correctly when due, at least a day after producing it before. A miss resets that pair’s retention. Earlier saves count toward coverage and pack unlocks. Retention tracking starts with this update.</p></details>
 ${p.known.size<unlockedWords().length?btn('Practice new verbs '+icon('next',17),'explore('+(count(verbs.slice(0,250),p.known)<250?0:1)+')','btn primary mt'):btn('Open verb book',"go('verbs')",'btn mt')}
 <details><summary>Progress by chapter</summary>${chapters.map((name,i)=>coverage(name,verbs.slice(i*50,i*50+50),'chapterSprint('+i+')')).join('')}</details></div>`
}
function chapterSprint(i){sprintSetup(verbs.slice(i*50,i*50+50).map(v=>v.id),lessons.slice(i*5,i*5+5).flatMap(l=>l.forms))}
function formStats(p){
 const sorted=Object.values(p.byForm).sort((a,b)=>(a.n?a.r/a.n:2)-(b.n?b.r/b.n:2))
 const row=x=>{
  const possible=verbs.filter(v=>valid(v,x.f)).length
  return `<div class="spread line"><div><b>${labels[x.f]}</b><small>${x.n?pct(x.r,x.n)+' accuracy · '+x.r+'/'+x.n:'Untried'} · ${possible-x.known} left</small></div><button class="chip" onclick="drillForm('${x.f}')">${pixel('bolt',14)} Drill</button></div>`
 }
 return `<div class="box pad"><div class="spread"><h2>Forms to practice</h2>${btn(dueNow().length+' due',"configure('review')",'btn subtle')}</div>
 <p class="small mt8 mb">Lowest accuracy first. Each drill selects verbs you’ve missed, or all available verbs if you have no misses.</p>${sorted.slice(0,4).map(row).join('')}
 <details><summary>See the other ${sorted.length-4} forms</summary>${sorted.slice(4).map(row).join('')}</details></div>`
}

