import * as T from 'three';
import {canvasMap} from './taller.js';

// A woven repeat at architectural scale; the small motif is drawn once.
let weave;
export function linen(t){
  if(!weave){
    weave=canvasMap(256,256,(c,w,h)=>{
      c.fillStyle='#eee8d9';c.fillRect(0,0,w,h);
      for(let j=0;j<256;j+=2){
        c.fillStyle=j%8?'#55361d11':'#ffffff45';
        c.fillRect(j,0,1,h);c.fillRect(0,j,w,1);
      }
      c.strokeStyle='#ad865c96';c.lineWidth=2;
      for(const x of [0,128,256])for(const y of [0,128,256]){
        if((x+y)%256)continue;
        c.save();c.translate(x,y);
        for(let k=0;k<4;k++){
          c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,122);c.lineTo(122,0);c.stroke();
          c.beginPath();c.moveTo(0,0);c.bezierCurveTo(35,-40,-10,-40,0,-80);
          c.bezierCurveTo(10,-40,-35,-40,0,0);c.stroke();
          c.beginPath();c.moveTo(0,-16);c.bezierCurveTo(51,-82,64,-23,34,-32);c.stroke();
        }
        c.restore();
      }
    });
    weave.wrapS=weave.wrapT=T.RepeatWrapping;
    weave.anisotropy=2;
  }
  return t.material(0xf2e9cd,weave,{roughness:.95});
}
export function vitral(){
  // Baked projection of the leading and individual panes over the nave floor.
  const map=canvasMap(384,512,(c,w,h)=>{
    c.shadowBlur=13;c.shadowColor='#ffce73';
    const palette=['#ffd161','#d43f25','#30a9c6','#e07624','#415dcc','#ffeea3'];
    for(let j=0;j<12;j++)for(let i=0;i<7;i++){
      c.fillStyle=palette[(i*i+7*j+j*j*3)%6];
      c.fillRect(i*48+24,j*38+26,44,34);
    }
    c.translate(192,190);
    for(let j=0;j<12;j++){
      c.rotate(Math.PI/6);
      c.fillStyle=palette[(j+4)%6];c.strokeStyle='#381b52';c.lineWidth=5;
      c.beginPath();c.ellipse(0,72,19,52,0,0,Math.PI*2);c.fill();c.stroke();
    }
    c.resetTransform();c.globalCompositeOperation='destination-in';
    const edge=c.createRadialGradient(192,244,76,192,244,248);
    edge.addColorStop(0,'#fff');edge.addColorStop(1,'#fff0');c.fillStyle=edge;c.fillRect(0,0,w,h);
  });
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.43});
}
