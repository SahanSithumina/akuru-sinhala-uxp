// Photoshop blocks evalScript during modal edits. Subscribe before an edit can
// begin and replay the last tool state if the dock is first opened mid-edit.
window.akuruEvents=function(update){
  "use strict";
  const cep=window.__adobe_cep__, prefix="lk.mrgraphic.akuru.";
  const id=prefix+(update?"panel":"events");
  const query=prefix+"queryType", reply=prefix+"typeState";
  const appId=cep.getHostEnvironment?JSON.parse(cep.getHostEnvironment()).appId:"PHXS";
  function send(type,data){
    cep.dispatchEvent({type,scope:"APPLICATION",appId,extensionId:id,data});
  }
  let active=null,handedOff=false,typeLevel=0,nested=false;
  const retire=prefix+"directEventsReady";
  function record(on){
    if(update){
      update(on);
      // Retire the invisible startup page only after an actual direct
      // notification. Never assume registration succeeded during a Type edit.
      if(!on&&!handedOff){handedOff=true;send(retire,"ready");}
      return;
    }
    if(active===on)return;
    active=on;send(reply,on?"editing":"idle");
  }
  function onTool(event){
    let data=event.data;
    if(typeof data==="string"){
      try{data=JSON.parse(data.replace(/^ver\d+,\s*/,""));}catch(e){return;}
    }
    const d=(data&&data.eventData)||data||{};
    const state=(d.state&&d.state._value)||d.state;
    // A temporary tool (such as Hand on Space) can be nested in a Type
    // edit. Its enter/exit pair must not park the editor during focus transfer.
    if(state==="exit"||state==="cancel"||state==="commit"||d.level===0){
      if(nested && d.level>=typeLevel){
        if(d.level===typeLevel)nested=false;
        return;
      }
      typeLevel=0;nested=false;record(false);return;
    }
    if(state!=="enter")return;
    if(typeLevel && d.level>typeLevel){nested=true;return;}
    // A crop, brush or transform can be modal as well. Match only text edits.
    const kind=JSON.stringify([d.tool,d.title,d.kind,d.toolID,d.toolName]);
    const isType=/(?:horizontal|vertical)?(?:type|text)Tool|(?:^|[" ])(?:Horizontal |Vertical )?Type(?: Tool)?[" ]|[" ]text edit|[" ](?:TxTl|txBx|typeCreateOrEdit)[" ]/i.test(kind)&&!/mask/i.test(kind);
    typeLevel=isType?(d.level||1):0;
    record(isType);
  }

  send("com.adobe.PhotoshopPersistent",id);
  if(!cep.addEventListener)return;
  if(update){
    cep.addEventListener(reply,e=>{
      if(e.data==="editing"||e.data==="idle")update(e.data==="editing");
    });
    send(query,"get");
  }else{
    cep.addEventListener(retire,e=>{
      if(e.data!=="ready" || typeof cep.closeExtension!=="function")return;
      send("com.adobe.PhotoshopUnPersistent",id);
      cep.closeExtension();
    });
    cep.addEventListener(query,()=>{
      if(active!==null)send(reply,active?"editing":"idle");
    });
  }
  // Keep direct notifications too, including on hosts without background startup.
  cep.addEventListener("com.adobe.PhotoshopJSONCallback"+id,onTool);
  cep.evalScript('stringIDToTypeID("toolModalStateChanged").toString()',value=>{
    if(/^\d+$/.test(value))send("com.adobe.PhotoshopRegisterEvent",value);
  });
};
