(() => {
  'use strict';
  const byId = name => document.getElementById(name);
  const player = byId('player');
  const group = byId('group');
  const sections = Array.from(document.querySelectorAll('#collection section'));
  const screen = byId('screen');
  const direct = byId('direct');
  let items = [], chosen, current = 0, dark = false;
  const setIcon = (item, playing) => {
    item.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
  };
  const showIssue = () => {
    const warning = byId('issue');
    warning.textContent = 'Ses açılmadı. “Kaydı ayrı aç” ile tekrar deneyebilirsin.';
    warning.hidden = false;
  };
  function play() {
    byId('issue').hidden = true;
    if (player.error) player.load();
    const attempt = player.play();
    if (attempt) attempt.catch(error => {
      if (error.name !== 'AbortError') showIssue();
    });
  }
  function choose(i, start) {
    player.pause();
    if (chosen) {
      chosen.removeAttribute('aria-current');
      setIcon(chosen, false);
    }
    current = (i + items.length) % items.length;
    chosen = items[current];
    chosen.setAttribute('aria-current', 'true');
    const caption = byId('caption');
    caption.replaceChildren(chosen.querySelector('span').cloneNode(true));
    caption.classList.toggle('long', caption.querySelector('bdi').textContent.length > 20);
    byId('index').textContent = (current+1) + ' / ' + items.length;
    byId('issue').hidden = true;
    direct.href = chosen.href;
    player.src = chosen.href;
    if (start) play();
  }
  function changeGroup() {
    const index = group.selectedIndex;
    sections.forEach((section,i) => section.classList.toggle('active',i === index));
    items = Array.from(sections[index].querySelectorAll('.clip'));
    choose(0,false);
  }
  function reflectPlayer() {
    if (chosen) setIcon(chosen, !player.paused && !player.ended);
  }
  byId('collection').addEventListener('click', event => {
    const tile = event.target.closest('a.clip');
    if (!tile || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const i = items.indexOf(tile);
    if (i < 0) return;
    event.preventDefault();
    if (i !== current) choose(i,true);
    else if (!player.paused) player.pause();
    else play();
  });
  group.addEventListener('change',changeGroup);
  player.addEventListener('error',showIssue);
  ['play','pause','ended'].forEach(name => player.addEventListener(name,reflectPlayer));
  byId('prev').addEventListener('click',() => choose(current - 1,true));
  byId('next').addEventListener('click',() => choose(current + 1,true));

  function displayImage() {
    const i = screen.selectedIndex;
    const file = 'ekran/' + String(i+1).padStart(2,'0') + (dark ? '-gece.png' : '-gunduz.png');
    const image = byId('image');
    image.alt = screen.options[i].text + (dark ? ' · Gece' : ' · Gündüz');
    image.width = dark ? 480 : 540;
    image.src = file;
    byId('full').href = file;
    byId('expand').href = file;
    byId('count').textContent = (i+1)+' / '+screen.options.length;
    byId('light').setAttribute('aria-pressed',String(!dark));
    byId('dark').setAttribute('aria-pressed',String(dark));
  }
  screen.addEventListener('change',displayImage);
  byId('light').addEventListener('click',() => {dark=false;displayImage()});
  byId('dark').addEventListener('click',() => {dark=true;displayImage()});
  function step(n) {
    const total = screen.options.length;
    screen.selectedIndex = (screen.selectedIndex+n+total)%total;
    displayImage();
  }
  byId('previous-screen').addEventListener('click',() => step(-1));
  byId('next-screen').addEventListener('click',() => step(1));
  function route() {
    const gallery = location.hash === '#ekranlar';
    if (gallery) player.pause();
    document.body.classList.toggle('gallery',gallery);
    byId(gallery ? 'sounds-tab' : 'gallery-tab').removeAttribute('aria-current');
    byId(gallery ? 'gallery-tab' : 'sounds-tab').setAttribute('aria-current','page');
  }
  document.querySelector('nav').addEventListener('click',event => {
    const link=event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null,'',link.hash);
    route();
  });
  window.addEventListener('popstate',route);
  window.addEventListener('hashchange',route);
  window.addEventListener('pagehide',()=>player.pause());
  window.addEventListener('pageshow',()=>{if(!sections[group.selectedIndex].classList.contains('active')) changeGroup();displayImage();route()});
  changeGroup();
  displayImage();
  route();
  document.body.classList.add('ready');
})();
