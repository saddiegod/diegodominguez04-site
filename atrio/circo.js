import * as T from 'three';
import {canvasMap} from './taller.js';
import {circoPlan,ringRadius as R,ringZ as Z} from './circo-plano.mjs';

const {sin,cos,PI:pi}=Math,tau=2*pi;
const sides=[-1,1],v=(...p)=>new T.Vector3(...p);
const gold=0xe7a548,light=0xffdf92,cream=0xfff0ce,blood=0xa62139,red=0xef3840;
const navy=0x1c1a37,violet=0x521443,teal=0x157d79,ink=0x1f101d,wood=0x54262b;
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);return g;
}
function halo(c,x,y,r,color){
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
  c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);
}
function circle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function star(c,x,y,r,k=5){
  c.save();c.translate(x,y);c.beginPath();
  for(let j=0;j<k*2;j++){
    const a=j*pi/k,d=j%2?r*.412:r;
    c.lineTo(d*sin(a),-d*cos(a));
  }
  c.closePath();c.fill();c.restore();
}
function grain(c,w,h){
  const a=c.getImageData(0,0,w,h);
  let seed=188;
  for(let i=0;i<a.data.length;i+=4){
    const n=((seed=seed*16807%2147483647)/2147483647-.5)*16;
    for(let k=0;k<3;k++)a.data[i+k]+=n;
  }
  c.putImageData(a,0,0);
}
// The floor map bakes soft occlusion at the rim, benches and the plinths.
function boards(){
  return canvasMap(1024,1152,(c,w,h)=>{
    c.fillStyle='#201320';c.fillRect(0,0,w,h);
    for(let j=0;j<64;j++)for(let k=-1;k<8;k++){
      const x=(j%3)*58+k*158,y=j*18;
      c.fillStyle=['#805246','#94604a','#784740','#85503f','#6c423a'][(j*j+(k+1)*3)%5];
      c.fillRect(x,y,157.4,17.2);
      for(let u=1;u<9;u++){
        c.fillStyle=u%2?'#32151f27':'#f794631a';
        c.fillRect(x+29*sin(2*j+u)**2,y+u*1.8,98,1);
      }
    }
    const cy=h+64*Z;
    c.save();c.translate(w/2,cy);
    for(const [r,k] of [[305,'#260e2b'],[299,'#eaad68'],[296,'#552035'],[272,'#de8e45'],[270,'#3f172d']])circle(c,0,0,r,k);
    c.fillStyle='#ffda82';
    for(let i=0;i<54;i++){c.rotate(tau/54);star(c,0,284,8,4)}
    c.restore();
    for(const [x,k] of [[101,'#e1a044'],[99,'#57213c'],[88,'#f4b857'],[86,'#981f38']]){
      c.fillStyle=k;c.fillRect(512-x,cy,x*2,h-cy);
    }
    for(let y=cy+17;y<h;y+=24)for(const s of sides)circle(c,512+s*93,y,2.3,'#ffca79');
    for(const s of sides){
      halo(c,512+s*355,cy,302,'#fbb65e73');
      halo(c,512+s*227,950,145,'#ffc17587');
    }
    const edge=c.createRadialGradient(512,616,218,512,616,600);
    edge.addColorStop(0,'#1c0b2400');edge.addColorStop(1,'#1c0921da');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
    c.shadowBlur=28;c.shadowColor='#160720';
    c.fillStyle='#180e20';
    for(const {x,z,d,w} of circoPlan.seats)c.fillRect(512+64*x-w*31,h+64*z-d*31,w*62,d*62);
    for(const p of circoPlan.points.slice(1))circle(c,512+p.x*64,h+p.z*64,38,'#190e1b');
    circle(c,512,cy,64*R,'#16081c');
    grain(c,w,h);
  });
}
function carpet(){
  return canvasMap(768,768,(c,w,h)=>{
    c.translate(w/2,h/2);
    for(let i=0;i<40;i++){
      c.fillStyle=i%2?'#8c2240':'#ae3445';c.beginPath();c.moveTo(0,0);c.arc(0,0,400,0,tau/40+.003);c.fill();c.rotate(tau/40);
    }
    for(const [r,k] of [[367,'#ffc260'],[362,'#1d2440'],[321,'#facd76'],[318,'#a9323e'],[310,'#facd76'],[306,'#641c33']])circle(c,0,0,r,k);
    c.fillStyle='#ffd786';
    for(let i=0;i<42;i++){c.rotate(tau/42);star(c,0,342,14,5)}
    c.fillStyle='#efa552';star(c,0,0,301,16);
    c.fillStyle='#c44037';star(c,0,0,258,16);
    circle(c,0,0,100,'#f4903d');circle(c,0,0,97,'#ffcd67');circle(c,0,0,89,'#872536');
    c.fillStyle='#ffda89';star(c,0,0,84,8);
    halo(c,0,0,200,'#ffeeae8f');
    grain(c,w,h);
  });
}
// A pair of printed velvets. The baked folds follow the scalloped borders.
function drape(){
  return canvasMap(512,768,(c,w,h)=>{
    for(let x=0;x<w;x++){
      const a=tau*x/w;
      const r=sin(7*a)+.44*sin(14*a)+.18*sin(4*a);
      const k=1+.37*r;
      c.fillStyle='rgb('+[113*k,18*k,48*k].join(',')+')';c.fillRect(x,0,1,h);
    }
    const fade=c.createLinearGradient(0,0,0,h);
    for(const [t,k] of [[0,'#150621e3'],[.38,'#5d153b55'],[.69,'#20152a00'],[1,'#160817ed']])fade.addColorStop(t,k);
    c.fillStyle=fade;c.fillRect(0,0,w,h);
    for(const s of sides)halo(c,256+s*200,505,133,'#ff9f4961');
    for(let i=0;i<6;i++){
      c.fillStyle=['#edc175','#6e362a','#e5aa67','#121330','#713654','#281332'][i];
      c.beginPath();c.moveTo(-8,0);c.lineTo(-8,96-i*13);
      c.quadraticCurveTo(256,298-i*12,520,96-i*13);c.lineTo(520,0);c.fill();
    }
    c.fillStyle='#ffc879';
    for(let j=0;j<9;j++)star(c,32+j*56,97-29*Math.cos(tau*(j+.5)/9),j===4?22:9,4);
    for(let j=0;j<32;j++){
      const k=(j+.5)/32;
      c.fillRect(w*k,96+404*k*(1-k),3,14);circle(c,w*k,110+404*k*(1-k),3,'#d38e45');
    }
    grain(c,w,h);
  });
}
function moonlight(){
  return canvasMap(768,768,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#0e122b');bg.addColorStop(.55,'#292056');bg.addColorStop(1,'#682346');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    halo(c,384,207,250,'#d993638d');
    for(let j=0;j<215;j++){
      c.fillStyle=j%3?'#ffe7b0':'#d19269';star(c,j*337%w,j*j*63%h,j%19?2.3:9,4);
    }
    circle(c,384,207,136,'#ffcb79');circle(c,413,180,114,'#372354');
    c.fillStyle='#ffe6a0';star(c,415,174,48,8);
    for(let n=0;n<4;n++){
      c.fillStyle=['#805070','#613650','#392443','#1b1631'][n];
      for(let j=0;j<38;j++)circle(c,j*27,h-(146+72*sin(j*.23+n*.39)**2-37*n),43+cos(j*21+n)*20,c.fillStyle);
    }
    grain(c,w,h);
  });
}
function workshop(t){
  const {compact}=t;
  const cut=(n,r)=>compact&&n>5?Math.max(5,Math.round(n*(r<.15?.43:r<.34?.62:.82))):n;
  const paint=t.material(0xffffff,null,{vertexColors:true,side:T.DoubleSide});
  const shine=t.material(0xffffff,null,{vertexColors:true,roughness:.3,metalness:.28,side:T.DoubleSide});
  const put=(geometry,color,x=0,y=0,z=0)=>{
    if(typeof color!=='number'){t.put(geometry,color,x,y,z);return}
    const cnt=geometry.getAttribute('position').count;
    const values=new Float32Array(cnt*3),rgb=new T.Color(color);
    for(let j=0;j<cnt;j++)rgb.toArray(values,j*3);
    geometry.setAttribute('color',new T.BufferAttribute(values,3));
    t.put(geometry,color===gold||color===light?shine:paint,x,y,z);
  };
  const box=(color,x,y,z,a,b,d,yaw=0)=>put(new T.BoxGeometry(a,b,d).rotateY(yaw),color,x,y,z);
  function orb(color,x,y,z,a,b=a,d=a,n=10){
    const segments=compact?Math.max(5,Math.round(n*(a<.11?.6:.8))):n;
    put(new T.SphereGeometry(1,segments,Math.max(compact?3:4,segments/2|0)).scale(a,b,d),color,x,y,z);
  }
  const disc=(color,x,y,z,r,h,rt=r,n=22)=>put(new T.CylinderGeometry(rt,r,h,cut(n,Math.max(r,rt))),color,x,y,z);
  const ring=(color,x,y,z,r,b,n=40)=>put(new T.TorusGeometry(r,b,compact?4:5,cut(n,r)).rotateX(pi/2),color,x,y,z);
  const rod=(color,a,b,r,rt=r,n=7)=>{
    const p=v(...a),q=v(...b),axis=q.clone().sub(p);
    const mesh=new T.CylinderGeometry(rt,r,axis.length(),compact?Math.min(n,5):n).applyQuaternion(
      new T.Quaternion().setFromUnitVectors(v(0,1,0),axis.normalize()));
    put(mesh,color,...p.lerp(q,.5).toArray());
  };
  const rope=(color,pts,r,n=20)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>v(...p))),n,r,compact?4:5),color);
  const crest=(color,x,y,z,r,k=5,depth=.02,yaw=0)=>{
    const s=new T.Shape();
    for(let j=0;j<k*2;j++){
      const a=j*pi/k,l=j%2?r*.47:r;
      s[j?'lineTo':'moveTo'](l*sin(a),l*cos(a));
    }
    s.closePath();
    put(new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}).rotateY(yaw),color,x,y,z);
  };
  return {put,box,orb,disc,ring,rod,rope,crest,compact,bake:g=>t.finish(g)};
}

