import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

function sky(width,height){
  // Exercise the actual density bake and draw calls without any graphics dependencies.
  const draws=[],stack=[]
  const ctx={
    globalAlpha:.86,
    setTransform(){},
    save(){stack.push(this.globalAlpha)},
    restore(){this.globalAlpha=stack.pop()},
    drawImage(tile,x,y,w,h){draws.push({tile,x,y,w,h,opacity:this.globalAlpha})}
  }
  let textures=0
  const document={
    querySelector:()=>({getContext:()=>ctx}),
    createElement(){
      textures++
      const tile={getContext:()=>({
        createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
        putImageData:pic=>{tile.data=pic.data}
      })}
      return tile
    }
  }
  const code=['art','climb'].map(file=>readFileSync(new URL('../../public/is4/'+file+'.js',import.meta.url),'utf8')).join('\n')
  const render=new Function('document','innerWidth','innerHeight','devicePixelRatio','addEventListener',
    code+'\nreturn {cloudLayers,cloudTile}')(document,width,height,1,()=>{})
  return {...render,draws,ctx,count:()=>textures}
}
test('cloud lighting and opacity are baked once and leave the underlying sky visible',()=>{
  const {draws,cloudTile,count,ctx}=sky(1600,900)
  cloudTile(100,200,390,0,.5)
  cloudTile(148,200,110,7,.25)
  cloudTile(100,200,500,0,.9,true)
  assert.equal(count(),2)
  assert.equal(draws[0].tile,draws[1].tile)
  assert.equal(draws[0].opacity,.43)
  assert.equal(ctx.globalAlpha,.86)
  const {data}=draws[0].tile
  let top=0,base=0,n=0,m=0
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]<120)continue
    if(i<data.length*.5){top+=data[i];n++}
    if(i>data.length*.69){base+=data[i];m++}
  }
  assert.ok(top/n>base/m+20)
  assert.ok(draws[2].tile.data.every((v,i)=>i%4!==3||v<200))
})
test('sky layers fade with altitude, wrap on both sides and stay out of lunar flight',()=>{
  const {draws,cloudLayers,count}=sky(390,844)
  cloudLayers(4500,22,-100000,'earth')
  assert.ok(draws.some(d=>d.tile.height===192))
  assert.ok(draws.some(d=>d.tile.height===104))
  for(let x=-100000;x<=100000;x+=10000)cloudLayers(6000,75,x,'earth')
  assert.ok(draws.every(d=>d.x>=-d.w&&d.x<490))
  assert.ok(count()<=10)
  draws.length=0
  cloudLayers(50000,40,0,'earth')
  assert.ok(draws.length&&draws.every(d=>d.tile.height===104))
  draws.length=0
  cloudLayers(100000,120,0,'earth')
  cloudLayers(4000,20,0,'moon')
  assert.equal(draws.length,0)
})
