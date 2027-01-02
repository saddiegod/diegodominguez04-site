import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canvasMap} from './taller.js';

const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
const brass=0xe4aa50,honey=0xf4ca80,brown=0x512417,ink=0x1c1420,teal=0x163c39;
const paper=0xffeacf,shoe=0x211627,blood=0xb82432;
const V=(...v)=>new T.Vector3(...v);
const block=(x,y,z)=>new T.BoxGeometry(x,y,z);
const face=(w,h)=>new T.PlaneGeometry(w,h);
function tube(path,r,n=10){
  return new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>V(...p))),n,r,5);
}
function noise(c,w,h,amount){
  const d=c.getImageData(0,0,w,h);
  let seed=347;
  for(let i=0;i<d.data.length;i+=4){
    seed=seed*16807%2147483647;
    const k=(seed/2147483647-.5)*amount;
    for(let j=0;j<3;j++)d.data[i+j]+=k;
  }
  c.putImageData(d,0,0);
}
function pool(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function tileMap(){
  // Contact shadows, lantern pools and the central runner are painted in
  // room space, so the small fixtures do not each need a dynamic light.
  return canvasMap(1024,1152,(c,w,h)=>{
    c.fillStyle='#582719';c.fillRect(0,0,w,h);
    const tile=['#884827','#974328','#9a5135','#904733','#a25431','#93452b'];
    for(let u=0;u<w;u+=32)for(let v=0;v<h;v+=32){
      c.fillStyle=tile[(u*113+v*137+v*u/128)%tile.length];
      c.fillRect(u+.6,v+.6,30.8,30.8);
      c.strokeStyle='#fed99030';c.strokeRect(u+1,v+1,31,31);
    }
    c.save();c.translate(512,0);
    for(const x of [-102,102]){
      c.fillStyle='#eaaa61';c.fillRect(x-13,0,26,h);
      c.fillStyle='#194343';c.fillRect(x-11,0,22,h);
      for(let v=0;v<h;v+=24){
        c.save();c.translate(x,v);c.rotate(pi/4);c.fillStyle='#e7ad76';c.fillRect(-7,-7,14,14);
        c.fillStyle='#742019';c.fillRect(-3,-3,6,6);c.restore();
      }
    }
    c.translate(0,648);
    for(const [r,color] of [[136,'#dc9652'],[133,'#0b302c'],[119,'#e1ab76'],[116,'#20413c']]){
      c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,tau);c.fill();
    }
    for(let k=0;k<16;k++){
      c.rotate(pi/8);
      c.fillStyle='#e0b680';c.beginPath();c.ellipse(0,125,2.5,3.5,0,0,tau);c.fill();
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(0,23);c.quadraticCurveTo(-21,63,0,109-i*21);
        c.quadraticCurveTo(21,63,0,23);c.fillStyle=i?'#c75830':'#dfa359';c.fill();
      }
    }
    c.fillStyle='#d79242';c.beginPath();c.arc(0,0,26,0,tau);c.fill();
    c.restore();
    for(const [x,z] of [[0,-3],[0,-10],[-4.21,-8.7],[-3.67,-4.38],[4,-6],[5,-12],[-5,-12]]){
      pool(c,512+x*64,h+z*64,203,'#ffc16075');
    }
    for(const [x,z,r] of [[-3.67,-4.38,1.53],[-4.24,-8.7,1.36],[-4.18,-12.33,.86],[4,-12.2,1.68],
      [-3.67,-3.09,.72],[-3.67,-5.67,.72],[-5,-4.38,.72],[-5.3,-8.7,.72],[-4.24,-9.83,.72],
      [4.46,-4.25,.63],[4.46,-6.38,.9],[4.46,-8.36,.9]]){
      pool(c,512+x*64,h+z*64,r*64,'#100613f2');
    }
    const dusk=c.createRadialGradient(512,625,180,512,625,730);
    dusk.addColorStop(0,'#290e0900');dusk.addColorStop(1,'#120517d9');
    c.fillStyle=dusk;c.fillRect(0,0,w,h);
    c.shadowColor='#180710';c.shadowBlur=34;c.fillStyle='#200f16';
    c.fillRect(196,0,632,320);c.fillRect(845,535,175,420);
    noise(c,w,h,16);
  });
}
function skyline(){
  return canvasMap(1536,384,(c,w,h)=>{
    const dusk=c.createLinearGradient(0,0,0,h);
    ['#171939','#392754','#933e60','#ff9e59','#35102e'].forEach((col,k)=>dusk.addColorStop(k/4,col));
    c.fillStyle=dusk;c.fillRect(0,0,w,h);
    for(let i=0;i<490;i++){
      c.fillStyle=i%4?'#fdd8a594':'#fff8ce';
      c.fillRect(i*917%w,i*i*7%220,1+i%2,1+i%2);
    }
    pool(c,546,148,100,'#ffae6b8c');
    c.fillStyle='#fff3bb';c.beginPath();c.arc(546,148,42,0,tau);c.fill();
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x+=2)c.lineTo(x,221+i*28+sin(.009*x+i)*24+cos(x*.052+i)*15+cos(.15*x)*3);
      c.lineTo(w,h);c.fillStyle=['#753653','#462942','#321e3b'][i];c.fill();
    }
    for(let i=0;i<106;i++){
      const x=i*15,y=278+49*sin(i*349)**2;
      c.fillStyle=i%2?'#261837':'#191633';c.fillRect(x,y,17,140);
      c.fillStyle='#ffb967';for(let j=0;j<7;j++)if((j+i)%3)c.fillRect(x+4+7*(j%2),y+8+j*8,3,4);
    }
    for(const x of [305,1074]){
      c.fillStyle='#1a1733';c.fillRect(x-46,258,92,114);
      c.beginPath();c.arc(x,254,31,0,tau);c.fill();
      for(const u of [-46,46]){
        c.fillRect(x+u-11,222,22,108);
        c.beginPath();c.moveTo(x+u-12,222);c.lineTo(x+u,187);c.lineTo(x+u+12,222);c.fill();
        c.fillRect(x+u-1,177,2,30);c.fillRect(x+u-5,183,10,2);
        c.fillStyle='#e8a455';c.fillRect(x+u-3,226,6,12);c.fillStyle='#1a1733';
      }
    }
  });
}
function signMap(){
  return canvasMap(1024,256,(c,w,h)=>{
    c.fillStyle='#10292b';c.fillRect(0,0,w,h);
    c.strokeStyle='#b17932';c.lineWidth=5;
    for(const s of [7,15])c.strokeRect(s,s,w-2*s,h-2*s);
    c.textAlign='center';c.font='italic bold 151px Georgia,serif';
    c.shadowColor='#efa035';c.shadowBlur=15;c.fillStyle='#ffdf9d';c.fillText('El Tenampa',512,166,747);
    c.shadowBlur=0;
    for(const x of [90,934]){
      c.save();c.translate(x,120);
      for(let i=-3;i<=3;i++){
        c.save();c.translate(0,44);c.rotate(i*.36);
        c.fillStyle=i%2?'#dbaf57':'#f8d681';
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(15,-40,0,-93+14*Math.abs(i));
        c.quadraticCurveTo(-6,-27,0,0);c.fill();c.restore();
      }
      c.restore();
    }
    c.fillStyle='#d7a566';c.font='bold 24px Georgia,serif';c.fillText('C   A   N   T   I   N   A',512,216);
    noise(c,w,h,12);
  });
}
function papel(){
  // A single texture carries the perforations in all strings of papel picado.
  return canvasMap(192,152,(c,w,h)=>{
    c.fillStyle='#fff';c.fillRect(0,0,w,132);
    for(let i=0;i<6;i++){
      c.beginPath();c.arc(16+i*32,131,16,0,tau);c.fill();
    }
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<12;i++)for(const y of [15,119]){
      c.beginPath();c.arc(8+i*16,y,4,0,tau);c.fill();
    }
    for(const [x,r] of [[32,17],[96,33],[160,17]]){
      c.save();c.translate(x,67);
      for(let i=0;i<8;i++){
        c.rotate(pi/4);c.beginPath();c.ellipse(0,r,r*.23,r*.47,0,0,tau);c.fill();
      }
      c.beginPath();c.arc(0,0,r*.39,0,tau);c.fill();c.restore();
    }
  });
}

