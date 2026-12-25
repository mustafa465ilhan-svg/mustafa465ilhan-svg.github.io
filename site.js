(() => {
'use strict';
const assetUrl = name => 'assets/' + name;
const q=(s,el=document)=>el.querySelector(s);
const all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const arabic=s=>'<b lang="ar" dir="rtl">'+s+'</b>';
const nav=q('#menu-list'), toggle=q('#toggle'), modal=q('#pop'), content=q('#popbody');
function menu(open){
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');
  toggle.innerHTML=icon(open?'kapat':'menu');
  nav.classList.toggle('show',open);
}
toggle.onclick=()=>menu(!nav.classList.contains('show'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('show')){menu(false); toggle.focus()}
});
document.addEventListener('click',e=>{
  if(nav.classList.contains('show')&&!e.composedPath().includes(toggle))menu(false)
});
let playing=null, errorTimer;
function stop(){
  if(!playing)return;
  const {audio,btn}=playing;
  playing=null;
  audio.pause();
  btn.classList.remove('playing');
  if(btn.hasAttribute('data-sound'))btn.setAttribute('aria-pressed','false');
}
function play(btn,name){
  const again=playing?.btn===btn;
  stop();if(again)return;
  const audio=new Audio(assetUrl(name+(name==='merhaba'?'.wav':'.mp3')));
  playing={audio,btn};
  if(btn.hasAttribute('data-sound'))btn.setAttribute('aria-pressed','true');
  btn.classList.add('playing');
  const failed=()=>{
    if(playing?.audio!==audio)return;
    stop();const box=q('#error');
    box.textContent='Ses açılamadı. Tekrar denemek için dokun.';box.hidden=false;
    clearTimeout(errorTimer);errorTimer=setTimeout(()=>{box.hidden=true},3300)
  };
  audio.onended=()=>{if(playing?.audio===audio)stop()};
  audio.onerror=failed;
  audio.play().catch(failed);
}
function sounds(root){
  all('[data-sound]',root).forEach(b=>{
    b.setAttribute('aria-pressed','false');
    b.onclick=()=>play(b,b.dataset.sound)
  });
}
sounds(document);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
all('.theme button').forEach(btn=>btn.onclick=()=>{
  const theme=btn.dataset.theme;
  all('.theme button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  q('#map').src=assetUrl('yol-'+theme+'.webp');
  q('#map').alt='Ünite sandığını ve ders duraklarını gösteren '+(theme==='gece'?'gece':'gündüz')+' haritası'
});
const tasks=[
  ['İki aile üyesini tanıt. Her birinin ne iş yaptığını söyle.', ['بَابٌ','kapı'],['أَحْمِلُ','taşırım']],
  ['Bir ürünün fiyatını sor. İstediğin ürün yoksa başka birini seç.', ['حَقِيبَةٌ','çanta'],['بِكَمْ','kaç para']],
  ['Bir hayvanı tanıt. Sonra adını tekrarlamadan ondan söz et.', ['تَحْتَ','altında'],['سُورٌ','bahçe duvarı']]
];
function dialog(body){
  stop();content.innerHTML=body;
  modal.showModal();modal.scrollTop=0;
}
all('[data-task]').forEach(b=>b.onclick=()=>{
  const [goal,...words]=tasks[Number(b.dataset.task)];
  dialog('<img alt="" src="'+q('img',b).src+'"><h2 id="poptitle">'+q('span',b).textContent+'</h2><p>'+goal+'</p><div class="pair">'+words.map(([ar,tr])=>'<span>'+arabic(ar)+tr+'</span>').join('')+'</div><button class="inline" id="othertask">Başka bir görev seç</button>');
  q('#othertask').onclick=()=>modal.close()
});
function download(){
  dialog('<span class="kicker">Android</span><h2 id="poptitle">Habibi Arapça’yı indir</h2><p>Telefonunda yüklüyse güncellemeleri ilk kurduğun yerden al. Google Play ve GitHub sürümlerinin imzaları farklı.</p><a class="btn primary" href="https://github.com/mustafa465ilhan-svg/habibi-arapca-indir/releases/download/son-surum/Habibi-Arapca.apk" rel="noreferrer">'+icon('indir-ok')+'GitHub’dan APK indir</a><a class="btn secondary" href="https://play.google.com/store/apps/details?id=com.habibiarapca.app" target="_blank" rel="noreferrer">Google Play · Kapalı test '+icon('ok')+'</a><p class="fine">APK, ARM64 işlemcili Android cihazlar içindir. Google Play bağlantısı yalnızca kapalı teste katılan hesaplarda açılır.</p>');
}
all('[data-get]').forEach(b=>b.onclick=download);
q('.x').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
const activity=q('#activity');
const spoken={
  a:'كُوبُ شَايٍ', b:'كُوبُ مَاءٍ',
  c:'أُرِيدُ مَاءً مِنْ فَضْلِكَ.', d:'أُرِيدُ شَايًا مِنْ فَضْلِكَ.'
};
const button=(text,to)=>'<button class="btn primary" id="learned" data-to="'+to+'">'+text+icon('ok')+'</button>';
const voice=key=>'<div class="voice"><button data-sound="'+key+'">'+icon('dinle')+'Dinle</button><button data-sound="'+key+'_slow">'+icon('dinle')+'Yavaş dinle</button></div>';
const card=(key,img,gloss)=>'<button data-sound="'+key+'">'+icon('dinle')+'<img src="'+assetUrl(img)+'" width="77" height="77" alt="">'+arabic(spoken[key])+'<span>'+gloss+'</span></button>';
function show(step,focus=true){
  stop();
  all('.marks i').forEach((i,n)=>i.classList.toggle('active',step>=n));
  activity.setAttribute('aria-label',step===3?'Ders tamamlandı':'Örnek ders, '+(step+1)+'. adım');
  if(step===0){
    activity.innerHTML='<div><h3>Önce kelimeleri dinle</h3><p>Dinlemek için bir karta dokun.</p></div><div class="cards">'+card('a','tea.webp','Bir bardak çay')+card('b','water.webp','Bir bardak su')+'</div>'+button('Kendini dene',1)
  }else if(step===1||step===2){
    const listen=step===1;
    const options=listen?['Su istiyorum, lütfen.','Çay istiyorum, lütfen.']:['c','d'];
    const soundsToUse=listen?'d':'e';
    const correct=listen?1:0;
    activity.innerHTML='<div><h3>'+(listen?'Hangi içeceği istedi?':'Şimdi de sen sipariş ver')+'</h3><p>'+(listen?'Siparişi dinle ve Türkçe karşılığını seç.':'Pamuk ne içmek istediğini soruyor. Kibarca su iste.')+'</p></div>'+voice(soundsToUse)+'<div class="options">'+options.map(o=>listen?'<button class="text">'+o+'</button>':'<button>'+arabic(spoken[o])+'</button>').join('')+'</div><p role="status" class="feedback"></p>'+button(listen?'Sipariş ver':'Dersi bitir',step+1);
    const go=q('#learned'),msg=q('.feedback');
    go.disabled=true;
    all('.options button').forEach((b,n)=>b.onclick=()=>{
      stop(); if(!listen)play(b,options[n]);
      all('.options button').forEach(x=>x.classList.remove('yes','no'));
      const ok=n===correct;go.disabled=!ok;
      b.classList.add(ok?'yes':'no');msg.className=ok?'good':'bad';
      msg.textContent=listen?(ok?'Doğru! Çay istedi.':'Bu kez su istemedi. Tekrar dinle.'):(ok?'Doğru! Kibarca su istedin.':'Bu cümlede çay istedin. Su için tekrar dene.');
    });
  }else{
    activity.innerHTML='<img class="complete" src="'+assetUrl('simge.webp')+'" alt=""><h3 class="endtitle">İlk siparişini verdin!</h3><p>Çay ve suyu ayırt ettin, kibarca su istedin.</p><div><button class="sub">Dersi tekrarla</button><button class="btn primary" data-get>Uygulamayı indir '+icon('indir-ok')+'</button></div>';
    q('#activity .sub').onclick=()=>show(0);
    q('#activity [data-get]').onclick=download;
  }
  sounds(activity);
  const next=q('#learned');
  if(next)next.onclick=()=>show(Number(next.dataset.to));
  if(focus){
    activity.focus({preventScroll:true});
    const rect=q('#game').getBoundingClientRect();
    if(rect.top<0||rect.bottom>innerHeight)q('#game').scrollIntoView({block:rect.height>innerHeight?'start':'center'});
  }
}
show(0,false);
})();