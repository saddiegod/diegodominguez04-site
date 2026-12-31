import * as T from 'three';
import {pavilion,posts,pool} from './terreno.mjs';
import {canvasMap} from './taller.js';

const pi=Math.PI;
const lathe=(points,segments=24)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),segments);
const hoop=(r,w)=>new T.TorusGeometry(r,w,8,72).rotateX(pi/2);

export function belvedere(t){
  const {box,disc,put,trim,stone,green,brass,bronze,material}=t;
  const {x,z,r}=pavilion;
  disc(material(0xfff3dd,t.marble),x,.007,z,r+.58,.027);
  for(const d of [r+.47,r-.54,r-.66,1.65])put(hoop(d,.032),d===r-.54?green:brass,x,.023,z);
  for(const p of posts)t.column(p.x,p.z,.035,4.18,.233);
  for(const [m,y,w] of [[trim,4.21,.24],[stone,4.41,.19],[brass,4.61,.077]])
    put(hoop(r,w),m,x,y,z);
  for(let i=0;i<8;i++){
    const g=new T.TorusGeometry(r,.065,7,40,pi).scale(1,.58,1);
    put(g,i%2?green:brass,x,4.53,z,0,i*pi/8);
  }
  for(const a of [.33,.67,1.11])put(hoop(r*Math.cos(a),.046),green,x,4.53+r*.58*Math.sin(a),z);
  disc(bronze,x,6.87,z,.29,.21,.17);
  put(new T.SphereGeometry(.24,16,12),brass,x,7.16,z);
  // «piano» names the Giuoco Piano. White faces the portico.
  put(lathe([[.58,0],[.58,.13],[.44,.18],[.36,.23],[.14,.53],[.13,.79],[.54,.93],[.58,1.02]]),green,x,.033,z);
  disc(brass,x,.27,z,.36,.045);
  box(bronze,x,1.08,z,1.5,.11,1.5);
  box(brass,x,1.145,z,1.46,.027,1.46);
  const ebony=material(0x21251f),ivory=material(0xffe5b3);
  const board=canvasMap(512,512,c=>{
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.fillStyle=(i+j)%2?'#593320':'#f9deb2';
      c.fillRect(i*64,j*64,64,64);
    }
  });
  put(new T.PlaneGeometry(1.39,1.39).rotateX(-pi/2),material(0xffffff,board),x,1.16,z);
  const files=['r.bqk.nr','pppp.ppp','..n.....','..b.p...','..B.P...','.....N..','PPPP.PPP','RNBQK..R'];
  for(const [row,line] of files.entries())for(const [col,c] of [...line].entries()){
    if(c==='.')continue;
    const code=c.toLowerCase(),m=c===code?ebony:ivory;
    const a=x+(col-3.5)*1.39/8,b=z+(row-3.5)*1.39/8;
    const h={p:.105,k:.204,r:.121,b:.158,q:.185,n:.139}[code];
    put(lathe([[.062,0],[.064,.018],[.045,.03],[.024,h*.69],[.042,h*.77],[.041,h*.84],[.024,h*.86]],12),m,a,1.161,b);
    const y=1.16+h;
    if(code==='r')disc(m,a,y,b,.048,.045,.048,10);
    else if(code==='n'){
      put(new T.BoxGeometry(.061,.082,.093).rotateX(.36),m,a,y,b,0,c==='N'?0:pi);
      box(m,a,y+.054,b,.047,.031,.041);
    }else{
      put(new T.SphereGeometry(.037,10,7).scale(1,code==='b'?1.42:1,1),m,a,y,b);
      if(code==='k'){
        box(m,a,y+.068,b,.013,.081,.013);
        box(m,a,y+.076,b,.053,.013,.013);
      }
    }
  }
}