function* hall(t,g,b){
  const {box,put,rod,orb,disc,ring,rope,crest}=b;
  const fabric=t.material(0xffffff,t.baked.drape||drape(),{side:T.DoubleSide});
  yield;
  const deck=t.material(0xffebd6,t.baked.boards||boards(),{roughness:.59});
  put(new T.PlaneGeometry(16.1,18.1).rotateX(-pi/2),deck,0,-.002,-9);
  box(navy,0,6.03,-.075,16,3.46,.15);
  const bulbs=[];
  const amber=new T.MeshBasicMaterial({color:0xffeeac});
  yield;
  // Scallops alternate along both sides. The front wall leaves the gallery arch clear.
  for(const s of sides){
    box(navy,s*4.85,2.15,-.08,6.3,4.3,.16);
    for(const x of [s*3.248,s*6.39])put(new T.PlaneGeometry(3.17,7.05).rotateY(pi),fabric,x,3.52,-.17);
    for(let j=0;j<5;j++){
      const z=-(j+.5)*3.6;
      put(new T.PlaneGeometry(3.63,7.05).rotateY(-s*pi/2),fabric,s*7.99,3.52,z);
      const mid=s*7.83;
      for(let k=0;k<2;k++)box(k?gold:navy,mid,k?.65:.31,z,.28,k?.04:.6,3.63);
      // Neighbouring curtain panels share the same brass upright.
      for(const sign of sides){
        if(j>0&&sign===1)continue;
        const rodX=s*7.71;
        const side=z+1.8*sign;
        rod(gold,[rodX,0,side],[rodX,7.12,side],.053);
        for(const h of [.11,.67,4.72,6.85])disc(gold,rodX,h,side,.123,.099);
      }
      const lightX=s*7.61;
      box(ink,lightX,3.05,z,.3,.13,.53);
      for(const h of [2.95,3.55])disc(gold,lightX,h,z,.26,.075);
      disc(amber,lightX,3.25,z,.196,.55,.14,10);
      disc(gold,lightX,3.7,z,.28,.29,.06);
      for(let j=0;j<4;j++)rod(gold,[lightX+.16*cos(pi*j/2),2.97,z+.16*sin(pi*j/2)],[lightX+.16*cos(pi*j/2),3.55,z+.16*sin(pi*j/2)],.018);
    }
    for(const x of [s*1.7,s*2.06]){
      box(gold,x,2.33,-.216,.095,4.66,.12);
      orb(light,x,4.64,-.24,.128);
    }
    box(blood,s*1.89,2.19,-.205,.27,4.38,.1);
    for(const x of [s*2,s*6])put(new T.PlaneGeometry(4.03,7.12),fabric,x,3.55,-17.99);
  }
  box(gold,0,4.36,-.21,3.61,.124,.11);
  yield;
  // Each radial strip of the tent has a real dip between the tensioned seams.
  const cloth=[t.material(0x9f1439,t.grain,{side:T.DoubleSide}),t.material(0xf7cc8f,t.grain,{side:T.DoubleSide})];
  const peak=10.48;
  const edge=[];
  for(let j=0;j<8;j++){
    for(const [x,z] of [[-8+j*2,-18],[8,-18+2.25*j],[8-j*2,0],[-8,-2.25*j]])edge.push([x,z]);
  }
  edge.sort((a,b)=>Math.atan2(a[1]+9,a[0])-Math.atan2(b[1]+9,b[0]));
  const roof=(s,r)=>[s[0]*r,peak-3.5*r-.71*sin(pi*r),-9+s[1]*r];
  edge.forEach(([x,z],j)=>{
    const [u,w]=edge[(j+1)%edge.length],a=[x,z+9],d=[u,w+9];
    const strip=new T.PlaneGeometry(1,1,4,7);
    const pos=strip.getAttribute('position');
    for(let k=0;k<pos.count;k++){
      const f=(k%5)/4,r=Math.floor(k/5)/7;
      const [xx,yy,zz]=roof([a[0]+(d[0]-a[0])*f,a[1]+(d[1]-a[1])*f],r);
      pos.setXYZ(k,xx,yy-.19*sin(pi*f)*r,zz);
    }
    strip.computeVertexNormals();put(strip,cloth[j%2]);
    if(j%2===0){
      const pts=Array.from({length:8},(_,n)=>roof(a,n/7));
      rope(gold,pts,.027,9);
      for(let k=1;k<=7;k++){
        const [xx,yy,zz]=roof(a,k/8);
        bulbs.push([xx,yy-.094,zz]);
      }
    }
  });
  yield;
  // Two strings of lamps arc down under the striped canopy.
  for(let j=0;j<12;j++){
    const at=f=>{
      const a=(f+j)*tau/12;
      return [7.08*sin(a),5.91-.7*sin(f*pi),-9+7.69*cos(a)];
    };
    rope(ink,Array.from({length:7},(_,i)=>at(i/6)),.022,7);
    for(let n=0;n<9;n++)bulbs.push(at(n/9));
  }
  yield;
  // Astronomical backdrop behind the three acts.
  put(new T.PlaneGeometry(6.6,6.6),new T.MeshBasicMaterial({map:t.baked.moonlight||moonlight()}),0,3.38,-17.72);
  for(const s of sides){
    box(gold,s*3.36,3.4,-17.68,.12,6.7,.18);
    for(let j=0;j<29;j++)bulbs.push([s*3.36,.24+j*.226,-17.54]);
    for(let j=0;j<7;j++){
      const x=s*(3.58+j*.25),z=-17.59-.16*(j%2);
      disc(j%2?blood:violet,x,3.49,z,.245,6.97,.248,12);
    }
    rope(gold,[[s*3.34,3.9,-17.23],[s*4.42,3.68,-17.26],[s*5.23,3.91,-17.23]],.06);
    crest(light,s*4.31,3.66,-17.18,.31);
    for(let j=0;j<4;j++){
      const x=s*(3.89+.31*j),len=1.1+.85*cos(j*8)**2;
      rod(gold,[x,7,-17.09],[x,7-len,-17.09],.01);
      crest(gold,x,7-len,-17.08,.16,4);
    }
  }
  for(const y of [.19,6.67])box(gold,0,y,-17.65,6.8,.085,.08);
  yield;
  // Stepped drum, brass star studs, lacquered benches.
  disc(navy,0,.21,Z,R,.42,R,72);
  for(const h of [.07,.41])ring(gold,0,h,Z,R,.044,80);
  disc(blood,0,.476,Z,R+.036,.109,R+.04,80);
  put(new T.PlaneGeometry(2*R,2*R).rotateX(-pi/2),new T.MeshBasicMaterial({
    map:t.baked.carpet||carpet(),alphaMap:canvasMap(256,256,c=>circle(c,128,128,128,'white')),alphaTest:.5
  }),0,.533,Z);
  for(let j=0;j<52;j++){
    const a=tau*j/52;
    const x=R*sin(a),z=Z+R*cos(a);
    crest(j%2?gold:cream,x,.24,z,.123,5,.019,a);
    bulbs.push([(R+.03)*sin(a),.471,Z+(R+.03)*cos(a)]);
  }
  for(const seat of circoPlan.seats){
    const {x,z,w,d}=seat;
    box(wood,x,.355,z,w,.143,d);box(gold,x,.422,z,w+.03,.04,d+.03);
    box(blood,x,.489,z,w,.102,d);
    for(const sign of sides){
      const X=w>d?x+sign*(w/2-.29):x,D=d>w?z+sign*(d/2-.29):z;
      disc(wood,X,.17,D,.116,.31,.083);
      for(const y of [.047,.277])disc(gold,X,y,D,.13,.068);
    }
    for(let j=0;j<7;j++)orb(light,x+(w>d?j-3:0)*.32,.54,z+(d>w?j-3:0)*.36,.016,.006,.016,6);
  }
  const lights=new T.InstancedMesh(t.compact?new T.OctahedronGeometry(.071):new T.IcosahedronGeometry(.065),amber,bulbs.length);
  const matrix=new T.Matrix4();
  bulbs.forEach((p,i)=>lights.setMatrixAt(i,matrix.makeTranslation(...p)));
  g.add(lights);
  const glow=canvasMap(48,48,c=>{halo(c,24,24,23,'#ffc969bb')});
  const dots=new T.BufferGeometry().setFromPoints(bulbs.map(p=>v(...p)));
  const shine=new T.PointsMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:.49});
  g.add(new T.Points(dots,shine));
  // Haze simulates the edge of a follow spot. No extra real-time lights.
  const haze=canvasMap(16,128,(c,w,h)=>{
    const a=c.createLinearGradient(0,0,0,h);
    a.addColorStop(0,'#ffe8ae32');a.addColorStop(1,'#fff4c006');c.fillStyle=a;c.fillRect(0,0,w,h);
  });
  const shaft=new T.MeshBasicMaterial({map:haze,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
  for(const s of sides){
    const p=v(s*3.91,7.34,Z-.52),q=v(.53*s,.57,Z+.04),axis=p.clone().sub(q);
    rod(navy,p.toArray(),p.clone().addScaledVector(axis,.065).toArray(),.29,.18);
    rod(amber,p.clone().addScaledVector(axis,-.015).toArray(),p.toArray(),.25,.25);
    const cone=new T.CylinderGeometry(.26,1.79,axis.length(),28,1,true);
    cone.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),axis.normalize()));
    put(cone,shaft,...q.lerp(p,.5).toArray());
  }
  return beat=>{shine.opacity=.7+.27*sin(pi*beat)**2};
}

