// Optional art pipeline. Run after npm run build with Playwright WebKit
// and ImageMagick available. No network access or runtime dependency.
const {readFileSync,writeFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {webkit}=require('playwright');

async function generate(){
  const page=readFileSync('dist/museo/sala/index.html','utf8');
  const rooms=JSON.parse(page.match(/data-gallery="([^"]+)"/)[1].replaceAll('&quot;','"'));
  const sources=rooms.flatMap((r,i)=>r.works.map(({cover,size})=>({cover,size,i})));
  const browser=await webkit.launch();
  try{
    const tab=await browser.newPage();
    const tile=228,cols=8;
    const width=tile*cols,height=tile*Math.ceil(sources.length/cols);
    await tab.evaluate(({width,height})=>{
      const c=document.createElement('canvas');
      c.width=width;c.height=height;
      window.ctx=c.getContext('2d');
    },{width,height});
    const images={};
    for(const [index,{cover,size,i}] of sources.entries()){
      const bytes=readFileSync('dist'+cover);
      const url='data:image/'+(cover.endsWith('svg')?'svg+xml':'webp')+';base64,'+bytes.toString('base64');
      images[cover]=await tab.evaluate(async({index,size,url,tile,cols,i})=>{
        const art=new Image();
        art.src=url;
        await art.decode();
        const m=(tile-12)/Math.max(...size);
        const w=Math.round(m*size[0]),h=Math.round(m*size[1]);
        const x=index%cols*tile,y=Math.floor(index/cols)*tile;
        const left=x+Math.round((tile-w)/2),top=y+Math.round((tile-h)/2);
        ctx.fillStyle=i===1?'#101930':i===2?'#1b1c22':'#f3e9d5';
        ctx.fillRect(x,y,tile,tile);
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(art,left,top,w,h);
        return [left,top,w,h];
      },{index,size,url,tile,cols,i});
    }
    const png=await tab.evaluate(()=>ctx.canvas.toDataURL().split(',')[1]);
    const data=execFileSync('convert',['png:-','-quality','88','webp:-'],{input:Buffer.from(png,'base64'),maxBuffer:4e6});
    const version=createHash('sha256').update(data).digest('hex').slice(0,12);
    writeFileSync('src/img/atrio/miniaturas.webp',data);
    writeFileSync('atrio/miniaturas.json',JSON.stringify({version,width,height,images},null,2)+'\n');
  }finally{await browser.close()}
}
generate().catch(e=>{console.error(e);process.exitCode=1});
