// A guest in the Tenampa recognises the repetition of her drinking animation.
export function encounter(root,player,storage){
  const dialog=document.createElement('dialog');
  dialog.className='guest';
  dialog.setAttribute('aria-label','La clienta del Tenampa');
  dialog.innerHTML='<form method="dialog"><button aria-label="Cerrar">×</button></form><small>EL TENAMPA · MESA 05</small><p></p><div></div>';
  root.querySelector('.paseo').append(dialog);
  let awake=false;
  try{awake=storage.getItem('museo:brindis')==='1'}catch{}
  const line=(text,...options)=>{
    dialog.querySelector('p').textContent=text;
    const actions=dialog.querySelector('div');
    actions.replaceChildren();
    for(const [name,next] of options){
      const button=document.createElement('button');
      button.textContent=name;button.onclick=next;actions.append(button);
    }
  };
  dialog.onclose=player.wake;
  const leave=()=>dialog.close();
  function talk(a){
    player.stop();
    const finish=()=>{
      awake=a.awake=true;
      try{storage.setItem('museo:brindis','1')}catch{}
      line('Acaba de pasar el compás. Mira mi mano. Esta vez decidí no beber.', ['Brindar por ella',leave]);
    };
    if(awake)line('¡Volviste! Desde que dejé de levantar la copa me he dedicado a contar cuántas veces se equivoca el violinista. Ninguna. Me preocupa.', ['Guardar el secreto',leave]);
    else line('¿Te fijaste? Cada diecinueve tiempos levanto la copa. Llevo toda la noche aquí y el vaso sigue lleno.', ['¿Y si no la levantas?',()=>line('Un momento… tú puedes salir de aquí. A mí me pusieron junto a la barra. ¿Soy un personaje de tu juego?', ['Tú decides qué hacer ahora',finish],['Esperar otro compás',leave])],['Seguir caminando',leave]);
    dialog.showModal();
  }
  return {talk,update(a,p){
    if(a?.key!=='tenampa')return false;
    a.awake=awake;
    const dx=p.x-(a.wall+6.38),dz=p.z-(a.mid+4.46),d=Math.hypot(dx,dz);
    a.guestDistance=d;
    a.facing=d<3.7?Math.atan2(dz,-dx):null;
    return d<3.3&&dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)>.86*d;
  }};
}
