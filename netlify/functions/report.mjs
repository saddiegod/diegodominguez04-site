import {database,json,safe} from '../lib/api.mjs';
export const config={path:'/api/report',method:'GET'};
export default safe(async ()=>json(await database('rpc/read_report',{method:'POST',data:{}}),200,{'Cache-Control':'public, max-age=60','Netlify-CDN-Cache-Control':'public, max-age=60'}));
