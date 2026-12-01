(async () => {
  const status=document.querySelector('#report-status'), target=document.querySelector('#report-data');
  function add(tag,value,parent=target) {
    const node=document.createElement(tag); node.textContent=value; parent.append(node); return node;
  }
  try {
    const [reportResponse, poemsResponse]=await Promise.all([fetch('/api/report'),fetch('/data/poemas.json')]);
    if(!reportResponse.ok || !poemsResponse.ok) throw new Error();
    const report=await reportResponse.json(), poems=await poemsResponse.json();
    const stats=new Map(report.poems.map(p=>[p.poem_id,p]));
    const titles=new Map(poems.map(p=>[p.id,p.titulo]));
    status.textContent=report.total ? report.total+' calificaciones · Promedio '+Number(report.average).toFixed(2) : 'Todavía no hay calificaciones.';
    add('h2','Distribución de estrellas');
    const distribution=add('ul','');
    for(let stars=1;stars<=5;stars++){
      const count=Number(report.distribution[stars]||0);
      const line=add('li',stars+' ★ · '+count+' ',distribution);
      const bar=add('meter','',line); bar.max=Math.max(1,report.total); bar.value=count;
    }
    const rated=poems.filter(p=>stats.has(p.id)).sort((a,b)=>stats.get(b.id).avg-stats.get(a.id).avg);
    const line=p=>p.titulo+' · '+Number(stats.get(p.id).avg).toFixed(2)+' ('+stats.get(p.id).count+' votos)';
    for(const [heading,list] of [['Mejor calificados',rated.slice(0,5)],['Menor calificación',rated.slice(-5).reverse()]]){
      if(!list.length)continue;
      add('h2',heading); const rows=add('ol',''); list.forEach(p=>add('li',line(p),rows));
    }
    add('h2','Por poema');
    const rows=add('ul','');
    poems.forEach(p=>{const row=add('li','',rows); const link=add('a',p.titulo,row);link.href='/#'+p.id;
      row.append(document.createTextNode(stats.has(p.id)?' · '+Number(stats.get(p.id).avg).toFixed(2)+' ('+stats.get(p.id).count+' votos)':' · Sin votos'));
    });
    if(report.comments.length) add('h2','Comentarios publicados');
    for(const c of report.comments){const article=add('article','');add('h3',titles.get(c.poem_id)||c.poem_id,article);add('p',c.body,article);if(c.name)add('small',c.name,article);}
  } catch { status.textContent='El reporte todavía no está disponible.'; }
})();
