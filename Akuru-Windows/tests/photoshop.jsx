(function(){
  var doc=app.documents.add(UnitValue(960,"px"),UnitValue(540,"px"),72,"Akuru test - temporary");
  var oldDialogs=app.displayDialogs, oldUnits=app.preferences.rulerUnits;
  var report="Photoshop "+app.version;
  function check(ok,msg){if(!ok)throw new Error(msg);}
  try{
    app.displayDialogs=DialogModes.NO;
    var api=AkuruPanel;
    var fm="isxy, wl=re", isi="~‹¹ƒz RYªy¥";
    check(api.write(true,fm)==="Select one editable text layer.","Non-text check");
    app.preferences.rulerUnits=Units.PERCENT;
    var first=api.write(false,fm);
    check(first.indexOf("OK:")===0 && doc.activeLayer.textItem.contents===fm,"New from background "+first);
    check(app.preferences.rulerUnits===Units.PERCENT,"Ruler units not restored");
    app.preferences.rulerUnits=Units.PIXELS;
    check(Math.abs(doc.activeLayer.bounds[0].value-96)<2 && Math.abs(doc.activeLayer.bounds[1].value-243)<2,"Position");
    app.preferences.rulerUnits=oldUnits;
    report+=" / new from background";
    var base=doc.artLayers.add();
    base.kind=LayerKind.TEXT;
    base.textItem.font="FMMalithix";
    base.textItem.contents="original";
    var count=doc.layers.length;
    var created=api.write(false,fm);
    check(created==="OK:FMMalithix","New layer response "+created);
    check(doc.layers.length===count+1 && base.textItem.contents==="original","Layer count or source");
    check(doc.activeLayer.textItem.contents===fm,"FM contents");
    report+=" / FM created, original unchanged";
    doc.activeLayer.textItem.font="IsiAgniix";
    var updated=api.write(true,isi);
    check(updated==="OK:IsiAgniix","Update response "+updated);
    check(doc.layers.length===count+1 && doc.activeLayer.textItem.contents===isi,"ISI update");
    report+=" / ISI updated, font preserved";
    doc.activeLayer.textItem.font="IskoolaPota";
    var uni=api.write(false,"සිංහල\nඅකුරු");
    check(uni==="OK:IskoolaPota" && doc.activeLayer.textItem.contents==="සිංහල\rඅකුරු","Multiline "+uni);
    return report+" / Unicode multiline created";
  }catch(e){return "Test failed at "+e.line+" "+e.message;}
  finally{app.preferences.rulerUnits=oldUnits;app.displayDialogs=oldDialogs;doc.close(SaveOptions.DONOTSAVECHANGES);}
})();
