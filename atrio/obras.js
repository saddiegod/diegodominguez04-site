import * as T from 'three';
import previews from './miniaturas.json' with {type:'json'};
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
  // Keep the verse below the centre of the diptych on narrow screens.
  const pw=lines.length?(t.compact?2.24:2.56):1.4,ph=lines.length?.33+.11*(lines.length-1):.245;
  const plateX=lines.length?0:width/2+rim-pw/2-.014,plateY=-top-.105-ph/2;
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
  const vector=w.cover.endsWith('.svg');
  const mini=vector?w.cover:w.cover.replace(/\.webp$/,'-mini.webp');
  const origin=(w.origin||room).i;
  const tile=t.atlas&&previews.images[w.cover];
  let pending,loaded=0,retryAfter=0,small=tile?t.atlas:null;
  const uv=image.geometry.attributes.uv;
  function coordinates(isTile){
    const [left,top,W,H]=isTile?tile:[0,0,previews.width,previews.height];
    for(let i=0;i<4;i++){
      uv.setXY(i,(left+(i%2)*W)/previews.width,1-(top+(i>>1)*H)/previews.height);
    }
    uv.needsUpdate=true;
  }
  if(tile){coordinates(true);mat.map=small;mat.color.setHex(0xffffff);loaded=1}
  function use(map,quality){
    if(tile)coordinates(map===t.atlas);
    if(mat.map&&mat.map!==small)mat.map.dispose();
    if(!mat.map)mat.needsUpdate=true;
    mat.map=map;mat.color.set(0xffffff);loaded=quality;
    room.redraw();
  }
  function paint(art,quality){
    // Limit texture uploads to one picture at a time, even on a cache hit.
    if(art!==pending)return;
    pending=null;
    const limit=quality===1?256:origin===3?720:t.compact?800:1024;
    const W=Math.round(limit*Math.min(1,width/h)),H=Math.round(limit*Math.min(1,h/width));
    const map=canvasMap(W,H,c=>{
      c.fillStyle=origin===1?'#101930':origin===2?'#1b1c22':'#f3e9d5';
      c.fillRect(0,0,W,H);c.drawImage(art,0,0,W,H);
    });
    map.anisotropy=t.compact?2:4;
    t.upload(map);
    if(quality===1)small=map;
    use(map,quality);
  }
  function load(distance){
    const quality=distance<(tile?9:11)?2:1;
    if(pending||loaded===quality||(loaded===2&&distance<19)||retryAfter>Date.now())return;
    if(small&&quality===1){use(small,1);return}
    const art=pending=new Image();
    art.decoding='async';
    art.fetchPriority=quality===1?'low':'auto';
    art.onload=async()=>{
      if(art!==pending)return;
      if(!vector)try{await art.decode()}catch{/* onload already succeeded */}
      const fallback=art.src.endsWith('-mini.webp')&&quality===2;
      if(fallback)retryAfter=Date.now()+15000;
      t.paint(()=>paint(art,fallback?1:quality));
    };
    art.onerror=()=>{
      if(art!==pending)return;
      if(!vector&&!art.dataset.retry){
        art.dataset.retry='1';
        if(art.src.endsWith('-mini.webp')){art.src=w.cover;return}
        if(!loaded&&mini!==w.cover){art.src=mini;return}
      }
      pending=null;
      retryAfter=Date.now()+15000;
    };
    art.src=quality===1?mini:w.cover;
  }
  function unload(){
    if(pending){pending.onload=pending.onerror=null;pending=null}
    if(!loaded)return;
    if(tile){
      if(loaded!==1)use(small,1);
      return;
    }
    loaded=0;
    if(mat.map!==small)mat.map?.dispose();
    small?.dispose();small=null;
    mat.map=null;mat.color.set(0x493d2c);mat.needsUpdate=true;
  }
  return {image,load,unload,work:w,room,x,stand,plaque};
}

// Combine mouldings and lamps by material. Each painting stays independent
// for ray picking and texture residency. Plaques share small, padded sheets.
export function frames(t,room){
  const works=room.works.map((w,i)=>hang(t,room,w,i,room.space));
  const trim=t.fork();
  for(const f of works){
    const {stand,image,plaque}=f;
    stand.updateMatrix();
    for(const mesh of [...stand.children]){
      if(mesh===image||mesh===plaque)continue;
      stand.remove(mesh);
      trim.put(mesh.geometry.applyMatrix4(stand.matrix),mesh.material,0,0,0);
    }
  }
  trim.finish(room.space);
  for(let first=0;first<works.length;first+=10){
    const sheet=works.slice(first,first+10);
    const labels=sheet.map(f=>f.plaque.material.map.image);
    const srcWidth=labels[0].width;
    const ratio=t.compact?.75:1;
    const w=Math.round(srcWidth*ratio),h=labels.reduce((v,el)=>v+Math.round(el.height*ratio)+4,0);
    const map=canvasMap(w,h,(c,W,H)=>{
      c.fillStyle='#f4e9d3';c.fillRect(0,0,W,H);
      let top=2;
      for(const [i,label] of labels.entries()){
        const height=Math.round(label.height*ratio);
        c.drawImage(label,0,top,W,height);
        const uv=sheet[i].plaque.geometry.attributes.uv;
        for(let j=0;j<uv.count;j++)uv.setY(j,1-(top+(1-uv.getY(j))*height)/H);
        top+=height+4;
      }
    });
    map.anisotropy=t.compact?2:4;
    const material=new T.MeshBasicMaterial({map});
    for(const f of sheet){
      const {stand,plaque}=f;
      stand.remove(plaque);plaque.updateMatrix();
      const geometry=plaque.geometry.applyMatrix4(plaque.matrix).applyMatrix4(stand.matrix);
      trim.put(geometry,material,0,0,0);
      plaque.material.map.dispose();plaque.material.dispose();
      delete f.plaque;delete f.stand;
    }
    trim.finish(room.space);
    t.paint(()=>{t.upload(map)});
  }
  return works;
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
