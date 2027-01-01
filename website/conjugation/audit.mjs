import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const read = f=>fs.readFileSync(new URL('../public/conjugation/'+f+'.js', import.meta.url),'utf8')
const source=['verbs','course','engine'].map(read).join('\n')
const {verbs,lessons,forms,romaji,labels,valid,gloss,matches,battleDeck,schedule}=vm.runInNewContext(source+'\n;({verbs,lessons,forms,romaji,labels,valid,gloss,matches,battleDeck,schedule})')
const v=jp=>verbs.find(a=>a.jp===jp)
assert.equal(verbs.length,400)
assert.equal(new Set(verbs.map(a=>a.jp)).size,400)
assert.equal(lessons.length,25)
assert.equal(Object.keys(labels).length,37)
let count=0
for(const word of verbs){
 assert.ok(word.past&&word.en)
 for(const f of Object.keys(labels)){
  if(!valid(word,f))continue
  const kana=forms(word,true)[f], jp=forms(word)[f]
  assert.match(kana,/^[ぁ-ゖー]+$/u)
  assert.doesNotMatch(gloss(word,f),/undefined/)
  assert.match(romaji(kana),/^[a-z']+$/)
  for(const answer of [kana,jp,romaji(kana)])assert.ok(matches(answer,word,f),answer)
  assert.ok(!matches('???',word,f))
  count++
 }
}
for(const lesson of lessons){
 assert.ok(lesson.examples.every(Boolean))
 for(let i=0;i<100;i++){
  const cards=battleDeck(lesson.id)
  assert.equal(cards.length,10)
  assert.ok(cards.every(c=>valid(c.v,c.f)&&c.v.id<(lesson.id+1)*10))
  assert.ok(lesson.forms.every(f=>cards.some(c=>c.f===f)))
  assert.equal(cards.filter(c=>lesson.forms.includes(c.f)).length,lesson.id?8:10)
 }
}
const fixtures=[
 ['注ぐ','te','そそいで'],['焦る','te','あせって'],['節約する','can','せつやくできる'],['畳む','past','たたんだ'],['見送る','neg','みおくらない'],
 ['する','can','できる'],['勉強する','vol','べんきょうしよう'],['食べる','notMade','たべさせられなかった'],
 ['来る','can','こられる'],['来る','pol','きます'],['来る','ba','くれば'],['来る','vol','こよう'],['来る','cmd','こい'],
 ['帰る','neg','かえらない'],['着る','te','きて'],['切る','te','きって'],['会う','neg','あわない'],
 ['行く','te','いって'],['泳ぐ','past','およいだ'],['買う','te','かって'],['待つ','past','まった'],['遊ぶ','te','あそんで'],
 ['書く','cause','かかせる'],['読む','pass','よまれる'],['書く','forced','かかせられる'],
 ['行く','couldntP','いけませんでした'],['ある','np','なかった'],['話す','te','はなして'],['走る','ba','はしれば'],
 ['食べる','didntWant','たべたくなかった'],['飲む','must','のまなければならない'],['する','pass','される']
]
for(const [jp,f,expected] of fixtures)assert.equal(forms(v(jp),true)[f],expected)
assert.equal(romaji('きょう'),'kyou')
assert.ok(matches('イッタ。',v('行く'),'past'))
assert.ok(!matches('行かなかった',v('行く'),'couldnt'))
assert.ok(matches('読んではいけない',v('読む'),'forbid'))
const day=86400000
let card=schedule(null,false,1)
assert.equal(card.due,1)
for(const n of [1,3,7,14,30,30]){
 const t=card.due
 card=schedule(card,true,t)
 assert.equal(card.due,t+day*n)
 assert.equal(schedule(card,true,t+1).due,t+day*n)
}
assert.equal(schedule(card,false,1000).due,1000)
console.log(count,'eligible pairs;',fixtures.length,'morphology fixtures; 2,500 battles and review intervals passed.')
