import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const read=f=>fs.readFileSync(new URL('../public/katsuyo/'+f+'.js', import.meta.url),'utf8')
const source=['verbs','course','engine','adjectives','lessons','recordings','input'].map(read).join('\n')
const api=vm.runInNewContext(source+'\n;({verbs,adjectives,lessons,moreExamples,adjLessons,adjForms,allForms,forms,situations,valid,romaji,matches,convertKana,recordings,hasClip,gloss})',{window:{}})
const {verbs,adjectives,lessons,moreExamples,adjLessons,adjForms,allForms,forms,situations,valid,romaji,matches,convertKana,recordings,hasClip,gloss}=api
assert.equal(adjectives.length,40)
assert.equal(adjForms.length,16)
assert.equal(moreExamples.length,lessons.length*2)
assert.equal(adjLessons.length,9)
assert.equal(situations.length,82)
for(const l of adjLessons)assert.ok(l.examples.every(Boolean)&&l.lines.length===3)
for(const {v,f,scene} of situations)assert.ok(v&&valid(v,f)&&forms(v)[f]&&scene.reply.split('＿').length===2,scene.question)
for(const l of adjLessons){
 assert.ok(situations.some(c=>l.forms.includes(c.f)))
 for(const v of l.examples)for(const f of l.forms)assert.ok(valid(v,f),v.jp+' '+f)
}
assert.equal(adjectives.filter(v=>valid(v,'aMi')).length,5)
assert.equal(valid(adjectives.find(v=>v.jp==='静か'),'aMi'),false)
for(const [jp,f,expected] of [
 ['重い','aMi','重み'],['悲しい','aMi','悲しみ'],['きれい','aMake','きれいにする'],['いい','aMake','よくする'],['楽しい','aSeem','楽しそうな'],['楽しい','aManner','楽しそうに'],
 ['いい','aLooks','よさそう'],['いい','aNP','よくなかった'],['いい','aSa','よさ'],['おいしい','aLooks','おいしそう'],['おいしい','aHear','おいしいそうだ'],['静か','aHear','静かだそうだ'],['静か','aAdv','静かに'],['きれい','aMod','きれいな'],['静か','aP','静かだった'],['高い','aIf','高ければ'],['いい','aToo','よすぎる']
])assert.equal(forms(adjectives.find(v=>v.jp===jp))[f],expected)
const simulate=s=>convertKana(Array.from(s).reduce((a,c)=>convertKana(a+c),''),true)
const used=new Set()
let count=0,bases=0,clips=0,adj=0,miss=[]
for(const v of [...verbs,...adjectives]){
 if(hasClip(v.kana,v.jp)){bases++;used.add(v.jp)}
 const written=forms(v),reading=forms(v,true)
 for(const f of v.adj?adjForms:allForms){
  if(!valid(v,f))continue
  if(v.adj)adj++
  const j=written[f],k=reading[f],latin=romaji(k)
  assert.ok(j&&k&&gloss(v,f)&&!j.includes('undefined'))
  assert.ok(matches(j,v,f)&&matches(k,v,f))
  const typed=simulate(latin)
  if(!matches(typed,v,f))miss.push([j,latin,k,typed])
  if(hasClip(k,j)){used.add(j);clips++}
  count++
 }
}
console.log({count,adj,bases,clips,used:used.size,unused:Object.keys(recordings).filter(j=>!used.has(j)),failures:miss.length,first:miss.slice(0,5)})
assert.equal(miss.length,0)
assert.equal(used.size,Object.keys(recordings).length)
console.log('All pairs accept Japanese and incremental romaji. All scenario references and recordings matched.')
