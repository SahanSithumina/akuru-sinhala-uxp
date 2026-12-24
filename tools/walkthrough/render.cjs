// Offline renderer. See WEBSITE.md for prerequisites.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
const { join } = require('node:path');
const fs = require('node:fs');
const W = 1440, H = 810, fps = 30;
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
async function render(browser,data){
  const page=await browser.newPage({viewport:{width:W,height:H}});
  await page.evaluate(async ({shots,cursor,drag,drop,tw,th,title})=>{
    async function load(base64){
      const img=new Image();img.src='data:image/png;base64,'+base64;await img.decode();return img;
    }
    for(const shot of shots) shot[1]=await load(shot[1]);
    const words=await load(title);
    const canvas=document.createElement('canvas');
    canvas.width=1440;canvas.height=810;
    const c=canvas.getContext('2d',{alpha:false});
    const ease=x=>x*x*(3-2*x);
    function at(keys,t){
      let n=1;
      while(n<keys.length-1 && keys[n][0]<t)n++;
      const a=keys[n-1],b=keys[n],k=ease(Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))));
      return b.slice(1).map((v,i)=>a[i+1]+(v-a[i+1])*k);
    }
    const camera=[[0,1,0,0],[.93,1.44,262,0],[2.4,1.44,262,0],[3.57,1.54,777,90],
      [5.92,1.54,777,90],[7.13,1.42,604,340],[7.63,1.42,604,340],
      [8.86,1,0,0],[10.9,1,0,0],[12.6,1.17,69,65],[14,1.17,69,65]];
    const arrow=new Path2D('M0 0L1 30L9 23L15 36L21 33L15 20L26 20Z');
    window.frame=(t,poster)=>{
      const [zoom,ox,oy]=at(camera,t);
      c.setTransform(zoom,0,0,zoom,-ox,-oy);
      c.drawImage(shots.filter(s=>s[0]<=t).pop()[1],0,0);
      if(t>=7.87){
        const [x,y]=at([[9.3,...drag],[10.53,...drop]],t);
        c.drawImage(words,x-tw/2,y-th/2);
        if(t>10.44 && t<10.88){
          c.fillStyle='#f2f';c.fillRect(553,128,1,636);
        }
      }
      const [x,y]=at(cursor,t);
      c.save();c.translate(x,y);
      let scale=1;
      for(const click of [.88,2.37,3.7,7.53,9.3,10.86]){
        const d=(t-click)*2.4;
        if(d>=0 && d<1){
          c.strokeStyle='rgba(178,224,255,'+(1-d)+')';c.lineWidth=3;
          c.beginPath();c.arc(0,0,5+d*27,0,7);c.stroke();
          scale=1-.2*Math.sin(d*Math.PI);
        }
      }
      c.scale(scale*.84,scale*.84);c.shadowBlur=4;c.shadowColor='#000a';c.shadowOffsetY=2;
      c.fillStyle='white';c.lineWidth=1.8;c.strokeStyle='#151515';c.lineJoin='round';c.fill(arrow);c.stroke(arrow);
      c.restore();
      return canvas.toDataURL(poster?'image/webp':'image/jpeg',poster ? .93 : .96).split(',')[1];
    };
  },data);
  const get=async(t,poster=false)=>Buffer.from(await page.evaluate(([time,p])=>window.frame(time,p),[t,poster]),'base64');
  fs.writeFileSync(join(out,'photoshop-preview.webp'),await get(11.15,true));
  if(process.argv.includes('--proof')){
    for(const t of [2.2,5.96,7.43,11.83]) fs.writeFileSync('tmp/frame'+t+'.jpg',await get(t));
    return;
  }
  const ff=spawn(process.env.FFMPEG || 'ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-preset','medium','-movflags','+faststart',join(out,'photoshop.mp4')],{stdio:['pipe','inherit','inherit']});
  const done=once(ff,'close');
  for(let i=0;i<14*fps;i++){
    if(!ff.stdin.write(await get(i/fps))) await once(ff.stdin,'drain');
  }
  ff.stdin.end();
  if((await done)[0]) throw Error('Encoding failed');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{await render(browser,await capture(browser));}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