function radial(){
  return canvasMap(64,64,(c,w,h)=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    for(const [k,v] of [[0,1],[.21,.5],[.54,.14],[1,0]])g.addColorStop(k,'rgba(255,159,49,'+v+')');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
}
function cards(value,suit){
  return canvasMap(192,270,(c,w,h)=>{
    c.fillStyle='#ffe8c0';c.fillRect(0,0,w,h);c.strokeStyle='#874e33';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);
    c.fillStyle=suit?'#b32623':'#31233b';c.textAlign='center';
    for(let i=0;i<2;i++){
      c.font='bold 36px Georgia,serif';c.fillText(value,28,44);c.font='32px serif';c.fillText(suit,28,78);
      c.translate(w,h);c.rotate(pi);
    }
    c.font='38px serif';
    if(suit){
      for(const u of [63,129])for(const v of [66,144,218])c.fillText(suit,u,v);
      c.fillText(suit,96,101);
    }else{
      c.fillStyle='#ab2c2a';c.font='bold 29px Georgia,serif';c.fillText('JOKER',96,195);
      for(let k=-1;k<=1;k++){
        c.fillStyle=k?'#264c4b':'#a42133';
        c.beginPath();c.moveTo(62,138);c.lineTo(96+k*53,62+Math.abs(k)*26);c.lineTo(130,138);c.fill();
        c.fillStyle='#c68a41';c.beginPath();c.arc(96+k*53,62+Math.abs(k)*26,8,0,tau);c.fill();
      }
      c.fillStyle='#281116';c.fillRect(59,141,74,7);
    }
  });
}

