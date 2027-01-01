import * as T from 'three';

// Preserve shared vertices across the cut. A mix of indexed and non-indexed
// shapes is common (for example, an extruded cornice on a cylindrical column).
export function joinCuts(cuts){
  let count=0,faces=0;
  for(const g of cuts){
    count+=g.attributes.position.count;
    faces+=g.index?.count??g.attributes.position.count;
  }
  const mesh=new T.BufferGeometry();
  const indices=count<65535?new Uint16Array(faces):new Uint32Array(faces);
  const attrs=Object.keys(cuts[0].attributes);
  for(const key of attrs){
    const {itemSize,normalized,array}=cuts[0].attributes[key];
    mesh.setAttribute(key,new T.BufferAttribute(new array.constructor(count*itemSize),itemSize,normalized));
  }
  let vertex=0,face=0;
  for(const g of cuts){
    for(const key of attrs){
      const a=g.attributes[key];
      mesh.attributes[key].array.set(a.array,vertex*a.itemSize);
    }
    const src=g.index?.array;
    if(src)for(let i=0;i<src.length;i++)indices[face++]=vertex+src[i];
    else for(let i=0;i<g.attributes.position.count;i++)indices[face++]=vertex+i;
    vertex+=g.attributes.position.count;
  }
  mesh.setIndex(new T.BufferAttribute(indices,1));
  return mesh;
}