export function fountain(t){
  const {put,disc,bronze,brass,stone,trim,green,material}=t;
  const {x,z,r}=pool;
  disc(stone,x,.22,z,r,.48,r,80);
  disc(green,x,.475,z,r-.16,.06,r-.16,80);
  put(hoop(r-.123,.165),trim,x,.53,z);
  put(hoop(r,.029),brass,x,.33,z);
  // A reflected piece of the panorama is sampled per pixel. No second camera
  // or render target on mobile. Cross waves and concentric rings move separately.
  const seconds={value:0};
  const water=new T.ShaderMaterial({
    uniforms:{sky:{value:t.sky},seconds},
    vertexShader:`varying vec3 pos;
      void main(){ pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.); }`,
    fragmentShader:`uniform float seconds;
      uniform sampler2D sky;
      varying vec3 pos;
      void main(){
        vec2 p=pos.xz-vec2(-13.,20.);
        float d=length(p);
        vec2 slope=vec2(sin(p.x*14.+p.y*5.+seconds*2.),sin(p.y*21.-p.x*7.-seconds*2.7))*.045
          +p/(d+.01)*sin(27.*d-4.*seconds)*.065;
        vec3 n=normalize(vec3(slope.x,1.,slope.y));
        vec3 eye=normalize(pos-cameraPosition);
        vec3 ref=reflect(eye,n);
        vec2 st=vec2(.5+atan(ref.z,ref.x)/6.283185+.103, .5+asin(ref.y)/3.14159);
        vec3 light=texture2D(sky,st).rgb;
        vec3 bed=mix(vec3(.018,.11,.12),vec3(.06,.36,.32),.5+.5*cos(46.*d-2.*seconds+p.x*5.));
        vec3 color=mix(bed,light,.21+.62*pow(1.-abs(eye.y),3.));
        float glint=pow(max(dot(ref,normalize(vec3(-.51,.72,.56))),0.),340.);
        gl_FragColor=vec4(color+glint*1.85,1.);
        #include <colorspace_fragment>
      }`
  });
  put(new T.CircleGeometry(r-.26,80).rotateX(-pi/2),water,x,.537,z);
  put(lathe([[.9,0],[.89,.2],[.52,.35],[.39,.66],[.66,.75],[.46,.91],[.42,1.29],[1.16,1.58],[1.2,1.69],[.52,1.69]],40),trim,x,.53,z);
  put(hoop(1.18,.045),brass,x,2.215,z);
  disc(bronze,x,2.28,z,.44,.28,.36);
  const aqua=new T.MeshBasicMaterial({color:0xd3f7ff,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    const path=Array.from({length:18},(_,j)=>{
      const u=j/17;
      return new T.Vector3(.92+1.48*u,2.21+.8*u-2.49*u*u,0);
    });
    put(new T.TubeGeometry(new T.CatmullRomCurve3(path),20,.017,5),aqua,x,0,z,0,a);
    const X=x+2.4*Math.cos(a),Z=z-2.4*Math.sin(a);
    for(const d of [.14,.23,.33])put(hoop(d,.008),aqua,X,.555,Z);
  }
  // A small armillary sphere above the cascade.
  for(const a of [-.83,0,1.16])put(new T.TorusGeometry(.84,.027,7,48).rotateX(a),brass,x,3.26,z,0,a);
  put(new T.SphereGeometry(.29,24,16),brass,x,3.26,z);
  disc(bronze,x,3.26,z,.031,1.93);
  const petal=material(0xffcfcd);
  for(let j=0;j<6;j++){
    const a=j*.205+.73;
    const X=x+(j%2?3.05:2.8)*Math.cos(a),Z=z+(j%2?3.05:2.8)*Math.sin(a);
    disc(green,X,.56,Z,.26,.018,.26,18);
    if(j%2)continue;
    for(let i=0;i<12;i++){
      const g=new T.SphereGeometry(1,7,5).scale(.054,.032,.143).rotateX(i%2?-.78:-.24).translate(0,.088,.095);
      put(g,petal,X,.57,Z,0,i*pi/6);
    }
    disc(brass,X,.64,Z,.071,.073);
  }
  return time=>seconds.value=time;
}
