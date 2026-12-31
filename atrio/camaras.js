import * as T from 'three';
import {canvasMap} from './taller.js';
import {floor} from './plano.mjs';
import {exhibits} from './vitrinas.js';
const pi=Math.PI;
const colors={
  hogar:[0xd9bd86,0x344c39,0xffe9b0,0xc7a273],
  tenampa:[0x9e5133,0x134643,0xffb44d,0x773d25],
  circo:[0x701d2a,0x271b2a,0xffcb63,0x8c4033],
  temazcal:[0x34535a,0x192731,0x89e8db,0x516063]
};
function position(a){
  const group=new T.Group();
  group.rotation.y=-a.side*pi/2;
  group.position.set(a.side*a.wall,floor,a.mid);
  return group;
}

// A portal is part of the parent gallery even when its chamber is culled.
export function portal(t,a,parent){
  const g=position(a),{box,put,brass,bronze,trim,material}=t;
  const lacquer=material(colors[a.key][1]);
  const glow=new T.MeshBasicMaterial({color:colors[a.key][2]});
  box(lacquer,0,4.8,0,3.45,1.02,.43);
  for(const s of [-1,1]){
    box(lacquer,s*1.8,2.39,0,.31,4.78,.78);
    box(brass,s*1.64,2.2,.38,.045,4.4,.06);
    box(trim,s*1.8,.17,0,.52,.34,.88);
    box(bronze,s*1.8,4.21,0,.5,.17,.87);
    box(glow,s*1.83,2.53,.407,.063,2.97,.045);
    box(brass,0,4.77,s*.254,3.36,.043,.04);
    box(brass,0,4.31,s*.254,3.36,.043,.04);
  }
  for(const z of [-.23,.23]){
    put(new T.TorusGeometry(1.66,.062,5,48,pi).scale(1,.55,1),brass,0,3.35,z);
    for(let k=1;k<10;k++){
      const th=k*pi/10;
      put(new T.SphereGeometry(.052,8,6),glow,1.54*Math.cos(th),3.35+.82*Math.sin(th),z);
    }
  }
  t.label(a.title.toUpperCase(),0,4.53,.29,3.05,.34,'#fff2bf');
  box(brass,0,.008,0,3.38,.016,.095);
  t.finish(g);
  // A far-away portal must still have a back, even before its displays load.
  a.backing=new T.Mesh(new T.PlaneGeometry(3.46,4.36),new T.MeshBasicMaterial({color:colors[a.key][1]}));
  a.backing.position.set(0,2.16,.005);
  g.add(a.backing);
  parent.add(g);
}

// Three different horizons seen through the rear arcade.
function horizon(key){
  return canvasMap(1024,512,(c,w,h)=>{
    const night=key==='temazcal',bar=key==='tenampa';
    const sky=c.createLinearGradient(0,0,0,h);
    const palette=night?['#071522','#156070','#d1d9ae']:bar?['#211530','#9c3853','#ffaf53']:['#88b6c3','#f9d591','#fff1c0'];
    palette.forEach((col,i)=>sky.addColorStop(i*.36,col));
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    if(night||bar){
      c.fillStyle='#ffefbe';
      for(let j=0;j<160;j++)c.fillRect((j*321.54)%w,(j*j*532.7)%305,j%3+1,2);
    }
    c.fillStyle=night?'#e8ffe4':'#fff4b4';c.shadowBlur=46;c.shadowColor=c.fillStyle;
    c.beginPath();c.arc(512,185,night?71:86,0,2*pi);c.fill();c.shadowBlur=0;
    if(night){c.fillStyle='#134053';c.beginPath();c.arc(512,185,63,0,2*pi);c.fill()}
    const ridges=night?['#426f72','#255259','#13333b','#0c242d']:bar?['#96454d','#653448','#321c36','#201826']:['#bf9661','#8d8354','#596745','#34432c'];
    ridges.forEach((color,i)=>{
      c.beginPath();c.moveTo(0,h);c.fillStyle=color;
      for(let x=0;x<=w;x+=2){
        const y=244+55*i+42*Math.cos(.013*x+i)+15*Math.cos(.028*x+i*8)+6*Math.cos(.07*x+i)+2*Math.sin(x);
        c.lineTo(x,y);
      }
      c.lineTo(w,h);c.fill();
    });
    for(let i=0;i<75;i++){
      const x=i*14,y=475+25*Math.cos(i);
      c.fillStyle=ridges[3];
      if(bar){
        const height=30+80*Math.sin(i*51)**2;
        c.fillRect(x,y-height,19,180);
        c.fillStyle='#ffad55';c.fillRect(x+7,y-height+9,4,9);
      }else{
        c.beginPath();c.moveTo(x-22,h);c.lineTo(x,y-(night?57:143)*Math.sin(i*43)**2);
        c.lineTo(x+22,h);c.fill();
      }
    }
  });
}

