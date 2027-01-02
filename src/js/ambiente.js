(() => {
  const button=document.querySelector('#sound');
  if(!button||document.querySelector('.pared'))return;
  const path=location.pathname;
  const tracks=["Clair de lune · Claude Debussy · Laurens Goedhart", "Gnossienne n.º 1 · Erik Satie · La Pianista", "Liebestraum n.º 3 · Franz Liszt · Colección Al Goldstein · Pandora Music", "Preludio en mi menor, op. 28 n.º 4 · Frédéric Chopin · Ivan Ilić", "Gymnopédie n.º 1 · Erik Satie · Teknopazzo", "Novena sinfonía · II. Scherzo (fragmento) · Ludwig van Beethoven · Papalin", "Claro de luna · Beethoven · Paul Pitman"];
  const home=path==='/';
  let index=home||/ediciones\/naranja|perfido-lucido-ludico/.test(path)?5:
    /sonrisa-y-tristeza\/tristeza|\/365\/tristeza/.test(path)?3:
    /sonrisa|ediciones\/dos/.test(path)?2:
    /filosofando/.test(path)?1:
    /las-fases|ediciones\/luna|img\/fases/.test(path)||document.querySelector('.fases-reader-art')?0:
    path.startsWith('/museo/')||document.querySelector('.painting,.visit:not(:has(.acts))')?4:6;
  const files=['luna','mente','sonrisa','tristeza','sala','novena','claro-de-luna','umbral','tenampa','circo'];
  let track=files[index];
  const atrium=!!button.closest('.music-park');
  if(atrium){
    index=tracks.push('Umbral · Nocturno del museo')-1;
    tracks.push('El Tenampa · Mariachi','La pista del circo · Función');
    track='umbral';
  }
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
  // Leave the main recording paused in its own player while a performance
  // plays. Returning from the cantina requires neither a seek nor HTTP ranges.
  function player(){
    const audio=new Audio();
    audio.preload='none';
    audio.loop=true;
    audio.addEventListener('playing',()=>{if(audio===music)playing()});
    audio.addEventListener('error',()=>{
      if(audio!==music||!wanted||changing)return;
      state(false);
      button.title='Reintentar · '+tracks[index];
    });
    return audio;
  }
  const main=player();
  let music=main,stage,singlePlayer=false,restart=false;
  function connectStage(){
    try{context.createMediaElementSource(stage).connect(gain)}
    catch{singlePlayer=true}
  }
  function choosePlayer(){
    const performance=atrium&&(track==='tenampa'||track==='circo');
    if(performance&&!singlePlayer&&!stage){
      stage=player();
      if(gain)connectStage();
    }
    const next=performance&&!singlePlayer?stage:main;
    // An immediate unmute can cancel the pending pause during a room change.
    if(next!==music&&!music.paused)pause();
    music=next;
  }
  let context,gain,timer,wanted=false,attempt=0;
  const room=document.body.hasAttribute('data-hall');
  let changing=false,reading=false;
  const ranges=new Map();
  function canResume(url){
    if(!ranges.has(url))ranges.set(url,fetch(url,{method:'HEAD'})
      .then(r=>r.ok&&r.headers.get('Accept-Ranges')==='bytes').catch(()=>false));
    return ranges.get(url);
  }
  function transition(target){
    if(target===track||!files.includes(target))return;
    clearTimeout(timer);
    attempt++;
    const audible=wanted&&!music.paused;
    changing=true;
    if(audible)fade(0);
    track=target;
    restart=target==='circo';
    index=files.indexOf(track);
    button.setAttribute('aria-label','Música · '+tracks[index]);
    button.title=tracks[index];
    timer=setTimeout(()=>{
      changing=false;
      pause();
      if(wanted&&!document.hidden)play();
    },audible?850:0);
  }
  if(atrium)document.addEventListener('museum-score',e=>transition(e.detail));
  else if(room)document.addEventListener('score',e=>transition(e.detail===3?'tristeza':'sonrisa'));
  const read=key=>{try{return sessionStorage.getItem('musica:'+key)}catch{}};
  const save=(key,value)=>{try{sessionStorage.setItem('musica:'+key,value)}catch{}};
  const muted=()=>{try{return localStorage.getItem('musica:silencio')==='1'}catch{return false}};
  function preference(silent){
    try{localStorage.setItem('musica:silencio',silent?'1':'0')}catch{}
    save('activa',silent?'0':'1');
  }
  let distance=1;
  if(atrium)document.addEventListener('museum-volume',event=>{
    distance=event.detail;
    if(wanted)fade(Number(volume.value));
  });
  // Share the single gesture-unlocked Web Audio context with the music.
  // The keyboard gets its own gain path so opening a folio only softens the score.
  let effects,activeAudio=false,air={wind:0,water:0};
  function soundscape(ctx){
    const master=ctx.createGain();
    master.gain.value=0;
    master.connect(ctx.destination);
    const noise=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    function filtered(type,hz,q){
      const voice=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain();
      voice.buffer=noise;
      filter.type=type;
      filter.frequency.value=hz;
      filter.Q.value=q;
      level.gain.value=0;
      voice.connect(filter).connect(level).connect(master);
      return {voice,filter,level};
    }
    // Stop both loops when the visitor goes inside or turns off the sound.
    const beds=new Map();
    function loop(name,value,hz,speed){
      let layer=beds.get(name);
      const now=ctx.currentTime;
      if(!layer){
        if(!value)return;
        layer=filtered('bandpass',hz,.67);
        layer.voice.loop=true;
        layer.voice.playbackRate.value=speed;
        layer.voice.start(now);
        beds.set(name,layer);
      }
      if(value===layer.value)return;
      layer.value=value;
      layer.level.gain.setTargetAtTime(value,now,.105);
      if(!value){
        layer.voice.stop(now+.55);
        beds.delete(name);
      }
    }
    let previousVolume=0;
    function mix(volume){
      if(!volume)clearKeys();
      // Movement can change the fountain level every frame, independently of the master.
      if(previousVolume!==volume){
        previousVolume=volume;
        const now=ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        if(!volume)master.gain.setValueAtTime(0,now);
        else master.gain.setTargetAtTime(volume,now,.035);
      }
      const amount=volume?(reading?.36:1):0;
      loop('wind',air.wind*.117*amount,335,.78);
      loop('water',air.water*.098*amount,1870,1.06);
    }
    function envelope(node,peak,attack,duration){
      const t=ctx.currentTime;
      node.gain.setValueAtTime(0,t);
      node.gain.linearRampToValueAtTime(peak,t+attack);
      node.gain.exponentialRampToValueAtTime(.00001,t+duration);
    }
    function rustle(start,end,peak,attack,duration,q=.8){
      const {voice,filter,level}=filtered('bandpass',start,q);
      filter.frequency.exponentialRampToValueAtTime(end,ctx.currentTime+duration);
      envelope(level,peak,attack,duration);
      voice.start(ctx.currentTime,Math.random()*.65);
      voice.stop(ctx.currentTime+duration);
    }
    const strings=new Map();
    function damp(note){
      const voice=strings.get(note);
      if(!voice)return;
      strings.delete(note);
      voice.level.gain.setTargetAtTime(0,ctx.currentTime,.045);
      for(const osc of voice.oscillators)osc.stop(ctx.currentTime+.2);
    }
    function clearKeys(){for(const note of strings.keys())damp(note)}
    function playEffect(kind){
      switch(kind){
        case 'step':
          rustle(270+Math.random()*70,105,.61,.008,.19);
          rustle(2250,650,.071,.005,.095);
          break;
        case 'jump':rustle(355,1730,.25,.055,.31);break;
        case 'land':
          rustle(244,87,.87,.012,.36);
          rustle(1250,560,.15,.006,.16);
          break;
        case 'door':
          rustle(186,307,.43,.22,1.2,2.4);
          rustle(860,270,.14,.026,.56);
          break;
        case 'secret':rustle(1800,5600,.093,.04,.44);break;
        default:{
          if(kind==='keys-off')return clearKeys();
          const match=/^(key|release):(\d+)$/.exec(kind);
          if(!match)return;
          const note=Number(match[2]);
          if(note<21||note>108)return;
          damp(note);
          if(match[1]==='release')return;
          if(strings.size>=12)damp(strings.keys().next().value);
          const hz=440*2**((note-69)/12);
          const voice={level:ctx.createGain(),oscillators:[]};
          voice.level.connect(master);
          strings.set(note,voice);
          rustle(3100,640,.04,.003,.052);
          for(const [partial,amplitude,decay] of [[1,.25,5],[2.002,.115,2.1],[3.006,.064,1.28],[5.027,.034,.5]]){
            if(hz*partial>=ctx.sampleRate*.46)continue;
            const string=ctx.createOscillator(),level=ctx.createGain();
            string.frequency.value=hz*partial;
            const duration=decay*Math.min(1.6,Math.sqrt(400/hz));
            envelope(level,amplitude,.005,duration);
            string.connect(level).connect(voice.level);
            voice.oscillators.push(string);string.start();string.stop(ctx.currentTime+duration);
            if(partial===1)string.onended=()=>{if(strings.get(note)===voice)strings.delete(note)};
          }
        }
      }
    }
    return {mix,playEffect};
  }
  function effectLevel(){
    return wanted&&activeAudio&&!document.hidden?Number(volume.value)*distance:0;
  }
  if(atrium){
    document.addEventListener('museum-air',event=>{
      air=event.detail;
      effects?.mix(effectLevel());
    });
    document.addEventListener('museum-effect',event=>{
      if(event.detail==='keys-off'||String(event.detail).startsWith('release:'))return effects?.playEffect(event.detail);
      if(effects&&effectLevel()>0&&context.state==='running')effects.playEffect(event.detail);
    });
  }
  function fade(level){
    effects?.mix(effectLevel());
    level=changing||atrium&&document.querySelector('.concert[open]')?0:level*distance*(reading?.42:1);
    if(atrium)music.muted=distance===0;
    if(!gain){music.volume=level;return}
    gain.gain.setTargetAtTime(level,context.currentTime,atrium?.19:.13);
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
    if(atrium){
      activeAudio=active;
      if(active&&context&&!effects)effects=soundscape(context);
      effects?.mix(effectLevel());
    }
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
  function playing(){
    if(atrium&&document.hidden){pause();state(false);return}
    if(!wanted||music.paused||!music.src.endsWith("/"+track+".mp3"))return;
    fade(Number(volume.value));
    state(true);
    save('activa','1');
  }
  async function play(){
    const request=++attempt;
    clearTimeout(timer);
    changing=false;
    wanted=true;
    // A background tab can receive pageshow before its first visibilitychange.
    if(atrium&&document.hidden)return;
    choosePlayer();
    if(restart||music.error||!music.src||!music.src.endsWith("/"+track+".mp3")){
      // A fresh visit to the ring begins a fresh act. Pausing or hiding the
      // tab during the act keeps the same player and position.
      restart=false;
      music.src='/audio/'+track+'.mp3';
      // Safari can issue a second Range request even inside a buffered segment.
      const element=music,source=element.src;
      const point=track==='circo'?0:Number(read('tiempo-'+track));
      const resume=point>0&&canResume(source);
      music.onloadedmetadata=async()=>{
        if(await resume&&music===element&&music.src===source&&wanted&&!changing&&music.currentTime<1&&point<music.duration){
          music.currentTime=point;
        }
      };
    }
    try{
      if(!context && window.AudioContext && navigator.userActivation?.isActive){
        music.volume=1;
        context=new AudioContext();
        gain=context.createGain();
        gain.gain.value=0;
        gain.connect(context.destination);
        main.volume=1;
        context.createMediaElementSource(main).connect(gain);
        if(stage&&!singlePlayer){
          stage.volume=1;
          connectStage();
          if(singlePlayer&&music===stage)return play();
        }
      }
      // On iOS both calls need to happen inside the same gesture.
      if(atrium&&context&&context.state!=='running'){
        await Promise.all([context.resume(),music.play()]);
      }else if(context&&context.state!=='running')await context.resume();
      if(request!==attempt||!wanted||context&&context.state!=='running')return;
      if(!gain)fade(Number(volume.value));
      await music.play();
      if(request!==attempt||!wanted)return;
      playing();
    }catch(error){
      if(request!==attempt||!music.paused)return;
      // Some WebKit versions unlock just the first media element.
      if(music===stage&&!singlePlayer&&error?.name==='NotAllowedError'){
        singlePlayer=true;
        return play();
      }
      state(false);
      button.title='Reintentar · '+tracks[index];
    }
  }
  if(atrium){
    // Follow the visitor when they open a folio in another tab.
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){
        attempt++;
        if(!music.paused)pause();
        state(false);
      }else if(wanted&&canStart())play();
    });
    const root=button.closest('#atrio');
    root.musicTime=name=>{
      if(name!==track||!wanted||changing||!activeAudio||music.paused||music.muted||
        (context&&context.state!=='running')||
        !Number(volume.value)||document.hidden||!music.src.endsWith('/'+name+'.mp3'))return null;
      return music.currentTime;
    };
    // Local spectral-flux maxima in the mariachi master, in milliseconds
    // relative to the 120 BPM grid. 185 ms bridges a rest with no clear onset.
    const attack=[
      200,195,185,175,175,190,210,190,220,195,160,195,175,200,200,200,
      185,205,195,195,185,195,190,205,220,220,220,200,215,220,205,205,
      200,195,175,180,170,175,175,190,215,200,155,205,190,185,195,195,
      185,205,185,175,190,200,200,200,200,185,185,195,175,195,175,195,
      170,185,180,175,185,185,175,165,170,185,175,160,150,185,200,185,
      195,185,190,190,165,185,200,185,155,185,185,170,170,185,180,150,
      170,185,180,170,185,185,175,170,170,185,175,185,190,185,205,210,
      195,185,190,190,165,185,190,170,160,185,200,190,170,185,195,180
    ];
    function onset(n){return n*500+attack[(n+attack.length)%attack.length]}
    root.musicBeat=()=>{
      const time=root.musicTime('tenampa');
      if(time===null)return null;
      const ms=time*1000;
      let n=Math.floor(ms/500);
      if(ms<onset(n))n--;
      return n+1+(ms-onset(n))/(onset(n+1)-onset(n));
    };
    const soften=()=>{
      reading=!!root.querySelector('.view-art[open],.letter[open]');
      if(wanted)fade(Number(volume.value));
    };
    for(const dialog of root.querySelectorAll('.view-art,.letter')){
      new MutationObserver(soften).observe(dialog,{attributes:true,attributeFilter:['open']});
    }
  }
  if(room)window.addEventListener('museum-exit',()=>fade(0));
  button.onclick=()=>{
    if(music.error||music.paused||!wanted){preference(false);return play()}
    clearTimeout(timer);changing=false;
    wanted=false;
    state(false);
    preference(true);
    fade(0);
    timer=setTimeout(pause,550);
  };
  // El navegador decide si permite sonido. No reintentar tras una pausa voluntaria.
  const canStart=()=>path!=='/conoceme/'&&!muted()&&(atrium||read('activa')==='1'||(home&&read('activa')!=='0'));
  window.addEventListener('pageshow',()=>{
    state(false);
    if(canStart())play();
  });
  function unlock(event){
    if((changing&&!music.paused)||!event.isTrusted||event.repeat||event.target.closest?.('#sound,#sound-reading,.music-volume'))return;
    if(wanted&&(music.paused||context?.state==='suspended'||context?.state==='interrupted')&&canStart())play();
    else if(wanted&&!music.paused&&!gain&&window.AudioContext&&navigator.userActivation?.isActive)play();
  }
  for(const type of ['click','keydown','touchend'])document.addEventListener(type,unlock,{passive:true});
  window.addEventListener('pagehide',()=>{
    clearTimeout(timer);
    attempt++;
    wanted=false;
    if(music.src&&!music.paused)pause();
    state(false);
  });
})();