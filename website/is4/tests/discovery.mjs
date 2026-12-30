// Check the real markup generated for fresh and partially discovered careers.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const sources=['flight','career','voyage','orbital','interface','ports','control','payloads','offline'].map(name=>
  readFileSync(new URL('../../public/is4/'+name+'.js',import.meta.url),'utf8')).join('\n')
function desk(){
  const target={querySelector:()=>null}
  const actions=runInNewContext(sources+'\nconst save=careerStart();let slot=0,trial=0;\n'+
    '({save,award,boardEntries,chart,canInspect,rackAvailable,facilityBrief,inspect(j,i){slot=j;trial=i;shop()}})',{
    panel:target,document:{},svg:id=>'['+id+']',button:(_,name)=>name,
    modal:(id,title,html)=>{target.id=id;target.html=html}
  })
  return {...actions,target,reach(km){
    actions.save.bestAlt=km*1000
    actions.award(actions.save)
  }}
}
test('first launch has one qualification and no previews of unearned assignments',()=>{
  const {boardEntries,chart,target}=desk()
  for(const tab of [0,1,3,4,5]){
    chart(tab)
    assert.match(target.html,/Reach 5 km/)
    assert.doesNotMatch(target.html,/class="assignment |Weather desk|First Light|Freight|Facilities|Story|Records/)
    assert.equal(boardEntries(tab).length,0)
  }
  chart(2)
  assert.match(target.html,/Cloudbreaker/)
  assert.doesNotMatch(target.html,/Triple play|Moonbase/)
})
test('revealed test cards retain catalog IDs and do not expose later milestones',()=>{
  const {reach,save,boardEntries,chart,target}=desk()
  reach(5)
  chart(0)
  assert.equal(boardEntries(0).length,2)
  assert.match(target.html,/data-action="project" data-id="1"/)
  assert.doesNotMatch(target.html,/Air mail|Story|Freight/)
  save.jobs=[0,1,2]
  reach(32)
  chart(0)
  assert.equal(boardEntries(0).length,8)
  assert.match(target.html,/data-index="7" data-action="project" data-id="10"/)
  assert.doesNotMatch(target.html,/Third bell|Return bearing/)
  assert.match(target.html,/class="assignment cleared /)
  assert.match(target.html,/class="assignment watching" data-index="2"/)
  reach(145)
  chart(1)
  assert.match(target.html,/First Light/)
  assert.doesNotMatch(target.html,/Sky Harbor|Moonfall/)
})
test('a late facility and freight route keep the correct identity when other entries are hidden',()=>{
  const {reach,save,boardEntries,chart,target,facilityBrief}=desk()
  save.medals=[3]
  save.credits=700
  chart(3)
  assert.match(target.html,/data-index="0" data-action="facility" data-id="1"/)
  assert.doesNotMatch(target.html,/Recovery shed|Payload lab/)
  facilityBrief(1)
  assert.equal(target.id,'facility')
  assert.match(target.html,/640/)
  reach(400)
  assert.deepEqual(Array.from(boardEntries(5),e=>e.id),[0,6])
  chart(5)
  assert.match(target.html,/data-action="freightBrief" data-id="0"/)
  assert.match(target.html,/Pickup instructions/)
  assert.match(target.html,/No carrier here/)
  assert.match(target.html,/\+1400 cr · \+175 RP · \+4 colony units/)
  assert.doesNotMatch(target.html,/Freight fee/)
  save.parts[10]=8
  assert.deepEqual(Array.from(boardEntries(5),e=>e.id),[0,6])
  save.ports=[2]
  assert.deepEqual(Array.from(boardEntries(5),e=>e.id),[0,3,4,6])
  save.parts[10]=9
  assert.deepEqual(Array.from(boardEntries(5),e=>e.id),[0,3,4,6])
  save.shipments=[4]
  save.parts[10]=0
  assert.deepEqual(Array.from(boardEntries(5).filter(e=>e.done),e=>e.id),[4])
})
test('workshop reveals usable tiers only and remembers previously purchased modules',()=>{
  const {save,reach,canInspect,inspect,target,rackAvailable}=desk()
  const counts=()=>save.parts.filter((_,j)=>rackAvailable(save,j)).length
  assert.equal(counts(),4)
  assert.equal(canInspect(save,0,1),true)
  assert.equal(canInspect(save,0,2),false)
  inspect(0,8)
  assert.match(target.html,/Kestrel/)
  assert.match(target.html,/Wren/)
  assert.match(target.html,/Reach 5 km/)
  assert.doesNotMatch(target.html,/Twin Bell|Atlas|Boosters|Transfer drive/)
  inspect(10,9)
  assert.doesNotMatch(target.html,/Albatross|Upper stage/)
  save.owned[10].push(7)
  inspect(10,7)
  assert.match(target.html,/Explorer/)
  assert.doesNotMatch(target.html,/Albatross/)
  reach(5)
  assert.equal(counts(),9)
  assert.equal(canInspect(save,0,2),false)
  save.research=16
  inspect(0,2)
  assert.match(target.html,/Twin Bell/)
  assert.doesNotMatch(target.html,/Osprey/)
  reach(95)
  save.research=6000
  assert.equal(counts(),15)
  assert.equal(canInspect(save,0,4),false)
  save.owned[0].push(2)
  assert.equal(canInspect(save,0,4),true)
  assert.equal(canInspect(save,0,6),false)
})
test('altitude and Ace each have a single row with every rank in ascending order',()=>{
  const {save,reach,chart,target}=desk()
  reach(400);save.flights=1
  chart(2)
  const rows=target.html.split('class="medal-row"').slice(1)
  for(const [name,ranks] of [['Altitude record',[5,10,15,32,58,95,145,200,211,295,400]],['Ace pilot',[3,5,8,11,12]]]){
    const found=rows.filter(s=>s.includes('<strong>'+name+'</strong>'))
    assert.equal(found.length,1)
    assert.deepEqual(Array.from(found[0].matchAll(/<b>(\d+)<\/b>/g),m=>Number(m[1])),ranks)
  }
})
