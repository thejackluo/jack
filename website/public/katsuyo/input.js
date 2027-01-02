'use strict'
// Convert only completed syllables. Leave the current partial syllable editable.
const kanaKeys={...Object.fromEntries(Object.entries(kanaMap).reverse().map(([a,b])=>[b,a])),
 si:'し',ti:'ち',tu:'つ',zi:'じ',di:'ぢ',du:'づ',hu:'ふ',xtu:'っ',ltu:'っ',xtsu:'っ',ltsu:'っ',
 nn:'ん',"n'":'ん',wo:'を',wi:'うぃ',we:'うぇ',fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ',she:'しぇ',che:'ちぇ',je:'じぇ'}
for(const [prefix,sound] of Object.entries({ky:'き',gy:'ぎ',sh:'し',sy:'し',ch:'ち',cy:'ち',ty:'ち',j:'じ',jy:'じ',zy:'じ',ny:'に',hy:'ひ',by:'び',py:'ぴ',my:'み',ry:'り',xy:'',ly:''})){
 for(const [a,b] of Object.entries({a:'ゃ',u:'ゅ',o:'ょ'}))kanaKeys[prefix+a]=sound+b
}
delete kanaKeys.n
function convertKana(text,commit=false){
 const s=text.replace(/[a-zA-Zōūāēī’]+/g,a=>a.toLowerCase().replaceAll('ō','ou').replaceAll('ū','uu').replaceAll('ā','aa').replaceAll('ē','ei').replaceAll('ī','ii').replaceAll('’',"'"))
 let out=''
 for(let i=0;i<s.length;){
  const c=s[i],next=s[i+1]||''
  if(c==='n'){
   if(s.endsWith('nn')&&i===s.length-2&&!commit){out+='んn';break}
   if(out.endsWith('ん')&&!/[aiueoy]/.test(next)&&(!next?commit:true)){i++;continue}
   if(!next){out+=commit?'ん':'n';break}
   if(next==='n'&&/[aiueoy]/.test(s[i+2]||'')){out+='ん';i++;continue}
   if(!/[aiueoyn']/.test(next)){out+='ん';i++;continue}
  }
  if((c===next&&/[bcdfghjklmpqrstvwxyz]/.test(c))||s.startsWith('tch',i)){out+='っ';i++;continue}
  let n=4
  while(n>0&&!kanaKeys[s.slice(i,i+n)])n--
  if(n){const k=s.slice(i,i+n);out+=kanaKeys[k];i+=k.length}
  else {out+=c;i++}
 }
 return out
}
function liveInput(el){
 if(round)round.spoken=null
 if(state.kana===false||el.dataset.ime)return
 const before=el.value.slice(0,el.selectionStart)
 const converted=convertKana(before)
 if(converted!==before){
  el.value=converted+el.value.slice(el.selectionEnd)
  el.setSelectionRange(converted.length,converted.length)
 }
 el.candidates=null
}
function scriptChoice(el){
 if(!el.candidates||el.candidates[el.choice]!==el.value){
  const k=clean(convertKana(el.value,true)).replaceAll('ず','づ')
  if(!k)return
  const options=new Set([clean(convertKana(el.value,true))])
  const base=round?.q.v||activeLesson?.examples[0]
  if(base){
   const jp=forms(base),reading=forms(base,true)
   if(base.kana.replaceAll('ず','づ')===k)options.add(base.jp)
   for(const f in jp)if(valid(base,f)&&clean(reading[f]).replaceAll('ず','づ')===k)options.add(jp[f])
  }
  el.candidates=[...options];el.choice=0
 }
 el.choice=(el.choice+1)%el.candidates.length
 el.value=el.candidates[el.choice]
 $('#entryNote').textContent=el.candidates.length>1?'Space cycles between kana and kanji.':'Kana confirmed. No other spelling for this word.'
}
function answerKey(e,el){
 if(e.isComposing||e.keyCode===229||el.dataset.ime)return
 if(e.key===' '){e.preventDefault();scriptChoice(el)}
 if(e.altKey&&e.code==='KeyM'){e.preventDefault();mic($('.entry .square'))}
}
function entry(action,label='Check answer'){
 return `<form onsubmit="event.preventDefault();if(!this.querySelector('input').dataset.ime)${action}" class="stack">
 <div class="flex entry"><input id="response" required autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100" aria-label="Japanese answer" placeholder="${state.kana===false?'Kana, kanji or romaji':'Type romaji or Japanese'}" onkeydown="answerKey(event,this)" oninput="if(!event.isComposing)liveInput(this)" oncompositionstart="this.dataset.ime=1" oncompositionend="delete this.dataset.ime"><button type="button" class="square" title="Speak Japanese (Alt+M)" aria-label="Speak Japanese" onclick="mic(this)">${icon('mic',23)}</button></div>
 <div class="spread wrap answerTools"><small id="entryNote" role="status">${state.kana===false?'Romaji accepted':'Romaji → かな'} · Space for kanji</small><label><input type="checkbox" ${state.voiceSubmit?'checked':''} onchange="state.voiceSubmit=this.checked;save()">Submit speech</label></div>
 <button class="btn primary">${label}${icon('next',18)}</button></form>`
}
function mic(b){
 if(recognizer){recognizer.stop();return}
 const input=$('#response'),SR=window.SpeechRecognition||window.webkitSpeechRecognition,note=$('#entryNote')
 if(!SR){input.focus();notice('Voice recognition is unavailable here. Try Japanese keyboard dictation or type.');return}
 stopVoice();hush()
 let rec
 const reset=()=>{b.classList.remove('hotMic');b.title='Speak Japanese';if(recognizer===rec)recognizer=null}
 try{
  rec=recognizer=new SR();rec.lang='ja-JP';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1
  if(!navigator.onLine&&'processLocally' in rec)rec.processLocally=true
  rec.onresult=e=>{
   if(recognizer!==rec||!input.isConnected)return
   const result=e.results[0]
   if(result.isFinal===false){note.textContent=result[0].transcript;return}
   input.value=result[0].transcript;input.candidates=null;if(round)round.spoken=answerText();input.focus()
   note.textContent='Check your transcript, then submit.'
   if(state.voiceSubmit&&input.value.trim())input.form.requestSubmit()
  }
  rec.onerror=e=>{if(recognizer===rec&&e.error!=='aborted')note.textContent=e.error==='not-allowed'?'Allow the microphone in browser settings or type.':!navigator.onLine||e.error==='language-not-supported'?'Use offline Japanese keyboard dictation or type your answer.':'Couldn’t hear you. Try again or type.';reset()}
  rec.onend=()=>{if(recognizer===rec&&b.classList.contains('hotMic')&&!input.value)note.textContent='Tap the mic to try again.';reset()}
  b.classList.add('hotMic');b.title='Stop listening';note.textContent='Listening for Japanese…';rec.start()
 }catch{reset();note.textContent='Microphone unavailable. Type or use keyboard dictation.'}
}
let currentAudio,voiceTurn=0
function stopVoice(){
 voiceTurn++
 if(currentAudio){currentAudio.onerror=null;currentAudio.pause();currentAudio=null}
 if(recognizer){const r=recognizer;recognizer=null;r.abort();$('.hotMic')?.classList.remove('hotMic')}
 window.speechSynthesis?.cancel()
}
function jpVoices(){
 // Locality is available through the Web Speech API. Model architecture is not.
 return (window.speechSynthesis?.getVoices()||[]).filter(v=>/^ja([-_]|$)/i.test(v.lang)&&(navigator.onLine||v.localService)).sort((a,b)=>Number(b.localService)-Number(a.localService))
}
function voiceChoices(){
 return '<option value="">Automatic · prefer local</option>'+jpVoices().map(v=>'<option value="'+esc(v.name)+'" '+(state.voice===v.name?'selected':'')+'>'+esc(v.name)+(v.localService?' · local':' · network')+'</option>').join('')
}
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if($('#deviceVoice'))$('#deviceVoice').innerHTML=voiceChoices()})
function hasClip(k,w){return !!recordings[w]&&recordings[w][0]===k}
function audioBtn(k,w=k,root=''){
 const human=hasClip(k,w),source=human?'Recorded speaker':state.humanOnly?'Reading & audio options':'Device voice'
 return `<button type="button" class="voice ${human?'native':''}" title="${source}" aria-label="${source} · ${k}" onclick="playWord('${k}','${w}','${root}')">${icon(!human&&state.humanOnly?'library':'speak',18)}</button>`
}
function playWord(k,w,root){
 if(hasClip(k,w)||!state.humanOnly)return say(k,false,undefined,w)
 const base=root||round?.q?.v?.jp
 const url='https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/search/index'+(base?'/word:'+encodeURIComponent(base):'')
 show('Pronunciation',`<div class="stack"><b class="jp">${w}</b><div>${k} · ${romaji(k)}</div><p>This form has no exact recording here. Human recordings only is on.</p>
 ${base?'<a target="_blank" rel="noopener" href="'+url+'">Look up '+base+' in OJAD ↗</a>':''}
 ${btn('Try device voice once',"say('"+k+"',false,undefined,'"+w+"',false,true)")}<small>Device voices may use AI. Change the playback preference in Settings.</small></div>`)
}
function say(k,slow=false,failed=()=>{},w=k,only=false,device=false,allow=false){
 stopVoice();hush()
 const token=voiceTurn
 const fail=()=>{if(token===voiceTurn){notice('Audio unavailable. Try recorded forms or install a Japanese voice.');failed()}}
 function synth(){
  if(token!==voiceTurn)return
  currentAudio=null
  const voices=jpVoices()
  if(only||(state.humanOnly&&!device&&!allow)||!window.speechSynthesis||!window.SpeechSynthesisUtterance||((!navigator.onLine||speechSynthesis.getVoices().length)&&!voices.length))return fail()
  const natural=w!==k&&/[。、？！]/.test(w)?w:k
  const u=new SpeechSynthesisUtterance(natural.replace(/([てで])はいけない$/,'$1わいけない'))
  u.lang='ja-JP';u.rate=slow?.65:state.rate
  if(voices.length)u.voice=voices.find(v=>v.name===state.voice)||voices[0]
  u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))fail()}
  if($('#audioNote')&&round?.mode==='listen'&&!round.scored)$('#audioNote').textContent='Device voice · Give the full Japanese form.'
  try{speechSynthesis.speak(u)}catch{fail()}
 }
 if((device&&(navigator.onLine||jpVoices().length))||!hasClip(k,w))return synth()
 const a=currentAudio=new Audio('data:audio/mpeg;base64,'+recordings[w][1])
 a.preservesPitch=true;a.playbackRate=slow?.72:Math.min(1.25,state.rate/.9)
 a.onended=()=>{if(currentAudio===a)currentAudio=null}
 a.onerror=()=>{if(currentAudio===a)synth()}
 a.play().catch(()=>{if(currentAudio===a)synth()})
}
function audioCredits(){
 show('Voices & sources',`<div class="stack"><p>${Object.keys(recordings).length} Japanese recordings by <b>Fukujinzuke</b>, recorded with Lingua Libre. Converted from WAV to MP3 under <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p><div class="tip">Green speakers play recordings. A book opens the reading and pronunciation options. You can enable device speech in Settings.</div><a href="https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/search/index" target="_blank" rel="noopener">Compare conjugations and pitch accent in OJAD ↗</a><details><summary>Original recordings on Wikimedia Commons</summary>${Object.keys(recordings).map(w=>'<a class="source" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:LL-Q5287_(jpn)-Fukujinzuke-'+encodeURIComponent(w)+'.wav">'+w+'</a>').join(' ')}</details></div>`)
}
jpVoices()

function answerText(){
 const value=$('#response').value.trim()
 return state.kana===false?value:convertKana(value,true)
}
