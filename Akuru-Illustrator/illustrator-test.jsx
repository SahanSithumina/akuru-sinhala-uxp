// Run with File > Scripts > Other Script. Touch only the new scratch document.
(function(){
    var doc, lines=[], path=File($.fileName).parent;
    function check(name,fn){try{lines.push(name+" "+fn());}catch(e){lines.push(name+" ERROR "+e+" line "+e.line);}}
    function hostFor(app){
        #include "panel/host.jsx"
        return AkuruAi;
    }
    try{
        doc=app.documents.add(DocumentColorSpace.RGB,500,500);
        var host=hostFor(app);
        var area=doc.textFrames.areaText(doc.pathItems.rectangle(480,10,350,100));
        area.contents="old";
        var point=doc.textFrames.pointText([50,200]);point.contents="old";
        function selectFrame(f){
            area.selected=false;point.selected=false;app.redraw();f.selected=true;app.redraw();
            var s=doc.selection;
            return [host.status(),s.length,s[0]&&s[0].typename,f.editable,f.story.textFrames.length,f.textSelection.length,f.uuid].join("|");
        }
        function update(f){
            var info=selectFrame(f);
            var res=host.write(true,"FM","abcdef",host.status());
            return info+" "+res+" "+f.contents;
        }
        check("area",function(){return update(area);});
        check("point",function(){return update(point);});
        check("partial",function(){
            doc.selection=null;var r=point.textRange;r.start=1;r.end=3;r.select(false);app.redraw();
            var key=host.status();return key+" "+(key.indexOf("range:")===0?host.write(true,"FM","XYZ",key):"skip")+" "+point.contents;
        });
        // Supply a real Illustrator range directly because select() can drop an empty selection.
        function inline(f,a,b,text){
            doc.selection=null;app.redraw();
            var r=f.textRange;r.start=a;r.end=b;
            var bridge=hostFor({documents:[doc],activeDocument:{selection:r},textFonts:app.textFonts});
            var key=bridge.status();
            var result=bridge.write(true,"FM",text,key);
            return key+" "+result+" "+f.contents+" actual "+host.status();
        }
        check("insert",function(){return inline(point,2,2,"HI");});
        check("replace",function(){return inline(point,0,3,"q");});
        check("end",function(){return inline(point,point.contents.length,point.contents.length,"END");});
        check("area cursor",function(){return inline(area,1,1,"XYZ");});
        check("new",function(){return host.write(false,"FM","new","");});
    }catch(e){lines.push("failure "+e+" line "+e.line);}
    finally{
        if(doc)doc.close(SaveOptions.DONOTSAVECHANGES);
        var out=new File(path+"/build/illustrator-results.txt");
        if(out.open("w")){out.write(lines.join("\n"));out.close();}
    }
})();