// Each articulated part has one coloured mesh. Repeated fixtures use one
// instanced draw per geometry. Wall and prop trim is combined by finish.
function workshop(g,t){
  const {compact}=t;
  const cut=(n,r)=>compact&&n>5?Math.max(5,Math.round(n*(r<.12?.58:.77))):n;
  const cylinder=(r,h,rt=r,n=16)=>new T.CylinderGeometry(rt,r,h,cut(n,Math.max(r,rt)));
  function ball(x,y=x,z=x,n=x<.03?6:x<.091?8:10){
    const sides=compact?Math.max(5,n-2):n;
    return new T.SphereGeometry(1,sides,Math.max(3,sides/2|0)).scale(x,y,z);
  }
  const hoop=(r,w,n=32,angle=tau)=>new T.TorusGeometry(r,w,compact?4:5,cut(n,r),angle);
  const disc=(r,w,n)=>hoop(r,w,n).rotateX(pi/2);
  const paint=t.material(0xffffff,null,{vertexColors:true});
  const metal=t.material(0xffffff,null,{vertexColors:true,roughness:.36,metalness:.24});
  const light=new T.MeshBasicMaterial({vertexColors:true});
  const glow=new T.MeshBasicMaterial({map:radial(),opacity:.5,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
  const stamps=new Map();
  function place(shape,material,x,y,z,w,h,d,colour,yaw=0){
    if(!stamps.has(shape))stamps.set(shape,{material,list:[]});
    const matrix=new T.Matrix4().makeRotationY(yaw).scale(V(w,h,d)).setPosition(x,y,z);
    stamps.get(shape).list.push([matrix,colour]);
  }
  function flush(){
    for(const [shape,{material,list}] of stamps){
      const m=new T.InstancedMesh(shape,material,list.length);
      for(const [i,[matrix,color]] of list.entries()){
        m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(color));
      }
      g.add(m);
    }
  }
  const tables=new Map();
  function bake(target=g){
    const cuts=new Map();
    const matrix=new T.Matrix4();
    function pose(x=0,y=0,z=0,yaw=0){
      matrix.makeRotationY(yaw).setPosition(x,y,z);
    }
    function put(geo,col,x=0,y=0,z=0,mat=paint){
      const local=new T.Matrix4().makeTranslation(x,y,z).premultiply(matrix);
      const shape=geo.applyMatrix4(local);
      const count=shape.attributes.position.count;
      if(!tables.has(col))tables.set(col,new T.Color(col));
      const shade=tables.get(col);
      const a=new Float32Array(count*3);
      for(let j=0;j<count;j++)shade.toArray(a,j*3);
      shape.setAttribute('color',new T.BufferAttribute(a,3));
      // Keep shared vertices on cylinders and spherical forms.
      if(!shape.index){
        const seq=new Uint16Array(count);
        for(let j=0;j<count;j++)seq[j]=j;
        shape.setIndex(new T.BufferAttribute(seq,1));
      }
      if(!mat.map)shape.deleteAttribute('uv');
      if(!cuts.has(mat))cuts.set(mat,[]);
      cuts.get(mat).push(shape);
    }
    function rod(col,a,b,r,rt=r,n=8,mat=paint){
      const p=V(...a),q=V(...b),v=q.clone().sub(p);
      const mid=p.lerp(q,.5);
      const shape=cylinder(r,v.length(),rt,n);
      shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
      put(shape,col,mid.x,mid.y,mid.z,mat);
    }
    function finish(){
      for(const [material,geos] of cuts){
        const mesh=new T.Mesh(mergeGeometries(geos),material);
        target.add(mesh);
      }
      cuts.clear();
    }
    return {put,rod,pose,finish,hoop,
      box:(col,x,y,z,w,h,d,m)=>put(block(w,h,d),col,x,y,z,m),
      cyl:(col,x,y,z,r,h,rt=r,n=r<.06?8:12,m)=>put(cylinder(r,h,rt,n),col,x,y,z,m),
      orb:(col,x,y,z,w,h=w,d=w,m)=>put(ball(w,h,d),col,x,y,z,m)};
  }
  const glowQuad=face(1,1),bulb=compact?new T.OctahedronGeometry(1):ball(1,1,1,6),lamp=new T.MeshBasicMaterial();
  function bulbAt(x,y,z,d=.17,col=0xffebb5,yaw=0){
    place(bulb,lamp,x,y,z,d,d,d,col);
    place(glowQuad,glow,x,y,z,12*d,12*d,1,0xffddaa,yaw);
  }
  return {bake,place,flush,bulbAt,light,metal,cylinder,disc,hoop,ball,compact};
}

function* room(t,g,b,kit){
  const {put,pose,box,cyl}=b,{light,metal,bulbAt,cylinder,hoop}=kit;
  const floor=t.material(0xffffff,t.baked.tileMap||tileMap(),{roughness:.45});
  t.put(face(16,18).rotateX(-pi/2),floor,0,.001,-9);
  yield;
  // Split the entrance on both sides of the existing threshold.
  const stucco=t.material(0xa9572a,t.grain),oak=t.material(0x582519,t.grain);
  t.box(oak,0,7.12,-9,16.2,.24,18.2);
  t.box(stucco,0,3.5,-18.11,16,7,.22);
  t.box(stucco,0,5.65,-.11,16,2.7,.22);
  for(const s of [-1,1]){
    t.box(stucco,s*4.85,2.15,-.11,6.3,4.3,.22);
    t.box(stucco,s*8.11,3.5,-9,.22,7,18);
    t.box(oak,s*7.94,.62,-9,.11,1.24,18);
    t.box(oak,s*4.85,.62,-.28,6.3,1.24,.12);
    for(let k=0;k<18;k++){
      box(brown,s*7.81,.67,-k-.47,.16,1.21,.12);
      box(0x904b28,s*7.85,.67,-k-.94,.09,.89,.76);
    }
    for(const h of [.11,1.16,1.28,4.85,5.07,6.7]){
      box(h>4?teal:brown,s*7.84,h,-9,.33,.14,18);
      box(brass,s*7.66,h+.056,-9,.04,.027,18,metal);
      box(h>4?teal:brown,s*4.85,h,-.38,6.3,.14,.13);
      box(brass,s*4.85,h+.056,-.47,6.3,.027,.026,metal);
    }
    box(0x1d3833,s*1.84,2.3,-.37,.29,4.6,.2);
    box(brass,s*1.74,2.19,-.487,.038,4.38,.03);
  }
  box(teal,0,4.49,-.35,3.8,.37,.26);
  box(brass,0,4.41,-.49,3.7,.043,.027);
  for(let k=-5;k<=5;k++)box(brown,k*1.38,6.86,-9,.17,.34,18);
  for(let k=0;k<7;k++){
    const z=-k*2.78-.67;
    box(0x382027,0,6.57,z,16,.41,.36);
    box(brass,0,6.44,z,16,.039,.385);
  }
  yield;
  // A row of arched windows opening towards the violet cityscape.
  const city=new T.MeshBasicMaterial({map:skyline()});
  t.put(face(15.2,3.8).rotateY(pi/2),city,-7.98,3.18,-9);
  for(let k=0;k<4;k++){
    const z=-14.7+3.8*k;
    pose(-7.8,0,z,pi/2);
    for(let j=0;j<2;j++){
      const r=j?1.8:1.65;
      put(hoop(r,j?.096:.051,34,pi).scale(1,.76,1),j?teal:brass,0,3.41,0);
      for(const s of [-1,1])box(j?teal:brass,s*r,2.3,0,j?.19:.07,2.24,.16);
    }
    for(const x of [-.76,0,.76])box(0x39242c,x,2.95,.033,.07,3.45,.11);
    for(const h of [1.36,3.4,4.63])box(teal,0,h,.03,3.7,.105,.14);
  }
  for(let k=0;k<5;k++){
    const z=-16.6+k*3.8;
    pose(-7.75,0,z,pi/2);
    box(brown,0,3.34,0,.41,6.68,.32);
    for(const y of [1.23,3.42,4.84,5.12])box(brass,0,y,0,.52,.076,.42);
    bulbAt(-7.44,3.04,z,.114,0xffd27c,pi/2);
    cyl(brass,0,2.92,.3,.116,.08,.092);
  }
  pose();
  yield;
  // Bowed cables with real cutouts, providing several planes of depth.
  const flags=new T.MeshBasicMaterial({map:papel(),side:T.DoubleSide,alphaTest:.48,vertexColors:true});
  const colors=[0xc44938,0xffba48,0x2fa593,0xeb678f,0x76b1cd,0xf6e5b6];
  for(const [k,z] of [-2.6,-7.3,-11.85].entries()){
    const base=4.12+k*.39;
    const line=[];
    for(let j=-9;j<=9;j++){
      const x=j*.85,y=base+j*j*.018;
      line.push([x,y,z]);
      put(face(.748,.59).translate(0,-.31,0).rotateZ(.042*j).rotateX(.126*sin(j)),
        colors[(j+12+k)%6],x,y,z,flags);
      bulbAt(x,y+.018,z+.04,.061);
    }
    put(tube(line,.018,23),ink);
  }
  // Blown glass and stamped brass lanterns.
  for(const [x,z,y] of [[-3.67,-4.38,2.83],[-4.24,-8.7,2.82],[3.98,-5.57,3],[4.41,-10.28,3.24]]){
    const drop=6.66-y;
    cyl(ink,x,y+drop/2,z,.023,drop);
    cyl(brass,x,y+.33,z,.38,.21,.087,8);
    cyl(0xffd486,x,y,z,.208,.47,.32,8,light);
    cyl(brass,x,y-.29,z,.056,.124,.272,8);
    for(let i=0;i<8;i++)b.rod(ink,[x+.216*sin(pi*i/4),y-.24,z+.216*cos(pi*i/4)],
      [x+.335*sin(pi*i/4),y+.24,z+.335*cos(pi*i/4)],.014);
    bulbAt(x,y,z+.204,.18);
  }

  // Wall-painted brass agave medallions above the side aisle.
  for(const [z,size] of [[-1.82,.86],[-11.26,1.16],[-14.87,1.32]]){
    pose(7.94,3.07,z,-pi/2);
    put(new T.CircleGeometry(size,44),teal);
    for(const r of [1,.932,.677])put(hoop(r*size,.023,38),brass,0,0,.03,metal);
    for(let i=0;i<20;i++){
      const a=i*pi/10;
      put(block(.042,.124,.025).translate(0,size*.801,0).rotateZ(a),i%2?honey:brass,0,0,.046);
    }
    for(let i=-3;i<=3;i++){
      put(new T.OctahedronGeometry(1).scale(.062*size,(.517-Math.abs(i)*.063)*size,.02)
        .translate(0,.461*size,0).rotateZ(i*.393),i%2?0x4d9a7d:honey,0,-.451*size,.052);
    }
  }
  pose();
  yield;
  // The proscenium, with a gilded shell, pleated velvet and a backlit sign.
  t.box(oak,0,.29,-15.45,9.96,.58,5.1);
  box(teal,0,.29,-12.886,9.94,.38,.07);
  for(const y of [.08,.432,.521,.574])box(brass,0,y,-12.824,9.96,.035,.05,metal);
  for(let j=-15;j<=15;j++){
    put(block(.134,.134,.034).rotateZ(pi/4),j%2?brass:0xcf7345,j*.304,.251,-12.84);
    if(j%2===0)bulbAt(j*.304,.251,-12.789,.042);
  }
  for(let j=-13;j<=13;j++)box(j%2?0x8a3926:0x75301e,j*.366,.582,-15.46,.362,.01,5.05);
  box(0x410f21,0,3.74,-17.86,10.55,6.6,.26);
  for(let j=-20;j<=20;j++)put(cylinder(.14,6.36,.156,9).scale(1,1,1.42),j%2?0x842131:0x711127,j*.245,3.74,-17.57);
  // Projector cones, with intensity and penumbra baked in texture space.
  const shafts=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    map:canvasMap(128,256,(c,w,h)=>{
      for(let row=0;row<h;row++){
        const v=row/h,r=5+v*59,alpha=.25*(1-v)**2;
        const fade=c.createLinearGradient(64-r,0,64+r,0);
        for(const [u,q] of [[0,0],[.28,.8],[.5,1],[.72,.8],[1,0]])
          fade.addColorStop(u,'rgba(255,190,115,'+alpha*q+')');
        c.fillStyle=fade;c.fillRect(0,row,w,1);
      }
    })});
  for(const s of [-1,1])for(const k of [0,1]){
    const x=s*(k?3.29:1.42),y=k?4.99:5.68;
    put(cylinder(.153,.266,.133,12).rotateZ(-s*.1),ink,x,y,-14);
    bulbAt(x,y-.17,-14,.114);
    put(face(2.36,y-.67).translate(0,-(y-.67)/2,0).rotateZ(-s*.089),0xffffff,x,y-.154,-13.39,shafts);
  }
  const panel=new T.MeshBasicMaterial({map:t.baked.signMap||signMap()});
  put(face(4.72,1.18),0xffffff,0,4.22,-17.03,panel);
  box(0x301522,0,4.22,-17.15,4.86,1.33,.19);
  for(const s of [-1,1]){
    for(const z of [-17.09,-13.52]){
      cyl(teal,s*4.63,1.59,z,.33,3.19,.27,14);
      for(const y of [.12,.49,.63,2.69,2.84,3.16])cyl(brass,s*4.63,y,z,.386,.075,.38,14,metal);
    }
    for(let j=0;j<4;j++)cyl(0x821928,s*(4.35-j*.24),3.43,-16.74,.19,5.7,.27);
    for(const y of [1.16,1.28,2.23,5.43,6.3])box(brass,s*6.59,y,-17.85,2.78,.111,.14);
    box(teal,s*6.59,3.6,-17.77,2.35,4.9,.12);
    for(let j=0;j<8;j++)box(j%2?0x977135:0xd3a360,s*6.59+(j-3.5)*.245,3.54,-17.69,.072,3.63-Math.abs(j-3.5)*.33,.08);
  }
  for(const z of [-17.12,-13.52]){
    for(const [r,width,col] of [[4.63,.34,teal],[4.29,.044,brass],[4.86,.065,brass]]){
      put(hoop(r,width,44,pi).scale(1,.66,1),col,0,3.16,z);
    }
    for(let i=0;i<=28;i++){
      const a=pi*i/28;
      bulbAt(4.56*cos(a),3.16+2.98*sin(a),z+.37,.072);
    }
  }
  for(let j=-3;j<=3;j++)box(0x522821,j*1.08,5.98-.071*j*j,-15.25,.087,.14,3.6);

  yield;
  // Agaves planted inside painted clay pots.
  for(const s of [-1,1])for(const [x,z,r] of [[6.45,-15.89,.97],[7,-1.02,.56]]){
    pose(s*x,0,z);
    cyl(0xa94b2a,0,.66*r,0,.46*r,1.31*r,.72*r,18);
    for(const [y,col] of [[.34,teal],[.47,brass],[1.12,teal],[1.33,honey]])cyl(col,0,y*r,0,(.5+.21*y)*r,.124*r,(.5+.21*y)*r,18);
    for(let k=0;k<26;k++){
      const a=k*2.4,h=(1.45+k*.051)*r;
      put(new T.OctahedronGeometry(1).scale(.14*r,h*.5,.054*r).translate(0,h*.5,0)
        .rotateX(1.1-.041*k).rotateY(a),[teal,0x2e6957,0x518169][k%3],0,1.29*r,0);
    }
  }
  pose();
}

