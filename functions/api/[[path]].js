import {databases} from '../../server/lib/d1.mjs';
import {json} from '../../server/lib/api.mjs';
import * as rate from '../../server/functions/rate.mjs';
import * as report from '../../server/functions/report.mjs';
import * as comment from '../../server/functions/comment.mjs';
import * as exhibitions from '../../server/functions/exhibitions.mjs';
import * as punto from '../../server/functions/punto.mjs';
import * as unlock from '../../server/functions/unlock.mjs';

const endpoints=new Map([rate,report,comment,exhibitions,punto,unlock].map(api=>[api.config.path,api]));
export function onRequest({request,env}){
  const api=endpoints.get(new URL(request.url).pathname);
  if(!api)return json({},404);
  if(api.config.method&&request.method!==api.config.method)return json({},405,{Allow:api.config.method});
  const ip=request.headers.get('CF-Connecting-IP');
  return databases.run(env.DB,()=>api.default(request,{ip}));
}