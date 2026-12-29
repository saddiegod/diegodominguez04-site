import {json} from '../lib/api.mjs';
import {report} from '../lib/store.mjs';
export const config={path:'/api/report',method:'GET'};
export default async function(){
  try { return json(await report()); }
  catch (error) {
    console.error('Reporte no disponible',error.name);
    return json({error:'Reporte no disponible.'},503);
  }
}
