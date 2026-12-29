// Local coordinates in each bay: u goes clockwise along the wall, v runs down.
// Materials are baked once per room, using the browser's 2D rasterizer.
function atelier(hall,wing){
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
  function environment(part){
    return sheet(1024,600,560,({c,rect,ramp,pool,grain,bands})=>{
      function disk(x,y,r,tone){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=tone;c.fill()}
      function arch(x,y,r,tone){
        c.beginPath();c.moveTo(x-r,560);c.lineTo(x-r,y+r);
        c.quadraticCurveTo(x-r,y+r*.35,x,y);
        c.quadraticCurveTo(x+r,y+r*.35,x+r,y+r);
        c.lineTo(x+r,560);c.closePath();c.fillStyle=tone;c.fill()
      }
      function window(x,y,w,h,sill){
        rect('#181718',x-7,y-7,w+14,h+14);
        rect(ramp(0,y,0,h,'#252a41',sill),x,y,w,h);
        for(let j=0;j<w;j+=6)rect('#121524a8',x+j,y+h*.78+rnd()*h*.12,6,h*.22);
        for(let j=0;j<6;j++)rect('#12141a',x+j*w/6,y,4,h);
        rect('#12141a',x,y+h*.58,w,3);
      }
      rect(shade,0,0,600,560);
      if(hall===1){
        rect(ramp(0,0,0,560,'#030613','#0a142d','#202d4c','#090e1b'),0,0,600,560);
        for(let j=0;j<630;j++)disk(rnd()*600,rnd()*440,.22+rnd()**5*1.35,'#e9e9ffd4');
        pool(300,97,180,129,'#b8daff77','#6e93e132','#516cee00');
        if(part>=0){
          disk(300,102,55,'#f8eccf');
          if(part!==0)disk(300+[0,1,-31,28,68][part],102,54,'#0c1429');
          for(let j=0;j<160;j++){
            const x=rnd()*96-48,y=rnd()*96-48;
            if(x*x+y*y<2440)disk(300+x,102+y,rnd()*5,'#34446a14');
          }
        }
        for(let j=0;j<3;j++){
          c.strokeStyle='#afcded77';c.lineWidth=.85;c.beginPath();c.ellipse(300,101,340+j*55,62+j*17,-.19,0,Math.PI*2);c.stroke();
        }
        bands(479,[[2,'#9facc4'],[66,'#0b1122'],[4,'#6a7386'],[9,'#04050c']]);
      }else if(hall===4){
        for(let j=0;j<22;j++)for(let k=-1;k<6;k++)rect(rnd()>.55?'#44302a':'#342420',k*110+(j%2)*55,j*26,109,25);
        for(const [r,t] of [[292,'#15100d'],[277,'#825132'],[271,'#21110e'],[258,'#4b2b1a'],[248,'#160e0b']])arch(300,302-r,r,t);
        if(part<0){
          for(const x of [170,300,430]){
            arch(x,121,48,'#a77c44');arch(x,131,43,'#593322');
            for(let j=0;j<6;j++){disk(x,203+j*56,26,'#cc8d54');disk(x,203+j*56,21,'#784236')}
          }
        }
        const r=part<0?51:67;
        pool(300,110,240,235,'#ffb34673','#de753300');
        for(const [d,t] of [[0,'#e4a152'],[4,'#482821'],[7,'#a46c37'],[9,'#211614']])disk(300,107,r-d,t);
        for(let j=0;j<16;j++){
          c.save();c.translate(300,107);c.rotate(Math.PI*j/8);
          c.beginPath();c.ellipse(0,r*.53,r*.08,r*.30,0,0,Math.PI*2);
          c.fillStyle=j%2?'#ffd98c':'#a75034';c.fill();c.restore();
        }
        disk(300,107,r*.18,'#ffeab8');
        for(const x of [44,556]){
          pool(x,405,62,115,'#ffac3a80','#ffc96700');rect('#d9ab7d',x-4,410,8,56);disk(x,403,4,'#ffffdd');
        }
        bands(492,[[3,metal],[22,'#140e0d'],[4,metal],[40,'#170f09']]);
      }else if(hall===3){
        const city=part===2,autumn=part===1;
        rect(ramp(0,0,0,560,...(city?['#0d1223','#516281','#091222']:autumn?['#552d23','#c68f55','#29291f']:['#1c3425','#78905b','#091c19'])),0,0,600,560);
        if(city){
          disk(145,93,38,'#e6d2b9');
          for(let i=0;i<19;i++){
            const top=50+rnd()*200;
            rect('#091320',34*i,top,33,560);
            for(let j=0;j<45;j++)if(rnd()>.55)rect('#ffc27f89',34*i+5+(j%3)*9,top+9+Math.floor(j/3)*21,4,9);
          }
          for(let j=0;j<100;j++)rect('#c7ebff33',rnd()*600,rnd()*560,1,rnd()*170);
        }else{
          for(let j=0;j<49;j++){
            c.save();c.translate(rnd()*600,0);c.rotate((rnd()-.5)*.25);
            rect('#081c143f',0,0,rnd()*24,560);c.rotate(.51);rect('#0a170f4f',70,0,5,157);c.restore();
          }
          for(let j=0;j<640;j++)disk(rnd()*600,rnd()**2*174,2+rnd()*26,rnd()>.6?(autumn?'#d598423d':'#aec34b33'):'#0b1a0c3b');
          pool(385,134,260,180,'#ffeda8b8','#ffefbc00');
        }
        rect('#101610',0,152,600,8);rect('#0a0f0d',0,516,600,44);
      }else if(hall===2){
        rect(ramp(0,0,0,560,part>2?'#ad8566':'#1b2530',part===2?'#495450':'#302e2d','#151515'),0,0,600,560);
        if(part===1){
          for(let j=0;j<20;j++){rect('#799eb555',j*32,0,1,560);rect('#799eb555',0,j*32,600,1)}
          disk(300,95,48,'#d3c3b6');
        }else if(part===2){
          for(let j=0;j<7;j++)rect('#a6b4ab',60+j*76,32,2,498);
          rect('#ccd9ce',0,102,600,4);
        }else{
          window(50,20,500,138,part>2?'#ffca8a':'#7089a7');
          pool(166,151,261,230,part>2?'#ffd59299':'#a2c4ef52','#efcb8b00');
          if(part!==6)rect('#ede3cd',108,79,19,2);
        }
      }else if(wing===1){
        for(let j=0;j<30;j++)rect(ramp(j*20,0,20,0,'#280d12','#722432','#351118'),j*20,0,21,560);
        for(let j=0;j<3;j++){
          c.beginPath();c.ellipse(300,0,324,150-j*15,0,0,Math.PI);c.strokeStyle=metal;c.lineWidth=2;c.stroke()
        }
        pool(300,196,278,320,'#fff3bc57','#c3733400');
      }else if(wing===2){
        rect('#201832',0,0,600,560);
        for(let j=0;j<24;j++){
          const x=25*j;
          rect(ramp(x,0,25,0,'#191124','#67547d','#312843'),x,0,25,560);
          rect('#efcb94',x+2,0,1,560);
        }
        pool(300,82,300,180,'#efb6ef91','#9284bf00');
      }else if(wing===3){
        rect('#74492f',0,0,600,560);
        arch(300,8,272,'#ae8351');arch(300,22,262,'#926744');
        pool(274,224,308,333,'#ffdda49c','#d3945a00');
        for(let i=0;i<24;i++)for(let j=0;j<3;j++){
          rect('#dfc397',i*25,476+j*25,24,24);disk(12+i*25,488+j*25,10,'#1e4848');
          disk(12+i*25,488+j*25,5,'#e7ac59');
        }
      }else{
        rect(ramp(0,0,600,0,'#120d0b','#64452a','#21170c'),0,0,600,560);
        pool(300,188,290,420,'#e0a95f99','#9e552000');
        for(let j=0;j<6;j++){rect(metal,40+j*6,0,1,560);rect(metal,560-j*6,0,1,560)}
      }
      grain(10);
    });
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
  // Skylight gallery above the picture rail, with a separate strip of indirect light.
  function lantern(){
    return sheet(512,600,280,({c,rect,ramp,pool,bands,grain})=>{
      if(hall===4){
        rect('#170f0d',0,0,600,280);
        for(const x of [167,300,433]){
          for(const [inset,color] of [[0,'#573c28'],[6,'#1c110c'],[10,'#b89055'],[13,ramp(x,35,0,184,'#ffe8ad','#c88038','#411814')]]){
            const w=54-inset;
            c.beginPath();c.moveTo(x-w,240);c.lineTo(x-w,112);
            c.quadraticCurveTo(x-w,61,x,27+inset);
            c.quadraticCurveTo(x+w,61,x+w,112);c.lineTo(x+w,240);c.fillStyle=color;c.fill();
          }
          for(let y=97;y<240;y+=24)rect('#241511',x-42,y,84,3);
          for(const u of [-20,0,20])rect('#241511',x+u,75,3,166);
          pool(x,106,113,167,'#ef992e48','#d6883500');
        }
        bands(242,[[3,metal],[11,'#0f0906'],[5,'#6f4329']]);grain(14);return;
      }
      const glass=hall===2?'#8297b9':hall===4?'#c18246':hall===3?'#99b49b':wing===2?'#b7a2cc':'#ecd7ac';
      rect(ramp(0,0,0,280,'#100f0d',shade,'#110f0c'),0,0,600,280);
      rect('#110f0c',32,38,536,169);
      rect(ramp(0,48,0,145,'#322e2a',glass,glass+'8a'),42,48,516,147);
      for(let j=0;j<=12;j++){
        const x=42+j*43;
        rect('#ede0ba66',x+4,48,1,147);
        rect('#151415',x-2,48,j%3?3:7,148);
      }
      for(const y of [68,141,176])rect('#191a19',42,y,516,4);
      pool(300,126,309,151,glass+'75',glass+'00');
      bands(210,[[3,metal],[11,'#100e0c'],[3,'#786042']]);
      bands(265,[[3,metal],[9,'#181413'],[3,'#bfaa84']]);
      grain(10);
    },256);
  }
  function panel(){
    return sheet(512,600,560,({rect,ramp,pool,bands,grain})=>{
      const base=hall===2?'#262932':['#253833','#421920','#2e243c','#6e3824','#261913'][wing];
      rect(base,0,0,600,560);
      for(const x of [44,317]){
        for(const y of [57,401]){
          const h=y===57?298:94;
          for(const [j,color] of [[0,'#080705'],[5,'#a0875b70'],[7,base],[16,'#0b090758'],[18,base]])
            rect(color,x+j,y+j,239-j*2,h-j*2);
          rect(ramp(0,y,0,h,'#07050470','#0000','#fcda9d0f'),x+7,y+7,225,h-14);
        }
      }
      pool(290,38,325,560,lit+'66',lit+'00');
      rect(ramp(0,0,0,560,'#0007','#0000','#0006'),0,0,600,560);
      for(const y of [16,373,531])bands(y,[[3,metal],[6,'#18120c'],[3,'#7b6548'],[6,'#0d0c0a']]);
      grain(12);
    });
  }
  function floor(){
    return sheet(1024,1024,1024,({c,rect,grain})=>{
      if(hall===1||hall===4||wing===3){
        const tone=hall===1?'#111b32':hall===4?'#2a2121':'#83452c';
        rect(tone,0,0,1024,1024);
        for(let x=0;x<1024;x+=128)for(let y=0;y<1024;y+=128){
          rect((x+y)%256?'#ffffff0d':'#00000019',x,y,128,128);
          rect('#bfb39560',x,y,127,1);rect('#bfb39560',x,y,1,127);
          rect('#c4a36d99',x-3,y-3,7,7);
        }
        grain(14);return;
      }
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
      if(hall===1){
        rect('#030613',0,0,600,600);
        for(let j=0;j<310;j++){
          const r=.5+2.3*rnd()**8;
          rect('#b1d6ed',rnd()*600,rnd()*600,r,r);
        }
        return;
      }
      if(hall===3){
        rect('#0c191b',0,0,600,600);
        for(let j=0;j<2400;j++){
          const x=rnd()*600,y=rnd()*600;
          rect(rnd()<.55?'#39564c62':'#0a100f9c',x,y,6+rnd()*32,8+rnd()*28);
        }
        for(let i=0;i<600;i+=120)rect('#0d100f',i,0,9,600);
        return;
      }
      if(hall===4||hall===2||wing===1||wing===4){
        rect(hall===4?'#130d09':hall===3?'#0c1819':'#201b19',0,0,600,600);
        for(let j=0;j<4;j++)rect('#ffffff16',j*150,0,6,600);
        return;
      }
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
  function inscription([title,...paragraphs]){
    return sheet(512,480,720,({c,rect,ramp})=>{
      rect(ramp(0,0,480,720,'#846233','#fff0c3','#ac8349'),0,0,480,720);
      rect('#593f27',6,6,468,708);
      rect(ramp(0,0,480,720,'#fff5da','#ead8b7'),9,9,462,702);
      c.fillStyle=shade;c.font='italic 35px Georgia,serif';
      c.fillText(title,36,75,408);
      rect(metal,36,99,408,3);
      // Fit the complete inscription without truncating a verse or paragraph.
      for(let size=26;size>=12;size--){
        c.font=size+'px Georgia,serif';
        const lines=[];
        for(const paragraph of paragraphs){
          let line='';
          for(const word of paragraph.split(' ')){
            const next=line?line+' '+word:word;
            if(line&&c.measureText(next).width>408){lines.push(line);line=word}
            else line=next;
          }
          lines.push(line,'');
        }
        if((lines.length-2)*size*1.27>510)continue;
        c.fillStyle='#241d17';
        lines.forEach((line,i)=>c.fillText(line,36,148+i*size*1.27));
        break;
      }
      rect(metal,208,676,64,3);
    });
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
  return {environment,lantern,panel,floor,ceiling,wall,post,plate,inscription,frame,portal,shadow};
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
   gl_Position=vec4(lens.x*right,lens.y*(pos.y*flip-lens.w)+lens.z*d,1.0004*d-8.,d);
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
   const bool lunar=${hall===1?'true':'false'};
   const bool grove=${hall===3?'true':'false'};
   vec4 color=texture2D(surface,uv);
   if(kind==1.){
     float band=smoothstep(0.,3.,abs(wall-42.));
     float gold=1.-smoothstep(0.,1.6,abs(wall-49.));
     float falloff=.55+.45*smoothstep(0.,83.,wall);
     float pool=.5+.5*cos((edge.x<edge.y?edge.y:edge.x)*.010472+3.14159);
     color.rgb*=falloff*(.64+.48*pool*exp(-abs(wall-154.)/186.))*(.58+.42*band);
     color.rgb+=vec3(.25,.19,.09)*gold;
     float lane=abs(pos.x);
     float border=lunar?abs(mod(length(pos.xz),470.)-216.):abs(lane-276.);
     float gild=1.-smoothstep(1.,2.8,min(border,abs(border-12.)));
     color.rgb*=.83+.17*smoothstep(0.,28.,border);
     color.rgb+=(lunar?vec3(.19,.23,.28):vec3(.31,.22,.105))*gild;
     if(grove){
       float shade=sin(pos.z*.024+pos.x*.008)+.5*cos(pos.x*.029+pos.z*.007);
       color.rgb*=.71+.25*smoothstep(-.6,1.1,shade);
     }
     color.a=.81+.14*smoothstep(260.,650.,wall);
   }else if(kind==2.){
     color.rgb*=(.42+.58*smoothstep(0.,220.,wall))*(.58+.42*(1.-smoothstep(260.,720.,abs(pos.x))));
   }else if(kind==3.)color.rgb*=.62+.38*smoothstep(0.,125.,max(edge.x,edge.y));
   else if(kind==4.)color.a*=.82;
   if(lunar && (kind==2.||kind==3.&&pos.y>560.)){
     vec2 p=pos.xz/vec2(1.,.76);
     float radius=length(p);
     float ring=min(abs(radius-1630.),abs(radius-1760.));
     float line=1.-smoothstep(0.,5.,ring);
     color.rgb+=vec3(.22,.28,.35)*line+vec3(.037,.062,.13)*exp(-abs(radius-1670.)/225.);
   }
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
 let wing=0,shop,light=1,roof;
 const cache=new Map();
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
 function configure(width,depth,area){
   X=width;Z=depth;wing=area;
   gl.uniform2f(loc.size,X,Z);
   shop=atelier(hall,wing);
   roof=[824,1250,756,840,1180][hall]+(!hall&&wing===4?152:0);
   for(const item of cache.values())gl.deleteTexture(item.id);
   cache.clear();
   for(const name of ['floor','ceiling','portal','shadow','post'])tiles[name]=get(name,shop[name],true);
 }
 configure(X,Z,0);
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
   const scene=hall===3&&s.index<0?Math.max(0,(s.slot-5)/2):s.index;
   const part=hall===3?scene>=22?2:scene>=15?1:0:hall===4?(s.image?0:-1):hall===1||hall===2?s.index:0;
   const artWall=()=>!s.image&&(hall===0||hall===2)?get('panel',shop.panel):get('scene'+part,()=>hall||wing?shop.environment(part):shop.wall());
   if(roof>560){
     const roofTile=hall===1?tiles.ceiling:hall===3?tiles.ceiling:get('lantern',shop.lantern);
     flat(roofTile,-300,roof,0,600,roof-560,3,hall===1?1:hall===2?.52:hall===4?.88:.84);
     if(hall!==1&&!reflection){
       flat(tiles.post,-300,574,22,600,22,0,.8);
       quad(tiles.post,point(-300,552,0),[-nz*600,0,nx*600],[-nx*25,0,-nz*25],0,.4);
     }
     if(hall!==1)for(const u of [-300,276])flat(tiles.post,u,roof,12,24,roof-560);
   }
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
   }else flat(artWall(),-300,560,0,600,560,3,light);
   if(!reflection&&hall!==1){
     const projection=hall===4?108:hall===3?26:65;
     for(const sign of [-1,1]){
       flat(tiles.post,sign<0?-300:276,560,projection,24,560);
       reveal(sign*276,560,0,projection,560,sign<0?.52:.65);
       flat(tiles.post,sign<0?-300:268,72,projection+9,32,72,0,.75);
       flat(tiles.post,sign<0?-300:265,560,projection+8,35,54,0,.92);
     }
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
   if(!(hall===2&&s.index===6))flat(rim,-W/2,cy+H/2,14,W,H);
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
   if(!reflection){
     const {left,top,width,height,lines}=s.plate;
     flat(tiles.shadow,left-6,top+5,1,width+14,height+16,4);
     for(const u of [left,left+width])reveal(u,top,0,5,height,.65);
     flat(get('label'+s.slot,()=>shop.inscription(lines)),left,top,5,width,height);
   }
 }
 function render({x,z,yaw,horizon,focal,eye,surfaces,near,active}){
   const hour=new Date().getHours();
   light=hall===1?1.04-.07*Math.max(0,active.index):hall===2&&active.index>2?1.18:hall?1:hour<6?.61:hour<12?1.18:hour<18?1.04:hour<21?.91:.77;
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
     s.request();
   }
   gl.uniform1f(loc.flip,-1);
   for(const s of visible)bay(s,true);
   gl.uniform1f(loc.flip,1);
   quad(tiles.floor,[-X,0,-Z],[2*X,0,0],[0,0,2*Z],1);
   quad(tiles.ceiling,[-X,roof,-Z],[2*X,0,0],[0,0,2*Z],2);
   for(const s of visible)bay(s,false);
   if(hall===3){
     for(let z=-Z+600;z<Z;z+=1200){
       quad(tiles.post,[-X,roof,z],[X*2,0,0],[0,-54,0],0,.39);
       quad(tiles.post,[-X,roof-54,z],[X*2,0,0],[0,0,41],0,.32);
     }
   }
   if(hall===4){
     // Ribbed vaults, extruded from both sides of the nave.
     for(let z=-Z+590;z<Z;z+=1200)for(const sign of [-1,1]){
       for(let i=0;i<8;i++){
         const point=j=>[sign*X*Math.cos(j*Math.PI/16),560+597*Math.sin(j*Math.PI/16),z];
         const a=point(i),b=point(i+1);
         quad(tiles.post,a,[b[0]-a[0],b[1]-a[1],0],[0,0,28],0,.68);
       }
     }
   }
   for(const [key,t] of cache)if(!tiles[key]&&t.frame<frame-2){
     gl.deleteTexture(t.id);cache.delete(key);
   }
 }
 render.configure=configure;
 return render;
}