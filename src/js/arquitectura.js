// A bay is 600 units wide. The eye line is at 488 and the floor at 700.
function elevation(s,hall){
  const sheet=document.createElement('canvas');
  sheet.width=720;sheet.height=840;
  const c=sheet.getContext('2d');
  c.scale(1.2,1.2);
  let seed=221+s.slot;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function line(color,width,...xy){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.stroke();
  }
  function ring(color,x,y,w,h,fill=false,rotation=0){
    c.beginPath();c.ellipse(x,y,w,h,rotation,0,Math.PI*2);
    c.fillStyle=c.strokeStyle=color;c.lineWidth=1.4;
    if(fill)c.fill();else c.stroke();
  }
  function wash(x,y,r,tint){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tint);g.addColorStop(1,'transparent');box(g,0,0,600,700);
  }
  function arch(x,top,width,bottom,color,thickness,fill){
    c.beginPath();c.moveTo(x-width,bottom);c.lineTo(x-width,top+width);
    c.quadraticCurveTo(x-width,top+width*.32,x,top);
    c.quadraticCurveTo(x+width,top+width*.32,x+width,top+width);
    c.lineTo(x+width,bottom);c.lineWidth=thickness;c.strokeStyle=color;
    if(fill){c.fillStyle=fill;c.fill()}
    c.stroke();
  }
  const gold='#cead72',dark='#191712';
  const city=hall===3&&s.index>=22;
  const autumn=hall===3&&s.index>=15&&!city;
  const wood=hall===0?'#38291e':hall===4?'#483428':'#1a2125';
  const wall=['#19342e','#0e1832','#24283b',city?'#293448':autumn?'#383331':'#244334','#392622'][hall];
  box(wall,0,0,600,700);
  if(hall===0){
    wash(300,315,430,'#d4ba8259');
    for(let j=0;j<4;j++){
      box('#151c18',j*150+5,16,140,124);
      box('#816945',j*150+9,20,132,116);
      box('#27382f',j*150+13,24,124,108);
      ring('#967f53',j*150+75,78,39,39);
    }
    for(let j=0;j<4;j++)box(j%2?gold:wood,0,145+j*7,600,j%2?2:7);
    for(let j of [34,538]){
      box('#b99a5d88',j,191,28,408);box('#25332b',j+2,193,24,404);
    }
    box('#221910',216,260,168,9);box('#ffe8b3',218,266,164,5);
    wash(300,269,203,'#ffce8290');
  }
  if(hall===1){
    wash(210,202,448,'#354a84');
    for(let j=0;j<250;j++){
      const p=random()*1.6;
      box('#e0dcbcaa',600*random(),600*random(),p,p);
    }
    for(let j=0;j<4;j++)ring('#a4b4df77',300,184,207+j*43,41+j*16,false,-.19);
    wash(300,183,145,'#e7cc8b99');
    ring('#fae7b8',300,183,64,64,true);
    ring('#1d2a4a',300+(s.index%5-2)*28,180,59,59,true);
    for(let j=0;j<3;j++)ring('#e6c78e',96+j*207,229-j*43,4,4,true);
  }
  if(hall===2){
    const dawn=s.index>=3;
    box(dawn?'#755855':'#172335',0,0,600,700);
    wash(110,145,580,dawn?'#eab680':'#426692');
    for(let j=0;j<8;j++){
      box('#141820',15+j*72,28,68,196);
      box(dawn?'#e6b98c':'#446486',20+j*72,32,58,185);
      for(let l=0;l<11;l++)box('#171e2f',21+j*72+5*l,217-random()*68,5,68);
    }
    if(!s.index)ring('#ffe9bb',117,87,21,21,true);
    box(dawn?'#755855':'#182538',0,216,600,80);box('#141a20',0,216,600,23);
    for(let j of [42,532]){
      line('#14151b',3,j+13,0,j+13,420);wash(j+13,424,121,'#ffaf51ac');
      box('#ffdb90',j,411,26,39);
      line('#241818',6,j-4,412,j+30,412);
    }
  }
  if(hall===3){
    wash(300,170,510,city?'#536490':autumn?'#856054':'#d0a953');
    if(city){
      for(let j=0;j<18;j++){
        const top=60+random()*218;
        box('#141f30',j*36,top,35,620);
        for(let k=0;k<35;k++)if(random()>.7)box('#d6b97999',j*36+6+k%3*9,top+13+Math.floor(k/3)*22,4,10);
      }
      for(let j=0;j<50;j++)line('#91bad052',1,j*13+90,0,j*13,650);
    }else{
      for(let j=0;j<26;j++){
        const x=random()*600;
        line('#19322286',3+random()*17,x,670,x+24,140,x-6,0);
        line('#19322286',6,x+20,232,x+95,114);
      }
      for(let j=0;j<270;j++)ring(autumn?(j%2?'#c5764666':'#703f3555'):(j%2?'#61804755':'#ad9b3966'),random()*600,random()*183,random()*25+4,18,true);
      wash(400,180,270,autumn?'#ad797850':'#ffda8280');
    }
    for(const j of [12,568])box(city?'#0c1621':'#302b1b',j,0,20,700);
    box('#101a18',0,297,600,15);
  }
  if(hall===4){
    for(let j=0;j<19;j++)for(let l=-1;l<5;l++)box(random()>.5?'#533b32':'#47332c',l*124+(j%2)*62,j*38,122,36);
    arch(300,26,276,700,'#251a17',38,'#2c1817');
    arch(300,26,276,700,'#b68a52',3);
    arch(300,52,259,700,'#604230',9);
    const rose=(x,y,r)=>{
      wash(x,y,2.4*r,'#eeb45b67');
      ring(gold,x,y,r,r,true);
      ring('#241b25',x,y,r-4,r-4,true);
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8;
        ring(j%2?'#bc5b3c':'#d5ac58',x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.31,r*.09,true,a);
      }
      ring('#fff0b9',x,y,r*.22,r*.22,true);
    };
    rose(300,182,76);
    for(let j of [101,499]){
      arch(j,207,34,613,gold,3,'#652e26');
      for(let l=0;l<6;l++)ring('#ceae72',j,279+l*54,28,28);
      wash(j,465,91,'#ffb84760');
    }
    if(!s.image&&!s.door)rose(300,446,106);
  }
  for(let j=0;j<1500;j++)box(j%2?'#fff1':'#0002',random()*600,random()*700,1,1);
  box(wood,0,618,600,82);
  for(const j of [618,626,681,693])box(gold,0,j,600,2);
  for(let j=0;j<6;j++){
    box('#8c765366',100*j+4,632,92,44);box(wood,100*j+7,635,86,38);
  }
  for(const j of [0,579]){
    box('#100f0c',j,0,21,700);
    for(let k=0;k<3;k++)box('#947955',j+k*6,0,2,700);
  }
  if(s.door){
    arch(300,236,168,700,dark,28,'#090c10');
    arch(300,236,168,700,gold,4);
    arch(300,269,144,700,'#896943',2);
    wash(300,670,190,'#b67d4144');
    for(let j=0;j<4;j++)line('#ab946455',2,160,619+j*22,440,619+j*22);
    c.fillStyle='#ffe9bc';c.textAlign='center';c.font='italic 26px Georgia';
    c.fillText(s.title,300,456,267);c.fillText('→',300,510);
  }else if(s.image){
    const img=s.image;
    const ratio=img.naturalWidth/ img.naturalHeight||1.6;
    const w=Math.min(380,264*ratio),h=w/ratio;
    s.h=h;s.w=w;
    c.save();c.translate(300,450);
    c.shadowColor='#000c';c.shadowBlur=24;c.shadowOffsetY=16;
    for(const [inset,color] of [[17,dark],[15,gold],[12,'#593e20'],[9,'#986b36'],[6,dark],[3,'#d7b877'],[0,'#272423']]){
      box(color,-w/2-inset,-h/2-inset,w+2*inset,h+2*inset);
      c.shadowColor='transparent';
    }
    if(img.naturalWidth)c.drawImage(img,-w/2,-h/2,w,h);
    c.restore();
    box('#d1ba89',194,639,212,28);c.fillStyle=dark;c.textAlign='center';c.font='italic 15px Georgia';
    c.fillText(s.title,300,658,193);
  }
  return sheet;
}