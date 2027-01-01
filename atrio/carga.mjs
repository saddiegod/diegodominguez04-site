// One cooperative queue for all four rooms, including Safari without
// requestIdleCallback. Don't let two expensive rooms start in the same frame.
export function loadingQueue(schedule){
  const pending=new Set();
  let busy=false;
  function scheduleNext(){
    if(!busy&&pending.size){busy=true;schedule(run)}
  }
  function run(){
    busy=false;
    const task=pending.values().next().value;
    if(!task)return;
    pending.delete(task);
    if(task())pending.add(task);
    scheduleNext();
  }
  return task=>{pending.add(task);scheduleNext()};
}

// Bounds of the opening in the horizontal projection of the camera frustum.
// Tilt widens the envelope. When looking straight up or down err on the side
// of showing the room. Arguments dx,dz run from the portal to the visitor.
export function inView(p,dx,dz,camera,radius=1.91){
  const forward=dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw);
  const across=Math.abs(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw));
  const v=Math.tan(camera.fov*Math.PI/360);
  const near=Math.cos(p.pitch)-Math.abs(Math.sin(p.pitch))*v;
  if(near<=0)return true;
  const slope=camera.aspect*v/near;
  return forward>=-radius&&across<=forward*slope+radius*Math.hypot(1,slope);
}
