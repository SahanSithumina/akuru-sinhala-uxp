const assert=require("node:assert/strict");
const {compose}=require("../panel/singlish.js").AkuruSinhala;
const {encode}=require("../panel/legacy.js").AkuruLegacy;
const cases={
  "aa ee":"ආ ඊ","nda ndja nga nDa mba":"ඳ ඦ ඟ ඬ ඹ","saඳu":"සඳු",
  "sinhala akuru":"සිංහල අකුරු","shrii laxkaa":"ශ්‍රී ලංකා","2026 usas peLa":"2026 උසස් පෙළ",
  "gaNithaya":"ගණිතය","vidhyaawa":"විද්‍යාව","shreeNiya":"ශ්‍රේණිය",
  "aDhYaapanaya":"අධ්‍යාපනය","prashna pathraya":"ප්‍රශ්න පත්‍රය",
  "kRu":"කෘ","sanyuktha ganithaya":"සංයුක්ත ගණිතය","A/L":"A/L","පන්ති":"පන්ති"
};
for(const [src,sinhala] of Object.entries(cases))assert.equal(compose(src),sinhala,src);
for (const [word,fm,isi] of [
 ["සිංහල අකුරු","isxy, wl=re","~‹¹ƒz RYªy¥"],["ඳඦඟඬඹ","|\u0060cÕ~U","q¾c\u0060kw"],
 ["ගණිතය",".‚;h","[Úlx"],["ශ්‍රී ලංකා","Y%S ,xld","|±š z¹Y£"],["විද්‍යාව","úoHdj","ýn³£{"],
 ["උසස් පෙළ","Wiia fm<","U~~Š »r…"],["ශ්‍රේණිය","fYa%‚h","»|Š±Úx"],
 ["2026 (10%)\n7:30!","2026 ^10]&\n7(30æ","2026 (10%)\n7:30!"]]){
   assert.equal(encode(word,"FM").text,fm);assert.equal(encode(word,"ISI").text,isi);
   assert.equal(encode(word,"Unicode").text,word);
}
assert.ok(encode("A/L ගණිතය","FM").latin);
assert.deepEqual(encode("ඞ","ISI").unsupported,["ඞ"]);
let count=0;
for(const family of ["FM","ISI"]){
 for(const base of "කඛගඝඞඟචඡජඣඤඥඦටඨඩඪණඬතථදධනඳපඵබභමඹයරලවශෂසහළෆ"){
  if(family==="ISI" && base==="ඞ")continue;
  for(const mark of ["",..."්ාැෑිීුූෘෙේෛොෝෞෲ"]){
    const word=base+mark;
    const out=encode(word,family);
    assert.ok(out.text && !/undefined|[\u0d80-\u0dff\u200c\u200d]/.test(out.text));
    assert.equal(out.text,encode(word.normalize("NFD"),family).text);
    assert.deepEqual(out.unsupported,[]);
    count++;
  }
 }
}
console.log("Singlish, example text and "+count+" consonant/mark combinations passed");
