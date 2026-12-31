// Folio 045. Keep existing bookmarks, annotations and local votes after the rename.
(()=>{
  const current='poema-valentine';
  const old=/^poema-va[ln]entine-s-day$/;
  const canonical=value=>old.test(value?.slice?.(1))?'#'+current:value;
  if(/^\/365\/va[ln]entine-s-day\/?$/.test(location.pathname)){
    location.replace('/365/valentine/'+location.search);
    return;
  }
  if(canonical(location.hash)!==location.hash)history.replaceState(history.state,'',location.pathname+location.search+'#'+current);
  function upgrade(items){
    if(!items||typeof items!=='object'||items[current]!=null)return false;
    const key=Object.keys(items).find(k=>old.test(k));
    if(!key)return false;
    items[current]=items[key];
    return true;
  }
  window.restoreFolio045=data=>{
    upgrade(data.entries);
    upgrade(data.votes);
    data.last=canonical(data.last);
  };
  try{
    const bookmark=localStorage.getItem('365-ultimo-poema');
    if(canonical(bookmark)!==bookmark)localStorage.setItem('365-ultimo-poema',canonical(bookmark));
    const point=JSON.parse(localStorage.getItem('365-punto-de-lectura'));
    if(old.test(point?.id))localStorage.setItem('365-punto-de-lectura',JSON.stringify({...point,id:current}));
  }catch{}
  for(const key of ['365-cuaderno-v1','365-estrellas-v1'])try{
    const data=JSON.parse(localStorage.getItem(key));
    if(upgrade(data))localStorage.setItem(key,JSON.stringify(data));
  }catch{}
})();
