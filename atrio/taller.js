import * as T from 'three';
import previews from './miniaturas.json' with {type:'json'};
import {joinCuts} from './lotes.mjs';

export function canvasMap(w,h,draw){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const texture=new T.CanvasTexture(c);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export async function atelier(scene,compact){
  const loader=new T.TextureLoader();
  // The complete set of distant paintings fits on one texture. Load in
  // parallel with the stone and sky so a shortcut never shows a blank frame.
  const sheet=loader.loadAsync('/img/atrio/miniaturas.webp?v='+previews.version).catch(()=>null);
  const [sky,ashlar,grain,paving,marble,turf,pine,grass]=await Promise.all(
    ['alps_field','sandstone_blocks_05','grey_plaster_02','stone_tiles_02','marble_01','rocky_terrain_02','pino','leafy_grass'].map(async name=>{
      const url='/img/atrio/'+name+'.webp';
      const map=await loader.loadAsync(compact?'/img/atrio/movil/'+name+'.webp':url)
        .catch(e=>{if(compact)return loader.loadAsync(url);throw e});
      map.colorSpace=T.SRGBColorSpace;
      map.wrapS=map.wrapT=T.RepeatWrapping;
      map.anisotropy=compact?1:2;
      return map;
    }));
  const atlas=await sheet;
  if(atlas){
    atlas.colorSpace=T.SRGBColorSpace;
    atlas.anisotropy=compact?1:2;
  }
  sky.mapping=T.EquirectangularReflectionMapping;
  scene.background=sky;
  scene.backgroundRotation.y=.65;
  scene.fog=new T.FogExp2(0xe4dac4,.009);
  // On small screens, reserve specular lighting for polished or metallic surfaces.
  function material(color,map=null,options={}){
    const matte=compact&&options.metalness==null&&options.roughness==null;
    const Surface=matte?T.MeshLambertMaterial:T.MeshStandardMaterial;
    return new Surface({color,map,...options});
  }
  const stone=material(0xffefda,ashlar);
  const trim=material(0xffefd4,grain);
  const plaster=material(0xffefda);
  const bronze=material(0x55412d);
  const brass=material(0xd7a252,null,{roughness:.36,metalness:.18});
  const green=material(0x23493e);
  const base=material(0x897561,grain);
  // Map each cut in metres before placing it. Group all fixed cuts by material.
  // Each builder owns the unfinished cuts it leaves between animation frames.
  function fork(){
    const batches=new Map();
    function put(shape,m,x,y,z,scale=0,yaw=0){
      const g=shape;
      if(scale&&m.map){
        const {position:p,normal:n,uv}=g.attributes;
        for(let i=0;i<p.count;i++){
          const top=Math.abs(n.getY(i))>.7;
          const u=Math.abs(n.getX(i))>.7?p.getZ(i):p.getX(i);
          uv.setXY(i,(u+x)/scale,(top?p.getZ(i)+z:p.getY(i)+y)/scale);
        }
      }
      if(yaw)g.rotateY(yaw);
      if(x||y||z)g.translate(x,y,z);
      if(!batches.has(m))batches.set(m,[]);
      batches.get(m).push(g);
    }
    function box(m,x,y,z,w,h,d,scale=3,yaw=0){
      put(new T.BoxGeometry(w,h,d),m,x,y,z,scale,yaw);
    }
    function disc(m,x,y,z,r,h,top=r,n=compact?(r<.08?10:r<.55?18:32):(r<.08?16:40)){
      put(new T.CylinderGeometry(top,r,h,n),m,x,y,z,3);
    }
    function finish(target=scene){
      for(const [m,cuts] of batches){
        const mesh=new T.Mesh(cuts.length===1?cuts[0]:joinCuts(cuts),m);
        mesh.castShadow=mesh.receiveShadow=!m.isMeshBasicMaterial;
        // Baked cuts are fixed relative to their parent (including door hinges).
        mesh.matrixAutoUpdate=false;
        target.add(mesh);
      }
      batches.clear();
    }
    function label(text,x,y,z,width,height,color='#352716'){
      const map=canvasMap(1536,160,(ctx,w,h)=>{
        ctx.fillStyle=color;ctx.font='500 104px Georgia,serif';
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(text,w/2,h/2,w-12);
      });
      const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
      put(new T.PlaneGeometry(width,height),ink,x,y,z);
    }
    // A masonry arch is cut into individual wedge-shaped voussoirs.
    function arch(x,y,z,r,depth,band,m=trim,count=17){
      for(let i=0;i<count;i++){
        const key=i===(count-1)/2;
        const a=i*Math.PI/count+.002,b=(i+1)*Math.PI/count-.002;
        const u=r+band+(key?.085:0);
        const block=new T.Shape();
        block.moveTo(r*Math.cos(a),r*Math.sin(a));
        for(const [s,t] of [[u,a],[u,b],[r,b]])block.lineTo(s*Math.cos(t),s*Math.sin(t));
        block.closePath();
        put(new T.ExtrudeGeometry(block,{depth:depth+(key?.06:0),bevelEnabled:false}),m,x,y,z-depth/2,2);
      }
    }
    function column(x,z,foot,h,r){
      const cap=foot+h;
      box(trim,x,foot+.13,z,3*r,.26,3*r);
      disc(base,x,foot+.28,z,1.43*r,.06);
      disc(trim,x,foot+.39,z,1.45*r,.17,r*1.12);
      disc(trim,x,foot+.52,z,1.19*r,.09);
      disc(trim,x,foot+h/2,z,r,h-1,.84*r,compact?20:32);
      disc(trim,x,cap-.52,z,r,.09);
      disc(trim,x,cap-.36,z,r,.24,r*1.38);
      disc(base,x,cap-.225,z,r*1.35,.045);
      box(trim,x,cap-.1,z,3*r,.2,3*r);
    }
    return {fork,compact,atlas,box,put,disc,finish,material,stone,trim,plaster,bronze,brass,green,base,
      label,arch,column,grain,paving,marble,turf,pine,grass,sky};
  }
  return fork();
}
