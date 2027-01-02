'use strict'
const modeTitle=m=>m==='study'?'Study drill':m==='battle'?'Lesson battle':m==='free'?'Free battle':m==='produce'?'English → Japanese':modes[m][1]
function begin(mode,cards,id=null,refill=null,seconds=60,options={}){
 modal.close();activeLesson=null;stopVoice();clearInterval(timer)
 const sprint=mode==='sprint'
 if(mode!=='listen')cue('swish',1.22)
 section=mode==='battle' ?'home':'practice'
 round={...options,foeSeed:id??Math.floor(Math.random()*90),wins:[],damage:0,xp:0,level:level(),mode,cards,id,refill,sprint,results:[],right:0,combo:0,max:0,started:Date.now(),seconds,until:Date.now()+seconds*1000}
 page(`<div class="smallWrap"><div class="spread topline">${back(section,'End round')}<b>${mode==='study'?studySections[options.studyId].short:modeTitle(mode)}${id!==null?' '+two(id+1):''}</b><span id="counter" class="pill"></span></div>
 <div class="box round ${sprint?'racing':''}"><div class="spread"><b id="score"></b><span id="combo" class="pill"></span></div>
 <div id="pips" class="pips"></div>
 <div class="timeRow"><div class="runway"><i></i></div><b id="timeLeft">20s</b></div>
 <div class="scene ${sprint||cards[0].v.id>=250?'night':''} duel ${mode==='adj'?'grove':''}"><div id="health"></div><div id="player" class="actor">${foxArt()}</div><div class="actor enemy" id="enemy">${foe(id??nextId(),72)}</div></div>
 <div id="question"></div><div id="feedback" aria-live="polite"></div></div></div>`)
 ask()
 timer=setInterval(tick,80)
}
function displayScore(){
 const {results,right,combo,sprint,cards}=round
 $('#score').textContent=right+' correct'
 showCombat(round)
 $('#counter').textContent=sprint?Math.max(0,Math.ceil((round.until-Date.now())/1000))+'s total':round.endless?'Wave '+Math.ceil((results.length+(round.scored?0:1))/5)+' · ♥ '+lives(round):Math.min(cards.length,results.length+1)+' / '+cards.length
 $('#pips').innerHTML=Array.from({length:sprint||round.endless?10:cards.length},(_,i)=>{const a=(sprint||round.endless?results.slice(-10):results)[i];return '<i class="'+(a?a.ok?'hit':'miss':'')+'"></i>'}).join('')
}
function choices(v,f){
 const chosen=gloss(v,f)
 const options=shuffled(allForms.filter(a=>valid(v,a)&&forms(v,true)[a]!==forms(v,true)[f]&&!(['tara','ba'].includes(f)&&['tara','ba'].includes(a)))).map(a=>gloss(v,a))
 let other=[...new Set(options.filter(x=>x!==chosen))].slice(0,3)
 return shuffled([chosen,...other])
}
function ask(){
 stopVoice()
 const r=round,n=r.results.length
 if(complete(r)||(r.sprint&&Date.now()>=r.until)){finish();return}
 if(n>=r.cards.length)r.cards.push(...r.refill())
 if(n>0&&scrollY>0)window.scrollTo(0,0)
 $('#player .face').innerHTML=pixel('fox',54)
 r.q=r.cards[n];r.scored=false;r.spoken=null;r.replays=0;r.audioFail=false;r.startedQuestion=Date.now()
 r.limit=r.endless?Math.max(3,21-wave(r)):20
 r.deadline=r.startedQuestion+r.limit*1000;r.tickSound=null
 startWave(r);r.choices=null
 const {v,f}=r.q,kan=forms(v,true)[f],jp=forms(v)[f]
 let prompt=''
 if(v.study)prompt=studyPrompt(r)
 else if(r.q.scene){
  const s=r.q.scene
  prompt=`<div class="conversation"><div><b lang="ja">${s.question}</b><small>${s.en}</small></div><p lang="ja">${s.reply.replace('＿','<mark>　？　</mark>')}</p></div><b>${s.cue}</b><div class="reading mt8">Use ${v.jp} ${state.reading&&v.jp!==v.kana?' · '+v.kana:''} · ${v.en}</div>`
 }else if(r.mode==='listen'){
  prompt=`<b>${r.q.line?'Catch the last verb':r.change?'Change the verb you hear':'What did you hear?'}</b>${r.q.line?'<small>'+r.q.line.en+' · Give the final verb as spoken.</small>':r.change?'<br><span class="tag">'+labels[f]+'</span><small class="mt8">'+v.en+' · '+names[v.type]+'</small>':''}<div class="center">${btn(icon('speak',24)+' Play again','hear()','listen')}${btn('Slow','hear(true)','link')}</div><small id="audioNote">Type the whole Japanese form.</small>`
 }else if(r.q.kind&&r.q.kind!=='form'){
  prompt=mixedPrompt(r)
 }else if(r.mode==='translate'){
  prompt=`<small>Choose the closest English meaning.</small><div class="center"><h2 class="target jp" style="margin-inline:0">${jp}</h2>${audioBtn(kan,jp)}</div>${state.reading?'<div class="reading">'+kan+'</div>':''}`
  r.options=choices(v,f)
 }else if(r.mode==='produce'){
  prompt=`<small>Say this in Japanese</small><h2 class="target">${gloss(v,f)}</h2><div class="reading">Use ${v.jp} · ${labels[f]}</div>`
 }else{
  prompt=`<div class="center"><h2 class="target jp" style="margin-inline:0">${v.jp}</h2>${audioBtn(v.kana,v.jp)}</div><div class="reading">${state.reading&&v.jp!==v.kana?v.kana+' · ':''}${v.en} · ${names[v.type]}</div><span class="tag">${labels[f]}</span>`
 }
 $('#question').innerHTML='<div class="prompt">'+prompt+'</div>'
 $('#feedback').innerHTML=v.study?studyInput(r):r.choices?optionButtons(r):r.mode==='translate'?'<div class="answers">'+r.options.map((o,i)=>btn(o,'grade('+i+')','answer')).join('')+'</div>':entry('grade()')+'<div class="center mt8">'+btn('Show answer','grade(-1)','link')+'</div>'
 displayScore();tick()
 if(round===r&&r.mode==='listen')hear(false,true)
 if(!r.choices&&(matchMedia('(pointer:fine)').matches||r.sprint))$('#response')?.focus({preventScroll:true})
}
function hear(slow=false,first=false){
 if(!round||round.scored)return
 const r=round,{v,f}=r.q,q=r.q
 if(!first){
  r.replays++
  if(r.audioFail){r.audioFail=false;r.startedQuestion=Date.now();r.deadline=r.startedQuestion+r.limit*1000}
 }
 const w=q.line?.w||(r.change?v.jp:forms(v)[f])
 $('#audioNote').textContent='Recorded speaker · Give the full Japanese form.'
 say(q.line?.k||(r.change?v.kana:forms(v,true)[f]),slow,()=>{
  if(round!==r||r.scored||r.q!==q)return
  r.audioFail=true;$('#timeLeft').textContent='Ⅱ'
  $('#audioNote').innerHTML='Audio unavailable. The clock is paused. Try Recordings only.'+btn('Switch to typing practice',"go('practice',true);configure('free')",'btn wide mt8')
 },w,r.source==='only',r.source==='device',r.source==='auto')
}
function record(v,f,ok,ms){
 remember(v,f,ok,round.picked?'translate':round.change?'produce':round.mode)
 if(ok&&checkFestival()){round.newPack=true;toast('Lantern Festival unlocked! Find 150 new verbs in the verb book.')}
 let d=state.days[day()]??={count:0,right:0}
 d.count++;d.right+=+ok
 const r=round
 r.combo=ok?r.combo+1:0;r.max=Math.max(r.combo,r.max);state.combo=Math.max(state.combo,r.max)
 r.gain=ok?10+(r.combo>=3?5:0)+(ms<=5000?5:ms<=10000?2:0):0
 r.gain+=strike(r,ok)
 if(ok){r.right++;state.xp+=r.gain;r.xp+=r.gain}
 r.results.push({id:v.id,f,ok,ms,replays:r.replays,scene:r.q.scene?.id,line:r.q.line?.i,damage:r.hit.damage})
 save()
}
function grade(i,expired=false){
 const r=round
 if(!r||r.scored)return
 if(r.sprint&&Date.now()>=r.until){finish();return}
 if(r.mode==='listen'&&r.audioFail){notice('Switch to typing practice or enable Japanese audio. This item will not be scored.');return}
 expired=expired||Date.now()>=r.deadline
 const {v,f}=r.q,skip=expired||i===-1
 r.picked=!skip&&i!=null
 const answer=skip?'':r.mode==='translate'?r.options[i]:r.picked?(v.study?r.options[i]:forms(v)[r.choices[i]]):answerText()
 if(!skip&&!answer)return
 stopVoice();r.scored=true
 const ok=!skip&&(v.study?studyMatch(v,answer,r.spoken===answer):r.q.line&&[r.q.line.k,r.q.line.w].map(clean).includes(clean(answer))?true:r.mode==='translate'?answer===gloss(v,f):matches(answer,v,f,r.mode==='listen'||r.spoken===answer))
 const kana=forms(v,true)[f],jp=forms(v)[f],ms=skip?r.limit*1000:Math.max(0,Date.now()-r.startedQuestion)
 record(v,f,ok,ms)
 reactFox(r,ok)
 if(motion()&&$('.scene').animate){
  const scene=$('.scene'),w=scene.offsetWidth,shot=document.createElement('span')
  shot.className='shot';shot.innerHTML=pixel(ok?'star':'bolt',24);scene.append(shot)
  const from=ok?0.17:0.80,to=ok?0.80:0.17
  shot.animate([{transform:'translateX('+w*from+'px) rotate(0deg)'},{transform:'translateX('+w*to+'px) rotate(300deg)'}],{duration:270,easing:'ease-in'}).onfinish=()=>shot.remove()
 }
 const hit=$(ok?'#enemy':'#player');hit.classList.remove('hurt');void hit.offsetWidth;hit.classList.add('hurt')
 const other=!v.study&&!ok&&!skip&&r.mode!=='translate'&&(v.adj?adjForms:allForms).find(x=>valid(v,x)&&matches(answer,v,x))
 const ambiguity=v.type==='i'&&['can','pass'].includes(f)&&v.pp?'Context also allows “'+gloss(v,f==='can'?'pass':'can')+'.”':''
 const turn=r.results.length;const done=complete(r)
 $('#feedback').innerHTML=`<div class="${ok?'good':'bad'}">
 <div class="spread"><b>${ok?'+'+r.gain+' XP · '+(ms/1000).toFixed(2)+'s':expired?'Time’s up · Saved for review':skip?'Saved for review':'Try this one again later'}</b>${audioBtn(kana,jp,v.study?'':v.jp)}</div>
 ${ok?'<div class="damageLine">'+r.hit.damage+' damage'+(r.hit.defeated?' · '+r.foe.enemy.name+' defeated · +'+r.hit.extra+' bonus XP included':'')+'</div>':''}
 ${!ok&&!skip?'<div>You entered '+esc(answer)+(other?' ('+labels[other]+')':'')+'</div>':''}
 <div class="jp">${derive(v,f)}</div><div>${kana} · ${romaji(kana)}</div><div>${gloss(v,f)} ${ambiguity}</div>
 ${r.q.line?'<div class="line flex"><div class="grow"><b>'+r.q.line.w+'</b><small>'+r.q.line.en+'</small></div>'+audioBtn(r.q.line.k,r.q.line.w)+'</div>':''}
 ${!r.q.scene&&r.mode==='listen'&&!v.adj?'<a class="source" href="https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/search/index/word:'+encodeURIComponent(v.jp)+'" target="_blank" rel="noopener">Compare other forms in OJAD ↗</a>':''}
 ${r.q.scene?'<div class="sceneWhy"><b>'+r.q.scene.reply.replace('＿',jp)+'</b><br>'+r.q.scene.why+'</div>':''}
 ${v.study?'<div class="sceneWhy">'+v.note+'</div>':!ok&&!r.sprint?'<details class="mt8"><summary>Why this ending?</summary>'+topicFor(f).rule+'</details>':''}</div>
 ${btn((done?'See results':'Next')+icon('next'),"ask()",'btn primary wide mt8 nextBtn')}`
 displayScore();header();$('#timeLeft').textContent=expired?'0s':skip?'—':(ms/1000).toFixed(1)+'s'
 if(state.auto&&!r.sprint&&(!state.humanOnly||hasClip(kana,jp)))say(kana,false,undefined,jp)
 $('.nextBtn').focus({preventScroll:r.sprint})
 if(r.sprint)setTimeout(()=>{if(round===r&&r.scored&&r.results.length===turn)ask()},ok?480:1250)
}
function finish(){
 const r=round;if(!r)return
 clearInterval(timer);stopVoice();round=null;modal.close()
 const n=r.results.length,pass=r.right>=needed(r),prior=state.records[r.seconds]
 if(r.id!==null)state.best[r.id]=Math.max(state.best[r.id]||0,10*r.right/n)
 if(r.sprint){state.records[r.seconds]=Math.max(prior,r.right);state.pb=state.records[60]}
 const badge=speedSummary(r)
 const summary={studyId:r.studyId,phrase:r.phrase,damage:r.damage,wins:r.wins.length,change:r.change,endless:r.endless,xp:r.xp,seconds:r.sprint?r.seconds:null,mode:r.mode,id:r.id,day:day(),n,right:r.right,elapsed:Date.now()-r.started,results:r.results,combo:r.max}
 state.history.unshift(summary);state.history=state.history.slice(0,40);save()
 const title=r.endless?'Run complete':r.sprint?(r.right>prior?'Personal best!':'Time’s up!'):r.id===null?'Round complete':pass?r.id===24?'Mountain conquered!':'Battle won!':'Almost there'
 const message=r.id!==null?pass?r.id===24?'All 25 lessons cleared. Keep your recall sharp with reviews.':'Lesson '+two(r.id+2)+' unlocked.':'You need '+needed(r)+' correct. Review the misses and try again.':r.sprint?r.seconds+'s best · '+state.records[r.seconds]+' correct':r.endless?(lives(r)?'Run saved.':'Three hearts spent. Try to beat your best run.'):'Your review dates are updated.'
 lastSetup=r.refill?{mode:r.mode,refill:r.refill,size:n,options:{studyId:r.studyId,phrase:r.phrase,source:r.source,change:r.change,endless:r.endless,scopeKey:r.scopeKey}}:null
 const errors=r.results.filter(x=>!x.ok)
 page(`<div class="smallWrap"><div class="box pad textCenter"><div class="victory">${foxArt(r.right>0&&(r.id===null||pass)?'happy':'sad')}</div><h1 class="mt8">${title}</h1>
 <div class="score">${r.right} / ${n}</div>${badge}${spoils(r)}<div class="muted">${message}</div>${rankStrip()}
 <div class="center mt wrap">${r.id!==null&&pass&&r.id<24?btn('Next lesson '+icon('next'),'lesson('+(r.id+1)+')','btn primary'):''}
 ${r.id!==null?btn('Retry battle','startBattle('+r.id+','+n+')',pass?'btn':'btn primary'):r.sprint?btn('Race again','replaySprint()','btn primary')+btn('Edit sprint','sprintSetup()'):r.refill?btn('Play again','playAgain()','btn primary')+btn('Change setup',r.mode==='study'?'studySetup('+r.studyId+')':r.phrase?'phraseSetup()':"configure('"+(r.mode==='produce'?'translate':r.mode)+"')"):btn('Practice',"go('practice')",'btn primary')}
 ${btn('Journey',"go('home')")}</div></div>
 ${r.newPack?ticket():''}
 ${errors.length?'<section class="box pad mt"><h2>Missed forms</h2>'+errors.map(a=>{const v=wordById(a.id);return '<div class="spread line"><div><b class="jp">'+derive(v,a.f)+'</b><small>'+forms(v,true)[a.f]+' · '+gloss(v,a.f)+'</small></div>'+audioBtn(forms(v,true)[a.f],forms(v)[a.f])+'</div>'}).join('')+btn('Review misses',"reviewLast()",'btn wide mt')+'</section>':''}
 <div class="box pad mt">${summaryBlock(summary,0)}</div></div>`)
 celebrate(r.right>0&&(r.id===null||pass),r.newPack)
}
let lastSetup
function playAgain(){
 const {mode,refill,size,options}=lastSetup,cards=refill()
 if(!options.endless)while(cards.length<size)cards.push(...refill())
 begin(mode,options.endless?cards:cards.slice(0,size),null,refill,60,options)
}
function reviewLast(){begin('review',state.history[0].results.filter(a=>!a.ok).map(a=>({v:wordById(a.id),f:a.f,scene:situations[a.scene]?.scene})))}
function pct(a,b){return b?Math.round(a/b*100)+'%':'–'}
function report(s){
 const kind={translate:'Recognition',listen:'First-pass audio',review:'Practice only'}[s.mode]||'Production'
 const first=s.results.filter(a=>!a.replays),miss=s.results.filter(x=>!x.ok).map(x=>forms(wordById(x.id))[x.f])
 return [s.day+' · Katsuyō · '+(s.mode==='study'?studySections[s.studyId].short:s.phrase?'Listen in context':modeTitle(s.mode))+(s.change?' · Conjugate':'')+(s.endless?' · Endless':'')+(s.mode==='sprint'?' '+(s.seconds||60)+'s':'')+(s.id!==null?' '+two(s.id+1):''),kind+' · '+s.right+'/'+s.n+' ('+pct(s.right,s.n)+') · '+Math.round(s.elapsed/1000)+'s',s.mode==='listen'?'Without replay '+first.filter(a=>a.ok).length+'/'+first.length+' · Replayed '+(s.n-first.length):'', 'Forms · '+[...new Set(s.results.map(x=>labels[x.f]))].join(', '),miss.length?'Review · '+miss.join(', '):''].filter(Boolean).join('\n')
}
async function copyResult(i){
 const txt=report(state.history[i])
 try{await navigator.clipboard.writeText(txt);notice('Copied. Paste into your study log.')}
 catch{show('Session summary','<textarea readonly>'+esc(txt)+'</textarea>');$('textarea').select()}
}
function summaryBlock(s,i){
 const times=s.results.filter(x=>x.ok).map(x=>x.ms).sort((a,b)=>a-b)
 const m=times.length,median=m?(times[Math.floor((m-1)/2)]+times[Math.floor(m/2)])/2000:0
 return `<div class="spread wrap"><b>${(s.mode==='study'?studySections[s.studyId].short:s.phrase?'Listen in context':modeTitle(s.mode))+(s.change?' · Conjugate':'')+(s.endless?' · Endless':'')+(s.mode==='sprint'?' '+(s.seconds||60)+'s':'')}${s.id!==null?' '+two(s.id+1):''} · ${s.right}/${s.n}</b><small>${s.day}</small></div><div class="small mt8">${pct(s.right,s.n)} accuracy · ${m?median.toFixed(1)+'s median · ':''}${s.combo} best combo${s.damage!=null?' · '+s.damage+' damage':''}${s.xp!=null?" · +"+s.xp+" XP":""}</div>${s.mode==='listen'?'<small>'+esc(report(s).split('\n')[2])+'</small>':''}<div class="mt8">${btn(icon('copy',16)+'Copy study log','copyResult('+i+')','link')}</div>`
}
function stats(){
 const days=Object.values(state.days),total=days.reduce((a,b)=>a+b.count,0),hits=days.reduce((a,b)=>a+b.right,0),due=dueNow().length
 const p=progress()
 const week=Array.from({length:7},(_,i)=>({label:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(day(i-6)+'T12:00:00').getDay()],n:state.days[day(i-6)]?.count||0})),max=Math.max(1,...week.map(d=>d.n))
 page(`<div class="narrow column"><h1>Your stats</h1>${rankStrip()}${recordsPanel()}${learningStats(p)}
 <div class="metrics">${[[streak(),'Day streak'],[pct(hits,total),'Accuracy'],[total,'Answers'],[state.xp,'Total XP'],[hits,'Correct'],[due,'Due now'],[state.combo,'Best combo'],[done()+'/25','Lessons cleared']].map(([n,l])=>'<div class="box metric"><b>'+n+'</b><small>'+l+'</small></div>').join('')}</div>
 <div class="box pad"><div class="spread"><h2>Last seven days</h2><small>Answers</small></div><div class="ticks mt">${week.map(d=>'<div><small>'+d.n+'</small><i style="height:'+(d.n?d.n/max*54:3)+'px"></i><small>'+d.label+'</small></div>').join('')}</div></div>
 <div class="box pad"><div class="spread"><h2>Sprint records</h2>${btn('New sprint','sprintSetup()','chip')}</div><div class="records">${secs.map(t=>'<div><small>'+t+' seconds</small><b>'+state.records[t]+' correct</b></div>').join('')}</div></div>
 ${formStats(p)}
 <div class="box pad"><h2 class="mb">Recent rounds</h2>${state.history.slice(0,10).map((s,i)=>'<div class="log">'+summaryBlock(s,i)+'</div>').join('')||'<p class="small">Finish a round to get a study log.</p>'}</div></div>`)
}
const requested=location.hash.slice(1)
if(requested==='grammar')grammarRoom()
else if(requested==='spirits'){home();collection()}
else if(requested==='phrases'){go('practice');phraseSetup()}
else if(studySections.some(t=>t.slug===requested))studyPage(studySections.findIndex(t=>t.slug===requested))
else if(/^adjective-[1-9]$/.test(requested))adjLesson(+requested.slice(10)-1)
else if(['adjectives','pack-3'].includes(requested))go('adjectives')
else if(requested==='pack-2')openPack()
else if(['practice','verbs','stats'].includes(requested))go(requested)
else if(['sprint','translate','listen','review','free','scene','adj'].includes(requested)){go('practice');configure(requested)}
else if(/^lesson-\d+$/.test(requested)&&+requested.slice(7)>0&&+requested.slice(7)<=25){
 const i=+requested.slice(7)-1
 if(i<=nextId())lesson(i)
 else{go('home');toast('Clear lesson '+two(nextId()+1)+' first. All forms are available in Practice.')}
}else home()
