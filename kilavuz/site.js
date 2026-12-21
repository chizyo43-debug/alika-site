'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const base = '../';
const screenPath = name => base + 'screens/platform/' + name + '.webp';
const moviePath = name => base + 'videos/kurulum/' + name;
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const shots = [
  ['android-cocuk-ana','Çocuğun ekranı'], ['android-panel','Ebeveyn paneli'],
  ['android-kurallar','Kullanım kuralları'], ['android-odul-kurali','Ödül ayarları'],
  ['android-soru-coz','Soru çözme']
];
const movies = [
  ['windows-ilk-kurulum','Windows','İlk kurulum','1:35'],
  ['android-ilk-kurulum','Android','İlk kurulum','1:40'],
  ['ilk-gun-ayarlari','İki cihazda da','İlk gün ayarları','2:06'],
  ['windows-ebeveyn-paneli','Windows','Ebeveyn paneli','2:36'],
  ['android-ebeveyn-paneli','Android','Ebeveyn paneli','2:19'],
  ['ev-agi','İki cihazda da','Ev ağında eşleştirme','3:43']
];
let slide = 0;
function cycle(by) {
  slide = (slide + by + shots.length) % shots.length;
  const [file, name] = shots[slide];
  $('#shot').src = screenPath(file);
  $('#shot').alt = name;
  $('#caption').textContent = name;
}
$('#prev').onclick = () => cycle(-1);
$('#next').onclick = () => cycle(1);
$('#clips').innerHTML = movies.map(([id,os,title,time]) =>
  '<button data-film="' + id + '"><span class="poster"><img loading="lazy" alt="" src="' + moviePath(id) +
  '.webp">' + icon('play') + '<small>' + time + '</small></span><b>' + title + '</b>' + os + '</button>'
).join('');
const dialog = $('#viewer');
function showMedia(file, film) {
  const box = $('#media');
  let label, el;
  if (film) {
    const [,os,title] = movies.find(m => m[0] === file);
    label = os + ' · ' + title;
    el = document.createElement('video');
    el.controls = true;
    el.playsInline = true;
    el.autoplay = true;
    el.src = moviePath(file) + '.mp4';
    const track = document.createElement('track');
    track.kind = 'captions';
    track.srclang = 'tr';
    track.label = 'Türkçe';
    track.src = moviePath(file) + '.tr.vtt';
    el.append(track);
  } else {
    if (file === 'hero') file = shots[slide][0];
    label = shots.find(s => s[0] === file)?.[1] ||
      handbook.find(p => p.image?.includes(file))?.title || 'AliKa';
    el = document.createElement('img');
    el.alt = label;
    el.src = screenPath(file);
  }
  $('#modalName').textContent = label;
  box.replaceChildren(el);
  dialog.showModal();
}
$('#close').onclick = () => dialog.close();
dialog.onclose = () => {
  $('#media video')?.pause();
  $('#media').replaceChildren();
};
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };

