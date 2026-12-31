import * as T from 'three';
import {canvasMap} from './taller.js';
import {beds} from './terreno.mjs';

const pi=Math.PI;
// A leafy bouquet painted once for each variety, then planted in crossed pairs.
function bouquet(random,type){
  const map=canvasMap(512,512,c=>{
    const oval=(x,y,rx,ry,angle,paint)=>{
      c.fillStyle=paint;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,pi*2);c.fill();
    };
    for(let j=0;j<47;j++){
      const x=64+random()*384,h=90+random()*214;
      c.strokeStyle=j%2?'#46562b':'#77863f';c.lineWidth=random()*4+2;
      c.beginPath();c.moveTo(x,512);c.lineTo(x,512-h);c.stroke();
      for(let i=0;i<6;i++){
        const y=512-h*random(),s=random()<.5?1:-1;
        oval(x+s*21,y,10+random()*7,35+random()*23,s*random()*1.42,
          ['#22391a','#475d25','#838e46','#687a30','#9da04a'][j%5]);
      }
    }
    for(let j=0;j<8;j++){
      const x=55+random()*402,y=56+random()*255;
      c.beginPath();c.moveTo(x,512);c.quadraticCurveTo(x+(random()-.5)*53,320,x,y);c.lineWidth=5;c.strokeStyle='#5c6425';c.stroke();
      for(let i=0;i<4;i++)oval(x+(i%2?20:-20),y+60+i*34,17,42,i%2?.86:-.86,i%2?'#526725':'#75873e');
      c.save();c.translate(x,y);c.rotate(random()*1.1-.55);
      if(type===1&&j%2===0){
        for(let i=-1;i<=1;i++)oval(i*13,0,15,31,i*.42,['#be323b','#fe5951','#ff8073'][i+1]);
      }else{
        const colors=[['#f0900e','#ffcb1e','#fff17d'],['#ed807a','#ffb9aa','#fff3b9'],['#9f99cf','#d0bcfa','#f4ebff']][type];
        const n=type?13:23;
        c.scale(1,type?.77:.96);
        for(let k=0;k<n;k++){
          c.rotate(2*pi/n);
          oval(0,type?19:29,6+random()*3,type?12:19,0,colors[k%3]);
        }
        oval(0,0,type?9:21,type?9:21,0,type?'#d8871c':'#4e250d');
        if(!type)for(let i=0;i<85;i++){
          const d=random()*19,a=random()*6.28;
          oval(Math.cos(a)*d,Math.sin(a)*d,1.5,1.5,0,'#b47626');
        }
      }
      c.restore();
    }
  });
  return new T.MeshLambertMaterial({map,alphaTest:.42,side:T.DoubleSide});
}

// After batching the positions are world coordinates, but v still measures
// the height above each individual root. One shared breeze passes down the beds.
export function inWind(material,clock,strength){
  material.onBeforeCompile=shader=>{
    shader.uniforms.windTime=clock;
    shader.uniforms.flex={value:strength};
    shader.vertexShader='uniform float windTime, flex;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=windTime*1.65-position.x*.43-position.z*.31;
      float gust=.63*sin(phase)+.26*sin(phase*2.1+position.z)+.11*cos(phase*3.7);
      float sway=uv.y*uv.y*flex;
      transformed.x+=sway*gust;
      transformed.z+=sway*(.34*cos(phase*.63)+.24*gust);`);
  };
}

export function botanics(t,group,random,clock){
  const flowers=[0,1,2].map(i=>bouquet(random,i));
  for(const mat of flowers)inWind(mat,clock,.102);
  for(const b of beds){
    const type=Math.abs(b.x)>10?2:b.z<20?0:1;
    for(let j=0;j<24;j++){
      const h=(type===0?1.18:.81)*(.62+random()*.55);
      const x=b.x+(j%3-1)*.59+(random()-.5)*.24,z=b.z+((j/3|0)-3.5)*b.dz/4;
      const a=random()*pi;
      for(const dir of [a,a+pi/2])t.put(new T.PlaneGeometry(h,h,1,2),flowers[type],x,.42+.48*h,z,0,dir);
    }
  }
  const wingMap=canvasMap(128,128,c=>{
    for(const [x,y,w,h,r] of [[65,43,61,31,-.43],[45,90,43,32,.17]]){
      c.beginPath();c.ellipse(x,y,w,h,r,0,pi*2);c.fillStyle='#2e1c0d';c.fill();
      c.beginPath();c.ellipse(x,y,w-10,h-7,r,0,pi*2);c.fillStyle='#ffad2f';c.fill();
      for(let k=-3;k<4;k++){
        c.beginPath();c.moveTo(4,68);c.lineTo(x+w*.71,y+5*k);
        c.lineWidth=1.8;c.strokeStyle='#5f2f12';c.stroke();
      }
    }
  });
  const silk=new T.MeshBasicMaterial({map:wingMap,side:T.DoubleSide,alphaTest:.45});
  const wings=new T.InstancedMesh(new T.PlaneGeometry(.094,.12).rotateX(-pi/2).translate(.047,0,0),silk,24);
  wings.frustumCulled=false;group.add(wings);
  const fly=new T.Object3D();
  return time=>{
    for(let i=0;i<12;i++){
      const a=time*.88+i*46,b=beds[i%beds.length];
      fly.position.set(b.x+1.61*Math.sin(a),1.75+.36*Math.cos(a*2.7),b.z+2.06*Math.sin(a*.64));
      for(const s of [0,1]){
        fly.rotation.set(.14*Math.sin(a),s*pi+a, .36+.93*Math.sin(a*21),'YXZ');
        fly.updateMatrix();wings.setMatrixAt(i*2+s,fly.matrix);
      }
    }
    wings.instanceMatrix.needsUpdate=true;
  };
}
