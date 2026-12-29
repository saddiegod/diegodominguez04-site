import {env} from './api.mjs';
export const configured=()=>Boolean(process.env.RESEND_API_KEY && process.env.NOTIFY_FROM);
export async function mail(to,subject,text,id){
  const response=await fetch('https://api.resend.com/emails',{
    method:'POST',headers:{Authorization:'Bearer '+env('RESEND_API_KEY'),'Content-Type':'application/json','Idempotency-Key':id},
    body:JSON.stringify({from:env('NOTIFY_FROM'),to:[to],subject,text})
  });
  if(!response.ok)throw Error('Correo no enviado');
}
