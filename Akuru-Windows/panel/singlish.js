// Case-sensitive phonetic keyboard with common spellings for teaching material.
(function(root) {
  "use strict";
  const consonants = {
    k:"ක",kh:"ඛ",K:"ඛ",g:"ග",gh:"ඝ",G:"ඝ",nng:"ඟ",ng:"ඟ",
    ch:"ච",c:"ච",Ch:"ඡ",chh:"ඡ",j:"ජ",jh:"ඣ",q:"ඣ",ny:"ඤ",
    KN:"ඤ",GN:"ඥ",gn:"ඥ",nnj:"ඦ",ndj:"ඦ",
    t:"ට",T:"ඨ",d:"ඩ",D:"ඪ",N:"ණ",nD:"ඬ",nnd:"ඬ",
    th:"ත",Th:"ථ",dh:"ද",Dh:"ධ",n:"න",nd:"ඳ",ndh:"ඳ",nndh:"ඳ",
    p:"ප",ph:"ඵ",P:"ඵ",b:"බ",bh:"භ",m:"ම",B:"ඹ",mb:"ඹ",
    y:"ය",r:"ර",l:"ල",v:"ව",w:"ව",sh:"ශ",Sh:"ෂ",shh:"ෂ",s:"ස",
    h:"හ",L:"ළ",f:"ෆ",kSh:"ක්‍ෂ",ksh:"ක්‍ෂ"
  };
  const vowels = {
    a:["අ",""],aa:["ආ","ා"],A:["ඇ","ැ"],ae:["ඇ","ැ"],aA:["ඇ","ැ"],
    Aa:["ඈ","ෑ"],aee:["ඈ","ෑ"],AA:["ඈ","ෑ"],aae:["ඈ","ෑ"],
    i:["ඉ","ි"],ii:["ඊ","ී"],ee:["ඊ","ී"],ie:["ඊ","ී"],I:["ඊ","ී"],
    u:["උ","ු"],uu:["ඌ","ූ"],U:["ඌ","ූ"],e:["එ","ෙ"],E:["ඒ","ේ"],
    ei:["ඒ","ේ"],ey:["ඒ","ේ"],ai:["ඓ","ෛ"],o:["ඔ","ො"],O:["ඕ","ෝ"],
    oo:["ඕ","ෝ"],oe:["ඕ","ෝ"],au:["ඖ","ෞ"],Ru:["ඍ","ෘ"],Ruu:["ඎ","ෲ"]
  };
  const marks = {"\\n":"ං","\\h":"ඃ","\\N":"ඞ","\\R":"ඍ",x:"ං"};
  const words = {
    sinhala:"සිංහල",sinhalaya:"සිංහලය",sri:"ශ්‍රී",shri:"ශ්‍රී",shree:"ශ්‍රී",
    lanka:"ලංකා",lankaa:"ලංකා",shreniya:"ශ්‍රේණිය",shreeniya:"ශ්‍රේණිය",
    ganithaya:"ගණිතය",ganithayata:"ගණිතයට",ganitha:"ගණිත",vidyawa:"විද්‍යාව",
    vidyaawa:"විද්‍යාව",vidya:"විද්‍යා",vidhya:"විද්‍යා",ingreesi:"ඉංග්‍රීසි",
    ingrisi:"ඉංග්‍රීසි",panthi:"පන්ති",panthiya:"පන්තිය",
    pela:"පෙළ",pelaata:"පෙළට",adyaapanaya:"අධ්‍යාපනය",adhyapanaya:"අධ්‍යාපනය",
    shishyathwaya:"ශිෂ්‍යත්වය",samaja:"සමාජ",rasayana:"රසායන",sanyuktha:"සංයුක්ත",
    sanyukta:"සංයුක්ත",samyuktha:"සංයුක්ත",bhaashawa:"භාෂාව",bhashawa:"භාෂාව",
    prashna:"ප්‍රශ්න",prashnaya:"ප්‍රශ්නය",pathraya:"පත්‍රය",prathipala:"ප්‍රතිඵල",
    vibhagaya:"විභාගය",wibhagaya:"විභාගය",vishaya:"විෂය",guruwaraya:"ගුරුවරයා",
    ayubowan:"ආයුබෝවන්",aayubowan:"ආයුබෝවන්",namuth:"නමුත්",suba:"සුබ",
    sanduda:"සඳුදා",sikurada:"සිකුරාදා",senasurada:"සෙනසුරාදා",irida:"ඉරිදා"
  };
  const keys = table => Object.keys(table).sort((a,b) => b.length-a.length);
  const bases=keys(consonants), signs=keys(vowels), special=keys(marks);
  function word(src) {
    const lower=src.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(words,lower)) return words[lower];
    if (/^[SCJHMRVWYF][a-z]/.test(src) && !/^(Sh|Ch)/.test(src)) src=src[0].toLowerCase()+src.slice(1);
    if (/^[A-Z][a-z]+$/.test(src) && /^(Akuru|Sinhala|Usas|Nawa|Nava|Kavi|Igenuma|Iskoola)$/.test(src)) src=lower;
    let out="", i=0;
    const match=list=>list.find(k=>src.startsWith(k,i));
    while (i < src.length) {
      const extra=match(special);
      if (extra) {out+=marks[extra]; i+=extra.length; continue;}
      const independent=match(signs);
      if (independent) {out+=vowels[independent][0]; i+=independent.length; continue;}
      const base=match(bases);
      if (!base) {out+=src[i++]; continue;}
      i+=base.length;
      if (base==="n" && (src[i]==="k" || src[i]==="h")) {out+="ං";continue;}
      out+=consonants[base];
      if (src[i]==="r" || src[i]==="Y" || (src[i]==="y" && base!=="r")) {
        out+=src[i++]==="r" ? "්‍ර" : "්‍ය";
      }
      const sign=match(signs);
      if (sign) {out+=vowels[sign][1]; i+=sign.length;}
      else out+="්";
    }
    return out;
  }
  function compose(text) {
    return String(text || "").replace(/\b[AO]\/L\b|[A-Za-z\\]+/g,(part,offset,source)=>{
      if (part.indexOf("/")>=0) return part;
      if (offset && /[ක-නඳ-රලව-ෆ]/.test(source[offset-1])) {
        const vowel=signs.find(key=>part.startsWith(key));
        if(vowel) return vowels[vowel][1]+word(part.slice(vowel.length));
      }
      return word(part);
    }).normalize("NFC");
  }
  root.AkuruSinhala={compose};
})(typeof window==="undefined" ? module.exports : window);
