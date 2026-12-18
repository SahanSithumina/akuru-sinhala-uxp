// Photoshop CEP bridge. Only the encoded contents cross from the panel.
var AkuruPanel = (function () {
    function multipleLayers() {
        var ref = new ActionReference();
        var key = stringIDToTypeID("targetLayersIDs");
        ref.putProperty(stringIDToTypeID("property"), key);
        ref.putEnumerated(stringIDToTypeID("document"), stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
        var state = executeActionGet(ref);
        return state.hasKey(key) && state.getList(key).count !== 1;
    }
    function write(replace, contents) {
        if (!app.documents.length) return "Open a document first.";
        if (typeof contents !== "string" || !/\S/.test(contents)) return "Enter some text first.";
        var doc = app.activeDocument;
        var selected = doc.activeLayer;
        var isText = selected.typename === "ArtLayer" && selected.kind === LayerKind.TEXT;
        if (replace && (!isText || multipleLayers())) return "Select one editable text layer.";
        if (replace && selected.allLocked) return "Unlock the selected layer first.";
        var oldFont = null;
        if (isText) {
            try { oldFont = selected.textItem.font; } catch (ignored) {}
        }
        var before = doc.activeHistoryState;
        var changed = false;
        try {
            var layer = selected;
            if (!replace) {
                layer = doc.artLayers.add();
                changed = true;
                layer.kind = LayerKind.TEXT;
                var item = layer.textItem;
                if (oldFont) item.font = oldFont;
            }
            layer.textItem.contents = contents.replace(/\r\n?|\n/g, "\r");
            changed = true;
            if (!replace) {
                // Position after setting contents. A blank type layer may have no bounds.
                // With percentage rulers .as("px") is NaN. Read and move in pixels,
                // then restore the user's units even if Photoshop rejects the move.
                var units = app.preferences.rulerUnits;
                try {
                    if (units !== Units.PIXELS) app.preferences.rulerUnits = Units.PIXELS;
                    var bounds = layer.bounds;
                    var dx = doc.width.value * 0.10 - bounds[0].value;
                    var dy = doc.height.value * 0.45 - bounds[1].value;
                    layer.translate(UnitValue(dx,"px"),UnitValue(dy,"px"));
                } finally {
                    if (units !== Units.PIXELS) app.preferences.rulerUnits = units;
                }
            }
            var font = "";
            try { font = layer.textItem.font; } catch (ignored2) {}
            return "OK:" + font;
        } catch (err) {
            if (changed) {
                try { doc.activeHistoryState = before; } catch (ignored3) {}
            }
            return "Photoshop could not apply the text. " + err.message + " (" + err.line + ")";
        }
    }
    return {write:write};
}());
