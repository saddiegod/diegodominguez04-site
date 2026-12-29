(() => {
  const button=document.querySelector('#sound');
  if(!button||document.querySelector('.pared'))return;
  const path=location.pathname;
  const tracks=["Clair de lune · Claude Debussy · Laurens Goedhart", "Gnossienne n.º 1 · Erik Satie · La Pianista", "Liebestraum n.º 3 · Franz Liszt · Colección Al Goldstein · Pandora Music", "Preludio en mi menor, op. 28 n.º 4 · Frédéric Chopin · Ivan Ilić", "Gymnopédie n.º 1 · Erik Satie · Teknopazzo", "Novena sinfonía · II. Scherzo (fragmento) · Ludwig van Beethoven · Papalin", "Claro de luna · Beethoven · Paul Pitman"];
  let index=/ediciones\/naranja|perfido-lucido-ludico/.test(path)?5:
    /sonrisa-y-tristeza\/tristeza|\/365\/tristeza/.test(path)?3:
    /sonrisa|ediciones\/dos/.test(path)?2:
    /filosofando/.test(path)?1:
    /las-fases|ediciones\/luna|img\/fases/.test(path)||document.querySelector('.fases-reader-art')?0:
    path==='/'||path.startsWith('/museo/')||document.querySelector('.painting,.visit:not(:has(.acts))')?4:6;
  let track=['luna','mente','sonrisa','tristeza','sala','novena','claro-de-luna'][index];
  button.title=tracks[index];
  button.setAttribute('aria-label','Música · '+tracks[index]);
  button.hidden=false;
  const bar=document.querySelector('.turn,.fases-controls,.reading-settings,.piece-tools');
  const twin=bar&&button.cloneNode(true);
  if(twin){
    twin.id='sound-reading';
    twin.onclick=()=>button.click();
    bar.append(twin);
  }
  const music=new Audio();
  music.preload='none';
  music.loop=true;
  let context,gain,timer,wanted=false;
  const room=document.body.hasAttribute('data-hall');
  if(room){
    document.addEventListener('score',event=>{
      const target=event.detail===3?'tristeza':'sonrisa';
      if(target===track)return;
      clearTimeout(timer);
      if(music.src){save('tiempo-'+music.src.split('/').pop().split('.')[0],music.currentTime);fade(0)}
      index=event.detail;track=target;
      button.setAttribute('aria-label','Música · '+tracks[index]);
      timer=setTimeout(()=>{
        music.pause();music.removeAttribute('src');music.load();
        if(wanted)play();
      },wanted?390:0);
    });
  }
  const read=key=>{try{return sessionStorage.getItem('musica:'+key)}catch{}};
  const save=(key,value)=>{try{sessionStorage.setItem('musica:'+key,value)}catch{}};
  function fade(level){
    if(!gain){music.volume=level;return}
    gain.gain.setTargetAtTime(level,context.currentTime,.13);
  }
  const volume=document.createElement('input');
  volume.type='range';
  volume.max='1';
  volume.step='.01';
  volume.value=read('volumen')??'0.32';
  volume.setAttribute('aria-label','Volumen de la música');
  volume.className='music-volume';
  volume.hidden=true;
  button.after(volume);
  const second=twin&&volume.cloneNode();
  if(second)twin.after(second);
  for(const input of [volume,second].filter(Boolean)){
    input.oninput=()=>{
      volume.value=input.value;
      if(second)second.value=input.value;
      save('volumen',input.value);
      fade(Number(input.value));
    };
  }
  function state(active){
    volume.hidden=!active;
    if(second)second.hidden=!active;
    button.setAttribute('aria-pressed',String(active));
    twin?.setAttribute('aria-pressed',String(active));
    button.title=(active?'Pausar':'Escuchar')+' '+tracks[index];
  }
  function pause(){
    if(music.src)save('tiempo-'+music.src.split('/').pop().split('.')[0],music.currentTime);
    music.pause();
  }
  async function play(){
    clearTimeout(timer);
    wanted=true;
    if(!music.src||!music.src.endsWith("/"+track+".mp3")){
      music.src='/audio/'+track+'.mp3';
      music.onloadedmetadata=()=>{music.currentTime=Number(read('tiempo-'+track))||0};
    }
    try{
      if(!context && window.AudioContext && navigator.userActivation?.isActive){
        context=new AudioContext();
        gain=context.createGain();
        gain.gain.value=0;
        context.createMediaElementSource(music).connect(gain).connect(context.destination);
      }
      if(context&&context.state!=='running')await context.resume();
      if(!wanted||context&&context.state!=='running')return;
      if(!gain)music.volume=Number(volume.value);
      await music.play();
      if(!wanted)return;
      fade(Number(volume.value));
      state(true);
      save('activa','1');
    }catch{
      state(false);
      button.title='Reintentar · '+tracks[index];
    }
  }
  if(room)window.addEventListener('museum-exit',()=>fade(0));
  button.onclick=()=>{
    if(music.paused||!wanted)return play();
    wanted=false;
    state(false);
    save('activa','0');
    fade(0);
    timer=setTimeout(pause,550);
  };
  // Only a same-tab navigation following explicit playback can resume.
  window.addEventListener('pageshow',()=>{
    if(read('activa')==='1'&&location.pathname!=='/conoceme/')play();
  });
  window.addEventListener('pagehide',()=>{
    clearTimeout(timer);
    wanted=false;
    if(music.src&&!music.paused)pause();
    state(false);
  });
})();