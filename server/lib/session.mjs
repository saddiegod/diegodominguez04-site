import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
import {env} from './api.mjs';
export const lifetime=12*60*60;
export const cookie='punto_session';
export function passwordMatches(value){
  const digest=text=>createHash('sha256').update(text).digest();
  return timingSafeEqual(digest(value),digest(env('SECTION_PASSWORD')));
}
function signature(value){
  return createHmac('sha256',env('SESSION_SECRET')).update('punto:'+value).digest('base64url');
}
export function token(){
  const expires=String(Math.floor(Date.now()/1000)+lifetime);
  return expires+'.'+signature(expires);
}
export function authorized(request){
  const value=request.headers.get('cookie')?.split(';').map(item=>item.trim()).find(item=>item.startsWith(cookie+'='))?.slice(cookie.length+1);
  const [expires,mac]=value?.split('.')||[];
  if(!/^\d{10}$/.test(expires) || !/^[\w-]{43}$/.test(mac) || Number(expires)<=Date.now()/1000)return false;
  return timingSafeEqual(Buffer.from(mac),Buffer.from(signature(expires)));
}
