import {json,safe} from '../lib/api.mjs';
import {report} from '../lib/store.mjs';
export const config={path:'/api/report',method:'GET'};
export default safe(async ()=>json(await report()));
