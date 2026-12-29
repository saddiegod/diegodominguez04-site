import {randomBytes} from 'node:crypto';
import {json,safe} from '../lib/api.mjs';
import {authorized} from '../lib/session.mjs';
export const config={path:'/api/punto',method:'GET'};
export default safe(async request=>{
  if(!authorized(request))return json({error:'Acceso cerrado.'},401,{'X-Robots-Tag':'noindex, nofollow'});
  return json({point:'.',decoration:[randomBytes(18).toString('hex'),randomBytes(27).toString('base64'),randomBytes(18).toString('hex')]},200,{'X-Robots-Tag':'noindex, nofollow'});
});
