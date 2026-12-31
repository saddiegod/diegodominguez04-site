import * as T from 'three';
import {canvasMap} from './taller.js';

// Each cloud is one draw. Particles drift relative to the architecture.
export function atmosphere(scene,compact){
  const sprite=canvasMap(64,64,c=>{
    const g=c.createRadialGradient(32,32,1,32,32,32);
    g.addColorStop(0,'#fff');g.addColorStop(.13,'#ffffed');g.addColorStop(.27,'#ffefb460');
    g.addColorStop(1,'#fff2ba00');c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  let seed=97;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function lights(count,point,color,size,bright){
    const geometry=new T.BufferGeometry();
    const vertices=Array.from({length:count},(_,j)=>point(j)).flat();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    const material=new T.PointsMaterial({color,size,map:sprite,transparent:true,opacity:bright,depthWrite:false,blending:T.AdditiveBlending});
    const cloud=new T.Points(geometry,material);
    scene.add(cloud);
    return cloud;
  }
  const dust=lights(compact?160:320,()=>[(rand()-.5)*6,1.85+rand()*4,(rand()-.5)*22],0xffeab4,.055,.43);
  const stars=lights(1300,()=>{
    const a=rand()*Math.PI*2,b=rand()*1.5;
    return [80*Math.cos(b)*Math.cos(a),80*Math.sin(b),80*Math.cos(b)*Math.sin(a)];
  },0xfffceb,.54,.93);
  stars.material.fog=false;
  const flies=Array.from({length:4},(_,i)=>lights(compact?58:100,j=>{
    if(j<15)return [Math.cos(j*17+i)*4.6,.74+rand()*2.5,9+rand()*10];
    const x=(rand()<.5?-1:1)*(3.4+rand()*15);
    return [x,.41+3.1*rand()**2,7+rand()*26];
  },i%2?0xffe25c:0xf7ffa5,.32,.91));
  return (p,time,night)=>{
    dust.visible=p.z<-.7&&p.z>-52;
    if(dust.visible){
      dust.position.set(Math.cos(time*.3)*.2,Math.sin(time*.4)*.12,Math.round(p.z/12)*12);
      dust.rotation.y=Math.sin(.14*time)*.072;
    }
    stars.visible=night;
    if(night)stars.position.set(p.x,1,p.z);
    flies.forEach((cloud,i)=>{
      cloud.visible=night;
      if(!night)return;
      const t=time*(.6+i*.17)+9*i;
      cloud.position.set(.74*Math.cos(t),.24*Math.sin(1.52*t),.48*Math.sin(1.2*t));
      cloud.material.opacity=.66+.32*Math.cos(3*t);
    });
  };
}
