(() => {
 const form=document.querySelector('#unlock');
 const replies=[
   'La puerta sigue cerrada. Del otro lado acaba de pasar un tren.',
   'No hay paso. La estación quedó al oeste, después del último pino.',
   'La cerradura no reconoce palabras. Sigue cerrada.',
   'No se abre. Hasta aquí llega la tinta.'
 ];
 let i=0;
 form.onsubmit=e=>{
   e.preventDefault();
   form.reset();
   form.querySelector('[role=status]').textContent=replies[i++%replies.length];
 };
 form.querySelector('input').disabled=form.querySelector('button').disabled=false;
})();
