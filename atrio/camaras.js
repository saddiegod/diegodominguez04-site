import * as T from 'three';
import {canvasMap} from './taller.js';
import {floor} from './plano.mjs';
import {cantina} from './cantina.js';
import {cocina} from './cocina.js';
import {circo} from './circo.js';
import {vapor} from './vapor.js';
import {createDoor} from './recorrido.mjs';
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
  if(a.key==='tenampa'){
    a.gate=createDoor(0);
    const panels=[-1,1].map(side=>{
      const leaf=new T.Group();
      const oak=material(0x632911,t.grain),inset=material(0x341c14);
      box(oak,0,2.2,0,1.71,4.4,.14);
      for(const y of [.86,2.7]){
        const h=y<1?1.12:2.08;
        box(brass,0,y,0,1.39,h,.165);
        box(inset,0,y,0,1.31,h-.08,.19);
        box(oak,0,y,0,1.16,h-.22,.212);
      }
      box(brass,-side*.64,1.61,0,.066,.58,.34);
      t.finish(leaf);g.add(leaf);return leaf;
    });
    a.slide=f=>panels.forEach((door,i)=>{door.position.x=(i?1:-1)*(.85+1.73*f)});
    a.slide(0);
  }
  parent.add(g);
}

// The pre-rendered maps are generated from the same local painting functions.
// For a deep link or a failed download the procedural drawing still works.
const surfaces={hogar:['cantera'],tenampa:['tileMap','signMap'],
  circo:['boards','drape','moonlight','carpet'],temazcal:['mural','lining']};
export function preloadMaps(a){
  if(a.baked||a.space)return;
  a.baked={};
  for(const name of surfaces[a.key]){
    const img=new Image();
    img.decoding='async';img.fetchPriority='low';
    img.onload=async()=>{
      try{await img.decode()}catch{return}
      if(a.space)return;
      const texture=new T.Texture(img);
      texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
      a.baked[name]=texture;
    };
    img.src='/img/atrio/interiores/'+name+'.webp';
  }
}
export function chamber(t,a,parent){
  const g=position(a);
  const kit=t.fork();
  kit.baked=a.baked;
  const builder=({hogar:cocina,tenampa:cantina,circo,temazcal:vapor})[a.key](kit,g,a);
  return ()=>{
    const part=builder.next();
    if(!part.done)return true;
    a.animate=part.value;
    g.visible=false;
    parent.add(g);a.space=g;a.build=null;
    a.baked=null;
    return false;
  };
}