// The carved neck and the curved soundboard are shared by the vihuela,
// guitarrón, violin and the unplayed guitar in front of the proscenium.
function strings(b,x,y,z,angle,scale,violin=false){
  const {put,hoop}=b;
  function part(geo,color,u=0,v=0,w=0){
    put(geo.translate(u,v,w).scale(scale,scale,scale).rotateZ(angle),color,x,y,z);
  }
  const f=new T.Shape();
  f.moveTo(0,-.254);f.bezierCurveTo(-.239,-.25,-.205,-.072,-.135,-.02);
  f.bezierCurveTo(-.087,.034,-.176,.091,-.149,.174);
  f.bezierCurveTo(-.132,.251,.132,.251,.149,.174);
  f.bezierCurveTo(.176,.091,.087,.034,.135,-.02);
  f.bezierCurveTo(.205,-.072,.239,-.25,0,-.254);
  part(new T.ExtrudeGeometry(f,{depth:.09,bevelEnabled:false,curveSegments:5}),brown,0,0,-.074);
  part(new T.ShapeGeometry(f,6),violin?0xbb5c1c:0xffac46,0,0,.018);
  part(block(.045,.54,.054),brown,0,.482,-.011);
  part(block(.056,.496,.024),ink,0,.37,.026);
  part(block(.089,.14,.045),0x854624,0,.68,0);
  part(block(.139,.025,.012),ink,0,-.12,.025);
  if(violin){
    for(const s of [-1,1])part(tube([[s*.106,.052,0],[s*.086,.062,0],[s*.08,-.046,0],[s*.06,-.062,0]],.007),ink,0,0,.024);
  }else{
    part(new T.CircleGeometry(.056,18),ink,0,.031,.021);
    part(hoop(.067,.006,20),brown,0,.031,.023);
    for(let j=0;j<11;j++)part(block(.058,.004,.005),honey,0,.16+.027*j+.0015*j*j,.044);
  }
  for(let j=-1;j<=1;j++){
    part(block(.003,.812,.003),paper,.014*j,.282,.048);
    for(const s of [-1,1])part(block(.03,.01,.018),paper,s*.048,.686+j*.041,0);
  }
}

