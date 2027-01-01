// Hacienda kitchen. The yellow limewash, Talavera and glazed earthenware
// are drawn and modelled here. No photographic reproduction is used.
import * as T from 'three';
import {canvasMap} from './taller.js';
import {kitchenTV,kitchenCoffee,kitchenDog} from './cocina-plano.mjs';
const PI=Math.PI,TAU=2*PI;
const vec=(...v)=>new T.Vector3(...v);
const plane=(w,h)=>new T.PlaneGeometry(w,h);
function noise(c,w,h,rand,depth=21){
  const data=c.getImageData(0,0,w,h);
  for(let k=0;k<data.data.length;k+=4){
    const n=(rand()-.5)*depth;
    for(let j=0;j<3;j++)data.data[k+j]+=n;
  }
  c.putImageData(data,0,0);
}
function light(c,x,y,rx,ry,color){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,.1,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function talavera(){
  const map=canvasMap(256,256,(c,w,h)=>{
    c.fillStyle='#f6e3bf';c.fillRect(0,0,w,h);
    c.strokeStyle='#95816f';c.lineWidth=4;c.strokeRect(0,0,w,h);
    c.translate(128,128);
    const petal=(x,y,s,t,color)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,s,t,0,0,TAU);c.fill();
    };
    c.lineWidth=6;
    for(let i=0;i<4;i++){
      c.strokeStyle='#244682';
      c.beginPath();c.arc(0,-124,109,0,PI);c.stroke();
      c.beginPath();c.arc(-126,-126,58,0,PI/2);c.stroke();
      petal(-115,-115,29,29,'#214786');petal(-115,-115,15,15,'#e39726');
      petal(0,-74,17,45,'#173979');petal(0,-74,8,24,'#568aa4');
      c.rotate(PI/4);
      petal(0,-69,16,40,'#398277');petal(0,-68,9,32,'#234282');
      petal(0,-114,5,5,'#dda226');c.rotate(PI/4);
    }
    petal(0,0,32,32,'#193d78');petal(0,0,21,21,'#eca438');petal(0,0,9,9,'#ac4829');
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}
function cantera(rand){
  // One diffuse bake for each fixed light, sill and large object. No
  // additional lights or render targets are needed by the kitchen.
  return canvasMap(1024,1024,(c,w,h)=>{
    c.fillStyle='#753f30';c.fillRect(0,0,w,h);
    const d=w/32,t=h/36;
    for(let i=0;i<32;i++)for(let j=0;j<36;j++){
      const x=i*d,y=j*t;
      c.fillStyle=['#bf6946','#b65c3b','#c4704c','#a9593a','#ae5736'][rand()*5|0];
      c.fillRect(x,y,d-1,t-1);
      c.fillStyle='#f8b06e88';c.fillRect(x,y,d-1,1);c.fillRect(x,y,1,t-1);
    }
    const cast=(x,z,rx,rz,color='#301309d7')=>light(c,(8+x)*64,(18+z)*h/18,rx*64,rz*h/18,color);
    cast(-2.8,-8.4,5.7,6.7,'#ffc9815f');
    cast(0,-15,9,7,'#ffea95b8');cast(.7,-10,2.5,4.6,'#ffeeaaa4');
    for(let i=0;i<180;i++)cast(rand()*8-4,-10-rand()*7,.04+rand()*.45,.08+rand()*.22,'#fffdb16f');
    for(const [x,z,a,b] of [[-3.2,-8.45,2.95,4],[4,-3.6,3.1,2],[-5.2,-3.3,2.6,1.62],
      [7.7,-8.2,2,7],[-5.4,-12,3,1.2],[5.1,-12,3,1.2],[.57,-15.67,2,1.6],[kitchenDog.x,kitchenDog.z,1.12,.84]]){
      cast(x,z,a,b);cast(x,z,a*.73,b*.73);
    }
    for(const s of [1,-1]){
      cast(s*8,-9,1.34,19);cast(s*3.4,-12.5,1,1);
      for(let j=0;j<4;j++)cast(-4.55+s*.23,-9.8+j*.96,.26,.16);
    }
    for(const z of [-18,0])cast(0,z,19,1.5);
    noise(c,w,h,rand);
  });
}

export function* cocina(t,g,a){
  const {material,box,put,grain,compact}=t;
  // Preserve the angular cuts of the hood and the profiles of the animals.
  // Small kitchenware only needs a few facets around its circumference.
  const round=(n,r)=>compact&&n>6?Math.max(6,Math.round(n*(r<.13?.55:r<.43?.71:.88))):n;
  function sphere(w,h,d,n=10){
    const sides=compact?Math.min(n,Math.max(6,Math.round(n*(Math.max(w,h,d)<.12?.61:.79)))):n;
    return new T.SphereGeometry(1,sides,Math.max(compact?3:5,sides*.66|0)).scale(w,h,d);
  }
  const cylinder=(r,h,top=r,n=12)=>new T.CylinderGeometry(top,r,h,round(n,Math.max(r,top)));
  const turn=(profile,n=16)=>new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),round(n,.23));
  const torus=(r,s,n=r<.13?12:18)=>new T.TorusGeometry(r,s,4,round(n,r));
  function pipe(points,r,n=10){
    return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>vec(...v))),n,r,compact?4:5);
  }
  let seed=12;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const wall=material(0xffbc45,grain,{emissive:0x744407}),plaster=material(0xffdfad,grain,{emissive:0x705846});
  const cream=0xffe9bf,iron=0x27202a,wood=0x633521,oak=0x9c5230;
  const cobalt=0x19386a,copper=0xb96032,clay=0xb35531,green=0x426651;
  const brass=0xe6ad58;
  const madera=material(0x67361e,grain),jade=material(0x577763,grain);
  const tile=material(0xffffff,talavera(),{roughness:.23});
  const gloss=material(0xffffff,null,{vertexColors:true,roughness:.29,metalness:.34});
  const chalk=material(0xffffff,null,{vertexColors:true});
  const bulb=new T.MeshBasicMaterial({color:0xffeea9});
  // Join painted miniatures in two indexed batches per rigid part. Keep
  // shared vertices, omit unused UVs and bake the occlusion at each base.
  const batches=new Map();
  function paint(shape,color,x=0,y=0,z=0,metal=false){
    const m=metal?gloss:chalk;
    if(!batches.has(m))batches.set(m,{cuts:[],points:0,corners:0});
    const batch=batches.get(m);
    batch.cuts.push({shape,tone:new T.Color(color),x,y,z});
    batch.points+=shape.attributes.position.count;
    batch.corners+=shape.index?.count??shape.attributes.position.count;
  }
  function finish(group){
    for(const [mat,{cuts,points,corners}] of batches){
      const positions=new Float32Array(points*3),colors=new Uint8Array(points*3),normals=new Float32Array(points*3);
      const indices=points<65535?new Uint16Array(corners):new Uint32Array(corners);
      let point=0,index=0;
      for(const {shape,tone,x,y,z} of cuts){
        const {position,normal}=shape.attributes;
        const v=position.array,faces=shape.index?.array;
        normals.set(normal.array,point*3);
        let min=Infinity,max=-Infinity;
        for(let i=1;i<v.length;i+=3){min=Math.min(min,v[i]);max=Math.max(max,v[i])}
        const shadeScale=.34/(max-min||1);
        for(let k=0;k<v.length;k+=3){
          const dest=point*3+k,f=255*(.66+(v[k+1]-min)*shadeScale);
          positions[dest]=v[k]+x;positions[dest+1]=v[k+1]+y;positions[dest+2]=v[k+2]+z;
          colors[dest]=f*tone.r;colors[dest+1]=f*tone.g;colors[dest+2]=f*tone.b;
        }
        for(let i=0;i<(faces?.length??position.count);i++)indices[index++]=point+(faces?faces[i]:i);
        point+=position.count;
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(positions,3));
      geo.setAttribute('normal',new T.BufferAttribute(normals,3));
      geo.setAttribute('color',new T.BufferAttribute(colors,3,true));
      geo.setIndex(new T.BufferAttribute(indices,1));
      group.add(new T.Mesh(geo,mat));
    }
    batches.clear();
    t.finish(group);
  }
  const cube=(m,x,y,z,w,h,d)=>paint(new T.BoxGeometry(w,h,d),m,x,y,z);
  const egg=(m,x,y,z,w,h=w,d=w,rx=0,rz=0,n=10)=>paint(sphere(w,h,d,n).rotateX(rx).rotateZ(rz),m,x,y,z);
  const disc=(m,x,y,z,r,h,top=r,metal=false,n=16)=>paint(cylinder(r,h,top,n),m,x,y,z,metal);
  const rim=(m,x,y,z,r,thick=.015)=>paint(torus(r,thick).rotateX(PI/2),m,x,y,z,true);
  const glow=new T.MeshBasicMaterial({map:canvasMap(96,96,c=>light(c,48,48,48,48,'#ffc64da8')),
    transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  const shade=new T.MeshBasicMaterial({map:canvasMap(96,96,c=>light(c,48,48,48,48,'#190b04dc')),
    transparent:true,depthWrite:false});
  const contact=(x,y,z,w,d)=>put(plane(w,d).rotateX(-PI/2),shade,x,y+.003,z);
  const anim=[];
  function assembly(parent,x,y,z,yaw=0){
    const o=new T.Group();o.position.set(x,y,z);o.rotation.y=yaw;parent.add(o);return o;
  }
  yield;
  const floorMat=material(0xffedd7,t.baked.cantera||cantera(rand),{roughness:.47});
  put(plane(16.1,18.1).rotateX(-PI/2),floorMat,0,0,-9);
  box(madera,0,7.12,-9,16,.24,18);
  box(plaster,0,3.5,-18.1,16,7,.23);
  box(wall,0,5.65,0,16,2.7,.18);
  yield;
  for(let k=0;k<8;k++){
    const z=-.82-1.62*k;
    box(madera,0,6.79,z,16,.46,.31);
    for(const s of [1,-1]){
      cube(oak,s*7.57,6.38,z,.88,.29,.35);
      disc(iron,s*7.31,6.21,z,.073,.1);
    }
  }
  for(let i=-15;i<=15;i++)cube(wood,i*.52,6.955,-6.4,.036,.09,12.8);
  for(const s of [-1,1]){
    box(wall,s*8.1,3.5,-9,.23,7,18);
    box(wall,s*4.85,2.15,0,6.3,4.3,.18);
    box(tile,s*7.96,.5,-9,.083,1.01,18,.33);
    cube(cobalt,s*7.87,1.07,-9,.17,.11,18);
    cube(clay,s*7.84,.095,-9,.25,.19,18);
    // Arch between the kitchen and the courtyard. Follow its inner arc
    // exactly so the courtyard remains visible through a real opening.
    box(wall,s*5.67,3.5,-12.49,4.66,7,.42);
    box(jade,s*3.37,1.56,-12.49,.58,3.12,.61);
    for(const y of [.22,2.97])box(jade,s*3.37,y,-12.49,.8,.36,.85);
    for(const y of [.41,2.76,3.16])cube(cream,s*3.37,y,-12.49,.88,.06,.88);
    for(const dx of [-.21,0,.21])cube(0x718970,s*3.37+dx,1.58,-12.17,.055,2.34,.049);
    for(const z of [-12.48,-.17]){
      cube(cobalt,s*5.43,1.08,z,4.49,.135,.1);
      box(tile,s*5.43,.51,z,4.51,1,.12,.33);
    }
  }
  const arch=new T.Shape();
  arch.moveTo(-3.37,3.11);arch.absarc(0,3.11,3.37,PI,0,true);
  arch.lineTo(3.37,7);arch.lineTo(-3.37,7);arch.closePath();
  put(new T.ExtrudeGeometry(arch,{depth:.43,bevelEnabled:false}),wall,0,0,-12.71,2.3);
  t.arch(0,3.11,-12.24,3.1,.26,.29,plaster,22);
  const sky=new T.MeshBasicMaterial({map:canvasMap(512,512,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#589bc8');grad.addColorStop(.63,'#fef0b2');grad.addColorStop(1,'#ffd87a');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(const [j,col] of ['#97adb0','#86a292','#677f60'].entries()){
      c.fillStyle=col;c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x++)c.lineTo(x,200+j*80+24*Math.sin(x/(55-8*j))+20*Math.cos(.11*x)+rand()*8);
      c.lineTo(w,h);c.fill();
    }
  })});
  put(plane(16.2,5.61).rotateX(PI/2),new T.MeshBasicMaterial({color:0x599cc7}),0,6.86,-15.24);
  put(plane(15.94,4.16),sky,0,4.99,-17.92);
  box(tile,0,.91,-17.852,15.97,.38,.1,.38);
  box(madera,0,2.846,-17.83,16,.19,.32);
  box(wall,0,1.815,-17.861,16,1.31,.112);
  for(let i=-18;i<=18;i++){
    paint(cylinder(.203,.48,.221,9).rotateX(1.25),clay,i*.43,2.96,-17.67);
  }
  for(const z of [-3.7,-8.39]){
    put(plane(3.18,3.41),sky,-7.92,3.39,z,0,PI/2);
    for(const y of [1.62,3.37,5.17])cube(wood,-7.79,y,z,.32,.15,3.38);
    for(let j=-2;j<=2;j++)cube(wood,-7.82,3.39,z+.8*j,.17,3.48,.09);
    box(tile,-7.75,1.52,z,.45,.23,3.68,.35);
    for(let j=-1;j<=1;j++)put(plane(2.2,.71).rotateX(-PI/2),glow,-6.66,.025,z+j*.8);
  }
  yield;
  // Dark walnut cupboards flank the door, with a display rail of plates.
  for(const s of [-1,1]){
    box(madera,5*s,1.54,-.41,4.74,3.08,.68);
    for(let j=0;j<3;j++){
      cube(oak,s*5,1.38+j*.76,-.758,4.82,.1,.32);
      for(let k=-2;k<=2;k++){
        const x=s*5+k*.88,y=1.78+j*.76;
        paint(cylinder(.31,.06,.21,16).rotateX(PI/2),cream,x,y,-.83);
        paint(torus(.252,.023),cobalt,x,y,-.878);
        paint(torus(.158,.043),j%2?jade.color:copper,x,y,-.882);
      }
    }
    cube(wood,5*s,3.64,-.41,4.71,1.07,.48);
    cube(oak,5*s,4.13,-.438,4.99,.16,.86);
    for(let j=-2;j<=2;j++){
      cube(oak,5*s+j*.9,.76,-.786,.8,.93,.06);
      egg(brass,s*5+j*.9,.93,-.84,.056);
    }
  }
  function vase(x,y,z,r,h,color=clay){
    paint(turn([[.54,0],[.67,.04],[1,.45],[.93,.65],[.49,.8],[.49,.9],[.57,.96],[.56,1],[.43,1],[.42,.88]])
      .scale(r,h,r),color,x,y,z);
    disc(wood,x,y+h*.88,z,r*.439,.02);
    rim(cream,x,y+h*.54,z,r*.977,.035*r);
    rim(cream,x,y+h*.43,z,r,.035*r);
  }
  function flowers(x,y,z,sz){
    for(let i=0;i<11;i++){
      const angle=i*2.3999,a=x+Math.cos(angle)*sz*Math.sqrt(i/10)*.51,b=z+Math.sin(angle)*sz*Math.sqrt(i/10)*.51;
      const h=y+sz*(1.13-i*.033);
      paint(pipe([[x,y,z],[x+(a-x)*.45,h-.29*sz,z+(b-z)*.45],[a,h,b]],.014*sz,4),0x496438);
      egg(i%3?0xdb4256:0xf39c23,a,h,b,sz*.11,sz*.11,sz*.09,0,0,6);
      egg(0xffcb63,a,h+.06*sz,b+.07*sz,sz*.048,sz*.042,sz*.048,0,0,6);
      egg(green,a,h-.19*sz,b,.14*sz,.039*sz,.08*sz,0,angle,6);
    }
  }
  function benchTop(x,z,w,d,h=.95){
    contact(x,.004,z,w*1.42,d*1.65);
    box(madera,x,h-.051,z,w,.102,d);
    cube(oak,x,h-.149,z,w-.097,.101,d-.1);
    for(const u of [-1,1])for(const v of [-1,1]){
      paint(turn([[.079,0],[.093,.07],[.059,.13],[.052,.3],[.079,.48],[.123,.52],[.12,.61],[.086,.68],[.082,h-.18]],10),
        wood,x+u*(w*.5-.16),0,z+v*(d*.5-.16));
    }
  }
  yield;
  function service(x,y,z,s=.25){
    contact(x,y,z,2.75*s,2.75*s);
    disc(cream,x,y+.03,z,s*.68,.06,s);
    rim(cobalt,x,y+.058,z,s*.93,s*.038);
    rim(0x42859b,x,y+.062,z,s*.76,s*.03);
  }
  const runner=new T.MeshBasicMaterial({map:canvasMap(256,512,(c,w,h)=>{
    c.fillStyle='#eed9b4';c.fillRect(0,0,w,h);
    for(let j=0;j<=h;j+=128){
      for(const [offset,size] of [[0,17],[22,8],[37,4],[97,6],[111,10]]){
        c.fillStyle='#a7322a';c.fillRect(0,j+offset,w,size);
      }
      for(let i=0;i<=w;i+=32){
        c.save();c.translate(i,j+66);c.rotate(PI/4);c.fillStyle='#b1452a';c.fillRect(-11,-11,22,22);
        c.fillStyle='#f8e2ae';c.fillRect(-5,-5,10,10);c.restore();
      }
    }
    noise(c,w,h,rand,35);
  })});
  const tx=-3.21,tz=-8.53;
  benchTop(tx,tz,2.14,4.14);
  put(plane(.78,4.13).rotateX(-PI/2),runner,tx,.953,tz);
  for(const s of [-1,1]){
    box(madera,tx+s*.72,.85,tz,.11,.12,3.87);
    put(plane(.78,.39),runner,tx,.76,tz+s*2.078,0,s<0?PI:0);
    for(let j=-7;j<=7;j++)cube(cream,tx+j*.05,.52,tz+s*2.074,.015,.087,.018);
    for(const z of [-9.68,-8.53,-7.38]){
      const x=tx+s*1.35;
      // Spindle chairs in Oaxaca blue, six places set with Talavera.
      contact(x,0,z,1.13,.94);
      cube(cobalt,x,.52,z,.61,.11,.62);
      cube(0xf0c99f,x,.598,z,.56,.06,.57);
      for(const v of [-1,1]){
        cube(cobalt,x-s*.23,.24,z+v*.23,.062,.46,.062);
        disc(cobalt,x+s*.24,.71,z+v*.243,.045,1.42);
        egg(cobalt,x+s*.24,1.433,z+v*.243,.061,.08,.061);
      }
      for(let k=-2;k<=2;k++)disc(cobalt,x+s*.24,.917,z+k*.078,.021,.61,.026,false,7);
      cube(cobalt,x+s*.24,1.255,z,.076,.19,.45);
      cube(0xecb069,x+s*.28,1.255,z,.016,.033,.41);
      const px=tx+s*.71;
      service(px,.953,z,.276);
      disc(0x983c22,px,1.069,z,.085,.108,.168);
      rim(cream,px,1.125,z,.168,.009);
      disc(0xdf7135,px,1.124,z,.158,.009);
      for(let i=0;i<7;i++)egg(i%2?0x94ae56:0xf5dfac,px+(rand()-.5)*.17,1.132,z+(rand()-.5)*.17,.022,.011,.016,0,0,5);
      cube(0xb7adb2,px,.973,z+.33,.35,.019,.023);
      egg(0xa8a2aa,px-s*.138,.98,z+.33,.08,.015,.046);
      disc(cream,px-s*.11,1.05,z-.362,.071,.19,.095);
      rim(cobalt,px-s*.11,1.143,z-.362,.091,.009);
    }
  }
  vase(tx,.957,tz,.189,.424,cobalt);
  flowers(tx,1.37,tz,.57);
  service(tx,.956,tz+.96,.29);
  for(let i=0;i<7;i++)disc(i%2?0xffe1a2:0xf3ce87,tx,1.03+.017*i,tz+.96,.206+.01*rand(),.015);
  yield;
  // Iron chandelier with candle pools under the beams.
  disc(iron,tx,5.59,tz,.025,2.71);
  disc(iron,tx,4.16,tz,.24,.37,.114);
  rim(iron,tx,4.42,tz,.42,.036);
  for(let i=0;i<8;i++){
    const a=i*PI/4,x=tx+.96*Math.cos(a),z=tz+.96*Math.sin(a);
    paint(pipe([[0,0,0],[.46,-.16,0],[.85,-.11,0],[.96,.19,0]],.029,9).rotateY(-a),iron,tx,4.13,tz);
    disc(iron,x,4.35,z,.06,.08,.118);
    disc(cream,x,4.53,z,.05,.31);
    put(sphere(.045,.105,.045),bulb,x,4.74,z);
    put(plane(.92,.94),glow,x,4.74,z);
  }
  // Tiled counter, three vaulted cooking niches and a flared plaster hood.
  const cz=-8.27;
  box(tile,7.19,1.098,cz,1.58,.202,6.38,.24);
  box(tile,7.83,1.62,cz,.18,.89,6.38,.24);
  cube(cobalt,7.7,2.084,cz,.16,.096,6.45);
  cube(cobalt,6.393,1.176,cz,.038,.062,6.39);
  box(tile,7.24,.062,cz,1.51,.12,6.39,.28);
  for(const z of [-11.33,-9.28,-7.23,-5.18])box(tile,7.16,.558,z,1.35,.95,.22,.24);
  for(const z of [-10.31,-8.26,-6.21]){
    // Vaulted edge at each opening, facing the central aisle.
    const arch=new T.Shape();
    arch.moveTo(-.94,0);arch.absarc(0,0,.94,PI,0,true);arch.lineTo(.94,.94);arch.lineTo(-.94,.94);
    put(new T.ExtrudeGeometry(arch,{depth:.25,bevelEnabled:false}).scale(1,.69,1),tile,6.57,.38,z,.24,-PI/2);
    paint(new T.TorusGeometry(.919,.053,6,24,PI).scale(1,.694,1).rotateY(-PI/2),cobalt,6.334,.38,z);
    cube(0x341e18,7.631,.541,z,.16,.95,1.94);
    for(const side of [-1,1])vase(6.98,.14,z+side*.33,.226,.391,side===1?clay:cobalt);
  }
  put(cylinder(1.94,1.81,.7,4).rotateY(PI/4).scale(.72,1,1.23),plaster,7.19,4.16,cz,2);
  box(wall,7.31,6,cz,.96,2,1.27);
  box(madera,7.09,3.33,cz,2,.19,3.49);
  box(tile,7.09,3.49,cz,1.96,.18,3.33,.18);
  put(plane(3.39,2.19).rotateY(-PI/2),glow,7.66,2.15,cz);
  for(const s of [-1,1]){
    // Brass rails, copper pans and utensils above the worktop.
    const zz=cz+s*2.35;
    box(madera,7.68,3.076,zz,.52,.11,1.9);
    cube(brass,7.519,2.93,zz,.042,.047,1.79);
    for(let j=-1;j<=1;j++){
      const z=zz+j*.55;
      cube(wood,7.47,2.68,z,.05,.46,.064);
      paint(cylinder(.207,.106,.249,18).rotateZ(-PI/2),copper,7.426,2.337,z,true);
      paint(torus(.22,.026).rotateY(-PI/2),brass,7.36,2.337,z,true);
      vase(7.65,3.136,z,.16,.43+j*.059,j===1?cobalt:clay);
    }
    put(plane(2.18,2.36).rotateY(-PI/2),glow,7.707,2.35,zz);
    disc(cream,7.129,3.67,zz,.273,.4,.154);
    put(sphere(.139,.122,.139),bulb,7.129,3.43,zz);
    disc(iron,7.129,5.32,zz,.024,2.92);
    for(let j=0;j<6;j++)egg(j%2?0xb5bf4a:0xf99617,6.91+rand()*.42,1.36+.037*j,zz+(rand()-.5)*.355,.122,.124,.121);
    disc(wood,7.11,1.311,zz,.249,.21,.46);
  }
  yield;
  // Steaming pozole with hominy, radishes and chopped greens.
  const px=7.09,pz=-8.23;
  cube(iron,px,1.26,pz,1.04,.126,1.47);
  disc(0xb53318,px,1.354,pz,.288,.088,.356);
  paint(turn([[.21,0],[.32,.067],[.429,.29],[.39,.39],[.45,.43],[.37,.431]],22),clay,px,1.37,pz);
  rim(cream,px,1.662,pz,.433,.015);
  rim(cream,px,1.7,pz,.425,.006);
  for(const s of [-1,1])paint(torus(.106,.028).rotateY(PI/2),clay,px,1.71,pz+s*.43);
  disc(0xc74b25,px,1.786,pz,.39,.017,.39);
  for(let i=0;i<48;i++){
    const x=px+Math.sin(i*2.4)*.31*Math.sqrt(i/48),z=pz+Math.cos(i*2.4)*.31*Math.sqrt(i/48);
    egg([0xfbeec8,0xa4be4c,0xffffff,0xdb3729][i%4],x,1.802,z,.036,.021,.027,0,i*.22,6);
  }
  paint(cylinder(.026,.78,.023).rotateX(.67),wood,px,1.986,pz+.29);
  const steam=new T.MeshBasicMaterial({map:canvasMap(128,128,c=>light(c,64,64,64,64,'#fffcedb5')),
    color:0xfff4db,transparent:true,opacity:.46,depthWrite:false});
  for(let j=0;j<4;j++){
    const mesh=new T.Mesh(plane(.246,.54),steam);mesh.rotation.y=-PI/2;g.add(mesh);
    anim.push((time,id,age)=>{
      const f=(time*.58+j/4)%1;
      mesh.position.set(px,1.84+f*.98,pz+Math.sin(time*2+j*.71)*.14);
      mesh.scale.setScalar(Math.sin(PI*f)*(id==='mama'&&age<4?1.97:1.05));
    });
  }
  yield;
  // A small internal patio with a wall of flowering bougainvillea. Leaves
  // and bracts share a single instanced mesh, even at opposite ends.
  const frond=new T.BufferGeometry();
  frond.setAttribute('position',new T.Float32BufferAttribute([0,1,0,-.66,.53,.3,-.71,-.21,.43,0,-1,0,.74,-.21,.33,.68,.57,.31,0,0,-.33],3));
  frond.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);frond.computeVertexNormals();
  const foliage=new T.InstancedMesh(frond,material(0xffffff,null,{side:T.DoubleSide}),1472);
  const leafMatrix=new T.Object3D();
  foliage.count=0;
  function leaf(x,y,z,w,h,d,color,angle){
    leafMatrix.position.set(x,y,z);leafMatrix.rotation.set(rand()*2,angle,rand()*2);
    leafMatrix.scale.set(w,h,d);leafMatrix.updateMatrix();
    foliage.setMatrixAt(foliage.count,leafMatrix.matrix);
    foliage.setColorAt(foliage.count++,new T.Color(color));
  }
  for(const s of [-1,1]){
    for(let j=-1;j<=1;j++){
      const x=s*(6.88+rand()*.45),z=-15.48+j*1.51;
      vase(x,0,z,.61,1.27);
      for(let i=0;i<34;i++){
        const angle=i*2.4;
        leaf(x+.53*Math.sin(angle),1.39+rand()*.74,z+.49*Math.cos(angle),.17,.99,.042,i%2?0x729444:0x446934,angle);
      }
    }
    paint(pipe([[s*5,0,-17],[s*5.4,2.7,-17],[s*4.6,4.2,-16.4],[s*2.1,5.7,-14.9],[s*.2,6.21,-13.89]],.121,16),wood);
    for(let i=0;i<490;i++){
      const f=rand(),spread=1.5*(.49+f);
      const x=s*(f*5.65)+spread*(rand()-.5),y=6.44-3.99*f*f+spread*(rand()-.6);
      const z=-14.47-f*2.19+spread*(rand()-.5);
      const purple=s<0?0xf74b82:0xdf3362;
      leaf(x,y,z,.18,.24,.086,[purple,0xc62e76,0xf39cb4,0x6e9835,0x376433,0x6e8a29][(i+Math.round(f*32))%6],f*TAU);
    }
    for(let k=0;k<96;k++){
      const f=rand(),x=s*(1.15+2.44*f),y=6.1-2.7*f*f-(1+f)*rand();
      leaf(x,y,-12.9+rand()*.82,.079,.162,.07,[0xaf1568,0xe5357c,0xfc709d,0x45782c][k%4],k);
    }
  }
  g.add(foliage);
  const water=new T.MeshBasicMaterial({color:0x488c96});
  const fx=.57,fz=-15.67;
  contact(fx,0,fz,3.31,3.18);
  disc(cobalt,fx,.092,fz,.97,.166,1.024);
  for(const [y,r] of [[.12,1.12],[.98,.64],[1.56,.36]]){
    disc(0xcca379,fx,y+.12,fz,r*.78,.245,r);
    disc(cobalt,fx,y+.196,fz,r*.954,.046,r*.99);
    rim(cream,fx,y+.247,fz,r,.057);
    put(cylinder(r*.94,.04,r*.957,28),water,fx,y+.24,fz);
    disc(0xddb478,fx,y+.45,fz,r*.083,.47,r*.11);
    if(r<1){
      for(let j=0;j<7;j++){
        const a=j*TAU/7;
        put(pipe([[0,.26,r*.87],[0,.36,r+.08],[0,.2,r+.148],[0,-.5,r+.23]],.012,9).rotateY(a),water,fx,y,fz);
      }
    }
  }
  egg(brass,fx,2.18,fz,.083,.16,.083);
  const ripples=new T.Mesh(torus(.53,.009,32).rotateX(PI/2),new T.MeshBasicMaterial({color:0xa7dfcc}));
  ripples.position.set(fx,.394,fz);g.add(ripples);
  anim.push(time=>ripples.scale.setScalar(1.75+.153*Math.sin(time*5)));

  yield;
  // Books, notes and a turntable echo the objects in the painting Hogar.
  benchTop(-5.62,-11.94,3.38,.92);
  benchTop(5.01,-11.94,2.82,.92);
  for(let j=0;j<7;j++){
    const x=-5.98+Math.sin(j*3)*.046,y=1.003+j*.087;
    cube([cobalt,0x3e5f4c,0x954835][j%3],x,y,-11.85,.71,.083,.52);
    cube(cream,x+.03,y,-11.832,.661,.057,.512);
    for(const d of [-.24,.24])cube(brass,x+d,y,-11.583,.031,.082,.019);
  }
  vase(-4.47,.95,-11.86,.22,.46,cobalt);flowers(-4.47,1.4,-11.86,.61);
  cube(wood,5.73,1.075,-11.92,.99,.25,.75);
  paint(new T.BoxGeometry(.99,.75,.075).rotateX(-.21),oak,5.73,1.51,-12.224);
  disc(iron,5.641,1.22,-11.899,.335,.05,.335,true,32);
  rim(brass,5.641,1.251,-11.899,.27,.006);
  disc(0xe44527,5.641,1.254,-11.899,.094,.009);
  disc(brass,5.641,1.273,-11.899,.013,.07);
  paint(pipe([[6.073,1.205,-12.09],[6.057,1.303,-12.09],[5.843,1.292,-11.78]],.019),brass,0,0,0,true);
  for(let k=0;k<5;k++){
    paint(new T.BoxGeometry(.75,.018,.425).rotateY(.08*Math.sin(k)),cream,4.524,.962+.017*k,-11.811);
  }
  paint(cylinder(.014,.66,.017,7).rotateZ(PI/2).rotateY(.4),0xe59b22,4.477,1.072,-11.762);
  paint(cylinder(.001,.059,.014,7).rotateZ(-PI/2).rotateY(.4),iron,4.144,1.072,-11.621);
  // Painted plates and a fan of decorative Talavera tile on the back wall.
  for(const x of [-5.62,5.43]){
    for(let i=-2;i<=2;i++){
      const y=2.16+Math.cos(i*.91)*.47;
      paint(cylinder(.29,.087,.32,24).rotateX(PI/2),cream,x+i*.66,y,-12.225);
      paint(torus(.253,.038),cobalt,x+i*.66,y,-12.16);
      paint(torus(.164,.026),clay,x+i*.66,y,-12.15);
    }
    put(plane(3.3,2.6),glow,x,2.21,-12.08);
  }
  yield;
  finish(g);
  function sideboard(p,width){
    const root=assembly(g,p.x,0,p.z,p.yaw);
    benchTop(0,0,width,.92,.89);
    box(madera,0,.563,0,width-.15,.54,.811);
    for(const side of [-1,1]){
      cube(oak,side*(width*.25-.03),.557,.41,width*.5-.12,.404,.057);
      cube(wood,side*(width*.25-.03),.557,.442,width*.5-.25,.304,.014);
      egg(brass,side*.26,.535,.468,.054);
    }
    return root;
  }
  const tv=sideboard(kitchenTV,3.57);
  cube(wood,-.45,1.527,0,1.94,1.18,.84);
  cube(copper,-.45,1.527,.425,1.88,1.13,.032);
  cube(0x322937,-.45,1.527,.455,1.783,1.066,.035);
  const crt=new T.MeshBasicMaterial({map:canvasMap(384,270,(c,w,h)=>{
    c.fillStyle='#131321';c.fillRect(0,0,w,h);
    c.beginPath();c.roundRect(8,8,w-16,h-16,43);c.clip();
    c.fillStyle='#304864';c.fillRect(0,0,w,h);light(c,132,66,197,192,'#f6cba8fd');
    c.fillStyle='#ffe4ab';c.beginPath();c.arc(132,96,51,0,TAU);c.fill();
    for(let i=0;i<4;i++){
      c.fillStyle=['#b69390','#67707a','#35495b','#153240'][i];
      c.beginPath();c.moveTo(0,h);
      for(let j=0;j<=w;j++)c.lineTo(j,150+i*23+30*Math.cos(j*.034+i)+7*Math.sin(j*.084));
      c.lineTo(w,h);c.fill();
    }
    c.fillStyle='#e0ffff46';for(let y=0;y<h;y+=3)c.fillRect(0,y,w,1);
  })});
  put(plane(1.327,.982),crt,-.653,1.528,.478);
  for(const y of [1.84,1.57]){
    paint(cylinder(.112,.064,.108,16).rotateX(PI/2),brass,.229,y,.518,true);
    paint(cylinder(.089,.042,.089,16).rotateX(PI/2),iron,.229,y,.558);
    paint(new T.BoxGeometry(.019,.14,.013).rotateZ(y*8),cream,.229,y,.587);
  }
  for(let j=0;j<8;j++)cube(iron,.238,1.133+j*.034,.485,.318,.012,.025);
  egg(iron,-.43,2.144,0,.146,.075,.132);
  for(const s of [-1,1]){
    paint(pipe([[-.43,2.165,0],[-.43+s*.57,2.92,0]],.012,3),brass,0,0,0,true);
    egg(brass,-.43+s*.57,2.92,0,.03);
  }
  const scan=new T.Mesh(plane(1.173,.018),new T.MeshBasicMaterial({color:0xfffffd,transparent:true,opacity:.26}));
  scan.position.set(-.653,1.51,.482);tv.add(scan);
  anim.push((time,id,age)=>{
    const on=id==='antesala-de-mi-muerte'&&age<4&&time;
    crt.color.setScalar(on?1.29+.03*Math.sin(time*41):.91);scan.position.y=1.516+.36*Math.sin((on?15:1.29)*time);
  });
  cube(oak,1.121,.978,0,1.046,.147,.34);
  cube(cream,1.121,1.326,.063,.948,.589,.057);
  for(const s of [-1,1]){
    paint(pipe([[1.121+s*.464,1.607,.097],[1.121,1.28,.097]],.005,2),0x976339);
  }
  paint(cylinder(.085,.047,.084).rotateX(PI/2),0xbd3327,1.121,1.283,.107);
  yield;
  finish(tv);
  const coffee=sideboard(kitchenCoffee,2.86);
  vase(-.843,.898,-.02,.229,.537,cobalt);flowers(-.843,1.41,0,.531);
  service(.169,.899,.14,.288);
  disc(cream,.169,1.104,.14,.127,.259,.168);
  disc(0x472319,.169,1.235,.14,.149,.017);
  rim(cobalt,.169,1.228,.14,.174,.012);
  paint(torus(.103,.024),cobalt,.342,1.104,.14);
  const clock=new T.MeshBasicMaterial({map:canvasMap(256,256,c=>{
    c.fillStyle='#f3dfa9';c.fillRect(0,0,256,256);c.translate(128,128);c.fillStyle='#2b2433';c.textAlign='center';c.textBaseline='middle';
    c.font='25px Georgia';
    for(let i=1;i<=12;i++)c.fillText(String(i),Math.sin(i*PI/6)*95,-Math.cos(i*PI/6)*95);
    c.fillRect(-3,-92,6,93);c.rotate(2*PI/3);c.fillRect(-5,-64,10,64);
  })});
  paint(cylinder(.326,.11,.326,24).rotateX(PI/2),brass,.892,1.28,0,true);
  put(new T.CircleGeometry(.29,24),clock,.892,1.28,.065);
  for(const s of [-1,1])egg(copper,.892+s*.22,1.556,.011,.129,.06,.114,0,-s*.81);
  for(const s of [-1,1])disc(iron,.892+s*.199,.984,.001,.03,.183);
  yield;
  finish(coffee);
  // Continuous elliptical sections give the retriever a full chest, a
  // tapered stop, folded ears, and a feathered tail. All lengths are metres.
  function coat(rows,color,axis='y',waves=0){
    const pos=[],tri=[],uv=[],n=22;
    rows.forEach(([q,c,b,w,d],i)=>{
      for(let j=0;j<n;j++){
        const a=j*TAU/n,fringe=1+waves*(.61*Math.cos(9*a+q*7)+.39*Math.cos(6*a-q*9));
        const x=c+w*Math.cos(a)*fringe,h=b+d*Math.sin(a)*fringe;
        if(axis==='y')pos.push(x,q,h);else pos.push(x,h,q);
        uv.push(j/n,i/rows.length);
        if(!i)continue;
        const k=i*n+j,v=i*n+(j+1)%n;
        if(axis==='y')tri.push(k-n,k,v,v,v-n,k-n);else tri.push(k-n,v,k,k-n,v-n,v);
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(tri);geo.computeVertexNormals();paint(geo,color);
  }
  const fur=0xda903c,honey=0xf2b55f,pearl=0xfad495,bark=0xb96e2d;
  const dog=assembly(g,kitchenDog.x,0,kitchenDog.z,.29);
  dog.scale.setScalar(1.27);
  contact(0,.001,-.04,.99,1.26);
  for(const sign of [-1,1]){
    // Haunches and upright front legs with elbows, wrists and padded toes.
    egg(fur,sign*.178,.207,-.131,.148,.221,.235,-.47,0,14);
    egg(honey,sign*.257,.088,-.055,.087,.077,.234,0,0,12);
    const m=sign*.122;
    coat([[.028,m,.201,.045,.052],[.095,m,.217,.054,.055],[.132,m,.21,.046,.052],
      [.242,m,.205,.046,.057],[.321,m,.193,.06,.067],[.425,m,.136,.089,.112],
      [.506,m,.096,.086,.116],[.569,m,.093,.033,.054]],honey,'y',.027);
    egg(honey,m,.07,.263,.074,.066,.109,0,0,12);
    for(let k=-1;k<=1;k++)egg(pearl,m+.042*k,.049,.327-.009*k*k,.03,.044,.046);
    contact(m,0,.235,.21,.45);
  }
  coat([[.04,0,-.21,.085,.135],[.12,0,-.18,.164,.214],[.228,0,-.137,.187,.22],
    [.36,0,-.038,.213,.278],[.48,0,.013,.218,.263],[.62,0,.059,.192,.214],
    [.76,0,.083,.146,.16],[.868,0,.104,.105,.13]],fur,'y',.028);
  // Layered long guard hair under the collar.
  coat([[.294,0,.211,.009,.012],[.363,0,.238,.083,.061],[.466,0,.233,.155,.077],
    [.534,0,.22,.163,.098],[.636,0,.186,.159,.104],[.714,0,.167,.132,.082]],honey,'y',.126);
  coat([[.36,0,.274,.002,.006],[.408,0,.27,.052,.039],[.468,0,.264,.077,.061],
    [.517,0,.263,.105,.066],[.58,0,.247,.118,.067],[.66,0,.204,.12,.07]],pearl,'y',.067);
  paint(cylinder(.181,.061,.171,24).rotateX(.18),0x14747a,0,.68,.099);
  paint(cylinder(.046,.02,.045,18).rotateX(PI/2),brass,0,.61,.317,true);
  paint(torus(.032,.004,16),copper,0,.612,.328,true);
  finish(dog);
  const tail=assembly(dog,0,.124,-.31,-1.31);
  coat([[-.013,0,0,.021,.025],[.044,0,.009,.046,.069],[.164,0,.032,.065,.099],
    [.27,0,.074,.066,.124],[.407,-.018,.176,.051,.107],[.553,-.046,.245,.028,.079],
    [.653,-.067,.312,.002,.003]],honey,'z',.065);
  finish(tail);
  const head=assembly(dog,0,.802,.123);
  // Broad skull and dropped ears, narrowing toward the nose.
  coat([[-.146,0,-.01,.01,.013],[-.107,0,0,.117,.139],[-.03,0,.022,.164,.171],
    [.053,0,.029,.18,.172],[.104,0,.032,.166,.146],[.149,0,.018,.136,.104],
    [.183,0,.003,.081,.067],[.206,0,-.018,.016,.022]],honey,'z',.013);
  for(const sign of [-1,1]){
    coat([[-.153,sign*.166,.052,.004,.005],[-.134,sign*.194,.061,.041,.056],
      [-.096,sign*.198,.058,.054,.082],[-.027,sign*.201,.038,.057,.098],
      [.046,sign*.193,.009,.062,.104],[.113,sign*.172,-.014,.053,.087],
      [.139,sign*.14,-.026,.02,.054],[.148,sign*.134,-.019,.001,.002]],bark,'y',.084);
    egg(fur,.09*sign,.016,.111,.067,.074,.059,0,0,14);
    egg(0x593223,.088*sign,.056,.159,.034,.028,.018,0,sign*.13,12);
    egg(0x201b19,.088*sign,.057,.169,.026,.025,.017,0,0,14);
    egg(0xfffcda,.088*sign-.006,.067,.185,.007,.007,.004);
    egg(honey,.089*sign,.099,.149,.039,.014,.019,0,-sign*.12);
  }
  // Open smile and tongue behind the cream muzzle.
  coat([[.088,0,-.045,.078,.059],[.166,0,-.076,.103,.06],[.233,0,-.099,.079,.045],
    [.288,0,-.103,.055,.029],[.299,0,-.102,.01,.01]],0x3c201c,'z');
  egg(0xe17376,0,-.118,.281,.05,.018,.077,.341,0,14);
  egg(0xe97d7d,0,-.153,.342,.046,.047,.018,-.58,0,12);
  paint(pipe([[0,-.118,.305],[0,-.136,.35],[0,-.172,.368]],.0023,5),0xc25660);
  coat([[.111,0,.022,.078,.091],[.152,0,.016,.096,.083],[.201,0,.005,.1,.069],
    [.269,0,-.007,.089,.053],[.299,0,-.01,.071,.043],[.32,0,-.013,.028,.023]],honey,'z');
  for(const sign of [-1,1]){
    egg(pearl,.047*sign,-.036,.235,.063,.057,.097,.054,0,14);
    for(let k=0;k<3;k++)egg(0x925732,sign*(.086+.009*k),-.044+(k%2)*.02,.304-.015*k,.0031);
  }
  egg(0x211c1b,0,-.002,.312,.071,.044,.043,-.213,0,17);
  for(const sign of [-1,1])egg(0x070909,.036*sign,.001,.347,.015,.012,.008);
  egg(0x75645b,-.012,.027,.338,.023,.005,.005);
  yield;
  finish(head);
  anim.push((time,id,age)=>{
    const happy=id==='hogar'&&age<3&&time;
    head.rotation.x=-.18+.044*Math.cos(time*2);
    head.rotation.y=.073+.174*Math.sin(time*.77);
    head.rotation.z=(happy?.21:.083)*Math.sin(time*(happy?4:.57));
    tail.rotation.y=-1.65+.52*Math.sin(time*(happy?12:4.8));
    tail.rotation.x=-.21+.21*Math.sin(time*4);
  });
  // Two free perches in the patio. The long wing and tail markings, cere
  // and hooked bill belong to the green budgerigar. The canary's bill
  // is conical, the body is rounded, its wings are shorter and golden.
  for(const s of [-1,1]){
    const parrot=s<0,x=s*2.34,z=-12.09,h=parrot?1.83:1.77;
    contact(x,0,z,.87,.86);
    disc(wood,x,.07,z,.231,.14,.172);
    disc(brass,x,.87,z,.025,1.58,.027,true);
    disc(wood,x,1.58,z,.092,.24,.046);
    paint(torus(.459,.017,36),brass,x,2.117,z,true);
    paint(cylinder(.028,.711,.027).rotateZ(PI/2),oak,x,h,z-.015);
    egg(brass,x,2.577,z,.042,.068,.042);
    finish(g);
    const body=assembly(g,x,h,z,parrot?.64:-.61);
    body.scale.setScalar(parrot?1:.91);
    const chest=parrot?0x99cf32:0xffde15,cap=parrot?0xa8d531:0xffe315;
    const wing=parrot?0x328448:0xe7a927;
    for(const sign of [-1,1]){
      disc(0xde9235,.044*sign,.072,0,.012,.095);
      egg(0xf1a443,.044*sign,.032,0,.023,.014,.054);
      for(let k=0;k<3;k++){
        const n=sign*(.023+k*.037);
        egg(parrot?0x147674:0xeeae24,n,.095,-.168,.026,.024,parrot?.23:.152,-.47);
      }
    }
    egg(chest,0,.203,.007,.124,.168,.139,.53,0,16);
    egg(cap,0,.337,.084,.115,.121,.111,0,0,16);
    if(parrot){
      egg(0xffda29,0,.346,.141,.091,.089,.067);
      egg(0x5c85a5,0,.351,.201,.045,.018,.021);
      egg(0xe99e38,0,.318,.207,.036,.041,.034,-.17);
      egg(0x693e28,0,.292,.221,.018,.026,.014,.52);
    }else paint(cylinder(.034,.094,.002,10).rotateX(PI/2),0xd77c26,0,.341,.222);
    for(const sign of [-1,1]){
      egg(iron,.087*sign,.357,.153,.022,.021,.022);
      egg(cream,.083*sign,.363,.172,.006);
      if(parrot)egg(cobalt,.079*sign,.297,.151,.017);
    }
    finish(body);
    const wings=[];
    for(const sign of [-1,1]){
      const flapper=assembly(body,sign*.091,.246,.022);
      wings.push(flipper(sign,flapper));
    }
    function flipper(sign,flapper){
      egg(wing,.017*sign,-.057,-.065,.038,.155,.093,.63,0,12);
      for(let k=0;k<3;k++)egg(parrot?0x104d46:0xffcd19,sign*.051,-.062+k*.037,-.079+k*.024,.008,.019,.085,-.31);
      finish(flapper);return flapper;
    }
    anim.push((time,id,elapsed)=>{
      const cycle=(time+(parrot?0:4))%12;
      const flap=Math.max(0,Math.sin((cycle-9)*PI/3))*(cycle>9?1:0);
      body.rotation.y=(parrot?.64:-.61)+.39*Math.sin(time*.92+s);
      body.rotation.x=.054*Math.cos(time*3+s);
      body.position.y=h+(parrot?.12:.36)*flap;
      for(let j=0;j<2;j++)wings[j].rotation.z=(2*j-1)*flap*(1.05+.79*Math.cos(time*28));
    });
  }
  finish(g);
  return (time,trigger,elapsed)=>{for(const f of anim)f(time,trigger,elapsed)};
}
