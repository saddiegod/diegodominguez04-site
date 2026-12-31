import * as T from 'three';
import {canvasMap} from './taller.js';

const pi=Math.PI;
export function palace(scene,t){
  const {box,put,disc,material,stone,trim,plaster,bronze,brass,green,base,
    label,arch,column,grain,marble}=t;
  const doors=[];
  const copper=material(0x697672,grain);

  const honey=material(0x6a4121,grain);
  // Distant hills continue behind the two bronze window grilles.
  const view=canvasMap(768,1024,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#b9d6df');sky.addColorStop(.69,'#fff9db');sky.addColorStop(1,'#ecd9b0');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    ['#c1c4ba','#9ea8a0','#7e8d7a','#5f6751'].forEach((color,i)=>{
      c.fillStyle=color;c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x++){
        const line=595+i*105+63*Math.sin(i+3*x/w)+29*Math.cos(i+10*x/w)+11*Math.sin(x*.038+i);
        c.lineTo(x,line+Math.sin(x*12)*Math.cos(x*3)*i*6);
      }
      c.lineTo(w,h);c.fill();
    });
  });
  const vista=new T.MeshBasicMaterial({map:view});
  const windowPane=material(0x49616a,null,{roughness:.2,emissive:0x293736});
  const luminous=new T.MeshBasicMaterial({color:0xfff3cb});
  // The portico sits 1.20 m above the approach. Eight shallow stone steps.
  box(stone,0,.48,-4.65,19,1.26,16.7);
  box(trim,0,1.13,-4.65,19.3,.14,16.85);
  for(let i=0;i<8;i++){
    const y=(i+1)*.15,z=6.86-i*.42;
    box(trim,0,y/2,z,10.9,y,.43);
    box(base,0,y-.057,z+.21,10.9,.045,.025);
    box(trim,0,y-.02,z+.227,10.95,.04,.052);
  }
  for(const sign of [-1,1]){
    for(let i=0;i<4;i++){
      const z=6.65-i*.84,y=.96+i*.3;
      box(stone,sign*5.72,y/2,z,.66,y,.84);
      box(trim,sign*5.72,y,z,.8,.13,.89);
    }
    // Wings, recessed front windows and pilasters.
    box(stone,sign*5.5,5.17,-.28,7.4,7.94,.56);
    box(stone,sign*9,5.18,-6.51,.54,8,12.52);
    for(const x of [4.96,8.85]){
      box(trim,sign*x,5.02,.14,.64,7.64,.34);
      for(const y of [1.56,2,7.92,8.21])box(trim,sign*x,y,.2,.87,.2,.55);
    }
    const x=sign*6.92;
    box(base,x,4.43,.035,2.68,4.74,.09);
    box(windowPane,x,4.43,.096,2.18,4.41,.05);
    for(let j=-2;j<=2;j++)box(bronze,x+j*.54,4.43,.16,.054,4.42,.11);
    for(let j=0;j<=6;j++)box(bronze,x,2.24+j*.73,.16,2.19,.047,.11);
    for(const s of [-1,1])box(trim,x+s*1.23,4.46,.16,.26,4.76,.25);
    for(const y of [2.03,6.85])box(trim,x,y,.19,2.97,.2,.43);
    for(const y of [1.36,7.99,8.92])box(trim,sign*5.52,y,.1,7.4,.2,.32);
    box(stone,sign*5.32,5.08,1.65,1.02,7.76,3.34);
    for(const y of [1.48,2,5.69,8.84])box(trim,sign*5.32,y,1.71,1.18,.24,3.52);
  }
  box(stone,0,7.44,-.28,3.6,3.42,.56);
  box(base,0,5.86,.03,3.92,.21,.43);
  box(trim,0,6.04,.05,4.26,.17,.54);
  // The two leaves pivot about their outside stiles, independently of the stone.
  for(const s of [-1,1]){
    const hinge=new T.Group();
    hinge.position.set(s*1.8,1.2,0);
    scene.add(hinge);doors.push(hinge);
    function cut(m,u,y,w,h,d){
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);
      mesh.position.set(-s*u,y,0);
      mesh.castShadow=mesh.receiveShadow=true;
      hinge.add(mesh);
    }
    cut(honey,.9,2.27,1.8,4.54,.16);
    for(const y of [.82,2.27,3.72]){
      cut(bronze,.9,y,1.51,1.31,.22);
      cut(brass,.9,y,1.4,1.2,.245);
      cut(green,.9,y,1.35,1.15,.255);
      cut(honey,.9,y,1.15,.96,.29);
    }
    cut(brass,1.63,1.43,.067,.88,.48);
  }
  for(const x of [-4.8,-1.6,1.6,4.8])column(x,2.92,1.2,4.47,.328);
  for(const x of [-3.2,0,3.2]){
    arch(x,5.67,2.92,1.34,.63,.34);
    arch(x,5.67,3.26,1.68,.09,.083,trim);
    // Spandrels bridge the curve to the horizontal entablature.
    const wall=new T.Shape();
    wall.moveTo(-1.6,2.06);wall.lineTo(-1.6,0);
    wall.lineTo(-1.34,0);wall.absarc(0,0,1.34,pi,0,true);
    wall.lineTo(1.6,0);wall.lineTo(1.6,2.06);wall.closePath();
    put(new T.ExtrudeGeometry(wall,{depth:.38,bevelEnabled:false}),stone,x,5.67,2.74,3);
  }
  box(stone,0,8.29,1.54,11.75,1.28,3.63);
  box(trim,0,8.25,3.39,10.44,.86,.14);
  label('M U S E O   D I E G O   D O M Í N G U E Z',0,8.26,3.468,9.44,.56);
  for(let i=-16;i<=16;i++)box(trim,i*.35,8.81,3.41,.17,.19,.24);
  for(const [y,w,d,h] of [[7.61,11.94,3.82,.17],[7.76,12.1,3.94,.12],[8.95,12.18,4,.19],[9.16,12.46,4.14,.23]]){
    box(trim,0,y,1.56,w,h,d);
    const depth=13.83+d-3.6;
    for(const sign of [-1,1]){
      box(trim,sign*(w+6.4)/2,y,-6.54,.6,h,depth);
      box(trim,0,y,-6.54+sign*(depth-.54)/2,w+6,h,.54);
    }
  }
  // Interior back wall, deep central portal and two tall windows.
  box(stone,0,5.2,-12.88,18.2,8,.55);
  for(const s of [-1,1]){
    const x=s*5.64;
    box(base,x,4.79,-12.52,3.66,6.7,.14);
    put(new T.PlaneGeometry(3.22,6.06).scale(s,1,1),vista,x,4.86,-12.38);
    vista.side=T.DoubleSide;
    box(trim,x,1.79,-12.26,3.95,.14,.5);
    // Oak benches sit below the sills.
    for(let i=0;i<5;i++)box(honey,x,1.73,-10.94+i*.11,3.2,.09,.1);
    for(const end of [-1,1])box(bronze,x+end*1.2,1.46,-10.72,.12,.46,.52);
    for(let i=-2;i<=2;i++)box(bronze,x+.8*i,4.86,-12.33,.065,6.04,.09);
    for(let i=0;i<=6;i++)box(bronze,x,1.86+i,-12.31,3.29,.05,.11);
    for(const z of [-2.6,-6.5,-10.4]){
      box(trim,s*8.6,5.23,z,.42,7.96,.64);
      box(green,s*8.68,4.51,z+1.89,.16,5.76,2.92);
    }
    for(const y of [1.47,2.31,7.73,8.22])box(trim,s*8.54,y,-6.54,.35,.19,12);
  }
  box(green,0,3.71,-12.43,4.34,5,.31);
  put(new T.CircleGeometry(2.17,48),green,0,6.21,-12.25);
  arch(0,6.21,-12.24,2.17,.46,.36);
  for(const s of [-1,1]){
    column(s*2.36,-12.15,1.2,5.01,.31);
    box(brass,s*1.68,3.55,-12.22,.045,4.7,.06);
  }
  box(brass,0,5.9,-12.22,3.4,.05,.06);
  label('COLECCIÓN PERMANENTE',0,5.29,-12.127,3.18,.37,'#ffedb6');
  for(const side of [-1,1])put(new T.TorusGeometry(.11,.018,8,24),brass,side*.24,2.72,-12.095);
  // Recessed panels and gilded borders of the inner doors.
  for(const side of [-1,1]){
    const mid=side*.823;
    for(const y of [2.81,3.64,4.47]){
      box(bronze,mid,y,-12.243,1.45,.72,.07);
      box(green,mid,y,-12.212,1.36,.63,.055);
    }
    box(brass,side*.101,2.78,-12.11,.038,.68,.06);
    box(bronze,side*.026,3.62,-12.203,.052,4.58,.13);
  }
  // Annular roof leaves an actual light well. Drum and dome share a centre.
  for(let i=0;i<17;i++){
    const a=i*pi/16;
    const spoke=new T.BoxGeometry(2.09,.027,.04).translate(1.045,0,0).rotateZ(a);
    put(spoke,brass,0,6.21,-12.21);
  }
  put(new T.TorusGeometry(.87,.053,6,48,pi),brass,0,6.21,-12.19);
  for(const side of [-1,1]){
    for(const x of [1.98,1.82])box(bronze,side*x,3.6,-12.2,.08,4.78,.1);
    for(const y of [1.65,2.35,5.73])box(brass,side*.82,y,-12.18,1.55,.04,.06);
  }
  const zc=-6.45;
  const roof=new T.Shape();
  roof.moveTo(-9.3,-6.56);roof.lineTo(9.3,-6.56);roof.lineTo(9.3,6.56);roof.lineTo(-9.3,6.56);
  const opening=new T.Path();opening.absarc(0,0,5.13,0,2*pi,true);roof.holes.push(opening);
  put(new T.ExtrudeGeometry(roof,{depth:.36,bevelEnabled:false,curveSegments:48}).rotateX(-pi/2),plaster,0,8.92,zc,3);
  function ring(r,h,y,m){
    const g=new T.LatheGeometry([[r-.18,-h/2],[r,-h/2],[r,h/2],[r-.18,h/2],[r-.18,-h/2]].map(([x,y])=>new T.Vector2(x,y)),80);
    put(g,m,0,y,zc,3);
  }
  ring(5.36,1.18,9.75,stone);
  for(const y of [8.86,9.36,10.23])ring(5.55,.19,y,trim);
  ring(5.61,.09,10.36,bronze);
  for(const [r,h,y,m] of [[5.27,.15,8.7,brass],[5.48,.16,8.56,trim],[5.34,.09,9.94,brass]])ring(r,h,y,m);
  for(let i=0;i<72;i++){
    const a=i*pi/36;
    box(trim,5.1*Math.sin(a),9.55,zc+5.1*Math.cos(a),.21,.78,.21,2,a);
  }
  const steps=24;
  for(let i=0;i<steps;i++){
    const a=(i+.5)*pi*2/steps;
    const rib=new T.TorusGeometry(5.27,.062,6,32,pi*.5);
    rib.scale(1,.79,1);
    const innerRib=new T.TorusGeometry(5.13,.055,5,24,1.305);
    put(innerRib.scale(1,.79,1),brass,0,10.38,zc,0,a);
    put(rib,brass,0,10.38,zc,0,a);
    box(trim,5.35*Math.sin(a),9.74,zc+5.35*Math.cos(a),.43,.8,.28,2,a);
    if(i%3===1)column(5.67*Math.sin(a),zc+5.67*Math.cos(a),1.2,7.63,.42);
  }
  const dome=new T.SphereGeometry(5.26,72,24,0,2*pi,.26,pi/2-.26).scale(1,.79,1);
  put(dome,copper,0,10.38,zc,3);
  const inner=dome.clone().scale(.986,.986,.986);
  plaster.side=T.DoubleSide;
  const vault=material(0x9eac9d,null,{side:T.DoubleSide});
  put(inner,vault,0,10.38,zc,3);
  for(const a of [.33,.65,1.015,1.32]){
    const r=5.12*Math.sin(a);
    const hoop=new T.TorusGeometry(r,.04,6,80).rotateX(pi/2);
    put(hoop,brass,0,10.38+4.04*Math.cos(a),zc);
  }
  ring(1.49,.19,14.41,brass);
  disc(luminous,0,14.52,zc,1.38,.04);
  disc(bronze,0,14.61,zc,1.48,.17,1.06);
  disc(brass,0,14.98,zc,.125,.79,.023);
  put(new T.SphereGeometry(.16,12,10),brass,0,15.36,zc);
  const tile=material(0xfff3de,marble,{roughness:.38});
  box(tile,0,1.21,zc,17.84,.032,12.79,4);
  const inlay=canvasMap(1024,1024,(c,w)=>{
    c.translate(w/2,w/2);
    for(const [r,width,color] of [[487,40,'#204b42'],[453,6,'#915922'],[504,5,'#d2a052'],[411,3,'#806543'],[236,9,'#735832']]){
      c.beginPath();c.arc(0,0,r,0,2*pi);c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    for(let i=0;i<16;i++){
      c.rotate(pi/8);
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(0,0);c.lineTo(s*43,114);c.lineTo(0,i%2?382:264);
        c.fillStyle=s<0?'#285143':'#ae7733';c.fill();
      }
    }
  });
  put(new T.PlaneGeometry(9.8,9.8).rotateX(-pi/2),material(0xffffff,inlay,{alphaTest:.45}),0,1.232,zc);
  // Soft light from the high windows falls across the marble.
  const light=canvasMap(512,512,(c,w,h)=>{
    const falloff=c.createLinearGradient(0,0,0,h);
    falloff.addColorStop(0,'#fff1b373');falloff.addColorStop(1,'#ffecaa05');
    c.fillStyle=falloff;
    for(let x=0;x<4;x++)for(let y=0;y<6;y++)c.fillRect(128*x,85*y,119,77);
  });
  const patch=new T.MeshBasicMaterial({map:light,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  for(const x of [-5.64,5.64]){
    const g=new T.PlaneGeometry(3.15,7.9).rotateX(-pi/2);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+p.getZ(i)*.41);
    put(g,patch,x+1.62,1.241,-8.46);
  }
  return openness=>doors.forEach((door,i)=>door.rotation.y=(i?-1:1)*openness*1.55);
}
