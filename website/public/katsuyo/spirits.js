'use strict'
// Each row is a sprite at native pixel resolution. X is the ink outline.
Object.assign(sprites,{
kappa:`
.......X..X..X.......
.....XXmXXmXXmXX.....
....XmXXXXXXXXXmX....
...XgXwcccccccwXgX...
..XgggXXXXXXXXXgggX..
..XgmwmmmmmmmmmmmgX..
.XgmwmmmmmmmmmmmmmgX.
.XgmmXXmmmmmmmXXmmgX.
.XgmmXWmXXXXXmXWmmgX.
.XgppmXXyyyyyXXmppgX.
..XgmXaaYYYYYaaXmgX..
...XMgXXXXXXXXXgMX...
..XmgXMwaaaaawXmgmX..
.XmmXgXyyyyyyyXgXmmX.
..XX.XMwwwwwwwMX.XX..
.....XgXXXXXXXgX.....
....XmmX.....XmmX....
.....XX.......XX.....`,
parasol:`
........XX.........
.......XbbX........
......XXrrXX.......
.....XroaarRX......
....XrorrorrRX.....
...XroorwrorRRX....
..XroorwwwrorRRX...
.XroorwwXwwrorRRX..
XrorrwwXXXwwrrRRRX.
XRRrrwwXWwwwrrRRRX.
XrrXXrwwwwwrXXRrrX.
.XX..XXrrrXX..XXX..
......XbXppX.......
......XbXPPpXXX....
......XbXXPPppX....
......XbX.XXXX.....
....XXbbX..........
....XaaaX..........
.....XXX...........`,
oni:`
...XX...........XX...
..XyaX.........XayX..
..XyaXX.XXXXX.XXayX..
..XaYrrXroroXrrRYaX..
...XrorroooorrrRRX...
..XrorrXXXXXXXXrrRX..
.XroroXrrrrrrrrXrrRX.
.XrrXXrrrrrrrrrrXXRX.
.XrrawXXrrrrrrXXwaRX.
XXrrawyXXrrrrXXywaRXX
XrRrXXXXrroorrXXXXRRX
.XRXrrrXXXXXXXXrrRX..
..XRrrXwXRRRRXwXrRX..
...XRRXwXwwwwXwXRX...
..XXRRrXXXXXXXXRrXX..
.XrrXRXyyXyyXyyXRXrX.
.XRRXRXyyXyyXyyXRXRX.
..XX.XRXXXXXXXXRX.XX.
.....XrrX....XrrX....
......XX......XX.....`,
lanternImp:`
.......XXXXXX.......
......XbbbbbbX......
.....XXXXXXXXXX.....
....XrooooooorrX....
...XrrrRRRRRRrrrX...
..XroaaaaaoooorrRX..
..XroXoooooooXrrRX..
..XroXXoooooXXrrRX..
..XroXWXoooXWXrrRX..
..XroXXXoooXXXrrRX..
..XrooooXXXooorrRX..
...XrrrXwwwXrrrRX...
....XrorrRrRrrRX....
.....XXXXXXXXXX.....
......XbbbbbbX......
.......XXXXXX.......
.......XYyyYX.......
......XyYyyYyX......
.......XX..XX.......`,
bat:`
.X...................X.
.XvXX...X.....X...XXvX.
.XvvvX..XvX.XvX..XvvvX.
XvVvvvXXVvvXvvVXXvvvVvX
XvVXXvvXvlllllvXvvXXVvX
XvX..XXvlXXvXXlvXX..XvX
XvX...XvlWyvyWlvX...XvX
XX....XVvXXXXXvVX....XX
.X.....XVwXXXwVX.....X.
........XXvvvXX........
.........XVVVX.........
........XyX.XyX........
.........X...X.........`,
crab:`
...X.............X...
.XXrX...........XrXX.
XorXrX.........XrXroX
XrrrRX..X...X..XRrrrX
.XRrX..XwX.XwX..XrRX.
..XrXXXXwXXXwXXXXrX..
...XXroooooooorrXX...
..XrroawwawaaoorrRX..
..XrroXXrrrrrXXrrRX..
XXrXroXWrrrrrWXrrXrXX
XRX.XrrrXXXXXrrRX.XRX
.X.XrXrrrrrrrrRXrX.X.
..XrX.XXXXXXXXX.XrX..
..XX..XrX...XrX..XX..
.......X.....X.......`,
snow:`
.........X.........
......X.XcX.X......
.....XcXXwXXcX.....
......XwcccwX......
....XXXcccccXXX....
...XcwwwwwwwwwcX...
..XcwwwwwwwwwwwcX..
..XcwwCCwwwCCwwcX..
..XCwwXXwwwXXwwCX..
..XCwpwwwww wwpwCX..
...XCwwwXXXwwwCX...
..XXcCwwwwwwwCcXX..
.XcXccCCCCCCCccXcX.
.XwXvwvvvvvvvvvXwX.
..XXcvvvvvvvvvcXX..
...XCcwwwwwwwcCX...
...XcwwcwwwcwwwX...
..XccwXcwXcwXwccX..
...XXX.XX.XX.XXX...`.replace(' ',''),
daruma:`
.......XXXXXXX.......
.....XXrrrrrrrXX.....
....XroorrrrrrrRX....
...XrrXXXXXXXXXrrX...
..XrrXwwwwwwwwwXrrX..
..XrXwXXXwwwXXXwXrX..
.XrXwwwwXXwXXwwwwXRX.
.XrXwwXWwwwwwWXwwXRX.
.XrXwwXXwwwwwXXwwXRX.
.XrXwXwwXXrXXwwXwXRX.
.XRrXwwXwwwwwXwwXrRX.
.XRrrXXXwwwwwXXXrrRX.
.XRRrrrXXXXXXXrrrRRX.
.XRRrrrXyyyyyXrrrRRX.
..XRRrrXyyXyyXrrRRX..
...XRrrrXyyyXrrrRX...
....XRRRRRRRRRRRX....
.....XXXXXXXXXXX.....`,
moth:`
.XXXXX...X...X...XXXXX.
XppwppXX.Xp.pX.XXppwppX
XPpwwpppXXpXpXXpppwwpPX
XPpXwwpPXvlll vXPpwwXpPX
.XPwpwPPXlXXXlXPPwpwPX.
..XPPppXvlWyWlvXppPPX..
...XPPPXVvXXXvVXPPPX...
..XpprppXXyyyXXpprppX..
.XpwwwppPXvvvXPppwwwpX.
.XpXwXppXXyyyXXppXwXpX.
..XpppXX.XvvvX.XXpppX..
...XXX....XyX....XXX...
...........X...........`.replace(' ',''),
tengu:`
........XXyyXX........
.......XyXXXXyX.......
.....XXXXrrrrXXXX.....
....XDXXrrrrrrXXDX....
...XDXrrXrrrrXrrXDX...
..XDDXrwXXrrXXwrXDDX..
..XDDXrrwXrrXwrrXDDX..
...XDXrrrroorrrrXDX...
..XXXXrrroooorrrXXXX..
.XwwwXrrXXXXXXrrXwwwX.
XwwXwwXXwwwwwwXXwwXwwX
XwXwwXDDXyyyyXDDXwwXwX
XXwwXDDDXXyyXXDDDXwwXX
.XwX.DXXvvXXvvXXD.XwX.
..X.XDDvvyXXyvvDDX.X..
....XXvvvyyyyvvvXX....
......XXXrXXrXXX......
.......XaaXXaaX.......
........XX..XX........`,
golem:`
......XXXX.XXXX......
.....XccCCXCCccX.....
....XcwwccccccccX....
...XXXXCCCCCCCXXXX...
..XuuuXXXXXXXXXuuuX..
..XuDXDDDuuuDDDXDuX..
..XDDXDXDDDDD XDXDDX..
...XXDXccXXXccX DXX...
.XXXXDXXXXXXXXXDXXXX.
XuuwuXXDXXXXX DXXuwuuX
XuuDDXucXcccXcuXDDuuX
XDDDXXuDCXwXCDuXXDDDX
XccCX.XuDCXCDuX.XCccX
XCCCX.XDuuuuuDX.XCCCX
.XXX..XDDXXXDDX..XXX.
.....XuuDX.XDuuX.....
.....XDDDX.XDDDX.....
......XXX...XXX......`.replaceAll(' ',''),
dragon:`
...XX.............XX...
..XyyX...XXXXX...XyyX..
..XYXyXXXymymyXXXyXYX..
...XymmgggmmmgggmmyX...
..XXmgXXmmmmm mmXXgmXX..
.XyXmwwwXXmmmXXwwwmXyX.
..XgXwwyXXgggXXywwXgX..
...XgXXXXmmmm mXXXXgX...
.XyyXXmmgXXmXXgmmXXyyX.
..XXgXwwwwwwwwwwwXgXX..
....XwXXwXXrXXwXXwX....
..XXwX..XrrrrrX..XwXX..
.XwwX...XwXwXwX...XwwX.
..XX..XXXmmmmmXXX..XX..
....XXgmmgggggmmgXX....
...XgmmXyyyayyyXmmgX...
..XmmXXgXaaaaaXgXXmmX..
..XyyX.XmXXyXXmX.XyyX..
...XX..XmgggggmX..XX...
.......XyXXXXXyX.......
........X.....X........`.replaceAll(' ','')
})
const bestiary=[
 ['spirit','Sprout','芽','bob'],['kappa','River Kappa','河','hop'],['parasol','Rainshade','雨','twirl'],
 ['bat','Cave Wing','翼','swoop'],['lanternImp','Ember Lamp','灯','bob'],['ghost','Dusk Wisp','影','swoop'],
 ['crab','Reef Claw','潮','hop'],['snow','Frost Bell','雪','bob'],['moth','Silk Moon','繭','swoop'],
 ['daruma','Iron Daruma','福','twirl'],['oni','Scarlet Oni','鬼','hop'],['tengu','Peak Tengu','風','swoop'],
 ['golem','Jade Sentinel','岩','bob'],['dragon','Sky Dragon','龍','twirl']
].map(([sprite,name,mark,motion],i)=>({sprite,name,mark,motion,boss:i>=9}))
function foe(i,size=48){return pixel(bestiary[i%bestiary.length].sprite,size)}
function suggested(id=nextId()){return level()>=4||id>=5?15:10}
function encounter(r,index){
 const total=r.endless||r.sprint?Infinity:r.cards.length
 const count=Math.min(5,total-index*5)
 const boss=total===Infinity?(index+1)%3===0:(index+1)*5>=total
 const seed=r.foeSeed,rank=r.level+index,b=rank-1
 const enemy=boss?bestiary[9+(Math.floor(seed/2)+Math.floor(index/3))%5]:bestiary[(seed+index*4)%9]
 const power=10+2*(r.level-1)
 const max=Math.ceil(count*power*(.72+Math.min(.19,.012*b)+(boss?.05:0)))
 return {enemy,rank,power,max,hp:max,index,count,boss}
}
function startWave(r){
 const index=Math.floor(r.results.length/5)
 if(r.foe?.index===index)return
 r.foe=encounter(r,index)
 const {enemy,boss}=r.foe,el=$('#enemy')
 el.className='actor enemy '+enemy.motion+(boss?' elite':'')
 el.innerHTML=pixel(enemy.sprite,boss?82:68)
 el.title=enemy.name
 $('.scene').classList.toggle('bossWave',boss)
 if(index>0&&r.mode!=='listen')cue('swish',boss?.84:1.15)
}
const multiplier=c=>c>=5?1.3:c>=3?1.2:c>=2?1.1:1
function strike(r,ok){
 const e=r.foe,damage=ok?Math.round(e.power*multiplier(r.combo)):0
 const wasAlive=e.hp>0
 e.hp=Math.max(0,e.hp-damage)
 r.damage+=damage
 const defeated=wasAlive&&!e.hp
 const extra=defeated?e.boss?12:6:0
 if(defeated){
  r.wins.push(e.enemy.sprite)
  state.hunts[e.enemy.sprite]=(state.hunts[e.enemy.sprite]||0)+1
  if(motion())burst($('#enemy'),12)
 }
 r.hit={damage,extra,defeated}
 if(motion()){
  const popup=document.createElement('span')
  popup.className='hitNumber '+(ok?'':'missed')
  popup.textContent=ok?(wasAlive?'−':'★ ')+damage:'Miss'
  $('.scene').append(popup)
  popup.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'translateY(-10px) scale(1.2)',offset:.28},{opacity:1,offset:.7},{opacity:0,transform:'translateY(-40px)'}],{duration:900}).onfinish=()=>popup.remove()
 }
 return extra
}
function showCombat(r){
 const {enemy,rank,hp,max,index,boss}=r.foe
 const status=r.endless?'♥ '+lives(r):r.mode==='battle'?r.right+' / '+needed(r)+' to pass':'Wave '+(index+1)
 $('#health').innerHTML=`<div class="foeName"><b>${boss?'Boss · ':''}${enemy.name}</b> Lv. ${rank}<small>${status}</small></div><div class="life"><span>${hp} / ${max} HP</span><div><i style="width:${100*hp/max}%"></i></div></div>`
 $('#enemy').classList.toggle('defeated',!hp)
 $('#combo').innerHTML=pixel('flame',16)+r.combo+' combo · ×'+multiplier(r.combo).toFixed(1)
}
function collection(){
 const wins=state.hunts
 show('Spirit guide',`<p class="small">Each spirit stays for five questions. A boss guards the last wave. Every three waves in endless play, another boss appears.</p>
 <div class="tip mt8">Two hits deal 10% extra, three deal 20%, and five or more deal 30%. A miss resets your combo. Defeat a spirit for 6 XP or a boss for 12 XP. Clearing a lesson takes 80% accuracy.</div>
 <div class="roster mt">${bestiary.map(e=>`<div class="foeSlot ${e.boss?'rare':''}"><span>${e.mark}</span>${pixel(e.sprite,58)}<b>${e.name}</b><small>${e.boss?'Boss · ':''}${wins[e.sprite]?'Won × '+wins[e.sprite]:'Unbeaten'}</small></div>`).join('')}</div>`)
}
function spoils(r){
 return `<div class="loot"><div class="center">${r.wins.slice(-5).map(s=>pixel(s,34)).join('')}<b>${r.wins.length} defeated · ${r.damage} damage</b></div>${btn('Spirit guide','collection()','link')}</div>`
}
