'use strict'
// Two additional contexts for each lesson, in campaign order.
const moreExamples=`
毎晩、本を読みます。|まいばん、ほんをよみます。|I read every night.
明日は学校に来ますか。|あしたはがっこうにきますか。|Are you coming to school tomorrow?
コーヒーは飲みません。|こーひーはのみません。|I don’t drink coffee.
今夜は帰りません。|こんやはかえりません。|I won’t be coming home tonight.
時間がない。|じかんがない。|I don’t have time.
妹はまだ起きない。|いもうとはまだおきない。|My little sister still won’t get up.
昨日、海で泳いだ。|きのう、うみでおよいだ。|I swam in the sea yesterday.
もう昼ご飯を食べた？|もうひるごはんをたべた？|Have you had lunch yet?
今日は雨が降らなかった。|きょうはあめがふらなかった。|It didn’t rain today.
結局、その靴は買わなかった。|けっきょく、そのくつはかわなかった。|In the end I didn’t buy those shoes.
図書館で本を借りました。|としょかんでほんをかりました。|I borrowed a book at the library.
先週は学校に行きませんでした。|せんしゅうはがっこうにいきませんでした。|I didn’t go to school last week.
手を洗って、ご飯を食べよう。|てをあらって、ごはんをたべよう。|Let’s wash our hands and eat.
本を読んで、寝た。|ほんをよんで、ねた。|I read a book and went to bed.
このボタンを押してください。|このぼたんをおしてください。|Please press this button.
まだ開けないでください。|まだあけないでください。|Please don’t open it yet.
弟は何を読んでいるの？|おとうとはなにをよんでいるの？|What’s your little brother reading?
その時、私は寝ていた。|そのとき、わたしはねていた。|I was sleeping at the time.
もう一度会いたい。|もういちどあいたい。|I want to meet again.
まだ帰りたくない。|まだかえりたくない。|I don’t want to go home yet.
ここで少し休もう。|ここですこしやすもう。|Let’s rest here for a bit.
では、始めましょう。|では、はじめましょう。|Well then, let’s get started.
一人で行けるよ。|ひとりでいけるよ。|I can go on my own.
納豆も食べられる。|なっとうもたべられる。|I can even eat natto.
雨が降ったら、家で遊ぼう。|あめがふったら、いえであそぼう。|If it rains, let’s play indoors.
仕事が終わったら、連絡します。|しごとがおわったら、れんらくします。|I’ll get in touch when I finish work.
ここを曲がれば、駅が見える。|ここをまがれば、えきがみえる。|If you turn here, you can see the station.
練習すれば、上手になる。|れんしゅうすれば、じょうずになる。|If you practice, you’ll improve.
窓を開けてもいい？|まどをあけてもいい？|Can I open the window?
ここで泳いではいけない。|ここでおよいではいけない。|Swimming isn’t allowed here.
もう帰らなければならない。|もうかえらなければならない。|I have to go home now.
今日は来なくてもいいよ。|きょうはこなくてもいいよ。|You don’t need to come today.
早く逃げろ！|はやくにげろ！|Get out of here, quick!
そこから動くな！|そこからうごくな！|Don’t move from there!
この靴を履いてみる。|このくつをはいてみる。|I’ll try these shoes on.
先に地図を見ておく。|さきにちずをみておく。|I’ll check the map beforehand.
約束を忘れてしまった。|やくそくをわすれてしまった。|I forgot our appointment.
全部飲んでしまった。|ぜんぶのんでしまった。|I ended up drinking it all.
友達にパーティーに誘われた。|ともだちにぱーてぃーにさそわれた。|A friend invited me to a party.
この本は世界中で読まれている。|このほんはせかいじゅうでよまれている。|This book is read all over the world.
子どもを早く寝させる。|こどもをはやくねさせる。|I make the children go to bed early.
少し考えさせてください。|すこしかんがえさせてください。|Please let me think for a bit.
毎朝、走らせられる。|まいあさ、はしらせられる。|I’m made to run every morning.
嫌いな野菜を食べさせられる。|きらいなやさいをたべさせられる。|I’m made to eat vegetables I dislike.
暗くて、地図が読めなかった。|くらくて、ちずがよめなかった。|It was too dark to read the map.
昨日は参加できませんでした。|きのうはさんかできませんでした。|I couldn’t attend yesterday.
京都に住みたかった。|きょうとにすみたかった。|I wanted to live in Kyoto.
本当は別れたくなかった。|ほんとうはわかれたくなかった。|I really didn’t want to break up.
みんなの前で歌わせられた。|みんなのまえでうたわせられた。|They made me sing in front of everyone.
今回は残業させられなかった。|こんかいはざんぎょうさせられなかった。|This time I wasn’t made to work overtime.
`.trim().split('\n').map(s=>s.split('|'))
const extraWords={0:'帰る 書く',1:'する ある',2:'食べる 買う 待つ 飲む 帰る いる',3:'買う 読む 書く 話す 食べる する 来る',6:'泳ぐ 読む 書く 食べる する 来る'}
function grammarTable(vs,fs){
 return fs.map(f=>`<div><h3 class="subform">${labels[f]}</h3><div class="tableWrap"><table><thead><tr><th>Word</th><th>Group</th><th>Result</th><th><span class="sr">Play</span></th></tr></thead><tbody>${vs.filter(v=>valid(v,f)).map(v=>{
 const k=forms(v,true)[f],j=forms(v)[f]
 return `<tr><td><b lang="ja">${v.jp}</b><small>${v.kana===v.jp?'':v.kana+' · '}${v.en}</small></td><td>${v.adj?names[v.type][0]:names[v.type].split(' · ')[0]}</td><td><strong lang="ja">${j}</strong><small>${k===j?'':k}</small></td><td>${audioBtn(k,j)}</td></tr>`
 }).join('')}</tbody></table></div></div>`).join('')
}
function examplesBlock(lines){
 return `<section><h2 class="mb">In conversation</h2>${lines.map(([j,k,e])=>`<div class="example flex"><div class="grow"><div class="jp" lang="ja">${j}</div><span class="reading">${k}</span><small>${e}</small></div>${audioBtn(k)}</div>`).join('')}</section>`
}
function verbGuide(l){
 const vs=[...l.examples,...(extraWords[l.id]||'').split(' ').map(w=>verbs.find(v=>v.jp===w)).filter(Boolean)]
 return `<details><summary>Vocabulary · 10 new verbs</summary><table><tbody>${verbs.slice(l.id*10,l.id*10+10).map(v=>`<tr><td><b>${v.jp}</b><small>${v.kana}</small></td><td>${v.en}<small>${names[v.type]}</small></td><td>${audioBtn(v.kana,v.jp)}</td></tr>`).join('')}</tbody></table></details>
 <div class="tip"><h3>How to build it</h3><p>${l.rule}</p></div>${extraChart(l)}
 ${grammarTable(vs,l.forms)}
 ${examplesBlock([[l.jp,l.kana,l.en],...moreExamples.slice(l.id*2,l.id*2+2)])}`
}
// Supply the missing expression. Each English cue specifies intent and register.
const situations=`
行く|couldnt|昨日のライブ、どうだった？|How was the show?|熱が出て、＿。|You were too sick to go. Explain that you couldn’t, casually.|行かなかった only reports that you didn’t go. The fever prevented you from going.
行く|np|映画、見た？|Did you see the film?|ううん、結局＿。|You chose to stay home. Say you didn’t go, casually.|行けなかった implies an obstacle. Here the decision was yours.
買う|prep|明日の切符は？|What about tomorrow’s tickets?|今日のうちに＿。|Tell a friend you’ll buy them ahead of time.|ておく marks preparation for a later event.
着る|try|サイズはどう？|How’s the size?|まだ分からない。ちょっと＿。|Try the jacket on to find out. Use plain speech.|てみる tests the result. ておく would suggest preparing.
撮る|may|ここで何をしたいの？|What do you want to do here?|写真を＿ですか。|Ask politely for permission to take photos.|もいい asks whether taking a photo is allowed. The sentence supplies ですか.
触る|forbid|この絵、触っていい？|Can I touch this painting?|美術館では絵に＿。|State the museum’s prohibition in plain speech.|なくてもいい would make touching optional. The rule actually forbids it.
来る|free|明日も来るの？|Should I come tomorrow too?|休みだから、＿よ。|Tell a friend there’s no need to come.|なくてもいい removes an obligation. It still leaves the choice open.
提出する|must|この書類、いつまで？|When is this paperwork due?|今日中に＿。|You have to submit it today. Use the full plain obligation.|なければならない makes the deadline a requirement.
開ける|dont|窓を開けましょうか。|Shall I open the window?|寒いので、＿。|Politely ask them not to open it. Use ください.|A request to refrain takes ないでください.
待つ|req|今、出てもいいですか。|Can I leave now?|あと五分だけ＿。|Politely ask them to wait five more minutes. Use ください.|待つ changes to 待って before ください.
飲む|oops|私のジュースは？|Where’s my juice?|ごめん、間違えて＿。|You regret drinking it by accident. Use the full plain form.|しまった adds a sense of regret or unintended completion.
食べる|was|電話した時、何してた？|What were you doing when I called?|晩ご飯を＿。|You were in the middle of dinner. Give the full casual form.|The phone call interrupted an activity already in progress.
読む|ing|今、何してる？|What are you doing now?|本を＿。|You’re reading right now. Give the full casual form.|読んだ would imply you finished. 読んでいる puts us inside the action.
泳ぐ|can|海は大丈夫？|Are you OK in the sea?|うん、遠くまで＿よ。|Tell a friend you can swim a long way.|The e-row stem expresses ability, not a plan to swim.
帰る|vol|もう遅いね。|It’s late, isn’t it?|うん、一緒に＿。|Suggest going home together to a close friend.|The casual invitation uses the o row for this godan verb.
始める|lets|全員そろいましたか。|Is everyone here?|はい、では＿。|Invite your colleagues to begin, politely.|ましょう is a polite suggestion to the group.
着く|tara|いつ電話すればいい？|When should I call?|駅に＿、電話して。|Have them call once they arrive. Use the completed event as the trigger.|たら can mark the point after arrival. The phone call follows.
降る|past|道がぬれてるね。|The road’s wet, isn’t it?|夜中に雨が＿。|Tell a friend it rained during the night.|The rain is over. 降る is godan, so its plain past has a small っ.
会う|wanted|昨日、誰に会いたかった？|Who did you want to see yesterday?|高校の友達に＿。|Tell a friend you wanted to meet your old classmates.|Past tense belongs to the wish. It doesn’t tell us whether you met.
書く|made|その反省文、自分で書いたの？|Did you write that apology voluntarily?|いや、先生に＿。|The teacher made you write it. Use the full casual past.|The causative identifies pressure. The passive puts you on the receiving end.
食べる|cause|子どもが野菜を嫌がったら？|What if the kids resist vegetables?|少しだけ＿。|Say you’ll make them eat a little. Use the plain form.|The speaker is directing another person to act.
待つ|forced|あの店、いつも混んでる？|Is that place always busy?|うん、毎回三十分も＿。|They make you wait every time. Use the full uncontracted form.|待たされる is common in speech. Here we practice the full chain.
おいしい|aLooks|そのケーキ、どう？|What do you think of the cake?|まだ食べてないけど、＿！|You’ve only seen it. Say it looks delicious, ending in そう.|Drop the final い. You are describing an impression.
おいしい|aHear|その店、どう？|How’s that restaurant?|兄によると、カレーが＿。|Relay what your brother told you about the curry. Use plain hearsay.|Keep the entire adjective before そうだ when reporting someone’s words.
静か|aHear|駅前のホテルはどう？|How’s the hotel near the station?|口コミによると、夜は＿。|Report that reviews say it’s quiet at night. Use plain hearsay.|Keep だ before そうだ when reporting a な-adjective.
いい|aLooks|この席はどう？|How about this seat?|うん、ここは＿。|From what you see, it looks good. End in そう.|いい uses the special stem よさ for this impression.
静か|aAdv|赤ちゃんは寝た？|Is the baby asleep?|うん、＿話して。|Ask them to speak quietly.|The missing word describes how to speak. A な-adjective takes に.
高い|aSa|何を測るの？|What are you measuring?|机の＿を測る。|You’re measuring the height of the desk.|さ turns the quality into the dimension being measured.
きれい|aMod|どんな部屋がいい？|What kind of room do you want?|＿部屋がいい。|Say you want a clean room.|Despite its last sound, きれい needs な before a noun.
忙しい|aNP|昨日はどうだった？|How was yesterday?|昨日はあまり＿。|Tell a friend you weren’t very busy.|The negative くない changes to くなかった in the past.
簡単|aToo|初級でいい？|Is the beginner class OK?|いや、私には＿。|It’s too easy for you. Use the plain form.|すぎる describes an excess. Drop な before it.
安い|aIf|この傘、買う？|Will you buy this umbrella?|もっと＿、買うよ。|You’ll buy it if it’s cheaper. Use the ば pattern.|Replace the last い with ければ.
`.trim().split('\n').map((line,id)=>{
 const [word,f,question,en,reply,cue,why]=line.split('|')
 return {v:[...verbs.slice(0,250),...adjectives].find(x=>x.jp===word),f,scene:{id,question,en,reply,cue,why}}
})
