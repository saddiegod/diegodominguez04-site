import * as T from 'three';
import {canvasMap} from './taller.js';
import {opening,moulding} from './marco.mjs';

const lamp=new T.MeshBasicMaterial({color:0xffefc1});

// One contact shadow shared by the whole collection, off the artwork itself.
let shadow;
function wallShadow(){
  if(!shadow){
    const map=canvasMap(192,144,(c,W,H)=>{
      c.shadowColor='#180d05a6';c.shadowBlur=10;c.shadowOffsetY=4;
      c.fillRect(15,13,W-30,H-26);
    });
    shadow=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  }
  return shadow;
}

// Use uncropped approved art at its own aspect ratio. Use small reproductions
// in the distance and release maps when their gallery is culled.
export function hang(t,room,w,index,group){
  const side=w.side,x=side*(room.half-.26);
  const frame=opening(room,w.size);
  const {width,height:h,y,rim}=frame;
  const stand=new T.Group();
  stand.position.set(x,y,w.z);
  stand.rotation.y=-side*Math.PI/2;
  const mat=new T.MeshBasicMaterial({color:0x493d2c});
  const image=new T.Mesh(new T.PlaneGeometry(width,h),mat);
  stand.add(image);
  const {box,put,bronze,brass}=t;
  moulding(t,room,frame);
  const backdrop=room.i===5?.094:room.i===3?.158:.254;
  put(new T.PlaneGeometry((width+2*rim)*1.18,(h+2*rim)*1.22),wallShadow(),0,0,-backdrop);

  // Brass picture light with two return arms and an illuminated underside.
  const top=h/2+rim,length=Math.min(width*.44,1.55);
  for(const sign of [-1,1]){
    box(bronze,sign*length*.27,top+.075,-.018,.026,.185,.032);
    box(brass,sign*length*.27,top+.153,.115,.028,.024,.27);
    box(brass,sign*length*.5,top+.145,.24,.025,.103,.118);
  }
  box(bronze,0,top+.15,.24,length,.081,.102);
  box(brass,0,top+.144,.293,length,.054,.01);
  box(lamp,0,top+.103,.245,length-.04,.017,.097);

  const lines=room.i===3?w.verse.split('\n'):[];
  const pw=lines.length?2.56:1.4,ph=lines.length?.33+.11*(lines.length-1):.245;
  const plateX=width/2+rim-pw/2-.014,plateY=-top-.105-ph/2;
  box(bronze,plateX,plateY,-.038,pw+.03,ph+.02,.091);
  t.finish(stand);
  const label=canvasMap(lines.length?1024:640,lines.length?Math.round(ph*400):112,(c,W,H)=>{
    c.fillStyle='#f4e9d3';c.fillRect(0,0,W,H);
    c.strokeStyle='#a68144';c.lineWidth=2;c.strokeRect(6,6,W-12,H-12);
    c.textBaseline='middle';c.textAlign='center';
    c.fillStyle='#795424';c.font='32px Georgia, serif';
    c.fillText(room.i===3?w.caption:String(index+1).padStart(2,'0'),59,H/2);
    c.fillRect(110,24,2,H-48);
    c.fillStyle='#302113';c.font='40px Georgia, serif';
    if(lines.length){
      c.font='italic 43px Georgia, serif';
      lines.forEach((text,i)=>c.fillText(text,565,H/2+44*(i-(lines.length-1)/2),854));
    }else if(w.key==='hogar'){
      c.fillText(w.title,370,37);
      c.font='italic 28px Georgia, serif';
      c.fillText('En memoria de mi abuelita Dora María',370,80,W-160);
    }else c.fillText(room.i===3?w.title:w.caption||w.title,370,H/2,W-160);
  });
  label.anisotropy=4;
  const plaque=new T.Mesh(new T.PlaneGeometry(pw,ph),new T.MeshBasicMaterial({map:label}));
  plaque.position.set(plateX,plateY,.012);stand.add(plaque);
  group.add(stand);
  let pending,loaded=0,retryAfter=0;
  function load(distance){
    const quality=distance<13?2:1;
    if(retryAfter>Date.now()||pending||loaded===quality||(loaded===2&&distance<18))return;
    const art=pending=new Image();
    art.decoding='async';
    art.fetchPriority=quality===1?'low':'auto';
    art.onload=()=>{
      if(art!==pending)return;
      pending=null;
      loaded=art.src.endsWith('-mini.webp')?1:quality;
      if(loaded<quality)retryAfter=Date.now()+15000;
      const limit=loaded===1?256:room.i===3?720:1024;
      const W=Math.round(limit*Math.min(1,width/h)),H=Math.round(limit*Math.min(1,h/width));
      const map=canvasMap(W,H,c=>{
        // Only transparent areas (e.g. the lunar drawings) reveal the ground.
        c.fillStyle=(w.origin||room).i===1?'#101930':(w.origin||room).i===2?'#1b1c22':'#f3e9d5';c.fillRect(0,0,W,H);
        c.drawImage(art,0,0,W,H);
      });
      map.anisotropy=4;
      mat.map?.dispose();
      mat.map=map;mat.color.set(0xffffff);mat.needsUpdate=true;
      room.redraw();
    };
    art.onerror=()=>{
      if(art!==pending)return;
      if(!art.dataset.retry){
        art.dataset.retry='1';
        if(art.src.endsWith('-mini.webp')){art.src=w.cover;return}
        if(!loaded&&w.cover.endsWith('.webp')){art.src=w.cover.replace('.webp','-mini.webp');return}
      }
      pending=null;
      retryAfter=Date.now()+15000;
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
      const response=await fetch(frame.work.origin?.url||frame.room.url);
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
    $('.enlarge').style.background=(w.origin||frame.room).i===1?'#101930':'#171711';
    $('img').alt=w.alt||w.title;
    $('img').src=$('.enlarge').href=w.cover;
    $('#art-name').textContent=w.title;
    $('.art-part').textContent=w.caption||'';
    $('.dedication').hidden=w.key!=='hogar';
    $('.read-art').href=w.page;
    for(const panel of modal.querySelectorAll('details'))panel.open=false;
    const {titulo,texto,detalle}=w.critique;
    $('.critique h3').textContent=titulo;
    $('.critique p').textContent=texto;
    $('.critique p + p').textContent=detalle;
    $('.ensemble').hidden=(w.origin||frame.room).i!==4;
    $('.art-body').replaceChildren();
    modal.showModal();
    $('.art-scroll').scrollTop=0;
  };
}
