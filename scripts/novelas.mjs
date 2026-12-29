// El manuscrito se conserva en src. Los pliegos son pausas de composición.
export function edition(url,page){
  if(url==='/la-huida/'){
    const stanzas=[...page.matchAll(/<p class="verse">[\s\S]*?<\/p>/g)].map(m=>m[0]);
    if(stanzas.length!==18)throw Error('Revisar la extensión del adelanto autorizado');
    const sheets=[2,7,14,18].map((end,i)=>{
      const start=[0,2,7,14][i];
      return '<div class="forest-leaf">'+stanzas.slice(start,end).join('')+'</div>';
    });
    page=page.replace(stanzas.join(''),()=>sheets.join('\n'));
  }else{
    // Mantener las seis anclas, incluidas las que forman parte del diálogo.
    // Hay cambios de voz dentro de un mismo párrafo. El espacio entre ellas
    // pertenece al original y queda dentro del primer tramo.
    page=page.replace(/<p( id="(?:gerard|nadia|hector)")?>([^<]+)<\/p>/g,(whole,id='',text)=>{
      const parts=text.split(/(?<= )(?=-?[JEAMGNH]: )/);
      if(!id&&parts.length===1&&!/^-?[JEAMGNH]:/.test(text))return whole;
      const lines=parts.map(line=>{
        const role=/^-?J:/.test(line)?'question':/^-?[EAMGNH]:/.test(line)?'reply':null;
        return role?'<span class="'+role+'">'+line+'</span>':line;
      });
      return '<p'+id+(id?' class="witness"':'')+'>'+lines.join('')+'</p>';
    });
  }
  return page.replace('</head>','<link rel="stylesheet" href="/css/novelas.css"></head>');
}