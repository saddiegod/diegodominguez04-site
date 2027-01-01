import * as T from 'three';
import {canvasMap} from './taller.js';

const pi=Math.PI;
const point=(...v)=>new T.Vector3(...v);
const oval=(x,y,z)=>new T.SphereGeometry(1,16,10).scale(x,y,z);
const face=(w,h)=>new T.PlaneGeometry(w,h);
const round=(r,h,top=r,n=32)=>new T.CylinderGeometry(top,r,h,n);
const turned=profile=>new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),32);
const ring=(r,w)=>new T.TorusGeometry(r,w,6,40);
const block=(x,y,z)=>new T.BoxGeometry(x,y,z);
const basic=color=>new T.MeshBasicMaterial({color});
const cut=(shape,depth=.04,edge=.008)=>new T.ExtrudeGeometry(shape,{
  depth,bevelThickness:edge,bevelSize:edge,bevelSegments:2,curveSegments:9
});
function polygon(points,depth,edge){
  const outline=new T.Shape(points.map(p=>new T.Vector2(...p)));
  return cut(outline,depth,edge);
}
function wire(points,radius){
  const curve=new T.CatmullRomCurve3(points.map(v=>point(...v)));
  return new T.TubeGeometry(curve,Math.max(4,points.length*3),radius,6);
}

