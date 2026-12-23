'use strict';

const $ = selector => document.querySelector(selector);
const main = $('main'), query = $('#query'), editor = $('#editor'), player = $('#player'), details = $('#details');
const byId = new Map(catalogue.map(m => [m.id, m]));
const titles = names => names.split('|').map(name => catalogue.find(m => m.name === name)).filter(Boolean);
const trending = titles("Wednesday|Extraction 2|Squid Game|Peaky Blinders|Red Notice|The Witcher|Money Heist|The Night Agent|The Queen's Gambit|Black Mirror|The Gray Man|The Crown|Lupin|Dark|Outer Banks|You|Bridgerton|The Gentlemen|The Adam Project|Adolescence");
const topTen = titles('Stranger Things|Squid Game|Wednesday|The Night Agent|Money Heist|Bridgerton|The Witcher|Outer Banks|Extraction 2|The Gentlemen');
const features = {
  home: {film: catalogue[0], image: 'hawkins', rank: '#1 in TV Shows Today'},
  shows: {film: byId.get('81040344'), image: 'hero81040344', rank: '#2 in TV Shows Today'},
  movies: {film: byId.get('81098494'), image: 'hero81098494', rank: '#1 in Movies Today'}
};
const icons = {
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5.5 5.5"/>',
  bell: '<path d="M3 17c2-2.5 2.3-4 2.3-8a6.7 6.7 0 0 1 13.4 0c0 4 .3 5.5 2.3 8H3Zm6.3 3a3 3 0 0 0 5.4 0"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.4" stroke-width="2.4"/>',
  play: '<path fill="currentColor" stroke-width="2.5" d="M5 3v18l15-9z"/>',
  mute: '<path d="M3 9v6h4l5 5V4L7 9H3Zm13 1 5 5m0-5-5 5"/>',
  sound: '<path d="M3 9v6h4l5 5V4L7 9H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  check: '<path d="m3 12 6 6L21 5"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  edit: '<path d="m4 15-1 6 6-1L21 8l-5-5L4 15Zm9-9 5 5"/>',
  next: '<path d="m8 3 9 9-9 9"/>',
  back: '<path d="m16 3-9 9 9 9"/>',
  external: '<path d="M8 5H4v15h15v-4M11 13 21 3m-8 0h8v8"/>'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const escapeHTML = str => String(str).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const colors = ['#1683ce', '#db303d', '#ef9225', '#379a82', '#9060c5', '#d24c8e', '#47618a', '#6452ad'];
const avatar = color => `<span class="avatar" style="background-color:${colors[color]}" aria-hidden="true">
<svg viewBox="0 0 40 40"><g fill="#fff"><circle cx="8" cy="15" r="2.1"/><circle cx="32" cy="15" r="2.1"/></g>
<path d="M9 24Q18 32 29 23" stroke="white" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg></span>`;

const storageKey = 'netflix-demo-v1';
const newProfile = (name, color) => ({name, color, list: [], progress: {}, seen: false});
let state;
try { state = JSON.parse(localStorage.getItem(storageKey)); } catch {}
if (!state?.profiles?.[state.active]) state = {profiles: [newProfile('Alex', 0)], active: 0};
const current = () => state.profiles[state.active];
let toastTimer;
function notify(text) {
  const toast = $('#toast');
  toast.textContent = text;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2400);
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { notify('Browser storage unavailable. Changes last until you reload.'); }
}
function account() {
  const active = current();
  $('#account').innerHTML = avatar(active.color) + '<span class="caret"></span>';
  $('#account').setAttribute('aria-label', `Profiles, current profile: ${active.name}`);
  $('#profiles').innerHTML = state.profiles.map((p,i) => `
    <button data-action="switch" data-index="${i}">${avatar(p.color)}<span>${escapeHTML(p.name)}</span>${i === state.active ? icon('check') : ''}</button>`).join('') +
    `<button data-action="add-profile">${icon('plus')}Add Profile</button>
     <button data-action="manage">${icon('edit')}Manage Profiles</button>`;
  $('.bell').classList.toggle('unread', !active.seen);
  $('#alerts').innerHTML = titles('The Night Agent|Extraction 2|Wednesday').map((m,i) => `
    <button data-action="info" data-id="${m.id}"><img src="assets/cards/${m.id}.jpg" alt="">
      <span>${['New season','Now available','Top pick for you'][i]}<strong>${escapeHTML(m.name)}</strong></span>
    </button>`).join('');
}

