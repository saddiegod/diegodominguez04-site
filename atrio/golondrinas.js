import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Local +Z is the direction of flight. Each wing has two hinged sections.
// A single flock costs three draws, including the forked tails and primaries.
export function swallows(parent){
  const plumage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function paint(g,tint){
    const geom=g.index?g.toNonIndexed():g;
    const attr=geom.attributes.position;
    const colors=new Float32Array(attr.count*3);
    const tone=new T.Color(tint);
    for(let i=0;i<attr.count;i++)tone.toArray(colors,i*3);
    geom.setAttribute('color',new T.BufferAttribute(colors,3));
    geom.deleteAttribute('uv');
    return geom;
  }
  function feather(vertices,tint){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.computeVertexNormals();
    return paint(g,tint);
  }
  const count=6;
  function batch(pieces,n){
    const mesh=new T.InstancedMesh(mergeGeometries(pieces),plumage,n);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingSphere=new T.Sphere(new T.Vector3(-5,7,21),19);
    parent.add(mesh);
    return mesh;
  }
  const navy=0x182636;
  const body=batch([
    paint(new T.SphereGeometry(1,10,7).scale(.067,.061,.186),navy),
    paint(new T.SphereGeometry(1,8,6).scale(.062,.04,.135).translate(0,-.029,.018),0xffe8bc),
    paint(new T.SphereGeometry(.057,8,6).translate(0,.027,.143),navy),
    paint(new T.SphereGeometry(.041,8,5).translate(0,-.008,.159),0xad4f2d),
    paint(new T.ConeGeometry(.025,.067,6).rotateX(Math.PI/2).translate(0,.021,.21),0x332822),
    ...[-1,1].map(s=>feather([-.035*s,.005,-.105,.043*s,.005,-.096,.098*s,.044,-.377],navy))
  ],count);
  const upper=batch([
    feather([0,0,.092,.223,0,.118,.223,0,-.042,0,0,.092,.223,0,-.042,0,0,-.079],0x253e51)
  ],count*2);
  const flight=batch(Array.from({length:6},(_,j)=>{
    const tip=.316-.036*j;
    return feather([0,0,.118-j*.027,tip,0,-.064-j*.024,0,0,.075-j*.027],j%2?navy:0x223244);
  }),count*2);
  const bird=new T.Object3D(),arm=new T.Object3D(),hand=new T.Object3D();
  bird.add(arm);arm.add(hand);hand.position.x=.223;
  return time=>{
    for(let i=0;i<count;i++){
      const phase=time*.38-1.28-i*.144;
      const spread=1+Math.sin(i*2.5)*.105;
      const h=6.88-2.43*Math.cos(phase*2)+Math.sin(phase*3+i)*.51;
      bird.position.set(-5+12*Math.cos(phase)*spread,h,21+11*Math.sin(phase)*spread);
      const dx=-12*Math.sin(phase)*spread,dz=11*Math.cos(phase)*spread;
      const dy=4.86*Math.sin(phase*2)+1.53*Math.cos(phase*3+i);
      bird.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),-.28+.14*Math.cos(phase*2),'YXZ');
      bird.scale.setScalar(.95+.1*Math.sin(i*4));
      bird.updateMatrixWorld();
      body.setMatrixAt(i,bird.matrixWorld);
      const beat=time*(18+i*.34)+i*2.4,stroke=T.MathUtils.smoothstep(Math.sin(time*1.8+i),-.64,.47);
      for(let s=0;s<2;s++){
        arm.rotation.z=(s?Math.PI:0)+(s?-1:1)*(.12+.79*stroke*Math.sin(beat));
        hand.rotation.z=(s?-1:1)*(-.17+stroke*.51*Math.sin(beat-.91));
        arm.updateMatrixWorld();
        upper.setMatrixAt(2*i+s,arm.matrixWorld);
        flight.setMatrixAt(2*i+s,hand.matrixWorld);
      }
    }
    for(const mesh of [body,upper,flight])mesh.instanceMatrix.needsUpdate=true;
  };
}
