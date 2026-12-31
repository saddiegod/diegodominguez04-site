import * as T from 'three';

// Opening limits in metres, leaving space for the columns, lamps and labels.
// The hanging line stays level even as the aspect ratio changes between bays.
const bays=[
  [3.64,2.63,3.48,.158],
  [4.18,2.56,3.52,.116],
  [3.86,2.48,3.44,.124],
  [3.51,2.04,3.38,.102],
  [2.42,3.54,3.94,.188],
  [3.51,2.53,3.38,.147]
];

export function opening(room,[w,h]){
  const [maxWidth,maxHeight,y,rim]=bays[room.i];
  const scale=Math.min(maxWidth/w,maxHeight/h,(room.bay-.78-2*rim)/w);
  return {width:w*scale,height:h*scale,y,rim};
}

// Sweep a stepped profile around the four mitred corners. The first ring
// shares the exact edge of the picture. All bevels face out from there.
export function moulding(t,room,{width,height,rim}){
  const {brass,bronze,green,put,box}=t;
  const lacquer=room.i===2?green:bronze;
  const corners=(offset,z)=>[[-1,-1],[1,-1],[1,1],[-1,1]]
    .map(([x,y])=>[x*(width/2+offset*rim),y*(height/2+offset*rim),z]);
  let inside=corners(0,0);
  function band(material,offset,z){
    const outside=corners(offset,z);
    const points=[];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      points.push(...inside[i],...outside[i],...outside[j],...inside[i],...outside[j],...inside[j]);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(48),2));
    g.computeVertexNormals();
    put(g,material,0,0,0);
    inside=outside;
  }
  band(brass,.16,.025);
  band(brass,.24,.019);
  band(lacquer,.36,.009);
  band(lacquer,.69,.048);
  band(brass,.82,.067);
  band(brass,.93,.067);
  band(bronze,1,.044);
  band(bronze,1,-.046);
  box(bronze,0,0,-.105,width+1.92*rim,height+1.92*rim,.15);
}
