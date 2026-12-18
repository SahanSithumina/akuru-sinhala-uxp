(function(){
  "use strict";
  const $ = id => document.getElementById(id);
  const input=$("input"), preview=$("preview"), cep=window.__adobe_cep__;
  const defaults=["ඳ","ඦ","ඟ","ඬ","ඹ"], key="lk.mrgraphic.akuru.shortcuts.v1";
  const fonts={FM:null,ISI:null};
  // Use full names and PostScript names, which can differ from filenames.
  // Probe only known legacy faces. No network requests or font enumeration.
  const localFaces={
    FM:["Malithi","Abhaya","Samantha","Bindumathi","Derana","Gemunu","Basuru","Emanee","Ganganee","Rajantha","Rashmee","Sandhyanee","Arjunn"],
    ISI:["Agni","Alakamanda","Derana","Ganga","Malithi"]
  };
  async function findFace(group){
    if(!document.fonts || typeof FontFace!=="function")return;
    const prefix=group==="FM"?"FM":"Isi";
    for(const name of localFaces[group]){
      const compact=prefix+name, label=prefix+" "+name;
      const names=[compact+"x",compact+" x",compact+"  x",compact,compact+" Regular",label,label+" Regular"];
      if(name==="Agni")names.unshift("IsiAgniix");
      try{
        const face=new FontFace("Akuru"+group,names.map(n=>'local("'+n+'")').join(","));
        await face.load();
        document.fonts.add(face);
        fonts[group]=label;
        return;
      }catch(e){/* Missing or inaccessible local face. Try the next known one. */}
    }
  }
  const glyphs=Array.from("අආඇඈඉඊඋඌඍඑඒඓඔඕඖකඛගඝඞඟචඡජඣඤඥඦටඨඩඪණඬතථදධනඳපඵබභමඹයරලවශෂසහළෆංඃාැෑිීුූෘෙේෛොෝෞ්ෲ")
    .concat(["ශ්‍රී","ක්‍ෂ","්‍ර","්‍ය","ර්‍","ඎ","ඏ","ඐ"]);
  let mode="singlish", family="FM", result, unicode="", busy=false, problem="", pinned=defaults.slice();
  let storageError=false, editing=false;
  // Persist shortcuts only. The document text stays in panel memory.
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved)) pinned=saved.filter(x=>typeof x==="string" && x.trim() && x.length<=64);
  } catch(e) {storageError=true;}
  function notify(text,warn){
    $("notice").textContent=text;
    $("notice").classList.toggle("warning",!!warn);
  }
  function save(){
    try {localStorage.setItem(key,JSON.stringify(pinned)); storageError=false;}
    catch(e){storageError=true;}
    showTiles();
    if(storageError) notify("Shortcuts could not be saved on this device.",true);
  }
  function makeButton(parent,text,css,title,handler){
    const button=document.createElement("button");
    button.type="button"; button.className=css; button.textContent=text;
    button.title=title; button.setAttribute("aria-label",title);
    button.onclick=handler; parent.appendChild(button); return button;
  }
  function insert(ch){
    input.setRangeText(ch,input.selectionStart,input.selectionEnd,"end");
    input.focus(); refresh();
  }
  function showTiles(){
    const tiles=$("tiles");
    tiles.textContent="";
    pinned.forEach((ch,i)=>{
      const tile=document.createElement("div");
      tile.className="tile"; tiles.appendChild(tile);
      makeButton(tile,ch,"letter"+(ch.length>2?" long":""),"Insert "+ch,()=>insert(ch));
      makeButton(tile,"×","remove","Remove "+ch,()=>{pinned.splice(i,1);save();});
    });
    makeButton(tiles,"+","add","Add a shortcut",()=>{
      $("custom").value="";
      const grid=$("glyphs"); grid.textContent="";
      glyphs.forEach(ch=>{
        const active=pinned.includes(ch);
        makeButton(grid,ch,"glyph"+(active?" pinned":""),(active?"Already pinned · ":"Pin ")+ch,()=>pin(ch));
      });
      $("picker").showModal();
    });
  }
  function pin(ch){
    if(!ch) return;
    if(!pinned.includes(ch)) pinned.push(ch);
    $("picker").close(); save();
    if(!storageError) notify("Shortcut saved. Click it to insert at the cursor.");
  }
  $("customForm").onsubmit=event=>{event.preventDefault();pin($("custom").value.trim());};
  $("restore").onclick=()=>{pinned=defaults.concat(pinned.filter(x=>!defaults.includes(x)));$("picker").close();save();};
  document.querySelectorAll(".close").forEach(el=>el.onclick=()=>el.closest("dialog").close());
  $("help").onclick=()=>$("guide").showModal();
  ["aa","ee","ae","E","ka","kE","kru","kRu","tha","dha","nda","nDa","ndja","nga","mba","shrii","sinhala","akuru"].forEach(t=>{
    const sample=document.createElement("span"), val=document.createElement("b");
    sample.textContent=t; val.textContent=window.AkuruSinhala.compose(t);
    sample.appendChild(val);$("examples").appendChild(sample);
  });
  function controls(){
    const empty=!unicode.trim();
    $("convert").disabled=busy||empty;
    $("copy").disabled=busy||empty||!!problem;
    $("current").disabled=busy||empty||!!problem;
    $("new").disabled=$("current").disabled||editing;
    $("clear").disabled=!input.value||busy;
    input.readOnly=busy;
    document.querySelectorAll("[data-mode],[data-family],.letter,.remove,.add").forEach(b=>{b.disabled=busy;});
  }
  function refresh(){
    const text=input.value;
    unicode=mode==="singlish"?window.AkuruSinhala.compose(text):text;
    result=window.AkuruLegacy.encode(unicode,family);
    const hasText=!!unicode.trim();
    problem="";
    if(result.unsupported.length) problem="No "+family+" key for "+result.unsupported.slice(0,4).map(s=>/^[\u200c\u200d]$/.test(s)?"joiner":s).join(" ")+". Edit the text or try the other font.";
    else if(result.latin) problem="Put English text on a separate layer.";
    document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
    document.querySelectorAll("[data-family]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.family===family)));
    input.placeholder=mode==="singlish"?"sinhala akuru":"සිංහල අකුරු";
    $("tip").textContent=mode==="singlish"?"Type Singlish or paste Sinhala":"Type or paste Sinhala Unicode";
    const fallback=!fonts[family]||!!problem;
    preview.className=fallback?"unicode":family.toLowerCase();
    const next=fallback?unicode:result.text;
    if (preview.value!==next) {
      preview.value=next;
      preview.scrollTop=0;
      preview.scrollLeft=0;
    }
    preview.placeholder="සිංහල අකුරු";
    $("fontName").textContent=fallback?"Unicode preview":fonts[family];
    $("state").textContent=!hasText?"":problem?"Check text":"✓ Successful";
    $("state").classList.toggle("warning",!!problem);
    $("copyLabel").textContent="Copy";
    notify(problem || (storageError?"Shortcut storage unavailable.":hint()),!!(problem||storageError));
    controls();
  }
  function selection(){
    return preview.value.substring(preview.selectionStart,preview.selectionEnd);
  }
  preview.onselect=preview.onkeyup=preview.onmouseup=()=>$("copyLabel").textContent=selection()?"Copy selection":"Copy";
  // A Unicode preview has different character offsets than legacy text.
  // Convert the selected substring itself, never slice the encoded string by those offsets.
  function outputText(){
    const part=selection();
    if(!part)return result.text;
    if(preview.className!=="unicode")return part;
    const encoded=window.AkuruLegacy.encode(part,family);
    if(encoded.unsupported.length || encoded.latin){
      notify("Select complete Sinhala characters and try again.",true);return "";
    }
    return encoded.text;
  }
  preview.addEventListener("copy",e=>{
    if(!selection() || !e.clipboardData || preview.className!=="unicode")return;
    e.preventDefault();
    if(problem)return;
    const text=outputText();
    if(text)e.clipboardData.setData("text/plain",text);
  });
  async function copy(){
    const selected=selection();
    const text=outputText();
    if(!text||problem) return;
    const clipboard=document.createElement("textarea");
    clipboard.className="clipboard";clipboard.value=text;document.body.appendChild(clipboard);
    const start=preview.selectionStart,end=preview.selectionEnd,top=preview.scrollTop;
    let ok=false;
    try{
      clipboard.select();ok=document.execCommand("copy");
      if(!ok && navigator.clipboard){await navigator.clipboard.writeText(text);ok=true;}
    } catch(e) {ok=false;}
    clipboard.remove();preview.setSelectionRange(start,end);preview.scrollTop=top;
    notify(ok?(selected?"Selection copied.":family+" text copied."):"Select the preview and press Ctrl+C.",!ok);
  }
  function apply(replace){
    if(busy||problem||!unicode.trim()) return;
    if(!cep){notify("Open Akuru inside Photoshop to use layers.",true);return;}
    // Quote the whole string, including ExtendScript line separators.
    const arg=JSON.stringify(result.text).replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
    const output=family;
    busy=true;controls(); notify("Applying text…");
    function done(answer){
      busy=false; controls();
      if(!answer||answer==="EvalScript error.") {notify("Finish editing text in Photoshop, then try again.",true);return;}
      if(answer.indexOf("OK:")!==0){notify(answer,true);return;}
      const font=answer.slice(3);
      const matched=font.toLowerCase().indexOf(output.toLowerCase())===0;
      notify((replace?"Text updated.":"Text layer added.")+(matched?"":" Select a "+output+" font in Photoshop."));
    }
    try{cep.evalScript("AkuruPanel.write("+replace+","+arg+")",done);}
    catch(e){done("");}
  }
  // CEP can route wheel events to the canvas or parent instead of the textarea.
  preview.addEventListener("wheel",e=>{
    if (!e.deltaY || e.ctrlKey || preview.scrollHeight<=preview.clientHeight) return;
    e.preventDefault();e.stopPropagation();
    const unit=e.deltaMode===1 ? parseFloat(getComputedStyle(preview).lineHeight) : e.deltaMode===2 ? preview.clientHeight : 1;
    preview.scrollTop+=Math.sign(e.deltaY)*Math.min(Math.abs(e.deltaY)*unit,Math.max(32,preview.clientHeight-32));
  },{passive:false});
  $("copy").onmousedown=e=>e.preventDefault();
  $("current").onmousedown=e=>e.preventDefault();
  $("copy").onclick=()=>copy();
  $("new").onclick=()=>apply(false);
  $("clear").onclick=()=>{input.value="";input.focus();refresh();};
  $("convert").onclick=()=>{refresh();if(!problem && unicode.trim())notify("Converted for "+family+" fonts."+(fonts[family]?"":" Preview uses Unicode."));};
  document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;refresh();input.focus();});
  document.querySelectorAll("[data-family]").forEach(b=>b.onclick=()=>{family=b.dataset.family;refresh();});
  input.oninput=refresh;
  input.onpaste=e=>{
    const text=e.clipboardData && e.clipboardData.getData("text/plain");
    if(text && /[\u0d80-\u0dff]/.test(text) && /[a-z]/i.test(text)) mode="unicode";
  };
  // Photoshop sends these notifications while a Type edit holds the scripting bridge.
  let dock=null,watch=null,retryAt=0,failures=0;
  function updateTarget(on){
    if(editing===on)return;
    editing=on;
    if(cep){
      clearInterval(watch);
      retryAt=failures=0;
      if(on){
        // Photoshop can reopen a collapsed panel without firing focus, resize
        // or visibilitychange. Keep checking only for the duration of this edit.
        watch=setInterval(syncSurface,180);
        syncSurface();
      }else parkSurface();
    }
    document.body.classList.toggle("editing",on);
    document.querySelector(".heading p").textContent=on?"Connecting to Type cursor…":"Type or paste your text below.";
    $("current").title=on?"Paste at the Type cursor":"Insert at the cursor or replace the selected layer";
    if($("choose").open)$("choose").close();
    controls();
    if(!busy&&!problem)notify(hint());
  }
  function hint(){
    if(!fonts[family])return "Copy and layer actions use "+family+". Select a matching font in Photoshop.";
    return editing?"Update current pastes at the Type cursor.":"Use Update current for a cursor or layer edit.";
  }
  $("current").onclick=()=>{
    if(editing){if(!dock)startSurface();return;}
    $("choose").showModal();
  };
  $("replace").onclick=()=>{$("choose").close();if(!editing)apply(true);};
  // Photoshop disables mouse and keyboard events in the native CEP surface
  // for a modal Type edit. Keep the same editor in the same client rectangle.
  const inline=!cep&&window.chrome&&window.chrome.webview;
  function snapshot(){
    return JSON.stringify({text:input.value,family,mode,pinned,a:input.selectionStart,b:input.selectionEnd,
      format:preview.className,start:preview.selectionStart,end:preview.selectionEnd,y:preview.scrollTop,iy:input.scrollTop,top:window.scrollY});
  }
  function restore(raw){
    const state=JSON.parse(raw);
    if(typeof state.text!=="string"||!Array.isArray(state.pinned))return;
    input.value=state.text;
    family=state.family==="ISI"?"ISI":"FM";
    mode=state.mode==="unicode"?"unicode":"singlish";
    if(JSON.stringify(pinned)!==JSON.stringify(state.pinned)){
      pinned=state.pinned.filter(t=>typeof t==="string"&&t.trim());
      if(!inline)save();else showTiles();
    }
    refresh();
    input.setSelectionRange(state.a,state.b);
    // CEP and WebView2 can have different local font access.
    if(state.format && state.format!==preview.className){
      const a=state.start,b=state.end;
      const encode=s=>window.AkuruLegacy.encode(s,family).text;
      if(state.format==="unicode"){
        preview.setSelectionRange(encode(unicode.slice(0,a)).length,encode(unicode.slice(0,b)).length);
      }else{
        const selected=result.text.slice(a,b);
        const offset=index=>{
          if(index===0)return 0;
          // Only needed when changing previews and retaining an existing selection.
          let lo=0,hi=unicode.length;
          while(lo<hi){
            const m=Math.floor((lo+hi)/2);
            if(encode(unicode.slice(0,m)).length<index)lo=m+1;else hi=m;
          }
          return lo;
        };
        const start=offset(a),end=offset(b);
        preview.setSelectionRange(start,end);
        if(selected && encode(selection())!==selected){
          preview.setSelectionRange(0,0);
          notify("Preview font changed. Select the words again.",true);
        }
      }
    }else preview.setSelectionRange(state.start,state.end);
    preview.scrollTop=state.y;input.scrollTop=state.iy;window.scrollTo(0,state.top);
    $("copyLabel").textContent=selection()?"Copy selection":"Copy";
  }
  function panelVisible(){
    if(!cep || document.hidden || innerWidth<=150 || innerHeight<=100)return false;
    try{return !cep.isWindowVisible || String(cep.isWindowVisible())==="true";}catch(e){return false;}
  }
  function syncSurface(){
    if(!editing || !cep)return;
    if(!dock){
      if(panelVisible() && Date.now()>=retryAt && failures<4)startSurface();
      return;
    }
    const d=dock;
    if(d.parked && !panelVisible())return;
    try{
      if(d.parked){
        clearTimeout(d.expiry);d.parked=false;d.epoch++;
        sendDraft(d);
      }
      const write=d.write("rect "+dockPosition());
      if((write&&write.err)||(!d.started&&Date.now()-d.born>5500))throw new Error("Lost input");
      // Only poll the fallback when the return pipe isn't acknowledging edits.
      if(!d.lastAck || Date.now()-d.lastAck>650)receiveBackup(d);
    }catch(e){stopSurface();retrySurface();}
  }
  function retrySurface(){
    if(!editing)return;
    retryAt=Date.now()+250*(++failures);
    if(failures>=4)notify("Unable to connect. Check WebView2, then re-enter the Type edit.",true);
  }
  function dockPosition(){
    const s=devicePixelRatio||1;
    const visible=panelVisible();
    return (visible?[screenX,screenY,innerWidth,innerHeight]:[0,0,0,0]).map(n=>Math.round(n*s)).join(",");
  }
  function encodeBytes(bytes){
    let s="";
    for(let i=0;i<bytes.length;i+=4096)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+4096));
    return btoa(s);
  }
  function decodeBytes(data){return Uint8Array.from(atob(data),c=>c.charCodeAt(0));}
  function keyFor(raw){return crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]);}
  // Some CEP versions stop forwarding stdout after the first response.
  // Recover the latest authenticated message using the short-lived session key.
  async function receiveBackup(d){
    if(!d.path||!d.key||d.reading||!window.cep.fs)return;
    d.reading=true;
    const epoch=d.epoch,initial=input.value;
    try{
      const item=window.cep.fs.readFile(d.path);
      if(!item||item.err||!item.data)return;
      const [seq,iv,data]=item.data.trim().split(":");
      if(!data||!/^\d+$/.test(seq)||+seq<=(d.seq||0))return;
      const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:decodeBytes(iv)},await d.key,decodeBytes(data));
      if(d.epoch===epoch && input.value===initial && (dock===d || (!dock&&d.finishing))&&+seq>(d.seq||0)){
        restore(new TextDecoder().decode(plain));d.seq=+seq;
        if(dock===d)d.write("ack "+seq);
      }
    }catch(e){/* Retry on the next heartbeat if a write was in progress. */}
    finally{d.reading=false;}
  }
  function sendDraft(d){
    const saved=JSON.parse(snapshot());
    if(d.path && crypto.subtle){
      if(!d.secret){
        const bytes=crypto.getRandomValues(new Uint8Array(32));
        d.key=keyFor(bytes);d.secret=encodeBytes(bytes);
      }
      saved.session=d.secret;
    }
    d.write("state "+btoa(unescape(encodeURIComponent(JSON.stringify(saved)))));
  }
  function parkSurface(){
    const d=dock;
    if(!d || d.parked)return;
    if(!d.started){stopSurface();return;}
    receiveBackup(d);d.parked=true;
    // Reuse just this renderer across a short burst of layer edits. Stop all
    // heartbeats during the pause. Native code also expires it independently.
    try{d.write("park");}catch(e){stopSurface();return;}
    d.expiry=setTimeout(()=>{if(d===dock && d.parked)stopSurface();},9500);
  }
  function stopSurface(){
    if(!dock)return;
    const d=dock;clearTimeout(d.expiry);d.finishing=true;if(!d.parked)receiveBackup(d);dock=null;
    try{d.write("close");}catch(e){}
  }
  function startSurface(){
    if(!editing||dock||!panelVisible()||!window.cep||!window.cep.process||!window.cep.process.stdin)return;
    try{
      const dir=decodeURIComponent(cep.getSystemPath("extension")).replace(/^file:\/+/i,"").replace(/^\/(?=[a-z]:)/i,"").replace(/\//g,"\\");
      const proc=window.cep.process,job=proc.createProcess(dir+"\\AkuruInput.exe","dock");
      if(!job||job.err||!(job.data>0))throw new Error("No input surface");
      const d=dock={epoch:0,born:Date.now(),pending:"",write:line=>proc.stdin(job.data,line+"\n")};
      proc.stdout(job.data,chunk=>{
        if(d!==dock || d.parked)return;
        // CEP can fragment stdout or include line separators in the callback.
        d.pending+=String(chunk).replace(/[\s\x00]/g,"");
        const parts=d.pending.split("!");d.pending=parts.pop();
        for(const frame of parts){
          if(frame.includes("@path:")){
            const path=new TextDecoder().decode(decodeBytes(frame.split("@path:").pop()));
            if(/\\MrGraphic\\Akuru\\edit-[a-f0-9]{32}\.tmp$/i.test(path))d.path=path;
          }
          if(frame.endsWith("@ready")&&!d.started){
            d.started=true;
            sendDraft(d);
            d.write("rect "+dockPosition());
          }
          const match=frame.match(/@sync([0-9]+):([a-z0-9+/=]+)$/i);
          if(match){
            try{
              const bytes=atob(match[2]),data=new Uint8Array(bytes.length);
              for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i);
              const s=new TextDecoder("utf-8").decode(data);
              if(+match[1]>(d.seq||0)){restore(s);d.seq=+match[1];}
              d.lastAck=Date.now();d.write("ack "+match[1]);
            }catch(e){notify("Could not retain the last edit.",true);}
          }
        }
      });
      proc.onquit(job.data,()=>{
        if(d===dock){clearTimeout(d.expiry);dock=null;if(!d.parked)retrySurface();}
      });
      d.write("rect "+dockPosition());
    }catch(e){stopSurface();retrySurface();}
  }
  if(cep){
    try{window.akuruEvents(updateTarget);}catch(e){notify("Unable to watch the Type cursor.",true);}
  }
  const previewsReady=Promise.all(["FM","ISI"].map(findFace)).then(()=>{
    if(fonts[family])refresh();
    document.body.dataset.previews="ready";
  });
  if(inline){
    let initialized=false,previous=null,key,serial=0,timeout;
    async function seal(state,seq){
      if(!key)return;
      try{
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},await key,new TextEncoder().encode(state));
        if(seq===serial)inline.postMessage("sealed:"+seq+":"+encodeBytes(iv)+":"+encodeBytes(new Uint8Array(data)));
      }catch(e){}
    }
    function sync(){
      if(!initialized)return;
      const state=snapshot();
      if(previous!==state){inline.postMessage("sync:"+state);previous=state;seal(state,++serial);}
    }
    inline.addEventListener("message",event=>{
      const msg=String(event.data);
      if(msg.startsWith("state:")){
        clearTimeout(timeout);busy=false;previous=null;
        document.querySelectorAll("dialog[open]").forEach(el=>el.close());
        const session=JSON.parse(msg.slice(6)).session;
        if(session&&crypto.subtle)key=keyFor(decodeBytes(session));
        updateTarget(true);restore(msg.slice(6));initialized=true;sync();
        inline.postMessage("shown");return;
      }
      if(msg==="synced"){document.querySelector(".heading p").textContent="Type cursor active · Synced";return;}
      if(msg==="unsynced"){document.querySelector(".heading p").textContent="Type cursor active · Keep a copy";return;}
      clearTimeout(timeout);busy=false;controls();
      if(msg==="sent")notify("Paste sent to Photoshop.");
      else notify(msg,true);
    });
    let scheduled=false;
    function schedule(){
      if(scheduled)return;
      scheduled=true;
      setTimeout(()=>{scheduled=false;sync();},0);
    }
    ["input","click","selectionchange","scroll","keyup"].forEach(name=>document.addEventListener(name,schedule,true));
    $("current").onclick=()=>{
      if(!initialized||busy||problem||!unicode.trim())return;
      const selected=outputText();
      if(!selected.trim())return;
      sync();busy=true;controls();
      timeout=setTimeout(()=>{
        busy=false;controls();notify("Check the canvas before retrying Update current.",true);
      },3500);
      inline.postMessage("insert:"+selected);
    };
    previewsReady.then(()=>inline.postMessage("ready"));
  }
  document.addEventListener("visibilitychange",syncSurface);
  window.addEventListener("resize",syncSurface);
  window.addEventListener("focus",syncSurface);
  window.addEventListener("pagehide",()=>{clearInterval(watch);stopSurface();});
  showTiles();refresh();
})();
