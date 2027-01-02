'use strict'
const $=q=>document.querySelector(q), app=$('#app'),modal=$('#modal'),key='jl.conjugation.1'
const initial=()=>({hunts:{},humanOnly:true,mixed:true,best:{},bests:{},open:{},cards:{},days:{},xp:0,combo:0,pb:0,volume:52,history:[],rate:.9,voice:'',auto:false,reading:true,goal:20})
let state=initial(),saves=true
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{ saves=false }
state.records={20:0,30:0,60:state.pb,120:0,...state.records}
function save(){try{localStorage.setItem(key,JSON.stringify(state));saves=true}catch{saves=false;toast('Storage unavailable. Progress lasts until you close this tab.')}}
let current=()=>lessons.findIndex(l=>(state.best[l.id]||0)<8)
const nextId=()=>current()<0?24:current()
let chapter=Math.floor(nextId()/5),section='home',activeLesson,round=null,toastTimer,recognizer,timer
function esc(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
function toast(msg){const t=$('#toast');clearTimeout(toastTimer);t.textContent=msg;toastTimer=setTimeout(()=>t.textContent='',4700)}
function day(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function streak(){let i=state.days[day()]?0:1,n=0;while(state.days[day(-i)]?.count){i++;n++}return n}
const today=()=>state.days[day()]?.count||0
function dueNow(){
 return Object.entries(state.cards).filter(([,c])=>c.due<=Date.now()).sort((a,b)=>a[1].step-b[1].step||a[1].due-b[1].due).map(([k])=>{const [id,f]=k.split('/');return {v:wordById(id),f}})
}
const done=()=>Object.values(state.best).filter(n=>n>=8).length
const btn=(text,action,cl='btn')=>'<button class="'+cl+'" onclick="'+action+'">'+text+'</button>'
const square=(name,action,label,off=false)=>'<button class="square" title="'+label+'" aria-label="'+label+'" '+(off?'disabled':'')+' onclick="'+action+'">'+icon(name)+'</button>'
const back=(where='home',label='Back to path')=>btn(icon('back',17)+label,"go('"+where+"')",'link')
const track=n=>'<span class="track" role="img" aria-label="Difficulty '+n+' out of 5">'+[1,2,3,4,5].map(i=>'<i class="'+(n>=i?'on':'')+'"></i>').join('')+'</span>'
const two=n=>String(n).padStart(2,'0')
function header(){
 $('header').innerHTML=`<div class="navIn">
 <button class="brand" onclick="go('home')">${pixel('fox',43)}<span>Katsuyō<small>活用</small></span></button>
 <nav aria-label="Main">${[['home','path','Journey'],['practice','practice','Practice'],['grammar','review','Grammar'],['verbs','library','Verbs'],['adjectives','leaf','Adjectives'],['stats','stats','Stats']].map(([id,ic,name])=>btn(icon(ic,18)+name,"go('"+id+"')",section===id?'active':'')).join('')}</nav>
 <div class="actions"><button class="pill" title="Daily streak" onclick="go('stats')">${pixel('flame',19)}${streak()}</button><button class="pill" onclick="go('stats')">${pixel('star',21)}Lv. ${level()}</button>${square('settings','settings()','Settings')}</div></div>`
}
function page(html){header();app.innerHTML=html;scrollTo(0,0);drawGarden()}
function show(title,html){
 modal.classList.remove("builder")
 modal.innerHTML=`<div class="spread modalHead"><h2>${title}</h2>${square('close','modal.close()','Close')}</div>`+html+'<p class="small accent mt8" id="modalNote" role="status"></p>'
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function notice(msg){if(modal.open)$('#modalNote').textContent=msg;else toast(msg)}
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
function settings(){
 show('Settings',`<div class="stack"><div class="flex wrap"><button type="button" class="chip" data-offline onclick="offlineInfo()">${offlineMessage}</button>${installLink()}</div><div class="tip"><b>Japanese playback</b><label class="flex mt8"><input type="checkbox" ${state.humanOnly?'checked':''} onchange="state.humanOnly=this.checked;save();settings()">Human recordings only</label><small class="mt8">${Object.keys(recordings).length} clips. Other words show the reading and offer a reference when available. Device voices vary and may use AI.</small></div>
 ${state.humanOnly?'':`<label>Fallback voice<select id="deviceVoice" onchange="state.voice=this.value;save()">${voiceChoices()}</select></label>`}
 <div class="flex"><label class="grow">Speed<select onchange="state.rate=+this.value;save()">${[.65,.8,.9,1,1.15].map(n=>'<option value="'+n+'" '+(n===state.rate?'selected':'')+'>'+n+'×</option>').join('')}</select></label>${btn(icon('speak')+'Recording',"say('くすりをのみます',false,undefined,'薬を飲みます',true)")}${state.humanOnly?'':btn('Try voice',"say('くすりをのみます',false,undefined,'薬を飲みます',false,true)")}</div>
 <label class="flex"><input type="checkbox" ${state.mixed?'checked':''} onchange="state.mixed=this.checked;save()">Mix question types in battles and adjective practice</label>
 <label class="flex"><input type="checkbox" ${state.kana!==false?'checked':''} onchange="state.kana=this.checked;save()">Convert romaji to hiragana as I type</label>
 <label class="flex"><input type="checkbox" ${state.voiceSubmit?'checked':''} onchange="state.voiceSubmit=this.checked;save()">Submit final mic transcript automatically</label>
 ${btn('Recordings & credits','audioCredits()')}
 <label class="flex"><input type="checkbox" ${state.auto?'checked':''} onchange="state.auto=this.checked;save()">Read answers aloud</label>
 <label class="flex"><input type="checkbox" ${state.reading?'checked':''} onchange="state.reading=this.checked;save()">Show readings on new prompts</label>
 <div class="effectSetting"><label for="volume">Sound effects</label><div class="flex"><input type="range" min="0" max="100" step="1" value="${state.volume}" id="volume" oninput="$('#gain').textContent=this.value+'%';hush()" onchange="setVolume(this.value);this.parentElement.querySelector('button').textContent=state.volume?'Mute':'Unmute'"><b id="gain">${state.volume}%</b>${btn(state.volume?'Mute':'Unmute','setVolume(state.volume?0:52);settings()','chip')}</div></div>
 <label>Daily question goal<select onchange="state.goal=+this.value;save();if(!round&&section==='home'&&!activeLesson)home()">${[10,20,30,50].map(n=>'<option '+(n===state.goal?'selected':'')+'>'+n+'</option>').join('')}</select></label>
 <p class="small">Tap the mic or press Alt+M. You can edit the transcript unless Submit speech is checked. Your device may use a network speech service. This game stores progress in this browser and does not save recordings.</p>
 <p class="small">Speed bonus · Earn 10 XP for a correct answer, plus 5 within five seconds or 2 within ten. A combo of three or more adds another 5. Each level takes 250 XP.</p><p class="small">Use full standard forms. Use an apostrophe to separate ん as in <b>hon’yaku</b>. Type long vowels as in <b>ikou</b> and small っ as a double consonant, as in <b>itta</b>.</p></div>`)
}
function go(where,force=false){
 if(round&&!force){show('Leave this round?',`<p>${round.endless?'Finish now to record your run.':'Answered questions stay in your stats. Finish the round to earn a result.'}</p><div class="flex mt">${btn('Keep playing','modal.close()')}${round.endless?btn('Finish run','finish()','btn primary'):btn('Leave round',"go('"+where+"',true)",'btn primary')}</div>`);return}
 stopVoice();clearInterval(timer);round=null;activeLesson=null;section=where;modal.close()
 if(where==='home'){chapter=Math.floor(nextId()/5);home()}
 if(where==='practice')practice()
 if(where==='verbs')verbBook()
 if(where==='adjectives')adjectiveBook()
 if(where==='grammar')grammarRoom()
 if(where==='stats')stats()
}
const modes={
 free:['sword','Free battle','Set a length or go endless','#ffead6'],
 scene:['chat','Scenarios','Complete a conversation','#d9f4e8'],
 adj:['rice','Adjectives','い and な · 16 patterns','#ffe5f1'],
 sprint:['bolt','Sprint','Pick verbs, forms & time','#fff0bc'],
 translate:['translate','Translation','Japanese ↔ English','#d9f4e8'],
 listen:['listen','Listening','Recorded voices · endless play','#ece5ff'],
 review:['scroll','Review','Spaced recall','#ffe1d2']
}
function modeRows(skipSprint=false){
 return Object.entries(modes).filter(([k])=>skipSprint?k!=='sprint':!['adj','translate','review'].includes(k)).map(([k,[sprite,name,desc,col]])=>`<button class="mode" onclick="configure('${k}')"><span class="modeIcon" style="background:${col}">${pixel(sprite,30)}</span><span class="grow">${name}<small>${k==='review'&&dueNow().length?dueNow().length+' due now':desc}</small></span>${icon('right',19)}</button>`).join('')
}
function home(){
 const i=nextId(),l=lessons[i],n=today(),due=dueNow().length
 page(`<section class="hero ${state.byNight?'night':''}">
 ${Array.from({length:13},(_,j)=>'<i class="petal" style="left:'+(48+j*4)+'%;top:0;animation-delay:-'+((j*7.37)%11)+'s"></i>').join('')}
 <div><div class="eyebrow">${pixel('sword',20)} Lesson ${two(i+1)} / 25</div>
 <h1>${l.title}</h1>
 <p>${i===0?'Learn to speak politely with 10 everyday verbs.':chapters[Math.floor(i/5)]+' · 10 new verbs'}</p>
 ${btn((current()<0?'Replay lesson':state.open[i]?'Continue lesson':'Start lesson')+' '+icon('next'),"lesson("+i+")",'btn primary')}</div>
 <button class="foxSpot" title="Pet the fox" aria-label="Pet the fox" onclick="pet(this)"></button>
 <button class="skyToggle" title="Change scenery" aria-label="Change scenery" onclick="state.byNight=!state.byNight;save();cue('magic');home()">${pixel(state.byNight?'flame':'star',16)} ${state.byNight?'Sunset':'Night'}</button>
 </section>
 ${rankStrip()}${trailTools()}<div class="dashboard"><section><div class="spread sectionHead"><h2>Learning path</h2><small>${done()} / 25 cleared</small></div>
 <div id="trail" class="box"></div></section>
 <aside><div class="spread sectionHead"><h2>Quick play</h2>${due?btn(due+' due',"configure('review')",'link accent'):btn('All modes '+icon('next',16),"go('practice')",'link')}</div>
 <div class="box">${modeRows()}</div>
 </aside></div>
 <div class="packPair">${ticket()}<button class="ticket garden" onclick="go('adjectives')"><span>${pixel('star',18)} Pack 3 · Open</span><b>Adjective garden</b><span>40 words · 16 patterns ${icon('next',16)}</span></button></div>
 <footer class="spread wrap">${installLink()}<a href="https://jack-luo.com/projects/#work/conjugation">About this project</a>${btn('Voices & sources','audioCredits()','link')}<button type="button" class="link" id="offlineState" onclick="offlineInfo()">${offlineMessage}</button><span>${saves?'Progress saved on this browser':'Storage unavailable'}</span></footer>`)
 trail()
}
function trail(){
 $('#trail').innerHTML=`<div class="chapter"><div class="flex"><span class="tag">Chapter ${chapter+1}</span><strong>${chapters[chapter]}</strong></div><div class="flex gap6">${square('left','chapter--;trail()','Previous chapter',chapter===0)}${square('right','chapter++;trail()','Next chapter',chapter===4)}</div></div>`+
 lessons.slice(chapter*5,chapter*5+5).map(({id,title,level})=>{
 const win=state.best[id]>=8,locked=id>nextId(),cl=win?'complete':locked?'':'current'
 return `<button class="lessonRow ${cl}" onclick="lesson(${id})" ${locked?'disabled':''}>
 <span class="node">${win?icon('check'):locked?two(id+1):pixel('fox',31)}</span>
 <span class="grow">${title}<small>${win?'Best '+Math.round(state.best[id]*10)+'%':locked?'Clear lesson '+two(id)+' to unlock':state.open[id]?'Battle ready':'Lesson '+two(id+1)+' · 10 verbs'}</small></span>${track(level)}
 ${locked?pixel('lock',15):win?icon('right'):'<span class="play">'+icon('play',16)+'</span>'}</button>`
 }).join('')
}
function practice(){
 page(`<div class="narrow"><div class="spread wrap"><h1>Practice</h1>${btn('My stats '+icon('next',16),"go('stats')",'link')}</div><section class="hero festival sprintHero mb">
 <div><div class="eyebrow">${pixel('bolt',19)} Sprint · 20 / 30 / 60 / 120 s</div><h1>Beat the clock</h1><p>Pick your verbs and forms. Score one point for each correct answer.</p>
 <div class="flex wrap">${btn('Set up sprint '+icon('next',17),"sprintSetup()",'btn primary')}${state.sprint?btn('Replay '+state.sprint.seconds+'s','replaySprint()','btn again'):''}</div></div></section>
 ${trailTools()}<div class="box mt">${modeRows(true)}</div></div>`)
}
function extraChart(l){
 if([0,2,10,11,13,16,19,20].includes(l.id))return '<details><summary>Godan sound chart</summary>'+['Dictionary','a row','i row','e row','o row'].map((a,i)=>'<div class="spread line"><small>'+a+'</small><span class="jp">'+rows[i]+'</span></div>').join('')+'</details>'
 if([3,6].includes(l.id))return '<div class="tip">'+['う・つ・る → って / った','む・ぶ・ぬ → んで / んだ','く → いて / いた　　 ぐ → いで / いだ','す → して / した'].join('<br>')+'</div>'
 return ''
}
function lesson(id){
 if(id>nextId())return
 section='home';activeLesson=lessons[id];const l=activeLesson,[title,url]=books[l.book]
 const warm=l.examples[0],f=l.forms[0]
 page(`<div class="narrow"><div class="spread topline">${back()}<div class="flex small">Difficulty ${l.level}/5 ${track(l.level)}</div></div>
 <article class="box lessonBody column"><div><div class="eyebrow">Lesson ${two(id+1)} · ${chapters[Math.floor(id/5)]}</div>
 <h1>${l.title}</h1><p>${l.intro}</p></div>
 ${verbGuide(l)}
 <div class="tip" id="warm">${state.open[id]?ready(id):`<h3>Try one</h3><p class="mb"><b>${warm.jp}</b> (${warm.kana}) → ${labels[f]}</p>${entry('warmUp()','Unlock battle')}<div id="hint" class="mt8 small" role="status"></div>`}</div>
 <div class="spread wrap small"><a href="${url}" target="_blank" rel="noopener">Further reading · ${title}</a><span>Battle pass mark · 80%</span></div></article></div>`)
}
function ready(id){return roundSize(true,id)+'<div class="flex mt8">'+foe(id%9,47)+'<div class="grow"><b>Battle unlocked</b></div>'+btn('Battle '+icon('next',17),'startBattle('+id+')','btn primary')+'</div>'}
function warmUp(){
 const {id,forms:fs,examples}=activeLesson,v=examples[0]
 if(!matches(answerText(),v,fs[0])){$('#hint').textContent='Try '+forms(v,true)[fs[0]]+' ('+romaji(forms(v,true)[fs[0]])+'). Type it once to remember.';$('#response').select();return}
 state.open[id]=true;save();cue("chirp");stopVoice();$('#warm').innerHTML=ready(id);$('#warm .primary').focus()
}
function verbDetail(id){
 if(id>=250&&!unlocked())return openPack()
 const v=verbs[id],kan=forms(v,true),jp=forms(v)
 show(v.jp,`<div class="spread mb"><div>${v.kana} · ${romaji(v.kana)}<br>${v.en} · ${names[v.type]}</div>${audioBtn(v.kana,v.jp)}</div>${btn('Practice this verb',"configure('free',"+id+")",'btn wide primary')}<a class="source" href="https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/search/index/word:${encodeURIComponent(v.jp)}" target="_blank" rel="noopener">Compare pitch & audio · OJAD ↗</a>${allForms.filter(f=>valid(v,f)).map(f=>`<div class="line flex"><div class="grow"><small>${labels[f]} · ${gloss(v,f)}</small><b class="jp">${jp[f]}</b><div class="reading">${kan[f]}</div></div>${audioBtn(kan[f],jp[f],v.jp)}</div>`).join('')}`)
}
