const names=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
const letters='awsedftgyhujkolp';
export function instrument(page,sound,emit){
  const panel=document.createElement('div');
  panel.className='instrument';
  panel.innerHTML=`<div class="pcontrols"><button data-audio></button><button data-pedal aria-pressed="false">Pedal</button><button data-fit>88 teclas</button></div>
    <div class="manual"><div class="ivories" role="group" aria-label="Piano de 88 teclas"></div></div>
    <div class="register"><button aria-label="Bajar una octava">−</button><input aria-label="Registro del piano" type="range" min="0" step="1"><button aria-label="Subir una octava">+</button></div>
    <small>La₀ – Do₈ · <span>Desliza el control para cambiar de registro</span></small>`;
  page.querySelector('a').before(panel);
  const get=s=>panel.querySelector(s),keys=get('.ivories'),range=get('input'),pedal=get('[data-pedal]'),audio=get('[data-audio]'),fit=get('[data-fit]');
  const notes=[],held=new Map(),ring=new Set();
  let white=0,wide=false,active=false,start=23,span=14;
  function off(id){
    const btn=held.get(id);
    if(!btn)return;
    held.delete(id);
    if([...held.values()].includes(btn))return;
    btn.classList.remove('down');
    if(pedal.getAttribute('aria-pressed')==='true')ring.add(btn);
    else emit('release:'+btn.dataset.note);
  }
  function play(id,btn){
    if(held.get(id)===btn)return;
    off(id);
    if(!btn)return;
    ring.delete(btn);held.set(id,btn);btn.classList.add('down');
    emit('key:'+btn.dataset.note);
  }
  function silence(){
    for(const id of held.keys())off(id);
    ring.clear();emit('keys-off');
  }
  for(let n=21;n<=108;n++){
    const key=document.createElement('button'),name=names[n%12],oct=Math.floor(n/12)-1;
    const black=name.includes('♯');
    key.dataset.note=n;key.dataset.white=white;
    key.setAttribute('aria-label',name.replace('♯',' sostenido')+' '+oct);
    key.className=black?'ebony':'ivory';
    key.style.left=(white-(black?.31:0))*100/52+'%';
    if(!black){white++;key.textContent=name+(name==='Do'?oct:'')}
    key.onclick=e=>{if(!e.detail){play('access',key);setTimeout(()=>off('access'),380)}};
    notes.push(key);keys.append(key);
  }
  function layout(){
    if(!active)return;
    span=wide?52:Math.max(7,Math.min(27,Math.floor(panel.clientWidth/34)));
    start=Math.max(0,Math.min(52-span,start));range.max=52-span;range.value=start;
    keys.style.width=5200/span+'%';keys.style.transform='translateX('+(-start*100/52)+'%)';
    for(const key of notes){
      const i=+key.dataset.white;
      key.tabIndex=i>=start&&i<start+span?0:-1;
    }
    get('.register').hidden=wide;
    get('small span').textContent=matchMedia('(pointer:fine)').matches?'Teclado · A W S E D F T G Y H U J K O L P':wide?'Toca Ampliar para volver al registro central':'Desliza el control para cambiar de registro';
    fit.textContent=wide?'Ampliar':'88 teclas';
  }
  function shift(delta){start+=delta;layout()}
  range.oninput=()=>{start=Number(range.value);layout()};
  get('.register button').onclick=()=>shift(-7);
  get('.register button:last-child').onclick=()=>shift(7);
  fit.onclick=()=>{wide=!wide;start=23;layout()};
  pedal.onclick=()=>{
    const on=pedal.getAttribute('aria-pressed')!=='true';
    pedal.setAttribute('aria-pressed',String(on));
    if(!on){for(const btn of ring)emit('release:'+btn.dataset.note);ring.clear()}
  };
  function sync(){
    const on=sound.getAttribute('aria-pressed')==='true';
    audio.textContent=on?'Silenciar':'Activar sonido';
    if(!on)silence();
  }
  audio.onclick=()=>sound.click();
  new MutationObserver(sync).observe(sound,{attributes:true,attributeFilter:['aria-pressed']});
  keys.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();keys.setPointerCapture(e.pointerId);
    play(e.pointerId,e.target.closest('[data-note]'));
  };
  keys.onpointermove=e=>{
    if(keys.hasPointerCapture(e.pointerId))play(e.pointerId,document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-note]'));
  };
  keys.onpointercancel=keys.onlostpointercapture=keys.onpointerup=e=>off(e.pointerId);
  addEventListener('keydown',e=>{
    if(!active||e.metaKey||e.ctrlKey||e.altKey)return;
    const i=letters.indexOf(e.key.toLowerCase());
    if(i<0||e.key.length!==1||e.repeat)return;
    const base=wide?60:+notes.find(k=>+k.dataset.white===start&&k.className.includes('ivory')).dataset.note;
    play(e.code,notes[base+i-21]);
  });
  addEventListener('keyup',e=>off(e.code));
  addEventListener('blur',silence);
  addEventListener('resize',layout);
  return {open(){active=true;layout();sync()},close(){if(active){active=false;silence()}}};
}