const topBadge = '<span class="top-badge" aria-label="Top 10">TOP<b>10</b></span>';
function art(m) {
  return m.plain ? `<strong class="title-text">${escapeHTML(m.name)}</strong>` :
    `<img class="title-art" loading="lazy" src="assets/titles/${m.id}.png" alt="">`;
}
function card(m, index, type) {
  const ranked = type === 'ranked';
  const progress = current().progress[m.id];
  const tagged = type === 'trending' && ['81231974','81040344','80189685'].includes(m.id);
  return `<button class="card" data-action="info" data-id="${m.id}" aria-label="${escapeHTML(m.name)}" title="${escapeHTML(m.name)}">
    ${ranked ? `<span class="rank">${index+1}</span><img class="poster" loading="lazy" src="assets/posters/${m.id}.jpg" alt="">` :
      `<img class="still" loading="lazy" src="assets/cards/${m.id}.jpg" alt="">
      ${!m.id.startsWith('tt') ? '<img class="monogram" src="assets/n.svg" alt="">' : ''}
      ${art(m)}${tagged ? topBadge : ''}`}
    ${progress && !ranked ? `<span class="meter"><i style="width:${progress.percent}%"></i></span>` : ''}
  </button>`;
}
function row(title, items, type = '') {
  if (!items.length) return '';
  const cards = items.slice(0, 24).map((m,i) => card(m,i,type)).join('');
  return `<section class="row ${type}" aria-label="${escapeHTML(title)}">
    <h2>${escapeHTML(title)}</h2>
    <div class="shelf">
      <div class="track">${cards}</div>
      <button data-action="back" class="arrow prev" aria-label="Previous titles" hidden>${icon('back')}</button>
      <button data-action="next" class="arrow next" aria-label="More titles">${icon('next')}</button>
    </div>
  </section>`;
}
function grid(items) {
  return `<div class="grid">${items.map(m => card(m)).join('')}</div>`;
}
function playButton(m) {
  if (m.clip) return `<button class="btn" data-action="play" data-id="${m.id}">${icon('play')}${current().progress[m.id] ? 'Resume' : 'Play'}</button>`;
  return `<a class="btn" href="${m.yt ? 'https://www.youtube.com/watch?v='+m.yt : 'https://www.netflix.com/gb/title/'+m.id}" target="_blank" rel="noopener noreferrer">${icon('external')}${m.yt ? 'YouTube trailer' : 'View on Netflix'}</a>`;
}
function hero({film:m,image,rank}) {
  const logo = m === catalogue[0] ? 'assets/stranger.png' : `assets/titles/${m.id}.png`;
  return `<section class="hero" data-id="${m.id}">
    <img class="backdrop" src="assets/${image}.jpg" alt="" fetchpriority="high">
    <video id="ambient" playsinline preload="none" src="assets/clips/${m.id}.mp4"></video>
    <div class="feature">
      <div class="original"><img src="assets/n.svg" alt="Netflix">${m.type === 'series' ? 'Series' : 'Film'}</div>
      <h1><img src="${logo}" alt="${m.name}"></h1>
      <div class="ranking">${topBadge}${rank}</div>
      <p>${escapeHTML(m.description)}</p>
      <div class="actions">${playButton(m)}
        <button class="btn secondary" data-action="info" data-id="${m.id}">${icon('info')}More Info</button>
      </div>
    </div>
    <div class="ambient-controls">
      <button class="circle" data-action="volume" aria-label="Play preview with sound">${icon('mute')}</button>
      <span>${m.rating}</span>
    </div>
  </section>`;
}

