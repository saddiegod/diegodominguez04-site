import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {threshold} from '../atrio/galerias.js';
import {firstGate} from '../atrio/plano.mjs';

test('El muro de la rotonda permanece al retirar el edificio, con paso libre al abrir',t=>{
  const old=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>({fillText(){}})})};
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
  const front=new T.Group(),cuts=[];
  const material=()=>new T.MeshBasicMaterial();
  const kit={material,stone:material(),box(m,x,y,z,w,h,d){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);cuts.push(mesh);
  },put(){},finish(group){group.add(...cuts.splice(0))}};
  const slide=threshold(kit,{i:0,start:firstGate},front,'La rotonda');
  for(const open of [0,1]){
    slide(open);front.updateMatrixWorld();
    for(const depth of [6.99,7.01,12,36])for(const x of [-4,-2.5,0,2.5,4])for(const y of [2.89,3.8,5.7,7.6]){
      const ray=new T.Raycaster(new T.Vector3(x,y,firstGate-depth),new T.Vector3(0,0,1));
      assert.equal(ray.intersectObject(front).length>0,!open||x!==0||y>4.9);
    }
  }
});
