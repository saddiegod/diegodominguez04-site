import * as T from 'three';
import {canvasMap} from './taller.js';
import {centre,radius} from './vapor-plano.mjs';
const pi=Math.PI, H=6.72, arch=1.62, spring=2.03;
const width=y=>y<spring?arch:Math.sqrt(Math.max(0,arch*arch-(y-spring)**2));
const span=y=>radius*Math.sqrt(Math.max(.00001,1-((Math.max(0,y-1.04))/(H-1.04))**2));
function mural(){
  return canvasMap(2048,640,(c,w,h)=>{
    let seed=184;
    const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
    const red=c.createLinearGradient(0,0,0,h);
    red.addColorStop(0,'#ff7350');red.addColorStop(.43,'#ee4836');red.addColorStop(1,'#a3242c');
    c.fillStyle=red;c.fillRect(0,0,w,h);
    const line=(color,size,points)=>{
      c.strokeStyle=color;c.lineWidth=size;
      c.beginPath();c.moveTo(...points[0]);for(const q of points.slice(1))c.bezierCurveTo(...q);
      c.stroke();
    };
    const ellipse=(x,y,a,b,theta,col)=>{
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,theta,0,2*pi);c.fill();
    };
    const shades=['#19275b','#32a7c1','#fdf3c5','#d75528','#fca827'];
    // A mosaic of two wings. The colours remain part of the stucco as the shell curves.
    for(const x of [0,512,1024,1536,2048]){
      c.save();c.translate(x,0);
      for(const sign of [1,-1]){
        c.save();c.scale(sign,1);
        const wing=[[2,61],[72,42,212,8,238,85],[282,207,139,144,147,210],[151,268,238,218,214,313],[193,394,91,387,103,251],[106,178,40,221,2,61]];
        c.lineJoin='round';c.lineCap='round';
        line('#111e4d',32,wing);c.fillStyle='#233b80';c.fill();line('#47c4d2',18,wing);line('#fff4bc',4,wing);
        for(let j=0;j<4;j++)ellipse(149,100,72-j*15,43-j*9,-.16,shades[j+1]);
        for(let j=0;j<4;j++)ellipse(165,291,36-j*8,52-j*12,.4,shades[j+1]);
        for(let j=0;j<8;j++)ellipse(42+10*j,101+j*9,5,8,-.7,'#fff8cf');
        line('#ffd665',7,[[251,152],[205,208,256,235,255,294]]);
        c.restore();
      }
      ellipse(0,123,15,92,0,'#19b9cc');ellipse(0,67,24,28,0,'#ffd676');
      for(let j=0;j<4;j++)ellipse(0,109+j*21,8,7,0,'#174d71');
      c.restore();
    }
    // Pale joints, individually shaded tesserae and a volcanic stone base.
    for(let y=0;y<h;y+=6)for(let x=y%12?-2:0;x<w;x+=5){
      c.fillStyle=rnd()<.5?'#fff3b72d':'#4608192b';
      c.fillRect(x,y,4+rnd(),5);
      c.fillStyle='#470f171c';c.fillRect(x,y,5,1);c.fillRect(x,y,1,6);
    }
    c.fillStyle='#582d24';c.fillRect(0,h-96,w,96);
    for(let j=0;j<3;j++)for(let x=-40*j;x<w;x+=42+rnd()*12){
      const y=h-95+j*33;
      c.fillStyle='hsl('+(8+12*rnd())+' 33% '+(31+19*rnd())+'%)';
      c.beginPath();c.roundRect(x,y+1,40+rnd()*6,30,4+rnd()*6);c.fill();
    }
    for(let j=0;j<45000;j++){
      c.fillStyle=rnd()<.5?'#3d030645':'#ffe4a237';c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,rnd()*3);
    }
    line('#eca755',4,[[0,537],[300,525,660,551,1024,537],[1350,525,1730,551,2048,537]]);
  });
}
function shell(shrink,compact){
  const vertices=[],uv=[],index=[];
  // Retain exact rows at the arch spring, crown and dome apex in both meshes.
  const [base,curve,cap,n]=compact?[6,11,15,38]:[14,18,28,72];
  const rows=base+curve+cap;
  // Each horizontal ring stops exactly on the arched opening. No invisible walls.
  for(let s of [-1,1]){
    const offset=vertices.length/3;
    for(let j=0;j<=rows;j++){
      const y=j<=base?spring*j/base
        :j<=base+curve?spring+arch*Math.sin((j-base)*pi/(2*curve))
        :spring+arch+(H-spring-arch)*Math.sin((j-base-curve)*pi/(2*cap));
      const r=span(y),limit=Math.asin(width(y)/r);
      for(let i=0;i<=n;i++){
        const a=s*(limit+(pi-limit)*i/n),R=r*(1-shrink);
        vertices.push(R*Math.sin(a),y*(1-shrink),centre+R*Math.cos(a));
        uv.push(.5+a/(2*pi),y/H);
        if(i<n&&j<rows){
          const k=offset+j*(n+1)+i,k2=k+n+1;
          if((s>0)!==!!shrink)index.push(k,k+1,k2,k+1,k2+1,k2);
          else index.push(k,k2,k+1,k+1,k2,k2+1);
        }
      }
    }
  }
  const model=new T.BufferGeometry();
  model.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  model.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  model.setIndex(index);model.computeVertexNormals();return model;
}
function lining(){
  return canvasMap(1536,512,(c,w,h)=>{
    const shade=c.createLinearGradient(0,0,0,h);
    for(const [at,col] of [[0,'#08203c'],[.4,'#193043'],[.8,'#61312d'],[1,'#291b25']])shade.addColorStop(at,col);
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    c.strokeStyle='#0a071a9e';c.lineWidth=2;
    for(let j=0;j<21;j++)for(let k=-1;k<32;k++){
      const x=k*48+(j%2)*24;
      c.strokeRect(x,j*25,48,25);c.fillStyle='rgba(198,118,41,'+(.09+.07*Math.sin(k*349+j*128))+')';
      c.fillRect(x+2,j*25+1,44,22);
    }
    for(let j=0;j<672;j++){
      const x=j*271.373%w,y=(j*j*57.97)%334;
      c.fillStyle=j%7?'#fbd791':'#fffbce';c.beginPath();c.arc(x,y,1+j%3*.55,0,2*pi);c.fill();
    }
    for(let j=0;j<48;j++){
      c.strokeStyle='#d79d5a';c.beginPath();c.moveTo(j*32,418);c.lineTo(j*32+16,437);c.lineTo(j*32,456);
      c.lineTo(j*32-16,437);c.closePath();c.stroke();
    }
  });
}
export function dome(t,g){
  const clay=t.material(0xffffff,t.baked.mural||mural(),{roughness:.85,emissive:0x310703});
  const inner=new T.MeshBasicMaterial({map:t.baked.lining||lining()});
  g.add(new T.Mesh(shell(0,t.compact),clay),new T.Mesh(shell(.031,t.compact),inner));
  for(const [i,color] of [0x64212d,0xeba427,0xf6e0b8,0x229fa9,0x1a427d,0xe95032].entries()){
    const stones=[];
    const p=(x,y)=>new T.Vector3(x,y,centre+Math.sqrt(span(y)**2-x*x)+(i===0?-.055:.052));
    const rr=arch+(i-1)*.093;
    for(let j=0;j<9;j++)stones.push(p(-rr,spring*j/9));
    for(let j=0;j<=28;j++)stones.push(p(-rr*Math.cos(pi*j/28),spring+rr*Math.sin(pi*j/28)));
    for(let j=8;j>=0;j--)stones.push(p(rr,spring*j/9));
    const band=new T.TubeGeometry(new T.CatmullRomCurve3(stones),t.compact?36:56,i===0?.176:.065,t.compact?6:9);
    t.put(band,t.material(color,t.grain,{roughness:.36}),0,0,0,.74);
  }
}
