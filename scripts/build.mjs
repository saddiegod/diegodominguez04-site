import { readdirSync, readFileSync, mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const read = file => readFileSync(file, 'utf8');
const parts = Object.fromEntries(['head','header','footer'].map(name => [name, read('src/_partials/'+name+'.html')]));
const urls = [];
const origin = 'https://diegodominguez04.com';
rmSync('dist', {recursive:true, force:true});
mkdirSync('dist');
function build(dir = '') {
  for (const item of readdirSync(join('src',dir),{withFileTypes:true})) {
    if (item.name.startsWith('_')) continue;
    const name = join(dir,item.name);
    if(item.isDirectory()){build(name);continue;}
    mkdirSync(dirname(join('dist',name)),{recursive:true});
    if(!name.endsWith('.html')){cpSync(join('src',name),join('dist',name));continue;}
    const url = '/' + name.replace(/index\.html$/,'');
    let page = read(join('src',name)).replace(/<!-- (head|header|footer) -->/g,(_, key)=>{
      if(key !== 'header') return parts[key];
      return parts.header.replaceAll('href="'+url+'">','href="'+url+'" aria-current="page">');
    });
    page = page.replace(/(href|src)="(\/(?:js|css)\/[^"?]+)"/g, (_,attr,url) => {
      const version = createHash('sha256').update(read('src'+url)).digest('hex').slice(0,12);
      return attr+'="'+url+'?v='+version+'"';
    });
    writeFileSync(join('dist',name),page);
    if (!name.endsWith('index.html') || /^\/(punto|reporte|archivo)\//.test(url)) continue;
    const date = execFileSync('git',['log','-1','--format=%cs','--','src/'+name],{encoding:'utf8'}).trim();
    urls.push('<url><loc>'+origin+url+'</loc>'+(date?'<lastmod>'+date+'</lastmod>':'')+'</url>');
  }
}
build();
cpSync("data","dist/data",{recursive:true});
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('\n')+'</urlset>\n');
