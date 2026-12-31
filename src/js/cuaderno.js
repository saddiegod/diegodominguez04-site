(async()=>{
  const key='365-cuaderno-v1', ratings='365-estrellas-v1', last='365-ultimo-poema';
  const root=document.querySelector('[data-notes]'),msg=document.querySelector('.notebook [role=status]');
  const load=k=>JSON.parse(localStorage.getItem(k)||'{}');
  try {
    const catalog=await fetch('/data/lecturas.json').then(r=>r.json());
    const poems=catalog.poems.concat(catalog.texts||[]),entries=load(key),votes=load(ratings);
    const add=(tag,text,parent=root)=>{
      const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
    };
    const read=poems.filter(p=>entries[p.id]?.status==='read');
    add('p',`${read.length} / ${poems.length} publicados leídos · ${Math.round(100*read.length/poems.length)} %`);
    function section(title,list,kind) {
      const block=add('section','');
      add('h2',title,block);
      if(!list.length) add('p','—',block);
      list.forEach(p=>{
        const row=add('p','',block);
        add('a',p.titulo,row).href=p.url;
        if(kind==='stars')row.append(' · '+'★'.repeat(votes[p.id]));
        if(kind==='verses')for(const v of entries[p.id].verses)add('blockquote',v.text,block);
      });
    }
    section('Favoritos',poems.filter(p=>entries[p.id]?.favorite));
    section('Mi antología',poems.filter(p=>entries[p.id]?.anthology));
    section('Versos',poems.filter(p=>entries[p.id]?.verses.length),'verses');
    section('Mis calificaciones',poems.filter(p=>votes[p.id]),'stars');
    section('Leídos',read);
    section('Pendientes',poems.filter(p=>entries[p.id]?.status==='pending'));
    document.querySelector('[data-export]').onclick=()=>{
      const a=document.createElement('a');
      a.download='mi-cuaderno.json';
      a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,entries,votes,last:localStorage.getItem(last)})],{type:'application/json'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    };
    document.querySelector('[data-import]').onchange=async event=>{
      try {
        const f=event.target.files[0];if(!f||f.size>5000000)throw Error();
        const incoming=JSON.parse(await f.text());
        if(incoming.version!==1||!incoming.entries||typeof incoming.entries!=='object'||Array.isArray(incoming.entries))throw Error();
        window.restoreFolio045?.(incoming);
        const merged=load(key),stars=load(ratings);
        for(const {id} of poems){
          const v=incoming.entries[id],score=incoming.votes?.[id];
          if(Number.isInteger(score)&&score>=1&&score<=5)stars[id]??=score;
          if(!v)continue;
          const item=merged[id]??={status:'',verses:[],favorite:false};
          if(['read','pending'].includes(v.status))item.status||=v.status;
          item.favorite ||= v.favorite===true;
          item.anthology ||= v.anthology===true;
          if(!Array.isArray(v.verses))throw Error();
          for(const verse of v.verses){
            const {text,start,column=0}=verse;
            if(typeof text!=='string'||!Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(column)||column<0)throw Error();
            if(!item.verses.some(a=>a.text===text&&a.start===start&&(a.column??0)===column))item.verses.push({text,start,column});
          }
        }
        localStorage.setItem(key,JSON.stringify(merged));localStorage.setItem(ratings,JSON.stringify(stars));
        if(!localStorage.getItem(last)&&catalog.poems.some(p=>'#'+p.id===incoming.last))localStorage.setItem(last,incoming.last);
        location.reload();
      } catch {msg.textContent='No se pudo importar. Revisa el archivo y el espacio disponible.'}
    };
  } catch {msg.textContent='No se pudo abrir el cuaderno en este navegador.'}
})();
