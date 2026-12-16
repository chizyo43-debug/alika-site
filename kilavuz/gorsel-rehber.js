'use strict';
// Her adımda tek hedef vurgulanır. Kaynak görüntü değiştirilmez.
function attachPictureGuide(system, topic, chosen, query, linked, shared) {
  const routes = pictureGuide.maps[system][topic];
  const host = document.getElementById('picture-guide');
  const dialog = document.getElementById('picture-view');
  if (!routes?.length || !host) return;
  const preferred = {
    win: {
      gunluk1:['windows-kurallar',2], gunluk2:['windows-kurallar',3], gunluk3:['windows-kurallar',4],
      gunluk8:['windows-kurallar',2],gunluk9:['windows-kurallar',2],
      uyku2:['windows-kurallar',3],uyku3:['windows-kurallar',4],uyku5:['windows-kurallar',4],
      profil8:['w-122',1],profil9:['w-122',4], bugun6:['w-146',4],
      odul2:['w-13',2],oyun4:['w-28',2],oyun5:['w-28',3],oyun2:['w-28',1],
      web1:['w-28',3],web2:['wk-61',2],web4:['w-28',3],web6:['w-28',1],
      hediye2:['w-66',4],hediye6:['w-66',5],takvim2:['w-20',3],takvim5:['w-20',4],
      gorev2:['windows-gorevler',3],gorev9:['windows-gorevler',2],
      ders2:['w-43',3],ders3:['w-43',4],ders4:['w-43',5],ders6:['w-43',3],ders7:['w-43',4],
      banka2:['w-50',2],banka4:['w-50',4],banka7:['w-50',2],banka8:['w-50',2],
      aktar2:['w-73',3],aktar3:['w-73',3],aktar4:['w-50',2],
      kutuphane2:['w-73',6],kutuphane7:['w-73',2],kutuphane9:['w-73',5],
      sinav2:['w-59',3],sinav4:['w-59',1],sinav5:['w-59',5],
      rapor7:['w-82',2],bildirim3:['w-114',2],pin3:['w-138',4],
      gorunum1:['w-130',3],yedek1:['w-138',5],yedek2:['w-138',5],yedek4:['w-73',6],
      odak1:['masaustu-odak',1],odak2:['masaustu-odak',4],odak5:['masaustu-odak',2],
      mesaj1:['w-105',1],mesaj2:['masaustu-mesaj',1],mesaj6:['masaustu-mesaj',7],
      mesaj10:['masaustu-mesaj',8],mesaj11:['masaustu-mesaj',3],mesaj13:['masaustu-mesaj',6],
      gonder1:['masaustu-gonder',1],gonder2:['masaustu-gonder',2],gonder3:['masaustu-gonder',3],
      gonder4:['masaustu-gonder',4],gonder5:['masaustu-gonder',5],gonder8:['masaustu-gonder',6],
      ortak1:['masaustu-ortak',1],ortak2:['masaustu-ortak',4],ortak3:['masaustu-ortak',8],ortak4:['masaustu-ortak',2],
      yanlis1:['masaustu-yanlis',1],yanlis2:['masaustu-yanlis',3],yanlis5:['masaustu-yanlis',2],
      esle1:['wk-76',1],
      kurulum7:['w-146',3],destek3:['w-114',3],destek4:['w-114',4],koruma3:['windows-guvenli-mod',4]
    },
    and: {
      takvim1:['profil-sure',1],takvim2:['profil-sure',2],takvim3:['misafir-sure',1],
      takvim4:['tarih-sec',2],takvim5:['tarih-sec',5],
      banka1:['soru-yeni',1],banka3:['soru-yeni',3],banka5:['icerik-indir',3],
      banka4:['veri-arac',7],banka6:['soru-form',4],banka9:['veri-arac',1],banka11:['soru-form',1],
      aktar1:['icerik-indir',1],aktar5:['icerik-indir',3],aktar6:['veri-arac',2],
      aktar7:['soru-yeni',4],aktar8:['icerik-indir',2],
      kutuphane3:['icerik-indir',1],kutuphane4:['veri-arac',6],kutuphane5:['konu-kapsam',1],
      kutuphane10:['arsiv-yonet',1],destek3:['hata-raporu',1],destek5:['hata-raporu',1],
      tv1:['tv-saat',1],tv2:['tv-saat',4],tv3:['tv-pin',4],tv4:['tv-pin',1],
      tv5:['tv-gecici',1],tv6:['tv-saat',3],tv7:['tv-gecici',4],
      tvayar1:['tv-kur',1],tvayar2:['tv-kur',2],tvayar3:['tv-kur',2],
      tvayar4:['tv-kur',6],tvayar6:['tv-kur',6],
      kurulum5:['izin',1],kurulum9:['izin',1],kurulum11:['ak-51',1],
      abonelik3:['ev-20',2],bugun3:['hizli',1],bugun8:['a-19',1],
      profil5:['yas',4],profil6:['ak-22',1],cocuk2:['android-soru-coz',3],
      gunluk5:['limit',3],gunluk6:['limit',3],gunluk10:['limit',3],
      uyku1:['limit',4],uyku6:['limit',4],uyku2:['android-kurallar',2],
      oyun1:['uygulama',4],oyun3:['uygulama',2],oyun4:['uygulama',3],
      oyun5:['android-kurallar',2],web2:['ak-66',2],web7:['ak-66',2],
      paylasim1:['a-92',1],paylasim2:['a-100',3],paylasim3:['a-100',4],paylasim6:['a-100',5],
      odul1:['android-odul-kurali',2],odul2:['android-odul-kurali',3],yanlis1:['android-odul-kurali',3],
      yanlis3:['android-odul-kurali',1],yanlis7:['android-odul-kurali',3],
      sinav1:['a-54',2],sinav3:['a-54',2],odak1:['limit',5],odak2:['limit',5],
      oturum1:['soru',1],oturum2:['soru',3],esle3:['ak-82',1],esle5:['a-80',3],esle7:['ev-43',1],
      mesaj1:['ev-118',1],mesaj2:['ev-101',2],mesaj5:['ev-211',1],mesaj12:['a-80',2],
      rapor3:['karne',1],rapor4:['karne',2],bildirim1:['karne',3],
      gorunum6:['a-110',2],gorunum7:['a-110',2],koruma6:['izin',2],koruma7:['izin',4],
      aile3:['a-119',2],aile6:['a-119',2],pin4:['android-panel',2],gorev4:['a-119',1],
      hediye3:['android-panel',3],hediye7:['android-panel',3],cocuktan7:['vitrin',3]
    }
  };
  const initial = {
    win: {havuz:2,aktar:2,yedek:5,esle:2,kumanda:2,mesaj:5},
    and: {uyku:2,hediye:3,bildirim:3,calisma:3}
  };
  const visible = routes.map((route,i)=>({route,i}));
  const stepRoute = n => visible.find(({route})=>route.steps.includes(n))?.i;
  const defaultRoute = visible.find(({route})=>!route.steps.length)?.i ?? 0;
  let index = 0, point = 0, zoom = false;
  function locate(n, term='') {
    const pair = preferred[system][topic+n];
    const suggested = pair && routes.findIndex(r=>r.id===pair[0] && pair[1]<=r.points.length);
    index = suggested >= 0 ? suggested : (stepRoute(n) ?? defaultRoute);
    point = suggested >= 0 ? pair[1]-1 : index === defaultRoute ? (initial[system][topic] || 1)-1 : 0;
    const target = fold(term);
    if (target.length < 3) return;
    let best = 0;
    routes.forEach((route,i)=>route.points.forEach((pin,j)=>{
      const label = fold(pin.label);
      const score = label === target ? 3 : label.includes(target) ? 2 : target.includes(label) && label.length>5 ? 1 : 0;
      if (score>best) { best=score; index=i; point=j; }
    }));
  }
  locate(query || linked ? chosen.number : 0,query);
  if (shared && routes[shared.screen]?.points[shared.pin]) {
    index = shared.screen;
    point = shared.pin;
  }
  const clamp = (v,min,max)=>Math.max(min,Math.min(v,max));
  function bounds(src,p,closeup) {
    const [x,y,w,h] = src.area;
    if (!closeup) return src.area;
    // Çerçeve ile ekranı aynı koordinat sisteminde tut.
    const cw = Math.min(w,Math.max(w*.30,p.w*1.42,Math.min(w,h)*.48));
    const ch = Math.min(h,Math.max(p.h*1.7,cw*.61));
    return [clamp(p.x+(p.w-cw)/2,x,x+w-cw),clamp(p.y+(p.h-ch)/2,y,y+h-ch),cw,ch];
  }
  function draw(container, large) {
    const route = routes[index], pin = route.points[point];
    host.dataset.screen = String(index + 1);
    host.dataset.pin = String(point + 1);
    const src = pictureGuide.sources[route.id];
    const [x,y,w,h] = bounds(src,pin,large && zoom);
    const tall = w/h < .82;
    const pct = n=>(100*n).toFixed(4)+'%';
    const middle = pct((pin.y-y+pin.h/2)/h);
    const active = document.activeElement;
    const focus = active && container.contains(active) ? active.dataset?.action : null;
    const options = routes.map((r,i)=>'<option value="'+i+'"'+(i===index?' selected':'')+'>'+(i+1)+' · '+r.title+'</option>').join('');
    const close = large ? '<button class="pv-x" data-action="close" aria-label="Görseli kapat">×</button>' : '';
    const actions = route.points.map((p,i)=>
      '<button class="pv-item" data-action="point-'+i+'" aria-pressed="'+(i===point)+'"><span>'+(i+1)+'</span>'+p.label+'</button>').join('');
    const controls = '<div class="pv-controls"><button data-action="back" aria-label="Önceki işaret"'+(point===0 && index===0?' disabled':'')+'>←</button>'+
      '<span>'+(point+1)+' / '+route.points.length+'</span><button data-action="next" aria-label="Sonraki işaret"'+(point===route.points.length-1 && index===routes.length-1?' disabled':'')+'>→</button></div>';
    const tool = large ? (zoom?'Ekranın tamamı':'Yakınlaştır') : 'Büyüt';
    container.innerHTML =
      '<section class="pv'+(tall?' pv-tall':'')+(large?' pv-large':'')+(large && zoom?' pv-detail':'')+'" aria-label="İşaretli AliKa ekranı">'+
        '<div class="pv-heading"><div><span class="pv-type">'+(route.entry?'Menüye giriş':'Görsel anlatım')+
        (routes.length>1?' · '+(index+1)+' / '+routes.length:'')+'</span><strong>'+route.title+'</strong></div>'+close+'</div>'+
        (routes.length>1?'<select class="pv-select" data-action="gallery" aria-label="Diğer uygulama ekranları">'+options+'</select>':'')+
        '<div class="pv-body"><div class="pv-display">'+
          '<button class="pv-picture" data-action="picture" aria-label="'+src.title+' · '+pin.label+' · '+tool+'" style="--ratio:'+(w/h).toFixed(6)+'">'+
          '<span class="pv-crop"><img draggable="false" alt="'+src.title+' ekranı" src="'+src.file+'" style="width:'+pct(src.width/w)+';height:'+pct(src.height/h)+';left:'+pct(-x/w)+';top:'+pct(-y/h)+'">'+
          '<span aria-hidden="true" class="pv-box" style="left:'+pct((pin.x-x)/w)+';top:'+pct((pin.y-y)/h)+';width:'+pct(pin.w/w)+';height:'+pct(pin.h/h)+'"></span></span>'+
          '<b aria-hidden="true" class="pv-pin" style="--at:'+middle+'">'+(point+1)+'</b></button>'+
          '<button class="pv-zoom" data-action="zoom">'+icon('expand')+tool+'</button></div>'+
          '<div class="pv-read"><div class="pv-help" aria-live="polite" aria-atomic="true"><div class="pv-action"><strong>'+(point+1)+'. '+pin.label+'</strong>'+controls+'</div><p>'+pin.action+'</p></div>'+
          '<div class="pv-index" role="group" aria-label="Görseldeki işaretler">'+actions+'</div></div></div>'+
      '</section>';
    container.querySelector('img').onerror=()=>{
      const display=container.querySelector('.pv-display');
      display.textContent='Görsel açılamadı. Aşağıdaki adımlardan devam edebilirsiniz.';
    };
    if(focus){
      const same=container.querySelector('[data-action="'+focus+'"]');
      (same && !same.disabled ? same : container.querySelector('[aria-pressed=true]'))?.focus({preventScroll:true});
    }
  }
  function paint() {
    const target=dialog.open ? dialog : host;
    draw(target,dialog.open);
    const picture=target.querySelector('.pv-picture');
    const rect=picture.getBoundingClientRect();
    const top=dialog.open ? dialog.getBoundingClientRect().top : 0;
    if(rect.top<top || rect.bottom>innerHeight){
      picture.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  function openViewer() {
    zoom=false;
    dialog.showModal();
    draw(dialog,true);
    dialog.querySelector('[data-action=close]').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function move(change) {
    if (point+change>=0 && point+change<routes[index].points.length) point+=change;
    else if (index+change>=0 && index+change<routes.length) {
      index+=change;
      point=change===1 ? 0 : routes[index].points.length-1;
      zoom=false;
    } else return;
    paint();
  }
  function interact(event) {
    const button=event.target.closest('button[data-action]');
    if (!button) return;
    const action=button.dataset.action;
    if(action==='close') return dialog.close();
    if(action==='back'||action==='next') return move(action==='next'?1:-1);
    if(action==='zoom'||action==='picture'){
      if(!dialog.open) return openViewer();
      zoom=!zoom;
    } else if (action.startsWith('point-')) point=Number(action.slice(6));
    paint();
  }
  function choose(event) {
    if(event.target.dataset.action!=='gallery') return;
    index=Number(event.target.value);
    point=0;
    zoom=false;
    paint();
  }
  host.onclick=interact;
  host.onchange=choose;
  dialog.onclick=e=>{ if(e.target===dialog)dialog.close(); else interact(e); };
  dialog.onchange=choose;
  dialog.onkeydown=e=>{
    if(e.target.tagName==='SELECT')return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}
  };
  dialog.onclose=()=>{
    dialog.replaceChildren();
    zoom=false;
    const restore=document.activeElement && host.contains(document.activeElement);
    draw(host,false);
    if(restore)host.querySelector('[data-action=zoom]').focus({preventScroll:true});
  };
  document.querySelectorAll('#article details[data-step]').forEach(row=>{
    const step=Number(row.dataset.step);
    if(stepRoute(step)===undefined&&!preferred[system][topic+step]) return;
    const btn=document.createElement('button');
    btn.className='pv-link';
    btn.type='button';
    btn.textContent='İlgili ekranı aç';
    btn.onclick=()=>{locate(step, step===chosen.number ? query : '');openViewer();};
    row.append(btn);
  });
  draw(host,false);
}
