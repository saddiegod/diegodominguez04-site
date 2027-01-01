import {linen,vitral} from './tejidos.js';
import * as T from 'three';
import {floor} from './plano.mjs';
import {canvasMap} from './taller.js';

const pi=Math.PI;
const basic=color=>new T.MeshBasicMaterial({color});
const wallColors=[0xf6e6c9,0x354c71,0xdba16d,0xebc19a,0x772e29,0xe8dfcb];
const dadoColors=[0x315448,0x192b49,0x3e5250,0x915137,0x402820,0x776553];
const spring=[6.3,6.85,6.6,5.45,7.41,6.23];

// Sliding leaves have a pocket inside each dividing wall. Bake each leaf
// separately so one translation moves the wood, edging and handle together.
export function threshold(t,r,front,back,glassMap){
  const {box,put,brass,bronze,trim,green,label,arch,material,grain}=t;
  const z=r.start;
  const wood=material(dadoColors[r.i]);
  const surround=material(0xe0d1b5,grain);
  // The end of one gallery and the entrance to the next have different finishes.
  for(const side of [-1,1]){
    const i=side>0?r.i-1:r.i;
    if(i<0||!t.grain)continue;
    const panel=i===0?linen(t):material(wallColors[i]),skirt=material(dadoColors[i]);
    const face=z+side*(r.i?.351:.286),w=6.22,start=1.7;
    const height=i===1?11.3:9.27;
    for(const s of [-1,1]){
      const x=(w+start)*.5*s;
      box(panel,x,(height+1.23)/2,face,w-start,height-1.23,.027,1.27);
      box(skirt,x,1.91,face+side*.025,w-start,1.36,.054);
      for(const y of [1.52,2.49,spring[i]-.18])box(brass,x,y,face+side*.062,w-start,.04,.044);
      box(skirt,x,2.58,face+side*.052,w-start,.103,.09);
      if(i===0)for(const u of [2.8,4.8])box(brass,s*u,4.41,face+side*.023,.03,3.55,.05);
    }
    box(panel,0,(height+4.9)/2,face,3.4,height-4.9,.027,1.27);
  }
  // Fixed panels have their own batch. Otherwise the first sliding leaf
  // picks up both walls and drags their finish sideways whenever it opens.
  t.finish(front);
  const leaves=[];
  for(const side of [-1,1]){
    const piece=new T.Group();
    box(wood,side*.85,3.06,z,1.7,3.68,.18);
    for(const y of [1.95,3.05,4.15]){
      box(bronze,side*.85,y,z,1.44,.98,.21);
      box(brass,side*.85,y,z,1.37,.91,.235);
      box(wood,side*.85,y,z,1.31,.85,.25);
    }
    box(brass,side*.15,2.8,z,.048,.78,.4);
    t.finish(piece);leaves.push(piece);
  }
  if(!r.i){
    // Shared wall belongs to the always-visible threshold, never the scenery.
    for(const s of [-1,1]){
      box(t.stone,s*5.4,5.2,z,7.4,8,.55);
      box(wood,s*3.68,1.91,z-.30,3.26,1.36,.08);
      for(const y of [1.52,2.49])box(brass,s*3.68,y,z-.35,3.26,.04,.045);
      box(trim,s*3.68,2.62,z-.33,3.26,.11,.15);
    }
    box(t.stone,0,7.05,z,3.4,4.3,.55);
  }else{
    for(const s of [-1,1]){
      box(surround,s*4.45,6.5,z,5.5,10.6,.68);
      box(bronze,s*1.84,3.07,z,.27,3.7,.89);
    }
    box(surround,0,8.4,z,3.4,7,.68);
    box(wood,0,5.36,z+.36,3.79,.88,.08);
    label(r.name.toUpperCase(),0,5.36,z+.41,3.5,.37,'#ffeac2');
    for(const s of [-1,1])t.column(s*2.13,z+.48,floor,4.63,.29);
    arch(0,5.86,z+.43,1.86,.27,.31,trim);
    put(new T.CircleGeometry(1.86,40,0,pi),green,0,5.86,z+.386);
    for(let i=0;i<=12;i++){
      const g=new T.BoxGeometry(1.84,.027,.045).translate(.92,0,0).rotateZ(i*pi/12);
      put(g,brass,0,5.86,z+.43);
    }
    if(r.i===5){
      put(new T.CircleGeometry(1.15,48),new T.MeshBasicMaterial({map:glassMap,side:T.DoubleSide}),0,8.94,z+.399);
      for(const radius of [1.14,1.3])put(new T.TorusGeometry(radius,.065,6,64),brass,0,8.94,z+.46);
    }
    t.finish(front);
  }
  box(bronze,0,5.2,z-.37,3.84,.58,.085);
  for(const s of [-1,1])box(trim,s*1.89,3.1,z-.41,.36,3.8,.25);
  const text=canvasMap(768,112,(c,w,h)=>{
    c.font='54px Georgia';c.fillStyle='#f9deaf';c.textAlign='center';c.fillText(back,w/2,73,w-24);
  });
  put(new T.PlaneGeometry(3.5,.48),new T.MeshBasicMaterial({map:text,transparent:true}),0,5.2,z-.425,0,pi);
  t.finish(front);
  leaves.forEach(g=>front.add(g));
  return f=>leaves.forEach((g,i)=>g.position.x=(i?1:-1)*1.72*f);
}