function* exhibits(g,b){
  const {put,box,disc,orb,ring,rod,rope,crest,bake}=b;
  function pedestal(x,z){
    for(const [y,r,h,c] of [[.069,.65,.136,ink],[.17,.586,.08,gold],[.534,.511,.69,navy],[.901,.64,.103,gold],[.99,.66,.084,blood]]){
      disc(c,x,y,z,r,h,r,28);
    }
    for(let j=0;j<16;j++){
      const a=tau*j/16;
      rod(j%2?gold:red,[x+.513*sin(a),.221,z+.513*cos(a)],[x+.513*sin(a),.866,z+.513*cos(a)],.024);
    }
  }
  for(const s of sides){
    pedestal(s*3.66,-2.16);pedestal(s*6.35,-15.47);
  }
  // A miniature at the lip of the arena remains the handle of the original reading.
  const front=Z+R-.24;
  disc(blood,0,.655,front,.168,.249,.165);
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    put(new T.CylinderGeometry(.012,.225,.272,3,1,true,a,tau/14),i%2?red:cream,0,.902,front);
    orb(light,.199*sin(a),.774,front+.199*cos(a),.02);
  }
  for(const h of [.554,.774])ring(gold,0,h,front,.175,.014);
  rod(gold,[0,1.032,front],[0,1.155,front],.012);
  crest(light,0,1.173,front,.072);
  // Hollow smiles on separate sticks.
  for(const s of sides){
    const x=-3.66+s*.272,y=1.61+s*.074,z=-2.16;
    rod(gold,[x-.16*s,1,z],[x,y,z],.018);
    orb(s<0?cream:gold,x,y,z,.237,.316,.15,18);
    for(const a of sides){
      orb(ink,x+.096*a,y+.05,z+.139,.051,.029,.014);
      rope(blood,[[x+.028*a,y+.123,z+.143],[x+.082*a,y+.135+s*.028,z+.128],[x+.159*a,y+.131,z+.095]],.012,6);
      orb(blood,x+.142*a,y-.06,z+.11,.046,.045,.012);
    }
    rope(ink,[[x-.107,y-.11+s*.036,z+.123],[x,y-.133-s*.031,z+.147],[x+.107,y-.11+s*.036,z+.123]],.014,8);
    if(s<0)orb(teal,x-.102,y-.024,z+.149,.017,.032,.009);
  }
  yield;
  // Rolled coins and a cup with a lifted coin.
  for(let k=0;k<7;k++){
    const a=tau*k/7;
    const x=3.66+.389*sin(a),z=-2.16+.389*cos(a);
    for(let j=0;j<=k%4;j++)disc(j%2?gold:light,x,1.058+j*.055,z,.127,.051,.127,16);
  }
  disc(gold,3.66,1.121,-2.16,.153,.22,.062);
  disc(gold,3.66,1.286,-2.16,.073,.19,.214);
  box(wood,-7.34,.53,-4.97,.87,1.02,1.51);
  box(gold,-7.34,1.06,-4.97,.96,.062,1.59);
  for(let k=0;k<5;k++)box(k%2?cream:light,-7.34,1.096+k*.04,-4.97,.62,.035,1.2,k*.018);
  const paper=canvasMap(512,384,(c,w,h)=>{
    c.fillStyle='#ffebbe';c.fillRect(0,0,w,h);
    c.fillStyle='#31172b';c.textAlign='center';c.font='bold 68px Georgia, serif';c.fillText('¡Extra! ¡Extra!',256,80);
    c.fillRect(15,104,481,5);
    for(let i=0;i<15;i++)for(let j=0;j<3;j++)if(j!==1||i>10)c.fillRect(21+j*157,123+i*16,142-i%4*6,5);
    c.fillStyle='#982c35';star(c,250,204,78,8);
    grain(c,w,h);
  });
  put(new T.PlaneGeometry(1.25,.92).rotateY(pi/2).rotateZ(-.58),new T.MeshBasicMaterial({map:paper,side:T.DoubleSide}),-7.1,1.406,-4.98);
  // A working-size penny-farthing, parked against the right curtain.
  box(wood,7.19,.07,-5.3,.87,.14,2.56);
  for(const [z,r] of [[-4.99,.752],[-6.06,.31]]){
    put(new T.TorusGeometry(r,.052,6,36).rotateY(pi/2),ink,7.19,r+.181,z);
    put(new T.TorusGeometry(r-.043,.023,5,36).rotateY(pi/2),gold,7.19,r+.181,z);
    for(let k=0;k<14;k++)rod(light,[7.19,r+.181,z],[7.19,r+.181+(r-.052)*cos(k*pi/7),z+(r-.052)*sin(k*pi/7)],.009,.009,4);
    orb(red,7.19,r+.181,z,.126,.072,.072);
  }
  for(const s of sides){
    rod(teal,[7.19+s*.119,.934,-4.99],[7.19+s*.04,1.98,-5.096],.03);
    rod(gold,[7.19+s*.15,.934,-4.99],[7.19+s*.15,.934+.217*s,-4.99],.03);
    box(ink,7.19+s*.21,.934+.217*s,-4.99,.18,.043,.13);
    rope(red,[[7.19+s*.081,.494,-6.06],[7.19+s*.11,1.186,-5.92],[7.19+s*.131,1.763,-5.605],[7.19+s*.021,1.863,-5.1]],.045);
  }
  orb(ink,7.19,1.847,-5.48,.17,.071,.21);
  rod(gold,[6.79,1.98,-5.096],[7.59,1.98,-5.096],.034);
  yield;
  // The cage is empty, its little door swings out. The only bird is on the finial.
  const [cx,cz]=[6.35,-15.47];
  disc(teal,cx,1.099,cz,.43,.128);
  for(const y of [1.142,1.86])ring(gold,cx,y,cz,.4,.033);
  for(let k=0;k<18;k++){
    const a=k*tau/18,x=cx+.4*sin(a),z=cz+.4*cos(a);
    if(k>1&&k<17)rod(gold,[x,1.159,z],[x,1.861,z],.016);
    if(k%2===0)rope(gold,[[x,1.86,z],[cx+.3*sin(a),2.121,cz+.3*cos(a)],[cx,2.215,cz]],.014,8);
  }
  for(const y of [1.189,1.72])rod(gold,[cx-.26,y,cz+.31],[cx-.55,y,cz+.63],.015);
  for(const f of [0,.33,.66,1]){
    const x=cx-.26-.29*f,z=cz+.31+.32*f;
    rod(gold,[x,1.189,z],[x,1.72,z],.012);
  }
  orb(teal,cx,2.323,cz,.18,.13,.103);orb(0x65a852,cx-.108,2.433,cz,.09);
  orb(ink,cx-.132,2.463,cz+.078,.019);orb(gold,cx-.209,2.413,cz,.052,.04,.03);
  // The golden laurel and lyre of Apollo.
  const x=-6.35,z=-15.47;
  for(const s of sides){
    rope(gold,[[x,1.127,z],[x+s*.247,1.25,z],[x+s*.22,1.59,z],[x+s*.308,1.773,z]],.053);
    const bow=new T.TorusGeometry(.497,.021,5,23,pi*.837).rotateZ(-pi/2).scale(s,1,1);
    put(bow,gold,x,1.61,z-.061);
    for(let j=0;j<10;j++){
      const a=.37+j*.255;
      put(new T.SphereGeometry(1,7,5).scale(.058,.125,.034).rotateZ(s*(a-pi/2+.34)),j%2?gold:light,x+s*.491*sin(a),1.61-.491*cos(a),z-.04);
    }
  }
  box(light,x,1.692,z,.56,.065,.066);
  for(let n=-2;n<=2;n++)rod(light,[x+.067*n,1.16+.047*Math.abs(n),z],[x+.067*n,1.712,z],.009,.009,4);
  yield;
  // An illuminated book. Only the initials are stamped on the binding.
  pedestal(0,-17.04);
  for(const s of sides){
    put(new T.BoxGeometry(.515,.13,.75).rotateZ(s*.21).rotateX(.47),cream,s*.251,1.28,-17.04);
    put(new T.BoxGeometry(.558,.053,.798).rotateZ(s*.21).rotateX(.47),teal,s*.275,1.194,-17.09);
    for(let j=-3;j<=3;j++){
      put(new T.BoxGeometry(.355,.012,.023).rotateZ(s*.21).rotateX(.47),gold,s*.253,1.356+j*.025,-17.003-j*.05);
    }
  }
  disc(wood,0,1.096,-17.04,.251,.174);
  bake(g);
  const coin=group(g,3.66,1.712,-2.16);
  put(new T.CylinderGeometry(.246,.246,.058,36).rotateX(pi/2),gold);
  for(const s of sides)crest(light,0,0,s*.032,.17,6,.011,s===1?0:pi);
  bake(coin);
  return (time,trigger,elapsed)=>{
    coin.position.y=1.702+.056*sin(2.4*time);
    coin.rotation.y=time*.56+(trigger==='dia-de-pago'?tau*3*smooth(elapsed,0,1.9):0);
  };
}

