import {animateDoor,clamp,createDoor,ease,exterior,eyeHeight,lobby,move} from './recorrido.mjs';

import {locationName} from './terreno.mjs';

export function walk(root,render,open,wing){
  const $=s=>root.querySelector(s);
  const canvas=$('canvas'),stick=$('.brujula'),pad=stick.firstElementChild;
  const title=$('.paso p'),hint=$('.paso small'),action=$('[data-cross]');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const keys=new Set();
  const p={x:0,z:exterior,yaw:0,pitch:.245};
  const door=createDoor(0);
  let frame=0,idle=0,last=0,drag,joystick,side=0,forward=0,bob=0,steps=0,initial=true,manualPitch=false;
  const allowed=(x,z)=>wing.allows(x,z)??lobby(x,z,door);
  function wake(){
    clearTimeout(idle);
    if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if($('.paseo').hidden||root.querySelector('dialog[open]'))return;
    const dt=last?clamp((now-last)/1000,0,.12):.016;
    last=now;
    const down=(...codes)=>Number(codes.some(key=>keys.has(key)));
    const strafe=side+down('d')-down('a');
    const along=forward+down('w','arrowup')-down('s','arrowdown');
    const turn=down('arrowleft')-down('arrowright');
    p.yaw+=turn*dt*1.75;
    const lift=down('pageup')-down('pagedown');
    p.pitch=clamp(p.pitch+lift*dt,-1.18,1.46);
    const amount=Math.hypot(strafe,along);
    const stride=(down('shift')?4.9:3.1)*dt/Math.max(1,amount);
    const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
    const {x,z}=p;
    move(p,(strafe*cos-along*sin)*stride,(-along*cos-strafe*sin)*stride,allowed);
    const distance=Math.hypot(x-p.x,z-p.z);
    if(distance){
      initial=false;
      steps+=distance*7;
      if(!manualPitch&&!drag&&p.pitch>.09&&p.z>5)p.pitch=Math.max(.09,p.pitch-distance*.011);
    }
    bob=reduced.matches?0:distance?Math.sin(steps)*.019:bob*.5;
    const moving=animateDoor(door,p,dt,reduced.matches);
    open(ease(door.progress));
    const changing=wing.update(p,dt,reduced.matches);
    const name=wing.name||locationName(p);
    if(title.textContent!==name)title.textContent=name;
    root.classList.toggle('walking',!initial);
    render(p,eyeHeight(p.z)+bob-wing.drop,reduced.matches?0:now*.001);
    if(moving||changing||amount||turn||lift||Math.abs(bob)>.001)wake();
    else {
      last=0;
      if(!reduced.matches&&(p.z>0||wing.alive))idle=setTimeout(wake,68);
    }
  }
  function release(){
    joystick=null;side=forward=0;
    pad.style.transform='';
  }
  function stop(){
    keys.clear();release();drag=null;last=0;
    clearTimeout(idle);cancelAnimationFrame(frame);frame=0;
  }
  function steer(e){
    const rect=stick.getBoundingClientRect();
    const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    const n=Math.hypot(x,y),limit=rect.width*.32;
    const strength=clamp((n-4)/(limit-4),0,1)/Math.max(1,n);
    side=x*strength;forward=-y*strength;
    pad.style.transform='translate('+side*limit+'px,'+(-forward*limit)+'px)';
    wake();
  }
  stick.onpointerdown=e=>{
    if(joystick!=null)return;
    joystick=e.pointerId;stick.setPointerCapture(joystick);steer(e);
  };
  stick.onpointermove=e=>{if(e.pointerId===joystick)steer(e)};
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
    if(e.pointerId===joystick)release();
  };
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:p.yaw,pitch:p.pitch};
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const scale=3/Math.max(470,Math.min(950,canvas.clientWidth));
    p.yaw=drag.yaw+(e.clientX-drag.x)*scale;
    manualPitch=true;
    p.pitch=clamp(drag.pitch+(e.clientY-drag.y)*scale,-1.18,1.46);
    wake();
  };
  canvas.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<7)wing.pick(e);
    drag=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
  const controls=['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown','shift','pageup','pagedown'];
  addEventListener('keydown',e=>{
    if($('.paseo').hidden||root.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key==='e'&&!action.hidden&&!e.repeat)action.click();
    if(!controls.includes(key))return;
    e.preventDefault();keys.add(key);wake();
  });
  addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  addEventListener('blur',stop);
  addEventListener('focus',wake);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());
  $('[data-edition]').addEventListener('click',stop);
  $('[data-north]').onclick=()=>{p.yaw=0;p.pitch=.07;wake()};
  hint.textContent=matchMedia('(pointer:coarse)').matches?'Mueve el círculo para caminar · Arrastra para mirar':'WASD o flechas para caminar · Arrastra para mirar';
  wing.connect({p,stop,wake,door,started:()=>{initial=false}});
  return wake;
}
