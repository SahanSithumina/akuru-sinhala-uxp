// Character codes checked against locally installed fonts. See the mapping notes in the project documentation.
// A cell is a base glyph followed by optional overrides for ් ි ී ු ූ ා.
// Missing cells use the profile's combining mark. Never re-encode output.
(function (root) {
  "use strict";
  const fm = {
    අ:"w", ආ:"wd", ඇ:"we", ඈ:"wE", ඉ:"b", ඊ:"B", උ:"W", ඌ:"W!",
    ඍ:"R", එ:"t", ඒ:"ta", ඓ:"ft", ඔ:"T", ඕ:"´", ඖ:"T!", "ං":"x", "ඃ":"#",
    ක:"l - - - l= l+", ඛ:"L Ä Å Ç", ග:". - - - .= .+", ඝ:">", ඞ:"X Ù",
    ඟ:"Õ - - - Õ= Õ+", ච:"p É Ñ Ö", ඡ:"P þ ý Â", ජ:"c Ê ð Ô", ඣ:"CO",
    ඤ:"[ - - - û ü", ඥ:"{ - - - × Ø", ඦ:"\u0060c",
    ට:"g Ü á à", ඨ:"G - À Á", ඩ:"v â ä ã", ඪ:"V - Ð Î", ණ:"K - ‚ Œ",
    ඬ:"~ å ç é", ත:"; - - - ;= ;+", ථ:": - Ó Ò", ද:"o - È § ÿ ¥",
    ධ:"O è ê ë", න:"k", ඳ:"| - ¢ £ ÷ ª", ප:"m", ඵ:"M - Ý Ú",
    බ:"n í ì î", භ:"N - - - N= N+", ම:"u ï ñ ó", ඹ:"U ò ô ö",
    ය:"h", ර:"r ¾ ß Í re rE", ල:", - - - ¨ Æ", ව:"j õ ú ù",
    ශ:"Y - - - Y= Y+", ෂ:"I", ස:"i", හ:"y", ළ:"< - - - ¿", ෆ:"*",
    "ක්‍ෂ":"Ì", "ද්‍ර":"ø", "රැ":"/", "රෑ":"?"
  };
  const isi = {
    අ:"R", ආ:"R£", ඇ:"R¥", ඈ:"R¦", ඉ:"S", ඊ:"T", උ:"U", ඌ:"U°",
    ඍ:"V", එ:"W", ඒ:"A", ඓ:"»W", ඔ:"X", ඕ:"B", ඖ:"X°", "ං":"¹", "ඃ":"º",
    ක:"Y - - - Yª Y®", ඛ:"Z C Å Æ", ග:"[ - - - [ª [®", ඝ:"]",
    ඟ:"\u0060 - - - \u0060ª \u0060®", ච:"a D Ç È", ඡ:"b E É Ê", ජ:"c F Ë Ì",
    ඣ:"„", ඤ:"d - - - Î Ï Í", ඥ:"e - - - - - Ð", ඦ:"¾c",
    ට:"f G Ñ Ò", ඨ:"g - Ó Ô", ඩ:"h H Õ Ö", ඪ:"i - Ø Ù", ණ:"j O Ú Û",
    ඬ:"k ¾H ¾Õ ¾Ö", ත:"l - - - lª l®", ථ:"m - Þ ß",
    ද:"n - ´ µ ã ä à", ධ:"o I é ê", න:"p", ඳ:"q - q‹ qš ¾ã ¾ä",
    ප:"r", ඵ:"s - í î", බ:"t J ï ð", භ:"u", ම:"v K ñ ò", ඹ:"w L ó ô",
    ය:"x", ර:"y M ù ú y¥ y¦", ල:"z - - - û ü", ව:"{ N ý þ",
    ශ:"|", ෂ:"}", ස:"~", හ:"ƒ", ළ:"… - - - †", ෆ:"‡",
    "ක්‍ෂ":"¿}", "ද්‍ර":"æ", "රැ":"÷", "රෑ":"ø"
  };
  const fmSigns = {"":"", "්":"a","ා":"d","ැ":"e","ෑ":"E","ි":"s","ී":"S","ු":"q","ූ":"Q",
    "ෘ":"D","ෲ":"DD","ෟ":"!", "්‍ර":"%", "්‍ය":"H"};
  const isiSigns = {"":"", "්":"Š","ා":"£","ැ":"¥","ෑ":"¦","ි":"‹","ී":"š","ු":"§","ූ":"«",
    "ෘ":"¯","ෲ":"¯¯","ෟ":"°", "්‍ර":"±", "්‍ය":"³"};
  const fmSymbols = {",":'"',".":"'","'":"z",'"':"˜","‘":"z","’":"Z","“":"—","”":"˜",
    "(":"^",")":"&","%":"]","/":"$","?":"@","!":"æ","=":"}","+":"¬",":":"(",";":"¦",
    "÷":"\u00ad","×":"«","–":"-","—":"-","*":")","•":"•"};
  const profiles = {
    FM: {rows:fm, signs:fmSigns, pre:"f", symbols:fmSymbols},
    ISI: {rows:isi, signs:isiSigns, pre:"»", symbols:{"÷":"¤","–":"–","—":"–"}},
    Apex: {rows:Object.assign({},fm,{ණ:"K - ‚ KS"}), signs:fmSigns, pre:"f", symbols:Object.assign({},fmSymbols,{"=":"=", "+":"+", "!":"æ"})},
    DL: {rows:Object.assign({},fm,{ණ:"K - “ ”", ඦ:"–", ඬ:"´ å ç é", ඤ:"[ - - - \\ ™", ඥ:"{ - - - « ¬"}),
      signs:fmSigns, pre:"f", symbols:Object.assign({},fmSymbols,{"!":"\u0060","+":"¤","=":"}",";":"·","“":"’","”":"¶",'"':"¶"})}
  };
  const before = {"ෙ":"", "ේ":"්", "ෛ":"", "ො":"ා", "ෝ":"ා්", "ෞ":"ෟ"};
  const columns = ["","්","ි","ී","ු","ූ","ා"];
  const isConsonant = c => /^[ක-නඳ-රලව-ෆ]$/.test(c);
  const isSign = c => /^[්ා-ුූෘ-ෟෲෳ]$/.test(c);
  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

  function syllable(profile, base, join, vowel) {
    const {rows, signs, pre} = profile;
    let prefix = "";
    if (has(before, vowel)) {
      prefix = vowel === "ෛ" ? pre + pre : pre;
      vowel = before[vowel];
    }
    const cells = rows[base].split(" ");
    function marked(sign) {
      const override = cells[columns.indexOf(sign)];
      if (override && override !== "-") return override;
      return rows[base + sign] || cells[0] + signs[sign];
    }
    if (vowel === "ා්") return prefix + (join ? cells[0] + signs[join] + signs["ා"] : marked("ා")) + signs["්"];
    if (!join) return prefix + marked(vowel);
    if (base === "ර" && join === "්‍ය") return prefix + (profile === profiles.ISI ? "Mx" : "©") + signs[vowel];
    // The hal sign for long e sits on the base before rakaransaya.
    if (join === "්‍ර" && (vowel === "්" || (base === "බ" && vowel === "ි" && profile !== profiles.ISI))) {
      return prefix + marked(vowel) + signs[join];
    }
    return prefix + cells[0] + signs[join] + signs[vowel];
  }

  function encode(input, family) {
    if (family === "Unicode") return {text:input, unsupported:[], latin:false};
    const profile = profiles[family];
    if (!profile) throw new Error("Unknown output format");
    const source = input.normalize("NFC");
    const missing = new Set();
    let text = "";
    function preserve(value) {
      missing.add(value);
      text += value;
    }
    for (let i = 0; i < source.length;) {
      const start = i;
      let c = source[i++];
      if (isConsonant(c)) {
        let join = "";
        const next = source.slice(i, i + 3);
        if ((c === "ක" && next === "්‍ෂ") || (c === "ද" && next === "්‍ර")) {
          c += next;
          i += 3;
        }
        const suffix = source.slice(i, i + 3);
        if (suffix === "්‍ර" || suffix === "්‍ය") {
          join = suffix;
          i += 3;
        }
        const vowel = isSign(source[i]) ? source[i++] : "";
        if (!profile.rows[c] || !(has(before, vowel) || has(profile.signs, vowel))) {
          preserve(source.slice(start, i));
        } else {
          text += syllable(profile, c, join, vowel);
        }
        // ZWNJ explicitly forbids a ligature. A reph before another consonant
        // is rendered as visible ර් when the font has no separate reph.
        if (vowel === "්" && (source[i] === "\u200c" || (c === "ර" && source[i] === "\u200d" && isConsonant(source[i+1])))) i++;
      } else if (has(profile.rows, c)) text += profile.rows[c];
      else if (has(profile.symbols, c)) text += profile.symbols[c];
      else if (/[\u0d80-\u0dff\u200c\u200d]/.test(c) ||
               (family !== "ISI" && /[#$&<>@[\]\\^_\u0060{|}~]/.test(c))) preserve(c);
      else text += c;
    }
    return {text, unsupported:Array.from(missing), latin:/[A-Za-z]/.test(source)};
  }
  root.AkuruLegacy = {encode};
})(typeof window === "undefined" ? module.exports : window);