const pages = {home: 'Home', shows: 'TV Shows', movies: 'Movies', popular: 'New & Popular', list: 'My List'};
const route = () => Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'home';
function browse(section) {
  const home = section === 'home', movies = section === 'movies';
  const items = catalogue.filter(m => home || m.type === (movies ? 'movie' : 'series'));
  const recent = [...items].sort((a,b) => b.year - a.year);
  const watching = Object.keys(current().progress).reverse().map(id => byId.get(id)).filter(m => items.includes(m));
  const popular = home ? trending : items.filter(m => m !== features[section].film);
  const categories = ['Action', 'Drama', 'Comedy', 'Sci-Fi', 'Thriller', 'Adventure', 'Crime', 'Romance', 'Fantasy', 'Horror', 'Animation', 'Mystery', 'Documentary', 'Family'];
  const rows = row('Trending Now', popular, 'trending') +
    row('Continue Watching for '+current().name, watching) +
    (home ? row('Top 10 in the UK Today',topTen,'ranked') : '') +
    row('New Releases',recent) +
    categories.map(g => row(g, items.filter(m => m.genres.includes(g)))).join('');
  return hero(features[section]) + `<div class="rows">${rows}</div>
    <section class="library"><h2>${home ? 'All Movies & TV Shows' : 'All '+pages[section]}</h2>${grid(items)}</section>`;
}
function render() {
  const section = route(), term = query.value.trim().toLowerCase();
  document.title = (term ? 'Search' : pages[section]) + ' – Netflix';
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === '#'+section && !term) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $('#header').classList.toggle('solid', !!term || !features[section]);
  if (term) {
    const results = catalogue.filter(m => [m.name, ...m.genres, ...m.cast, m.year].join(' ').toLowerCase().includes(term));
    main.innerHTML = `<section class="page"><h1>Search results for “${escapeHTML(query.value.trim())}”</h1>${results.length ? grid(results) : '<p>No matches found. Try another title, cast member or genre.</p>'}</section>`;
  } else if (section === 'list') {
    const saved = current().list.map(id => byId.get(id)).filter(Boolean);
    main.innerHTML = `<section class="page"><h1>My List</h1>${saved.length ? grid(saved) : '<p>Your list is empty. Open a title and select “My List” to save it here.</p><a class="btn" href="#home">Browse titles</a>'}</section>`;
  } else if (section === 'popular') {
    main.innerHTML = `<section class="page"><h1>New &amp; Popular</h1>${row('Top 10 in the UK Today',topTen,'ranked')}${row('Trending Now',trending,'trending')}<div class="library"><h2>Recently Released</h2>${grid([...catalogue].sort((a,b) => b.year - a.year).slice(0,100))}</div></section>`;
  } else main.innerHTML = browse(section);
  document.querySelectorAll('.track').forEach(track => {
    track.addEventListener('scroll', () => updateArrows(track), {passive:true});
    updateArrows(track);
  });
}
function updateArrows(track) {
  const shelf = track.parentElement;
  shelf.querySelector('.prev').hidden = track.scrollLeft < 2;
  shelf.querySelector('.next').hidden = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
}

