'use strict';

const $ = selector => document.querySelector(selector);
const repo = 'https://github.com/SahanSithumina/akuru-sinhala-uxp';
const release = repo + '/releases/download/v1.5.1/';
const installers = {
  photoshop: {version:'1.5.1', requires:'Photoshop 2020+', image:'akuru-icon.webp',
    url:release+'Akuru-Setup.exe', checksum:release+'SHA256SUMS.txt'},
  illustrator: {version:'0.2.0', requires:'Illustrator 2022+', image:'akuru-illustrator.png',
    url:repo+'/releases/download/illustrator-v0.2.0/Akuru-Illustrator-Setup.exe',
    checksum:repo+'/releases/tag/illustrator-v0.2.0'}
};

// Verified public release totals for offline loads or GitHub API rate limits.
let downloads = {exe:79, zip:13, asOf:'30 Dec 2026'};
function showDownloads() {
  const {exe,zip,asOf} = downloads;
  const total = (exe+zip).toLocaleString('en-US');
  document.querySelectorAll('[data-total]').forEach(el => { el.textContent = total; });
  const source = asOf ? 'GitHub as of ' + asOf : 'GitHub releases';
  $('.download-total').title = source + ' · Windows installers and ZIPs across all versions';
  const details = $('.download-summary small');
  if (details) details.textContent = exe + ' installers · ' + zip + ' ZIPs · ' + source +
    '. Includes repeat downloads across versions.';
}
async function refreshDownloads() {
  let exe=0, zip=0, matched=false;
  for (let page=1; ;page++) {
    const url='https://api.github.com/repos/SahanSithumina/akuru-sinhala-uxp/releases?per_page=100&page='+page;
    const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
    if (!response.ok) return;
    const releases=await response.json();
    for (const release of releases) {
      if (release.draft) continue;
      for (const asset of release.assets) {
        if (!/^Akuru-((?:Illustrator-)?Setup\.exe|[\d.]+-Windows\.zip)$/i.test(asset.name)) continue;
        if (!Number.isSafeInteger(asset.download_count) || asset.download_count<0) return;
        matched=true;
        if (/\.exe$/i.test(asset.name)) exe+=asset.download_count;
        else zip+=asset.download_count;
      }
    }
    if (releases.length<100) break;
  }
  if (matched) {
    downloads={exe,zip};
    showDownloads();
  }
}
showDownloads();
refreshDownloads().catch(()=>{ /* Keep the dated count if GitHub is unavailable. */ });
const apps = [
  {
    id:'photoshop', name:'Photoshop', icon:'Ps', color:'#49b6ff', bg:'#062344',
    status:'Available', kind:'Windows plugin', title:'Window → Extensions (Legacy) → Akuru',
    steps:[
      'Close Photoshop. Run Akuru-Setup.exe in your Windows account and choose Install Akuru. If it’s already installed, choose Repair / Update.',
      'Restart Photoshop. Open Window → Extensions (Legacy) → Akuru. In Photoshop 2020, use Window → Extensions → Akuru. Drag the panel beside Character and look for the අ icon when collapsed.',
      'Open a document. Type “sinhala akuru” in Singlish mode, select FM Fonts or ISI Fonts and click New text layer. Apply a matching installed font, such as FM Malithi or Isi Agni.',
      'To edit existing text, place the Type cursor in the layer. Wait for “Type cursor active · Synced” before clicking Update current. This replaces the Windows clipboard.'
    ],
    tip:'Still missing? Check that Photoshop supports classic CEP extensions and that you installed Akuru under the same Windows account. Live editing needs Microsoft Edge WebView2 Runtime.'
  },
  {
    id:'web', name:'Akuru Web', icon:'akuru', color:'#c9afff', bg:'transparent', status:'Available', kind:'Browser tool',
    title:'Open the playground on this page',
    steps:['Type Singlish or paste Sinhala Unicode into the first box. Capital letters can change a sound.','Check the preview, choose Unicode, FM or ISI and press Copy. The preview stays in Sinhala even when copying font codes.','Paste into an editable text field. For FM or ISI, apply a compatible font to the pasted text.'],
    tip:'Use Unicode for messaging, websites and most mobile editors.'
  },
  {
    id:'premiere', name:'Premiere Pro', icon:'Pr', color:'#ae9cff', bg:'#211354',
    kind:'Video plugin', title:'Type tool → Program Monitor',
    steps:['Move the playhead to the start of your title. Choose the Type tool (T).','Click in the Program Monitor and paste the copied text.','Select the title and adjust the font in Properties. Trim the graphic on the timeline to set its duration.'],
    tip:'If a shortcut runs instead of pasting, click inside the title until the text cursor appears.'
  },
  {
    id:'illustrator', name:'Illustrator', icon:'Ai', color:'#ff9c28', bg:'#3c1c04',
    status:'Available', kind:'Windows plugin', title:'Window → Extensions → Akuru Ai',
    steps:[
      'Close Illustrator. Run Akuru-Illustrator-Setup.exe and choose Install Akuru or Repair / Update.',
      'Restart Illustrator and open Window → Extensions → Akuru Ai. You can dock the orange icon beside your other panels.',
      'Type "sinhala akuru" or paste Sinhala. Choose FM or ISI and click New text to create editable text on the active artboard.',
      'For a word or phrase, use the Type tool. Wait for Cursor synced to insert, or highlight text and choose Replace selection. To replace an entire object, select it and confirm Update text.'
    ],
    tip:'Tested in Illustrator 2022 on Windows x64. Requires classic CEP extensions. Install a compatible FM or ISI font separately. If the cursor clears, click in the text again.'
  },
  {
    id:'indesign', name:'InDesign', icon:'Id', color:'#ff5397', bg:'#480826',
    kind:'Layout plugin', title:'Type tool → Text frame',
    steps:['Select the Type tool (T) and drag a frame on your page, or click inside an existing frame.','Paste the text and apply your font using the Character panel.','Check the lower-right corner of the frame. A red plus means some text is hidden. Enlarge the frame or link another one.'],
    tip:'Try a short paragraph first and check the vowel marks before flowing a whole document.'
  },
  {
    id:'after-effects', name:'After Effects', icon:'Ae', color:'#b2a2ff', bg:'#241650',
    kind:'Motion plugin', title:'Horizontal Type tool → Composition',
    steps:['Open your composition and choose the Horizontal Type tool.','Click in the Composition panel and paste to create a text layer.','Set the font in the Character panel and finish the edit before animating the layer.'],
    tip:'Check joined Sinhala letters at the start, middle and end of a text animation.'
  },
  {
    id:'coreldraw', name:'CorelDRAW', icon:'balloon', color:'#8ee95f', bg:'#14371b',
    kind:'Vector plugin', title:'Text tool → Drawing page',
    steps:['Choose the Text tool in the toolbox. Click once for artistic text or drag a frame for paragraph text.','Paste while the text cursor is visible.','Select the characters and choose a compatible font on the property bar.'],
    tip:'Check a PDF proof before sending text to print.'
  },
  {
    id:'windows', name:'Windows', icon:'windows', color:'#60bbff', bg:'#0a283e',
    kind:'Standalone .exe', title:'Use Akuru in a browser tab',
    steps:['Keep the playground open next to the app you’re using.','Choose Unicode and copy your line.','Place the cursor in a text field in your Windows app and press Ctrl+V.'],
    tip:'The two Windows installers add panels to Photoshop and Illustrator. There is no standalone Start menu app yet.'
  },
  {
    id:'android', name:'Android', icon:'android', color:'#6ae19d', bg:'#0c3020',
    kind:'Mobile .apk', title:'Open Akuru in your phone browser',
    steps:['Open the playground and type using the English keyboard.','Select Unicode and tap Copy.','Switch to your photo or video editor, add a text box and long-press inside it to paste.'],
    tip:'There’s no official APK yet. Bookmark this page for quick access.'
  },
  {
    id:'capcut', name:'CapCut', icon:'cut', color:'#fff', bg:'#222229', status:'Web tips', kind:'Mobile video',
    title:'Text → Add text',
    steps:['Open your project and move to the first frame of the caption.','Tap Text, then Add text. Long-press in the field and paste your Unicode text.','Confirm the edit and drag the ends of the text track to set the duration.'],
    tip:'Check the exported clip for missing characters. Switch fonts if marks are clipped.'
  },
  {
    id:'canva', name:'Canva', icon:'C', color:'white', bg:'linear-gradient(130deg,#07c9c3,#8642ed)', status:'Web tips', kind:'Photo & design',
    title:'Text → Add a text box',
    steps:['Open a design. On a phone, expand the editor tools if the Text option is hidden.','Select Text and add a text box. Select the placeholder and paste the Unicode version.','Choose a font with Sinhala support and resize the box until the whole line is visible.'],
    tip:'Check the downloaded design as well as the editor preview.'
  }
];
const icons = {
  akuru:'<img src="akuru-icon.webp" width="48" height="48" alt="">',
  windows:'<svg><use href="#windows"/></svg>',
  balloon:'<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M10 18C10 15 4 12 4 8a8 8 0 1 1 16 0c0 4-6 7-6 10zm0 1h4l-1 4h-2z"/><path stroke="#153520" d="M12 18Q5 6 12 0Q19 6 12 18"/></svg>',
  android:'<svg viewBox="0 0 24 24"><path d="M2 18a10 10 0 0 1 20 0Z" fill="currentColor"/><path d="M7 10 4 5m13 5 3-5"/><path stroke="#0c3020" d="M8 14h.1m7.8 0h.1"/></svg>',
  cut:'<svg viewBox="0 0 24 24"><path stroke-width="2.6" d="M2 4h18v4L3 19v1h19M22 2 3 15v-5h5l14 12"/></svg>'
};
const icon = app => `<span aria-hidden="true" class="tile" style="color:${app.color};background:${app.bg}">${icons[app.icon] || app.icon}</span>`;
const arrow = '<svg><use href="#arrow"/></svg>';
const guide = app => '#guide/' + app.id;
const allApps = apps.map(app => {
  app.status ||= 'Planned';
  return {app, html:`<a class="card" href="${guide(app)}">
    ${icon(app)}<div><h3>${app.name}</h3><small>${app.kind} · <span class="${app.status === 'Available' ? 'live' : ''}">${app.status}</span></small></div>${arrow}</a>`};
});
$('#shortcuts').innerHTML = apps.filter(app => !['web','windows','android','canva','capcut'].includes(app.id))
  .map(app => `<a href="${guide(app)}">${icon(app)}${app.name}</a>`).join('');
