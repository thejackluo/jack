// The pendulum models two equal point masses on massless rods. Angles
// are measured from vertical. Integrate in fixed steps, independent of FPS.
function derivative([a,b,u,v]) {
  const d = a-b, c = Math.cos(d), s = Math.sin(d), g = 14
  const p = -2*g*Math.sin(a)-v*v*s
  const q = -g*Math.sin(b)+u*u*s
  return [u,v,(p-c*q)/(2-c*c),(2*q-c*p)/(2-c*c)]
}
function advance(state,h) {
  const step = (k,f) => state.map((v,i) => v+h*f*k[i])
  const a = derivative(state), b = derivative(step(a,.5))
  const c = derivative(step(b,.5)), d = derivative(step(c,1))
  return state.map((v,i) => v+h*(a[i]+2*b[i]+2*c[i]+d[i])/6)
}

for (const article of document.querySelectorAll('[data-toy]')) {
  const toy = article.dataset.toy
  const ctx = article.querySelector('canvas').getContext('2d')
  const input = article.querySelector('input'), output = article.querySelector('output')
  const run = article.querySelector('.run')
  const tau = Math.PI*2
  const pendulum = toy === 'double_pendulum'
  const mix = toy === 'dual_lens_mixer'
  const colors = pendulum ? ['#201735','#ffac75','#ffddaa'] :
    mix ? ['#170f2a','#56c3db','#f04e69'] : ['#142e3e','#99edda','#ffbf79']
  const [ink,primary,second] = colors
  let frame, last, elapsed, state, trail, accumulator
  const point = (r,a) => [r*Math.sin(a), -r*Math.cos(a)]
  function circle(x,y,r,color,outline=false) {
    ctx.beginPath()
    ctx.arc(x,y,r,0,tau)
    if(outline) { ctx.strokeStyle=color; ctx.stroke() }
    else { ctx.fillStyle=color; ctx.fill() }
  }
  function line(a,b,color,width) {
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.lineTo(...b)
    ctx.lineWidth=width
    ctx.strokeStyle=color
    ctx.stroke()
  }
  function arms() {
    const [a,b]=state
    const joint=point(57,Math.PI-a), tip=point(57,Math.PI-b)
    return [joint,tip.map((v,i)=>v+joint[i])]
  }
  function draw() {
    ctx.setTransform(2,0,0,2,420,264)
    ctx.fillStyle=ink
    ctx.fillRect(-210,-132,420,264)
    ctx.lineWidth=1
    for(let i=-200;i<=200;i+=16)
      for(let j=-128;j<=128;j+=16) circle(i,j,.65,'#ffffff28')
    if(pendulum) {
      const [joint,tip]=arms()
      circle(0,0,114,primary+'32',true)
      for(let i=1;i<trail.length;i++){
        ctx.globalAlpha=i/trail.length
        line(trail[i-1],trail[i],primary,1.35)
      }
      ctx.globalAlpha=1
      line([0,0],joint,second,3)
      line(joint,tip,'#fff5df',3)
      for(const p of [[0,0],joint,tip]){
        circle(...p,8,primary)
        circle(...p,3,ink)
      }
    } else if(mix) {
      const offset=86*(1-input.value/100)
      ctx.globalCompositeOperation='lighter'
      for(const sign of [-1,1]){
        const x=sign*offset, tone=sign===1?primary:second
        const gradient=ctx.createRadialGradient(x,0,0,x,0,86)
        gradient.addColorStop(0,tone+'78')
        gradient.addColorStop(.9,tone+'bd')
        gradient.addColorStop(1,tone)
        circle(x,0,86,gradient)
        for(let r=94;r<126;r+=8) circle(x,0,r,tone+'44',true)
      }
      ctx.globalCompositeOperation='source-over'
    } else {
      for(const [radius,count,color] of [[103,4,primary],[67,Number(input.value),second]]) {
        ctx.lineWidth=1.5
        circle(0,0,radius,color+'80',true)
        const phase=elapsed/3
        for(let n=0;n<count;n++){
          const xy=point(radius,tau*n/count)
          const strength=Math.max(0,1-7*Math.abs(phase*count-Math.round(phase*count)))
          circle(...xy,6+strength*4,color)
          circle(...xy,14+strength*4,color+'55',true)
        }
        const xy=point(radius,tau*phase)
        line([0,0],xy,'#fff4',1)
        circle(...xy,4,'white')
      }
      circle(0,0,6,'#fff')
    }
  }
  function tick(now) {
    const delta=Math.min(.05,(now-last)/1000)
    elapsed+=delta
    last=now
    if(pendulum) {
      accumulator+=delta
      while(accumulator>=1/120){
        state=advance(state,1/120)
        trail.push(arms()[1])
        if(trail.length>380) trail.shift()
        accumulator-=1/120
      }
    }
    draw()
    frame=requestAnimationFrame(tick)
  }
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    if(run) run.textContent='Start'
  }
  function reset(){
    elapsed=accumulator=0
    state=[Number(input.value)*tau/360,-.7,0,0]
    trail=[]
    output.value=input.value+output.dataset.unit
    draw()
  }
  if(run) run.onclick=()=>{
    if(frame) return stop()
    last=performance.now()
    frame=requestAnimationFrame(tick)
    run.textContent='Pause'
  }
  article.querySelector('.reset').onclick=()=>{stop();input.value=input.defaultValue;reset()}
  input.oninput=reset
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(article)
  reset()
}
