import * as T from 'three';
import {canvasMap} from './taller.js';

// Light and colour are confined to the architecture. The canvases holding
// original paintings have their own unlit materials.
export function motifs(){
  function lit(texture){
    return new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});
  }
  let seed=947;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const heavens=lit(canvasMap(1536,768,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    for(const [pos,tone] of [[0,'#637f9c'],[.5,'#101f43'],[1,'#637f9c']])g.addColorStop(pos,tone);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<1600;i++){
      const x=rnd()*w,y=rnd()*h,l=rnd()**5*2+.35;
      c.fillStyle=i%3?'#fffbe8':'#a9e3ff';c.fillRect(x,y,l,l);
      if(i%41===0){c.fillRect(x-5,y,12,1);c.fillRect(x,y-5,1,12)}
    }
    c.strokeStyle='#e0bf764a';
    for(let r=90;r<1000;r+=120){c.beginPath();c.arc(w/2,h/2,r,0,2*Math.PI);c.stroke()}
  }));
  const glass=lit(canvasMap(512,1024,(c,w,h)=>{
    c.fillStyle='#442b2b';c.fillRect(0,0,w,h);
    for(let j=0;j<16;j++)for(let i=0;i<8;i++){
      c.fillStyle=['#ffe6a1','#eba857','#a53836','#42777f','#fdf7de'][Math.floor(rnd()*5)];
      c.fillRect(64*i+3,64*j+3,58,58);
    }
    c.translate(256,334);
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6);c.beginPath();c.ellipse(0,-97,39,119,0,0,2*Math.PI);
      c.fillStyle=i%2?'#ffd279':'#94342e';c.fill();c.lineWidth=7;c.strokeStyle='#593a28';c.stroke();
    }
    c.beginPath();c.arc(0,0,60,0,2*Math.PI);c.fillStyle='#fff6bc';c.fill();c.stroke();
  }));
  const sky=lit(canvasMap(512,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#b4d3e2');g.addColorStop(1,'#fffae2');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#6b6458';
    for(let x=0;x<w;x+=86)c.fillRect(x,0,4,h);
    for(let y=0;y<h;y+=65)c.fillRect(0,y,w,4);
  }));
  const light=canvasMap(256,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#fff6d36b');g.addColorStop(1,'#fff6d310');
    c.fillStyle=g;
    for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=85)c.fillRect(x,y,60,80);
  });
  const sunlight=new T.MeshBasicMaterial({map:light,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const shade=new T.MeshBasicMaterial({map:canvasMap(128,128,(c,w,h)=>{
    const g=c.createRadialGradient(64,64,0,64,64,63);
    g.addColorStop(0,'#201205aa');g.addColorStop(1,'#20120500');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  }),transparent:true,depthWrite:false});
  const glow=new T.MeshBasicMaterial({color:0xffedb8});
  const pool=new T.MeshBasicMaterial({map:canvasMap(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#ffd89160');g.addColorStop(1,'#ffb95700');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  }),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  return {pool,heavens,glass,sky,sunlight,shade,glow};
}
