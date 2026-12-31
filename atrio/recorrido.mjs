import {grounds} from './terreno.mjs';
// Ground plan in metres. Camera angles use radians, facing -Z at rest.
export const exterior=23;
export const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export const eyeHeight=z=>1.66+1.23*clamp((7.15-z)/3.36,0,1);
export const ease=x=>x*x*(3-2*x);

export function createDoor(z){
  return {z,progress:0,opening:false};
}
export function animateDoor(door,visitor,dt,instant=false){
  const distance=Math.hypot(Math.max(0,Math.abs(visitor.x)-1.3),visitor.z-door.z);
  if(distance<4.8)door.opening=true;
  if(distance>6)door.opening=false;
  const old=door.progress;
  door.progress=clamp(old+(door.opening?1:-1)*(instant?1:dt/1.18),0,1);
  return old!==door.progress;
}

const pillars=Array.from({length:8},(_,i)=>{
  const a=(1.5+i*3)*Math.PI/12;
  return [5.67*Math.sin(a),-6.45+5.67*Math.cos(a)];
});
export function lobby(x,z,door){
  const u=Math.abs(x);
  if(z< -11.78)return false;
  if(z>7.35)return grounds(x,z);
  if(z>3.71)return u<5.03;
  if(z>.43){
    return u<4.41&&![1.6,4.8].some(cx=>Math.hypot(u-cx,z-2.92)<.78);
  }
  if(z> -2.1){
    if(z>-.92&&door.progress<.85)return false;
    // Keep clear of the sweep and handles of the two open leaves.
    return u<1.13;
  }
  if(u>8.03||z< -10.08&&u>3.56&&u<7.58)return false;
  if(x>7.53&&Math.abs(z+5.9)<.76)return false;
  return !pillars.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<.93);
}

// Axis separation lets the visitor slide along walls. Substeps prevent a slow
// frame from moving the eye through the jamb or a narrow column.
export function move(p,dx,dz,allowed){
  const steps=Math.ceil(Math.hypot(dx,dz)/.075);
  for(let i=0;i<steps;i++){
    if(allowed(p.x+dx/steps,p.z))p.x+=dx/steps;
    if(allowed(p.x,p.z+dz/steps))p.z+=dz/steps;
  }
}
