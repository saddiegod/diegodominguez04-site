import * as T from 'three';
import {canvasMap} from './taller.js';
import {dome} from './cupula.js';
import {centre as Z,vaporPlan} from './vapor-plano.mjs';
import {exhibits} from './vitrinas.js';
const {PI:pi,sin,cos}=Math;
const light=color=>new T.MeshBasicMaterial({color});
function twilight(){
  return canvasMap(1536,768,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [v,color] of [[0,'#16102c'],[.35,'#73405b'],[.62,'#de724c'],[.8,'#ffda91'],[1,'#4b2238']])sky.addColorStop(v,color);
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    for(let n=0;n<280;n++){c.fillStyle='#ffe9b9';c.fillRect(n*34.87%w,n*n*43.312%450,n%3+1,2)}
    for(let n=0;n<4;n++){
      c.beginPath();c.moveTo(0,h);
      for(let i=0;i<=w;i+=3)c.lineTo(i,436+68*n+84*sin(i*.012+4*n)+23*cos(i*.067)+6*cos(i*.33));
      c.lineTo(w,h);c.fillStyle=['#944955','#6f3a53','#472a41','#231d32'][n];c.fill();
    }
  });
}
export function* vapor(t,g,a){
  const {box,put,disc,material,brass,bronze,grain,compact}=t;
  const ring=(r,s=.022)=>new T.TorusGeometry(r,s,compact?4:6,compact&&r<1.5?32:54).rotateX(pi/2);
  const clay=material(0x9e4430,grain),stone=material(0x5b4746,t.turf),terrace=material(0xa57152,t.paving),
    wood=material(0x783517,grain),charcoal=material(0x31212c,t.turf),sage=material(0x549685,grain),
    blue=material(0x1b6685),turquoise=light(0x49f4e3),gold=light(0xffc060),amber=light(0xff7822),white=light(0xffefaa);
  const lamp=canvasMap(128,128,c=>{
    const f=c.createRadialGradient(64,64,0,64,64,64);
    f.addColorStop(0,'#fff');f.addColorStop(.28,'#ffffff90');f.addColorStop(1,'#fff0');c.fillStyle=f;c.fillRect(0,0,128,128);
  });
  const halo=(color,opacity)=>new T.MeshBasicMaterial({map:lamp,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
  const warm=halo(0xff6b15,.64),cool=halo(0x47ffd2,.43);
  const shade=new T.MeshBasicMaterial({map:lamp,color:0x120618,transparent:true,opacity:.84,depthWrite:false});
  const patch=(m,x,z,w,d=w,y=.022)=>put(new T.PlaneGeometry(w,d).rotateX(-pi/2),m,x,y,z);
  function ball(m,x,y,z,r,h=r,d=r){
    const n=compact?(r<.1?6:r<.15?8:10):12;
    put(new T.SphereGeometry(1,n,compact?n/2:8).scale(r,h,d),m,x,y,z);
  }
  const sky=new T.MeshBasicMaterial({map:twilight(),side:T.DoubleSide});
  box(terrace,0,-.115,-11,18.2,.23,22.03,3.5);
  put(new T.PlaneGeometry(18.5,16),sky,0,8,-22.14);
  put(new T.PlaneGeometry(19,23).rotateX(pi/2),light(0x210f2f),0,15.85,-11);
  for(const s of [-1,1]){
    put(new T.PlaneGeometry(22.6,16),sky,9.26*s,8,-11,0,-s*pi/2);
    box(clay,s*5.35,4,-.1,7.34,8,.22);
    box(clay,s*9.1,1.9,-11,.2,3.8,22);
    box(stone,s*9,3.84,-11,.47,.15,22);
    box(stone,s*9,.53,-11.9,.52,1.1,21.2);
    box(stone,s*7.3,.52,Z+.45,4.6,1.06,.43);
    for(let j=0;j<6;j++){
      const z=-j*2.7-.81;
      box(wood,s*8.9,2.14,z,.39,4.53,.41);
      box(gold,s*8.72,2.61,z,.38,.55,.38);box(wood,s*8.75,2.93,z,.51,.11,.51);
      patch(warm,s*8.12,z,2.53);
    }
    for(let j=0;j<4;j++){
      const z=-1.55-j*3.63;
      const rc=new T.CatmullRomCurve3([new T.Vector3(-9,7,z),new T.Vector3(0,6.68+.12*j,z),new T.Vector3(9,7,z)]);
      if(s>0)put(new T.TubeGeometry(rc,18,.017,4),bronze,0,0,0);
      for(let k=0;k<11;k++){
        const X=s*(k+.5)*.82;
        ball(k%3?gold:white,X,6.63+.12*j+(.32-.12*j)*(X/9)**2,z,.068,.089,.068);
      }
    }
  }
  box(clay,0,6.13,-.11,3.45,3.7,.22);
  box(clay,0,11.86,-.025,18,7.85,.16);
  yield;
  dome(t,g);
  yield;
  disc(charcoal,0,.042,Z,6.2,.084,6.2,78);
  for(let i=0;i<6;i++)put(ring(1.57+.71*i,.015),i%2?brass:bronze,0,.091,Z);
  for(const s of vaporPlan.seats){
    const y=s.z<-9?.08:0;
    patch(shade,s.x,s.z,s.w*1.8,s.d*2.35,y+.02);
    box(wood,s.x,s.h/2+y,s.z,s.w-.08,s.h-.08,s.d-.08);
    box(clay,s.x,s.h-.08+y,s.z,s.w,.095,s.d);
    box(brass,s.x,s.h-.13+y,s.z,s.w+.03,.02,s.d+.03);
    box(stone,s.x,s.h-.023+y,s.z,s.w+.07,.053,s.d+.08);
  }
  for(let k=0;k<36;k++){
    const u=k*pi/18;
    if(cos(u)>.74)continue;
    const x=5.73*sin(u),z=Z+5.73*cos(u);
    disc(wood,x,.35,z,.143,.53,.173,9);
    ball(gold,x,.65,z,.092,.185,.092);
    patch(warm,x,z,1.87,1.87,.107);
  }
  // Two rings mark jumps. Different coloured inlays keep the entrances legible.
  for(const [z,y,m] of [[-6.8,.026,turquoise],[-11.12,.117,gold]]){
    patch(m===gold?warm:cool,0,z,2.6,2.6,y-.01);
    for(const r of [.85,1.01])put(ring(r,.024),m,0,y,z);
    for(let j=0;j<12;j++)put(new T.OctahedronGeometry(.086,0).scale(1,.35,2),m,.58*sin(j*pi/6),y,z+.58*cos(j*pi/6),0,j*pi/6);
  }
  // Altar with two candles and a broken red heart.
  const scarlet=material(0xba252c);
  box(wood,2.8,.54,-18.15,1.26,.9,.94);box(brass,2.8,1.03,-18.15,1.41,.08,1.06);
  for(const s of [-1,1]){
    const x=2.8+s*.45;
    disc(white,x,1.27,-18.15,.089,.44,.09,12);
    ball(gold,x,1.59,-18.15,.058,.143,.063);
    put(new T.SphereGeometry(1,12,8).scale(.118,.251,.11).rotateZ(-s*.47),scarlet,2.8+s*.115,1.32,-18.12);
  }
  put(new T.CircleGeometry(.75,48),white,0,2.55,-20.15);
  put(new T.CircleGeometry(.71,48),light(0x4a2640),.19,2.65,-20.12);
  put(new T.PlaneGeometry(3.48,3.48),warm,0,2.56,-20.19);
  yield;
  // Acequia and fish.
  const water=material(0x248f94,t.marble,{roughness:.19,metalness:.13,emissive:0x103c44});
  box(blue,7.96,.33,-3.91,1.92,.67,4.13);
  box(water,7.96,.69,-3.91,1.78,.11,3.95);
  for(const x of [7.06,8.86])box(brass,x,.75,-3.91,.11,.17,4.21);
  const fish=new T.Group();g.add(fish);
  t.finish(g);
  ball(amber,0,0,0,.105,.063,.24);put(new T.ConeGeometry(.123,.18,6).rotateX(pi/2),gold,0,0,-.27);
  t.finish(fish);
  yield;
  // Woven tray of flowers, agaves, wash basins and three glass flasks.
  for(let j=0;j<6;j++){
    const x=j<4?-7.82:j===4?7.62:5.8,z=j<4?-2-j*1.45:-9;
    disc(clay,x,.42,z,.38,.81,.62,compact?18:48);disc(bronze,x,.78,z,.65,.056,.65,20);
    for(let i=0;i<17;i++){
      const theta=i*2.4,l=.7+i%5*.18;
      put(new T.SphereGeometry(1,5,5).scale(.11,l*.57,.048).translate(0,l*.53,0).rotateX(i*.065),i%2?sage:greenLeaf(),x,.78,z,0,theta);
    }
  }
  function greenLeaf(){return t.green}
  patch(shade,-6.58,-8.64,2.9);
  disc(clay,-6.58,.45,-8.64,.49,.89,.78,compact?20:48);
  for(let i=0;i<46;i++)ball(i%3?amber:gold,-6.58+.61*sin(7*i),1+.091*cos(i*5),-8.64+.48*cos(i*9),.124,.096,.123);
  box(wood,4.27,.46,-6.82,1.84,.92,1.12);box(brass,4.27,.89,-6.82,1.89,.056,1.17);
  for(let j=-1;j<2;j++){
    const x=4.27+.52*j;
    ball([blue,sage,clay][j+1],x,1.19,-6.82,.209,.284,.209);
    disc(brass,x,1.47,-6.82,.102,.155,.115,12);
    for(let k=-2;k<=2;k++)put(new T.SphereGeometry(1,7,4).scale(.043,.22,.051).rotateZ(k*.43),sage,x+k*.064,1.69,-6.82);
  }
  yield;
  // A campfire in front of the red entrance. Fourteen separate flame tips
  // bend with different phases and drift sparks rise over the stacked logs.
  const X=-3.2,F=-4.83;
  disc(charcoal,X,.12,F,1.18,.23,1.18,26);
  patch(warm,X,F,6.15);
  for(let j=0;j<16;j++)put(new T.DodecahedronGeometry(.244),stone,X+1.05*cos(j*pi/8),.26,F+1.05*sin(j*pi/8));
  for(let j=0;j<9;j++){
    const angle=j*pi*2/9;
    put(new T.CylinderGeometry(.139,.179,1.14,10).rotateX(-.92),wood,X+.43*sin(angle),.51,F+.43*cos(angle),1.1,angle);
    ball(amber,X+.68*sin(angle),.38,F+.68*cos(angle),.132);
  }
  const flames=new T.InstancedMesh(new T.ConeGeometry(1,1,7).translate(0,.5,0),light(0xffffff),28);
  for(let j=0;j<28;j++)flames.setColorAt(j,new T.Color(j%2?0xffec8c:0xff6b12));
  const tr=new T.Object3D();
  const tips=Array.from({length:flames.count},(_,j)=>{
    const angle=j*2.4,r=.08+j%8*.083;
    return {angle,x:X+r*sin(angle),z:F+r*cos(angle),height:1.73-r*1.3};
  });
  flames.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const embers=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xffb140,size:.065}));
  const pos=new T.BufferAttribute(new Float32Array((compact?36:64)*3),3).setUsage(T.DynamicDrawUsage);
  // Allow Three to skip the fire when facing the altar. Bounds cover the full cycle.
  flames.boundingSphere=new T.Sphere(new T.Vector3(X,1.32,F),1.9);
  embers.geometry.setAttribute('position',pos);
  embers.geometry.boundingSphere=new T.Sphere(new T.Vector3(X,1.9,F),1.58);
  g.add(flames,embers);
  const aura=new T.Sprite(new T.SpriteMaterial({map:lamp,color:0xff7528,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending}));
  aura.position.set(X,1.2,F);aura.scale.set(4,4,1);g.add(aura);
  t.finish(g);
  yield;
  const shrine=new T.Group();shrine.position.set(0,.092,Z+6);g.add(shrine);
  const update=exhibits(t,shrine);
  return (time,trigger,elapsed)=>{
    update(time,trigger,elapsed);
    fish.position.set(7.89+.5*sin(time),.765,-3.9+1.33*cos(time));fish.rotation.y=time+pi/2;
    for(let j=0;j<tips.length;j++){
      const {angle,x,z,height}=tips[j];
      const size=.3+.13*sin(4*time+angle);
      tr.position.set(x,.49,z);
      tr.scale.set(size,height*(.81+.21*sin(time*10+angle)),size);
      tr.rotation.z=.23*sin(time*7+j);tr.updateMatrix();flames.setMatrixAt(j,tr.matrix);
    }
    flames.instanceMatrix.needsUpdate=true;
    for(let j=0;j<pos.count;j++){
      const f=(time*.54+j*.618)%1;
      pos.setXYZ(j,X+sin(j*36+f*5)*.49,.66+f*2.45,F+.47*cos(j*5+3*f));
    }
    pos.needsUpdate=true;
    aura.material.opacity=.59+.09*sin(time*13)+(trigger==='purgar'&&elapsed<2?.26:0);
  };
}