// Segment lengths and end-points are in metres. The two-link limbs meet
// the props, the wire and the trapeze instead of sliding past them.
function* troupe(g,b){
  const {orb,disc,rod,crest,ring,rope,bake}=b;
  const unit=new T.CylinderGeometry(.84,1,1,b.compact?6:9);
  const limbs=new T.InstancedMesh(unit,new T.MeshLambertMaterial(),36);
  g.add(limbs);
  limbs.instanceMatrix.setUsage(T.DynamicDrawUsage);
  limbs.boundingSphere=new T.Sphere(v(0,4,Z),6.45);
  const shape=new T.Matrix4(),axis=v(0,1,0),rotation=new T.Quaternion(),tint=new T.Color();
  // Keep the joint solver allocation-free. Compose each instance directly
  // in room space and upload the fixed costume colours only once.
  const step=v(),midpoint=v(),size=v(),space=new T.Matrix4();
  let count=0,dressed=false;
  function segment(c,a,d,r){
    step.subVectors(d,a);
    size.set(r,step.length(),r);
    rotation.setFromUnitVectors(axis,step.normalize());
    shape.compose(midpoint.lerpVectors(a,d,.5),rotation,size).premultiply(space);
    limbs.setMatrixAt(count,shape);
    if(!dressed)limbs.setColorAt(count,tint.set(c));
    count++;
  }
  function doll(parent,type){
    const suit=[blood,0x0c7685,0x96285f][type];
    const skin=[0xf6bd8d,0xad6248,0xdf976b][type];
    const hair=[0xbd3627,0x231721,0x421b20][type];
    const body=group(parent);
    disc(suit,0,.171,0,.18,.438,.228,16);
    orb(suit,0,.037,0,.196,.185,.166);
    for(const y of [0,.043])disc(light,0,y,0,.204,.032,.204,16);
    disc(skin,0,.466,0,.077,.162);
    for(let j=0;j<4;j++)orb(gold,0,.109+j*.077,.19+j*.009,.021);
    for(const s of sides){
      orb(suit,.21*s,.37,0,.099,.102,.11);
      orb(skin,s*.173,.66,0,.039,.06,.038);
    }
    orb(type?skin:cream,0,.667,.018,.183,.216,.178,16);
    orb(hair,0,.745,-.05,.206,.19,.186,14);
    for(const s of sides){
      orb(ink,s*.072,.683,.177,.025,.039,.018);
      orb(cream,s*.069,.696,.19,.009);
      orb(type?0xd36759:red,s*.114,.614,.146,.036,.021,.014);
      rod(hair,[s*.042,.74,.18],[s*.109,.75,.15],.012);
    }
    orb(type?skin:red,0,.635,.206,type?.028:.056);
    rope(type?ink:blood,[[-.064,.586,.175],[0,.563,.189],[.064,.586,.175]],.012,6);
    if(!type){
      for(let j=0;j<12;j++){
        orb(cream,.177*sin(j*pi/6),.47,.166*cos(j*pi/6),.076,.038,.07);
        orb(hair,.189*sin(j*pi/6),.798+.025*cos(j*3),.088*cos(j*pi/6),.081);
      }
      disc(navy,.037,.908,0,.181,.03,.181);
      disc(navy,.037,1.006,0,.118,.183,.128);
      disc(gold,.037,.947,0,.126,.037);
      for(const s of sides)orb(teal,.05*s,.435,.177,.063,.052,.035);
    }else {
      disc(gold,0,.464,0,.11,.057);
      crest(light,0,.426,.168,.088,4);
      if(type===1){
        orb(navy,0,.836,0,.204,.126,.187);
        ring(gold,0,.814,0,.19,.02,18);
        orb(cream,0,.83,.188,.043);
      }else{
        orb(hair,0,.913,-.067,.112,.098,.106);
        ring(gold,0,.887,-.067,.099,.02,16);
        for(let k=-1;k<=1;k++)orb(light,k*.068,.872-.042*Math.abs(k),.128,.028,.075,.031);
        disc(suit,0,-.024,0,.294,.172,.198);
        ring(gold,0,-.106,0,.294,.014,24);
      }
    }
    bake(body);
    const hands=[],feet=[];
    for(const s of sides){
      const hand=group(parent);
      orb(type?skin:cream,0,0,0,.071,.068,.066);
      orb(type?skin:cream,-s*.06,.025,.004,.032,.041,.028);bake(hand);hands.push(hand);
      const foot=group(parent);
      orb(type?gold:navy,0,0,.046,.086,.064,type?.133:.187);
      orb(type?cream:red,0,.024,.136,.07,.045,.062);
      bake(foot);feet.push(foot);
    }
    const start=v(),delta=v(),mid=v(),elbow=v(),cuff=v();
    function joint(arm,s,end,bend){
      start.set(s*(arm?.212:.098),arm?.37:0,0).add(body.position);
      delta.subVectors(end,start);mid.lerpVectors(start,end,.5);
      const span=arm?.361:.449;
      const offset=Math.sqrt(Math.max(.0001,span*span-.25*delta.lengthSq()));
      bend.addScaledVector(delta,-delta.dot(bend)/Math.max(.00001,delta.lengthSq())).normalize();
      mid.addScaledVector(bend,offset);
      const i=s<0?0:1;
      (arm?hands:feet)[i].position.copy(end);
      elbow.lerpVectors(mid,end,.043);
      segment(arm?suit:type===1?navy:cream,start,elbow,arm?.078:.098);
      segment(arm&&type?skin:type===1?teal:suit,elbow.lerpVectors(mid,start,.047),end,arm?.063:.082);
      segment(gold,elbow.lerpVectors(mid,end,.76),cuff.lerpVectors(mid,end,.91),arm?.069:.082);
    }
    return {body,joint};
  }
  yield;
  // One throw per beat. Each ball spends 2.4 beats aloft, then rests
  // in its receiving hand for .6 beats. Successive throws alternate sides.
  const clown=group(g,0,.54,Z+1.16),juggler=doll(clown,0);
  const balls=[red,0x4fe7ee,light].map(col=>{
    const obj=group(clown);
    orb(col,0,0,0,.111,.111,.111,12);ring(cream,0,0,0,.11,.008,16);bake(obj);return obj;
  });
  const cross=group(g,0,2.24,Z-.26),walker=doll(cross,1);
  const pole=group(cross);
  rod(gold,[-1.49,0,0],[1.49,0,0],.021);
  for(const s of sides)orb(red,1.49*s,0,0,.066);bake(pole);
  yield;
  // Both towers are inside the circuit. Their platforms receive the walker.
  for(const s of sides){
    const x=2.89*s;
    disc(navy,x,1.37,Z-.26,.197,1.68,.112);
    disc(gold,x,.64,Z-.26,.314,.21,.208);
    for(let n=0;n<4;n++)ring(gold,x,.85+n*.35,Z-.26,.187-.014*n,.026,18);
    disc(red,x,2.132,Z-.26,.282,.139,.433);
    disc(gold,x,2.215,Z-.26,.414,.045);
  }
  rod(light,[-2.88,2.224,Z-.26],[2.88,2.224,Z-.26],.018);bake(g);
  const pivot=group(g,0,8.93,Z-1.2);pivot.rotation.y=.91;
  const line=group(pivot),bar=group(line,0,-4.85,0);
  const flyer=doll(bar,2),suspension=group(bar);
  rod(gold,[-.58,0,0],[.58,0,0],.037);bake(bar);
  for(const s of sides){
    rod(cream,[.51*s,0,0],[.51*s,4.85,0],.024);
    for(const h of [0,.16,4.69])disc(gold,.51*s,h,0,.049,.12);
  }
  bake(suspension);
  const soft=canvasMap(64,64,c=>halo(c,32,32,32,'#160d1dea'));
  const shade=new T.MeshBasicMaterial({map:soft,depthWrite:false,transparent:true});
  const cast=[clown,cross,bar].map((actor,i)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(1.6+i*.41,.79+i*.31).rotateX(-pi/2),shade);
    g.add(mesh);return mesh;
  });
  const end=v(),bend=v(),world=v();
  function beginActor(root,index){
    root.updateMatrix();
    if(root===bar){
      pivot.updateMatrix();line.updateMatrix();
      space.multiplyMatrices(pivot.matrix,line.matrix).multiply(bar.matrix);
    }else space.copy(root.matrix);
    world.setFromMatrixPosition(space);
    cast[index].position.set(world.x,.538,world.z);
  }
  return beat=>{
    count=0;
    const t=beat/2,phase=beat*pi;
    // While off cue, the clown steps aside under the right tower.
    const rest=smooth(t,27.7,30.6)*(1-smooth(t,86.7,89.86));
    clown.position.set(rest*2.42,.54,Z+1.16+rest*.14);
    clown.rotation.y=-rest*.82+.16*sin(t*pi/4);
    beginActor(clown,0);
    juggler.body.position.set(.041*sin(phase),.918+.032*cos(phase*2),0);
    function palm(s){
      const f=(beat+2-(s===1?1:0))%2;
      const carry=f>=1.4;
      const u=carry?(f-1.4)/.6:f/1.4;
      return end.set(s*(carry?.54-.31*u:.23+.31*smooth(u,0,1)),1.359-(carry?.21:.084)*sin(pi*u),.339);
    }
    for(const s of sides){
      juggler.joint(true,s,palm(s).lerp(bend.set(s*.19,.995,.33),rest),bend.set(s,-1,-.2));
      const step=4*rest*(1-rest)*Math.max(0,s*sin(phase));
      juggler.joint(false,s,end.set(.168*s+.02*sin(phase),.063+.145*step,s*.059),bend.set(s*.35,0,1));
    }
    for(let i=0;i<3;i++){
      const age=(beat+3-i)%3,side=Math.round(beat-age)%2===0?-1:1;
      const p=balls[i];
      if(age<2.4){
        const f=age/2.4;
        p.position.set(side*(.23-.77*f),1.483+7.0632*f*(1-f),.338+.12*sin(pi*f));
      }else p.position.copy(palm(-side)).add(bend.set(0,.124,0));
      p.position.lerp(end.set((i-1)*.151,i===1?1.272:1.116,.34),rest);
      p.rotation.z=beat*3+i;
    }
    // Every other heel lands on a beat. During contact its world x is fixed.
    const q=Math.max(0,Math.min(56,beat-62));
    const place=f=>-2.89+5.78*(f<28?f:56-f)/28;
    const walking=q>0&&q<56;
    cross.position.x=place(q);
    cross.rotation.y=(smooth(q,0,2)-2*smooth(q,27,29)+smooth(q,54,56))*pi/2;
    beginActor(cross,1);
    walker.body.position.set(.036*sin(phase/2),.922+.018*cos(phase*2),0);
    pole.position.set(0,1.27,.31);pole.rotation.z=.125*sin(phase/2);
    for(const s of sides){
      const u=(q+(s===1?1:0))%2;
      const x=walking?0:s*.11;
      const lift=u<1?.097*sin(pi*u):0;
      const stride=u<1?.107-.213*cos(pi*u)-.213*u:.1065-.213*(u-1);
      walker.joint(false,s,end.set(x,.063+lift,walking?stride:0),bend.set(.085*s,0,1));
      walker.joint(true,s,end.set(.58*s,1.27+s*.58*sin(pole.rotation.z),.31),bend.set(.4*s,-1,-.25));
    }
    // The trapeze descends from the crown. Hands stay on its moving bar.
    const active=smooth(t,57.8,63)*(1-smooth(t,86,90));
    bar.position.y=-2.03-2.82*active;
    suspension.scale.y=-bar.position.y/4.85;
    line.rotation.x=.695*active*sin((t-60)*pi/2);
    const split=active*(.5-.5*cos((t-60)*pi/4));
    beginActor(bar,2);
    flyer.body.position.set(0,-1.056,.11*sin(phase/4));
    for(const s of sides){
      flyer.joint(true,s,end.set(.342*s,0,0),bend.set(s*.6,.1,-1));
      const a=.083+1.39*split;
      flyer.joint(false,s,end.set(s*(.097+.84*sin(a)),-.84*cos(a),0).add(flyer.body.position),bend.set(0,0,1));
    }
    limbs.count=count;
    limbs.instanceMatrix.needsUpdate=true;
    dressed=true;
  };
}

export function* circo(t,g,a){
  const b=workshop(t),shine=yield* hall(t,g,b);
  const props=yield* exhibits(g,b);
  yield;
  const show=yield* troupe(g,b);
  t.finish(g);
  let previous;
  const animate=(time,trigger,elapsed,beat)=>{
    const phase=time?(beat??time*2)%180:8.27;
    props(time,trigger,elapsed);
    if(phase===previous)return;
    shine(phase);show(phase);previous=phase;
  };
  animate(0,null,Infinity,0);
  return animate;
}
