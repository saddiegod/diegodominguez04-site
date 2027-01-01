import {resolution} from './calidad.mjs';
import {atmosphere} from './aire.js';
import {galleries} from './alas.js';
import {walk} from './paseo.js';
import * as T from 'three';
import {atelier} from './taller.js';
import {palace} from './edificio.js';
import {garden} from './jardin.js';

export async function visit(root){
  const canvas=root.querySelector('canvas');
  const compact=matchMedia('(pointer:coarse)').matches;
  const modest=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4||navigator.connection?.saveData;
  const quality=resolution(compact,modest);
  const renderer=new T.WebGLRenderer({canvas,antialias:!modest&&devicePixelRatio<1.6,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=modest||compact?T.BasicShadowMap:T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene();
  // The scene root is fixed at the origin. Three otherwise walks every
  // previously visited room each frame, even when the door is fully shut.
  scene.matrixWorldAutoUpdate=false;
  const camera=new T.PerspectiveCamera(50,1,.055,110);
  const air=atmosphere(scene,compact||modest);

  const t=await atelier(scene,modest||compact);
  const building=new T.Group();
  scene.add(building);
  const open=palace(building,t);

  const park=new T.Group();
  building.add(park);
  const breeze=garden(t,park);
  const sun=new T.DirectionalLight(0xffe4bb,3.1);
  sun.position.set(-16,27,29);
  sun.target.position.set(0,0,9);scene.add(sun.target);
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(modest?768:compact?1024:2048);
  Object.assign(sun.shadow.camera,{left:-26,right:28,top:25,bottom:-21,near:.3,far:76});
  sun.shadow.normalBias=.025;
  sun.shadow.bias=-.00022;
  const skylight=new T.PointLight(0xffedd4,81,19,1.7);
  skylight.position.set(0,8,-6);
  scene.add(sun,new T.HemisphereLight(0xfff9f3,0xf1d4b7,1.98),skylight);
  renderer.shadowMap.needsUpdate=true;
  let shadowsBaked=false;
  canvas.addEventListener('webglcontextrestored',()=>{
    shadowsBaked=false;
    renderer.shadowMap.needsUpdate=true;
  });
  const hemisphere=scene.children.find(o=>o.isHemisphereLight);
  const daylight=hemisphere.color.clone();
  const dawnFog=scene.fog.color.clone();
  const lantern=new T.PointLight(0xffc375,0,24,1.6);
  lantern.visible=false;lantern.position.set(0,4.2,5.78);scene.add(lantern);
  let sunset=false,night=false;
  const wing=galleries(root,t,scene,camera,building,skylight,renderer);
  const wake=walk(root,(p,eye,time,entrance,moving)=>{
    if(!shadowsBaked&&p.z> -7){
      renderer.shadowMap.needsUpdate=true;
      shadowsBaked=true;
    }
    const blue=!!p.night&&!p.twilight&&p.z>=0;
    if(!!p.twilight!==sunset||blue!==night){
      night=blue;
      lantern.visible=night;
      lantern.intensity=night?106:0;
      building.userData.windows.emissive.setHex(night?0xffb759:0x293736);
      sun.intensity=night?.79:3.1;
      hemisphere.intensity=night?.71:1.98;
      scene.fog.color.copy(night?new T.Color(0x172b5b):dawnFog);
      sunset=!!p.twilight;
      sun.color.setHex(night?0x92b4ff:sunset?0xff9d4c:0xffe4bb);
      hemisphere.color.copy(night?new T.Color(0x4868cb):sunset?new T.Color(0xbf8b84):daylight);
      scene.backgroundIntensity=night?.084:sunset?.5:1;
      sun.position.set(...(sunset?[-24,8,26]:[-16,27,29]));
      renderer.shadowMap.needsUpdate=true;
    }
    const interior=building.userData.interior;
    interior.visible=p.z<=0||entrance>0;
    if(building.visible&&interior.visible)building.userData.relief(time);
    air(p,time,night);
    breeze(time,p,entrance);
    if(quality.sample(performance.now(),moving||wing.performing))resize();
    camera.position.set(p.x,eye,p.z);
    camera.rotation.set(p.pitch,p.yaw,0,'YXZ');
    for(const child of scene.children)if(child.visible)child.updateMatrixWorld();
    renderer.render(scene,camera);
  },open,wing);
  function resize(){
    const w=root.clientWidth,h=root.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;
    camera.fov=58+35*Math.max(0,1-camera.aspect);
    camera.updateProjectionMatrix();
    const ratio=quality.scale*Math.min(devicePixelRatio,1.6,Math.sqrt((compact?680000:1450000)/(w*h)));
    if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
      renderer.setDrawingBufferSize(w,h,ratio);

    wake();
  }
  addEventListener('resize',resize);
  return resize;
}
