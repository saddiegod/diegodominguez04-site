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
export function exhibits(t,group,theme){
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
  let dx,yaw;
  function station(side){
    dx=side*3;yaw=-side*.44;
    put(face(2.54,2.54).rotateX(-pi/2),shadow,0,.014,0);
  }
  function put(geo,m,x=0,y=0,z=0){
    t.put(geo.translate(x,y,z),m,dx,0,-6,0,yaw);
  }
  function moving(geo,m,x,y,z,animate){
    const mesh=new T.Mesh(geo,m);
    mesh.position.set(x,y,z).applyAxisAngle(point(0,1,0),yaw).add(point(dx,0,-6));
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
  function home(){
    station(-1);
    pedestal(.68,.85,mahogany);
    const honey=material(0xda892b),cream=material(0xffcf75),chestnut=material(0xa45b24);
    // A sitting retriever in front of a brass perch.
    put(ring(.84,.026),gold,0,1.68,-.39);
    put(wire([[-.76,1.29,-.39],[-.8,.95,-.39],[-.65,.67,-.39]],.032),gold);
    put(wire([[.76,1.29,-.39],[.8,.95,-.39],[.65,.67,-.39]],.032),gold);
    put(wire([[.22,.81,-.32],[.64,.76,-.21],[.67,.755,.22],[.43,.737,.48]],.085),honey);
    ball(honey,0,1.14,-.1,.35,.49,.37);
    ball(cream,0,1.23,.133,.265,.38,.163);
    for(const s of [-1,1]){
      ball(honey,.265*s,.876,-.122,.196,.206,.258);
      ball(honey,.163*s,1.013,.206,.114,.326,.125);
      ball(cream,.163*s,.758,.28,.13,.079,.176);
      for(const j of [-1,0,1])ball(cream,.163*s+j*.06,.745,.409,.044,.052,.052);
      for(let j=0;j<4;j++)ball(cream,s*(.22-j*.05),1.37-j*.061,.22,.068,.154,.055,s*.44);
    }
    put(round(.266,.096,.256),teal,0,1.46,0);
    ball(gold,0,1.407,.282,.055,.061,.013);
    ball(honey,0,1.692,.073,.331,.307,.313);
    for(const s of [-1,1]){
      ball(chestnut,.314*s,1.616,.101,.123,.244,.157,.19*s);
      ball(ebony,.136*s,1.735,.361,.043,.046,.024);
      ball(light,.136*s-.01,1.749,.382,.012);
      ball(cream,.151*s,1.804,.312,.069,.024,.049,-s*.29);
    }
    ball(ebony,0,1.516,.381,.135,.094,.105);
    ball(red,0,1.452,.456,.068,.084,.039);
    for(const s of [-1,1])ball(cream,.068*s,1.591,.388,.135,.099,.128);
    ball(ebony,0,1.646,.5,.089,.061,.063);
    for(const s of [-1,1]){
      const plumage=s===1?teal:cream;
      ball(plumage,.47*s,2.468,-.385,.103,.148,.119,-s*.33);
      ball(plumage,.43*s,2.6,-.361,.091);
      ball(ebony,.403*s,2.621,-.283,.015);
      ball(gold,.35*s,2.58,-.339,.052,.03,.04);
      ball(s===1?blue:honey,.56*s,2.389,-.396,.046,.177,.057,s*.96);
      moving(oval(.073,.119,.034).rotateZ(s*.62),s===1?blue:honey,.5*s,2.466,-.297,
        (mesh,time,id,age)=>{mesh.rotation.x=(id==='hogar'&&age<3?.76:.11)*Math.sin(time*10)});
    }

    station(0);
    // A 1960s console with rounded phosphor glass and a moving scan line.
    for(const s of [-1,1])for(const v of [-1,1]){
      put(round(.045,.68,.07,10).rotateZ(s*.2),mahogany,s*.735,.345,v*.31);
      put(round(.049,.071,.052,10),gold,s*.793,.047,v*.31);
    }
    box(mahogany,0,1.18,0,2.02,1.21,.94);
    box(gold,0,1.18,.471,1.942,1.139,.013);
    box(bronze,0,1.18,.49,1.9,1.097,.024);
    const screen=canvasMap(512,384,(c,w,h)=>{
      const g=c.createRadialGradient(250,175,0,250,175,318);
      g.addColorStop(0,'#a4e1d5');g.addColorStop(1,'#204153');
      c.fillStyle='#100e16';c.fillRect(0,0,w,h);
      c.beginPath();c.roundRect(10,10,w-20,h-20,64);c.clip();
      c.fillStyle=g;c.fillRect(0,0,w,h);
      c.fillStyle='#ffdf9f';c.beginPath();c.arc(161,123,65,0,pi*2);c.fill();
      for(let i=0;i<3;i++){
        c.fillStyle=['#5c8784','#366065','#163247'][i];
        c.beginPath();c.moveTo(0,h);
        for(let j=0;j<=w;j++)c.lineTo(j,202+40*i+29*Math.cos(j*.022+i)+25*Math.cos(j*.014+i*8));
        c.lineTo(w,h);c.fill();
      }
      c.fillStyle='#ffebc443';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);
      c.strokeStyle='#ffffe788';c.lineWidth=9;c.beginPath();c.arc(92,86,48,3.26,4.82);c.stroke();
    });
    const phosphor=new T.MeshBasicMaterial({map:screen});
    put(face(1.37,1.019),phosphor,-.218,1.18,.507);
    moving(face(1.274,.012),new T.MeshBasicMaterial({color:0xffffef,transparent:true,opacity:.33}),
      -.218,1.2,.514,(mesh,time,id,age)=>{
        const active=id==='antesala-de-mi-muerte'&&age<3;
        mesh.position.y=1.18+.421*Math.sin(time*(active?12:1.12));
        phosphor.color.setScalar(active?1.15:.77);
      });
    for(const y of [1.531,1.25]){
      put(round(.12,.079,.12).rotateX(pi/2),gold,.691,y,.529);
      put(round(.099,.059,.093).rotateX(pi/2),ebony,.691,y,.574);
      put(block(.014,.152,.012).rotateZ(y*7),ivory,.691,y,.605);
    }
    for(let j=0;j<9;j++)box(ebony,.697,.72+j*.043,.51,.35,.018,.012);
    ball(bronze,0,1.79,0,.22,.105,.18);
    for(const s of [-1,1]){
      put(wire([[0,1.79,0],[.58*s,2.51,0]],.012),gold);
      ball(gold,.58*s,2.51,0,.032);
    }

    station(1);
    pedestal(1.18,.747);
    box(gold,0,1.44,-.086,.042,.57,.042);
    box(mahogany,0,1.242,0,1.36,.106,.234);
    box(ivory,0,1.72,0,1.4,.868,.075);
    const letter=canvasMap(560,348,(c,w,h)=>{
      c.fillStyle='#ffedbe';c.fillRect(0,0,w,h);
      c.strokeStyle='#996b3d';c.lineWidth=2;
      for(const d of [7,13])c.strokeRect(d,d,w-2*d,h-2*d);
      c.beginPath();c.moveTo(0,h);c.lineTo(w/2,117);c.lineTo(w,h);c.stroke();
      c.fillStyle='#ecce9a';c.beginPath();c.moveTo(0,0);c.lineTo(w/2,209);c.lineTo(w,0);c.fill();c.stroke();
      c.fillStyle='#ffedbe';c.beginPath();c.moveTo(0,0);c.lineTo(w/2,196);c.lineTo(w,0);c.fill();c.stroke();
    });
    put(face(1.4,.868),material(0xffffff,letter),0,1.72,.039);
    put(round(.133,.034,.13,14).rotateX(pi/2),red,0,1.668,.06);
    put(ring(.102,.007),gold,0,1.668,.08);
    for(let i=0;i<7;i++)put(oval(.014,.032,.009).translate(0,.036,0).rotateZ(i*pi*2/7),gold,0,1.668,.081);
  }

  function saloon(){
    station(-1);
    pedestal(.79,.791,mahogany);
    const cedar=material(0xde8a39);
    const body=new T.Shape();
    body.moveTo(0,.83);
    body.bezierCurveTo(.41,.83,.52,1.094,.317,1.324);
    body.bezierCurveTo(.194,1.494,.424,1.552,.306,1.756);
    body.bezierCurveTo(.227,1.897,-.227,1.897,-.306,1.756);
    body.bezierCurveTo(-.424,1.552,-.194,1.494,-.317,1.324);
    body.bezierCurveTo(-.52,1.094,-.41,.83,0,.83);
    put(cut(body,.18,.021),mahogany,-.21,0,-.136);
    put(cut(body,.014),cedar,-.21,0,.068);
    put(round(.136,.017).rotateX(pi/2),ebony,-.21,1.42,.088);
    for(const r of [.14,.157])put(ring(r,.008),mahogany,-.21,1.42,.098);
    box(mahogany,-.21,2.039,0,.156,.9,.149);
    box(ebony,-.21,2.039,.085,.154,.9,.026);
    box(mahogany,-.21,1.123,.104,.349,.07,.04);
    for(let i=0;i<14;i++)box(gold,-.21,1.63+i*.036+i*i*.002,.099,.156,.008,.008);
    box(mahogany,-.21,2.61,0,.194,.28,.111);
    for(let i=0;i<6;i++){
      box(ivory,-.21+(i-2.5)*.019,1.869,.126,.004,1.479,.004);
      box(gold,-.21+(i%2?-.118:.118),2.53+Math.floor(i/2)*.084,.003,.062,.038,.043);
    }
    // Embroidered sombrero, tilted on the side of the stand.
    const hat=turned([[.001,0],[.437,.01],[.477,.048],[.477,.069],[.208,.054],[.162,.26],[.139,.29],[.001,.29]]);
    put(hat.rotateX(.51),bronze,.41,1.047,.21);
    for(const [r,h] of [[.47,.077],[.384,.06],[.204,.072],[.196,.107]])
      put(ring(r,.012).rotateX(pi/2).translate(0,h,0).rotateX(.51),gold,.41,1.047,.21);

    station(0);
    pedestal(.91,.77,mahogany);
    disc(mahogany,.96,1.158,.15,1.19,8);
    disc(gold,1.031,1.191,.024,1.191,8);
    disc(green,1.048,1.164,.023,1.164,8);
    put(ring(.921,.009).rotateX(pi/2),gold,0,1.062);
    for(const s of [-1,1]){
      // «avariciosos pierden par de sietes,»
      const suit=s===1?'♥':'♦';
      const card=canvasMap(192,264,(c,w,h)=>{
        c.fillStyle='#fff5df';c.fillRect(0,0,w,h);
        c.strokeStyle='#7b3928';c.strokeRect(5,5,w-10,h-10);
        c.fillStyle='#b42228';c.textAlign='center';c.font='bold 44px Georgia';c.fillText('7',26,42);
        c.font='40px serif';c.fillText(suit,27,78);
        for(const x of [59,133])for(const y of [60,149,233])c.fillText(suit,x,y);
        c.fillText(suit,96,99);
      });
      box(gold,s*.26,1.283,-.21,.031,.448,.027);
      const cardFace=material(0xffffff,card,{side:T.DoubleSide});
      moving(face(.513,.705).rotateZ(-s*.164).rotateX(-.238),cardFace,s*.28,1.47,-.065,
        (mesh,time,id,age)=>{
          const f=id==='introduccion-al-poker'?Math.min(1,age/1.48):1;
          mesh.rotation.y=2*pi*f*f*(3-2*f);
          mesh.position.y=1.47+.28*Math.sin(f*pi);
        });
      for(let j=0;j<3;j++)for(let k=0;k<6-j;k++){
        put(round(.099,.029,.099,12),k%3===0?ivory:[blue,red,ebony][j],
          s*(.707-j*.222),1.074+k*.03,.361+j*.059);
      }
    }
    moving(round(.097,.026,.097,16).rotateX(pi/2),gold,0,1.17,.66,
      (mesh,time,id,age)=>{
        const f=id==='introduccion-al-poker'&&age<1.5?Math.sin(age*pi/1.5):0;
        mesh.position.y=1.17+f*.872;mesh.rotation.y=f*10;
      });

    station(1);
    box(ebony,0,1.03,-.152,1.91,2.06,.724);
    for(const [y,h] of [[.086,.134],[1.002,.102],[1.956,.083],[2.047,.056]]){
      box(mahogany,0,y,-.131,2.004,h,.838);
      box(gold,0,y+.034,.29,1.977,.014,.013);
    }
    box(mahogany,0,1.599,.221,1.786,.594,.039);
    box(gold,0,1.599,.244,1.71,.523,.018);
    box(ebony,0,1.599,.257,1.68,.493,.018);
    for(let i=0;i<3;i++)put(ring(.097,.01),gold,(i-1)*.154,1.63,.284);
    for(const s of [-1,1]){
      put(round(.046,1.056,.065,12),mahogany,.894*s,.536,.543);
      for(const h of [.116,.896,1.095])put(round(.079,.067,.081,16),gold,.894*s,h,.543);
      box(mahogany,.893*s,1.149,.392,.143,.241,.443);
    }
    box(ebony,0,1.07,.344,1.956,.12,.592);
    for(let j=0;j<28;j++){
      const x=(j-13.5)*.058;
      box(ivory,x,1.154,.441,.054,.06,.374);
      if(j%7!==2&&j%7!==6)box(ebony,x+.029,1.205,.364,.043,.056,.209);
    }
    for(const j of [-1,0,1])box(gold,j*.115,.098,.329,.068,.036,.277);
    moving(block(.093,.009,.071),light,0,1.193,.569,(mesh,time,id,age)=>{
      mesh.visible=id==='piano'&&age<2;
      const offset=.55*Math.sin(age*5);
      if(mesh.visible)mesh.position.set(3+offset*Math.cos(.44)-.242,1.193,-5.485+offset*Math.sin(.44));
    });
  }

  function fair(){
    station(-1);
    pedestal(.96,.739,blue);
    for(const s of [-1,1]){
      const y=1.823+s*.225,x=s*.346;
      put(round(.017,y-1),gold,x,(1+y)/2,-.103);
      const shape=new T.Shape();
      shape.moveTo(-.36,.29);
      shape.bezierCurveTo(-.3,-.77,.3,-.77,.36,.29);
      shape.quadraticCurveTo(0,.146,-.36,.29);
      for(const a of [-1,1]){
        const hole=new T.Path();
        hole.absellipse(a*.149,-.012,.104,.052,0,pi*2,false,a*s*.27);
        shape.holes.push(hole);
        put(oval(.119,.023,.021).rotateZ(a*s*.32),gold,x+a*.152,y+.112,.135);
      }
      put(cut(shape,.095,.008),s<0?red:ivory,x,y);
      put(cut(shape,.038,.029),gold,x,y,-.055);
      put(wire([[-.128,-.22,.121],[0,-.226-.084*s,.127],[.128,-.22,.121]],.025),ebony,x,y);
      put(round(.056,.141,.018,4),gold,x,y-.073,.135);
      for(const a of [-1,0,1])ball(s<0?ivory:red,x+.118*a,y+.284,.032,.054,.14,.033,-a*.48);
    }

    station(0);
    disc(mahogany,.195,1.127,.39);
    for(const h of [.034,.36,.442])disc(gold,h,1.154,.046);
    disc(blue,.4,1.133,.05);
    const bulbs=basic(0xffd486);
    for(let j=0;j<24;j++){
      const a=j*pi/12;
      ball(bulbs,Math.sin(a)*1.132,.188,Math.cos(a)*1.132,.043);
    }
    for(let j=0;j<16;j++){
      const a=(j-.5)*pi/8,m=j%2?red:ivory;
      if(j!==15&&j>1)put(new T.CylinderGeometry(.93,1.016,1.182,5,1,true,a,pi/8),m,0,1.038);
      put(new T.CylinderGeometry(.113,1.18,.926,5,1,true,a,pi/8),m,0,2.096);
      ball(m,Math.sin(j*pi/8)*1.042,1.604,Math.cos(j*pi/8)*1.042,.216,.143,.216);
    }
    put(ring(1.18,.027).rotateX(pi/2),gold,0,1.633);
    disc(red,1.041,.791,1.203);
    for(const s of [-1,1]){
      put(round(.042,1.206),gold,s*.509,1.046,.865);
      ball(red,s*.413,1.034,.88,.138,.636,.148,s*.164);
      ball(gold,s*.445,.916,.927,.14,.041,.133);
    }
    // Each half of the miniature curtain draws back independently.
    for(const s of [-1,1]){
      moving(block(.35,1.09,.056),red,s*.174,1.022,1.031,(mesh,time,id,age)=>{
        const f=id==='funcion-de-circo'&&age<3?Math.min(1,age*1.6,(3-age)*1.6):0;
        mesh.scale.x=1-.93*f;
        mesh.position.x=s*(.174+.168*f);
      });
    }
    // Stage in miniature, with twin brass spotlights.
    box(ebony,0,.971,.701,.697,1.068,.079);
    for(const s of [-1,1])ball(light,.227*s,1.343,.74,.064);
    ball(blue,0,.62,.879,.159);
    put(ring(.16,.009),gold,0,.62,.88);
    disc(gold,2.795,.025,.554);
    ball(gold,0,3.081,0,.061);
    put(polygon([[0,0],[.56,-.154],[0,-.255]],.022),red,0,3.039);
    updates.push((time,id,age)=>bulbs.color.setScalar(id==='funcion-de-circo'&&age<3?.75+.25*Math.cos(time*14):.92));

    station(1);
    pedestal(1.14,.83,mahogany);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const n=5+j*2+(s>0?3:0),x=s*(.54-.186*j),z=(j-1)*.299;
      for(let k=0;k<n;k++)put(round(.159,.034,.159,16),k%2?gold:bronze,x,1.164+k*.044,z);
    }
    const token=canvasMap(256,256,c=>{
      c.fillStyle='#fac460';c.fillRect(0,0,256,256);
      c.strokeStyle='#8b511f';c.lineWidth=3;
      for(const r of [111,103]){c.beginPath();c.arc(128,128,r,0,pi*2);c.stroke()}
      c.fillStyle='#8b511f';c.textAlign='center';c.font='italic bold 104px Georgia';c.fillText('dd.',122,159);
      for(let j=0;j<60;j++){
        const a=j*pi/30;c.beginPath();c.arc(128+118*Math.sin(a),128+118*Math.cos(a),2,0,pi*2);c.fill();
      }
    });
    const coin=material(0xffffff,token,{roughness:.39,metalness:.22});
    for(const [g,m] of [[round(.386,.064,.386,48).rotateX(pi/2),gold],
      [new T.CircleGeometry(.373,48).translate(0,0,.034),coin],
      [new T.CircleGeometry(.373,48).rotateY(pi).translate(0,0,-.034),coin]]){
      moving(g,m,0,1.98,0,(mesh,time,id,age)=>{
        const f=id==='dia-de-pago'&&age<2?Math.sin(age*pi/2):0;
        mesh.rotation.y=-.44+.38*Math.sin(time)+f*8;mesh.position.y=1.98+.061*Math.sin(time*2)+f*.24;
      });
    }
  }

  function shrine(){
    station(-1);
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
  if(theme==='hogar')home();
  if(theme==='tenampa')saloon();
  if(theme==='circo')fair();
  if(theme==='temazcal')shrine();
  t.finish(group);
  return (time,id,age=Infinity)=>{
    for(const animate of updates)animate(time,id,age);
  };
}
