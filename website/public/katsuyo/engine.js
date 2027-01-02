const names={g:'Godan',i:'Ichidan',s:'Irregular · する',k:'Irregular · 来る'}
const labels={
 pol:'Polite · ます',pn:'Polite negative',neg:'Plain negative',past:'Plain past',np:'Plain past negative',pp:'Polite past',ppn:'Polite past negative',te:'て form',req:'Please do · ください',dont:'Please don’t · ないでください',
 ing:'Ongoing · plain',was:'Ongoing past · plain',want:'Want to',noWant:'Don’t want to',vol:'Casual volitional',lets:'Polite volitional',can:'Potential',tara:'Conditional · たら',ba:'Conditional · ば',may:'Permission · てもいい',forbid:'Must not · てはいけない',must:'Must · なければならない',free:'No need · なくてもいい',cmd:'Command · plain',stop:'Negative command',try:'Try doing · てみる',prep:'Prepare · ておく',oops:'Ended up · てしまった',pass:'Passive',cause:'Causative',forced:'Causative-passive',couldnt:'Potential past negative',couldntP:'Polite potential past negative',wanted:'Wanted to',didntWant:'Didn’t want to',made:'Causative-passive past',notMade:'Causative-passive past negative'
}
for(const t of dojo)labels[t.forms[0]]=t.label
const allForms=Object.keys(labels), lessonOf=f=>lessons.find(l=>l.forms.includes(f))||dojo.find(l=>l.forms.includes(f))
const rows=['うくぐすつぬぶむる','わかがさたなばまら','いきぎしちにびみり','えけげせてねべめれ','おこごそとのぼもろ']
const plainForms=['pol','pn','neg','past','np','pp','ppn','te','tara','ba','oops']
function valid(v,f){
 if(v.adj)return adjectiveAllowed(v,f)
 if(['while','easy','hard'].includes(f))return !!v.ing&&!v.limited
 if(['before','after','plan','ever','list','advice','without'].includes(f))return !v.limited
 if(f==='ing'||f==='was'||f==='oops')return !!v.ing || f==='oops' && !['いる','ある','要る','くれる','分かる'].includes(v.jp)
 if(f==='pass')return !!v.pp
 if(v.limited)return plainForms.includes(f)
 return true
}
function forms(v,reading=false){
 if(v.study)return {usage:reading?v.kana:v.jp}
 if(v.adj)return adjectiveForms(v,reading)
 const w=reading?v.kana:v.jp, g=v.type==='g', s=v.type==='s', k=v.type==='k', r=v.type==='i'
 const base=w.slice(0,s?-2: -1), last=w.at(-1), col=rows[0].indexOf(last)
 const row=n=>base+rows[n][col], kuru=y=>reading?y:'来'
 const stem=g?row(2):s?base+'し':k?kuru('き'):base
 const a=g?row(1):s?base+'し':k?kuru('こ'):base
 const neg=v.jp==='ある'?'ない':a+'ない'
 const na=neg.slice(0,-1)
 const te=g?base+(v.jp.endsWith('行く')?'って':({'う':'って','つ':'って','る':'って','ぬ':'んで','ぶ':'んで','む':'んで','く':'いて','ぐ':'いで','す':'して'})[last]):stem+'て'
 const past=te.slice(0,-1)+(te.endsWith('で')?'だ':'た')
 const can=g?row(3)+'る':s?base+'できる':a+'られる', ability=can.slice(0,-1)
 const cause=g?a+'せる':s?base+'させる':a+'させる', forced=cause.slice(0,-1)+'られ'
 return {before:w+(reading?'まえに':'前に'),after:te+'から',while:stem+'ながら',plan:w+'つもりだ',ever:past+'ことがある',list:past+'り',advice:past+'ほうがいい',without:neg+'で',easy:stem+'やすい',hard:stem+'にくい',pol:stem+'ます',pn:stem+'ません',neg,past,np:na+'かった',pp:stem+'ました',ppn:stem+'ませんでした',te,req:te+'ください',dont:neg+'でください',ing:te+'いる',was:te+'いた',want:stem+'たい',noWant:stem+'たくない',vol:g?row(4)+'う':k?kuru('こ')+'よう':stem+'よう',lets:stem+'ましょう',can,tara:past+'ら',ba:g?row(3)+'ば':s?base+'すれば':k?kuru('く')+'れば':base+'れば',may:te+'もいい',forbid:te+'はいけない',must:na+'ければならない',free:na+'くてもいい',cmd:g?row(3):s?base+'しろ':k?kuru('こ')+'い':base+'ろ',stop:w+'な',try:te+'みる',prep:te+'おく',oops:te+'しまった',pass:g?a+'れる':s?base+'される':a+'られる',cause,forced:forced+'る',couldnt:ability+'なかった',couldntP:ability+'ませんでした',wanted:stem+'たかった',didntWant:stem+'たくなかった',made:forced+'た',notMade:forced+'なかった'}
}
function gloss(v,f){
 if(v.study)return v.en
 if(v.adj)return adjGloss(v,f)
 const {en:e,past:p,ing:i,pp}=v,be=e.startsWith('be '), t=be?e.slice(3):e
 const negative=be?'am not '+t:'don’t '+e, pastNo=be?'wasn’t '+t:'didn’t '+e
 const map={before:'before I '+e,after:'after I '+e,while:'while '+i,plan:'plan to '+e,ever:'have done before · '+e,list:'things like '+(i||e),advice:'should '+e,without:'without '+(i||('doing this · '+e)),easy:'easy to '+e,hard:'hard to '+e,pol:(be?'am '+t:e)+' (polite)',pn:negative+' (polite)',neg:negative,past:p,np:pastNo,pp:p+' (polite)',ppn:pastNo+' (polite)',te:e+' and…',req:'please '+e,dont:'please don’t '+e,ing:'am '+i,was:'was '+i,want:'want to '+e,noWant:'don’t want to '+e,vol:'let’s '+e,lets:'let’s '+e+' (polite)',can:'can '+e,tara:'if / when I '+(be?'am '+t:e),ba:'if I '+(be?'am '+t:e),may:'may '+e,forbid:'must not '+e,must:'must '+e,free:'don’t have to '+e,cmd:e+'!',stop:'don’t '+e+'!',try:'try to '+e+' and see',prep:e+' ahead of time',oops:i?'ended up '+i:p+' (unfortunately)',pass:'be '+pp,cause:'make or let someone '+e,forced:'be made to '+e,couldnt:'couldn’t '+e,couldntP:'couldn’t '+e+' (polite)',wanted:'wanted to '+e,didntWant:'didn’t want to '+e,made:'was made to '+e,notMade:'wasn’t made to '+e}
 if(v.jp==='知る'&&['pn','neg','np','ppn'].includes(f))return map[f].replace('find out','know')
 if(v.jp==='降る'&&['ing','was','tara','ba','pn','neg','np','ppn'].includes(f))
  return map[f].replace('am raining','is raining').replace(' I rain',' it rains').replace('don’t rain','doesn’t rain')
 return map[f]
}
const kanaMap={}
;['あいうえお','かきくけこ','がぎぐげご','さしすせそ','ざじずぜぞ','たちつてと','だぢづでど','なにぬねの','はひふへほ','ばびぶべぼ','ぱぴぷぺぽ','まみむめも','らりるれろ','や ゆ よ','わ   を'].forEach((row,i)=>{
 Array.from(row).forEach((ch,j)=>{if(ch!==' ')kanaMap[ch]=['','k','g','s','z','t','d','n','h','b','p','m','r','y','w'][i]+'aiueo'[j]})
})
Object.assign(kanaMap,{'し':'shi','じ':'ji','ち':'chi','ぢ':'ji','づ':'zu','ふ':'fu','つ':'tsu','ん':'n'})
function romaji(str){
 let out='',double=false
 for(const [i,c] of Array.from(str).entries()){
  if(c==='ん'&&/[あいうえおやゆよ]/.test(str[i+1])){out+="n'";continue}
  if(c==='っ'){double=true;continue}
  if(c==='ー'){out+=out.at(-1);continue}
  if('ゃゅょ'.includes(c)){out=out.slice(0,-1)+(/[hj]i$/.test(out)?'':'y')+'auo'['ゃゅょ'.indexOf(c)];continue}
  const ro=kanaMap[c]||c
  out+=(double?ro[0]:'')+ro;double=false
 }
 return out
}
function clean(s){return s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s.,、。！!?？'’·]/g,'').replace(/出来/g,'でき').replace(/下さい/g,'ください').replace(/仕舞/g,'しま').replace(/居る/g,'いる').replace(/方が(いい|良い)$/,'ほうがいい').replace(/前に$/,'まえに').replace(/事がある$/,'ことがある').replace(/易い$/,'やすい').replace(/難い$/,'にくい').replace(/綺麗/g,'きれい').replace(/美味し/g,'おいし').replace(/嬉し/g,'うれし').replace(/賑やか/g,'にぎやか').replace(/良/g,'よ').replace(/過ぎる$/,'すぎる').replace(/(て|で)置く$/,'$1おく')}
function matches(str,v,f,listen=false){
 const input=clean(str), kana=forms(v,true)[f], jp=forms(v)[f]
 if(!input)return false
 if(clean(kana).replaceAll('づ','ず').replaceAll('ぴー','ぴい')===input)return true
 const latin=romaji(kana), alt=latin.replace(/ou/g,'ō').replace(/uu/g,'ū')
 if([jp,kana,latin,alt,latin.replace('tehaikenai','tewaikenai').replace('dehaikenai','dewaikenai')].map(clean).includes(input))return true
 if(f==='plan'&&[jp,kana].some(w=>clean(w).slice(0,-1)===input))return true
 if(v.jp==='いい'&&clean(jp).replace(/^いい/,'よい')===input)return true
 if(v.adj){
  const variant=jp.replace(/^きれい/,'綺麗').replace(/^おいし/,'美味し').replace(/^うれし/,'嬉し').replace(/^よ/,'良')
  if(clean(variant)===input)return true
  if(f==='aMi'&&['甘い','辛い'].includes(v.jp)&&input===jp.slice(0,-1)+'味')return true
  if(f==='aMi'&&v.jp==='暖かい'&&input==='温かみ')return true
 }
 if(v.adj&&[jp,kana].some(w=>clean(w).replace('じゃな','ではな')===input))return true
 if(f==='forbid'&&[jp,kana].some(w=>clean(w).replace('はいけない','わいけない')===input))return true
 if(listen)return (v.adj?adjectives:verbs).some(b=>forms(b,true)[f]===kana && clean(forms(b)[f])===input)
 return false
}
function derive(v,f){
 if(v.study)return v.jp
 if(v.adj)return v.jp+(v.type==='an'?'（な）':'')+' → '+forms(v)[f]
 const chain={after:['te'],while:['pol'],ever:['past'],list:['past'],advice:['past'],without:['neg'],easy:['pol'],hard:['pol'],np:['neg'],dont:['neg'],must:['neg'],free:['neg'],req:['te'],ing:['te'],was:['te'],prep:['te'],try:['te'],oops:['te'],may:['te'],forbid:['te'],tara:['past'],couldnt:['can'],couldntP:['can'],forced:['cause'],made:['cause','forced'],notMade:['cause','forced'],wanted:['want'],didntWant:['want','noWant'],noWant:['want'],ppn:['pn'],pn:['pol'],pp:['pol'],lets:['pol']}[f]||[]
 const x=forms(v)
 return [v.jp,...chain.map(t=>x[t]),x[f]].join(' → ')
}
const intervals=[1,3,7,14,30]
function schedule(card,right,now=Date.now()){
 const c=card||{step:0,due:0,correct:0,total:0}
 c.total++
 if(!right){c.step=0;c.due=now}
 else {
  c.correct++
  if(now>=c.due){c.due=now+intervals[Math.min(c.step,4)]*86400000;c.step=Math.min(c.step+1,5)}
 }
 return c
}
const shuffled=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=a=>a[Math.floor(Math.random()*a.length)]
function deck(wordset,fs){
 return shuffled(wordset).flatMap(v=>{const possible=fs.filter(f=>valid(v,f));return possible.length?[{v,f:pick(possible)}]:[]})
}
function battleDeck(id,due=[]){
 const l=lessons[id],current=verbs.slice(id*10,id*10+10),past=verbs.slice(0,id*10)
 let cards=deck(current,l.forms)
 if(id>0){
   const older=shuffled(due.filter(({v,f})=>v.id<id*10&&lessonOf(f).id<id))
   const interleave=[...older,...deck(past,lessons.slice(0,id).flatMap(x=>x.forms))]
   cards=cards.slice(0,8)
   cards.push(...deck(past,l.forms).slice(0,8-cards.length))
   for(const c of interleave)if(cards.length<10&&!cards.some(k=>k.v===c.v&&k.f===c.f))cards.push(c)
 }
 // Guarantee every new pattern appears even in a short two-form round.
 l.forms.forEach((f,i)=>{if(valid(cards[i].v,f))cards[i].f=f})
 return shuffled(cards)
}
