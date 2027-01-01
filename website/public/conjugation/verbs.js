// Ten verbs per stop. g/i/s/k = godan, ichidan, suru, kuru.
// x limits stative verbs. The final fields supply idiomatic progressive and passive glosses.
const verbs = `
食べる たべる i eat|ate|eating|eaten
飲む のむ g drink|drank|drinking|drunk
行く いく g go|went
来る くる k come|came
見る みる i watch|watched|watching|watched
する する s do|did|doing|done
話す はなす g speak|spoke|speaking|spoken
聞く きく g listen to|listened to|listening to|listened to
読む よむ g read|read|reading|read
書く かく g write|wrote|writing|written

買う かう g buy|bought|buying|bought
待つ まつ g wait|waited|waiting
帰る かえる g go home|went home
起きる おきる i get up|got up
寝る ねる i sleep|slept|sleeping
会う あう g meet|met|meeting
遊ぶ あそぶ g play|played|playing
働く はたらく g work|worked|working
休む やすむ g rest|rested|resting
勉強する べんきょうする s study|studied|studying

ある ある gx exist (thing)|existed (thing)
いる いる ix be there (person)|was there (person)
分かる わかる gx understand|understood
知る しる gx find out|found out
要る いる gx need|needed
使う つかう g use|used|using|used
教える おしえる i teach|taught|teaching|taught
覚える おぼえる i memorize|memorized|memorizing
忘れる わすれる i forget|forgot||forgotten
思う おもう g think|thought|thinking

走る はしる g run|ran|running
泳ぐ およぐ g swim|swam|swimming
乗る のる g get on|got on
降りる おりる i get off|got off
歩く あるく g walk|walked|walking
着く つく g arrive|arrived
出る でる i leave|left
入る はいる g enter|entered
飛ぶ とぶ g fly|flew|flying
急ぐ いそぐ g hurry|hurried|hurrying

作る つくる g make|made|making|made
切る きる g cut|cut|cutting|cut
洗う あらう g wash|washed|washing|washed
焼く やく g grill|grilled|grilling|grilled
煮る にる i simmer|simmered|simmering|simmered
混ぜる まぜる i mix|mixed|mixing|mixed
入れる いれる i put in|put in|putting in
出す だす g take out|took out|taking out|taken out
選ぶ えらぶ g choose|chose|choosing|chosen
注文する ちゅうもんする s order|ordered|ordering|ordered

払う はらう g pay|paid|paying|paid
売る うる g sell|sold|selling|sold
借りる かりる i borrow|borrowed|borrowing|borrowed
貸す かす g lend|lent|lending|lent
返す かえす g give back|gave back|giving back|given back
渡す わたす g hand over|handed over|handing over|handed over
もらう もらう g receive|received|receiving
あげる あげる i give|gave|giving
くれる くれる ix give me|gave me
届ける とどける i deliver|delivered|delivering|delivered

開ける あける i open|opened|opening|opened
閉める しめる i close|closed|closing|closed
持つ もつ g hold|held|holding|held
置く おく g put down|put down|putting down
取る とる g take|took|taking|taken
立つ たつ g stand up|stood up
座る すわる g sit down|sat down
消す けす g turn off|turned off|turning off|turned off
つける つける i turn on|turned on|turning on|turned on
脱ぐ ぬぐ g take off clothes|took off clothes|taking off clothes

言う いう g say|said|saying|said
伝える つたえる i convey|conveyed|conveying|conveyed
呼ぶ よぶ g call|called|calling|called
送る おくる g send|sent|sending|sent
見せる みせる i show|showed|showing|shown
手伝う てつだう g help out|helped out|helping out
助ける たすける i help|helped|helping|helped
止める とめる i stop something|stopped something|stopping something
押す おす g push|pushed|pushing|pushed
引く ひく g pull|pulled|pulling|pulled

歌う うたう g sing|sang|singing|sung
踊る おどる g dance|danced|dancing
笑う わらう g laugh|laughed|laughing
泣く なく g cry|cried|crying
練習する れんしゅうする s practice|practiced|practicing|practiced
探す さがす g look for|looked for|looking for|sought
考える かんがえる i think over|thought over|thinking over|thought over
話し合う はなしあう g discuss|discussed|discussing|discussed
料理する りょうりする s cook|cooked|cooking|cooked
運転する うんてんする s drive|drove|driving|driven

旅行する りょこうする s travel|traveled|traveling
泊まる とまる g stay overnight|stayed overnight|staying overnight
訪ねる たずねる i visit|visited|visiting|visited
予約する よやくする s reserve|reserved|reserving|reserved
撮る とる g photograph|photographed|photographing|photographed
登る のぼる g climb|climbed|climbing|climbed
楽しむ たのしむ g enjoy|enjoyed|enjoying|enjoyed
試す ためす g try out|tried out|trying out|tried out
習う ならう g learn from a teacher|learned from a teacher|learning from a teacher
集める あつめる i collect|collected|collecting|collected

始める はじめる i start|started|starting|started
終える おえる i finish|finished|finishing|finished
続ける つづける i continue|continued|continuing|continued
やめる やめる i quit|quit
戻る もどる g go back|went back
進む すすむ g move forward|moved forward|moving forward
曲がる まがる g turn|turned|turning
渡る わたる g cross|crossed|crossing
集まる あつまる g gather|gathered|gathering
出かける でかける i go out|went out

弾く ひく g play an instrument|played an instrument|playing an instrument
打つ うつ g hit|hit|hitting|hit
投げる なげる i throw|threw|throwing|thrown
蹴る ける g kick|kicked|kicking|kicked
運ぶ はこぶ g carry|carried|carrying|carried
直す なおす g fix|fixed|fixing|fixed
説明する せつめいする s explain|explained|explaining|explained
答える こたえる i answer|answered|answering
翻訳する ほんやくする s translate|translated|translating|translated
描く えがく g draw|drew|drawing|drawn

降る ふる gx rain|rained|raining
晴れる はれる ix clear up|cleared up
止む やむ gx let up|let up
終わる おわる gx end|ended
始まる はじまる gx begin|began
空く あく gx become available|became available
閉まる しまる gx shut|shut
変わる かわる gx change|changed
届く とどく gx reach its destination|reached its destination
なる なる gx become|became

見つかる みつかる gx turn up|turned up
間に合う まにあう g make it in time|made it in time
足りる たりる ix be enough|was enough
増える ふえる ix increase|increased
減る へる gx decrease|decreased
壊れる こわれる ix break down|broke down
治る なおる gx recover|recovered
勝つ かつ g win|won|winning
負ける まける g lose|lost|losing
困る こまる gx get into trouble|got into trouble

拾う ひろう g pick up|picked up|picking up|picked up
吸う すう g smoke|smoked|smoking
触る さわる g touch|touched|touching
入場する にゅうじょうする s enter the venue|entered the venue|entering the venue
持ち込む もちこむ g bring in|brought in|bringing in|brought in
捨てる すてる i throw away|threw away|throwing away|thrown away
並び替える ならびかえる i rearrange|rearranged|rearranging|rearranged
通る とおる g pass through|passed through|passing through
停める とめる i park|parked|parking|parked
使い切る つかいきる g use up|used up|using up|used up

連絡する れんらくする s get in touch|got in touch|getting in touch
確認する かくにんする s check|checked|checking|checked
提出する ていしゅつする s submit|submitted|submitting|submitted
決める きめる i decide|decided|deciding|decided
参加する さんかする s participate|participated|participating
残る のこる g stay behind|stayed behind|staying behind
準備する じゅんびする s prepare|prepared|preparing|prepared
片付ける かたづける i tidy up|tidied up|tidying up|tidied up
掃除する そうじする s clean|cleaned|cleaning|cleaned
洗濯する せんたくする s do laundry|did laundry|doing laundry

逃げる にげる i run away|ran away|running away
動く うごく g move|moved|moving
黙る だまる g be quiet|was quiet
離れる はなれる i move away|moved away|moving away
守る まもる g protect|protected|protecting|protected
急かす せかす g rush someone|rushed someone|rushing someone
頑張る がんばる g try hard|tried hard|trying hard
起こす おこす g wake someone up|woke someone up|waking someone up
並ぶ ならぶ g line up|lined up|lining up
止まる とまる g come to a stop|came to a stop

着る きる i wear|wore
履く はく g put on shoes|put on shoes|putting on shoes
かぶる かぶる g put on a hat|put on a hat|putting on a hat
合わせる あわせる i match|matched|matching|matched
変える かえる i change something|changed something|changing something
調べる しらべる i look up|looked up|looking up|looked up
比べる くらべる i compare|compared|comparing|compared
測る はかる g measure|measured|measuring|measured
温める あたためる i warm up|warmed up|warming up|warmed up
冷やす ひやす g chill|chilled|chilling|chilled

落とす おとす g drop|dropped|dropping|dropped
なくす なくす g lose something|lost something
間違える まちがえる i make a mistake|made a mistake
壊す こわす g break something|broke something|breaking something
遅れる おくれる ix be late|was late
迷う まよう g get lost|got lost
寝坊する ねぼうする s oversleep|overslept
汚す よごす g get something dirty|got something dirty
残す のこす g leave some|left some|leaving some
逃す のがす g miss|missed||missed

褒める ほめる i praise|praised|praising|praised
叱る しかる g scold|scolded|scolding|scolded
誘う さそう g invite|invited|inviting|invited
頼む たのむ g ask|asked|asking|asked
断る ことわる g refuse|refused|refusing|refused
招く まねく g invite over|invited over|inviting over|invited over
見つける みつける i find|found||found
盗む ぬすむ g steal|stole|stealing|stolen
紹介する しょうかいする s introduce|introduced|introducing|introduced
注意する ちゅういする s warn|warned|warning|warned

育てる そだてる i raise|raised|raising|raised
通す とおす g let through|let through|letting through
やる やる g carry out|carried out|carrying out|carried out
通勤する つうきんする s go to work|went to work|going to work
通う かよう g commute|commuted|commuting
学ぶ まなぶ g learn|learned|learning|learned
留学する りゅうがくする s study abroad|studied abroad|studying abroad
運動する うんどうする s exercise|exercised|exercising
散歩する さんぽする s take a walk|took a walk|taking a walk
買い物する かいものする s shop|shopped|shopping

片付く かたづく gx get sorted out|got sorted out
謝る あやまる g apologize|apologized|apologizing
残業する ざんぎょうする s work overtime|worked overtime|working overtime
繰り返す くりかえす g repeat|repeated|repeating|repeated
覚え直す おぼえなおす g relearn|relearned|relearning
直る なおる gx get fixed|got fixed
並べる ならべる i arrange|arranged|arranging|arranged
配る くばる g hand out|handed out|handing out|handed out
我慢する がまんする s put up with it|put up with it|putting up with it
磨く みがく g brush|brushed|brushing|brushed

交換する こうかんする s exchange|exchanged|exchanging|exchanged
乗り換える のりかえる i transfer trains|transferred trains|transferring trains
乗り遅れる のりおくれる ix miss the train|missed the train
間に合わせる まにあわせる i get it ready in time|got it ready in time
開く ひらく g open up|opened up|opening up|opened up
受け取る うけとる g accept|accepted|accepting|accepted
申し込む もうしこむ g apply|applied|applying
取り消す とりけす g cancel|canceled|canceling|canceled
動かす うごかす g move something|moved something|moving something
繋ぐ つなぐ g connect|connected|connecting|connected

付き合う つきあう g date|dated|dating
結婚する けっこんする s get married|got married
引っ越す ひっこす g move house|moved house|moving house
住む すむ g live|lived|living
泊める とめる i host overnight|hosted overnight|hosting overnight
戻す もどす g put back|put back|putting back|put back
迎える むかえる i welcome|welcomed|welcoming|welcomed
出発する しゅっぱつする s depart|departed|departing
連れて行く つれていく g take someone along|took someone along|taking someone along
別れる わかれる i part ways|parted ways

質問する しつもんする s ask a question|asked a question|asking a question
相談する そうだんする s consult|consulted|consulting|consulted
報告する ほうこくする s report|reported|reporting|reported
記録する きろくする s record|recorded|recording|recorded
伝わる つたわる gx get across|got across
受ける うける i receive|received|receiving|received
見直す みなおす g review|reviewed|reviewing|reviewed
調整する ちょうせいする s adjust|adjusted|adjusting|adjusted
コピーする こぴーする s copy|copied|copying|copied
計画する けいかくする s plan|planned|planning|planned
`.trim().split(/\n+/).map((line,id)=>{
 const [head,past,ing,pp]=line.split('|'), [jp,kana,type,...words]=head.split(' ')
 return {id,jp,kana,type:type[0],limited:type.endsWith('x'),en:words.join(' '),past,ing,pp}
})