function* furniture(t,g,b,kit,anim){
  const {box,put,orb,rod,cyl,pose}=b,{light,metal,place,bulbAt,cylinder,disc,hoop}=kit;
  const enamel=new T.MeshLambertMaterial(),label=new T.MeshBasicMaterial();
  // The band around each bottle never needs top and bottom caps. Keep
  // the same radial divisions as the bottle to avoid clipping its label.
  const sides=t.compact?6:8;
  const profile=t.compact?[[.065,0],[.065,.22],[.027,.262],[.028,.37]]
    :[[.058,0],[.065,.02],[.065,.22],[.045,.244],[.027,.262],[.024,.36],[.028,.37]];
  const bottle=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),sides);
  const wrap=new T.CylinderGeometry(.067,.067,.094,sides,1,true);
  const cork=new T.CylinderGeometry(.027,.026,.033,sides);
  const glass=[0xb55924,0x29655b,0x5c3f30,0x982b2a,0x225350,0x9c711e,0x467068];
  function drink(x,y,z,s,i=0){
    place(bottle,enamel,x,y,z,s,s,s,glass[i%glass.length]);
    place(wrap,enamel,x,y+.124*s,z,s,s,s,i%2?0xffbd69:0xffedc9);
    place(cork,label,x,y+.385*s,z,s,s,s,i%2?0xffdf91:0xb96c2b);
  }
  function candle(x,y,z){
    cyl(paper,x,y+.136,z,.052,.264);
    cyl(brass,x,y+.031,z,.096,.059,.084);
    orb(0xffc35d,x,y+.324,z,.029,.069,.031,light);
    bulbAt(x,y+.303,z,.046);
  }
  // Back bar, bottle labels, gilded shelf lips and the brass foot rail.
  box(teal,7.85,2.8,-6.36,.24,5.29,7);
  for(let j=0;j<4;j++){
    const z=-3.9-j*1.64;
    box(0xb15d2d,7.63,2.19,z,.26,2.8,1.38);
    box(0x5f2921,7.49,2.26,z,.039,2.46,1.17);
    for(const s of [-1,1])box(brass,7.35,2.44,z+s*.684,.25,3.47,.038);
    put(hoop(.697,.092,28,pi).rotateY(-pi/2),brass,7.39,3.66,z,metal);
    for(let l=0;l<3;l++){
      const h=1.291+.766*l;
      box(brown,7.28,h,z,.49,.11,1.57);
      box(0xffbd51,7.04,h,z,.036,.027,1.54,light);
      for(let k=0;k<6;k++)drink(7.29,h+.056,z-.543+.215*k,1.07+.39*sin(j+k+l)**2,j+l*3+k);
    }
    bulbAt(7.16,3.75,z,.085,0xffae67,-pi/2);
  }
  box(brown,5.78,.54,-6.36,1.09,1.08,6.59);
  box(0x782d1a,5.81,1.088,-6.36,1.34,.168,6.74);
  for(const s of [-1,1]){
    box(teal,6.98,.5,-6.36+3.027*s,1.94,1,.51);
    box(brown,6.98,1.06,-6.36+3.027*s,1.94,.15,.52);
  }
  for(let j=0;j<6;j++){
    box(teal,5.225,.56,-3.67-1.067*j,.064,.834,.969);
    box(0x274f43,5.16,.56,-3.67-1.067*j,.058,.722,.863);
    put(block(.03,.24,.24).rotateX(pi/4),brass,5.119,.56,-3.67-1.067*j,metal);
  }
  for(const h of [.12,.98,1.094])box(brass,5.107,h,-6.36,.051,.055,6.7,metal);
  put(cylinder(.039,6.38).rotateX(pi/2),brass,4.989,.217,-6.36,metal);
  for(let j=0;j<3;j++){
    const z=[-4.25,-6.38,-8.36][j];
    cyl(ink,4.46,.398,z,.082,.77,.068);
    cyl(brass,4.46,.047,z,.276,.078,.19,16,metal);
    cyl(brown,4.46,.768,z,.306,.115,.326);
    cyl(0x822532,4.46,.841,z,.311,.095,.28,18);
    put(disc(.233,.021,18),brass,4.46,.312,z,metal);
    candle(5.88,1.18,z+.64);
    drink(5.73,1.18,z-.22,1.2,j+3);
    cyl(0xef9e48,5.412,1.248,z,.066,.154,.086,12);
    cyl(0xffdf7e,5.412,1.31,z,.087,.022);
    orb(0xb8c649,5.36,1.35,z,.051,.056,.021);
  }

  yield;
  // Two tables and their carved chairs leave a clear path down the centre.
  for(const [x,z,r] of [[-3.67,-4.38,1.08],[-4.24,-8.7,.888]]){
    cyl(brown,x,.474,z,.187,.864,.134);
    for(const [y,radius] of [[.069,.481],[.17,.251],[.311,.23],[.667,.175],[.772,.354]])cyl(brown,x,y,z,radius,.123,radius*.81);
    cyl(0x73351f,x,.869,z,r,.145,r,16);
    cyl(brass,x,.893,z,r+.006,.023,r+.006,16,metal);
    for(const yaw of z>-6?[pi/2,pi,0]:[pi/2,0]){
      pose(x-(r+.213)*sin(yaw),0,z-(r+.213)*cos(yaw),yaw);
      for(const s of [-1,1])for(const k of [-1,1])cyl(brown,.206*s,k===1?.244:.574,.216*k,.033,k===1?.472:1.146,.047,8);
      box(brown,0,.45,0,.51,.114,.49);box(teal,0,.523,0,.47,.087,.436);
      box(brown,0,1.07,-.204,.51,.114,.091);
      for(let j=-1;j<=1;j++)box(0x8e4621,j*.103,.824,-.21,.034,.435,.054);
    }
    pose();
  }
  cyl(0x145443,-3.67,.944,-4.38,.946,.013,.946,16);
  put(disc(.773,.008),brass,-3.67,.958,-4.38);
  for(const s of [-1,1]){
    const card=new T.Mesh(face(.33,.458).rotateZ(-.134*s).rotateX(-.57),
      new T.MeshBasicMaterial({map:cards('7',s<0?'♥':'♦'),side:T.DoubleSide}));
    card.position.set(-3.715+s*.046,1.17,-4.364-s*.169);
    g.add(card);
    anim.push((time,trigger,age)=>{
      const f=time&&trigger==='introduccion-al-poker'?Math.min(1,age/1.5):1;
      card.position.y=1.17+.258*sin(f*pi);card.rotation.y=1.311+tau*f*f*(3-2*f);
    });
    for(let j=0;j<4;j++)for(let k=0;k<=5-j;k++){
      cyl(k%3?[blood,teal,0x2240a4,ink][j]:paper,-3.29-.118*j,.964+.015*k,-4.38+s*(.586+.052*sin(j)),.054,.017,.054,8);
    }
  }
  candle(-4.11,.953,-4.73);
  for(const s of [-1,1]){
    candle(-4.24+.236*s,.946,-8.96);
    const x=-4.24+s*.269,z=-8.539;
    cyl(honey,x,.972,z,.047,.025);cyl(paper,x,1.043,z,.009,.134);
    cyl(0xf8b451,x,1.168,z,.023,.177,.055,10);
    cyl(paper,x,1.248,z,.058,.017);
    cyl(paper,x+s*.221,.948,z-.1,.153,.016);
  }
  drink(-4.24,.941,-8.97,1.48,1);

  yield;
  // Keepsakes in the darker corners by the entry.
  box(brown,-4.58,.428,-.62,2.42,.856,.927);
  for(const s of [-1,1]){
    box(0x834626,-4.58+s*.591,.436,-1.109,1.104,.674,.062);
    orb(brass,-4.58+s*.148,.51,-1.168,.042);
  }
  box(0xa75128,-4.58,.889,-.62,2.48,.105,.989);
  box(brown,-4.58,1.061,-.762,.628,.24,.456);
  box(0x7c4129,-4.58,1.287,-.535,.629,.348,.049);
  for(let i=0;i<6;i++)put(block(.483,.012,.286).rotateY(.16*sin(i)),paper,-4.58,1.161+.012*i,-.76);
  cyl(blood,-4.59,1.239,-.755,.051,.022);
  cyl(teal,-5.339,1.08,-.704,.136,.26,.085);
  for(let j=-2;j<=2;j++){
    const x=-5.339+.092*j,y=1.52+.156*cos(2*j);
    rod(0x45703a,[-5.339,1.156,-.704],[x,y,-.704],.012);
    orb(j%2?blood:0xe58527,x,y,-.704,.061,.098,.062);
  }
  candle(-3.793,.941,-.643);
  box(brown,4.55,.424,-.539,1.58,.848,.65);
  box(0x8a432a,4.55,.878,-.539,1.62,.086,.676);
  box(brass,4.55,1.666,-.321,.675,.886,.113);
  put(face(.56,.79).rotateY(pi),0xffffff,4.55,1.666,-.388,new T.MeshBasicMaterial({map:cards('J','')}));
  candle(5.04,.921,-.681);drink(4.03,.921,-.637,1.26,4);
  // The visitor's guitar and a rest for the instrument.
  pose(-4.18,0,-12.33,.39);
  cyl(brown,0,.172,0,.51,.334,.51,16);cyl(brass,0,.337,0,.521,.019,.521,16);
  box(ink,0,.929,-.186,.09,1.18,.084);
  strings(b,-.137,.85,0,-.195,1.85);
  pose(4.05,0,-12.18,-.33);
  box(ink,0,.849,-.22,2,1.697,.72);
  for(const h of [.097,.939,1.663]){
    box(brown,0,h,-.187,2.1,.124,.854);box(brass,0,h,.252,2.09,.026,.018);
  }
  box(brass,0,1.317,.168,1.838,.543,.014);
  box(ink,0,1.317,.182,1.81,.514,.016);
  for(const s of [-1,1]){
    cyl(brown,s*.947,.494,.45,.057,.983,.068);
    candle(.88*s,1.74,-.117);
  }
  for(let i=0;i<3;i++)put(hoop(.074,.009),brass,(i-1)*.118,1.351,.211);
  box(ink,0,.899,.385,2.071,.138,.613);
  for(let k=0;k<35;k++){
    const x=(k-17)*.051;
    box(paper,x,.988,.453,.048,.051,.376);
    if(k%7!==2&&k%7!==6)box(ink,x+.025,1.035,.364,.033,.041,.191);
  }
  pose();
}

