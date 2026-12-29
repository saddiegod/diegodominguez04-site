import {AsyncLocalStorage} from 'node:async_hooks';
import {randomUUID} from 'node:crypto';

export const databases=new AsyncLocalStorage();
export function store(){
  const db=databases.getStore();
  if(!db)throw Error('Falta DB');
  const query=(sql,...args)=>db.prepare(sql).bind(...args);
  const read=key=>query('SELECT value,etag FROM lectura WHERE key=?',key).first();
  async function set(key,value,opts={}){
    const id=randomUUID();
    const statement=opts.onlyIfMatch
      ?query('UPDATE lectura SET value=?,etag=? WHERE key=? AND etag=?',value,id,key,opts.onlyIfMatch)
      :query('INSERT INTO lectura(key,value,etag) VALUES(?,?,?) ON CONFLICT(key) DO '+
        (opts.onlyIfNew?'NOTHING':'UPDATE SET value=excluded.value,etag=excluded.etag'),key,value,id);
    return {modified:(await statement.run()).meta.changes===1};
  }
  return {
    async get(key,opts={}){
      const row=await read(key);
      return row?(opts.type==='json'?JSON.parse(row.value):row.value):null;
    },
    async getWithMetadata(key){
      const row=await read(key);
      return row?{data:JSON.parse(row.value),etag:row.etag}:null;
    },
    set,setJSON:(k,v,o)=>set(k,JSON.stringify(v),o),
    delete:k=>query('DELETE FROM lectura WHERE key=?',k).run(),
    async list({prefix}){
      return {blobs:(await query('SELECT key FROM lectura WHERE substr(key,1,?)=?',prefix.length,prefix).all()).results};
    }
  };
}