const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {pathToFileURL}=require("node:url");
const {resolve}=require("node:path");
const url=pathToFileURL(resolve("panel/index.html")).href;
const enc=(s,f)=>require("../panel/legacy.js").AkuruLegacy.encode(s,f).text;
const input="සිංහල අකුරු";
fs.mkdirSync("build",{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:"msedge",headless:true});
 try{
 for(const mode of ["native","none","FM","ISI","inline"]){
   const page=await browser.newPage({viewport:{width:362,height:680},deviceScaleFactor:2});
   const errors=[],requests=[];
   page.on("pageerror",e=>errors.push(e.message));
   page.on("request",req=>{if(!req.url().startsWith("file:")||/\.(ttf|otf|woff2?)$/i.test(req.url()))requests.push(req.url());});
   await page.addInitScript(mode=>{
     if(mode!=="native"){
       const Face=window.FontFace;
       window.FontFace=class extends Face{
         constructor(name,src){
           if(!src.startsWith("local("))throw Error("Expected a local font");
           super(name,name==="Akuru"+mode?'local("Arial")':'local("AkuruTestMissingFont")');
         }
       };
     }
     window.writes=[];
     if(mode==="inline"){
       window.chrome.webview={postMessage:data=>window.writes.push(data),addEventListener:(n,f)=>window.receive=data=>f({data})};
     }else{
       window.__adobe_cep__={dispatchEvent:()=>{},addEventListener:()=>{},evalScript:(s,cb)=>{
         if(s.includes("toolModalStateChanged"))return cb("23");
         window.writes.push(s);cb("OK:Arial");
       }};
     }
     document.execCommand=cmd=>{window.clip=document.activeElement.value;return cmd==="copy";};
   },mode);
   await page.goto(url);await page.waitForSelector("body[data-previews=ready]");
   if(mode==="inline"){
     await page.evaluate(text=>window.receive("state:"+JSON.stringify({text,family:"ISI",mode:"unicode",a:0,b:0,
       start:0,end:4,format:"unicode",pinned:[],y:0,iy:0,top:0})),input);
     await page.locator("#preview").evaluate(e=>e.setSelectionRange(0,"සිංහල".length));
     await page.click("#current");
     assert.equal(await page.evaluate(()=>window.writes.find(s=>s.startsWith("insert:"))),"insert:"+enc("සිංහල","ISI"));
   }else{
    await page.click("[data-mode=unicode]");await page.fill("#input",input);
    for(const family of ["FM","ISI"]){
     await page.click("[data-family="+family+"]");
     const name=await page.textContent("#fontName");
     const unicode=name==="Unicode preview";
     if(mode!=="native")assert.equal(unicode,mode!==family);
     const expected=enc(input,family);
     assert.equal(await page.inputValue("#preview"),unicode?input:expected);
     await page.click("#copy");assert.equal(await page.evaluate(()=>window.clip),expected);
     const start=unicode?input.indexOf(" ")+1:expected.indexOf(" ")+1;
     await page.locator("#preview").evaluate((e,start)=>e.setSelectionRange(start,e.value.length),start);
     await page.click("#copy");
     assert.equal(await page.evaluate(()=>window.clip),enc("අකුරු",family));
     if(unicode){
       const raw=await page.locator("#preview").evaluate(e=>{
         const data=new DataTransfer();e.dispatchEvent(new ClipboardEvent("copy",{clipboardData:data,cancelable:true}));return data.getData("text/plain");
       });
       assert.equal(raw,enc("අකුරු",family));
     }
     await page.click("#new");
     assert.equal(await page.evaluate(()=>window.writes.at(-1)),"AkuruPanel.write(false,"+JSON.stringify(expected)+")");
     if(mode==="native"||mode==="none"){
       console.log(mode,family,name);
       await page.fill("#input","2026 උසස් පෙළ\nසංයුක්ත ගණිතය");
       await page.click("#convert");await page.mouse.move(0,0);
       await page.screenshot({path:"build/"+mode+"-"+family+".png",fullPage:true});
       await page.fill("#input",input);
     }
    }
   }
   assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
   await page.close();
 }
 console.log("Installed, missing, mixed and live cursor font checks passed.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
