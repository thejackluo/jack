// Replays a modest feedback pilot against production physics at the 120 Hz tick.
import {missionPilot} from './course-pilot.mjs'
import {readFileSync} from 'node:fs'
const js=['art','flight','career','voyage','orbital'].map(i=>readFileSync(new URL('../../public/is4/'+i+'.js', import.meta.url),'utf8')).join('\n')
const api=new Function('document','innerWidth','innerHeight','devicePixelRatio','addEventListener',js+';return {waypointX,spend,flight,stats,catalog,tick,careerStart,logAscent,lockReason,gateKm,projects,jobAllowed,grade,award,earnAltitude,random,assignTest}')({querySelector:()=>({getContext:()=>({setTransform(){}})})},1366,800,1,()=>{})
const {flight,stats,catalog,tick,careerStart,logAscent,lockReason,gateKm,projects,jobAllowed,grade,award,earnAltitude,random,assignTest}=api
const v=careerStart(),steps=+(process.argv[2]||80)
const queue=[1,10,0,9,3,5],seq=process.argv[3]||'pilot'
const clip=(x,l)=>Math.max(-l,Math.min(l,x))
const orders=[]
for(let tier=1;tier<5;tier++){
  for(let j of queue){
    if(j===5&&tier>1)continue
    orders.push([j,tier*2+(j===3||j===1?1:0)])
  }
  if(tier===1)orders.push([11,2])
  if(tier===2)orders.push([11,4])
}
let contacts=0,time=0
for(let n=1;n<=steps;n++){
  let equipment=[]
  while(orders.length){
    const [j,i]=orders[0],item=catalog[j][i]
    if(lockReason(v,j,i)||item[1]>v.credits)break
    equipment.push(item[0]);api.spend(v,item[1])
    v.owned[j].push(i);v.parts[j]=i;orders.shift();award(v)
  }
  const f=flight(0,v.parts,null,null,Math.imul(n,1597334677)^(Number(process.argv[4])||0),v.rig)
  const id=[null,0,1,null,null,null,null,5,null,null][n-1]
  f.open=true;f.weather=random(f.seed^4351)()*1.35
  if(seq==='pilot'&&id!=null&&jobAllowed(v,id)){
    assignTest(f,projects[id]);f.open=false
  }
  let keys={},result
  for(let i=0;i<120*600;i++){
    if(i%12===0){
      const x=f.job?.id===5?f.dropX:n<=3?0:n%3===0?465:-471
      const desired=clip((x-f.x-f.vx*1.12)*.0026,.54)
      const error=desired-(f.tilt+.12*f.omega)
      keys={boost:!!f.awaiting}
      if(seq!=='raw'){
        if(Math.abs(error)>.067&&f.time>1.3)keys[error>0?'right':'left']=true
        if(f.job)keys=missionPilot(f,api.waypointX)
        if(f.vy>.98*f.limit&&!f.awaiting)keys.down=true
      }
      if(f.y>=f.m.turn)keys={boost:!!f.awaiting}
    }
    result=tick(f,keys,1/120,k=>{
      if(k==='checkpoint'){v.credits+=f.banked-(f.paid||0);f.paid=f.banked;earnAltitude(v,f)}
    })
    if(result)break
  }
  const r=logAscent(v,f)
  contacts+=r.hits;time+=r.sec
  console.log([n,equipment.join('/')||'-',f.job?.name||'Free',result,(r.peak/1000).toFixed(2),r.speed,r.sec,r.distance,r.hits,r.earned,v.credits,v.research,(time/60).toFixed(1),contacts,r.climb,r.fuel,r.stage,f.reason||''].join('\t'))
  if(result==='space')break
}
