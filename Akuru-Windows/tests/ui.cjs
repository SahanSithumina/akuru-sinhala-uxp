const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const manifest=require("node:fs").readFileSync("panel/CSXS/manifest.xml","utf8");
assert.doesNotMatch(manifest.split("<DispatchInfoList>")[1].split("</Extension>")[0],/<StartOn\b|applicationActivate/);
assert.equal(manifest.match(/<Menu>/g).length,1);
assert.match(manifest,/<AutoVisible>false<\/AutoVisible>\s*<StartOn>.*applicationActivate.*<\/StartOn>[\s\S]*<Type>Custom<\/Type>/);
assert.match(manifest,/<AutoVisible>true<\/AutoVisible>/);
assert.match(manifest,/<Type>Panel<\/Type>\s*<Menu>Akuru<\/Menu>/);
require("node:fs").mkdirSync("build",{recursive:true});
// Keep layout and conversion tests independent of the fonts on the test PC.
// fonts.cjs exercises real local loading and missing-font behavior separately.
const simulateFaces=()=>{
 const Native=window.FontFace;
 window.FontFace=class extends Native{constructor(name){super(name,'local("Arial")');}};
};
const url=require("url").pathToFileURL(require("path").resolve("panel/index.html")).href;
(async()=>{
 const browser=await chromium.launch({channel:"msedge",headless:true});
 try{
 const page=await browser.newPage({viewport:{width:360,height:658},deviceScaleFactor:1.5});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="warning" || m.type()==="error")console.log(m.text())});
 await page.addInitScript(simulateFaces);
 await page.addInitScript(()=>{
   window.calls=[];
   window.jobs=[];
   window.cep={process:{
     createProcess:(...args)=>{window.jobs.push(args);return {data:41,err:0};},
     stdin:(pid,line)=>{window.lastWrite=line;},
     stdout:(pid,cb)=>{window.output=cb;},
     onquit:(pid,cb)=>{window.quit=cb;}
   }};
   window.panelShown=true;
   window.__adobe_cep__={
     isWindowVisible:()=>window.panelShown,
     getSystemPath:()=>"file:///C:/Test%20Akuru",
     addEventListener:(event,handler)=>{if(event.includes("PhotoshopJSONCallback"))window.tool=handler;else window[event]=handler;},
     dispatchEvent:e=>window.lastEvent=e,
     evalScript:(s,cb)=>{
       if(s.includes('toolModalStateChanged'))return cb("1423");
       window.calls.push(s);cb("OK:FMMalithix")
     }
   };
   document.execCommand=command=>{window.copied=document.activeElement.value;return command==="copy";};
 });
 await page.goto(url);
 await page.waitForSelector('body[data-previews="ready"]');
 console.log("Loaded fonts",await page.evaluate(()=>Array.from(document.fonts).map(f=>[f.family,f.status])));
 const val=()=>page.inputValue('#preview');
 await page.fill("#input","sinhala akuru");
 await page.click("#convert");
 assert.equal(await page.textContent("#state"),"✓ Successful");
 assert.equal(await val(),"isxy, wl=re");
 await page.click("[data-family=ISI]");assert.equal(await val(),"~‹¹ƒz RYªy¥");
 await page.locator("#preview").evaluate(t=>t.setSelectionRange(0,5));
 await page.click("#copy"); assert.equal(await page.evaluate(()=>window.copied),"~‹¹ƒz");
 await page.click("#new");await page.click("#current");assert.equal((await page.evaluate(()=>window.calls)).length,1);await page.click("#replace");
 assert.deepEqual(await page.evaluate(()=>window.calls),['AkuruPanel.write(false,"~‹¹ƒz RYªy¥")','AkuruPanel.write(true,"~‹¹ƒz RYªy¥")']);
 assert.deepEqual(await page.locator('[data-family]').allTextContents(),['FM Fonts','ISI Fonts']);
 assert.equal(await page.locator("#live,#toLive").count(),0);
 const tool=(state,id)=>page.evaluate(([state,id])=>window.tool({data:"ver1,"+JSON.stringify({
   eventData:{state:{_value:state},tool:{ID:id},level:state==="enter"?1:0}
 })}),[state,id]);
 assert.equal(await page.evaluate(()=>window.jobs.length),0);
 await page.evaluate(()=>window.panelShown=false);
 await tool("enter","txBx");
 assert.equal(await page.evaluate(()=>window.jobs.length),0);
 await tool("exit","txBx");
 await page.evaluate(()=>window.panelShown=true);
 console.log("No automatic activation or hidden Type helper. Panel menu remains available.");
 await tool("enter","cropTool");assert.equal(await page.isDisabled("#new"),false);
 await tool("exit","cropTool");
 await tool("enter","txBx");assert.equal(await page.isDisabled("#new"),true);
 assert.equal(await page.evaluate(()=>window.jobs[0][0]),"C:\\Test Akuru\\AkuruInput.exe");
 await page.evaluate(()=>window.output("@ready!\r\n"));
 assert.equal(await page.evaluate(()=>window.lastWrite.startsWith("rect ")),true);
 assert.equal(await page.isVisible('#choose'),false);
 await page.evaluate(()=>window.output("\u0000@sync1:"+btoa(JSON.stringify({text:"ganithaya",family:"FM",mode:"singlish",pinned:[],a:1,b:1,start:0,end:0,iy:0,y:0,top:0}))+"!\n"));
 assert.equal(await page.evaluate(()=>window.lastWrite),"ack 1\n");
 // Keep one inline editor alive when a temporary Hand tool takes Space
 // and releases it inside a Type session.
 await page.evaluate(()=>{
   window.nestedWrites=[];
   const original=window.cep.process.stdin;
   window.cep.process.stdin=(id,line)=>{window.nestedWrites.push(line.trim());return original(id,line);};
   for(const [state,level] of [["enter",2],["exit",1]]){
     window.tool({data:{eventData:{tool:{ID:"handTool"},state,level}}});
   }
 });
 assert.equal(await page.isDisabled("#new"),true);
 assert.deepEqual(await page.evaluate(()=>window.nestedWrites.filter(x=>x==="park"||x==="close")),[]);
 assert.equal(await page.inputValue("#input"),"ganithaya");
 await tool("exit","txBx");assert.equal(await page.isDisabled("#new"),false);
 assert.equal(await page.inputValue("#input"),"ganithaya");
 assert.equal(await page.evaluate(()=>window.lastWrite),"park\n");
 await page.evaluate(()=>{
   window.writes=[];
   window.cep.process.stdin=(id,line)=>{window.lastWrite=line;window.writes.push(line);};
 });
 await page.waitForTimeout(450);
 assert.equal(await page.evaluate(()=>window.writes.length),0,"no heartbeat while paused");
 await page.fill("#input","sinhala akuru");await page.click("[data-family=FM]");
 await tool("enter","txBx");
 const warmState=await page.evaluate(()=>JSON.parse(decodeURIComponent(escape(atob(window.writes[0].slice(6).trim())))));
 assert.equal(warmState.text,"sinhala akuru");
 assert.equal(warmState.family,"FM");
 assert.equal(await page.evaluate(()=>window.jobs.length),1);
 await tool("exit","txBx");
 await page.evaluate(()=>window.quit());
 assert.equal(await page.evaluate(()=>window.calls.length),2);
 await page.click(".add");await page.click("#restore");await page.click("[data-family=ISI]");
 await page.click("#clear");await page.click(".letter");assert.equal(await val(),"q");
 await page.click(".remove");await page.click(".add");
 await page.locator(".glyph").filter({hasText:/^ඥ$/}).click();
 await page.reload();await page.waitForSelector('body[data-previews="ready"]');assert.equal(await page.locator(".letter").allTextContents().then(a=>a.join("")),"ඦඟඬඹඥ");
 await page.click(".add");await page.fill("#custom","ශ්‍රී");await page.click("#customForm button");
 await page.locator(".letter").last().click();assert.equal(await page.inputValue("#input"),"ශ්‍රී");
 await page.click(".remove");await page.click(".add");await page.click("#restore");
 await page.evaluate(()=>localStorage.clear());await page.reload();await page.waitForSelector('body[data-previews="ready"]');
 await page.click("[data-mode=unicode]");await page.fill("#input","2026 උසස් පෙළ\nසංයුක්ත ගණිතය");
 await page.mouse.move(0,0);
 for(const [width,height] of [[252,320],[290,500],[600,800],[360,658]]){
  await page.setViewportSize({width,height});
  const dims=await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]);
  console.log("Dimensions",width,height,dims);assert.equal(dims[0],width);
 }
 await page.screenshot({path:"build/QA-Akuru-panel.png",fullPage:true});
 await page.click(".add");await page.mouse.move(0,0);await page.screenshot({path:"build/QA-Akuru-glyphs.png"});
 await page.keyboard.press('Escape');await page.click('[data-family=ISI]');await page.mouse.move(0,0);await page.screenshot({path:"build/QA-Akuru-ISI.png"});
 assert.equal(await page.evaluate(()=>Array.from(document.fonts).filter(f=>f.status==="loaded").length),2);
 await page.click('[data-mode=singlish]');await page.fill('#input','nda ndja nga nDa mba');
 assert.equal(await val(),"q ¾c \u0060 k w");
 await page.click('#copy');assert.equal(await page.evaluate(()=>window.copied),await val());
 await page.click('[data-mode=unicode]');await page.fill('#input','ඞ');
 assert.equal(await page.textContent('#state'),'Check text');
 assert.equal(await page.isDisabled('#current'),true);
 await page.click('[data-family=FM]');await page.fill('#input','සිංහල, \n අකුරු');
 await page.click('#new');assert.equal((await page.evaluate(()=>window.calls)).pop(),"AkuruPanel.write(false,"+JSON.stringify(await val())+")");
 for(const family of ["FM","ISI"]){
   await page.click('[data-family='+family+']');
   const content=("සිංහල අකුරු පන්ති ".repeat(8)+"ගණිතය".repeat(30)+"\n").repeat(9);
   await page.fill('#input',content);
   const area=page.locator('#preview');
   const size=()=>area.evaluate(e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.scrollTop]);
   const [w,sw,h,sh]=await size();
   assert.equal(sw,w);assert(sh>h*3);
   await area.hover();await page.mouse.wheel(0,220);await page.waitForFunction(()=>document.querySelector('#preview').scrollTop>0);
   const scrolled=(await size())[4];assert(scrolled>0 && scrolled<h);
   await area.evaluate(e=>{e.setSelectionRange(122,145);e.scrollTop=165;});
   await page.click('#copy');
   assert.equal(await page.evaluate(()=>window.copied),(await val()).slice(122,145));
   assert.equal((await size())[4],165);
   await area.evaluate(e=>{e.scrollTop=e.scrollHeight;});
   assert.equal((await size())[4],sh-h);
   console.log(family,{w,sw,h,sh,scrolled});
 }
 // Exercise the Type-edit side on the same local panel using a recorded WebView2 transport.
 const typing=await browser.newPage({viewport:{width:362,height:660},deviceScaleFactor:1.25});
 typing.on("pageerror",e=>errors.push(e.message));
 await typing.addInitScript(simulateFaces);
 await typing.addInitScript(()=>{
   window.out=[];
   window.chrome.webview={addEventListener:(event,handler)=>window.recv=data=>handler({data}),postMessage:data=>window.out.push(data)};
 });
 await typing.goto(url);
 await typing.waitForFunction(()=>window.out.includes("ready"));
 assert.equal(await typing.evaluate(()=>window.out[0]),"ready");
 await typing.evaluate(()=>window.recv("state:"+JSON.stringify({text:"sinhala akuru",family:"ISI",mode:"singlish",a:3,b:4,
   pinned:["ඳ","ඟ","ශ්‍රී"],start:0,end:5,iy:0,y:0,top:0})));
 assert.equal(await typing.inputValue("#preview"),"~‹¹ƒz RYªy¥");
 assert.equal(await typing.isEnabled("#new"),false);
 assert.equal(await typing.isVisible("#current"),true);
 assert.deepEqual(await typing.locator(".letter").allTextContents(),["ඳ","ඟ","ශ්‍රී"]);
 await typing.evaluate(()=>window.recv("synced"));
 await typing.click("#current");
 assert.equal(await typing.evaluate(()=>window.out.find(s=>s.startsWith("insert:"))),"insert:~‹¹ƒz");
 await typing.evaluate(()=>window.recv("sent"));
 await typing.click("[data-family=FM]");await typing.fill("#input","ganithaya");
 await typing.click("#current");
 assert.equal(await typing.evaluate(()=>window.out.filter(s=>s.startsWith("insert:")).pop()),"insert:.‚;h");
 assert.equal(await typing.evaluate(()=>JSON.parse(window.out.filter(s=>s.startsWith("sync:")).pop().slice(5)).text),"ganithaya");
 await typing.evaluate(()=>window.recv("sent"));await typing.mouse.move(0,0);
 await typing.screenshot({path:"build/QA-Akuru-cursor.png"});
 // Returning to a draft after canvas focus must keep spaces editable and
 // must never repeat the previous insertion.
 await typing.locator("#input").focus();
 await typing.keyboard.press("End");
 for(let i=0;i<20;i++){
   await typing.keyboard.press("Space");
   await typing.locator("#input").blur();
   await typing.locator("#input").focus();
 }
 assert.equal(await typing.inputValue("#input"),"ganithaya"+" ".repeat(20));
 assert.equal(await typing.evaluate(()=>window.out.filter(s=>s.startsWith("insert:")).length),2);
 await typing.click(".add");
 await typing.evaluate(()=>window.recv("state:"+JSON.stringify({text:"sinhala akuru",family:"ISI",mode:"singlish",a:0,b:0,
   pinned:["ඳ","ඟ"],start:0,end:0,iy:0,y:0,top:0})));
 assert.equal(await typing.inputValue("#preview"),"~‹¹ƒz RYªy¥");
 assert.equal(await typing.isVisible("#picker"),false);
 assert.equal(await typing.isEnabled("#current"),true);
 // Drop return pipe traffic and exercise recovery using the two real JS endpoints.
 await page.evaluate(()=>{
   window.cep.fs={readFile:()=>window.packet?{err:0,data:window.packet}:{err:3}};
   window.cep.process.stdin=(pid,line)=>{
     if(line.startsWith("state "))window.initial=decodeURIComponent(escape(atob(line.slice(6).trim())));
     if(line.startsWith("ack "))window.acked=line.trim();
   };
 });
 await tool("enter","txBx");
 await page.evaluate(()=>window.output("@path:"+btoa("C:\\Local\\MrGraphic\\Akuru\\edit-"+"a".repeat(32)+".tmp")+"!@ready!\r\n"));
 const initial=await page.evaluate(()=>window.initial);
 await typing.reload();
 await typing.waitForFunction(()=>window.out.includes("ready"));
 await typing.evaluate(state=>window.recv("state:"+state),initial);
 await typing.fill("#input","සිංහල අකුරු");
 await typing.waitForFunction(()=>window.out.filter(s=>s.startsWith("sealed:")).length>=2);
 const packet=await typing.evaluate(()=>window.out.filter(s=>s.startsWith("sealed:")).pop().slice(7));
 assert(!packet.includes("සිංහල"));
 await page.evaluate(data=>window.packet=data,packet);
 await page.waitForFunction(()=>window.acked,{},{timeout:4000});
 await tool("exit","txBx");
 assert.equal(await page.inputValue("#input"),"සිංහල අකුරු");
 await page.evaluate(()=>window.quit());
 console.log("Encrypted handoff recovered Sinhala after leaving Type mode");
 // Reopening via the dock icon can change visibility without a focus or resize event.
 await page.evaluate(()=>{window.jobs=[];window.panelShown=false;window.cep.process.stdin=(pid,line)=>{window.lastWrite=line;};});
 await tool("enter","txBx");
 await page.evaluate(()=>window.panelShown=true);
 await page.waitForFunction(()=>window.jobs.length===1);
 await page.evaluate(()=>window.panelShown=false);
 await page.waitForFunction(()=>window.lastWrite.trim()==="rect 0,0,0,0");
 await page.evaluate(()=>window.panelShown=true);
 await page.waitForFunction(()=>!window.lastWrite.startsWith("rect 0,0,0,0"));
 assert.equal(await page.evaluate(()=>window.jobs.length),1);
 await page.evaluate(()=>window.quit());
 await page.waitForFunction(()=>window.jobs.length===2);
 await tool("exit","txBx");
 // A dock opened for the first time mid-edit needs an answer before evalScript returns.
 assert.deepEqual(await page.evaluate(()=>{
   const handlers={}, history=[];let closed=0;
   let registered=false;
   const cep=window.__adobe_cep__;
   cep.closeExtension=()=>closed++;
   cep.addEventListener=(type,fn)=>handlers[type]=fn;
   cep.dispatchEvent=event=>{
     if(handlers[event.type])handlers[event.type](event);
   };
   cep.evalScript=(s,cb)=>{if(!registered){registered=true;cb("123");}};
   window.akuruEvents(null);
   const notify=handlers["com.adobe.PhotoshopJSONCallbacklk.mrgraphic.akuru.events"];
   notify({data:{tool:{ID:"txBx"},state:"enter",level:1}});
   window.akuruEvents(state=>history.push(state));
   notify({data:{state:"cancel",level:0}});
   notify({data:{state:"enter",tool:{ID:"cropTool"},level:1}});
   const before=closed;
   const direct=handlers["com.adobe.PhotoshopJSONCallbacklk.mrgraphic.akuru.panel"];
   direct({data:{tool:{ID:"txBx"},state:"enter",level:1}});
   direct({data:{state:"exit",level:0}});
   return {history,before,closed};
 }),{history:[true,false,true,false],before:0,closed:1});
 console.log("Cold open, warm reuse, idle heartbeat stop, silent collapse, reopen and reconnect passed");
 assert.deepEqual(errors,[]);console.log("Panel and in-place insertion tests passed");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
