(() => {
 const form=document.querySelector('#unlock');
 const replies=[
   'La puerta permanece cerrada.',
   'Nadie abre al otro lado.',
   'Aún no es posible entrar.',
   'El umbral sigue en silencio.'
 ];
 let i=0;
 form.onsubmit=e=>{
   e.preventDefault();
   form.reset();
   const status=form.querySelector('[role=status]');
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     status.animate([{opacity:0},{opacity:1}],{duration:360});
   status.textContent=replies[i++%replies.length];
 };
 form.querySelector('input').disabled=form.querySelector('button').disabled=false;
})();
