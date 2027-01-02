import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const audio=readFileSync('src/js/ambiente.js','utf8');

function museum(){
  const players=[],timers=new Set(),store=new Map();
  const root={querySelectorAll:()=>[]};
  const sound={closest:key=>key==='#atrio'?root:true,after(){},setAttribute(){}};
  const document=Object.assign(new EventTarget(),{
    body:{hasAttribute:()=>false},createElement:()=>({setAttribute(){}}),
    querySelector:key=>key==='#sound'?sound:null
  });
  const window=new EventTarget();
  const storage={getItem:key=>store.get(key),setItem:(k,v)=>store.set(k,String(v))};
  class Audio extends EventTarget {
    paused=true;
    currentTime=0;
    src='';
    constructor(){super();players.push(this)}
    async play(){this.paused=false;this.dispatchEvent(new Event('playing'))}
    pause(){this.paused=true}
  }
  const context={state:'running',currentTime:0,sampleRate:4,
    createBuffer:()=>({getChannelData:()=>new Float32Array(8)}),
    createGain:()=>({connect(){},gain:{cancelScheduledValues(){},setValueAtTime(){},setTargetAtTime(){}}}),
    createMediaElementSource:()=>({connect(){}}),
    async resume(){context.state='running'}
  };
  window.AudioContext=class {constructor(){return context}};
  runInNewContext(audio,{window,document,Audio,AudioContext:window.AudioContext,
    location:{pathname:'/museo/sala/'},navigator:{userActivation:{isActive:true}},
    sessionStorage:storage,localStorage:storage,
    setTimeout:fn=>{timers.add(fn);return fn},clearTimeout:fn=>timers.delete(fn)});
  return {players,context,root,window,
    effect:detail=>document.dispatchEvent(new CustomEvent("museum-effect",{detail})),
    press:()=>sound.onclick(),
    score:detail=>document.dispatchEvent(new CustomEvent('museum-score',{detail})),
    hide:hidden=>{document.hidden=hidden;document.dispatchEvent(new Event('visibilitychange'))},
    gesture:()=>document.dispatchEvent(Object.defineProperty(new Event('keydown'),'isTrusted',{value:true})),
    finish:()=>{for(const fn of [...timers]){timers.delete(fn);fn()}}
  };
}

test('Reactivar durante el cambio de sala no deja dos reproductores sonando',async()=>{
  const m=museum();
  await m.press();
  m.press();
  m.score('tenampa');
  await m.press();
  assert.equal(m.players.filter(a=>!a.paused).length,1);
  assert.equal(m.root.musicTime('tenampa'),0);
  m.hide(true);
  assert.ok(m.players.every(a=>a.paused));
});

test('Cambios rápidos y pausa de la pestaña conservan la pista principal y acotan los reproductores',async()=>{
  const m=museum();
  await m.press();
  m.score('sala');m.finish();
  m.players[0].currentTime=17;
  for(let j=0;j<30;j++){
    m.score('tenampa');m.finish();
    m.score('circo');m.score('sala');m.finish();
    assert.equal(m.root.musicTime('sala'),17);
    assert.equal(m.players.length,2);
    assert.equal(m.players.filter(a=>!a.paused).length,1);
  }
  m.hide(true);
  assert.ok(m.players.every(a=>a.paused));
  m.hide(false);
  assert.equal(m.root.musicTime('sala'),17);
});

test('El reloj de escenario se detiene ante una interrupción de audio de WebKit',async()=>{
  const m=museum();
  m.score('tenampa');m.finish();
  await m.press();
  m.context.state='interrupted';
  assert.equal(m.root.musicBeat(),null);
  m.gesture();
  assert.equal(m.context.state,"running");
});

test('Si WebKit rechaza la segunda fuente, el concierto usa el canal ya habilitado',async()=>{
  const m=museum();
  await m.press();
  m.context.createMediaElementSource=()=>{throw new Error('fuente de audio no disponible')};
  m.score('circo');m.finish();
  assert.equal(m.root.musicTime('circo'),0);
  assert.ok(m.players[0].src.endsWith('/circo.mp3'));
});

test('El piano afina las 88 teclas y apaga las voces al cerrar',async()=>{
  const m=museum(),voices=[];
  const param=()=>({setValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
  const node=()=>({connect(next){return next},start(){},stop(t){this.end=t},gain:param(),frequency:param(),Q:{}});
  Object.assign(m.context,{sampleRate:48000,createGain:node,createBufferSource:node,createBiquadFilter:node,
    createOscillator(){const osc=node();voices.push(osc);return osc}});
  await m.press();
  for(let n=21;n<=108;n++){
    m.effect('key:'+n);
    assert.ok(Math.abs(voices.at(-4).frequency.value-27.5*2**((n-21)/12))<1e-6);
  }
  assert.equal(voices.filter((v,i)=>i%4===0&&v.end>.2).length,12);
  m.effect('release:108');
  assert.equal(voices.at(-1).end,.2);
  m.effect('keys-off');
  assert.ok(voices.every(v=>v.end===.2));
});
