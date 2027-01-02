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
// Only established nouns and natural collocations go into the extra drills.
const miWords={'甘い':'sweetness of a flavor','辛い':'spiciness of a flavor','重い':'weight or significance','暖かい':'warmth','悲しい':'sorrow'}
const makeWords='高い 安い 長い 短い 大きい 小さい 早い 速い 軽い 暖かい 涼しい おいしい 甘い 辛い 楽しい 難しい いい 静か にぎやか 便利 きれい 簡単 安全 自由 幸せ'.split(' ')
const mannerWords='楽しい うれしい 悲しい 忙しい おいしい 元気 幸せ 真面目 暑い 寒い'.split(' ')
function adjectiveAllowed(v,f){
 if(f==='aMi')return !!miWords[v.jp]
 if(f==='aMake')return makeWords.includes(v.jp)
 if(f==='aManner')return mannerWords.includes(v.jp)
 if(f==='aSeem'||f==='aLooks')return !['きれい','大切'].includes(v.jp)
 return adjForms.includes(f)
}
Object.assign(labels,{aMake:'Make it · くする / にする',aMi:'Established noun · み',aSeem:'Looks · そうな + noun',aManner:'Seems · そうに + verb'})
const adjForms=Object.keys(labels).filter(f=>/^a[A-Z]/.test(f))
function adjectiveForms(v,reading){
 const w=reading?v.kana:v.jp,i=v.type==='ai',s=w==='いい'?'よ':i?w.slice(0,-1):w
 const adv=s+(i?'く':'に'),neg=s+(i?'く':'じゃ')+'ない'
 const impression=(w==='いい'?'よさ':s)+'そう'
 return {aMake:adv+'する',aMi:miWords[v.jp]?s+'み':undefined,aSeem:impression+'な',aManner:impression+'に',aN:neg,aP:s+(i?'かった':'だった'),aNP:neg.slice(0,-1)+'かった',
 aLink:s+(i?'くて':'で'),aAdv:adv,aSa:s+'さ',aLooks:impression,
 aHear:w+(i?'':'だ')+'そうだ',aToo:s+'すぎる',aBecome:adv+'なる',aIf:s+(i?'ければ':'なら'),aMod:w+(i?'':'な')}
}
function adjGloss(v,f){
 const e=v.en
 return ({aMake:'make it '+e,aMi:miWords[v.jp],aSeem:'a seemingly '+e+' …',aManner:'looking '+e+' while doing something',aN:'isn’t '+e,aP:'was '+e,aNP:'wasn’t '+e,aLink:e+' and…',aAdv:'modify an action or result · '+e,aSa:v.noun,aLooks:'looks '+e,aHear:'I hear it’s '+e,aToo:'too '+e,aBecome:'become '+e,aIf:'if it’s '+e,aMod:e+' + noun'})[f]
}
const adjLessons=[
 ['Describe a noun','aMod aLink','Keep the final い before a noun. Add な to a な-adjective, even きれい. To connect two descriptions, change い to くて or use で after a な-adjective.','大きい きれい 安い 静か','小さい店で、静かな音楽が流れている。|ちいさいみせで、しずかなおんがくがながれている。|Quiet music is playing in a small shop.','この店は安くておいしい。|このみせはやすくておいしい。|This place is cheap and the food is delicious.','駅は便利でにぎやかだ。|えきはべんりでにぎやかだ。|The station is convenient and lively.','adjectives'],
 ['Yesterday and today','aN aP aNP','Replace the final い with くない, かった or くなかった. For な-adjectives use じゃない, だった or じゃなかった. The stem of いい changes to よ.','寒い 静か いい きれい','今日は寒くない。|きょうはさむくない。|It isn’t cold today.','昨日の試合はよかった。|きのうのしあいはよかった。|Yesterday’s match was good.','朝の駅は静かじゃなかった。|あさのえきはしずかじゃなかった。|The station wasn’t quiet this morning.','adjectives'],
 ['How things change','aAdv aBecome','To modify a verb, replace い with く or add に to a な-adjective. Put なる after this form for a change that happens. With する, someone causes the change.','早い 静か いい 上手','もう少し早く来て。|もうすこしはやくきて。|Come a little earlier.','部屋が静かになった。|へやがしずかになった。|The room grew quiet.','音を小さくした。|おとをちいさくした。|I turned down the volume.','adverbs'],
 ['Name a quality','aSa','Drop the final い or the linking な, then add さ. The result is a noun for a quality or its degree. いい becomes よさ. With 大きさ, ask about size in either direction.','高い 大きい 便利 いい','箱の大きさを測った。|はこのおおきさをはかった。|I measured the size of the box.','この町のよさは何ですか。|このまちのよさはなんですか。|What’s good about this town?','電車の便利さに驚いた。|でんしゃのべんりさにおどろいた。|I was surprised by how convenient the trains were.','sa'],
 ['Looks like or heard?','aLooks aHear','Use the stem with そう for an impression. いい becomes よさそう. To pass on information, keep the full plain statement before そうだ, including だ after a な-adjective.','おいしい 元気 いい 静か','このパン、おいしそう！|このぱん、おいしそう！|This bread looks delicious!','姉によると、ここのパンはおいしいそうだ。|あねによると、ここのぱんはおいしいそうだ。|My sister says the bread here is delicious.','先生の話では、駅前は静かだそうだ。|せんせいのはなしでは、えきまえはしずかだそうだ。|My teacher says it’s quiet by the station.','similarity'],
 ['Limits and conditions','aToo aIf','Attach すぎる to the stem to say something exceeds a limit. For a condition, replace い with ければ or add なら after a な-adjective. For いい, use よければ.','高い 簡単 いい 静か','この靴は高すぎる。|このくつはたかすぎる。|These shoes are too expensive.','安ければ、二つ買います。|やすければ、ふたつかいます。|If they’re cheap, I’ll buy two.','静かなら、ここで勉強しよう。|しずかなら、ここでべんきょうしよう。|If it’s quiet, let’s study here.','amount'],
 ['Make a change','aMake','When someone changes something deliberately, use を and the adjective’s adverbial form plus する. Compare 音が小さくなる, the sound gets quieter, with 音を小さくする, someone turns it down. For な adjectives, keep に.','小さい 短い 静か きれい','音を小さくしてください。|おとをちいさくしてください。|Please turn down the volume.','前髪を少し短くした。|まえがみをすこしみじかくした。|I had my bangs cut a little shorter.','お客さんが来る前に、部屋をきれいにする。|おきゃくさんがくるまえに、へやをきれいにする。|I’ll tidy the room before the guests arrive.','surunaru'],
 ['Weight or significance?','aMi','Use さ to talk about a degree, as in 荷物の重さ, the weight of luggage. Some words have an established noun in み for a quality you experience, as in 言葉の重み, the weight of someone’s words. Meanings can overlap. Learn each み word individually. This drill uses five common い adjectives.','重い 甘い 辛い 暖かい 悲しい','このスープは玉ねぎの甘みがある。|このすーぷはたまねぎのあまみがある。|This soup has a sweetness from the onions.','先生の言葉には重みがある。|せんせいのことばにはおもみがある。|My teacher’s words carry weight.','友達の手紙に暖かみを感じた。|ともだちのてがみにあたたかみをかんじた。|I felt warmth in my friend’s letter.','mi'],
 ['How it looks in motion','aSeem aManner','Build the impression first. 楽しい becomes 楽しそう. Add な before a noun and に before a verb. Compare 楽しそうな子, a child who looks happy, with 楽しそうに遊ぶ, playing with visible delight. With 楽しく遊ぶ you describe having fun directly.','楽しい 元気 うれしい おいしい','楽しそうな声が聞こえる。|たのしそうなこえがきこえる。|I can hear cheerful voices.','妹はうれしそうに笑った。|いもうとはうれしそうにわらった。|My sister smiled with delight.','おいしそうなパンを買った。|おいしそうなぱんをかった。|I bought some delicious-looking bread.','similarity']
].map(([title,fs,rule,ws,...lines],id)=>{
 const source=lines.pop()
 return {id,title,forms:fs.split(' '),rule,examples:ws.split(' ').map(w=>adjectives.find(v=>v.jp===w)),lines:lines.map(t=>t.split('|')),url:source==='mi'?'https://imabi.org/adjective-nominalization/':source==='sa'?'https://www.tofugu.com/japanese-grammar/adjective-suffix-sa/':'https://guidetojapanese.org/learn/grammar/'+source}
})
const topicFor=f=>lessonOf(f)||adjLessons.find(l=>l.forms.includes(f))
function adjectiveBook(){
 const p=adjProgress()
 page(`<div class="narrow column"><div class="spread top">${back()}${btn('Mix all forms',"configure('adj')",'btn subtle')}</div>
 <div class="orchard"><div><div class="eyebrow">Pack 03 · 形容詞</div><h1>Adjective garden</h1><p>40 adjectives · ${adjForms.length} patterns</p><div class="mt8">${p.known} / 40 correct ${meter(p.known,40)}</div></div>${foxArt('happy')}</div>
 <section class="box">${adjLessons.map(l=>`<button class="lessonRow" onclick="adjLesson(${l.id})"><span class="node">${two(l.id+1)}</span><span class="grow">${l.title}<small>${l.forms.map(f=>labels[f].split(' · ').at(-1)).join(' / ')}</small></span>${gardenScore(l)}${icon('right')}</button>`).join('')}</section>
 <div class="spread"><h2>Vocabulary</h2>${btn('Try scenarios',"gardenScenes()",'chip')}</div><div class="wordgrid">${adjectives.map(v=>`<button class="box word" onclick="adjDetail(${v.id})"><span class="spread"><b class="jp">${v.jp}</b><span class="tag">${names[v.type].at(0)}</span></span><span class="reading">${v.kana}</span><small>${v.en} · ${names[v.type]}</small></button>`).join('')}</div></div>`)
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
 page(`<div class="narrow column">${back('adjectives','Adjective garden')}<article class="box lessonBody column"><div><div class="eyebrow">Adjectives · ${two(id+1)} / ${two(adjLessons.length)}</div><h1>${l.title}</h1></div><div class="tip">${l.rule}</div>${gardenContrast(id)}${grammarTable(l.examples,l.forms)}${examplesBlock(l.lines)}
 <div class="flex wrap">${btn('Practice this lesson '+icon('next'),"configure('adj',-1,"+id+")",'btn primary')}${btn('Reply in context','gardenScenes('+id+')','btn')}</div><div class="spread wrap"><a class="small" target="_blank" rel="noopener" href="${l.url}">Further reading · ${id===7?'IMABI':id===3?'Tofugu':'Tae Kim'}</a>${id<adjLessons.length-1?btn('Next lesson','adjLesson('+(id+1)+')','link'):''}</div></article></div>`)
}

