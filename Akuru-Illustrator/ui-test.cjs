const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true});
try{
const p=await b.newPage({viewport:{width:360,height:690}});
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{
  window.calls=[];window.targetKey='cursor:123:2:2';
  window.__adobe_cep__={evalScript:(s,f)=>{
    if(s==='AkuruAi.status()')f(window.targetKey);
    else{calls.push(s);f('OK:FMMalithix')}
  }};
});
await p.goto(require('url').pathToFileURL(require('path').resolve('build/stage/index.html')).href);
p.setDefaultTimeout(3500);
await p.fill('#input','sinhala akuru');
await p.getByText('Cursor synced',{exact:true}).waitFor();
await p.click('#current');
await p.evaluate(()=>window.targetKey='range:123:1:3');
await p.getByText('Text highlighted',{exact:true}).waitFor();
await p.evaluate(()=>{const a=document.querySelector('#preview');a.setSelectionRange(0,a.value.indexOf(' '))});
await p.click('#current');
await p.evaluate(()=>window.targetKey='frame:123');
await p.getByText('Text object selected',{exact:true}).waitFor();
await p.click('#current');
assert.equal(await p.evaluate(()=>calls.length),2);
await p.click('#replace');
await p.evaluate(()=>window.targetKey='none');
await p.getByText('No text selected',{exact:true}).waitFor();
await p.click('#current');
await p.click('#new');
const calls=await p.evaluate(()=>window.calls);
console.log(calls);
assert.equal(calls.length,4);
assert.ok(calls[0].includes('"isxy, wl=re","cursor:123:2:2"'));
assert.ok(calls[1].includes('"isxy,","range:123:1:3"'));
assert.ok(calls[2].includes('"isxy, wl=re","frame:123"'));
assert.ok(calls[3].startsWith('AkuruAi.write(false,'));
assert.deepEqual(errors,[]);
console.log('Panel selection changes, partial preview, confirmation and create passed');
}finally{await b.close()}
})();

