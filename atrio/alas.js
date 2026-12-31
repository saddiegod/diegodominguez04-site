import * as T from 'three';
import {animateDoor,ease,exterior} from './recorrido.mjs';
import {findLeaf} from './huellas.mjs';
import {layout,gallerySpace} from './plano.mjs';
import {buildRoom,threshold} from './galerias.js';
import {motifs} from './motivos.js';
import {hang,viewer} from './obras.js';

export function galleries(root,t,scene,camera,building){
  const $=s=>root.querySelector(s);
  const rooms=layout(JSON.parse($('.paseo').dataset.gallery));
  const materials=motifs(),ray=new T.Raycaster();
  const lens=$('[data-cross]'),directory=$('.directory');
  const letter=$('.letter');
  let active,near,show,player;
  function readLeaf(item){
    player.stop();
    for(const page of letter.querySelectorAll('section'))page.hidden=page.dataset.leaf!==item.id;
    letter.showModal();letter.scrollTop=0;
  }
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
      if(visible&&r.orbit)r.orbit.rotation.z=instant?0:performance.now()*.00038;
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
    if(!active)target=findLeaf(p);
    if(target!==near){
      near=target;lens.hidden=!near;
      if(near)lens.textContent=near.id?'Leer fragmento':'Contemplar · '+(near.work.caption||near.work.title);
    }
    return moving;
  }
  function connect(context){
    player=context;
    const {stop,wake,p}=context;
    show=viewer(root,stop);
    lens.onclick=()=>{if(near?.id)readLeaf(near);else if(near)show(near)};
    letter.onclose=wake;
    $('[data-map]').onclick=()=>{stop();directory.showModal()};
    directory.onclose=wake;
    $('.view-art').onclose=wake;
    const requested=new URLSearchParams(location.search).get('sala');
    const places=[{name:'Exterior',z:exterior},{name:'La rotonda',z:-3.4},...rooms,
      {key:'estanque',name:'Estanque',x:-4.58,z:20,yaw:Math.PI/2,pitch:.022},
      {key:'pabellon',name:'Pabellón',x:3.48,z:20,yaw:-Math.PI/2,pitch:.16},
      {key:'mirador',name:'Mirador',x:0,z:30,yaw:Math.PI,pitch:.06}];
    for(const [i,target] of places.entries()){
      const slug=target.url?.split('/').at(-2);
      const key=target.key||['exterior','rotonda','permanente'][i]||(target.i===5?'mi-vida':slug);
      const link=document.createElement('button');
      link.textContent=target.name;link.dataset.place=key;
      const enter=()=>{
        if(directory.open)directory.close();
        Object.assign(p,{x:target.x??0,z:target.z??target.start-1.62,yaw:target.yaw??0,pitch:target.pitch??(i===0?.245:.11)});
        context.started();wake();
      };
      link.onclick=enter;
      directory.querySelector(target.key?'.destinations':'nav').append(link);
      if(key===requested)enter();
    }
  }
  function pick(e){
    const bounds=$('canvas').getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-bounds.left)/bounds.width*2-1,y:1-(e.clientY-bounds.top)/bounds.height*2},camera);
    if(!active){
      if(near&&ray.ray.distanceToPoint(new T.Vector3(near.x,near.y,near.z))<.93)readLeaf(near);
      return;
    }
    const hit=ray.intersectObjects(active.frames.map(f=>f.image),false)[0];
    if(hit)show(active.frames.find(f=>f.image===hit.object));
  }
  return {get alive(){return !!active?.orbit},get name(){return active?.name},connect,pick,update,allows:(x,z)=>gallerySpace(rooms,x,z)};
}
