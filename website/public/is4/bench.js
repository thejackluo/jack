'use strict'
// Use the same stats function here and at launch, so combined percentages
// and the installed hardware are reflected in the comparison.
let benchMode='tune',benchItem=0,benchSwapId=null
function benchValues(s){
  const pct=v=>(v*100).toFixed(1).replace(/\.0$/,'')+'%'
  const unit=v=>v.toFixed(1).replace(/\.0$/,'')
  return [
    ['Rated burn',unit(stageBurns(s).reduce((a,b)=>a+b)/s.burn)+' s'],
    ['Low-air limit',Math.round(s.redline)+' m/s'],
    ['400 km rating',Math.round(s.redline*1.94)+' m/s'],
    ['Middle tank',unit(stageBurns(s).length===3?stageBurns(s)[1]:0)+' u'],
    ['Launch accel.',unit((23.2+3.45*s.engine+s.auxPower)*s.thrust/s.mass-9.81)+' m/s²'],
    ['Main fuel',unit(stageBurns(s).reduce((a,b)=>a+b))+' u'],
    ['Transfer fuel',unit(s.tank)+' u'],
    ['Reserve fuel',unit(s.reserve)+' u'],
    ['Drag',pct(s.drag),true],
    ['Pickup range',s.collect+' m'],
    ['Mass',Math.round(s.mass*1000)+' kg',true],
    ['Turn cutoff',pct(s.damping)],
    ['Hull',s.maxHp+' HP'],
    ['Absorption',pct(s.protection)],
    ['Boost',unit(s.boostSeconds)+' s'],
    ['Fuel use',pct(s.burn),true],
    ['Thrust',pct(s.thrust)],
    ['Steering',pct(s.turn/s.mass)],
    ['Boost thrust',pct(s.boostPower)],
    ['Research',pct(s.research)],
    ['Heat gain',pct(s.insulation),true]
  ]
}
function benchPreview(v,offer){
  const before=benchValues(stats(v.parts,v.rig))
  const after=benchValues(stats(v.parts,offer.rig))
  return before.map(([name,value,lower],i)=>{
    const next=after[i][1]
    if(next===value)return ''
    const good=(parseFloat(next)>parseFloat(value))!==!!lower
    return '<div><span>'+name+'</span><s>'+value+'</s><b class="'+(good?'gain':'cost')+'">'+next+'</b></div>'
  }).join('')
}
function bankLights(active,capacity,label){
  return '<span class="bank">'+label+' '+active+'/'+capacity+'<span aria-hidden="true">'+
    Array.from({length:capacity},(_,j)=>'<i class="'+(j<active?'live':'')+'"></i>').join('')+'</span></span>'
}
function benchSwap(v,id,old){
  const next=benchChange(v,'cpu',id)
  if(!next?.reason||next.remove||!v.rig.chips.includes(old))return
  next.rig.chips=next.rig.chips.filter(k=>k!==old)
  if(chipConflict(v.parts,next.rig.chips))return
  return {...next,reason:'',swap:old}
}
function showBench(mode,id=0,receipt='',swap=null){
  if(f||launching||!save.medals.includes(0)||!['workshop','bench'].includes(show))return
  const offer=swap===null?benchChange(save,mode,id):benchSwap(save,id,swap)
  if(!offer)return
  benchMode=mode;benchItem=id;benchSwapId=swap
  const cpu=mode==='cpu',items=cpu?programs:upgrades,rig=save.rig
  const {sockets,watts}=computer(save.parts)
  const rows=items.map(([name,icon,medal],k)=>{
    if(cpu&&!save.medals.includes(medal))return ''
    const lit=cpu&&rig.chips.includes(k)
    const opt=cpu?null:tuningOffer(save,k)
    const status=cpu?(lit?'Fitted · ':'')+programs[k][3]+' W':
      !opt.price?'Max':opt.reason.startsWith('Reach')?opt.reason:svg('coin')+opt.price
    return '<button class="circuit '+(lit?'installed':'')+'" data-action="pickModule" data-id="'+k+'" aria-pressed="'+(k===id)+'">'+
      '<span class="socket">'+svg('mod-'+icon)+'</span><span class="part-name">'+name+'</span>'+
      '<span class="part-cost">'+status+'</span>'+(cpu?'':bankLights(rig.levels[k],5,''))+'</button>'
  }).join('')
  const next=programs.find(q=>!save.medals.includes(q[2]))
  const [name,icon]=items[id]
  const note=items[id][cpu?4:3]
  const status=cpu?(offer.remove?'Installed':'Module')+' · '+items[id][3]+' W':
    'Rank '+rig.levels[id]+' / 5'
  const operation=swap!==null?'Confirm swap':cpu?offer.remove?'Remove module':'Fit module':!offer.price?'Max rank':'Upgrade  '+svg('coin')+offer.price
  const head=cpu?bankLights(rig.chips.length,sockets,'Sockets')+bankLights(drawWatts(rig.chips),watts,'Power'):'<span>Permanent upgrades</span><span>'+rig.levels.reduce((x,y)=>x+y,0)+' / '+(upgrades.length*5)+'</span>'
  const help=cpu?'Swap freely. Upgrade avionics for more sockets and power.'+(next?' '+medals[next[2]][1]+' for the next module.':''):
    'Upgrades stay with this save when you change parts.'
  const tabs='<nav>'+['tune','cpu'].map((m,k)=>'<button data-action="'+m+'" class="'+(mode===m?'on':'')+'">'+(k?'Flight computer':'Tuning')+'</button>').join('')+'</nav>'
  const preview=benchPreview(save,offer)
  const replace=cpu&&offer.reason?rig.chips.map(k=>benchSwap(save,id,k)?
    button('swapChip','Replace '+programs[k][0],'switch-chip','data-id="'+k+'"'):'').join(''):''
  const perks=rig.perks.map(i=>'<span>'+svg('medal')+precisionAwards[i].effect+'</span>').join('')
  const saved=receipt?'<div role="status" class="fit-note">'+svg('tick')+'<span>'+receipt+'</span></div>':''
  const body=tabs+'<div class="bus">'+head+'</div><div class="bench-grid"><div class="circuits">'+rows+'</div>'+
    '<div class="readout"><div class="part-title">'+svg('mod-'+icon)+'<div><small>'+status+'</small><h3>'+name+'</h3></div></div>'+
    saved+'<p>'+note+'</p>'+(swap!==null?'<p class="blocker">Replacing '+programs[swap][0]+'</p>':'')+
    (preview?'<div class="diffs"><small>'+(receipt?'Next change':'Current and proposed')+'</small>'+preview+'</div>':'')+
    (offer.reason?'<p class="blocker">'+offer.reason+'</p>':'')+replace+'</div></div>'+
    (perks?'<div class="flight-perks"><b>Permanent flight rewards</b>'+perks+'</div>':'')+
    '<p class="bench-hint">'+help+'</p><footer>'+button('workshop','Parts')+button('applyModule',operation,'yellow',offer.reason?'disabled':'')+'</footer>'
  const prior=document.activeElement?.dataset
  modal('bench','Workshop <span class="money">'+svg('coin')+save.credits+' cr</span>',body,'wide garage modbench','workshop')
  if(prior?.action==='pickModule')panel.querySelector('[data-action="pickModule"][data-id="'+id+'"]')?.focus({preventScroll:true})
}
function applyModule(){
  if(show!=='bench'||f||launching)return
  const offer=benchSwapId===null?benchChange(save,benchMode,benchItem):benchSwap(save,benchItem,benchSwapId)
  if(!offer||offer.reason)return
  const tune=benchMode==='tune'
  const name=(tune?upgrades:programs)[benchItem][0]
  const before=benchValues(stats(save.parts,save.rig)),after=benchValues(stats(save.parts,offer.rig))
  const changed=after.flatMap(([n,v],i)=>before[i][1]===v?[]:[n+' '+before[i][1]+' → '+v])
  const receipt=name+' '+(tune?'rank '+offer.rig.levels[benchItem]:offer.remove?'removed':'fitted')+' · '+changed.slice(0,2).join(' · ')
  if(!spend(save,offer.price))return
  save.rig=offer.rig
  award(save);write();audio.play(offer.price?'buy':'fit');homeInfo()
  showBench(benchMode,benchItem,receipt)
}
