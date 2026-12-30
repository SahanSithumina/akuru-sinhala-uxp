const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
 const b=await chromium.launch({channel:'msedge'});
 try{
 const p=await b.newPage({viewport:{width:400,height:700}});
 await p.addInitScript(()=>window.__adobe_cep__={evalScript(cmd,reply){
 if(cmd==='AkuruAi.status()')reply(window.sent?'frame:1':'none');
 else {window.sent=JSON.parse('['+cmd.slice(cmd.indexOf('(')+1,-1)+']')[2];reply('OK:FMMalithix')}
 }});
 await p.goto(require('url').pathToFileURL(path.resolve('Akuru-Illustrator/build/stage/index.html')).href);
 await p.waitForFunction(()=>document.querySelector('#preview').className==='fm',null,{timeout:5000});
 await p.evaluate(()=>document.getElementById('input').style.caretColor='transparent');
 let shots=[];
 async function snap(){shots.push((await p.screenshot({animations:'disabled'})).toString('base64'))}
 await snap();
 for(let c of 'aayuboowan'){await p.locator('#input').pressSequentially(c);await snap()}
 await p.mouse.move(0,0);
 await p.evaluate(()=>document.getElementById('new').click());
 await snap();
 console.log(await p.evaluate(()=>[window.sent,...['input','preview','new','notice','state'].map(id=>{let {x,y,width,height}=document.getElementById(id).getBoundingClientRect();return [id,x,y,width,height]})]));
 const s=await b.newPage();
 let result=await s.evaluate(async ([shots,word])=>{
 const cv=document.createElement('canvas');cv.width=1200;cv.height=1100;
 const g=cv.getContext('2d');
 for(let i=0;i<shots.length;i++){
 const img=new Image();img.src='data:image/png;base64,'+shots[i];await img.decode();
 if(i===0||i===1||i===11)g.drawImage(img,i===0?0:i===1?400:800,0);
 else{let k=i-2;g.drawImage(img,20,174,200,55,k%6*200,700+Math.floor(k/6)*110,200,55);g.drawImage(img,20,380,200,55,k%6*200,755+Math.floor(k/6)*110,200,55)}
 }
 const font=new FontFace('Greeting','local("FMMalithix"),local("FM Malithi")');
 document.fonts.add(await font.load());
 g.font='148px Greeting';g.textAlign='center';g.fillStyle='#183842';g.fillText(word,600,1040);
 return cv.toDataURL('image/webp',.96).split(',')[1];
 },[shots,await p.evaluate(()=>window.sent)]);
 fs.writeFileSync('docs/ai-panel.webp',Buffer.from(result,'base64'));

 }finally{await b.close()}
})();

