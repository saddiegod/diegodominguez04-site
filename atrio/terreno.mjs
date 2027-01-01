// Positions shared by the stonework and the walkable plan, in metres.
export const terrace={half:21,front:7.12,back:35};
export const pool={x:-13,z:20,r:3.86};
export const pavilion={x:13,z:20,r:3.95};
export const beds=[],seats=[];
for(const s of [-1,1]){
  for(const z of [13,27]){
    beds.push({x:s*6.6,z,dx:1.15,dz:3.92});
    beds.push({x:s*17.9,z,dx:1.28,dz:2.65});
  }
  for(const z of [9.55,30.6])seats.push({x:s*12.4,z});
}
export const posts=Array.from({length:8},(_,i)=>{
  const a=(i+.5)*Math.PI/4;
  return {x:pavilion.x+pavilion.r*Math.sin(a),z:pavilion.z+pavilion.r*Math.cos(a)};
});
export function grounds(x,z,height=0){
  const u=Math.abs(x);
  if(z>terrace.back-.56||u>terrace.half-.56)return false;
  if(z<terrace.front+.49)return u<5.03;
  if(Math.hypot(x-pool.x,z-pool.z)<pool.r+.36)return false;
  if(Math.abs(x-pavilion.x)<1.06&&Math.abs(z-pavilion.z)<1.06)return false;
  if(posts.some(p=>Math.hypot(x-p.x,z-p.z)<.7))return false;
  if(height<.55&&seats.some(p=>Math.abs(x-p.x)<1.94&&Math.abs(z-p.z)<.72))return false;
  return !beds.some(p=>Math.abs(x-p.x)<p.dx+.32&&Math.abs(z-p.z)<p.dz+.32);
}
export function locationName({x,z,yaw}){
  if(z<0)return 'La rotonda';
  if(z>29)return 'El mirador';
  if(z>7.5&&(Math.abs(x)>6.5||Math.abs(z-20)<3&&Math.abs(x)>3&&Math.abs(Math.sin(yaw))>.75))return x<0?'El estanque':'El pabellón';
  return 'Museo Diego Domínguez';
}