const closeButton = `<button class="circle close" aria-label="Close" data-action="close">${icon('close')}</button>`;
function listControl(m) {
  const added = current().list.includes(m.id);
  return `<button class="btn secondary" data-action="save" data-id="${m.id}" aria-pressed="${added}">${icon(added ? 'check' : 'plus')}My List</button>`;
}
function showInfo(m) {
  stopAmbient();
  const related = catalogue.filter(f => f !== m && f.genres.includes(m.genres[0])).slice(0,3);
  details.innerHTML = `${closeButton}
    <div class="detail-image">
      <img class="still" src="assets/cards/${m.id}.jpg" alt="">
      <div class="actions">${playButton(m)}${listControl(m)}</div>
    </div>
    <div class="detail-copy">
      <h2>${escapeHTML(m.name)}</h2>
      <div class="metadata">${m.year} ${m.rating ? `<span>${m.rating}</span>` : ''} ${m.type === 'movie' ? 'Movie' : 'TV Show'} · ${m.runtime} ${m.clip ? '· Preview available' : ''}</div>
      <p>${escapeHTML(m.description)}</p>
      ${m.cast.length ? `<p class="credits">Cast &nbsp; ${escapeHTML(m.cast.join(', '))}</p>` : ''}
      <p class="credits">Genres &nbsp; ${escapeHTML(m.genres.join(', '))}</p>
      ${related.length ? `<h3>More Like This</h3>${grid(related)}` : ''}
    </div>`;
  if (!details.open) details.showModal();
  details.scrollTop = 0;
}
function stopAmbient() {
  const video = $('#ambient');
  if (!video) return;
  video.pause();
  video.classList.remove('playing');
  const volume = $('[data-action="volume"]');
  volume.innerHTML = icon('mute');
  volume.setAttribute('aria-label','Play preview with sound');
}
async function toggleAmbient(button) {
  const video = $('#ambient');
  if (!video.paused) return stopAmbient();
  video.onended = stopAmbient;
  try {
    await video.play();
    video.classList.add('playing');
    button.innerHTML = icon('sound');
    button.setAttribute('aria-label','Stop preview');
  } catch { notify('This browser could not play the preview.'); }
}
function play(m) {
  stopAmbient();
  player.innerHTML = `${closeButton}<h2>${escapeHTML(m.name)} · Preview</h2>
    <video src="assets/clips/${m.id}.mp4" playsinline controls></video>`;
  player.showModal();
  const video = player.querySelector('video');
  video.currentTime = current().progress[m.id]?.seconds || 0;
  video.onended = () => player.close();
  video.play().catch(() => notify('Use the video controls to start the preview.'));
  player.onclose = () => {
    video.pause();
    const seconds = video.currentTime;
    if (video.ended || seconds >= video.duration - 1) delete current().progress[m.id];
    else if (seconds > 0 && video.duration) {
      current().progress[m.id] = {seconds, percent: Math.round(seconds / video.duration * 100)};
    }
    save();
    player.replaceChildren();
    const button = details.querySelector('[data-action="play"]');
    if (button) button.outerHTML = playButton(m);
    refresh();
  };
}
function refresh() {
  const offsets = new Map([...document.querySelectorAll('.row')].map(el => [el.getAttribute('aria-label'), el.querySelector('.track').scrollLeft]));
  const y = window.scrollY;
  render();
  document.querySelectorAll('.row').forEach(el => {
    const track = el.querySelector('.track');
    track.scrollLeft = offsets.get(el.getAttribute('aria-label')) || 0;
    updateArrows(track);
  });
  window.scrollTo(0,y);
}

