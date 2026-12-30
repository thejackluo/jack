// Use the announced gate and current flight telemetry, without teleporting,
// removing traffic or modifying fuel. Commands change at 10 Hz.
export function missionPilot(f,waypointX){
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
  if(f.y>=f.m.turn)return {boost:!!f.awaiting}
  const q=f.course[f.cleared],id=f.job.id
  let target=0
  if(q){
    const eta=clamp((q.y-f.y)/Math.max(1,f.vy),0,1.3)
    target=waypointX(q,f.time+eta)
  }else if(id===5)target=f.dropX
  else if(id===21||id===0||id===10)target=0
  else target=f.course.at(-1).x
  const desired=clamp((target-f.x-1.08*f.vx)*.0046-f.wind*.0025,-(id===21?.7:.53),id===21?.7:.53)
  const error=desired-(f.tilt+.137*f.omega)
  const cmd={boost:!!f.awaiting}
  if(Math.abs(error)>.043&&f.time>1)cmd[error>0?'right':'left']=true
  if(f.vy>.989*f.limit&&!f.awaiting)cmd.down=true
  if(f.hoses?.near)cmd.down=true
  if(id===1&&f.y>=1250&&!f.quietScan)cmd.down=true
  if(id===5&&f.y>=8600&&!f.delivery)cmd.down=true
  return cmd
}
