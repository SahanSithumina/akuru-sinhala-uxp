// Offline renderer. See WEBSITE.md for prerequisites.
const { chromium } = require('playwright');
const sharp = require('sharp');
const { pathToFileURL } = require('node:url');
const { join } = require('node:path');
const fs = require('node:fs');
const W = 1440, H = 810;
const out = join(__dirname, '../../docs');
async function capture(browser) {
  const page = await browser.newPage({ viewport: {width:W,height:H} });
  // Replace just the CEP host, intercepting the actual payload sent by New text layer.
  await page.addInitScript(() => {
    if (window === top) return;
    window.__adobe_cep__ = { evalScript(command, reply) {
      if (command.startsWith('AkuruPanel.write(false,')) {
        window.layer = JSON.parse(command.slice(command.indexOf(',')+1,-1));
        reply('OK:FMMalithix');
      }
    }};
  });
  await page.goto(pathToFileURL(join(__dirname,'workspace.html')).href);
  const panel=page.frames()[1];
  await panel.evaluate(()=>document.getElementById('input').style.caretColor='transparent');
  await page.evaluate(async()=>{
    const font=new FontFace('Headline','local("FMMalithix"),local("FMMalithi"),local("FM Malithi")');
    document.fonts.add(await font.load());
    q('#words').style.fontFamily='Headline';
  });
  const shots=[];
  async function snap(t) {
    shots.push([t,(await page.screenshot({animations:'disabled'})).toString('base64')]);
  }
  const box = async (sel,root=page)=>root.locator(sel).boundingBox();
  const center = b=>[b.x+b.width/2,b.y+b.height/2];
  const menu=center(await box('#window'));
  await snap(0);
  await page.evaluate(()=>openWindow());
  await snap(.88);
  const ext=await box('#ext');
  await page.evaluate(()=>{q('#ext').className='active';q('#sub').hidden=false});
  await snap(1.52);
  const sub=center(await box('#sub div'));
  await page.evaluate(()=>q('#sub div').className='active');
  await snap(2.15);
  await page.evaluate(()=>openPanel());
  await snap(2.47);
  const field=await box('#input',panel);
  const input=[field.x+48,field.y+21];
  await panel.locator('#input').click();
  await snap(3.7);
  const keys='aayuboowan';
  for(let n=1;n<=keys.length;n++){
    await panel.fill('#input',keys.slice(0,n));
    await snap(4+n*.177);
  }
  const create=center(await box('#new',panel));
  await panel.locator('#new').hover();
  await snap(7.26);
  await panel.click('#new');
  const words=await panel.evaluate(()=>window.layer);
  if(!words) throw Error('No encoded text returned by plugin');
  await snap(7.65);
  const headline=await page.evaluate(text=>{
    const a=q('#words');
    a.textContent=text;
    a.style.left='0';a.style.top='0';
    a.style.fontSize=104*472/a.offsetWidth+'px';
    const {width,height}=a.getBoundingClientRect();
    return [width,height];
  },words);
  // Keep the type layer separate so dragging can be animated between keyframes.
  const title=(await page.locator('#words').screenshot({omitBackground:true,style:
    'body{background:transparent} canvas{opacity:0} #poster{box-shadow:none} #poster div:not(#words){visibility:hidden}'})).toString('base64');
  const [tw,th]=headline;
  const drag=[306+tw/2,414+th/2], drop=[553,128+147];
  const cursor=[
    [0,396,277],[.82,...menu],[1,...menu],[1.6,ext.x+150,ext.y+16],[1.77,ext.x+213,ext.y+16],
    [2.14,...sub],[2.45,...sub],[3.55,...input],[3.84,...input],[4.4,1277,323],
    [6.02,1281,345],[6.54,1200,490],[7.31,...create],[7.8,...create],
    [8.93,...drag],[9.3,...drag],[10.53,...drop],[10.88,...drop],[11.78,940,503],[14,940,503]
  ];
  console.log({menu,sub,input,create,headline,words});
  return {shots,cursor,drag,drop,tw,th,title};
}
// Pack the workspace once, then only the dropdown and panel regions that change.
async function pack({shots,cursor,drag,drop,tw,th,title}) {
  const tiles=[], frames=[];
  const atlasWidth=1536;
  let x=0,y=0,rowHeight=0;
  async function tile(source,left,top,width,height) {
    const input=await sharp(Buffer.from(source,'base64')).extract({left,top,width,height}).png().toBuffer();
    if (x+width>atlasWidth) { x=0; y+=rowHeight+2; rowHeight=0; }
    const rect=[x,y,left,top,width,height];
    tiles.push({input,top:y,left:x});
    rowHeight=Math.max(height,rowHeight);
    x+=width+2;
    return rect;
  }
  for(const [time,source] of shots) {
    const area=time===0?[0,0,W,H]:time<2.47?[490,0,500,710]:[1062,75,378,735];
    frames.push([Number(time.toFixed(3)),...await tile(source,...area)]);
  }
  const text=await tile(title,0,0,Math.floor(tw),Math.floor(th));
  const info={frames,cursor,drag,drop,text};
  await sharp({create:{width:atlasWidth,height:y+rowHeight,channels:4,background:'#0000'}})
    .composite(tiles).webp({quality:94}).toFile(join(out,'workspace.webp'));
  fs.writeFileSync(join(out,'workspace.js'),'const workspace = '+JSON.stringify(info)+';\n');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{await pack(await capture(browser));}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
