import {randomBytes} from 'node:crypto';
import {input,json,safe,validSubmission} from '../lib/api.mjs';
import {allow,digest,store,update} from '../lib/store.mjs';
import {configured,mail} from '../lib/mail.mjs';
export const config={path:'/api/exhibitions'};
const site='https://diegodominguez2004.com';
export default safe(async(request,context)=>{
  if(request.method==='GET')return json({available:configured() && process.env.CONTEXT==='production'});
  if(request.method!=='POST'||request.headers.get('origin')!==new URL(request.url).origin)return json({},403);
  const data=await input(request);
  if(!data)return json({},400);
  if(!(await allow(context,'exhibitions',8)))return json({},429);
  const db=store();
  if(['confirm','cancel'].includes(data.action)){
    if(!/^[a-f0-9]{64}$/.test(data.token))return json({},400);
    const key='tokens/'+await digest(data.action,data.token);
    const ref=await db.get(key,{type:'json'});
    if(!ref)return json({},400);
    const changed=await update(db,ref.path,old=>{
      if(!old||old.version!==ref.version)return null;
      if(data.action==='cancel')return {version:randomBytes(16).toString('hex'),active:false};
      if(old.until<Date.now())return null;
      return {...old,active:true,confirmed:new Date().toISOString()};
    });
    if(changed)await db.delete(key);
    return json({ok:changed},changed?200:400);
  }
  if(!configured()||process.env.CONTEXT!=='production')return json({},503);
  const email=String(data.email||'').trim().toLowerCase();
  if(!validSubmission(data)||data.consent!==true||email.length>254||!/^[^\s@,;<>]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email))return json({},400);
  const path='avisos/'+await digest('email',email);
  const version=randomBytes(16).toString('hex'),confirm=randomBytes(32).toString('hex'),cancel=randomBytes(32).toString('hex');
  const now=Date.now();
  const pending=await update(db,path,old=>old?.active||old?.sent>now-3600000?null:{
    email,version,cancel,active:false,sent:now,until:now+86400000,consent:'exposiciones-v1'
  });
  if(pending){
    for(const [action,token] of [['confirm',confirm],['cancel',cancel]]){
      await db.setJSON('tokens/'+await digest(action,token),{path,version});
    }
    try {
      await mail(email,'Confirma los avisos de exposiciones',`Solo recibirás avisos de nuevas exposiciones de Diego Domínguez.\n\nConfirmar en 24 horas\n${site}/correspondencia/#confirm=${confirm}\n\nCancelar\n${site}/correspondencia/#cancel=${cancel}`,'confirmation/'+version);
    } catch {
      await update(db,path,old=>old?.version===version&&!old.active?{active:false,version}:null);
      return json({},503);
    }
  }
  return json({ok:true});
});
