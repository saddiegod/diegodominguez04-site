import {locationName} from './terreno.mjs';
import {floorplan} from './plano-visual.js';
import {encounter} from './encuentro.js';
import {benches,support} from './bancas.mjs';
import {diary} from './diario.js';
import {loadingQueue,inView,throughGate} from './carga.mjs';
import {portal,chamber,preloadMaps} from './camaras.js';
import {inWing} from './anexos.mjs';
import {score} from './sonido.mjs';
import {memory,finalSpace} from './memoria.mjs';
import {farewell,ending} from './despedida.js';
import * as T from 'three';
import {animateDoor,ease,exterior} from './recorrido.mjs';
import {findLeaf} from './huellas.mjs';
import {layout,sightlines,gallerySpace} from './plano.mjs';
import {buildRoom,threshold} from './galerias.js';
import {motifs} from './motivos.js';
import {frames,viewer} from './obras.js';

export function galleries(root,t,scene,camera,building,lamp,renderer){
  const $=s=>root.querySelector(s);
  const rooms=layout(JSON.parse($('.paseo').dataset.gallery));
  const materials=motifs(),ray=new T.Raycaster();
  const lens=$('[data-cross]'),directory=$('.directory');
  const letter=$('.letter');
  let active,side,near,show,player,finale,sound,volume=-1,storage,book,air='';
  const seating=benches(rooms);
  const wings=rooms.flatMap(r=>r.annexes);
  t.paint=loadingQueue(run=>requestAnimationFrame(()=>setTimeout(run,0)));
  t.upload=map=>renderer.initTexture(map);
  const initialized=new WeakSet();
  if(t.atlas)t.paint(()=>{renderer.initTexture(t.atlas)});
  function warmMaps(group){
    group.traverse(node=>{
      const map=node.material?.map;
      if(!map||map.mapping!==T.UVMapping||initialized.has(map))return;
      initialized.add(map);
      t.paint(()=>{renderer.initTexture(map)});
    });
  }
  try{storage=localStorage}catch{}
  const history=memory(rooms,storage),last=rooms.at(-1),read={};
  const guest={};
  let meeting,plan;
  function unlock(){
    if(last.final||!history.complete())return;
    if(last.space){
      last.frames.forEach(f=>f.unload());scene.remove(last.space);last.space=null;
    }
    last.end=last.start-30;last.final=true;
  }
  function readLeaf(item){
    if(side&&book.mode(item)==='read')side.trigger=item.id;
    book.open(item);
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
    if(r.final){
      r.redraw=player.wake;
      r.frames=farewell(t,r,rooms,materials);
      return;
    }
    buildRoom(t,r,materials,r.space);
    for(const a of r.annexes)portal(t,a,r.space);
    warmMaps(r.space);
    r.frames=frames(t,r);
    r.redraw=player.wake;
  }
  const queue=loadingQueue(run=>requestAnimationFrame(()=>setTimeout(run,0)));
  function warm(a,r,required){
    if(a.space)return;
    if(!a.build){
      a.build=chamber(t,a,r.space);
      a.step=()=>{
        if(!r.preload||!a.build)return false;
        if(a.build())return true;
        warmMaps(a.space);
        return false;
      };
    }
    if(required){
      // A shortcut can skip the entire approach. Never show an unfinished room.
      while(a.build)a.build();
    }else queue(a.step);
  }
  function update(p,dt,instant){
    if(!last.final){history.update(p.z);unlock()}
    const depth=last.start-p.z;
    const level=p.twilight?0:last.final?Math.min(1,Math.max(0,1-depth/17)):1;
    if(level!==volume){
      volume=level;document.dispatchEvent(new CustomEvent('museum-volume',{detail:level}));
    }
    if(player.door.opening!==player.wasOpen){
      player.wasOpen=player.door.opening;
      if(player.wasOpen)document.dispatchEvent(new CustomEvent('museum-effect',{detail:'door'}));
    }
    let moving=finale.update(last.final?last:null,depth,dt,instant);
    // Retain both neighbours until the last moving leaf seals the opening.
    for(const r of rooms){
      const before=r.gate.opening;
      if(animateDoor(r.gate,p,dt,instant)){
        if(!before&&r.gate.opening&&!instant)document.dispatchEvent(new CustomEvent('museum-effect',{detail:'door'}));
        r.slide(ease(r.gate.progress));moving=true;
      }
    }
    building.visible=p.z>rooms[0].start||rooms[0].gate.progress>0;
    const wind=p.z>0&&!p.twilight?Math.min(1,p.z/8):0;
    const water=wind*Math.max(0,1-Math.hypot(p.x+13,p.z-20)/14);
    const field=Math.round(wind*16)+'/'+Math.round(water*24);
    if(air!==field){
      air=field;
      document.dispatchEvent(new CustomEvent('museum-air',{detail:{wind,water}}));
    }
    active=rooms.find(r=>p.z<r.start&&p.z>=r.end);
    const was=side;
    side=active?.annexes.find(a=>inWing(a,p));
    if(side!==was&&side){side.began=performance.now()*.001;plan.reveal(side)}
    const chat=meeting.update(side,p);
    const track=p.night&&p.z>0&&!p.twilight?'luna':side?.score||score(active,p.z);
    if(sound!==track){
      sound=track;
      document.dispatchEvent(new CustomEvent('museum-score',{detail:track}));
    }
    let target=null,best=Infinity;
    sightlines(rooms,p.z);
    for(const r of rooms){
      const {visible,preload}=r;
      if(r.annexes.length&&p.z<r.start+35&&p.z>r.end-35)
        for(const a of r.annexes)preloadMaps(a);
      if(preload)prepare(r);
      if(!r.space)continue;
      const next=rooms[r.i+1];
      // Keep both stationary end walls in the scene. The room behind the
      // moving panels only submits draws while its opening can be seen.
      const through=p.z>r.start?r:p.z<r.end?next:null;
      const exposed=visible&&(!through||through.gate.progress>0&&inView(p,p.x,p.z-through.start,camera));
      r.space.visible=exposed;
      for(const a of r.annexes){
        // Door movement, collision and room visibility use the same aperture.
        const across=p.z-a.mid,depth=p.x*a.side-a.wall;
        if(a.gate){
          const prior=a.gate.opening;
          if(animateDoor(a.gate,{x:across,z:depth},dt,instant)){
            a.slide(ease(a.gate.progress));moving=true;
            if(!prior&&a.gate.opening&&!instant)document.dispatchEvent(new CustomEvent('museum-effect',{detail:'door'}));
          }
        }
        const seen=exposed&&(side===a||((!a.gate||a.gate.progress>0)&&
          inView(p,depth*a.side,across,camera)&&throughGate(p,through,a)&&Math.abs(across)<2+4.6*Math.abs(depth)));
        if(preload&&!a.space)warm(a,r,seen);
        a.backing.visible=!seen&&!a.gate;
        if(!a.space)continue;
        a.space.visible=seen;
        if(!seen)continue;
        const time=instant?0:performance.now()*.001;
        const seconds=Math.max(0,time-(a.began??time));
        const beat=instant?0:a.key==='circo'?(root.musicTime?.('circo')??seconds)%90*2:
          a.key==='tenampa'?(root.musicBeat?.()??time*2):time*2;
        a.animate(time,a.trigger,instant||a.since==null?Infinity:time-a.since,beat);
        if(a.since!=null&&(instant||time-a.since>4))a.trigger=a.since=null;
      }
      if(visible&&r.orbit){
        const time=instant?0:performance.now()*.001;
        r.orbit.rotation.z=time*.14;
        r.rings.forEach((h,j)=>h.rotation.y=.25+time*(j%2?-.046:.038));
      }
      if(!preload&&!r.resident)continue;
      r.resident=preload;
      for(const f of r.frames){
        const dz=p.z-f.work.z,dx=p.x-f.x;
        if(preload)f.load(Math.abs(dz));
        else f.unload();
        if(r!==active||side)continue;
        const d=Math.hypot(dx,dz);
        const facing=(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/d;
        if(d<7.5&&facing>.76&&d*(2-facing)<best){best=d*(2-facing);target=f}
      }
    }
    // Keep the same light count when crossing a side door: changing it forces
    // WebGL to compile a second variant of every lit material at the threshold.
    if(side!==was){
      lamp.distance=side?13:19;lamp.decay=side?1.8:1.7;
      if(!side){lamp.color.setHex(0xffedd4);lamp.intensity=81;lamp.position.set(0,8,-6)}
    }
    if(side){
      const fire=side.key==='temazcal',inside=fire&&p.x*side.side>side.wall+8.3;
      const [d,y,u,color,intensity]=fire?(inside?[14.5,2.9,0,0xff7232,29]:[4.8,1.56,-3.2,0xff8532,41]):
        side.key==='circo'?[9.8,5.9,0,0xffd19c,49]:side.key==='tenampa'?[11.7,4,0,0xffc68b,31]:[7,4.8,0,0xffedbf,28];
      lamp.intensity=intensity+(fire&&!instant?2.9*Math.sin(performance.now()*.011):0);
      lamp.color.setHex(color);
      lamp.position.set(side.side*(side.wall+d),1.23+y,side.mid+side.side*u);
      target=findLeaf(p,side.points);
      if(chat&&(!target||Math.hypot(p.x-target.x,p.z-target.z)>side.guestDistance))target=guest;
    }
    if(!active)target=findLeaf(p);
    if(target?.id&&book.mode(target)==='jump'&&!p.grounded&&p.jump>.48){
      book.openAfterJump(target);
      return false;
    }
    if(active?.final&&depth>=17)target=!finale.openDoor&&(depth>21||finale.seated)?read:null;
    if(target!==near){
      near=target;lens.hidden=!near;
      if(near)lens.textContent=near===guest?'Hablar con la clienta':near===read?'Leer el epitafio':near.id?book.label(near):'Contemplar · '+(near.work.caption||near.work.title);
    }
    return moving;
  }
  function connect(context){
    player=context;finale=ending(root,player,seating);
    addEventListener('storage',event=>{
      if(event.key==='museo:lectura-completa'){history.refresh();player.wake()}
    });
    root.addEventListener('museum-resume',()=>{sound=air='';volume=-1;player.wake()});
    const {stop,wake,p}=context;
    plan=floorplan(directory,rooms,p,storage);meeting=encounter(root,player,storage);
    show=viewer(root,stop);
    lens.onclick=()=>{if(near===guest)meeting.talk(side);else if(near===read)finale.open();else if(near?.id)readLeaf(near);else if(near)show(near)};
    letter.onclose=()=>{
      if(side&&side.trigger)side.since=performance.now()*.001;
      near=undefined;wake();
    };
    $('[data-map]').onclick=()=>{stop();plan.draw(side?.title||active?.name||locationName(p));directory.showModal();directory.scrollTop=0};
    directory.onclose=wake;
    $('.view-art').onclose=wake;
    book=diary(root,player,storage,()=>{
      const night=!p.night;
      $('button[data-place=exterior]').click();p.night=night;wake();
    });
    const requested=new URLSearchParams(location.search).get('sala');
    const places=[{name:'Exterior',z:exterior},{name:'La rotonda',z:-3.4},...rooms,
      {key:'estanque',name:'Estanque',x:-4.58,z:20,yaw:Math.PI/2,pitch:.022},
      {key:'pabellon',name:'Pabellón',x:3.48,z:20,yaw:-Math.PI/2,pitch:.16},
      {key:'mirador',name:'Mirador',x:0,z:30,yaw:Math.PI,pitch:.06}];
    for(const a of wings)places.push({annex:true,key:a.key,name:a.title,x:-a.side*1.08,z:a.mid,yaw:-a.side*Math.PI/2,pitch:.135});
    for(const [i,target] of places.entries()){
      const slug=target.url?.split('/').at(-2);
      const key=target.key||['exterior','rotonda','permanente'][i]||(target.i===5?'mi-vida':slug);
      const link=document.createElement('button');
      link.textContent=target.name;link.dataset.place=key;
      const enter=()=>{
        context.stop();finale.reset();p.night=false;p.jump=0;
        if(directory.open)directory.close();
        Object.assign(p,{x:target.x??0,z:target.z??target.start-1.62,yaw:target.yaw??0,pitch:target.pitch??(i===0?.245:.11)});
        context.started();wake();
      };
      link.onclick=enter;
      if(!target.annex)directory.querySelector(target.key?'.destinations':'nav').append(link);
      if(key===requested)enter();
    }
  }
  function pick(e){
    const bounds=$('canvas').getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-bounds.left)/bounds.width*2-1,y:1-(e.clientY-bounds.top)/bounds.height*2},camera);
    if(near===guest){meeting.talk(side);return}
    if(side){
      const hit=side.points.filter(q=>Math.hypot(q.x-player.p.x,q.z-player.p.z)<q.r&&q.id!=='pretemazcal'&&q.id!=='viaje-al-centro')
        .map(q=>[q,ray.ray.distanceToPoint(new T.Vector3(q.x,q.y,q.z))]).sort((a,b)=>a[1]-b[1])[0];
      if(hit?.[1]<.98)readLeaf(hit[0]);
      else if(near?.id&&book.mode(near)==='jump')readLeaf(near);
      return;
    }
    if(!active){
      if(near&&ray.ray.distanceToPoint(new T.Vector3(near.x,near.y,near.z))<.93)readLeaf(near);
      return;
    }
    if(near===read){finale.open();return}
    const hit=ray.intersectObjects(active.frames.map(f=>f.image),false)[0];
    if(hit)show(active.frames.find(f=>f.image===hit.object));
  }
  return {get performing(){return side?.key==='tenampa'||side?.key==='circo'},
    get alive(){return !!(active?.orbit||side||active?.i===0||player.p.z>-13)},get name(){return side?side.title:player.p.twilight?'La última luz':player.p.night&&player.p.z>0?'La hora azul':active?.final?(finale.openDoor?'Camina hacia la luz':last.start-player.p.z>=17?'El epitafio':'Mi vida'):active?.name},
    get drop(){return finale.drop},support:p=>finale.seated?0:support(seating,p.x,p.z),connect,pick,update,allows:(x,z)=>{
      if(finale.seated)return false;
      if(last.final&&last.start-z>=1.2)return finalSpace(x,last.start-z,finale.openDoor,player.p.jump);
      return gallerySpace(rooms,x,z,player.p.jump);
    }};
}
