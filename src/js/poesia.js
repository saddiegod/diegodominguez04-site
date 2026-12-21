(() => {
  const page=document.querySelector('.painting,[data-exhibition-reader]');
  if(!page)return;
  const mobile=matchMedia('(max-width:760px), (max-height:520px) and (max-width:960px)');
  const exhibition=page.hasAttribute('data-exhibition-reader');
  const paper=exhibition?page.querySelector('.fases-paper'):page;
  const content=page.querySelector('.reader-verses');
  const options=document.querySelector('.piece-tools,.fases-controls');
  const toggle=document.createElement('button');
  toggle.type='button';
  toggle.className='view-choice';
  toggle.textContent='Ampliar texto';
  toggle.hidden=true;
  let natural=false,frame;
  const fit=()=>{
    const active=(mobile.matches||page.matches(".antesala-de-mi-muerte")&&innerWidth<=899)&&!page.matches(".psicopata-americano,.perfido-lucido-ludico,.meliflua-melopea-musitando")&&!page.hasAttribute('data-simple-mode');
    if(toggle.hidden === active)toggle.hidden=!active;
    if(!exhibition && active && !natural && options.previousElementSibling!==page)page.after(options);
    if(!exhibition && (!active||natural) && options.previousElementSibling===page)page.closest('article').before(options);
    document.body.classList.toggle('first-look',active);
    page.classList.toggle('composed',active&&!natural);
    if(!active||natural)return;
    page.style.minHeight="0";
    page.classList.remove('tight');
    const bottom=document.querySelector('.viewport-ruler').getBoundingClientRect().height;
    page.style.setProperty("--breath","0px");
    const top=page.getBoundingClientRect().top;
    const fits=size=>{
      page.style.setProperty('--poem-size',size+'px');
      return paper.getBoundingClientRect().bottom-top<=bottom-3 &&
        content.scrollWidth<=content.clientWidth+1;
    };
    // Measure the real line breaks, including the loaded typeface and current scene.
    if(!fits(14))page.classList.add('tight');
    let low=14,high=21;
    for(let i=0;i<7;i++){
      const mid=(low+high)/2;
      if(fits(mid))low=mid;else high=mid;
    }
    fits(low);
    // Give long unsegmented dialogues their natural leading at the reading floor.
    if(low===14&&page.matches('.absurdo'))page.classList.remove('tight');
    page.style.removeProperty("min-height");
    const spare=bottom-(paper.getBoundingClientRect().bottom-top);
    if(magnify&&magnify.hidden!==(low>=15))magnify.hidden=low>=15;
    page.style.setProperty('--breath',Math.max(0,spare/2-2)+'px');
  };
  const magnify=page.matches('.absurdo')?document.createElement('button'):null;
  if(magnify){
    magnify.type='button';
    magnify.className='expand-dialogue';
    magnify.textContent='Ampliar';
    magnify.onclick=()=>{switchMode(true);page.scrollIntoView({behavior:'instant'})};
    page.querySelector('.mirror').append(magnify);
  }
  const schedule=()=>{
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(fit);
  };
  const ruler=document.createElement('div');
  ruler.className='viewport-ruler';
  document.body.append(ruler);
  function switchMode(on){
    natural=on;
    toggle.textContent=natural?'Ajustar a pantalla':'Ampliar texto';
    toggle.setAttribute('aria-pressed',String(natural));
    fit();
  }
  toggle.onclick=()=>{
    switchMode(!natural);
    page.scrollIntoView({block:'start',behavior:'instant'});
  };
  options.append(toggle);

  options.addEventListener('click',e=>{
    if(e.target.closest('[data-step-size],[data-size]')&&mobile.matches)switchMode(true);
  });
  new ResizeObserver(schedule).observe(ruler);
  new MutationObserver(schedule).observe(page,{subtree:true,attributes:true,attributeFilter:['hidden','open','data-simple-mode','data-filo-escaped']});
  window.addEventListener('resize',schedule);
  page.addEventListener('load',schedule,true);
  document.fonts.ready.then(schedule);
  window.addEventListener('DOMContentLoaded',fit);
})();
