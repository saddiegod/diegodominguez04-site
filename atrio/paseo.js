import {advanceJump,animateDoor,clamp,createDoor,ease,exterior,eyeHeight,frameSeconds,lobby,move,resetJump,runSpeed,takeoff,walkSpeed} from './recorrido.mjs';

import {locationName} from './terreno.mjs';

export function walk(root,render,open,wing){
  const $=s=>root.querySelector(s);
  const canvas=$('canvas'),stick=$('.brujula'),pad=stick.firstElementChild;
  const title=$('.paso p'),hint=$('.paso small'),action=$('[data-cross]');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const keys=new Set();
  const p={x:0,z:exterior,yaw:0,pitch:.245,running:false,moving:false};
  const previous={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,jump:0,drop:0};
  resetJump(p);
  const jump=document.createElement('button');
  jump.type='button';
  jump.dataset.jump='';
  jump.setAttribute('aria-label','Saltar');
  jump.setAttribute('aria-keyshortcuts','Space');
  jump.title='Saltar · Espacio';
  jump.innerHTML='<svg width="24" height="19" viewBox="0 0 24 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 16h4m12 0h4M4 12C8-1 16-1 20 12m-5-2 5 2 2-5"/></svg>Saltar';
  stick.after(jump);
  const effect=detail=>document.dispatchEvent(new CustomEvent('museum-effect',{detail}));
  let sprint=false,footfall=0;
  function leap(){
    if(root.classList.contains('seated')||!takeoff(p))return;
    jump.classList.add('airborne');
    effect('jump');wake();
  }
  jump.onpointerdown=e=>{
    if(e.button===0){e.preventDefault();leap()}
  };
  // Keyboard activation and assistive technologies may dispatch only click.
  jump.onclick=e=>{if(!e.detail)leap()};
  const door=createDoor(0);
  let frame=0,idle=0,last=0,drag,joystick,side=0,forward=0,bob=0,steps=0,initial=true,manualPitch=false;
  const paused=()=>$('.paseo').hidden||root.querySelector('dialog[open]');
  const allowed=(x,z)=>wing.allows(x,z)??lobby(x,z,door,p.jump);
  function wake(){
    clearTimeout(idle);
    if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(paused()){stop();return}
    const dt=frameSeconds(last,now);
    last=now;
    const down=(...codes)=>Number(codes.some(key=>keys.has(key)));
    const strafe=side+down('d')-down('a');
    const along=forward+down('w','arrowup')-down('s','arrowdown');
    const turn=down('arrowleft')-down('arrowright');
    p.yaw+=turn*dt*1.75;
    const lift=down('pageup')-down('pagedown');
    p.pitch=clamp(p.pitch+lift*dt,-1.18,1.46);
    const amount=Math.hypot(strafe,along);
    const speed=(sprint||down('shift'))?runSpeed:walkSpeed;
    const stride=speed*dt/Math.max(1,amount);
    const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
    const {x,z}=p;
    // Advance height together with horizontal travel, even on slow frames.
    if(!root.classList.contains('seated')){
      const n=Math.max(1,Math.ceil(dt*60));
      for(let i=0;i<n;i++){
        if(!p.grounded&&advanceJump(p,dt/n,wing.support(p))){
          jump.classList.remove('airborne');
          effect('land');footfall=0;
        }
        if(amount){
          move(p,(strafe*cos-along*sin)*stride/n,(-along*cos-strafe*sin)*stride/n,allowed);
          if(p.grounded&&p.jump>0&&p.jump>wing.support(p)+.001)p.grounded=false;
        }
      }
    }
    const distance=Math.hypot(x-p.x,z-p.z);
    p.running=distance>0&&speed===runSpeed;
    if(distance){
      initial=false;
      if(p.grounded){
        const cadence=p.running?1.96:1.52;
        steps+=distance*Math.PI/cadence;
        footfall+=distance;
        if(footfall>=cadence){footfall%=cadence;effect('step')}
      }
      if(!manualPitch&&!drag&&p.pitch>.09&&p.z>5)p.pitch=Math.max(.09,p.pitch-distance*.011);
    }
    bob=reduced.matches||!p.grounded?0:distance?Math.sin(steps*2)*.019:bob*.5;
    const moving=animateDoor(door,p,dt,reduced.matches);
    open(ease(door.progress));
    const changing=wing.update(p,dt,reduced.matches);
    const name=wing.name||locationName(p);
    if(title.textContent!==name)title.textContent=name;
    root.classList.toggle('walking',!initial);
    const drop=wing.drop;
    p.moving=!p.grounded||p.x!==previous.x||p.z!==previous.z||p.jump!==previous.jump||
      p.yaw!==previous.yaw||p.pitch!==previous.pitch||drop!==previous.drop;
    previous.x=p.x;previous.z=p.z;previous.yaw=p.yaw;previous.pitch=p.pitch;
    previous.jump=p.jump;previous.drop=drop;
    render(p,eyeHeight(p.z)+bob+p.jump-drop,reduced.matches?0:now*.001,door.progress,p.moving);
    if(p.moving||moving||changing||amount||turn||lift||Math.abs(bob)>.001)wake();
    else {
      last=0;
      if(wing.performing&&!reduced.matches)wake();
      else if(!reduced.matches&&(p.z>0||wing.alive))idle=setTimeout(wake,68);
    }
  }
  function release(){
    joystick=null;side=forward=0;
    sprint=false;stick.classList.remove('sprinting');
    pad.style.transform='';
  }
  function stop(){
    keys.clear();release();drag=null;last=0;
    resetJump(p);p.jump=wing.support(p);p.running=p.moving=false;footfall=bob=0;
    jump.classList.remove('airborne');
    clearTimeout(idle);cancelAnimationFrame(frame);frame=0;
  }
  function steer(e){
    const rect=stick.getBoundingClientRect();
    const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    const n=Math.hypot(x,y),limit=rect.width*.32;
    const strength=clamp((n-4)/(limit-4),0,1)/Math.max(1,n);
    side=x*strength;forward=-y*strength;
    // A little hysteresis avoids flicker when the thumb rests at the rim.
    sprint=n>rect.width*(sprint?.42:.52);
    stick.classList.toggle('sprinting',sprint);
    pad.style.transform='translate('+side*limit+'px,'+(-forward*limit)+'px)';
    wake();
  }
  stick.onpointerdown=e=>{
    if(joystick!=null||e.button!==0)return;
    joystick=e.pointerId;stick.setPointerCapture(joystick);steer(e);
  };
  stick.onpointermove=e=>{if(e.pointerId===joystick)steer(e)};
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
    if(e.pointerId===joystick)release();
  };
  // Some touch browsers send no click for a second thumb while the first
  // holds the stick. Accept its release on the same control exactly once.
  for(const control of [action,$('[data-rest]'),$('[data-north]')]){
    let tap,handled=0;
    control.addEventListener('pointerdown',e=>{
      handled=0;
      if(joystick!=null&&e.pointerType==='touch'&&!e.isPrimary)tap=e.pointerId;
    });
    control.addEventListener('pointercancel',()=>{tap=null});
    control.addEventListener('pointerup',e=>{
      if(tap!==e.pointerId)return;
      tap=null;
      if(joystick==null||control.hidden||paused())return;
      const r=control.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
      control.click();
      handled=e.timeStamp;
    });
    control.addEventListener('click',e=>{
      if(handled&&e.isTrusted&&e.detail&&e.timeStamp-handled<500){
        e.stopImmediatePropagation();e.preventDefault();
      }
      handled=0;
    },true);
  }
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:p.yaw,pitch:p.pitch};
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
    drag.moved=true;
    const scale=3/Math.max(470,Math.min(950,canvas.clientWidth));
    p.yaw=drag.yaw+(e.clientX-drag.x)*scale;
    manualPitch=true;
    p.pitch=clamp(drag.pitch+(e.clientY-drag.y)*scale,-1.18,1.46);
    wake();
  };
  canvas.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    if(!drag.moved&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<7)wing.pick(e);
    drag=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
  const controls=['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown','shift','pageup','pagedown'];
  addEventListener('keydown',e=>{
    if(paused()||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    if(key===' '){
      if(e.target.matches?.('button:focus-visible,a:focus-visible')&&e.target!==jump)return;
      e.preventDefault();
      if(!e.repeat)leap();
      return;
    }
    if(key==='e'&&!action.hidden&&!e.repeat)action.click();
    if(!controls.includes(key))return;
    if(root.classList.contains('seated')&&['w','a','s','d','arrowup','arrowdown','shift'].includes(key))return;
    e.preventDefault();keys.add(key);
    if(key!=='shift'&&document.activeElement!==canvas)canvas.focus({preventScroll:true});
    wake();
  });
  addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  addEventListener('blur',stop);
  addEventListener('pagehide',stop);
  addEventListener('pageshow',wake);
  addEventListener('resize',()=>{release();drag=null;last=0;wake()});
  addEventListener('focus',wake);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());
  $('[data-edition]').addEventListener('click',stop);
  $('[data-north]').onclick=()=>{p.yaw=0;p.pitch=.07;wake()};
  hint.textContent=matchMedia('(pointer:coarse)').matches?'Mueve el círculo para caminar. Rebasa el borde para correr. Arrastra para mirar.':'WASD o flechas para caminar · Shift para correr · Espacio para saltar · Arrastra para mirar';
  wing.connect({p,stop,wake,door,started:()=>{initial=false}});
  return wake;
}
