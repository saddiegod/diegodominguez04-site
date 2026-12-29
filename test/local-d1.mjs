import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function localDB(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync('server/schema.sql','utf8'));
  return {
    close:()=>db.close(),
    prepare(sql){
      const stmt=db.prepare(sql);
      return {bind:(...params)=>({
        first:async()=>stmt.get(...params),
        all:async()=>({results:stmt.all(...params)}),
        run:async()=>({meta:stmt.run(...params)})
      })};
    }
  };
}