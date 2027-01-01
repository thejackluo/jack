// First 250 verbs in lessons of ten, then ten festival sets of 15 each. g/i/s/k = godan, ichidan, suru, kuru.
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

起こる おこる gx happen|happened
過ごす すごす g spend time|spent time|spending time
乾かす かわかす g dry something|dried something|drying something
畳む たたむ g fold|folded|folding|folded
拭く ふく g wipe|wiped|wiping|wiped
掃く はく g sweep|swept|sweeping|swept
飾る かざる g decorate|decorated|decorating|decorated
敷く しく g lay out|laid out|laying out|laid out
しまう しまう g put away|put away|putting away|put away
寄せる よせる i bring closer|brought closer|bringing closer
沸かす わかす g boil water|boiled water|boiling water
浴びる あびる i take a shower|took a shower|taking a shower
整える ととのえる i put in order|put in order|putting in order
換気する かんきする s air out a room|aired out a room|airing out a room
干す ほす g hang out to dry|hung out to dry|hanging out to dry

味わう あじわう g savor|savored|savoring|savored
蒸す むす g steam|steamed|steaming|steamed
炒める いためる i stir-fry|stir-fried|stir-frying|stir-fried
揚げる あげる i deep-fry|deep-fried|deep-frying|deep-fried
刻む きざむ g chop|chopped|chopping|chopped
包む つつむ g wrap|wrapped|wrapping|wrapped
注ぐ そそぐ g pour|poured|pouring|poured
炊く たく g cook rice|cooked rice|cooking rice
むく むく g peel|peeled|peeling|peeled
加える くわえる i add|added|adding|added
冷ます さます g let cool|let cool|letting cool
噛む かむ g chew|chewed|chewing|chewed
飲み込む のみこむ g swallow|swallowed|swallowing|swallowed
おかわりする おかわりする s have seconds|had seconds|having seconds
持ち帰る もちかえる g take home|took home|taking home|taken home

向かう むかう g head toward|headed toward|heading toward
歩き回る あるきまわる g walk around|walked around|walking around
通り過ぎる とおりすぎる i go past|went past|going past
下りる おりる i go down|went down|going down
上がる あがる g go up|went up|going up
回る まわる g go around|went around|going around
乗り込む のりこむ g board|boarded|boarding
乗り過ごす のりすごす gx miss a stop|missed a stop
追い越す おいこす g overtake|overtook|overtaking|overtaken
追いつく おいつく g catch up|caught up|catching up
進める すすめる i move ahead with|moved ahead with|moving ahead with
案内する あんないする s guide|guided|guiding|guided
待ち合わせる まちあわせる i meet up|met up|meeting up
到着する とうちゃくする s arrive at a destination|arrived at a destination
移動する いどうする s move around|moved around|moving around

並び直す ならびなおす g get back in line|got back in line|getting back in line
値切る ねぎる g bargain|bargained|bargaining
試着する しちゃくする s try on clothes|tried on clothes|trying on clothes
割る わる g split|split|splitting|split
足す たす g add up|added up|adding up|added up
数える かぞえる i count|counted|counting|counted
両替する りょうがえする s exchange money|exchanged money|exchanging money
預ける あずける i leave in someone’s care|left in someone’s care|leaving in someone’s care
預かる あずかる g look after|looked after|looking after|looked after
引き出す ひきだす g withdraw|withdrew|withdrawing|withdrawn
振り込む ふりこむ g transfer money|transferred money|transferring money
貯める ためる i save up|saved up|saving up|saved up
節約する せつやくする s economize|economized|economizing
返品する へんぴんする s return a purchase|returned a purchase|returning a purchase
支払う しはらう g make a payment|made a payment|making a payment

しゃべる しゃべる g chat|chatted|chatting
語る かたる g tell a story|told a story|telling a story
尋ねる たずねる i inquire|inquired|inquiring
挨拶する あいさつする s greet someone|greeted someone|greeting someone
返事する へんじする s reply|replied|replying
連れる つれる i take along|took along|taking along|taken along
気づく きづく gx notice|noticed
許す ゆるす g forgive|forgave|forgiving|forgiven
信じる しんじる i believe|believed|believing|believed
疑う うたがう g doubt|doubted|doubting|doubted
認める みとめる i acknowledge|acknowledged|acknowledging|acknowledged
褒め合う ほめあう g praise each other|praised each other|praising each other
約束する やくそくする s promise|promised|promising|promised
誤解する ごかいする s misunderstand|misunderstood|misunderstanding|misunderstood
感謝する かんしゃする s express gratitude|expressed gratitude|expressing gratitude

