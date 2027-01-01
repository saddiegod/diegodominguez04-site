import {cocinaPlan} from './cocina-plano.mjs';
import {cantinaPlan} from './cantina-plano.mjs';
import {circoPlan} from './circo-plano.mjs';
import {vaporPlan} from './vapor-plano.mjs';
export const wings=[
  {key:'hogar',title:'La ventana de Hogar',room:0,side:-1,score:'sala',plan:cocinaPlan},
  {key:'tenampa',title:'El Tenampa',room:0,side:1,score:'tenampa',plan:cantinaPlan},
  {key:'circo',title:'La pista del circo',room:2,side:-1,score:'circo',plan:circoPlan},
  {key:'temazcal',title:'La casa del vapor',room:2,side:1,score:'mente',plan:vaporPlan}
];

// The plans use local metres. World +X is east and visitors approach looking down -Z.
export function world(a,q){
  return {...q,x:a.side*(a.wall-q.z),z:a.mid+a.side*q.x};
}
export function annexes(r){
  return wings.filter(a=>a.room===r.i).map(wing=>{
    const a={...wing,mid:r.start-1.5-r.bay*(r.cross+.5),wall:r.half};
    a.points=a.plan.points.map(q=>world(a,{...q,y:q.y+1.23}));
    a.seats=a.plan.seats.map(q=>world(a,{...q,w:q.d,d:q.w,yaw:q.yaw-a.side*Math.PI/2,annex:a.key}));
    return a;
  });
}
export function inWing(a,p){
  return a.side*p.x>a.wall+.1&&Math.abs(p.z-a.mid)<(a.plan.half||8);
}
export function sideSpace(r,x,z,height=0){
  const d=Math.abs(x)-r.half;
  if(d<=-1.01)return;
  const a=r.annexes.find(a=>a.side*x>0);
  if(!a)return false;
  const u=(z-a.mid)*a.side;
  if(d<.68)return Math.abs(u)<1.24&&(!a.gate||a.gate.progress>.86||Math.abs(d)>.42);
  const plan=a.plan;
  if(Math.abs(u)>(plan.half||8)-.48||d>(plan.depth||18)-.51)return false;
  if(plan.inside&&!plan.inside(u,-d))return false;
  for(const [X,Z,w,h] of plan.blocks)if(Math.abs(u-X)<w/2+.32&&Math.abs(d+Z)<h/2+.32)return false;
  return !plan.seats.some(s=>height<s.h&&Math.abs(u-s.x)<s.w/2+.32&&Math.abs(d+s.z)<s.d/2+.32);
}
