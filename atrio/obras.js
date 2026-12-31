import * as T from 'three';
import {canvasMap} from './taller.js';

// Use uncropped approved art at its own aspect ratio. Use small reproductions
// in the distance and release maps when their gallery is culled.
export function hang(t,room,w,index,group){
  const side=w.side,x=side*(room.half-.26);
  const h=room.i===4?3.36:room.i===3?1.86:2.46;
  const width=Math.min(room.bay-.94,room.i===4?2.65:3.47);
  const y=room.i===4?3.86:3.45;
  const stand=new T.Group();
  stand.position.set(x,y,w.z);
  stand.rotation.y=-side*Math.PI/2;
  const mat=new T.MeshBasicMaterial({color:0x493d2c});
  const image=new T.Mesh(new T.PlaneGeometry(width,h),mat);
  stand.add(image);
  const {box,bronze,brass,green}=t;
  for(const [offset,band,m,depth] of [[.02,.047,brass,.08],[.083,.09,bronze,.14],[.153,.048,room.i===2?green:brass,.18]]){
    for(const s of [-1,1]){
      box(m,s*(width/2+offset),0,0,band,h+2*offset+band,depth);
      box(m,0,s*(h/2+offset),0,width+2*offset,band,depth);
    }
  }
  box(bronze,0,0,-.087,width+.33,h+.33,.14);
  box(bronze,0,h/2+.32,.12,1.29,.061,.32);
  const lamp=new T.MeshBasicMaterial({color:0xffefc1});
  box(lamp,0,h/2+.282,.17,1.2,.02,.2);
  t.finish(stand);
  const label=canvasMap(512,96,(c,W,H)=>{
    c.fillStyle='#f6edda';c.fillRect(0,0,W,H);
    c.font='36px Georgia';c.fillStyle='#312315';c.textBaseline='middle';
    c.fillText(String(index+1).padStart(2,'0')+'   '+(w.caption||w.title),16,H/2,W-32);
  });
  const plaque=new T.Mesh(new T.PlaneGeometry(1.35,.253),new T.MeshBasicMaterial({map:label}));
  plaque.position.set(width/2-.56,-h/2-.44,.025);stand.add(plaque);
  group.add(stand);
  let pending,loaded=0;
  function load(distance){
    const quality=distance<13?2:1;
    if(pending||loaded===quality||(loaded===2&&distance<18))return;
    const art=pending=new Image();
    art.decoding='async';
    art.fetchPriority=quality===1?'low':'auto';
    art.onload=()=>{
      if(art!==pending)return;
      pending=null;loaded=quality;
      const ratio=art.naturalWidth/art.naturalHeight;
      const W=quality===1?256:room.i===3?640:896,H=Math.round(W*h/width);
      const map=canvasMap(W,H,c=>{
        c.fillStyle=room.i===1?'#101930':room.i===2?'#1b1c22':'#f3e9d5';c.fillRect(0,0,W,H);
        const a=Math.min(W,H*ratio),b=a/ratio;
        c.drawImage(art,(W-a)/2,(H-b)/2,a,b);
      });
      map.anisotropy=4;
      mat.map?.dispose();
      mat.map=map;mat.color.set(0xffffff);mat.needsUpdate=true;
      room.redraw();
    };
    art.onerror=()=>{
      if(art.src.endsWith('-mini.webp')){art.src=w.cover;return}
      pending=null;loaded=quality;
    };
    art.src=quality===1?w.cover.replace('.webp','-mini.webp'):w.cover;
  }
  function unload(){
    if(pending){pending.onload=pending.onerror=null;pending=null}
    if(!loaded)return;
    loaded=0;
    mat.map?.dispose();mat.map=null;mat.color.set(0x493d2c);mat.needsUpdate=true;
  }
  return {image,load,unload,work:w,room,x};
}

export function viewer(root,stop){
  const modal=root.querySelector('.view-art');
  const $=s=>modal.querySelector(s);
  let current;
  $('details').ontoggle=async()=>{
    if(!$('details').open)return;
    const frame=current;
    $('.art-body').textContent='Abriendo…';
    try{
      const response=await fetch(frame.room.url);
      if(!response.ok)throw Error();
      const doc=new DOMParser().parseFromString(await response.text(),'text/html');
      const verses=doc.getElementById(frame.work.key).querySelector('.verses');
      if(!verses)throw Error();
      if(frame===current)$('.art-body').replaceChildren(verses);
    }catch{
      if(frame===current)$('.art-body').textContent='Puedes abrir el poema en la edición ilustrada.';
    }
  };
  return frame=>{
    stop();current=frame;
    const w=frame.work;
    $('.enlarge').style.background=frame.room.i===1?'#101930':'#171711';
    $('img').alt=w.alt||w.title;
    $('img').src=$('.enlarge').href=w.cover;
    $('#art-name').textContent=w.title;
    $('.art-part').textContent=w.caption||'';
    $('.read-art').href=w.page;
    $('details').open=false;
    $('.art-body').replaceChildren();
    modal.showModal();
    $('.art-scroll').scrollTop=0;
  };
}