function actor(parent,x=0,y=0,z=0){
  const group=new T.Group();
  group.position.set(x,y,z);parent.add(group);
  return group;
}
function trumpet(b){
  const {put,rod}=b;
  const gold=0xfacd61;
  put(tube([[-.06,1.609,.179],[-.03,1.6,.304],[-.057,1.587,.688],[-.008,1.537,.746],
    [.045,1.527,.638],[.045,1.527,.306],[.077,1.561,.277],[.098,1.62,.344],[.089,1.62,.654]],.016,28),gold);
  for(let i=0;i<3;i++){
    const z=.415+i*.044;
    rod(gold,[.02,1.482,z],[.02,1.673,z],.017,.017);
    rod(paper,[.02,1.671,z],[.02,1.684,z],.023,.023);
  }
  put(new T.LatheGeometry([[.018,0],[.022,.044],[.034,.093],[.061,.134],[.111,.167],[.11,.174],[.038,.164],[0,.13]].map(v=>new T.Vector2(...v)),20)
    .rotateX(pi/2),gold,.092,1.62,.636);
  put(new T.CircleGeometry(.094,22),0xc78325,.092,1.62,.807);
  put(new T.CircleGeometry(.058,22),brown,.092,1.62,.809);
}
function* band(g,b,kit,anim,a){
  const {cylinder,disc,hoop,ball,compact}=kit;
  const shadow=new T.MeshBasicMaterial({map:canvasMap(64,64,c=>{pool(c,32,32,32,'#1b0c1bf0')}),transparent:true,depthWrite:false});
  // One local rig for all performers. The elbow and wrist move independently
  // of the torso. One beat comes from the playing audio, not a frame counter.
  function player(n,x,z,yaw,role){
    const guest=role==='glass',female=n===3||n===5;
    const musician=actor(g,x,guest?0:.591,z);
    musician.rotation.y=yaw;
    const height=guest?1:1.13;
    musician.scale.setScalar(height);
    const suit=guest?(female?0x843542:0x2b6466):n%2?0x202033:0x191723;
    const complexion=[0xd98b5b,0xc67a47,0xb6683d,0xeea977,0xeb995d,0xc98358][n];
    const trim=n%2?0xe3be83:0xe6cd91;
    const suitLeg=kit.bake(musician);
    const stride=guest?.127:.145;
    for(const s of [-1,1]){
      const u=stride*s;
      if(guest){
        suitLeg.rod(shoe,[u,.902,0],[u,.831,.369],.116,.096,10);
        suitLeg.rod(shoe,[u,.845,.37],[u,.384,.22],.081,.058,10);
        suitLeg.orb(ink,u,.347,.289,.073,.068,.145);
      }else{
        suitLeg.rod(suit,[u*.71,.937,0],[u,.11,.012],.103,.074,10);
        for(let k=0;k<8;k++)suitLeg.orb(trim,s*(.219-.002*k),.224+.084*k,.034,.018,.018,.013);
        suitLeg.orb(shoe,u,.088,.047,.089,.074,.159);
        suitLeg.orb(ink,u,.041,.047,.092,.027,.159);
        suitLeg.box(trim,u,.136,.126,.098,.016,.031);
      }
    }
    suitLeg.finish();
    putShadow(x,guest?.007:.594,z,guest?1.25:1.96,guest?1.15:1.7);
    const pivot=actor(musician,0,.923,0),rig=actor(pivot,0,-.923,0);
    const body=kit.bake(rig);
    body.put(cylinder(.171,.464,.228,12).scale(1,1,.674),suit,0,1.173,0);
    body.orb(suit,0,1.369,0,.251,.096,.154);
    body.orb(suit,0,.945,0,.196,.113,.122);
    body.cyl(complexion,0,1.449,0,.082,.172);
    if(!guest){
      body.put(cylinder(.182,.087,.171,12).scale(1,1,.692),0x942130,0,1.024,0);
      body.box(brass,0,1.025,.123,.086,.059,.014);
      for(const s of [-1,1]){
        body.rod(trim,[s*.142,1.424,.105],[s*.052,1.076,.116],.022,.008);
        body.rod(paper,[s*.033,1.431,.139],[0,1.224,.147],.051,.009);
        body.put(ball(.079,.044,.019).rotateZ(s*.24),blood,s*.069,1.376,.161);
        body.put(block(.044,.145,.015).rotateZ(s*.279),blood,s*.034,1.307,.164);
        for(let j=0;j<4;j++)body.orb(trim,s*.136,1.14+j*.051,.11,.012);
      }
      body.orb(0xe23728,0,1.376,.181,.034);
    }else{
      for(const s of [-1,1])body.rod(paper,[s*.123,1.417,.116],[0,1.267,.138],.031,.012);
      for(let j=0;j<5;j++)body.orb(brass,0,1.019+.064*j,.137,.012);
    }
    // Chins, faces and hair are separate volumes. Each charro wears a turned
    // felt sombrero, with a double ridge and a contrasting band at the crown.
    const hair=n===1?0x46241a:ink;
    body.put(ball(.153,.195,.159,14),complexion,0,1.626,.014);
    body.orb(hair,0,1.714,-.024,.166,.152,.156);
    if(female){
      body.orb(hair,0,1.531,-.112,.184,.251,.121);
      body.orb(blood,-.15,1.551,-.073,.064,.035,.066);
    }else if(n!==2){
      for(const s of [-1,1])body.put(ball(.049,.014,.011).rotateZ(-s*.198),hair,s*.032,1.556,.166);
    }
    body.orb(complexion,0,1.598,.169,.023,.031,.026);
    body.orb(0x7c3325,0,1.534,.158,.036,.008,.012);
    for(const s of [-1,1]){
      body.orb(complexion,s*.147,1.605,.02,.027,.042,.024);
      body.orb(ink,s*.064,1.628,.157,.014,.02,.011);
      body.orb(paper,s*.063,1.636,.17,.004);
      body.put(ball(.039,.009,.012).rotateZ(.11*s),hair,s*.066,1.674,.154);
      body.orb(hair,s*.137,1.671,.062,.026,.069,.055);
      if(female)body.put(hoop(.029,.006,9),honey,s*.155,1.548,.04);
    }
    if(!guest){
      const shape=[[.002,0],[.276,-.031],[.381,.003],[.431,.061],[.436,.09],[.409,.084],[.365,.046],[.213,.026],[.151,.186],[.117,.208],[.002,.22]];
      body.put(new T.LatheGeometry(shape.map(q=>new T.Vector2(...q)),compact?20:28),suit,0,1.773,0);
      for(const [r,y] of [[.427,1.831],[.437,1.854],[.337,1.77],[.202,1.827],[.19,1.857]])body.put(disc(r,.009,30),trim,0,y,0);
      body.cyl(blood,0,1.84,0,.205,.05,.184,24);
    }
    // Left hand always supports the instrument. The right hand bows, strums
    // or works a valve and the two guests lift a drink every few bars.
    function arm(s,elbow,palm,gesture,carry){
      const shoulder=[s*.218,1.354,0],shell=guest?complexion:suit;
      body.rod(suit,shoulder,elbow,.094,.067,9);
      body.orb(suit,...shoulder,.091);
      body.orb(suit,...elbow,.069);
      const axis=actor(rig,...elbow),hand=kit.bake(actor(axis,...elbow.map(u=>-u)));
      hand.rod(shell,elbow,palm,.067,.043,9);
      const wrist=palm.map((v,j)=>v*.85+elbow[j]*.15);
      hand.rod(guest?shell:trim,wrist,palm,.054,.047);
      hand.orb(complexion,...palm,.058,.069,.057);
      hand.orb(complexion,palm[0]-.047*s,palm[1]+.027,palm[2]+.023,.022,.037,.022);
      if(carry)carry(hand,palm);
      hand.finish();
      if(gesture)anim.push((time,id,age,beat)=>gesture(axis,time,beat));
    }
    if(guest){
      arm(-1,[-.275,1.065,.084],[-.188,1.036,.302]);
      arm(1,[.292,1.21,.124],[.17,1.291,.425],(joint,time,beat)=>{
        const k=(beat+n*7)%19;
        const f=n===5&&a.awake?0:k<5?sin(k*pi/5)**2:0;
        joint.rotation.x=-.976*f;joint.rotation.z=.316*f;
      },(hand,[a,h,d])=>{
        hand.cyl(0xb05b24,a,h,d,.054,.168,.061);
        hand.cyl(0xffdfa1,a,h+.087,d,.064,.031);
      });
    }else if(role==='trumpet'){
      trumpet(body);
      arm(-1,[-.275,1.416,.291],[.008,1.531,.409]);
      arm(1,[.326,1.466,.25],[.062,1.679,.456],(joint,time,beat)=>joint.rotation.x=.052*sin(tau*beat*2));
    }else if(role==='violin'){
      strings(body,-.158,1.456,.232,-1.384,.737,true);
      arm(1,[.263,1.178,.166],[.23,1.485,.247]);
      arm(-1,[-.381,1.225,.252],[-.196,1.229,.343],(joint,time,beat)=>{
        joint.position.y=1.225+.096*sin(beat*pi);
        joint.rotation.z=.075*cos(beat*pi);
      },hand=>{
        hand.rod(0xeecc99,[-.206,1.194,.334],[-.057,1.948,.308],.01);
        hand.rod(brown,[-.23,1.177,.334],[-.082,1.957,.308],.009);
      });
    }else{
      const large=role==='bass';
      strings(body,-.167,1.124,.246,large?-1.041:-1.252,large?1.413:1.097);
      arm(1,[.328,1.094,.143],large?[.389,1.447,.304]:[.36,1.301,.309]);
      arm(-1,[-.413,1.26,.206],[-.128,1.164,.324],(joint,time,beat)=>joint.rotation.z=(large?.19:.314)*sin(beat*tau));
    }
    body.finish();
    anim.push((time,id,age,beat)=>{
      if(n===5){
        const goal=a.facing??yaw;
        musician.rotation.y+=Math.atan2(sin(goal-musician.rotation.y),cos(goal-musician.rotation.y))*.12;
      }
      pivot.rotation.z=.03*sin(beat*pi+n*.158);
      pivot.rotation.y=.071*sin(beat*pi/2+n*2.6);
      pivot.position.y=.923+.015*cos(beat*tau+n*.3);
    });
  }
  function putShadow(x,y,z,w,h){b.put(face(w,h).rotateX(-pi/2),0xffffff,x,y,z,shadow)}
  player(0,-2.89,-14.58,.723,'trumpet');
  yield;
  player(1,-1.047,-14.03,.062,'bass');
  yield;
  player(2,1,-14.02,-.051,'guitar');
  yield;
  player(3,2.89,-14.58,-.523,'violin');
  yield;
  player(4,4.46,-8.36,.337,'glass');
  yield;
  player(5,4.46,-6.38,2.5,'glass');
}

export function* cantina(t,g,a){
  const kit=workshop(g,t),b=kit.bake(),anim=[];
  yield* room(t,g,b,kit);
  yield* furniture(t,g,b,kit,anim);
  yield* band(g,b,kit,anim,a);
  yield;
  b.finish();kit.flush();t.finish(g);
  return (time,trigger,elapsed,beat)=>{
    for(const update of anim)update(time,trigger,elapsed,time?(beat??time*2):0);
  };
}