驚く おどろく gx be surprised|was surprised
怒る おこる g get angry|got angry
喜ぶ よろこぶ g rejoice|rejoiced|rejoicing
悲しむ かなしむ g grieve|grieved|grieving
落ち着く おちつく g calm down|calmed down
焦る あせる gx panic|panicked|panicking
緊張する きんちょうする sx get nervous|got nervous
安心する あんしんする sx feel relieved|felt relieved
心配する しんぱいする s worry|worried|worrying
感じる かんじる i feel|felt|feeling|felt
悩む なやむ g agonize|agonized|agonizing
慣れる なれる i get used to it|got used to it
飽きる あきる ix get bored|got bored
願う ねがう g wish|wished|wishing
落ち込む おちこむ gx feel down|felt down

調べ直す しらべなおす g check again|checked again|checking again|checked again
間違う まちがう gx be mistaken|was mistaken
解く とく g solve|solved|solving|solved
解ける とける ix come undone|came undone
書き直す かきなおす g rewrite|rewrote|rewriting|rewritten
写す うつす g copy by hand|copied by hand|copying by hand|copied by hand
まとめる まとめる i summarize|summarized|summarizing|summarized
復習する ふくしゅうする s review a lesson|reviewed a lesson|reviewing a lesson
予習する よしゅうする s study ahead|studied ahead|studying ahead
発音する はつおんする s pronounce|pronounced|pronouncing|pronounced
理解する りかいする s comprehend|comprehended|comprehending|comprehended
読み返す よみかえす g reread|reread|rereading|reread
聞き取る ききとる g catch what was said|caught what was said|catching what was said
暗記する あんきする s learn by heart|learned by heart|learning by heart
思い出す おもいだす g recall|recalled|recalling|recalled

始業する しぎょうする s start work|started work|starting work
勤める つとめる i work for a company|worked for a company|working for a company
引き受ける ひきうける i take on a task|took on a task|taking on a task
任せる まかせる i entrust|entrusted|entrusting|entrusted
断言する だんげんする s declare|declared|declaring|declared
提案する ていあんする s propose|proposed|proposing|proposed
指示する しじする s give instructions|gave instructions|giving instructions
遅らせる おくらせる i delay|delayed|delaying|delayed
変更する へんこうする s modify|modified|modifying|modified
取り組む とりくむ g tackle a task|tackled a task|tackling a task
仕上げる しあげる i complete|completed|completing|completed
打ち合わせる うちあわせる i discuss plans|discussed plans|discussing plans
伝言する でんごんする s leave a message|left a message|leaving a message
承認する しょうにんする s approve|approved|approving|approved
引き継ぐ ひきつぐ g take over|took over|taking over|taken over

電話する でんわする s make a phone call|made a phone call|making a phone call
充電する じゅうでんする s charge a device|charged a device|charging a device
保存する ほぞんする s save|saved|saving|saved
削除する さくじょする s delete|deleted|deleting|deleted
再生する さいせいする s play back|played back|playing back|played back
録音する ろくおんする s record audio|recorded audio|recording audio
送信する そうしんする s transmit|transmitted|transmitting|transmitted
受信する じゅしんする s receive a signal|received a signal|receiving a signal
入力する にゅうりょくする s enter data|entered data|entering data
印刷する いんさつする s print|printed|printing|printed
検索する けんさくする s search online|searched online|searching online
更新する こうしんする s update|updated|updating|updated
設定する せっていする s configure|configured|configuring|configured
共有する きょうゆうする s share|shared|sharing|shared
送り直す おくりなおす g resend|resent|resending|resent

眺める ながめる i gaze at|gazed at|gazing at
光る ひかる gx shine|shone|shining
輝く かがやく gx sparkle|sparkled|sparkling
咲く さく gx bloom|bloomed|blooming
散る ちる gx scatter|scattered|scattering
流れる ながれる ix flow|flowed|flowing
吹く ふく g blow|blew|blowing|blown
浮かぶ うかぶ gx float|floated|floating
照らす てらす g illuminate|illuminated|illuminating|illuminated
祈る いのる g pray|prayed|praying
祝う いわう g celebrate|celebrated|celebrating|celebrated
鳴らす ならす g ring|rang|ringing|rung
揺れる ゆれる ix sway|swayed|swaying
立ち寄る たちよる g stop by|stopped by|stopping by
見送る みおくる g see off|saw off|seeing off|seen off
`.trim().split(/\n+/).map((line,id)=>{
 const [head,past,ing,pp]=line.split('|'), [jp,kana,type,...words]=head.split(' ')
 return {id,jp,kana,type:type[0],limited:type.endsWith('x'),en:words.join(' '),past,ing,pp}
})
