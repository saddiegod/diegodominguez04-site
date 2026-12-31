import * as T from 'three';


export function garden(t){
  const {put,box,material,turf,grain,paving}=t;
  let seed=721;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const path=material(0xf2debe,paving);
  const rock=material(0x9c8c7c,grain);

  const earth=material(0xfef4df,turf);
  box(earth,0,-.18,0,106,.3,106,6);
  box(path,0,-.02,19.9,10.9,.04,26,4);
  for(const s of [-1,1]){
    box(rock,5.59*s,.025,19.9,.26,.07,26);
    for(let i=0;i<52;i++){
      const r=.3+random()*1.5;
      const x=s*(6.5+random()*6),z=4+random()*23;
      put(new T.DodecahedronGeometry(r,0).scale(1.3,.74,1).rotateZ(random()*.7),rock,x,-.26,z,2,random()*6);
    }
  }
  // Crossed silhouettes baked from the high-poly model keep the distant forest
  // below 200 triangles. Only the nearby trunks need a solid profile.
  const foliage=new T.MeshLambertMaterial({map:t.pine,side:T.DoubleSide,alphaTest:.36});
  function pine(x,z,h){
    for(const a of [0,Math.PI/2]){
      const g=new T.PlaneGeometry(h*900/1536,h);
      if(random()>.5)g.scale(-1,1,1);
      put(g,foliage,x,h*.47,z,0,a+random()*.28);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<19;i++)pine(s*(11+random()*8),i*2.2-17,9+random()*12);
    pine(s*8.3,13,14);
    pine(s*8.4,6,10);
  }
  for(let i=0;i<8;i++)pine((random()-.5)*32,31+random()*8,10+random()*9);
}
