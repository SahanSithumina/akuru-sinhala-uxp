// Run from Akuru-Windows using node tests/perf.cjs. Exercise the real WebView
// and stdin protocol in an isolated, hidden test host with no Photoshop access.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {spawnSync,spawn}=require("node:child_process");
const {performance}=require("node:perf_hooks");
const bench=path.resolve("build/bench");
fs.mkdirSync(bench,{recursive:true});
const src=fs.readFileSync("installer/PanelInput.cs","utf8");
const modern=src.includes('line=="park"');
const replace=(s,part,change)=>{
  const out=s.replace(part,change);assert.notEqual(out,s,String(part));return out;
};
let body=replace(src,/        Process ps=null;[\s\S]*?        bool first;/,
  "        Process ps=Process.GetCurrentProcess();bool first;");
body=replace(body,"target=Canvas(ps);","target=IntPtr.Zero;");
assert.match(body,/TopLevel=false/);
body=replace(body,/string cache=Path.Combine\([^;]*;/,'string cache=Path.Combine(dir,"TestProfile");');
body=replace(body,"loaded=true;",'loaded=true;Output("@shown!");');
body=replace(body,/    bool Anchored\(\)\{[\s\S]*?\n    \}/,"    bool Anchored(){return true;}");
body=replace(body,'if(line==null || line=="close")',""
  + 'if(line=="sample"){long ws=Process.GetCurrentProcess().WorkingSet64;long pm=Process.GetCurrentProcess().PrivateMemorySize64;'
  + 'foreach(var item in view.CoreWebView2.Environment.GetProcessInfos()){try{using(var p=Process.GetProcessById(item.ProcessId)){ws+=p.WorkingSet64;pm+=p.PrivateMemorySize64;}}catch(ArgumentException){}}'
  + 'Output("@sample:"+ws+":"+pm+"!");return;}\n        if(line==null || line=="close")');
body=replace(body, 'catch(Exception){if(!IsDisposed)Close();}', 'catch(Exception e){Output("@fail:"+e.GetType().Name+"!");if(!IsDisposed)Close();}');
if(modern)body=replace(body,"return GlobalMemoryStatusEx(ref status)",'if(Environment.GetEnvironmentVariable("AKURU_BENCH")=="pressure")return false; if(Environment.GetEnvironmentVariable("AKURU_BENCH")=="normal")return true; return GlobalMemoryStatusEx(ref status)');
const folder=path.join(bench,"app");
fs.cpSync("build/stage",folder,{recursive:true,force:true,filter:f=>!f.endsWith(".exe")});
fs.writeFileSync(path.join(bench,"Perf.cs"),body);
const compiler=path.join(process.env.WINDIR,"Microsoft.NET","Framework64","v4.0.30319","csc.exe");
const exe=path.join(folder,"Perf.exe");
const built=spawnSync(compiler,["/nologo","/optimize+","/platform:x64","/target:winexe",
  ...["System.Drawing.dll","System.Windows.Forms.dll",path.join(folder,"Microsoft.Web.WebView2.Core.dll"),path.join(folder,"Microsoft.Web.WebView2.WinForms.dll")].map(r=>"/reference:"+r),
  "/out:"+exe,path.join(bench,"Perf.cs")],{encoding:"utf8"});
if(built.status)throw new Error(built.stdout+built.stderr);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function run(round){
 let t=performance.now(),seen=0,expected="sinhala akuru";
 const p=spawn(exe,["dock"],{windowsHide:true,env:{...process.env,AKURU_BENCH:round===4?"pressure":"normal"}});
 const write=s=>p.stdin.write(s+"\n");
 const state=()=>write("state "+Buffer.from(JSON.stringify({text:expected,mode:"singlish",pinned:["ඹ"],family:"FM",a:0,b:0,start:0,end:0,y:0,iy:0,top:0})).toString("base64"));
 const beat=()=>write("rect 0,0,454,824");
 let timer=setInterval(beat,220),buffer="",started=false,exited=false;
 const exit=new Promise(resolve=>p.once("exit",()=>{exited=true;resolve();}));
 p.stdin.on("error",()=>{});
 let cold,warm,current="initial",samples=[];
 p.stdout.on("data",chunk=>{
  buffer+=chunk;const parts=buffer.split("!");buffer=parts.pop();
  for(let s of parts){
   s=s.trim();if(round===1)console.log(Math.round(performance.now()-t),s.slice(0,6));
   if(s==="@ready"&&!started){started=true;state();beat();}
   if(s.startsWith("@sync")){
    const [n,b]=s.slice(5).split(":");const got=JSON.parse(Buffer.from(b,"base64"));
    if(got.text===expected)seen++;
    write("ack "+n);
   }
   if(s==="@shown"){
    const elapsed=Math.round(performance.now()-t);
    if(current==="initial")cold=elapsed;else warm=elapsed;
   }
   if(s.startsWith("@sample:"))samples.push(s.split(":").slice(1).map(x=>Math.round(+x/1048576)));
  }
 });
 async function until(fn,limit=30000){
   const at=Date.now();while(!fn()){if(exited||Date.now()-at>limit)throw new Error("No response "+current+" "+[cold,warm,seen,exited]);await sleep(20);}
 }
 try{
  await until(()=>cold&&seen);await sleep(350);write("sample");await until(()=>samples.length);
  if(modern&&round===4){
    clearInterval(timer);const start=Date.now();write("park");await until(()=>exited,3000);console.log("Memory pressure shutdown ms",Date.now()-start);return;
  }
  if(modern){
   current="paused";clearInterval(timer);write("park");await sleep(1100);write("sample");await until(()=>samples.length>=2);
   current="repeat";expected="ganithaya";seen=0;t=performance.now();state();beat();timer=setInterval(beat,220);
   await until(()=>warm&&seen,4000);
  }
  console.log(JSON.stringify({round,cold_ms:cold,repeat_ms:warm,active_MiB_WS_Private:samples[0],paused_MiB_WS_Private:samples[1]}));
  if(modern&&round===3){
    clearInterval(timer);write("park");const start=Date.now();
    await until(()=>exited,16000);console.log("Idle shutdown ms", Date.now()-start);
  }
 }finally{clearInterval(timer);if(!exited)write("close");await exit;}
}
(async()=>{for(let i=1;i<=(modern?4:3);i++){await run(i);await sleep(650);}})().catch(e=>{console.error(e);process.exitCode=1});