const fold = text => text.toLocaleLowerCase('tr').normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').normalize('NFC')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const aliases = {
  uyku:'yatma vakti gece modu uyku saati kapanma', gunluk:'ekran suresi limit sinir dakika hafta sonu',
  oyun:'oyun engel izin limit uygulama suresi youtube roblox', pin:'sifre sifremi pin pinimi unuttum kurtarma kodu parola',
  esle:'cihaz baglama wifi wi fi qr eslestirme', odul:'soru odulu bonus puan kazanma',
  web:'internet site filtre engel tarayici', hediye:'bonus hediye ek dakika izin',
  gorunum:'sayac balon tema dil ekran kararma goz molasi', koruma:'kilit calismiyor izinler pil',
  banka:'soru bankasi excel aktarim soru ekleme', gorev:'odev kitap gorev onay',
  bugun:'kalan sure kullanim raporu', mesaj:'uzaktan yonetim kilitle sohbet',
  abonelik:'uyelik satin alma geri yukleme play store erisim kodu', gonder:'sure aktarimi odev gonderme',
  tv:'televizyon saatleri tv kilidi', tvayar:'android tv kumanda kurulum', calisma:'sesli soru mikrofon cozum kagidi',
  takvim:'misafir modu tatil sinav haftasi', havuz:'dakika devir devretme birikim'
};
const names = { win:'Windows', and:'Android' };
const field = $('#query');
let os = /Android/i.test(globalThis.navigator?.userAgent || '') ? 'and' : 'win', current = 'gunluk';
const catalog = {};
const alphabet = {};
for (const system of Object.keys(names)) {
  const entries = [];
  catalog[system] = handbook.filter(p => p[system]).map(page => {
    const steps = page.steps.flatMap(([title,body,platform],i) => {
      if (platform && platform !== system) return [];
      const number = i+1;
      const key = page.id + number;
      const labels = controlIndex[system][key]?.split(' / ') || [];
      for (const label of labels) entries.push({label,topic:page.title,key});
      return [{title,body,number,labels:labels.map(fold),heading:fold(title),text:fold(title+' '+body+' '+labels.join(' '))}];
    });
    const main = fold([page.title, page[system], aliases[page.id] || ''].join(' '));
    const buttons = pictureGuide.maps[system][page.id].flatMap(route=>route.points.map(p=>{
      const target=Object.entries(guideTargets[system][page.id]).find(([,pair])=>pair[0]===route.id && pair[1]===p.label);
      return {label:fold(p.label),step:Number(target?.[0] || route.steps[0] || 0)};
    }));
    // Ekrandaki bağımsız düğmeler de adım başlıkları gibi dizinde bulunabilsin.
    const indexed=new Set(steps.flatMap(s=>s.labels));
    for (const [screen,route] of pictureGuide.maps[system][page.id].entries()){
      for (const [pin,p] of route.points.entries()){
        const label=fold(p.label);
        if(!label || indexed.has(label))continue;
        indexed.add(label);
        const step=buttons.find(b=>b.label===label)?.step;
        const number=steps.some(s=>s.number===step) ? step : steps[0].number;
        entries.push({label:p.label,topic:page.title,key:page.id+number,screen,pin});
      }
    }
    return {page,steps,main,buttons,full:main+' '+steps.map(s=>s.text).join(' ')};
  });
  const groups = new Map();
  for (const entry of entries.sort((x,y)=>x.label.localeCompare(y.label,'tr',{numeric:true}))) {
    const letter = entry.label[0].toLocaleUpperCase('tr').replace(/[^A-ZÇĞİÖŞÜ]/,'#');
    if (!groups.has(letter)) groups.set(letter,[]);
    groups.get(letter).push(entry);
  }
  alphabet[system] = groups;
}
function directory(letter) {
  const groups = alphabet[os];
  if (!groups.has(letter)) letter = 'A';
  $('#directory-title').textContent = names[os] + ' · Ayarlar ve düğmeler A’dan Z’ye';
  if ($('#letters').dataset.system !== os) {
    $('#letters').dataset.system = os;
    $('#letters').innerHTML = [...groups.keys()].map(k =>
      '<button data-letter="'+k+'">'+k+'</button>').join('');
  }
  all('[data-letter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.letter === letter)));
  $('#buttons').replaceChildren(...groups.get(letter).map(({label,topic,key,screen,pin})=>{
    const button = document.createElement('button');
    button.dataset.control = key;
    if(screen!==undefined){button.dataset.screen=screen;button.dataset.pin=pin;}
    button.textContent = label;
    const caption = document.createElement('small');
    caption.textContent = topic;
    button.append(caption);
    return button;
  }));
}
// İfadelerin sırası önemli. Aynı sözcük farklı işlemlerde geçebilir.
const intents = [
  [/aboneli.*(iptal|sonland|durdur|kapat)|(?:iptal|kapat).*aboneli|deneme.*iptal/, 'abonelik',0,1,'iptal'],
  [/satin al.*geri|aboneli.*geri/,'abonelik',0,2],
  [/(?:pin|sifre|parola|kurtarma kod).*(?:unutt|sifirla|hatirla|kayip)|unutt.*(?:pin|sifre)/,'pin',6,5],
  [/(?:tv|televizyon).*(?:kur|esle|bagla)|kumanda.*kur/,'tvayar',0,1],
  [/uyku saati|yatma vakti|gece kilidi/,'uyku',1,1],
  [/gunluk (?:ekran )?(?:limit|sure)|ekran suresi (?:ayarla|kisitla)/,'gunluk',1,4],
  [/youtube.*(?:engel|kapat|yasak)|uygulama.*engel|oyunu? engel/,'oyun',4,4],
  [/sure ekle|ek sure ver|dakika ekle|sure hediye et/,'hediye',5,3],
  [/cihaz ekle|telefonu eslestir|qr kod|aileye katil/,'esle',2,3],
  [/cihaz.*baglanmi|eslesmi|eslesem|baglanti sorunu/,'esle',4,4],
  [/gorev ekle|yeni gorev|gorev olustur/,'gorev',1,1],
  [/soru paket|icerik (?:indir|yukle)|ders paket/,'kutuphane',1,3],
  [/sure sayilm|sure islem|koruma calism/,'koruma',1,5],
  [/(?:telefon|bilgisayar|cihaz).*kilitle/,'mesaj',2,2],
  [/guncelleme|yeni surum/,'destek',1,1,'surum'],
];
function intentFor(system,term){
  const found=intents.find(([test])=>test.test(term));
  if(!found)return;
  const [,topic,win,and,help]=found;
  return {topic,number:system==='win'?win:and,help};
}
function lookup(system, query) {
  const term=fold(query), intent=intentFor(system,term);
  const words=term.split(' ').filter(Boolean);
  const matches=text=>words.every(word=>text.includes(word));
  return catalog[system].map(({page,steps,main,full,buttons})=>{
    if(!term)return {page,steps,score:1,first:0};
    const scores=steps.map(s=>s.labels.includes(term)?12:s.heading===term?11:
      s.labels.some(matches)?8:matches(s.heading)?7:s.text.includes(term)?5:matches(s.text)?4:0);
    const best=Math.max(...scores);
    const direct=buttons.find(b=>b.label===term);
    const named=intent?.topic===page.id && intent.number;
    const indexed=best===12 && direct;
    const score=Math.max(best,indexed?15:0,named?14:0,direct?13:0,matches(fold(page.title))?10:0,
      matches(aliases[page.id]||'')?9:0,matches(main)?6:0,matches(full)?1:0,
      words.length && buttons.some(b=>matches(b.label))?3:0);
    const number=indexed ? 0 : named || (best<11 && direct?.step);
    const first=number ? steps.findIndex(s=>s.number===number) : scores.indexOf(best);
    return {page,steps,score,first:Math.max(0,first)};
  }).filter(item=>item.score).sort((a,b)=>b.score-a.score);
}
function display(searching = false, number = 0, selectedLabel = '', shared) {
  if ($('#letters').dataset.system !== os) directory('A');
  const q = field.value.trim();
  const results = lookup(os,q);
  let item = results.find(r => r.page.id === current);
  if (!item || searching) item = results[0];
  if (item) current = item.page.id;
  for (const b of all('.switch [data-os]')) b.setAttribute('aria-pressed',String(os === b.dataset.os));
  let menu = '', options = '', last = '';
  for (const {page} of results) {
    if (!q && page.group !== last) {
      menu += '<h3>' + page.group + '</h3>';
      last = page.group;
    }
    const selected = page.id === current;
    menu += '<button data-go="' + page.id + '"' + (selected ? ' aria-current="true"' : '') + '>' +
      page.title + icon('arrow') + '</button>';
    options += '<option value="' + page.id + '"' + (selected ? ' selected' : '') + '>' + page.title + '</option>';
  }
  const other = os === 'win' ? 'and' : 'win';
  const count = q ? lookup(other,q).length : 0;
  $('#list').innerHTML = menu;
  $('#topics').innerHTML = options;
  $('aside').hidden = !results.length;
  const article = $('#article');
  const controlLabel = selectedLabel || (number ? controlIndex[os][current+number] : null);
  const help = q ? intentFor(os,fold(q))?.help : current==='abonelik' ? 'iptal' : '';
  const shortcut = help==='iptal' ? '<div class="quick-help"><strong>İptal işlemi Google Play’de yapılır.</strong> <a href="#iptal">Abonelik iptalini adım adım göster →</a></div>' :
    help==='surum' ? '<div class="quick-help"><a href="#surum">Kılavuz sürümleri</a> · <a href="/gelisim/">Güncellemeleri inceleyin →</a></div>' : '';
  const status = q ? '<div class="status" role="status">' + results.length + ' konu bulundu' +
    (count ? '<button data-os="' + other + '">' + names[other] + ' sonuçları (' + count + ') →</button>' : '') +
    '<button data-clear>Aramayı temizle</button></div>' : controlLabel ?
      '<div class="status"><span>' + controlLabel + '</span><button data-index>Dizine dön</button></div>' : '';
  if (!item) {
    if(shortcut){article.innerHTML=shortcut+'<button class="textlink" data-clear>Aramayı temizle</button>';return;}
    article.innerHTML = shortcut + status + '<h3>Bu cihazda eşleşme bulunamadı.</h3><p>Daha kısa bir ifade deneyin veya diğer cihazı seçin.</p><a class="textlink" href="#sorunlar">Sorun giderme →</a>';
    return;
  }
  const {page,steps,first} = item;
  const idx = os === 'win' ? 0 : 1;
  const clip = page.video?.[idx];
  const next = results[(results.indexOf(item)+1) % results.length].page;
  const chosen = steps.find(s => s.number === number) || steps[first];
  const ordered = steps;
  article.innerHTML = shortcut + status + '<div class="topic"><div><p class="eyebrow">' + names[os] + ' / ' + page.group +
    '</p><h3>' + page.title + '</h3><p class="route">' + page[os] + '</p>' +
    '<div class="topic-actions"><a href="#kilavuz" data-find>Başka ayar ara</a>' +
    '<button data-copy aria-live="polite">Bağlantıyı kopyala</button></div></div>' +
    '</div><div id="picture-guide"></div>' +
    '<div class="steps">' + ordered.map(({title,body,number:step},i) =>
      '<details data-step="'+step+'"' + (step===chosen.number ? (q || number ? ' open data-match' : ' open') : '') + '><summary><span>' +
      String(i+1).padStart(2,'0') + '</span>' + title + '</summary><p>' + body + '</p></details>'
    ).join('') + '</div><div class="follow"><button class="textlink" data-all>Tüm adımları aç</button>' +
    (clip ? '<button class="textlink" data-film="' + clip + '">' + icon('play') + ' Videoyu izle</button>' : '') +
    (results.length>1 ? '<button data-go="' + next.id + '">Sonraki konu ' + icon('arrow') + '</button>' : '') + '</div>';
  attachPictureGuide(os,page.id,chosen,selectedLabel || field.value,Boolean(number),shared);
  const list = $('#list');
  const active = $('#list [aria-current]');
  if (active && list.clientHeight) {
    const pos = active.offsetTop;
    if (pos < list.scrollTop || pos + active.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = Math.max(0, pos - 85);
  }
}
function selectPage(id, system = os, reset = false, focus = true, number = 0, selectedLabel = '', shared) {
  os = system;
  current = id;
  if (reset) field.value = '';
  display(false,number,selectedLabel,shared);
  const step = (number || field.value.trim()) && $('.steps details[open]')?.dataset.step;
  const view=$('#picture-guide')?.dataset;
  const hash = '#kilavuz/' + os + '/' + current + (step ? '/'+step : '') +
    (step && view?.screen && (selectedLabel || field.value.trim()) ? '/'+view.screen+'/'+view.pin : '');
  if ((!shared || selectedLabel) && location.hash !== hash) {
    try { history.pushState(null,'',hash); } catch { /* Yerel dosya izinleri değişebilir. */ }
  }
  if (focus) {
    $('#article').focus({preventScroll:true});
    $('#rehber').scrollIntoView({block:'start'});
  }
}
function restore() {
  const panel = document.getElementById(location.hash.slice(1));
  if(panel?.matches('.issues details')){
    panel.open = true;
    panel.scrollIntoView({block:'start'});
    return;
  }
  const [,system,id,number,screen,pin] = location.hash.match(/^#kilavuz\/(win|and)\/([a-z]+)(?:\/(\d+)(?:\/(\d+)\/(\d+))?)?$/) || [];
  if (system && handbook.some(p => p.id === id && p[system])) {
    $('#directory').open = false;
    const shared = screen && pin ? {screen:Number(screen)-1, pin:Number(pin)-1} : undefined;
    selectPage(id,system,true,true,Number(number)||0,'',shared);
  } else if (location.hash === '#kilavuz') {
    field.value=''; display();
  }
}
function findSetting() {
  $('#directory').open=false;
  field.value='';
  display();
  $('#kilavuz').scrollIntoView({block:'start'});
  field.focus({preventScroll:true});
}
async function copyTopic(button) {
  const step = $('.steps details[open]')?.dataset.step;
  const url = new URL(location.href);
  const {screen,pin} = $('#picture-guide').dataset;
  url.hash = ['kilavuz',os,current,step || 0,screen,pin].join('/');
  try {
    await navigator.clipboard.writeText(url.href);
    button.textContent = 'Bağlantı kopyalandı';
    setTimeout(()=>{button.textContent='Bağlantıyı kopyala';},2200);
  } catch {
    const box=document.createElement('input');
    box.readOnly=true;
    box.value=url.href;
    box.setAttribute('aria-label','Kopyalamak için konu bağlantısı');
    button.replaceWith(box);
    box.select();
  }
}
$('#guide-language').onchange=e=>{
  if(e.target.value!=='tr') location.href='guide.html?lang='+encodeURIComponent(e.target.value)+'#kilavuz/'+os+'/'+current;
};
field.oninput = () => { $('#directory').open = false; display(true); };
field.onkeydown = e => {
  if (e.key === 'Enter' && $('#list button')) selectPage(current);
};
$('#topics').onchange = e => selectPage(e.target.value);
document.addEventListener('click', e => {
  if (e.target.closest('a[href="#iptal"],a[href="#surum"]')?.hash===location.hash) restore();
  const link=e.target.closest('a[href^="#kilavuz"]');
  if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
    const hash=link.getAttribute('href');
    if (hash==='#kilavuz') {
      e.preventDefault();
      if (location.hash!==hash) history.pushState(null,'',hash);
      findSetting();
      return;
    }
    if (hash===location.hash) { e.preventDefault(); restore(); return; }
  }
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('copy' in d) { copyTopic(b); return; }
  if ('index' in d) {
    $('#directory').open = true;
    const target = $('#letters [aria-pressed=true]');
    target.focus({preventScroll:true});
    $('#directory').scrollIntoView({block:'start'});
  }
  if (d.letter) directory(d.letter);
  if (d.control) {
    const [,id,step] = d.control.match(/^([a-z]+)(\d+)$/);
    $('#directory').open = false;
    const point=d.screen===undefined ? undefined : {screen:Number(d.screen),pin:Number(d.pin)};
    selectPage(id,os,true,true,Number(step),b.firstChild.textContent,point);
  }
  if (d.zoom) showMedia(d.zoom,false);
  if (d.film) showMedia(d.film,true);
  if (d.os) {
    os = d.os;
    if (!handbook.some(p => p.id === current && p[os])) current = 'gunluk';
    if (field.value.trim()) current = lookup(os,field.value)[0]?.page.id || current;
    selectPage(current,os,false,false);
  }
  if (d.go) selectPage(d.go,os,Boolean(b.closest('#shortcuts')));
  if (d.jump) { const [system,id] = d.jump.split('/'); selectPage(id,system,true); }
  if ('clear' in d) { selectPage(current,os,true,false); field.focus(); }
  if ('all' in d) {
    const rows = all('.steps details');
    const open = rows.some(row => !row.open);
    rows.forEach(row => row.open = open);
    b.textContent = open ? 'Tüm adımları kapat' : 'Tüm adımları aç';
  }
});
function calculate() {
  const correct = Number($('#right').value);
  const bonus = Math.min(10, Math.floor(correct / Number($('#rate').value)));
  $('#number').textContent = correct;
  $('#result').textContent = '60 dk + ' + bonus + ' dk ödül = ' + (60+bonus) + ' dakika' +
    (bonus === 10 ? ' · Günlük ödül sınırı doldu' : '');
}
$('#right').oninput = $('#rate').onchange = calculate;
calculate();
display();
restore();
window.addEventListener('hashchange',restore);