// All three displays are made in the same local frame. Turn the side pieces
// towards the visitor and bake their transforms into the workshop batches.
export function exhibits(t,group){
  const {brass:gold,bronze,green,material}=t;
  const ebony=material(0x191925),ivory=material(0xffeed0),mahogany=material(0x582c1c);
  const red=material(0xb52c2d),blue=material(0x16456b),teal=material(0x167979);
  const light=basic(0xffe6a2);
  const shadow=new T.MeshBasicMaterial({map:canvasMap(96,96,c=>{
    const g=c.createRadialGradient(48,48,12,48,48,48);
    g.addColorStop(0,'rgba(19,8,5,.77)');g.addColorStop(.7,'rgba(19,8,5,.4)');
    g.addColorStop(1,'rgba(19,8,5,0)');c.fillStyle=g;c.fillRect(0,0,96,96);
  }),transparent:true,depthWrite:false});
  const updates=[];
  let dx,yaw,depth;
  function station(side){
    dx=side===-2?-2.8:side*3;yaw=side===-2?.75:-side*.44;depth=side===-2?-9.62:-6;
    put(face(2.54,2.54).rotateX(-pi/2),shadow,0,.014,0);
  }
  function put(geo,m,x=0,y=0,z=0){
    t.put(geo.translate(x,y,z),m,dx,0,depth,0,yaw);
  }
  function moving(geo,m,x,y,z,animate){
    const mesh=new T.Mesh(geo,m);
    mesh.position.set(x,y,z).applyAxisAngle(point(0,1,0),yaw).add(point(dx,0,depth));
    mesh.rotation.y=yaw;
    group.add(mesh);
    updates.push((time,id,age)=>animate(mesh,time,id,age));
  }
  const box=(m,x,y,z,w,h,d)=>put(block(w,h,d),m,x,y,z);
  const disc=(m,y,r,h,top=r,n)=>put(round(r,h,top,n),m,0,y);
  const ball=(m,x,y,z,w,h=w,d=w,tilt=0)=>put(oval(w,h,d).rotateZ(tilt),m,x,y,z);
  function pedestal(h=.96,r=.72,body=green){
    const shape=turned([[r,0],[r,.09],[r*.85,.14],[r*.84,.21],[r*.57,.29],
      [r*.57,h-.27],[r*.67,h-.18],[r*.96,h-.12],[r,h-.06],[r,h]]);
    put(shape,body);
    for(const [y,width] of [[.08,1],[.19,.855],[h-.19,.7],[h-.055,1]])
      disc(gold,y,width*r,.023);
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      box(gold,Math.sin(a)*r*.57,(h+.02)*.5,Math.cos(a)*r*.57,.019,h-.51,.019);
    }
    disc(ebony,h-.004,r*.96,.016);
  }
  function shrine(){
    for(const cat of [-1,-2]){
    station(cat);
    pedestal(.831,.727,ebony);
    put(wire([[.02,1.033,-.206],[.415,.873,-.1],[.547,.92,.297],[.31,1.017,.405],[.277,1.197,.374],[.38,1.232,.373]],.064),ebony);
    ball(ebony,0,1.258,-.101,.301,.439,.36);
    ball(ebony,0,1.555,.086,.207,.494,.222);
    for(const s of [-1,1]){
      ball(ebony,s*.221,1.093,-.058,.16,.211,.233);
      ball(ebony,s*.107,1.199,.216,.096,.352,.089);
      ball(ebony,s*.122,.903,.276,.104,.082,.152);
      for(let j=0;j<2;j++)put(round(.093,.019,.093,14),gold,s*.107,1.028+j*.052,.216);
    }
    for(let i=0;i<5;i++)put(round(.276-i*.013,.045,.259-i*.013),[gold,blue,gold,teal,gold][i],0,1.634+i*.051,.076);
    ball(gold,0,1.62,.346,.057,.089,.025);
    ball(ebony,0,2.04,.062,.291,.279,.252);
    for(const s of [-1,1]){
      put(round(.161,.441,.012,6).rotateZ(-s*.231),ebony,s*.214,2.309,.054);
      put(polygon([[.066*s,0],[.145*s,.229],[-.044*s,0]],.031),gold,.143*s,2.213,.131);
      put(oval(.077,.033,.024).rotateY(s*.33).rotateZ(.216*s),gold,.12*s,2.063,.299);
      ball(teal,.12*s,2.063,.316,.029,.029,.015);
      ball(ebony,.12*s,2.063,.33,.008,.027,.003);
      ball(ebony,.05*s,1.978,.308,.078,.072,.046);
      put(ring(.076,.014),gold,s*.295,2.067,.108);
    }
    ball(gold,0,2.012,.354,.035,.021,.023);
    moving(ring(.368,.015),gold,0,2.315,-.262,(mesh,time,id,age)=>{
      mesh.position.y=2.315+(id==='gato-egipcio'&&age<2?.192*Math.sin(age*pi/2):0);
    });

    }
    station(0);
    const coal=material(0x44393a,t.grain),embers=basic(0xff6021);
    disc(ebony,.119,1.176,.238,1.116,12);
    disc(gold,.244,1.129,.017,1.129,12);
    disc(mahogany,.487,.788,.473,1.083);
    disc(embers,.715,.918,.027);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      put(new T.DodecahedronGeometry(.32).scale(1,.813,1).rotateY(i),coal,.896*Math.sin(a),.627,.896*Math.cos(a));
    }
    for(let i=0;i<16;i++){
      const a=i*2.4,r=.68-i*.035;
      put(new T.IcosahedronGeometry(.292,1).scale(.842,.807,1).rotateY(i),i%3?coal:ebony,r*Math.sin(a),.809+i*.022,r*Math.cos(a));
      if(i%2===0)ball(embers,r*Math.sin(a),1.019+i*.019,r*Math.cos(a),.052,.018,.044);
    }
    const steam=canvasMap(128,128,c=>{
      const g=c.createRadialGradient(64,64,3,64,64,64);
      g.addColorStop(0,'rgba(255,246,232,.55)');g.addColorStop(1,'rgba(255,240,224,0)');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    const count=26,positions=new Float32Array(count*3);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(positions,3));
    const vapor=new T.Points(g,new T.PointsMaterial({size:.895,map:steam,depthWrite:false,transparent:true,opacity:.51}));
    vapor.frustumCulled=false;
    vapor.position.z=-6;group.add(vapor);
    updates.push((time,id,age)=>{
      const surge=id==='temazcal'&&age<3?Math.sin(pi*age/3):0;
      for(let i=0;i<count;i++){
        const f=(time*.23+i*.618)%1;
        positions[i*3]=Math.sin(i*13+f*4)*(.171+.336*f);
        positions[i*3+1]=1+f*(1.817+surge*.732);
        positions[i*3+2]=.23*Math.cos(i*7+f*6.1);
      }
      g.attributes.position.needsUpdate=true;
      vapor.material.opacity=.464+.327*surge;
      embers.color.setRGB(.831+.16*Math.sin(time*3),.145+surge*.3,.017);
    });

    station(1);
    pedestal(.944,.763,blue);
    // Blue faience and gold bands continue around the funerary mask.
    disc(gold,1.075,.517,.271,.379);
    for(let i=0;i<7;i++){
      put(round(.717-i*.052,.079,.665-i*.052,40).scale(1,1,.642),[gold,teal,blue][i%3],0,1.186+i*.078,-.041);
    }
    ball(blue,0,2.103,-.123,.54,.562,.33);
    for(const s of [-1,1]){
      const x=v=>s*v;
      put(polygon([[x(.218),2.517],[x(.528),2.28],[x(.641),1.313],[x(.295),1.222]],.328),blue,0,0,-.19);
      for(let j=0;j<10;j++)put(block(.28+j*.006,.036,.347).rotateZ(s*.12),gold,s*(.474-j*.005),1.309+j*.104,-.02);
      ball(gold,s*.346,1.978,.211,.079,.145,.061);
    }
    ball(gold,0,2.013,.199,.347,.466,.308);
    for(const s of [-1,1]){
      put(oval(.116,.018,.029).rotateZ(-s*.142).rotateY(.356*s),blue,.163*s,2.188,.462);
      put(oval(.124,.047,.029).rotateZ(s*.176).rotateY(.351*s),ebony,.158*s,2.093,.479);
      put(oval(.084,.026,.028).rotateY(.329*s),ivory,.153*s,2.093,.494);
      ball(ebony,.153*s,2.095,.517,.027,.027,.014);
    }
    put(round(.059,.189,.023,6),gold,0,2.016,.521);
    ball(mahogany,0,1.828,.481,.098,.016,.013);
    for(let i=0;i<9;i++)put(round(.074,.05,.072,9),i%2?gold:blue,0,1.221+.05*i,.408);
    for(let i=0;i<4;i++)put(round(.517-i*.021,.045,.501-i*.021).scale(1,1,.848),i%2?gold:blue,0,2.383+i*.045,.003);
    put(wire([[0,2.34,.473],[0,2.59,.458],[0,2.726,.51],[0,2.745,.61]],.044),gold);
    ball(teal,0,2.545,.477,.088,.135,.053);
    ball(red,0,2.706,.557,.033);
  }
  shrine();
  t.finish(group);
  return (time,id,age=Infinity)=>{
    for(const animate of updates)animate(time,id,age);
  };
}
