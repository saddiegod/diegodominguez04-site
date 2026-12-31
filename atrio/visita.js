import {approach,exterior,rotunda} from './recorrido.mjs';
import * as T from 'three';
import {atelier} from './taller.js';
import {palace} from './edificio.js';
import {garden} from './jardin.js';

export async function visit(root){
  const canvas=root.querySelector('canvas');
  const button=root.querySelector('[data-cross]');
  const back=root.querySelector('[data-out]');
  const caption=root.querySelector('.paso p');
  const help=root.querySelector('.paso small');
  const renderer=new T.WebGLRenderer({canvas,antialias:devicePixelRatio<1.6,powerPreference:'low-power'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(50,1,.055,110);
  const compact=matchMedia('(pointer:coarse)').matches;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const t=await atelier(scene);
  const open=palace(scene,t);
  garden(t);
  t.finish();
  const sun=new T.DirectionalLight(0xffe4bb,3.1);
  sun.position.set(-12,18,14);
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(compact?1024:2048);
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:16,bottom:-15,near:.3,far:55});
  sun.shadow.normalBias=.025;
  sun.shadow.bias=-.00022;
  const skylight=new T.PointLight(0xffedd4,81,19,1.7);
  skylight.position.set(0,8,-6);
  scene.add(sun,new T.HemisphereLight(0xfff9f3,0xf1d4b7,1.98),skylight);
  const clamp=T.MathUtils.clamp;
  const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
  let z=exterior,yaw=0,pitch=0,inside=false,animation=0,travel=0;
  function draw(){
    const {x,eye,tilt,angle,fov,door}=approach(z,camera.aspect);
    camera.position.set(x,eye,z);
    camera.rotation.set(tilt+pitch,angle+yaw,0,'YXZ');
    camera.fov=fov;
    camera.updateProjectionMatrix();
    open(door);
    renderer.render(scene,camera);
    if(inside!==(z<-.6)){
      inside=!inside;back.hidden=!inside;
      caption.textContent=inside?'La rotonda':'Museo Diego Domínguez';
      button.innerHTML=inside?'Explorar las salas <span>→</span>':'Entrar al museo <span>→</span>';
      help.textContent=inside?'Arrastra para mirar hacia la cúpula':'Arrastra para mirar';
    }
  }
  function resize(){
    const w=root.clientWidth,h=root.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt((compact?780000:1550000)/(w*h))));
    renderer.setSize(w,h,false);
    draw();
  }
  renderer.shadowMap.needsUpdate=true;
  addEventListener('resize',resize);
  function stop(){
    cancelAnimationFrame(animation);travel=0;
  }
  function go(end){
    if(travel===end)return;
    stop();
    travel=end;
    const start=z,startYaw=yaw%(2*Math.PI),startPitch=pitch;
    const duration=reduced.matches?0:Math.abs(end-start)*255;
    let time;
    function frame(now){
      time??=now;
      const f=duration?smooth(now-time,0,duration):1;
      z=start+(end-start)*f;
      yaw=startYaw*(1-f);pitch=startPitch*(1-f);
      draw();
      if(f<1)animation=requestAnimationFrame(frame);
      else travel=0;
    }
    animation=requestAnimationFrame(frame);
  }
  button.onclick=()=>{
    if(travel)return;
    if(inside)location.hash='sala';
    else go(rotunda);
  };
  back.onclick=()=>go(exterior);
  root.querySelector('[data-edition]').addEventListener('click',stop);
  let touch;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    touch={x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onpointermove=e=>{
    if(!touch||!e.isPrimary)return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    if(Math.hypot(dx,dy)<5)return;
    stop();
    yaw=touch.yaw+dx*.004;
    pitch=clamp(touch.pitch+dy*.0035,-1.17,1.35);
    draw();
  };
  canvas.onpointerup=e=>{
    if(!touch||!e.isPrimary)return;
    if(!inside&&Math.hypot(touch.x-e.clientX,touch.y-e.clientY)<5)go(rotunda);
    touch=null;
  };
  canvas.onpointercancel=()=>touch=null;
  addEventListener('keydown',e=>{
    if(canvas.parentElement.hidden||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(!['arrowup','arrowdown','arrowleft','arrowright','w','s','a','d','home'].includes(key))return;
    e.preventDefault();stop();
    if(key==='home')return go(exterior);
    if(['arrowleft','a','arrowright','d'].includes(key))yaw+=['a','arrowleft'].includes(key)?.06:-.06;
    else z=clamp(z+(['w','arrowup'].includes(key)?-.34:.34),-7,exterior);
    draw();
  });
  return resize;
}
