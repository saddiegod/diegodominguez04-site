import * as T from 'three';
import {canvasMap} from './taller.js';

// Small clusters of lanceolate leaves give the cypresses a broken silhouette.
// The same crown is instanced with different scales and wind phases.
export function grove(group,clock,compact){
  let seed=6207;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const map=canvasMap(384,1024,(c,w,h)=>{
    c.translate(w/2,h);
    c.fillStyle='#624022';c.fillRect(-13,-590,26,590);
    c.fillStyle='#9b7750';c.fillRect(-10,-580,5,580);
    for(let j=0;j<780;j++){
      const u=rand(),y=-(u*760+120);
      const x=(rand()-.5)*237*Math.pow(Math.sin((.08+u*.86)*Math.PI),.55)*(1-u*.43);
      const light=-x/212+rand()*.35+u*.16;
      c.fillStyle='hsl('+(91+rand()*26)+',31%,'+(18+light*17)+'%)';
      c.beginPath();c.ellipse(x,y,13+rand()*16,45+rand()*48,.42*Math.sign(x),0,Math.PI*2);c.fill();
      for(let k=0;k<26;k++){
        c.fillStyle='hsl('+(72+rand()*35)+',39%,'+(21+light*19+rand()*13)+'%)';
        c.fillRect(x+rand()*52-27,y-rand()*67,2+rand()*4,4+rand()*7);
      }
    }
  });
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.45});
  mat.onBeforeCompile=s=>{
    s.uniforms.gale=clock;
    s.vertexShader='uniform float gale;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=.041*uv.y*uv.y*sin(gale*1.2+instanceMatrix[3].x*.45);`);
  };
  const points=[];
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)points.push([s*(7.15+j*3.94),37+rand()*3,4.4+rand()*4.75]);
    for(let j=0;j<13;j++)points.push([s*(23+rand()*3),35-j*3.75,6.8+rand()*6]);
    for(let j=0;j<6;j++)points.push([s*(10.9+j*2.25),-1-rand()*8,8+rand()*6]);
    points.push([s*10.7,2.2,9.5],[s*12.8,1.6,7.2]);

  }
  const planes=compact?2:3;
  const cypresses=new T.InstancedMesh(new T.PlaneGeometry(1,1,1,7),mat,points.length*planes);
  const tr=new T.Object3D();
  points.forEach(([x,z,h],i)=>{
    tr.position.set(x,h/2-.32,z);tr.scale.set(h*(.265+.062*Math.sin(i*4)),h,1);
    for(let j=0;j<planes;j++){
      tr.rotation.y=i*.7+j*Math.PI/planes;tr.updateMatrix();
      cypresses.setMatrixAt(i*planes+j,tr.matrix);
    }
  });
  cypresses.castShadow=true;group.add(cypresses);
}