export function buildRoom(t,r,m,group){
  const {box,put,material,grain,brass,trim,plaster,bronze,marble,paving}=t;
  const {start,end,bay,count,half:w,i,length}=r;
  const center=(start+end)/2,ceiling=spring[i];
  const wall=material(wallColors[i]),dado=material(dadoColors[i]);
  const night=material(0x425969),blue=material(0x889fae);
  const dark=material(0x392921,grain);
  const cast=i===4?vitral():null;
  const tile=material([0xfff0dd,0x7086af,0xdebd99,0xcb9c75,0xb68461,0xe7e2d8][i],i===1?paving:marble,{roughness:i===1?.44:.29});
  box(tile,0,floor-.105,center,2*w,.21,length+.01,3.4);
  for(const s of [-1,1]){
    for(const x of [.99,1.17,w-.58]){
      box(x===.99?brass:dado,s*x,floor+.005,center,x===1.17?.16:.043,.009,length);
    }
    // Split all the way through the wall, including the wainscot and brass.
    const portal=r.annexes.find(a=>a.side===s);
    const spans=portal?[[start,portal.mid+1.72],[portal.mid-1.72,end]]:[[start,end]];
    if(portal)box(wall,s*(w+.14),8.02,portal.mid,.28,4.64,3.44);
    for(const [from,to] of spans){
      const middle=(from+to)/2,span=from-to;
      box(wall,s*(w+.14),5.75,middle,.28,9.18,span);
      for(const [y,d,h] of [[1.41,.17,.36],[2.05,.09,1],[2.55,.16,.09],[ceiling,.26,.28]]){
        box(dado,s*(w-d/2),y,middle,d,h,span);
      }
      for(const y of [1.52,2.49,ceiling-.18])box(brass,s*(w-.14),y,middle,.08,.04,span);
    }
  }
  for(const {x,z} of r.seats){
    put(new T.PlaneGeometry(1.74,4.45).rotateX(-pi/2),m.shade,x,floor+.018,z);
    for(const sign of [-1,1]){
      box(bronze,x,1.45,z+sign*.94,.52,.44,.13);
      box(brass,x,1.37,z+sign*.94,.54,.06,.155);
    }
    for(let j=-2;j<=2;j++)box(dark,x+j*.126,1.715,z,.117,.1,2.55);
  }
  // Thirty coins in the second bay, opposite the second act.
  if(i===4){
    const seat=r.seats[0];
    for(let n=0;n<30;n++){
      const j=n%6,k=Math.floor(n/6);
      t.disc(brass,seat.x+(j-2.5)*.083,1.777,seat.z+(k-2)*.092,.035,.018,.035,12);
    }
  }
  if(i===5){
    box(wall,0,5.1,end,2*w,8,.36);
    for(const s of [-1,1])t.column(s*2.45,end+.71,floor,5.14,.34);
    box(blue,0,5.56,end+.24,4.4,.08,.1);
  }
  // Barrel vault in the lunar room and nave, a folded roof in the diptych,
  // otherwise a coffered skylight with clerestory ribs.
  if(i===1||i===4){
    const vault=new T.CylinderGeometry(w,w,length,48,1,true,0,pi).rotateZ(pi/2).rotateY(pi/2);
    vault.scale(1,.74,1);
    const lining=i===1?m.heavens:material(0x82422b,grain,{side:T.DoubleSide});
    put(vault,lining,0,ceiling,center);
  }else{
    box(i===2?dado:plaster,0,ceiling+1.5,center,2*w,.16,length);
    for(const s of [-1,1]){
      const g=new T.BoxGeometry(w*.73,.14,length).rotateZ(-s*.32);
      put(g,i===3?dark:trim,s*w*.67,ceiling+.58,center,3);
      box(brass,s*w*.34,ceiling+1.05,center,.09,.19,length);
    }
  }
  if(i===2){
    // «¿Y qué hay de las plantas?» connects Filosofando 1 and 2.
    t.disc(dark,2.59,7.28,start-6,.14,.39,.24,12);
    const leaf=material(0x3f7046);
    for(let k=0;k<11;k++){
      const g=new T.SphereGeometry(1,7,5).scale(.1,.033,.39).rotateX(-.15-k*.067).translate(0,.115,.276);
      put(g,leaf,2.59,7.53,start-6,0,k*2.4);
    }
    // Suspended opposing staircases above the clear pedestrian zone.
    for(let j=0;j<2;j++)for(let step=0;step<15;step++){
      const x=(step-7)*.43;
      box(step%2?trim:plaster,x,5.2+(j?14-step:step)*.145,start-6-j*10,.44,.23,1.23);
    }
  }
  for(let b=0;b<=count;b++){
    const z=start-1.5-b*bay;
    for(const s of [-1,1]){
      const x=s*(w-.39);
      put(new T.PlaneGeometry(1.85,1.85).rotateX(-pi/2),m.shade,x,floor+.013,z);
      if(i===0||i===4){
        t.column(x,z,floor,ceiling-floor,i===4?.36:.27);
        if(i===4)for(const y of [1.8,5.9,6.79])t.disc(brass,x,y,z,.38,.09);
      }else{
        box(i===2?dado:dark,x,ceiling/2+.56,z,.36,ceiling-1,.31);
        box(i===1?m.glow:brass,x-s*.19,ceiling/2+.56,z,.055,ceiling-1,.06);
      }
    }
    if(i===1||i===4){
      for(const offset of [-.12,.12]){
        const g=new T.TorusGeometry(w-.19,i===4?.105:.052,6,48,pi).scale(1,.74,1);
        put(g,brass,0,ceiling,z+offset);
      }
    }else{
      box(i===3?dark:trim,0,ceiling+.17,z,2*w,.36,.26);
      box(brass,0,ceiling-.03,z,2*w,.04,.2);
    }
    if(b===count)break;
    const mid=z-bay/2;
    if(i!==1&&i!==4){
      put(new T.PlaneGeometry(w*.65,bay-.16).rotateX(-pi/2),m.sky,0,ceiling+1.12,mid);
    }
    if(i===1){
      const radius=.9+b*.14;
      t.disc(brass,0,8.86,mid,.018,4);
      // Each sphere has a different terminator, fixed in world coordinates.
      const globe=new T.SphereGeometry(radius,t.compact?36:64,t.compact?24:40);
      const normals=globe.attributes.normal;
      const colors=[],phase=(b-1)*1.86;
      for(let j=0;j<normals.count;j++){
        const light=normals.getX(j)*Math.sin(phase)+normals.getZ(j)*Math.cos(phase);
        const shade=T.MathUtils.smoothstep(light,-.09,.16);
        colors.push(.078+shade*2.7,.15+shade*2.68,.37+shade*2.28);
      }
      globe.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      put(globe,new T.MeshBasicMaterial({map:grain,vertexColors:true}),0,6.99,mid,1.6);
      const armature=new T.Group();
      for(const d of [-1,1]){
        const g=new T.TorusGeometry(radius+.42,.024,5,56).rotateX(d*.96);
        armature.add(new T.Mesh(g,m.glow));
      }
      armature.position.set(0,6.99,mid);group.add(armature);
      (r.rings??=[]).push(armature);
      if(b===count-1){
        const star=new T.Group();
        star.position.set(0,6.99,mid);
        const light=new T.Mesh(new T.OctahedronGeometry(.118),m.glow);
        light.position.x=radius+.41;
        star.add(light);star.rotation.x=.96;group.add(star);
        r.orbit=star;
      }
      put(new T.RingGeometry(1.58,1.63,64).rotateX(-pi/2),m.glow,0,floor+.016,mid);
    }else if(i===2){
      const g=new T.BoxGeometry(6.5,.12,.13).rotateZ(b%2?.26:-.26);
      put(g,m.glow,0,6.39,mid);
    }else if(i===4){
      put(new T.PlaneGeometry(3.15,5.1),m.glass,w-.22,4.95,mid,0,-pi/2);
      for(let j=0;j<4;j++)box(bronze,w-.26,4.95,mid-1.575+1.05*j,.15,5.2,.09);
      put(new T.TorusGeometry(1.11,.084,6,48),brass,w-.31,5.82,mid,0,pi/2);
      t.disc(brass,0,9,mid,.027,4);
      put(new T.TorusGeometry(.94,.072,6,48).rotateX(pi/2),brass,0,6.96,mid);
      for(let j=0;j<12;j++)t.disc(m.glow,.94*Math.sin(j*pi/6),7.09,mid+.94*Math.cos(j*pi/6),.053,.31);
    }else if(i===3){
      const cool=b>=8;
      for(const s of [-1,1]){
        box(cool?blue:wall,s*(w-.065),3.91,mid,.065,3.15,bay-.4);
        box(cool?night:dado,s*(w-.13),1.99,mid,.12,1.03,bay-.4);
      }
      t.disc(dark,0,5.57,mid,.02,1.8);
      t.disc(cool?basic(0xd9f6ff):m.glow,0,4.93,mid,.4,.34,.21);
    }
    if(i===4){
      const rays=new T.PlaneGeometry(4.35,7.54).rotateX(-pi/2).rotateY(-pi*.43);
      put(rays,cast,.91,floor+.026,mid+.15);
      for(const offset of [-1.55,1.55]){
        t.disc(brass,-w+.47,3.65,mid+offset,.045,3.5);
        t.disc(m.glow,-w+.47,5.52,mid+offset,.08,.35);
      }
    }
    if(i!==1){
      const g=new T.PlaneGeometry(i===4?6:3.8,bay*.64).rotateX(-pi/2);
      const p=g.attributes.position;
      for(let j=0;j<p.count;j++)p.setZ(j,p.getZ(j)+.29*p.getX(j));
      put(g,m.sunlight,i===4?1.9:-.58,floor+.017,mid);
    }
  }
  t.finish(group);
}