function filterApps() {
  const filter = $('.filters [aria-pressed=true]').textContent;
  const query = $('#search').value.toLowerCase().trim();
  const matches = allApps.filter(({app}) => (filter === 'All' || app.status === filter) &&
    [app.name, app.kind, app.icon].join(' ').toLowerCase().includes(query));
  $('#cards').innerHTML = matches.map(match => match.html).join('');
  $('#empty').hidden = matches.length > 0;
}
function selectGroup(group, update) {
  const buttons = document.querySelectorAll(group + ' button');
  for (const button of buttons) button.onclick = () => {
    for (const other of buttons) other.setAttribute('aria-pressed', String(button === other));
    update();
  };
}
selectGroup('.filters', filterApps);
$('#search').oninput = filterApps;
filterApps();

const input = $('#input');
const copy = $('#copyText');
let output, timer;
function render() {
  const format = $('.formats [aria-pressed=true]').textContent;
  const unicode = AkuruSinhala.compose(input.value);
  const result = AkuruLegacy.encode(unicode, format);
  output = result.text;
  $('#preview').textContent = unicode;
  $('#hint').textContent = result.unsupported.length ? 'Unconverted characters remain. Try Unicode.' :
    format === 'Unicode' ? 'Ready for Unicode apps' : 'Preview in Unicode. Paste using an ' + format + ' font.';
  copy.disabled = !output.trim();
  $('#manual').hidden = true;
  $('#feedback').textContent = '';
  $('#copyText span').textContent = 'Copy';
}
input.oninput = render;
$('#clear').onclick = () => { input.value = ''; render(); input.focus(); };
for (const button of document.querySelectorAll('.examples button')) {
  button.onclick = () => { input.value = button.textContent; render(); input.focus(); };
}
selectGroup('.formats', render);
copy.onclick = async () => {
  const text = output;
  try {
    await navigator.clipboard.writeText(text);
    if (output !== text) return;
    $('#copyText span').textContent = 'Copied!';
    copy.classList.add('pulse');
    copy.onanimationend = () => copy.classList.remove('pulse');
    $('#feedback').textContent = 'Copied to clipboard';
    clearTimeout(timer);
    timer = setTimeout(() => { $('#copyText span').textContent = 'Copy'; }, 2000);
  } catch {
    const manual = $('#manual');
    manual.value = text;
    manual.hidden = false;
    manual.select();
    $('#hint').textContent = 'Copy the selected text below manually.';
  }
};
render();