export function chamber(t,a,m,parent){
  const g=position(a);
  const {put,box,disc,material,brass,bronze,grain}=t;
  const [w,b,light,f]=colors[a.key];
  const wall=material(w,grain),base=material(b,grain),stone=material(f,t.marble,{roughness:.32});
  const lamp=new T.MeshBasicMaterial({color:light});
  const ring=(r,y,z,mat,width=.03)=>put(new T.TorusGeometry(r,width,6,60).rotateX(pi/2),mat,0,y,z);
  const tent=a.key==='circo',bar=a.key==='tenampa',bath=a.key==='temazcal';
  box(stone,0,-.106,-4.5,9.9,.21,9.02);
  box(base,0,5.87,-4.5,10,.18,9.2);
  box(wall,0,2.9,-9.12,9.9,6,.26);
  for(const s of [-1,1]){
    box(wall,s*4.92,2.9,-4.5,.24,6,9.1);
    box(wall,s*3.31,2.9,-.14,3.18,6,.32);
    box(base,s*4.69,.47,-4.5,.23,.95,9);
    for(const y of [.21,.95,4.89,5.22]){
      box(brass,s*4.56,y,-4.5,.06,.06,9);
      box(brass,0,y,-8.85,9.4,.06,.06);
    }
    for(let k=0;k<4;k++){
      const z=-1.29-2*k;
      box(base,s*4.63,2.89,z,.33,5.78,.32);
      box(lamp,s*4.45,3.3,z,.07,1.58,.089);
    }
    for(let j=0;j<2;j++)box(brass,s*(4.06+j*.14),.013,-4.5,.027,.02,8.6);
  }
  // Waist-low gallery cord, visible from both the doorway and the displays.
  for(const x of [-4.48,-1.5,1.5,4.48]){
    disc(bronze,x,.044,-4.61,.152,.09,.124,16);
    disc(brass,x,.4,-4.61,.034,.73,.027,12);
    put(new T.SphereGeometry(.061,12,8),brass,x,.77,-4.61);
  }
  for(const x of [-3,0,3]){
    const cord=new T.CatmullRomCurve3([-1.5,0,1.5].map(dx=>new T.Vector3(dx+x,dx?.692:.49,-4.61)));
    put(new T.TubeGeometry(cord,16,.021,6),bronze,0,0,0);
    put(new T.PlaneGeometry(3.5,2.97).rotateX(-pi/2),m.shade,x,.028,-5.95);
    disc(brass,x,.011,-6,1.325,.018,1.325,48);
    disc(base,x,.023,-6,1.29,.013,1.29,48);
    disc(bronze,x,5.18,-5.94,.016,1.31,.016,8);
    disc(brass,x,4.5,-5.94,.37,.39,.15);
    disc(lamp,x,4.29,-5.94,.33,.052);
    // A soft pool of light reaches the object without another shadow pass.
    put(new T.PlaneGeometry(3.2,3.2).rotateX(-pi/2),m.pool,x,.041,-6);
  }
  if(!tent){
    const view=new T.MeshBasicMaterial({map:horizon(a.key)});
    put(new T.PlaneGeometry(8.94,4.32),view,0,2.97,-8.95);
    for(let j=-3;j<=3;j++){
      box(base,j*1.5,2.91,-8.85,.116,4.49,.22);
      if(j!==3)t.arch(j*1.5+.75,4.23,-8.7,.73,.16,.064,brass,11);
    }
    for(const y of [.83,1.23,4.22,5.14])box(base,0,y,-8.83,9.26,.12,.24);
  }
  if(tent){
    const linen=material(0xf4d491,grain);
    for(let j=0;j<24;j++){
      const cap=new T.CylinderGeometry(.48,6.64,1.55,5,1,true,j*pi/12,pi/12+.002);
      cap.scale(-1,1,1);
      put(cap,j%2?wall:linen,0,5.02,-4.5);
    }
    for(let k=-22;k<=22;k++){
      disc(k%2?wall:base,k*.215,2.42,-8.66,.16,4.91,.15,10);
      if(k%2===0)put(new T.SphereGeometry(.068,8,6),lamp,k*.211,3.78+.34*Math.cos(k*.53),-8.4);
    }
    for(const r of [2.09,2.25,2.87])ring(r,.024,-3.41,brass);
    ring(3.32,4.91,-4.5,lamp,.056);
  }else if(bar){
    for(const z of [-2,-4,-7.55]){
      box(base,0,5.54,z,9.8,.54,.38);
      const flags=[wall,brass,material(0x237566),material(0xe9cb92)];
      for(let i=-9;i<=9;i++){
        const y=4.08+i*i*.012;
        box(flags[Math.abs(i+9)%4],i*.5,y,z,.42,.45,.015);
        put(new T.SphereGeometry(.07,8,6),lamp,i*.5,y+.35,z);
        for(let n=-1;n<=1;n++)box(base,i*.5+n*.115,y-.04,z,.056,.11,.019);
      }
    }
  }else if(bath){
    for(let i=0;i<6;i++){
      const r=.67+i*.59;
      ring(r,5.61-.23*i,-4.8,i%2?brass:lamp,.057);
      ring(r,.023,-4.48,brass,.018);
    }
    for(const r of [1.06,1.24,1.38])ring(r,.028,-1.38,lamp);
  }else{
    for(let j=0;j<8;j++)box(base,0,5.67,-.55-j*1.1,9.6,.26,.14);
    for(const x of [-3,0,3])put(new T.PlaneGeometry(2.8,5.25).rotateX(-pi/2),m.sunlight,x,.021,-3.9);
  }
  t.finish(g);
  a.animate=exhibits(t,g,a.key);
  a.space=g;
  parent.add(g);
}
