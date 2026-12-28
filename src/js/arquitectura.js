// Local coordinates in each bay: u goes clockwise along the wall, v runs down.
// Materials are baked once per room, using the browser's 2D rasterizer.
function atelier(hall){
  const palette=[
    ['#283933','#829383','#bc925d'],['#16243a','#5a7391','#a4a9ac'],
    ['#39332e','#a18a67','#b58c5c'],['#213c3c','#698579','#ab8c63'],
    ['#35201e','#855246','#c79759']
  ][hall]||['#343331','#a19885','#bc925d'];
  const [shade,lit,metal]=palette;
  let seed=232;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function sheet(size,width,height,paint,pixelsHigh=size){
    const el=document.createElement('canvas');
    el.width=size;el.height=pixelsHigh;
    const c=el.getContext('2d');
    c.scale(size/width,pixelsHigh/height);
    function rect(fill,...args){c.fillStyle=fill;c.fillRect(...args)}
    function ramp(x,y,w,h,...colors){
      const g=c.createLinearGradient(x,y,x+w,y+h);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    function pool(x,y,rx,ry,...colors){
      c.save();c.translate(x,y);c.scale(rx,ry);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));rect(g,-1,-1,2,2);c.restore();
    }
    function grain(strength){
      const d=c.getImageData(0,0,size,pixelsHigh);
      for(let i=0;i<d.data.length;i+=4){
        const n=(rnd()+rnd()-1)*strength;
        for(let j=0;j<3;j++)d.data[i+j]+=n;
      }
      c.putImageData(d,0,0);
    }
    function bands(y,rows,x=0,w=width){
      for(const [h,color] of rows){rect(color,x,y,w,h);y+=h}
    }
    paint({c,rect,ramp,pool,grain,bands});
    return el;
  }
  function wall(){
    return sheet(1024,600,560,({c,rect,ramp,pool,grain,bands})=>{
      rect(shade,0,0,600,560);
      pool(300,267,298,347,lit,lit+'8c',lit+'00');
      pool(300,174,182,140,'#fff0c084','#ffe3aa24','#ffe9bd00');
      rect(ramp(0,0,0,150,'#060701bb','#11090100'),0,0,600,150);
      rect(ramp(0,404,0,150,'#08090700','#050606a6'),0,404,600,156);
      // Cornice, picture rail and timber dado.
      bands(0,[[9,'#181714'],[5,'#a49375'],[8,'#5e5647'],[2,'#d6c6a3'],[6,'#342f29'],[2,metal],[4,'#1d201d']]);
      for(let j=0;j<3;j++){
        const x=12+j*194;
        rect('#0b0b0977',x,487,189,59);rect('#c6af8052',x+1,488,187,57);
        rect('#131713',x+2,489,185,55);rect(shade,x+4,490,181,52);
        rect(ramp(0,490,0,52,'#0009','#0002'),x+4,490,181,52);
      }
      bands(473,[[2,'#e5c18c77'],[3,'#1c1815'],[1,metal],[6,'#100e0bb0']]);
      bands(546,[[2,'#958164'],[6,'#211e19'],[6,'#0c0b09']]);
      // Light from a recessed wall washer.
      pool(300,126,106,21,'#fff2bc44','#fff5ca00');
      for(const x of [0,600])pool(x,295,63,470,'#030401bf','#02040100');
      rect('#171512',240,118,120,8);
      rect(ramp(240,0,120,0,'#503e27',metal,'#ffedbe','#94734b','#493523'),241,118,118,4);
      rect('#fff1ba',242,124,116,2);
      grain(12);
    });
  }
  function floor(){
    return sheet(1024,1024,1024,({c,rect,grain})=>{
      rect('#36251c',0,0,1024,1024);
      // Seamless herringbone; one repeat spans sixteen board widths.
      for(let i=-24;i<40;i++)for(let j=-4;j<=4;j++){
        const x=i*32,y=(i+j*16)*32;
        for(let v=0;v<2;v++){
          if(x>1024||x+288<0||y>1248||y+32<0)continue;
          c.save();c.translate(x+(v?288:0),y-(v?224:0));if(v)c.rotate(Math.PI/2);
          const l=31+rnd()*9;
          rect('hsl('+(25+rnd()*6)+',32%,'+l+'%)',0,0,256,32);
          for(let k=0;k<90;k++)rect(rnd()>.5?'#fdd99110':'#1a0d0417',rnd()*256,rnd()*32,rnd()*90-45,rnd()*1.6);
          rect('#2b1a115c',0,0,256,1.6);rect('#fdd99449',0,1.6,256,1);
          rect('#21140c73',0,0,2,32);c.restore();
        }
      }
      grain(9);
    });
  }
  function ceiling(){
    return sheet(512,600,600,({rect,ramp,grain})=>{
      for(const [inset,color] of [[0,'#786f60'],[14,'#3c3832'],[17,'#b8a584'],[20,'#50493d'],[25,'#897d67'],[31,'#292824'],[37,'#776f61'],[42,'#39332c'],[52,'#a89573'],[55,'#2e302e'],[64,ramp(0,0,0,600,'#ccb996','#fff9df','#cdbb9f')]]){
        rect(color,inset,inset,600-inset*2,600-inset*2);
      }
      for(let j=1;j<6;j++)for(let i=0;i<2;i++)rect('#484138',i?64:62+j*79,i?62+j*79:64,i?472:4,i?4:472);
      grain(6);
    });
  }
  function post(){
    return sheet(512,44,560,({rect,ramp,bands})=>{
      rect(ramp(0,0,44,0,'#191b16','#9f9279','#605946','#3f3a32','#756b55','#22201b'),0,0,44,560);
      rect(ramp(0,0,0,560,'#0b09069c','#fff4d016','#100d09a3'),0,0,44,560);
      for(const j of [5,34,43,49,469,478,537,546])bands(j,[[2,metal],[3,'#201c16']]);
    });
  }
  function frame(w,h){
    const W=w+30,H=h+30;
    return sheet(512,W,H,({rect,ramp,grain,c})=>{
      for(const [j,t] of [[0,'#24190e'],[1,metal],[2,'#f0d79f'],[3,'#785334'],[4,'#342418'],[6,'#6a492a'],[8,metal],[9,'#49331d'],[10,'#291e15'],[12,'#e8c98b'],[13,'#77552d'],[14,'#191411']]){
        rect(t,j,j,W-j*2,H-j*2);
      }
      rect(ramp(0,0,W,H,'#150d054d','#fff7bc28','#130c0766','#fff1be38'),0,0,W,H);
      for(let j=7;j<W-7;j+=4)for(const y of [5,H-6])rect('#efcc84a1',j,y,1.9,1.6);
      grain(24);
    });
  }
  function plate(title,door){
    return sheet(512,320,80,({c,rect,ramp,grain})=>{
      rect(ramp(0,0,320,75,'#8b724d','#e5cd9d','#b99b70'),0,0,320,80);
      rect('#4c412e',3,3,314,74);rect(door?'#2a261f':'#dac59e',4,4,312,72);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=door?'#ffebbc':'#201c16';
      c.font='29px Georgia,serif';c.fillText(title,160,40,294);grain(8);
    },128);
  }
  function portal(){
    return sheet(512,300,400,({c,rect,ramp,pool,grain})=>{
      rect('#131311',0,0,300,400);
      for(let i=0;i<4;i++){
        const d=12+i*23;
        rect(ramp(d,0,300-2*d,0,'#161914','#968366','#25251c'),d,24+i*35,300-2*d,380);
        rect('#151611',d+6,30+i*35,288-2*d,380);
      }
      rect(ramp(0,170,0,140,'#f8ebce','#b8a17d','#423326'),90,158,120,162);
      for(let i=0;i<5;i++)rect('#483c2f',90+29*i,158,4,160);
      for(let i=0;i<5;i++)rect('#483c2f',90,158+31*i,120,3);
      pool(150,215,118,150,'#fff5cf80','#fff4cd00');
      c.beginPath();c.moveTo(0,400);c.lineTo(90,310);c.lineTo(210,310);c.lineTo(300,400);c.fillStyle=ramp(0,310,0,90,'#ae9978','#3e3327');c.fill();
      grain(9);
    });
  }
  const shadow=()=>sheet(256,256,256,({c,rect})=>{
    c.shadowColor='#000';c.shadowBlur=12;c.shadowOffsetY=5;rect('#000',17,17,222,222);
  });
  return {floor,ceiling,wall,post,plate,frame,portal,shadow};
}

