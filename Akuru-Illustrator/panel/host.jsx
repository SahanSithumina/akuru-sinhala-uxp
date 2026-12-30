// Illustrator ExtendScript. Keep syntax compatible with ES3.
var AkuruAi = (function () {
    function matchFont(family, attrs) {
        var names = family === "FM" ? ["FMMalithix","FMMalithi","FMAbhayax","FMAbhaya"] : ["IsiAgniix","IsiAgnix","IsiAgni"];
        try {
            var font = attrs.textFont;
            if (font.name.toUpperCase().indexOf(family) === 0) return font;
        } catch (ignored) {}
        for (var i=0; i<names.length; i++) {
            try { return app.textFonts.getByName(names[i]); } catch (missing) {}
        }
        return null;
    }
    // Point text throws on previousFrame/nextFrame. The story works for all frame types.
    function inspect() {
        if (!app.documents.length) return {kind:"closed"};
        var doc=app.activeDocument, s=doc.selection, frame, story, start, end;
        if (s && !s.typename && s.length===1) s=s[0];
        if (!s) return {kind:"none"};
        if (s.typename==="TextFrame") {
            frame=s;
            story=frame.story;
            if (!frame.editable || story.textFrames.length!==1) return {kind:"locked"};
            var parts=frame.textSelection;
            if (parts && parts.length>1) return {kind:"none"};
            if (parts && parts.length===1 && (parts[0].start!==0 || parts[0].end!==story.textRange.end)) {
                s=parts[0];
            } else return {kind:"frame",frame:frame,key:"frame:"+frame.uuid};
        }
        if (s.typename==="InsertionPoint") {
            story=s.story;
            if (s.parent.start!==s.parent.end) return {kind:"none"};
            start=end=s.parent.start;
        } else if (s.typename==="TextRange") {
            story=s.story;
            start=s.start;
            end=s.end;
        } else return {kind:"none"};
        if (!story || story.textFrames.length!==1) return {kind:"locked"};
        frame=story.textFrames[0];
        if (!frame.editable) return {kind:"locked"};
        if (!(start>=0 && start<=end && end<=story.textRange.end)) return {kind:"none"};
        var kind=start===end?"cursor":"range";
        return {kind:kind,story:story,start:start,end:end,key:[kind,frame.uuid,start,end].join(":")};
    }
    function status() {
        try { var t=inspect(); return t.key || t.kind; }
        catch(e) {return "unavailable";}
    }
    function span(story,start,end) {
        var r=story.textRange;
        r.start=start;
        r.end=end;
        return r;
    }
    function write(replace,family,text,expected) {
        if (!app.documents.length) return "Open an Illustrator document first.";
        if (!text || (family!=="FM" && family!=="ISI")) return "Check the conversion.";
        var doc=app.activeDocument,created=null,written=false,frame,font;
        text=text.replace(/\r\n|\n/g,"\r");
        try {
            if (replace) {
                var t=inspect();
                if (!t.key || expected!==t.key) return "Selection changed. Check the cursor and try again.";
                if (t.kind!=="frame") {
                    var r=span(t.story,t.start,t.end);
                    font=matchFont(family,r.characterAttributes);
                    var before=t.story.textRange.end;
                    r.contents=text;
                    written=true;
                    var after=t.story.textRange.end;
                    var next=t.end+after-before;
                    if (next!==t.start+text.length) return "Check the inserted text before retrying.";
                    if (font) span(t.story,t.start,next).characterAttributes.textFont=font;
                    span(t.story,next,next).select(false);
                    return "OK:"+(font?font.name:"");
                }
                frame=t.frame;
            } else {
                var boards=doc.artboards,rect=boards[boards.getActiveArtboardIndex()].artboardRect;
                created=doc.activeLayer.textFrames.pointText([(rect[0]+rect[2])/2,(rect[1]+rect[3])/2]);
                frame=created;
            }
            font=matchFont(family,frame.textRange.characterAttributes);
            frame.contents=text;
            written=true;
            if (font) frame.textRange.characterAttributes.textFont=font;
            if (created) {
                created.textRange.characterAttributes.size=28;
                created.left=(rect[0]+rect[2]-created.width)/2;
                app.selection=null;
                created.selected=true;
            }
            return "OK:"+(font?font.name:"");
        } catch (e) {
            if (written) return "Text changed. Check the cursor and "+family+" font before continuing.";
            if (created) try { created.remove(); } catch (ignored) {}
            return "Check the active layer and text selection in Illustrator.";
        }
    }
    return {write:write,status:status};
})();


