'use strict'
const modeTitle=m=>m==='battle'?'Lesson battle':m==='free'?'Free battle':m==='produce'?'English → Japanese':modes[m][1]
function configure(mode,vid=-1){
 if(mode==='sprint')return sprintSetup()
 if(vid>=250&&!unlocked())return openPack()
 const due=dueNow()
 if(mode==='review'){
  show('Spaced review',`<div class="stack"><div class="tip"><b>${due.length} due now</b><p class="small">Mistakes return first. Correct recalls are spaced by 1, 3, 7, 14 and 30 days.</p></div>${due.length?btn('Review '+Math.min(due.length,10)+' cards',"begin('review',dueNow().slice(0,10))",'btn primary'):'<p>All caught up. New answers will schedule your next reviews.</p>'+btn('Practice ten verbs',"configure('free')")}</div>`)
  return
 }
 const single=vid>=0?verbs[vid]:null
 const select=`<label>Forms<select id="scope"><option value="path">My lessons so far</option><option value="all" ${single?'selected':''}>All forms</option>${lessons.map(l=>'<option value="'+l.id+'">'+two(l.id+1)+' · '+l.title+'</option>').join('')}</select></label>`
 show(modeTitle(mode),`<div class="stack">${mode==='translate'?'<label>Direction<select id="direction"><option value="translate">Japanese → English · pick a meaning</option><option value="produce">English → Japanese · type or speak</option></select></label>':''}
 ${select}${single?'<div class="tip">'+single.jp+' · '+single.en+'</div>':'<label>Verb pool<select id="pool"><option value="path">Verbs introduced so far</option><option value="all">All '+unlockedWords().length+' verbs</option>'+(unlocked()?'<option value="one">Pack 1 · Everyday</option><option value="two">Pack 2 · Festival</option>':'')+'<option value="g">Godan</option><option value="i">Ichidan</option><option value="sk">Irregular</option></select></label>'}
 <p class="small">${mode==='listen'?'Transcribe ten forms. Try listening once before replaying. This mode needs a Japanese system voice.':'10 questions · No timer. Practice won’t skip lessons.'}</p>
 ${mode==='listen'?btn(icon('speak')+'Test audio',"say('こんにちは')"):''}
 ${btn('Start '+icon('next'),"launch('"+mode+"',"+vid+")",'btn primary')}</div>`)
}
function launch(mode,vid){
 const scope=$('#scope').value, pool=$('#pool')?.value
 const fs=scope==='path'?lessons.slice(0,nextId()+1).flatMap(l=>l.forms):scope==='all'?allForms:lessons[+scope].forms
 const vs=vid>=0?[verbs[vid]]:pool==='path'?verbs.slice(0,(nextId()+1)*10):pool==='all'?unlockedWords():pool==='one'?verbs.slice(0,250):pool==='two'?unlockedWords().slice(250):unlockedWords().filter(v=>pool.includes(v.type))
 mode=$('#direction')?.value||mode
 const refill=()=>vid>=0?shuffled(fs.filter(f=>valid(vs[0],f)).map(f=>({v:vs[0],f}))):deck(vs,fs)
 let cards=refill()
 if(!cards.length){notice('No matching verbs for this form. Try all verbs or another lesson.');return}
 while(cards.length<10)cards.push(...refill())
 begin(mode,cards.slice(0,10),null,refill)
}
function startBattle(id){if(id<=nextId()&&state.open[id])begin('battle',battleDeck(id,dueNow()),id)}
function begin(mode,cards,id=null,refill=null,seconds=60){
 modal.close();activeLesson=null;stopVoice();clearInterval(timer)
 const sprint=mode==='sprint'
 if(mode!=='listen')cue('swish',1.22)
 section=mode==='battle' ?'home':'practice'
 round={mode,cards,id,refill,sprint,results:[],right:0,combo:0,max:0,started:Date.now(),seconds,until:Date.now()+seconds*1000}
 page(`<div class="smallWrap"><div class="spread topline">${back(section,'End round')}<b>${modeTitle(mode)}${id!==null?' '+two(id+1):''}</b><span id="counter" class="pill"></span></div>
 <div class="box round ${sprint?'racing':''}"><div class="spread"><b id="score"></b><span id="combo" class="pill"></span></div>
 <div id="pips" class="pips"></div>
 ${sprint?'<div class="runway"><i></i></div>':''}
 <div class="scene ${sprint||cards[0].v.id>=250?'night':''} ${mode==='battle'?'duel':''}"><div id="health"></div><div id="player" class="actor">${foxArt()}</div><div class="actor enemy" id="enemy">${foe(id??nextId(),72)}</div></div>
 <div id="question"></div><div id="feedback" aria-live="polite"></div></div></div>`)
 ask()
 if(sprint)timer=setInterval(()=>{
  if(!round)return
  const ms=round.until-Date.now()
  if(ms<=0)return finish()
  $('#counter').textContent=Math.ceil(ms/1000)+'s'
  $('.runway i').style.width=ms/(round.seconds*10)+'%'
  $('.round').classList.toggle('urgent',ms<5000)
 },100)
}
function displayScore(){
 const {results,right,combo,sprint,cards}=round
 $('#score').textContent=right+' correct'
 if(round.mode==='battle'){
  const hp=Math.max(0,8-right),hearts=Math.max(0,3-(results.length-right))
  $('#health').innerHTML='<div class="lives" aria-label="'+hearts+' hearts left">'+[0,1,2].map(n=>'<span style="opacity:'+(n<hearts?1:.32)+'">'+pixel('heart',18)+'</span>').join('')+'</div><div class="life"><span>'+hp+' HP</span><div><i style="width:'+hp*12.5+'%"></i></div></div>'
  $('#enemy').classList.toggle('defeated',hp===0)
 }
 $('#combo').innerHTML=pixel('flame',16)+combo+' combo'
 $('#counter').textContent=sprint?Math.max(0,Math.ceil((round.until-Date.now())/1000))+'s':Math.min(cards.length,results.length+1)+' / '+cards.length
 $('#pips').innerHTML=Array.from({length:sprint?10:cards.length},(_,i)=>{const a=(sprint?results.slice(-10):results)[i];return '<i class="'+(a?a.ok?'hit':'miss':'')+'"></i>'}).join('')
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
 if((!r.sprint&&n>=r.cards.length)||(r.sprint&&Date.now()>=r.until)){finish();return}
 if(n>=r.cards.length)r.cards.push(...r.refill())
 if(!r.sprint&&n>0)$('#question').scrollIntoView?.({block:'nearest'})
 $('#player .face').innerHTML=pixel('fox',54)
 r.q=r.cards[n];r.scored=false;r.replays=0;r.audioFail=false;r.startedQuestion=Date.now()
 const {v,f}=r.q,kan=forms(v,true)[f],jp=forms(v)[f]
 let prompt=''
 if(r.mode==='listen'){
  prompt=`<b>What did you hear?</b><div class="center">${btn(icon('speak',24)+' Play again','hear()','listen')}${btn('Slow','hear(true)','link')}</div><small id="audioNote">Type the whole Japanese form.</small>`
 }else if(r.mode==='translate'){
  prompt=`<small>Choose the closest English meaning.</small><div class="center"><h2 class="target jp" style="margin-inline:0">${jp}</h2>${audioBtn(kan)}</div>${state.reading?'<div class="reading">'+kan+'</div>':''}`
  r.options=choices(v,f)
 }else if(r.mode==='produce'){
  prompt=`<small>Say this in Japanese</small><h2 class="target">${gloss(v,f)}</h2><div class="reading">Use ${v.jp} · ${labels[f]}</div>`
 }else{
  prompt=`<div class="center"><h2 class="target jp" style="margin-inline:0">${v.jp}</h2>${audioBtn(v.kana)}</div><div class="reading">${state.reading?v.kana+' · ':''}${v.en} · ${names[v.type]}</div><span class="tag">${labels[f]}</span>`
 }
 $('#question').innerHTML='<div class="prompt">'+prompt+'</div>'
 $('#feedback').innerHTML=r.mode==='translate'?'<div class="answers">'+r.options.map((o,i)=>btn(o,'grade('+i+')','answer')).join('')+'</div>':entry('grade()')+'<div class="center mt8">'+btn('Show answer','grade(-1)','link')+'</div>'
 displayScore()
 if(r.mode==='listen')hear(false,true)
 if(matchMedia('(pointer:fine)').matches||r.sprint)$('#response')?.focus({preventScroll:true})
}
function hear(slow=false,first=false){
 if(!round||round.scored)return
 const r=round,{v,f}=r.q,q=r.q
 if(!first){r.replays++;r.audioFail=false;$('#audioNote').textContent='Type the whole Japanese form.'}
 say(forms(v,true)[f],slow,()=>{
  if(round!==r||r.scored||r.q!==q)return
  r.audioFail=true
  $('#audioNote').innerHTML='No Japanese audio available. Try a Japanese voice in system settings.'+btn('Switch to typing practice',"go('practice',true);configure('free')",'btn wide mt8')
 })
}
function record(v,f,ok,ms){
 remember(v,f,ok,round.mode)
 if(ok&&checkFestival()){round.newPack=true;toast('Lantern Festival unlocked! Find 150 new verbs in the verb book.')}
 let d=state.days[day()]??={count:0,right:0}
 d.count++;d.right+=+ok
 const r=round
 r.combo=ok?r.combo+1:0;r.max=Math.max(r.combo,r.max);state.combo=Math.max(state.combo,r.max)
 if(ok){r.right++;state.xp+=10+(r.combo>=3?5:0)}
 r.results.push({id:v.id,f,ok,ms,replays:r.replays})
 save()
}
function grade(i){
 const r=round
 if(!r||r.scored)return
 if(r.sprint&&Date.now()>=r.until){finish();return}
 if(r.mode==='listen'&&r.audioFail){notice('Switch to typing practice or enable Japanese audio. This item will not be scored.');return}
 const {v,f}=r.q,skip=i===-1,answer=skip?'':r.mode==='translate'?r.options[i]:$('#response').value.trim()
 if(!skip&&!answer)return
 stopVoice();r.scored=true
 const ok=!skip&&(r.mode==='translate'?answer===gloss(v,f):matches(answer,v,f,r.mode==='listen'))
 const kana=forms(v,true)[f],jp=forms(v)[f],ms=Date.now()-r.startedQuestion
 record(v,f,ok,ms)
 reactFox(r,ok)
 if(motion()&&$('.scene').animate){
  const scene=$('.scene'),w=scene.offsetWidth,shot=document.createElement('span')
  shot.className='shot';shot.innerHTML=pixel(ok?'star':'bolt',24);scene.append(shot)
  const from=ok?0.17:0.80,to=ok?0.80:0.17
  shot.animate([{transform:'translateX('+w*from+'px) rotate(0deg)'},{transform:'translateX('+w*to+'px) rotate(300deg)'}],{duration:270,easing:'ease-in'}).onfinish=()=>shot.remove()
 }
 const hit=$(ok?'#enemy':'#player');hit.classList.remove('hurt');void hit.offsetWidth;hit.classList.add('hurt')
 const other=!ok&&!skip&&r.mode!=='translate'&&allForms.find(x=>valid(v,x)&&matches(answer,v,x))
 const ambiguity=v.type==='i'&&['can','pass'].includes(f)&&v.pp?'Context also allows “'+gloss(v,f==='can'?'pass':'can')+'.”':''
 const turn=r.results.length;const done=!r.sprint&&r.results.length===r.cards.length
 $('#feedback').innerHTML=`<div class="${ok?'good':'bad'}">
 <div class="spread"><b>${ok?'Correct! +'+(r.combo>=3?15:10)+' XP':skip?'Saved for review':'Try this one again later'}</b>${audioBtn(kana)}</div>
 ${!ok&&!skip?'<div>You entered '+esc(answer)+(other?' ('+labels[other]+')':'')+'</div>':''}
 <div class="jp">${derive(v,f)}</div><div>${kana} · ${romaji(kana)}</div><div>${gloss(v,f)} ${ambiguity}</div>
 ${!ok&&!r.sprint?'<details class="mt8"><summary>Why this ending?</summary>'+lessonOf(f).rule+'</details>':''}</div>
 ${btn((done?'See results':'Next')+icon('next'),"ask()",'btn primary wide mt8 nextBtn')}`
 displayScore();header()
 if(state.auto&&!r.sprint)say(kana)
 $('.nextBtn').focus({preventScroll:r.sprint})
 if(r.sprint)setTimeout(()=>{if(round===r&&r.scored&&r.results.length===turn)ask()},ok?480:1250)
}
function finish(){
 const r=round;if(!r)return
 clearInterval(timer);stopVoice();round=null;modal.close()
 const n=r.results.length,pass=r.right>=8,prior=state.records[r.seconds]
 if(r.id!==null)state.best[r.id]=Math.max(state.best[r.id]||0,r.right)
 if(r.sprint){state.records[r.seconds]=Math.max(prior,r.right);state.pb=state.records[60]}
 const summary={seconds:r.sprint?r.seconds:null,mode:r.mode,id:r.id,day:day(),n,right:r.right,elapsed:Date.now()-r.started,results:r.results,combo:r.max}
 state.history.unshift(summary);state.history=state.history.slice(0,40);save()
 const title=r.sprint?(r.right>prior?'Personal best!':'Time’s up!'):r.id===null?'Round complete':pass?r.id===24?'Mountain conquered!':'Battle won!':'Almost there'
 const message=r.id!==null?pass?r.id===24?'All 25 lessons cleared. Keep your recall sharp with reviews.':'Lesson '+two(r.id+2)+' unlocked.':'You need 8 correct. Review the misses and try again.':r.sprint?r.seconds+'s best · '+state.records[r.seconds]+' correct':'Your review dates are updated.'
 const errors=r.results.filter(x=>!x.ok)
 page(`<div class="smallWrap"><div class="box pad textCenter"><div class="victory">${foxArt(r.right>0&&(r.id===null||pass)?'happy':'sad')}</div><h1 class="mt8">${title}</h1>
 <div class="score">${r.right} / ${n}</div><div class="muted">${message}</div>
 <div class="center mt wrap">${r.id!==null&&pass&&r.id<24?btn('Next lesson '+icon('next'),'lesson('+(r.id+1)+')','btn primary'):''}
 ${r.id!==null?btn('Retry battle','startBattle('+r.id+')',pass?'btn':'btn primary'):r.sprint?btn('Race again','replaySprint()','btn primary')+btn('Edit sprint','sprintSetup()'):btn('Play again',"configure('"+(r.mode==='produce'?'translate':r.mode)+"')",'btn primary')}
 ${btn('Journey',"go('home')")}</div></div>
 ${r.newPack?ticket():''}
 ${errors.length?'<section class="box pad mt"><h2>Missed forms</h2>'+errors.map(a=>{const v=verbs[a.id];return '<div class="spread line"><div><b class="jp">'+derive(v,a.f)+'</b><small>'+forms(v,true)[a.f]+' · '+gloss(v,a.f)+'</small></div>'+audioBtn(forms(v,true)[a.f])+'</div>'}).join('')+btn('Review misses',"reviewLast()",'btn wide mt')+'</section>':''}
 <div class="box pad mt">${summaryBlock(summary,0)}</div></div>`)
 celebrate(r.right>0&&(r.id===null||pass),r.newPack)
}
function reviewLast(){begin('review',state.history[0].results.filter(a=>!a.ok).map(a=>({v:verbs[a.id],f:a.f})))}
function pct(a,b){return b?Math.round(a/b*100)+'%':'–'}
function report(s){
 const kind={translate:'Recognition',listen:'First-pass audio',review:'Practice only'}[s.mode]||'Production'
 const first=s.results.filter(a=>!a.replays),miss=s.results.filter(x=>!x.ok).map(x=>forms(verbs[x.id])[x.f])
 return [s.day+' · Jack Luo’s Conjugation · '+modeTitle(s.mode)+(s.mode==='sprint'?' '+(s.seconds||60)+'s':'')+(s.id!==null?' '+two(s.id+1):''),kind+' · '+s.right+'/'+s.n+' ('+pct(s.right,s.n)+') · '+Math.round(s.elapsed/1000)+'s',s.mode==='listen'?'Without replay '+first.filter(a=>a.ok).length+'/'+first.length+' · Replayed '+(s.n-first.length):'', 'Forms · '+[...new Set(s.results.map(x=>labels[x.f]))].join(', '),miss.length?'Review · '+miss.join(', '):''].filter(Boolean).join('\n')
}
async function copyResult(i){
 const txt=report(state.history[i])
 try{await navigator.clipboard.writeText(txt);notice('Copied. Paste into your study log.')}
 catch{show('Session summary','<textarea readonly>'+esc(txt)+'</textarea>');$('textarea').select()}
}
function summaryBlock(s,i){
 const times=s.results.filter(x=>x.ok).map(x=>x.ms).sort((a,b)=>a-b)
 const m=times.length,median=m?(times[Math.floor((m-1)/2)]+times[Math.floor(m/2)])/2000:0
 return `<div class="spread wrap"><b>${modeTitle(s.mode)+(s.mode==='sprint'?' '+(s.seconds||60)+'s':'')}${s.id!==null?' '+two(s.id+1):''} · ${s.right}/${s.n}</b><small>${s.day}</small></div><div class="small mt8">${pct(s.right,s.n)} accuracy · ${m?median.toFixed(1)+'s median · ':''}${s.combo} best combo</div>${s.mode==='listen'?'<small>'+esc(report(s).split('\n')[2])+'</small>':''}<div class="mt8">${btn(icon('copy',16)+'Copy study log','copyResult('+i+')','link')}</div>`
}
function stats(){
 const days=Object.values(state.days),total=days.reduce((a,b)=>a+b.count,0),hits=days.reduce((a,b)=>a+b.right,0),due=dueNow().length
 const p=progress()
 const week=Array.from({length:7},(_,i)=>({label:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(day(i-6)+'T12:00:00').getDay()],n:state.days[day(i-6)]?.count||0})),max=Math.max(1,...week.map(d=>d.n))
 page(`<div class="narrow column"><h1>Your stats</h1>${learningStats(p)}
 <div class="metrics">${[[streak(),'Day streak'],[pct(hits,total),'Accuracy'],[total,'Answers'],[state.xp,'Total XP'],[p.hits,'Correct'],[due,'Due now'],[state.combo,'Best combo'],[done()+'/25','Lessons cleared']].map(([n,l])=>'<div class="box metric"><b>'+n+'</b><small>'+l+'</small></div>').join('')}</div>
 <div class="box pad"><div class="spread"><h2>Last seven days</h2><small>Answers</small></div><div class="ticks mt">${week.map(d=>'<div><small>'+d.n+'</small><i style="height:'+(d.n?d.n/max*54:3)+'px"></i><small>'+d.label+'</small></div>').join('')}</div></div>
 <div class="box pad"><div class="spread"><h2>Sprint records</h2>${btn('New sprint','sprintSetup()','chip')}</div><div class="records">${secs.map(t=>'<div><small>'+t+' seconds</small><b>'+state.records[t]+' correct</b></div>').join('')}</div></div>
 ${formStats(p)}
 <div class="box pad"><h2 class="mb">Recent rounds</h2>${state.history.slice(0,10).map((s,i)=>'<div class="log">'+summaryBlock(s,i)+'</div>').join('')||'<p class="small">Finish a round to get a study log.</p>'}</div></div>`)
}
const requested=location.hash.slice(1)
if(requested==='pack-2')openPack()
else if(['practice','verbs','stats'].includes(requested))go(requested)
else if(['sprint','translate','listen','review','free'].includes(requested)){go('practice');configure(requested)}
else if(/^lesson-\d+$/.test(requested)&&+requested.slice(7)>0&&+requested.slice(7)<=25){
 const i=+requested.slice(7)-1
 if(i<=nextId())lesson(i)
 else{go('home');toast('Clear lesson '+two(nextId()+1)+' first. All forms are available in Practice.')}
}else home()
