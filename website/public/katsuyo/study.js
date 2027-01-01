'use strict'
// Append categories and cards without changing their stored numeric IDs.
const studyWords={},studySections=[
 ['nai','Building the ない form','Negatives','ない','Start by checking the verb group. The final る alone cannot tell you which rule to use.'],
 ['numbers','Numbers','Numbers','数字','Read numbers in groups of four digits. A single ten is 十, a hundred is 百 and a thousand is 千. At 10,000 a new unit starts with 一万.'],
 ['counters','Counting things','Counters','助数詞','Choose a counter for the object, then say the whole quantity. 本 changes sound in 一本, 三本 and 六本. People and the general つ series have special readings.'],
 ['pairs','Transitive & intransitive','Verb pairs','自他','Use a transitive verb when someone acts on an object. In these examples を marks that object. With the paired intransitive verb, が marks what changes. The change can have a cause even when nobody is named.'],
 ['keigo','Respectful speech','Respect','尊敬語','Keigo is the wider system of respectful language. です and ます make a statement polite to your listener. 尊敬語 also shows respect for the person performing the action. Use these forms for a guest or teacher.'],
 ['humble','Humble speech','Humble','謙譲語','When describing your own side, 伺う and 拝見する honor the person connected with your action. 参る, 申す and いたす make your own statements formal to the listener. Pay attention to who acts and whom you are addressing.']
].map(([slug,title,short,mark,intro],id)=>({slug,title,short,mark,intro,id,cards:[]}))
labels.usage='In context'
function learnCard(section,question,cue,jp,kana,en,note,choices=[],alts=[],group=''){
 const t=studySections[section],id=1000*(section+1)+t.cards.length
 const v={study:true,id,section,question,cue,jp,kana,en,note,choices,alts,group}
 studyWords[id]=v;t.cards.push({v,f:'usage'})
}
const naiRules=`
Ichidan|Drop る + ない|食べる|食べない|たべない
Ichidan|Drop る + ない|いる|いない|いない
Godan う|う → わ + ない|買う|買わない|かわない
Godan く|く → か + ない|書く|書かない|かかない
Godan ぐ|ぐ → が + ない|泳ぐ|泳がない|およがない
Godan す|す → さ + ない|話す|話さない|はなさない
Godan つ|つ → た + ない|待つ|待たない|またない
Godan ぬ|ぬ → な + ない|死ぬ|死なない|しなない
Godan ぶ|ぶ → ば + ない|遊ぶ|遊ばない|あそばない
Godan む|む → ま + ない|飲む|飲まない|のまない
Godan る|る → ら + ない|帰る|帰らない|かえらない
Irregular|する → し + ない|する|しない|しない
Compound|Change only する|勉強する|勉強しない|べんきょうしない
Irregular|くる → こ + ない|来る|来ない|こない
Exception|Replace the whole verb|ある|ない|ない
`.trim().split('\n').map(s=>s.split('|'))
for(const [group,rule,base,j,k] of naiRules)learnCard(0,base,group+' · Make the plain negative.',j,k,base+' → '+j,rule)
const numbers=`
0 零 れい ぜろ
1 一 いち
2 二 に
3 三 さん
4 四 よん し
5 五 ご
6 六 ろく
7 七 なな しち
8 八 はち
9 九 きゅう く
10 十 じゅう
11 十一 じゅういち
14 十四 じゅうよん じゅうし
17 十七 じゅうなな じゅうしち
19 十九 じゅうきゅう じゅうく
20 二十 にじゅう
38 三十八 さんじゅうはち
46 四十六 よんじゅうろく
75 七十五 ななじゅうご
99 九十九 きゅうじゅうきゅう きゅうじゅうく
100 百 ひゃく
105 百五 ひゃくご
230 二百三十 にひゃくさんじゅう
300 三百 さんびゃく
600 六百 ろっぴゃく
800 八百 はっぴゃく
1000 千 せん いっせん
2025 二千二十五 にせんにじゅうご
3000 三千 さんぜん
5800 五千八百 ごせんはっぴゃく
8000 八千 はっせん
10000 一万 いちまん
12000 一万二千 いちまんにせん
100000 十万 じゅうまん
1000000 百万 ひゃくまん
100000000 一億 いちおく
`.trim().split('\n').map(s=>s.split(' '))
for(const [n,j,k,...alt] of numbers){
 const digits=Number(n).toLocaleString('en-US')
 learnCard(1,digits,'Give the Japanese reading in kana.',k,k,digits+' · '+j,'Read '+j+' as '+[k,...alt].join(' or ')+'.',[],alt)
}
const counters=`
人|people|ひとり ふたり さんにん よにん ごにん ろくにん ななにん/しちにん はちにん きゅうにん/くにん じゅうにん
本|pencils|いっぽん にほん さんぼん よんほん ごほん ろっぽん ななほん はっぽん/はちほん きゅうほん じゅっぽん/じっぽん
枚|sheets of paper|いちまい にまい さんまい よんまい ごまい ろくまい ななまい はちまい きゅうまい じゅうまい
冊|books|いっさつ にさつ さんさつ よんさつ ごさつ ろくさつ ななさつ はっさつ/はちさつ きゅうさつ じゅっさつ/じっさつ
匹|cats|いっぴき にひき さんびき よんひき ごひき ろっぴき ななひき はっぴき/はちひき きゅうひき じゅっぴき/じっぴき
個|eggs|いっこ にこ さんこ よんこ ごこ ろっこ ななこ はっこ/はちこ きゅうこ じゅっこ/じっこ
つ|items in general|ひとつ ふたつ みっつ よっつ いつつ むっつ ななつ やっつ ここのつ とお
台|cars|いちだい にだい さんだい よんだい ごだい ろくだい ななだい はちだい きゅうだい じゅうだい
`.trim().split('\n').map(s=>s.split('|'))
for(const [counter,noun,readings] of counters){
 readings.split(' ').forEach((value,i)=>{
  const [k,...alts]=value.split('/'),written=numbers[i+1][1]+(counter==='つ'&&i===9?'':counter)
  learnCard(2,String(i+1)+' × '+noun,'Give the whole quantity in kana. Use '+counter+'.',k,k,written+' · '+noun,'For '+noun+' use '+counter+'. '+written+' is read '+[k,...alts].join(' or ')+'.',[],alts,counter)
 })
}
const pairs=`
ドア|開ける|あける|開く|あく|open
窓|閉める|しめる|閉まる|しまる|close
授業|始める|はじめる|始まる|はじまる|start
電気|つける|つける|つく|つく|switch on
電気|消す|けす|消える|きえる|go out
時計|壊す|こわす|壊れる|こわれる|break
車|止める|とめる|止まる|とまる|stop
予定|変える|かえる|変わる|かわる|change
おもちゃ|直す|なおす|直る|なおる|be fixed
値段|上げる|あげる|上がる|あがる|rise
値段|下げる|さげる|下がる|さがる|fall
コップ|割る|わる|割れる|われる|break
鍵|落とす|おとす|落ちる|おちる|drop
荷物|届ける|とどける|届く|とどく|arrive
お湯|沸かす|わかす|沸く|わく|boil
人数|増やす|ふやす|増える|ふえる|increase
`.trim().split('\n').map(s=>s.split('|'))
for(const [obj,t,tk,i,ik,sense] of pairs){
 const action=({消す:'switch off',直す:'fix',上げる:'raise',下げる:'lower',届ける:'deliver'})[t]||sense
 const note=obj+'を'+t+' · someone acts on the object.<br>'+obj+'が'+i+' · the subject undergoes the change.'
 learnCard(3,obj+'を＿＿','Someone acts on the object. Give the dictionary form for “'+action+'”.',t,tk,'Transitive · '+obj+'を'+t,note,[t,i])
 learnCard(3,obj+'が＿＿','What happens to the subject? Give the dictionary form for “'+sense+'”.',i,ik,'Intransitive · '+obj+'が'+i,note,[i,t])
 learnCard(3,obj+'＿'+t,'Which particle marks the direct object?','を','を',obj+'を'+t,note,['が','を','に','で'])
 learnCard(3,obj+'＿'+i,'Which particle marks what changes?','が','が',obj+'が'+i,note,['を','が','で','に'])
}
const registers=`
行く|go|行きます|いらっしゃいます|いらっしゃいます|参ります|まいります|先生は会場へ＿。|私は先に会場へ＿。
来る|come|来ます|いらっしゃいます|いらっしゃいます|参ります|まいります|お客様は何時に＿か。|私は大阪から＿。
いる|be present|います|いらっしゃいます|いらっしゃいます|おります|おります|社長は今、会社に＿か。|私は受付に＿。
言う|say|言います|おっしゃいます|おっしゃいます|申します|もうします|先生はいつもそう＿。|初めまして。田中と＿。
する|do|します|なさいます|なさいます|いたします|いたします|休日は何を＿か。|ご案内は私が＿。
見る|look at|見ます|ご覧になります|ごらんになります|拝見します|はいけんします|先生もこの資料を＿か。|お送りいただいた資料を＿。
食べる|eat|食べます|召し上がります|めしあがります|いただきます|いただきます|お客様は何を＿か。|では、こちらの料理を＿。
飲む|drink|飲みます|召し上がります|めしあがります|いただきます|いただきます|コーヒーを＿か。|私はお茶を＿。
読む|read|読みます|お読みになります|およみになります|拝読します|はいどくします|先生もこの記事を＿か。|先生の論文を＿。
会う|meet|会います|お会いになります|おあいになります|お目にかかります|おめにかかります|先生は明日、誰に＿か。|来週、先生に＿。
聞く|ask|聞きます|お聞きになります|おききになります|伺います|うかがいます|先生は誰に＿か。|詳しいことは先生に＿。
訪ねる|visit|訪ねます|お訪ねになります|おたずねになります|伺います|うかがいます|先生はいつ京都のご友人を＿か。|明日、先生のお宅に＿。
`.trim().split('\n').map(s=>s.split('|'))
for(const [base,en,p,h,hk,m,mk,hq,mq] of registers){
 const note=base+' → '+p+' (polite) · '+h+' (respectful) · '+m+' (humble or formal).'
 learnCard(4,hq,'A guest or teacher acts. Use respectful '+base+' (“'+en+'”).',h,hk,hq.replace('＿',h),note,[p,h,m])
 learnCard(5,mq,'You act. Use humble or formal '+base+' (“'+en+'”).',m,mk,mq.replace('＿',m),note,[p,h,m],base==='訪ねる'?['お訪ねします','おたずねします']:[])
}
const tableOf=(heads,rows)=>`<div class="tableWrap studyTable"><table><thead><tr>${heads.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
function naiChart(){
 return `<section class="naiChart"><h2>How to build ない</h2><p class="mb">For godan verbs, move the last kana to its あ-row partner. Watch out for う → わ. Compare 帰る → 帰らない with 食べる → 食べない.</p>
 ${tableOf(['Group','Build','Result'],naiRules.map(([g,rule,w,j,k])=>[g,rule,'<b>'+w+' → '+j+'</b><small>'+k+'</small>']))}
 <h3 class="mt">Which negative fits?</h3>${tableOf(['Situation','Construction','Example'],[
 ['To a friend','Plain · ない','今日は行かない。<small>I’m not going today.</small>'],
 ['To a teacher','Polite · ません','今日は行きません。<small>I won’t go today.</small>'],
 ['It didn’t happen','ない → なかった','昨日は行かなかった。<small>I didn’t go yesterday.</small>'],
 ['A polite request','ない + でください','行かないでください。<small>Please don’t go.</small>'],
 ['No need','ない → なくてもいい','行かなくてもいい。<small>You don’t have to go.</small>'],
 ['Nothing there','ある → ない','時間がない。<small>There’s no time.</small>'],
 ['Nobody there','いる → いない','猫がいない。<small>The cat isn’t here.</small>']])}</section>`
}
function studyIndex(){
 return `<div class="studyIndex">${studySections.map(t=>`<button class="box" onclick="studyPage(${t.id})"><b>${t.mark}</b><span>${t.title}<small>${t.cards.length} prompts</small></span>${icon('right',16)}</button>`).join('')}</div>`
}
function studyContent(id){
 if(!id)return naiChart()
 if(id===1)return tableOf(['Number','Kanji','Reading'],numbers.map(([n,j,...k])=>[Number(n).toLocaleString('en-US'),j,k.join(' / ')]))
 if(id===2)return '<div class="tip">猫が三匹いる。<small>There are three cats. 三匹 is さんびき.</small>紙を二枚ください。<small>Two sheets of paper, please.</small></div>'+counters.map(([c,n,r],i)=>`<details ${i<2?'open':''}><summary>${c} · ${n}</summary>${tableOf(['Count','Reading'],r.split(' ').map((k,j)=>[numbers[j+1][1]+(c==='つ'&&j===9?'':c),k.replace('/',' / ')]))}</details>`).join('')
 if(id===3)return '<div class="tip">私がドアを開けた。<small>I opened the door.</small>ドアが開いた。<small>The door opened. Here 開く is あく.</small></div>'+tableOf(['Object','Transitive','Intransitive'],pairs.map(([o,t,tk,v,vk,sense])=>[o+'<small>'+sense+'</small>','を'+t+'<small>'+tk+'</small>','が'+v+'<small>'+vk+'</small>']))
 return `<div class="tip">${id===4?'先生は資料をご覧になります。<small>The teacher will look at the document.</small>いらっしゃる, おっしゃる and なさる take います in their polite forms.':'私が資料を拝見します。<small>I’ll look at the document.</small>Use 伺います when visiting someone you are honoring. 参ります expresses movement formally to the listener.'}</div>`+
 tableOf(['Plain','Polite','Respectful','Humble / formal'],registers.map(([w,e,p,h,hk,m,mk])=>[w+'<small>'+e+'</small>',p,h+'<small>'+hk+'</small>',m+'<small>'+mk+'</small>']))+
 btn(id===4?'Compare humble speech':'Compare respectful speech','studyPage('+(id===4?5:4)+')','btn')
}
function studyPage(id){
 section='grammar';activeLesson=null
 const t=studySections[id],source=id===0?'https://guidetojapanese.org/learn/grammar/negativeverbs':id<3?'https://guidetojapanese.org/learn/complete/counting':id===3?'https://guidetojapanese.org/learn/complete/transtype':'https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/keigo_tosin.pdf'
 const practice=btn('Practice '+t.short.toLowerCase()+' '+icon('next'),'studySetup('+id+')','btn primary')
 page(`<div class="narrow column">${back('grammar','All grammar')}<article class="box lessonBody column"><div class="eyebrow">${t.mark} · ${t.cards.length} prompts</div><h1>${t.title}</h1><p>${t.intro}</p>${practice}${studyContent(id)}${practice}<a class="small" target="_blank" rel="noopener" href="${source}">Further reading · ${id<4?'Tae Kim':'Agency for Cultural Affairs'}</a></article></div>`)
}
function studySetup(id){
 const t=studySections[id]
 show(t.title,`<div class="stack">${id===2?'<label>Counter<select id="counterType"><option value="">All counters</option>'+counters.map(([c,n])=>'<option value="'+c+'">'+c+' · '+n+'</option>').join('')+'</select></label>':''}${roundSize()}${btn('Start drill '+icon('next'),'startStudy('+id+')','btn primary')}</div>`)
}
function startStudy(id){
 const group=$('#counterType')?.value||'',n=+$('#length').value
 const pool=studySections[id].cards.filter(c=>!group||c.v.group===group)
 const refill=()=>{
  if(id!==0)return shuffled(pool)
  const core=['する','来る','ある','買う',pick(['食べる','いる'])]
  const must=pool.filter(c=>core.includes(c.v.question))
  const rest=shuffled(pool.filter(c=>!must.includes(c)))
  return shuffled([...must,...rest.slice(0,(n||15)-must.length)])
 },cards=refill()
 while(cards.length<n)cards.push(...refill())
 begin('study',n?cards.slice(0,n):cards,null,refill,60,{studyId:id,endless:!n,scopeKey:['study',-1,id,group,'',false,'','',n].join('/')})
}
function studyPrompt(r){
 const {v}=r.q
 r.options=shuffled(v.choices)
 return `<div class="eyebrow">${studySections[v.section].mark}</div><h2 class="meaning jp">${v.question}</h2><p>${v.cue}</p>`
}
function studyInput(r){
 return (r.options.length?'<div class="answers jp mb">'+r.options.map((x,i)=>btn(x,'grade('+i+')','answer')).join('')+'</div>':'')+entry('grade()')+btn('Show answer','grade(-1)','link')
}
function studyMatch(v,answer,spoken){
 const a=clean(answer)
 if(spoken&&v.section===1&&[v.question.replaceAll(',',''),v.en.split(' · ')[1]].includes(a))return true
 if(spoken&&v.section===2&&[parseInt(v.question)+v.group,v.en.split(' · ')[0]].includes(a))return true
 return [v.jp,v.kana,romaji(v.kana),...v.alts,...v.alts.map(romaji)].some(s=>clean(s)===a)
}
