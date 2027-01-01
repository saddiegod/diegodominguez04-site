import {grounds} from './terreno.mjs';
// Ground plan in metres. Camera angles use radians, facing -Z at rest.
export const exterior=23;
export const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export const eyeHeight=z=>1.66+1.23*clamp((7.15-z)/3.36,0,1);
export const ease=x=>x*x*(3-2*x);

// Ballistic motion relative to the local floor, including the approach stairs.
// Only designated bench surfaces can be crossed at height.
export const walkSpeed=4.4,runSpeed=7.6;
const gravity=16.2;
export function frameSeconds(last,now){
  // First frame after idling or a suspended main thread is a fresh input.
  const elapsed=(now-last)*.001;
  return !last||elapsed>.25?1/60:clamp(elapsed,0,1/15);
}
export function resetJump(p){
  p.jump=0;p.vertical=0;p.grounded=true;
}
export function takeoff(p){
  if(!p.grounded)return false;
  p.grounded=false;p.vertical=5.4;
  return true;
}
export function advanceJump(p,dt,top=0){
  if(p.grounded&&p.jump<=top+.001)return false;
  p.grounded=false;
  p.jump+=(p.vertical-gravity*dt/2)*dt;
  p.vertical-=gravity*dt;
  if(p.vertical<0&&p.jump<top+1e-6){
    resetJump(p);p.jump=top;
    return true;
  }
  return false;
}
export function createDoor(z){
  return {z,progress:0,opening:false};
}
export function animateDoor(door,visitor,dt,instant=false){
  const distance=Math.hypot(Math.max(0,Math.abs(visitor.x)-1.3),visitor.z-door.z);
  if(distance<5.85)door.opening=true;
  if(distance>6.6)door.opening=false;
  const old=door.progress;
  door.progress=clamp(old+(door.opening?1:-1)*(instant?1:dt/(door.opening?.71:1.1)),0,1);
  return old!==door.progress;
}

// The oak seats under the rotunda windows use five 10 cm slats, 11 cm
// apart. Keep the 32 cm visitor clearance for both blocking and landing.
export const rotundaSeats=[-5.64,5.64].map(x=>({
  x,z:-10.72,w:3.2,d:.54,h:.545,rx:1.92,rz:.59,
  yaw:Math.atan2(x,-10.72+6.45),annex:'rotonda'
}));
const pillars=Array.from({length:8},(_,i)=>{
  const a=(1.5+i*3)*Math.PI/12;
  return [5.67*Math.sin(a),-6.45+5.67*Math.cos(a)];
});
export function lobby(x,z,door,height=0){
  const u=Math.abs(x);
  if(z< -11.78)return false;
  if(z>7.35)return grounds(x,z,height);
  if(z>3.8)return u<5.03;
  if(z>.53){
    // The square plinths extend slightly beyond the round column shafts.
    if(u>=4.41)return false;
    return Math.abs(z-2.92)>.79||Math.abs(u-1.6)>.79&&u<4.01;
  }
  if(z> -2.21){
    if(door.progress<.88)return false;
    // Keep clear of the sweep and handles of the two open leaves.
    return u<1.13;
  }
  if(u>8.03)return false;
  if(z< -10&&rotundaSeats.some(s=>height<s.h&&Math.abs(x-s.x)<s.rx&&Math.abs(z-s.z)<s.rz))return false;
  if(z< -11.35&&Math.abs(u-2.36)<.8)return false;
  // Full sweep of the rolling stone in the east relief, including its radius.
  if(x>7.38&&Math.abs(z+6.5)<1.52)return false;
  return !pillars.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<.93);
}

// Axis separation lets the visitor slide along walls. Substeps prevent a slow
// frame from moving the eye through the jamb or a narrow column.
export function move(p,dx,dz,allowed){
  const steps=Math.ceil(Math.hypot(dx,dz)/.075);
  for(let i=0;i<steps;i++){
    if(dx&&allowed(p.x+dx/steps,p.z))p.x+=dx/steps;
    if(dz&&allowed(p.x,p.z+dz/steps))p.z+=dz/steps;
  }
}
