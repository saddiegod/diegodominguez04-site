import * as T from 'three';
import {canvasMap} from './taller.js';

const pi=Math.PI;
export function souvenirs(t){
  const {put,box,brass,bronze,material,green}=t;
  // The two aces and the apple on the east bench come from «laberinto».
  for(const s of [-1,1]){
    const face=canvasMap(192,280,c=>{
      c.fillStyle='#fffae7';c.fillRect(0,0,192,280);
      c.fillStyle=s<0?'#10151c':'#a01b17';
      for(let i=0;i<2;i++){
        c.font='44px Georgia';c.fillText('A',10,40);c.translate(192,280);c.rotate(pi);
      }
      c.font='132px serif';c.textAlign='center';c.fillText(s<0?'♠':'♥',96,185);
    });
    put(new T.PlaneGeometry(.17,.25).rotateX(-pi/2),material(0xffffff,face),12.35+s*.064,.558+s*.002,9.61,0,-s*.23);
  }
  const red=material(0xc52510);
  for(const s of [-1,1])put(new T.SphereGeometry(.09,15,12).scale(.92,.98,1),red,12.72+s*.032,.643,9.56);
  put(new T.CylinderGeometry(.009,.006,.09,6).rotateZ(.25),bronze,12.715,.73,9.56);
  put(new T.SphereGeometry(1,9,6).scale(.053,.009,.021).rotateZ(.38),green,12.661,.776,9.56);
  // Enamel clock above the gerberas, stopped at 11:11.
  const clock=canvasMap(512,512,c=>{
    c.fillStyle='#fff0cb';c.fillRect(0,0,512,512);c.translate(256,256);
    c.fillStyle='#412719';c.font='39px Georgia';c.textAlign='center';c.textBaseline='middle';
    for(let j=0;j<60;j++){
      if(j%5===0)c.fillText(j/5||12,198*Math.sin(j*pi/30),-198*Math.cos(j*pi/30));
      c.save();c.rotate(j*pi/30);c.fillRect(-2,-240,4,j%5?9:17);c.restore();
    }
    for(const [a,w,h] of [[(11+11/60)*pi/6,15,111],[11*pi/30,8,163]]){
      c.save();c.rotate(a);c.fillRect(-w/2,-h,w,h+25);c.restore();
    }
    c.fillStyle='#a8833c';c.fillRect(-11,-11,22,22);
  });
  t.disc(green,6.6,1.34,27,.061,2.05);
  t.disc(brass,6.6,2.57,27,.075,.36,.016,10);
  put(new T.CylinderGeometry(.53,.53,.145,48).rotateZ(pi/2),bronze,6.6,2,27);
  const enamel=material(0xffffff,clock);
  for(const s of [-1,1]){
    put(new T.CircleGeometry(.49,48),enamel,6.6+s*.074,2,27,0,s*pi/2);
    put(new T.TorusGeometry(.504,.034,8,48),brass,6.6+s*.075,2,27,0,s*pi/2);
  }
}

export function rotunda(t,scene){
  const {put,box,brass,bronze}=t;
  const text=canvasMap(768,768,c=>{
    c.textAlign='center';c.fillStyle='#ffe6ab';
    c.strokeStyle='#cb9b55';c.lineWidth=5;c.strokeRect(12,12,744,744);
    c.font='italic 78px Georgia, serif';
    ['La poesía es el','lienzo que habla,','y el lienzo es la','poesía en silencio.'].forEach((line,i)=>c.fillText(line,384,220+i*106,694));
    c.font='36px Georgia';c.fillText('A B S U R D O',384,659);
  });
  put(new T.PlaneGeometry(2.43,2.43),new T.MeshBasicMaterial({map:text,transparent:true}),-8.565,4.1,-4.6,0,pi/2);
  // A bronze relief of Sisyphus at the other end of the rotunda.
  // The pilaster is proud of the wall. Carry the entire medallion in front.
  const x=8.18;
  put(new T.CylinderGeometry(1.48,1.48,.18,56).rotateZ(pi/2),t.green,8.31,3.9,-6.5);
  for(let j=0;j<7;j++){
    const h=.17+j*.15;
    box(brass,x,3.01+h/2,-7.38+j*.29,.16,h,.274);
  }
  for(const r of [1.39,1.47])put(new T.TorusGeometry(r,.024,6,64),brass,x,3.9,-6.5,0,-pi/2);
  const rock=new T.Mesh(new T.IcosahedronGeometry(.34,1),t.material(0xa87944,t.grain,{flatShading:true}));
  scene.add(rock);
  return time=>{
    const phase=time?time*.14%1:.75;
    const f=phase<.78?phase/.78:1-((phase-.78)/.22)**2;
    rock.position.set(8.04,3.54+.9*f+.045*Math.sin(12*pi*f),-7.38+1.74*f);
    rock.rotation.x=5.8*f;
  };
}
