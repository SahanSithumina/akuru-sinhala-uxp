const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const frame={typename:"TextFrame",editable:true,width:120,uuid:"123",contents:"abc",
  get previousFrame(){throw Error("unavailable for point text")}};
const story=frame.story={textFrames:[frame],get textRange(){return range(0,frame.contents.length)}};
let caret,styled;
function range(start,end){
  return {typename:"TextRange",story,start,end,length:end-start,
    characterAttributes:{set textFont(font){styled=font.name}},
    set contents(t){frame.contents=frame.contents.slice(0,this.start)+t+frame.contents.slice(this.end)},
    select(){caret=[this.start,this.end]}};
}
Object.defineProperty(frame,"textRange",{get:()=>story.textRange});
const boards=[{artboardRect:[100,800,900,200]}];
boards.getActiveArtboardIndex=()=>0;
const doc={selection:[],artboards:boards,activeLayer:{textFrames:{pointText(p){
  assert.equal(p.join(","),"500,500");return frame;
}}}};
const ctx={app:{documents:[doc],activeDocument:doc,textFonts:{getByName:name=>({name})}}};
vm.runInNewContext(fs.readFileSync("build/stage/host.jsx","utf8"),ctx);
const {write,status}=ctx.AkuruAi;
assert.equal(write(false,"FM","one\ntwo"),"OK:FMMalithix");
assert.equal(frame.contents,"one\rtwo");
assert.equal(frame.left,440);
for(const selection of [null,[],[frame,frame],[{typename:"PathItem"}],{typename:"TextRange",length:0}]){
  doc.selection=selection;
  assert.doesNotMatch(write(true,"ISI","bad","frame:123"),/^OK/);
}
assert.equal(frame.contents,"one\rtwo");
doc.selection=[frame];
assert.equal(status(),"frame:123");
assert.equal(write(true,"ISI","hello",status()),"OK:IsiAgniix");
assert.equal(frame.contents,"hello");
frame.textSelection=[range(1,4)];
assert.equal(status(),"range:123:1:4");
assert.match(write(true,"FM","XYZ",status()),/^OK/);
assert.equal(frame.contents,"hXYZo");
assert.deepEqual(caret,[4,4]);
assert.equal(styled,"FMMalithix");
doc.selection=range(2,2);
const old=status();
assert.equal(old,"cursor:123:2:2");
doc.selection=range(3,3);
assert.doesNotMatch(write(true,"FM","bad",old),/^OK/);
assert.match(write(true,"FM","!",status()),/^OK/);
assert.equal(frame.contents,"hXY!Zo");
assert.deepEqual(caret,[4,4]);
doc.selection={typename:"InsertionPoint",story,parent:range(0,0)};
assert.equal(status(),"cursor:123:0:0");
story.textFrames.push({});
assert.equal(status(),"locked");
ctx.app.documents=[];
assert.match(write(false,"FM","test"),/Open/);
console.log("Selection guards, whole frame, highlight, cursor, styles and stale edits passed");