function downloadButton(app) {
  const file = installers[app.id];
  return `<a class="btn installer ${app.id}" href="${file.url}">
    <img src="${file.image}" alt="" width="38" height="38">
    <span>Download for ${app.name}<small>v${file.version} · ${file.requires}</small></span>
    <svg><use href="#down"/></svg>
  </a>`;
}
const dialog = $('dialog');
function closeSheet() {
  if (dialog.open) dialog.close();
  if (location.hash.startsWith('#guide/') || location.hash === '#download') {
    history.replaceState(null, '', location.pathname + location.search);
  }
}
function route() {
  setMenu(false);
  const app = apps.find(item => guide(item) === location.hash);
  if (location.hash === '#download') {
    $('#content').innerHTML = `
      <h2 id="title">Get Akuru</h2>
      <p>Free for Windows x64 · Choose your Adobe app.</p>
      ${apps.filter(item => installers[item.id]).map(item => `
        <div class="download-choice">
          ${downloadButton(item)}
          <div><a href="${guide(item)}">Setup guide</a><a href="${installers[item.id].checksum}">Check SHA-256 ↗</a></div>
        </div>`).join('')}
      <p class="note">Both panels need classic CEP extensions. Install a licensed FM or ISI font separately. Windows may show an unknown publisher.</p>
      <div class="download-summary"><strong data-total></strong> Windows downloads<small></small></div>
      <a class="link" href="#apps">Other apps and platforms →</a>`;
    showDownloads();
  } else if (app) {
    const installed = installers[app.id];
    const info = app.status === 'Planned' ? 'Planned release. No installer or in-app Akuru menu yet. For now, copy Unicode from the playground first.' :
      app.status === 'Web tips' ? 'Use the playground to copy Unicode first. No plugin is required.' : app.kind + ' · Available now';
    $('#content').innerHTML = `
      ${icon(app)}<h2 id="title">${app.name}</h2><p>${info}</p>
      <h3>${app.title}</h3><ol>${app.steps.map(step => '<li>'+step+'</li>').join('')}</ol>
      <p class="note">${app.tip}</p>
      ${installed ? downloadButton(app) + (app.id === 'photoshop' ? `<a class="link" href="${release}Akuru-Guide.pdf">PDF guide ↗</a>` : '') :
        '<a class="btn primary" href="#playground">Open playground →</a>'}`;
  } else {
    if (dialog.open) dialog.close();
    return;
  }
  if (!dialog.open) {
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  $('.close').focus({preventScroll:true});
}
$('.close').onclick = closeSheet;
dialog.oncancel = closeSheet;
dialog.onclick = event => { if (event.target === dialog) closeSheet(); };
function setMenu(open) {
  $('#menu').classList.toggle('expanded', open);
  $('#toggle').setAttribute('aria-expanded', String(open));
}
$('#toggle').onclick = () => setMenu(!$('#menu').classList.contains('expanded'));
$('header nav').onclick = () => setMenu(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
window.addEventListener('hashchange', route);
if ($('.intro').hidden) route();
else document.addEventListener('introfinished', route, {once:true});

// A repeatable scatter of pinpoint lights behind the letter.
let seed = 174;
function random() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
$('.dust').style.boxShadow = Array.from({length:180}, () =>
  `${(random()-.5)*120}em ${(random()-.5)*100}em 1px ${random()*.7}px rgba(203,190,255,${random()*.72})`).join(',');
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer:fine)');
const scene = $('.scene');
scene.onpointermove = e => {
  if (!motion.matches) return;
  const rect = scene.getBoundingClientRect();
  scene.style.setProperty('--x', ((e.clientX-rect.left)/rect.width-.5)*30+'px');
  scene.style.setProperty('--y', ((e.clientY-rect.top)/rect.height-.5)*24+'px');
};
scene.onpointerleave = () => { scene.style.removeProperty('--x'); scene.style.removeProperty('--y'); };
