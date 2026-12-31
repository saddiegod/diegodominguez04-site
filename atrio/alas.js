import * as T from 'three';
import {animateDoor,ease,exterior} from './recorrido.mjs';
import {layout,gallerySpace} from './plano.mjs';
import {buildRoom,threshold} from './galerias.js';
import {motifs} from './motivos.js';
import {hang,viewer} from './obras.js';

export function galleries(root,t,scene,camera,building){
  const $=s=>root.querySelector(s);
  const rooms=layout(JSON.parse($('.paseo').dataset.gallery));
  const materials=motifs(),ray=new T.Raycaster();
  const lens=$('[data-cross]'),directory=$('.directory');
  let active,near,show,player;
  const group=()=>{const g=new T.Group();scene.add(g);return g};
  // A gate belongs to both adjacent rooms, even when one room is culled.
  for(const r of rooms){
    r.entry=group();
    r.slide=threshold(t,r,r.entry,rooms[r.i-1]?.name||'La rotonda',materials.glass.map);
  }
  function prepare(r){
    if(r.space)return;
    r.space=group();
    buildRoom(t,r,materials,r.space);
    r.frames=r.works.map((w,i)=>hang(t,r,w,i,r.space));
    r.redraw=player.wake;
  }
  function update(p,dt,instant){
    let moving=false;
    building.visible=p.z>rooms[0].start-7;
    active=rooms.find(r=>p.z<r.start&&p.z>=r.end);
    let target=null,best=Infinity;
    for(const r of rooms){
      const visible=p.z<r.start+7&&p.z>r.end-7;
      r.entry.visible=Math.abs(p.z-r.start)<Math.max(42,r.length+8)||visible||r.i===active?.i+1;
      if(animateDoor(r.gate,p,dt,instant)){
        r.slide(ease(r.gate.progress));moving=true;
      }
      if(visible)prepare(r);
      if(!r.space)continue;
      r.space.visible=visible;
      for(const f of r.frames){
        const dz=p.z-f.work.z,dx=p.x-f.x;
        if(visible)f.load(Math.abs(dz));
        else f.unload();
        if(r!==active)continue;
        const d=Math.hypot(dx,dz);
        const facing=(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/d;
        if(d<7.5&&facing>.76&&d*(2-facing)<best){best=d*(2-facing);target=f}
      }
    }
    if(target!==near){
      near=target;lens.hidden=!near;
      if(near)lens.textContent='Contemplar · '+(near.work.caption||near.work.title);
    }
    return moving;
  }
  function connect(context){
    player=context;
    const {stop,wake,p}=context;
    show=viewer(root,stop);
    lens.onclick=()=>{if(near)show(near)};
    $('[data-map]').onclick=()=>{stop();directory.showModal()};
    directory.onclose=wake;
    $('.view-art').onclose=wake;
    const requested=new URLSearchParams(location.search).get('sala');
    const places=[{name:'Exterior',z:exterior},{name:'La rotonda',z:-3.4},...rooms];
    for(const [i,target] of places.entries()){
      const slug=target.url?.split('/').at(-2);
      const key=['exterior','rotonda','permanente'][i]||(target.i===5?'mi-vida':slug);
      const link=document.createElement('button');
      link.textContent=target.name;
      const enter=()=>{
        if(directory.open)directory.close();
        Object.assign(p,{x:0,z:target.z??target.start-1.62,yaw:0,pitch:i===0?.245:.11});
        context.started();wake();
      };
      link.onclick=enter;
      directory.querySelector('nav').append(link);
      if(key===requested)enter();
    }
  }
  function pick(e){
    if(!active)return;
    const bounds=$('canvas').getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-bounds.left)/bounds.width*2-1,y:1-(e.clientY-bounds.top)/bounds.height*2},camera);
    const hit=ray.intersectObjects(active.frames.map(f=>f.image),false)[0];
    if(hit)show(active.frames.find(f=>f.image===hit.object));
  }
  return {get name(){return active?.name},connect,pick,update,allows:(x,z)=>gallerySpace(rooms,x,z)};
}