function manage() {
  editor.innerHTML = `${closeButton}<h2>Manage Profiles</h2><div class="profile-grid">` +
    state.profiles.map((p,i) => `<button data-action="edit" data-index="${i}">${avatar(p.color)}<span>${escapeHTML(p.name)}</span>${icon('edit')}</button>`).join('') +
    `<button data-action="add-profile"><span class="add-icon">${icon('plus')}</span>Add Profile</button></div>`;
  if (!editor.open) editor.showModal();
}
function editProfile(index) {
  const profile = state.profiles[index];
  const color = profile?.color ?? state.profiles.length % colors.length;
  editor.innerHTML = `${closeButton}<h2>${profile ? 'Edit' : 'Add'} Profile</h2>
    <form>
      <label for="name">Profile name</label>
      <input id="name" value="${escapeHTML(profile?.name || '')}" placeholder="Name" required maxlength="24" autocomplete="off">
      <fieldset><legend>Choose an avatar</legend>
        ${colors.map((c,i) => `<label><input type="radio" name="color" value="${i}" aria-label="${['Blue','Red','Orange','Green','Purple','Pink','Navy','Violet'][i]}" ${color === i ? 'checked' : ''}>${avatar(i)}</label>`).join('')}
      </fieldset>
      <div class="actions">
        <button class="btn" type="submit">${profile ? 'Save' : 'Add Profile'}</button>
        <button class="btn secondary" data-action="close" type="button">Cancel</button>
      </div>
      ${profile && state.profiles.length > 1 ? `<button class="remove" type="button" data-index="${index}" data-action="delete">Delete Profile</button>` : ''}
    </form>`;
  if (!editor.open) editor.showModal();
  const input = $('#name');
  input.focus();
  input.oninput = () => input.setCustomValidity('');
  editor.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const name = input.value.trim(), color = Number(new FormData(e.target).get('color'));
    const duplicate = state.profiles.some((p,i) => i !== index && p.name.toLowerCase() === name.toLowerCase());
    if (!name || duplicate) {
      input.setCustomValidity(duplicate ? 'This name is in use. Choose another name.' : 'Enter a profile name.');
      return input.reportValidity();
    }
    if (profile) Object.assign(profile,{name,color});
    else state.active = state.profiles.push(newProfile(name,color))-1;
    applyProfile();
  };
}
function applyProfile() {
  editor.close();
  closeSearch();
  save();
  account();
  render();
  window.scrollTo(0,0);
  notify('Watching as '+current().name);
}
function closeMenus() {
  document.querySelectorAll('.menu').forEach(m => m.hidden = true);
  $('#nav').classList.remove('open');
  document.querySelectorAll('header [aria-expanded]').forEach(el => el.setAttribute('aria-expanded','false'));
}
function closeSearch() {
  $('.search').classList.remove('open');
  query.value = '';
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  const action = button?.dataset.action;
  const m = byId.get(button?.dataset.id);
  const index = Number(button?.dataset.index);
  const expanded = button?.getAttribute('aria-expanded') === 'true';
  if (event.target.closest('.browse')) {
    const open = !$('#nav').classList.contains('open');
    closeMenus();
    $('#nav').classList.toggle('open',open);
    $('.browse').setAttribute('aria-expanded',open);
    return;
  }
  closeMenus();
  if (!event.target.closest('.search') && !query.value) closeSearch();
  if (event.target.closest('header a')) {
    closeSearch();
    render();
    window.scrollTo(0,0);
  }
  if (event.target.matches('dialog')) {
    const r = event.target.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) event.target.close();
  }
  switch (action) {
    case 'search':
      $('.search').classList.add('open');
      query.focus();
      break;
    case 'clear': closeSearch(); render(); break;
    case 'profiles':
    case 'alerts':
      if (!expanded) {
        if (action === 'alerts') {
          current().seen = true;
          $('.bell').classList.remove('unread');
          save();
        }
        $('#'+action).hidden = false;
        button.setAttribute('aria-expanded','true');
      }
      break;
    case 'switch': state.active = index; applyProfile(); break;
    case 'manage': stopAmbient(); manage(); break;
    case 'add-profile': stopAmbient(); editProfile(); break;
    case 'edit': editProfile(index); break;
    case 'delete':
      editor.innerHTML = `<h2>Delete profile?</h2><p>${escapeHTML(state.profiles[index].name)}’s list and viewing progress will be permanently deleted.</p>
        <div class="actions"><button class="btn" data-action="manage">Cancel</button><button class="btn danger" data-action="confirm" data-index="${index}">Delete Profile</button></div>`;
      break;
    case 'confirm':
      state.profiles.splice(index,1);
      if (state.active === index) state.active = 0;
      else if (state.active > index) state.active--;
      applyProfile();
      break;
    case 'close': button.closest('dialog').close(); break;
    case 'volume': toggleAmbient(button); break;
    case 'info': showInfo(m); break;
    case 'play': play(m); break;
    case 'save': {
      const list = current().list;
      if (list.includes(m.id)) list.splice(list.indexOf(m.id),1);
      else list.unshift(m.id);
      save();
      button.outerHTML = listControl(m);
      details.querySelector('[data-action="save"]').focus();
      if (route() === 'list') refresh();
      break;
    }
    case 'next':
    case 'back': {
      const track = button.parentElement.querySelector('.track');
      const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
      const count = Math.round((track.clientWidth - 2*track.children[0].offsetLeft)/step);
      track.scrollBy({left: (action === 'next' ? 1 : -1)*count*step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      break;
    }
  }
});
window.addEventListener('hashchange', () => {closeSearch(); render(); window.scrollTo(0,0);});
window.addEventListener('resize', () => document.querySelectorAll('.track').forEach(updateArrows));
window.addEventListener('scroll', () => {
  $('#header').classList.toggle('scrolled',window.scrollY>28);
  if ($('#ambient.playing') && window.scrollY > $('.hero').offsetHeight) stopAmbient();
}, {passive:true});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('dialog[open]')) return;
  closeMenus();
  if ($('.search.open')) { closeSearch(); render(); }
  stopAmbient();
});
query.oninput = () => { render(); window.scrollTo(0,0); };
account();
render();
