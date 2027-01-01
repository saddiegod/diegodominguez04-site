import {grove} from './alameda.js';
import * as T from 'three';
import {canvasMap} from './taller.js';
import {terrace,beds,seats} from './terreno.mjs';
import {fountain,belvedere} from './pabellon.js';
import {souvenirs} from './detalles.js';
import {botanics,inWind} from './flores.js';
import {swallows} from './golondrinas.js';

export function garden(t,group){
  const {put,box,material,turf,grain,paving,trim,bronze,brass,stone,green,disc}=t;
  let seed=721;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const path=material(0xf2debe,paving),stonePath=material(0xd4ccb7,paving);
  const grass=material(0xb6b291,t.grass);
  const rock=material(0x9c8c7c,grain),wood=material(0x633e28,grain);
  const earth=material(0xfef4df,turf);
  box(earth,0,-.32,0,136,.3,136,6);
  const {front,back,half}=terrace;
  box(stonePath,0,-.091,21,42,.17,28,4);
  box(path,0,-.02,21,10.9,.04,28,4);
  // Dark stone edging is flush where the side paths cross the main avenue.
  for(const s of [-1,1]){
    box(green,s*5.26,.002,21,.13,.01,28);
    box(brass,s*5.12,.002,21,.042,.01,28);
    box(path,s*13.2,-.026,20,15.55,.05,5.68,3);
    for(const z of [17.16,22.84])box(green,s*13.2,.003,z,15.52,.015,.106);
    for(const {x,z,dx,dz} of beds.filter(b=>b.x*s>0)){
      box(stone,x,.15,z,dx*2,.37,dz*2);
      box(trim,x,.35,z,dx*2+.07,.11,dz*2+.07);
      box(grass,x,.415,z,dx*2-.31,.056,dz*2-.31,2);
    }
    for(let i=0;i<36;i++){
      const r=.6+random()*1.65;
      const edge=i<18;
      const x=s*(edge?6.9+random()*14:23.2+random()*7);
      const z=edge?2+random()*3.16:random()*38;
      put(new T.DodecahedronGeometry(r,0).scale(1.3,.74,1).rotateZ(random()*.7),rock,x,-.36,z,2,random()*6);
    }
  }
  // Railings follow the real edge of the terrace. Stone plinth, brass cap,
  // vertical ironwork and urns let the mountains remain visible behind them.
  function rail(x,z,length,a,count){
    const dx=Math.cos(a),dz=-Math.sin(a);
    const cut=(m,u,y,w,h,d)=>box(m,x+dx*u,y,z+dz*u,w,h,d,3,a);
    cut(stone,0,.04,length,.55,.34);
    cut(trim,0,.31,length,.11,.44);
    cut(green,0,1.02,length,.09,.13);
    cut(brass,0,1.08,length,.04,.165);
    for(let i=0;i<=count;i++){
      const u=length*(i/count-.5);
      cut(stone,u,.53,.51,1.19,.51);
      cut(trim,u,1.13,.66,.14,.66);
      if(i%2===0){
        disc(bronze,x+dx*u,1.25,z+dz*u,.129,.13,.094,12);
        put(new T.SphereGeometry(.14,10,8),brass,x+dx*u,1.4,z+dz*u);
      }
      if(i===count)break;
      for(let j=2;j<15;j++)cut(green,u+j*length/count/16,.68,.032,.68,.035);
    }
  }
  rail(0,back,42,0,12);
  for(const s of [-1,1]){
    rail(s*half,(front+back)/2,back-front,Math.PI/2,8);
    rail(s*13.45,front,14.98,0,4);
  }
  for(const {x,z} of seats){
    for(let j=-2;j<=2;j++)box(wood,x,.51,z+j*.131,3.22,.08,.123);
    for(const s of [-1,1]){
      box(trim,x+s*1.24,.225,z,.235,.49,.61);
      box(bronze,x+s*1.27,.77,z-.29,.074,.56,.075);
    }
    for(let j=0;j<3;j++)box(wood,x,.71+j*.14,z-.29,3.22,.117,.072);
    if(z>30&&x>0){
      box(brass,x,.85,z-.235,1.16,.21,.04);
      t.label('Esperanza    ·    23/02/2025    -D',x,.85,z-.21,1.08,.136);
    }
  }
  // Two brass locks on the balustrade, from «objetos».
  for(const u of [-.12,.12]){
    const x=-1.72+u;
    put(new T.TorusGeometry(.093,.016,6,24).rotateY(1.22),brass,x,1.067,back-.012);
    box(brass,x,.937,back-.085,.152,.168,.1);
    box(bronze,x,.93,back-.14,.022,.049,.018);
  }
  const foliage=new T.MeshLambertMaterial({map:t.pine,side:T.DoubleSide,alphaTest:.36});
  const clock={value:0};
  inWind(foliage,clock,.34);
  function pine(x,z,h){
    for(const a of [0,Math.PI/2]){
      const g=new T.PlaneGeometry(h*900/1536,h,1,4);
      if(random()>.5)g.scale(-1,1,1);
      put(g,foliage,x,h*.47,z,0,a+random()*.28);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<17;i++)pine(s*(24+random()*10),i*2.24-17,9+random()*12);
    for(let i=0;i<12;i++)pine(s*(10+random()*11),random()*13-10,10+random()*10);
    pine(s*8,3.4,13);
  }
  grove(group,clock);
  // Thin shadows at ground contact, even outside the sun's shadow map.
  const shade=new T.MeshBasicMaterial({map:canvasMap(64,64,c=>{
    const g=c.createRadialGradient(32,32,2,32,32,32);
    g.addColorStop(0,'#160b00d9');g.addColorStop(1,'#130e0000');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  }),transparent:true,depthWrite:false});
  for(const {x,z} of seats)put(new T.PlaneGeometry(5.5,1.7).rotateX(-Math.PI/2),shade,x,.018,z);
  souvenirs(t);
  // Keep the two heavy groups apart. Combining them gives even the chess
  // pieces a bounding sphere as wide as the garden.
  t.finish(group);
  const east=new T.Group(),west=new T.Group();
  group.add(east,west);
  belvedere(t);
  t.finish(east);
  const water=fountain(t,west);
  t.finish(west);
  const flight=swallows(group);
  const breeze=botanics(t,group,random,clock);
  t.finish(group);
  let lastTime;
  return (time,p,entrance)=>{
    group.visible=p.z> -7||entrance>0;
    if(!group.visible||time===lastTime)return;
    lastTime=clock.value=time;
    water(time);breeze(time);flight(time);
  };
}
