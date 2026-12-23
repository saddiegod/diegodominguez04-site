(() => {
 const form=document.querySelector('#unlock');
 const replies=[
   'La llave gira. La puerta, no.',
   'El cerrojo ha olvidado todas las llaves.',
   'Del otro lado, otra puerta cerrada.',
   'El muro no recuerda la entrada.'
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
