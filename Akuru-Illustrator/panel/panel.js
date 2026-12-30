(function(){
  "use strict";
  const $ = id => document.getElementById(id);
  const input=$("input"), preview=$("preview"), cep=window.__adobe_cep__;
  const defaults=["ඳ","ඦ","ඟ","ඬ","ඹ"], key="lk.mrgraphic.akuru.illustrator.shortcuts.v1";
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
  let storageError=false;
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
    $("new").disabled=$("current").disabled;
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
  const labels={cursor:"Cursor synced",range:"Text highlighted",frame:"Text object selected",
    none:"No text selected",closed:"No document",locked:"Locked or linked text",unavailable:"Waiting for Illustrator"};
  let current="", confirmation="", checking=false;
  function sync(){
    if(!cep || checking || busy || document.hidden || $("choose").open) return;
    checking=true;
    function received(value){
      checking=false;
      if(busy || $("choose").open)return;
      const kind=String(value).split(":")[0];
      current=labels[kind]?value:"unavailable";
      const inline=kind==="cursor" || kind==="range";
      document.body.classList.toggle("editing",inline);
      $("target").textContent=labels[kind]||labels.unavailable;
      $("actionLabel").textContent=kind==="cursor"?"Insert at cursor":kind==="range"?"Replace selection":"Update text";
    }
    try {cep.evalScript("AkuruAi.status()",received);}
    catch(e){received("unavailable");}
  }
  function apply(expected){
    if(busy||problem||!unicode.trim()) return;
    if(!cep){notify("Open Akuru inside Illustrator to edit text.",true);return;}
    const kind=expected?expected.split(":")[0]:"new";
    const inline=kind==="cursor" || kind==="range";
    const text=inline?outputText():result.text;
    if(!text)return;
    const args=[!!expected,family,text,expected||""].map(x=>JSON.stringify(x).replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029")).join(",");
    const output=family;
    busy=true;controls();notify("Applying text.");
    function done(answer){
      busy=false;controls();sync();
      if(!answer||answer==="EvalScript error.") {notify("Check the text selection in Illustrator.",true);return;}
      if(answer.indexOf("OK:")!==0){notify(answer,true);return;}
      const matched=answer.slice(3).toUpperCase().indexOf(output)===0;
      const message={new:"Text added.",frame:"Text updated.",cursor:"Text inserted.",range:"Selection replaced."};
      notify(message[kind]+(matched?"":" Select a "+output+" font in Illustrator."));
    }
    try{cep.evalScript("AkuruAi.write("+args+")",done);}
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

  function hint(){
    return fonts[family]?"Use the Type tool to insert or replace text.":"Unicode preview. Apply a "+family+" font in Illustrator.";
  }
  $("current").onclick=()=>{
    if(busy || problem || !unicode.trim())return;
    if(/^frame:/.test(current)){
      confirmation=current;
      $("choose").showModal();
    }else if(/^(cursor|range):/.test(current)){
      apply(current);
    }else{
      sync();
      notify(current==="locked"?"Select unlocked, unlinked text.":"Place the Type cursor or select one text object.",true);
    }
  };
  $("replace").onclick=()=>{$("choose").close();apply(confirmation);};
  const timer=setInterval(sync,500);
  window.addEventListener("pagehide",()=>clearInterval(timer));
  window.addEventListener("focus",sync);
  document.addEventListener("visibilitychange",sync);
  showTiles();refresh();sync();
  Promise.all(["FM","ISI"].map(findFace)).then(refresh);
})();

