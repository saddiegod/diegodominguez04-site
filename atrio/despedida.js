import * as T from 'three';
import {canvasMap} from './taller.js';
import {nearestSeat} from './bancas.mjs';
import {hang} from './obras.js';
import {clamp,ease} from './recorrido.mjs';

export function farewell(t,room,rooms,m){
  const {box,put,disc,brass,bronze,trim,material,marble,grain}=t;
  const z=room.start;
  const old=material(0x4a3024,grain),ivory=material(0xf9ebcf,grain);
  const honey=new T.MeshBasicMaterial({color:0xffd795});
  const dark=material(0x674935,marble,{roughness:.26});
  const wood=material(0x754128,grain);
  const plane=(mat,x,y,d,w,h)=>put(new T.PlaneGeometry(w,h),mat,x,y,z-d);
  // Recall one work from every gallery, with the original corridor at the end.
  const memories=[rooms[4].works[0],rooms[0].works[0],rooms[1].works[0],rooms[2].works[0],rooms[3].works.at(-1),room.works[0]];
  for(const s of [-1,1]){
    box(old,4.15*s,5.1,z-8.5,.3,8.4,17);
    box(ivory,4.15*s,5.1,z-23,.3,8.4,12);
    box(ivory,2.9*s,4.6,z-17,2.52,7,.47);
    box(bronze,1.66*s,3.23,z-17,.18,4,.6);
    box(brass,1.53*s,3.23,z-16.7,.04,4,.04);
    box(trim,2.86*s,4.63,z-29,2.6,7,.38);
    box(brass,1.6*s,3.25,z-28.78,.045,4.1,.08);
    for(const y of [1.42,5.88]){
      box(bronze,3.91*s,y,z-8.5,.18,.24,17);
      box(brass,3.8*s,y,z-8.5,.033,.038,17);
    }
    for(let i=0;i<4;i++)t.column(s*3.82,z-1-i*5,1.23,4.62,.22);
  }
  for(const d of [17,29])box(ivory,0,6.42,z-d,3.36,2.62,.44);
  box(dark,0,1.12,z-8.5,8,.22,17);
  box(material(0xfff1d6,marble),0,1.12,z-23.3,8,.22,12.6);
  box(old,0,6.35,z-8.5,8,.21,17);
  box(ivory,0,6.35,z-23,8,.21,12);
  for(let j=0;j<4;j++){
    box(bronze,0,6.11,z-1-j*5,8,.32,.32);
    box(brass,0,5.92,z-1-j*5,8,.035,.34);
  }
  for(let j=0;j<3;j++){
    box(honey,0,6.21,z-3.5-j*5,1.65,.08,2.56);
    put(new T.PlaneGeometry(3,4.3).rotateX(-Math.PI/2),m.sunlight,0,1.25,z-3.5-j*5);
  }
  box(honey,0,6.22,z-25,2.5,.08,5);
  put(new T.PlaneGeometry(5.4,8).rotateX(-Math.PI/2),m.sunlight,0,1.25,z-24);
  put(new T.PlaneGeometry(4.6,2.1).rotateX(-Math.PI/2),m.shade,-1.9,1.245,z-23.6);
  for(const s of [-1,1])box(bronze,-1.9+s*.93,1.49,z-23.6,.17,.52,.56);
  for(let j=-2;j<=2;j++)box(wood,-1.9,1.774,z-23.6+j*.127,2.57,.114,.12);
  const radiance=new T.MeshBasicMaterial({color:0xffedb9});
  plane(radiance,0,3.2,30,4.8,5.4);
  t.finish(room.space);
  const door=new T.Group();
  box(material(0xfff6e1),0,3.2,z-29,3.19,4.16,.26);
  const page=canvasMap(1024,1024,(c,w)=>{
    c.textAlign='center';c.fillStyle='#28190f';
    c.font='italic 112px Georgia';c.fillText('Mi vida',w/2,332);
    c.fillRect(417,411,190,2);
    c.font='42px Georgia';
    c.fillText('Con suerte, cuando abandone',512,540);
    c.fillText('esta vida, me escuchen,',512,606);
    c.font='26px Georgia';c.fillText('D I E G O   D O M Í N G U E Z',512,787);
  });
  plane(new T.MeshBasicMaterial({map:page,transparent:true}),0,3.25,28.85,3.05,3.05);
  t.finish(door);room.space.add(door);
  room.slideLight=f=>{door.position.x=3.38*ease(f)};
  return memories.map((w,j)=>hang(t,{...room,i:0,bay:5,redraw:()=>room.redraw()},
    {...w,side:j%2?1:-1,z:z-3.5-Math.floor(j/2)*5,origin:rooms.find(r=>r.works.includes(w))},j,room.space));
}

export function ending(root,player,seating){
  const bench=root.querySelector('[data-rest]'),poem=root.querySelector('.epitaph');
  const {p,wake,stop}=player;
  const sunset=root.querySelector('.last-view');
  sunset.onclose=wake;
  let selected;
  let sitting=false,read=false,progress=0,place,stage='',seat=0;
  function button(text){
    if(bench.textContent!==text)bench.textContent=text;
    if(bench.hidden!==false)bench.hidden=false;
  }
  function hide(){
    if(bench.hidden&&!stage)return;
    bench.hidden=true;stage='';root.classList.remove('last-room','seated');
  }
  function stand(){
    if(sitting)Object.assign(p,place);
    sitting=false;seat=0;hide();wake();
  }
  bench.onclick=()=>{
    if(stage==='outside'){stop();sunset.showModal();return}
    if(sitting){stand();return}
    if(!selected||!p.grounded)return;
    stop();place={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,jump:p.jump};p.jump=0;sitting=true;
    root.classList.add('seated');wake();
  };
  const finish=poem.querySelector('[data-finish]');
  finish.onclick=()=>{read=true;poem.close();stand()};
  poem.onclose=wake;
  function open(){
    stop();poem.showModal();poem.scrollTop=0;
  }
  function reset(){
    if(sitting)stand();
    p.twilight=false;hide();root.classList.remove('twilight');
  }
  function update(room,d,dt,instant){
    if(p.twilight&&p.z<0)reset();
    if(p.twilight){
      stage='outside';button('Contemplar la última luz');
      return false;
    }
    const final=!!room&&d>=17;
    if(!sitting)selected=nearestSeat(seating,p);
    if(!selected&&!final){hide();return false}
    root.classList.toggle('last-room',final);
    stage='room';
    if(selected)button(sitting?'Levantarse':'Sentarse');
    else if(!bench.hidden)bench.hidden=true;
    if(sitting&&seat<1){
      seat=instant?1:clamp(seat+dt/1.1,0,1);
      const k=ease(seat);
      p.x=place.x+(selected.x-place.x)*k;
      p.z=place.z+(selected.z-place.z)*k;
      p.pitch=place.pitch*(1-k)+(selected.annex==='circo'?.19:.079)*k;
      const a=selected.yaw-place.yaw;
      p.yaw=place.yaw+Math.atan2(Math.sin(a),Math.cos(a))*k;
    }
    if(final&&read){
      progress=instant?1:clamp(progress+dt/2,0,1);room.slideLight(progress);
      if(d>29.22){
        Object.assign(p,{twilight:true,x:0,z:26,yaw:0,pitch:.21});
        root.classList.remove('last-room');root.classList.add('twilight');
        stop();wake();
      }
    }
    return (sitting&&seat<1)||(final&&read&&progress<1);
  }
  return {update,open,reset,get openDoor(){return progress>.96},get seated(){return sitting},get drop(){return ease(seat)*.49-(place?.jump||0)*(sitting?1-ease(seat):0)}};
}