// A single perspective projection for walls, art, reflections and picking.
// Use WebGL 1 primitives so the room doesn't need a separate engine.
function galleryEngine(canvas,hall,X,Z){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,source){
   const s=gl.createShader(type);
   gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 uv;
 uniform vec3 corner,axisU,axisV,pose;
 uniform vec4 lens;
 uniform float flip;
 varying highp vec2 coord;
 varying highp vec3 pos;
 void main(){
   pos=corner+axisU*uv.x+axisV*uv.y;
   vec2 delta=pos.xz-pose.xy;
   vec2 forward=vec2(sin(pose.z),-cos(pose.z));
   float d=dot(delta,forward);
   float right=dot(delta,vec2(-forward.y,forward.x));
   gl_Position=vec4(lens.x*right,lens.y*(pos.y*flip-lens.w)+lens.z*d,1.0002*d-2.,d);
   coord=uv;
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 coord;
 varying vec3 pos;
 uniform vec2 size;
 uniform sampler2D surface;
 uniform float kind,flip,exposure;
 void main(){
   vec2 edge=size-abs(pos.xz);
   float wall=min(edge.x,edge.y);
   vec2 uv=coord;
   if(kind==1.)uv=mat2(.7071,.7071,-.7071,.7071)*pos.xz/430.;
   if(kind==2.)uv=(pos.xz+size)/600.;
   vec4 color=texture2D(surface,uv);
   if(kind==1.){
     float band=smoothstep(0.,3.,abs(wall-42.));
     float gold=1.-smoothstep(0.,1.6,abs(wall-49.));
     float falloff=.55+.45*smoothstep(0.,83.,wall);
     float pool=.5+.5*cos((edge.x<edge.y?edge.y:edge.x)*.010472+3.14159);
     color.rgb*=falloff*(.64+.48*pool*exp(-abs(wall-154.)/186.))*(.58+.42*band);
     color.rgb+=vec3(.25,.19,.09)*gold;
     color.a=.81+.14*smoothstep(260.,650.,wall);
   }else if(kind==2.){
     color.rgb*=.55+.45*smoothstep(0.,160.,wall);
   }else if(kind==3.)color.rgb*=.62+.38*smoothstep(0.,125.,max(edge.x,edge.y));
   else if(kind==4.)color.a*=.82;
   if(flip<0.)color.rgb*=.78;
   gl_FragColor=vec4(color.rgb*exposure,color.a);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=Object.fromEntries('corner axisU axisV pose lens flip size kind exposure'.split(' ').map(n=>[n,gl.getUniformLocation(program,n)]));
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
 const uv=gl.getAttribLocation(program,'uv');
 gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
 gl.uniform2f(loc.size,X,Z);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
 const shop=atelier(hall),cache=new Map();
 let frame=0;
 function get(key,make,tile=false){
   let entry=cache.get(key);
   if(!entry){
     const src=make(),id=gl.createTexture();
     gl.bindTexture(gl.TEXTURE_2D,id);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
     const mip=src instanceof HTMLCanvasElement;
     if(mip){gl.generateMipmap(gl.TEXTURE_2D);src.width=0}
     if(anisotropy&&key.startsWith('door'))gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
     for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,tile?gl.REPEAT:gl.CLAMP_TO_EDGE);
     entry={id};cache.set(key,entry);
   }
   entry.frame=frame;
   return entry.id;
 }
 const tiles={};
 for(const name of ['wall','floor','ceiling','portal','shadow','post'])tiles[name]=get(name,shop[name],true);
 function quad(id,o,u,v,kind=0,exposure=1){
   gl.bindTexture(gl.TEXTURE_2D,id);
   gl.uniform3fv(loc.corner,o);gl.uniform3fv(loc.axisU,u);gl.uniform3fv(loc.axisV,v);
   gl.uniform1f(loc.kind,kind);gl.uniform1f(loc.exposure,exposure);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 function bay(s,reflection){
   const {nx,nz}=s;
   const point=(u,y,d)=>[s.x-nz*u-nx*d,y,s.z+nx*u-nz*d];
   const flat=(tex,u,y,d,w,h,kind=0,gain=1)=>quad(tex,point(u,y,d),[-nz*w,0,nx*w],[0,-h,0],kind,gain);
   const reveal=(u,y,d,r,h,gain)=>quad(tiles.post,point(u,y,d),[-nx*r,0,-nz*r],[0,-h,0],0,gain);
   if(s.door){
     flat(tiles.portal,-156,400,-145,312,400);
     for(const sign of [-1,1])reveal(sign*150,390,-146,148,390,.56);
     quad(tiles.floor,point(-150,0,-146),[-nz*300,0,nx*300],[-nx*147,0,-nz*147],0,.58);
     quad(tiles.post,point(-150,390,-146),[-nz*300,0,nx*300],[-nx*147,0,-nz*147],0,.44);
     flat(tiles.post,-300,560,0,150,560,3,.58);flat(tiles.post,150,560,0,150,560,3,.58);
     flat(tiles.post,-154,560,0,308,170,0,.55);
     flat(tiles.post,-174,408,10,348,19);
     for(const u of [-174,150])flat(tiles.post,u,390,10,24,390);
     flat(get('door'+s.slot,()=>shop.plate(s.title,true)),-118,480,13,236,59);
   }else flat(tiles.wall,-300,560,0,600,560,3);
   if(!reflection){
     flat(tiles.post,-300,560,12,24,560);flat(tiles.post,276,560,12,24,560);
     reveal(-276,560,0,12,560,.55);reveal(276,560,0,12,560,.6);
     quad(tiles.post,point(-300,523,0),[-nz*600,0,nx*600],[-nx*26,0,-nz*26],0,.52);
   }
   if(!s.image)return;
   const {w,h}=s,W=w+30,H=h+30;
   const cy=250;
   const rim=get('frame'+Math.round(w/h*8),()=>shop.frame(w,h));
   if(!reflection){
     flat(tiles.shadow,-W*.58,cy+H*.57-5,1,W*1.16,H*1.16,4);
     for(const u of [-W/2,W/2])reveal(u,cy+H/2,2,12,H,.54);
   }
   flat(rim,-W/2,cy+H/2,14,W,H);
   if(s.image.complete&&s.image.naturalWidth){
     flat(get('art'+s.slot,()=>{
       if(!s.image.src.endsWith('.svg'))return s.image;
       // Rasterize scalable sources at gallery resolution, including SVGs with only a viewBox.
       const panel=document.createElement('canvas');
       panel.width=1024;panel.height=512;
       const c=panel.getContext('2d');
       c.fillStyle=['#171818','#101930','#1b1c22','#162624'][hall]||'#171516';
       c.fillRect(0,0,1024,512);c.drawImage(s.image,0,0,1024,512);
       return panel;
     }),-w/2,cy+h/2,14.6,w,h);
   }
   if(!reflection&&!s.focused){
     const plaque=get('label'+s.slot,()=>shop.plate(s.title,false));
     flat(plaque,-75,cy-H/2-12,3,150,37.5);
   }
 }
 return function render({x,z,yaw,horizon,focal,eye,surfaces,near}){
   frame++;
   const w=canvas.width,h=canvas.height;
   gl.viewport(0,0,w,h);
   gl.uniform3f(loc.pose,x,z,yaw);
   gl.uniform4f(loc.lens,2*focal/w,2*focal/h,1-2*horizon,eye);
   gl.clearColor(.066,.055,.045,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const sn=Math.sin(yaw),cs=Math.cos(yaw);
   const visible=surfaces.filter(s=>{
     const dx=s.x-x,dz=s.z-z,depth=dx*sn-dz*cs;
     return depth>-340&&Math.abs(dx*cs+dz*sn)<(depth+340)*w/(2*focal)+340;
   });
   for(const s of visible){
     if(!s.image)continue;
     s.request();s.focused=s===near;
     const aspect=s.image.naturalWidth/s.image.naturalHeight||1.6;
     s.w=Math.min(411,277*aspect);s.h=s.w/aspect;
   }
   gl.uniform1f(loc.flip,-1);
   for(const s of visible)bay(s,true);
   gl.uniform1f(loc.flip,1);
   quad(tiles.floor,[-X,0,-Z],[2*X,0,0],[0,0,2*Z],1);
   quad(tiles.ceiling,[-X,560,-Z],[2*X,0,0],[0,0,2*Z],2);
   for(const s of visible)bay(s,false);
   for(const [key,t] of cache)if(!tiles[key]&&t.frame<frame-2){
     gl.deleteTexture(t.id);cache.delete(key);
   }
 };
}