function gardenScore(l){
 const rows=Object.entries(state.cards).filter(([k])=>l.forms.includes(k.split('/')[1]))
 const total=rows.reduce((n,[,c])=>n+c.total,0)
 const right=rows.reduce((n,[,c])=>n+c.correct,0)
 if(!total)return ''
 return '<span class="gardenScore">'+pct(right,total)+'<small>'+right+' / '+total+'</small></span>'
}
function gardenScenes(id=-1){
 configure('scene')
 $('#scope').value=id<0?'a':'garden'+id
}
function gardenContrast(id){
 const pair=[
  ['静かな部屋','a quiet room','静かで広い','quiet and spacious'],
  ['よくない','isn’t good','よくなかった','wasn’t good'],
  ['静かに歩く','walk quietly','静かになる','get quiet'],
  ['山が高い','the mountain is high','山の高さ','the mountain’s height'],
  ['おいしそう','looks delicious','おいしいそうだ','I hear it’s delicious'],
  ['高すぎる','too expensive','安ければ','if it’s cheap'],
  ['音が小さくなる','the volume drops','音を小さくする','turn the volume down'],
  ['荷物の重さ','weight on a scale','約束の重み','weight of a promise'],
  ['楽しそうな人','a happy-looking person','楽しそうに話す','talk with visible delight']
 ][id]
 return '<div class="gardenPair">'+[0,2].map((j,i)=>'<div>'+pixel(i?'lantern':'star',21)+'<b lang="ja">'+pair[j]+'</b><small>'+pair[j+1]+'</small></div>').join('')+'</div>'
}
