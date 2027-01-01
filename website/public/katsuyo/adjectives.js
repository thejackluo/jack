'use strict'
// Permanent word IDs start at 400. The final field restricts less natural derivations.
const adjectives=`
高い たかい high height
安い やすい inexpensive affordability
長い ながい long length
短い みじかい short shortness
大きい おおきい big size
小さい ちいさい small smallness
早い はやい early earliness
速い はやい fast speed
重い おもい heavy weight
軽い かるい light lightness
暑い あつい hot heat
寒い さむい cold coldness
暖かい あたたかい warm warmth
涼しい すずしい cool coolness
おいしい おいしい delicious deliciousness
甘い あまい sweet sweetness
辛い からい spicy spiciness
楽しい たのしい fun enjoyment
うれしい うれしい happy joy
悲しい かなしい sad sadness
難しい むずかしい difficult difficulty
優しい やさしい kind kindness
忙しい いそがしい busy busyness
いい いい good goodness
静か しずか quiet quietness
にぎやか にぎやか lively liveliness
便利 べんり convenient convenience
不便 ふべん inconvenient inconvenience
きれい きれい beautiful beauty
元気 げんき energetic energy
親切 しんせつ helpful kindness
丁寧 ていねい polite politeness
簡単 かんたん simple simplicity
大切 たいせつ important importance
安全 あんぜん safe safety
危険 きけん dangerous danger
自由 じゆう free freedom
真面目 まじめ serious seriousness
上手 じょうず skillful skill
幸せ しあわせ happy happiness
`.trim().split('\n').map((line,i)=>{
 const [jp,kana,en,noun]=line.split(' ')
 return {id:400+i,jp,kana,en,noun,type:i<24?'ai':'an',adj:true}
})
const wordById=id=>+id>=1000?studyWords[id]:+id<400?verbs[id]:adjectives[id-400]
Object.assign(names,{ai:'い-adjective',an:'な-adjective'})
Object.assign(labels,{aN:'Plain negative',aP:'Plain past',aNP:'Plain past negative',aLink:'Connect · て / で',aAdv:'Adverb · く / に',aSa:'Quality noun · さ',aLooks:'Looks · そう',aHear:'I hear · そうだ',aToo:'Too · すぎる',aBecome:'Become · なる',aIf:'If · ば / なら',aMod:'Before a noun'})
const adjForms=Object.keys(labels).filter(f=>/^a[A-Z]/.test(f))
function adjectiveForms(v,reading){
 const w=reading?v.kana:v.jp,i=v.type==='ai',s=w==='いい'?'よ':i?w.slice(0,-1):w
 const adv=s+(i?'く':'に'),neg=s+(i?'く':'じゃ')+'ない'
 return {aN:neg,aP:s+(i?'かった':'だった'),aNP:neg.slice(0,-1)+'かった',
 aLink:s+(i?'くて':'で'),aAdv:adv,aSa:s+'さ',aLooks:(w==='いい'?'よさ':s)+'そう',
 aHear:w+(i?'':'だ')+'そうだ',aToo:s+'すぎる',aBecome:adv+'なる',aIf:s+(i?'ければ':'なら'),aMod:w+(i?'':'な')}
}
function adjGloss(v,f){
 const e=v.en
 return ({aN:'isn’t '+e,aP:'was '+e,aNP:'wasn’t '+e,aLink:e+' and…',aAdv:'modify an action or result · '+e,aSa:v.noun,aLooks:'looks '+e,aHear:'I hear it’s '+e,aToo:'too '+e,aBecome:'become '+e,aIf:'if it’s '+e,aMod:e+' + noun'})[f]
}
const adjLessons=[
 ['Describe a noun','aMod aLink','Keep the final い before a noun. Add な to a な-adjective, even きれい. To connect two descriptions, change い to くて or use で after a な-adjective.','大きい きれい 安い 静か','小さい店で、静かな音楽が流れている。|ちいさいみせで、しずかなおんがくがながれている。|Quiet music is playing in a small shop.','この店は安くておいしい。|このみせはやすくておいしい。|This place is cheap and the food is delicious.','駅は便利でにぎやかだ。|えきはべんりでにぎやかだ。|The station is convenient and lively.','adjectives'],
 ['Yesterday and today','aN aP aNP','Replace the final い with くない, かった or くなかった. For な-adjectives use じゃない, だった or じゃなかった. The stem of いい changes to よ.','寒い 静か いい きれい','今日は寒くない。|きょうはさむくない。|It isn’t cold today.','昨日の試合はよかった。|きのうのしあいはよかった。|Yesterday’s match was good.','朝の駅は静かじゃなかった。|あさのえきはしずかじゃなかった。|The station wasn’t quiet this morning.','adjectives'],
 ['How things change','aAdv aBecome','To modify a verb, replace い with く or add に to a な-adjective. Put なる after this form for a change that happens. With する, someone causes the change.','早い 静か いい 上手','もう少し早く来て。|もうすこしはやくきて。|Come a little earlier.','部屋が静かになった。|へやがしずかになった。|The room grew quiet.','音を小さくした。|おとをちいさくした。|I turned down the volume.','adverbs'],
 ['Name a quality','aSa','Drop the final い or the linking な, then add さ. The result is a noun for a quality or its degree. いい becomes よさ. With 大きさ, ask about size in either direction.','高い 大きい 便利 いい','箱の大きさを測った。|はこのおおきさをはかった。|I measured the size of the box.','この町のよさは何ですか。|このまちのよさはなんですか。|What’s good about this town?','電車の便利さに驚いた。|でんしゃのべんりさにおどろいた。|I was surprised by how convenient the trains were.','sa'],
 ['Looks like or heard?','aLooks aHear','Use the stem with そう for an impression. いい becomes よさそう. To pass on information, keep the full plain statement before そうだ, including だ after a な-adjective.','おいしい 元気 いい 静か','このパン、おいしそう！|このぱん、おいしそう！|This bread looks delicious!','姉によると、ここのパンはおいしいそうだ。|あねによると、ここのぱんはおいしいそうだ。|My sister says the bread here is delicious.','先生の話では、駅前は静かだそうだ。|せんせいのはなしでは、えきまえはしずかだそうだ。|My teacher says it’s quiet by the station.','similarity'],
 ['Limits and conditions','aToo aIf','Attach すぎる to the stem to say something exceeds a limit. For a condition, replace い with ければ or add なら after a な-adjective. For いい, use よければ.','高い 簡単 いい 静か','この靴は高すぎる。|このくつはたかすぎる。|These shoes are too expensive.','安ければ、二つ買います。|やすければ、ふたつかいます。|If they’re cheap, I’ll buy two.','静かなら、ここで勉強しよう。|しずかなら、ここでべんきょうしよう。|If it’s quiet, let’s study here.','amount']
].map(([title,fs,rule,ws,...lines],id)=>{
 const source=lines.pop()
 return {id,title,forms:fs.split(' '),rule,examples:ws.split(' ').map(w=>adjectives.find(v=>v.jp===w)),lines:lines.map(t=>t.split('|')),url:source==='sa'?'https://www.tofugu.com/japanese-grammar/adjective-suffix-sa/':'https://guidetojapanese.org/learn/grammar/'+source}
})
const topicFor=f=>lessonOf(f)||adjLessons.find(l=>l.forms.includes(f))
function adjectiveBook(){
 const p=adjProgress()
 page(`<div class="narrow column"><div class="spread top">${back()}${btn('Mix all forms',"configure('adj')",'btn subtle')}</div>
 <div class="orchard"><div><div class="eyebrow">Pack 03 · 形容詞</div><h1>Adjective garden</h1><p>40 adjectives · 12 patterns</p><div class="mt8">${p.known} / 40 correct ${meter(p.known,40)}</div></div>${foxArt('happy')}</div>
 <section class="box">${adjLessons.map(l=>`<button class="lessonRow" onclick="adjLesson(${l.id})"><span class="node">${two(l.id+1)}</span><span class="grow">${l.title}<small>${l.forms.map(f=>labels[f].split(' · ').at(-1)).join(' / ')}</small></span>${icon('right')}</button>`).join('')}</section>
 <div class="spread"><h2>Vocabulary</h2>${btn('Try scenarios',"configure('scene')",'chip')}</div><div class="wordgrid">${adjectives.map(v=>`<button class="box word" onclick="adjDetail(${v.id})"><span class="spread"><b class="jp">${v.jp}</b><span class="tag">${names[v.type].at(0)}</span></span><span class="reading">${v.kana}</span><small>${v.en} · ${names[v.type]}</small></button>`).join('')}</div></div>`)
}
function adjProgress(){
 const cards=Object.entries(state.cards).filter(([k])=>+k.split('/')[0]>=400&&+k.split('/')[0]<440)
 return {known:new Set(cards.filter(([,c])=>c.correct).map(([k])=>k.split('/')[0])).size,patterns:new Set(cards.filter(([,c])=>c.correct).map(([k])=>k.split('/')[1])).size}
}
function adjDetail(id){
 const v=wordById(id)
 show(v.jp,`<div class="spread mb"><span>${v.kana} · ${v.en}</span>${audioBtn(v.kana,v.jp)}</div>${btn('Practice this adjective',"configure('adj',"+id+")",'btn wide primary')}${grammarTable([v],adjForms.filter(f=>valid(v,f)))}`)
}
function adjLesson(id){
 section='adjectives'
 const l=adjLessons[id]
 page(`<div class="narrow column">${back('adjectives','Adjective garden')}<article class="box lessonBody column"><div><div class="eyebrow">Adjectives · ${two(id+1)} / 06</div><h1>${l.title}</h1></div><div class="tip">${l.rule}</div>${grammarTable(l.examples,l.forms)}${examplesBlock(l.lines)}
 ${btn('Practice this lesson '+icon('next'),"configure('adj',-1,"+id+")",'btn primary')}<div class="spread wrap"><a class="small" target="_blank" rel="noopener" href="${l.url}">Further reading · ${id===3?'Tofugu':'Tae Kim'}</a>${id<5?btn('Next lesson','adjLesson('+(id+1)+')','link'):''}</div></article></div>`)
}
