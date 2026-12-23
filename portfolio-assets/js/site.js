'use strict';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pageSuffix = location.protocol === 'file:' ? '.html' : '';
const reel = document.querySelector('.reel');
if (reel) {
  // Older links point to the gallery on the former homepage.
  function followGalleryLink() {
    if (location.hash === '#projects') location.replace('./projects' + pageSuffix + location.search + '#projects');
  }
  followGalleryLink();
  window.addEventListener('hashchange', followGalleryLink);

  const toggle = document.querySelector('#toggle-reel');
  const roles = [...reel.children];
  let index = 0;
  let paused = false;
  let timer;
  function advance() {
    const outgoing = roles[index];
    reel.querySelector('.leaving')?.classList.remove('leaving');
    outgoing.classList.replace('current', 'leaving');
    index = (index + 1) % roles.length;
    roles[index].classList.add('current');
  }
  function syncReel() {
    clearInterval(timer);
    toggle.hidden = reduced.matches;
    if (reduced.matches) {
      index = 0;
      roles.forEach((role, i) => {
        role.classList.toggle('current', i === 0);
        role.classList.remove('leaving');
      });
    } else if (!paused && !document.hidden) {
      timer = setInterval(advance, 3600);
    }
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.classList.toggle('paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Resume rotating roles' : 'Pause rotating roles');
    syncReel();
  });
  reduced.addEventListener('change', syncReel);
  document.addEventListener('visibilitychange', syncReel);
  syncReel();
}

const views = document.querySelector('.views');
if (views) {
  const projects = document.querySelector('.projects');
  const filter = document.querySelector('.skill-filter');
  const select = filter.querySelector('select');
  const result = document.querySelector('#filter-result');
  // Build the choices from the cards present in this edition of the gallery.
  const skills = new Map([...projects.children].map(card => [
    card, [...card.querySelectorAll('.project-skills li')].map(tag => tag.textContent)
  ]));
  const options = new Set([...skills.values()].flat());
  for (const skill of [...options].sort((a, b) => a.localeCompare(b, 'en'))) {
    select.add(new Option(skill, skill));
  }
  function filterProjects() {
    filter.querySelector('span').textContent = select.value || 'Filter by skill';
    let count = 0;
    for (const [card, tags] of skills) {
      card.hidden = Boolean(select.value) && !tags.includes(select.value);
      if (!card.hidden) count++;
    }
    result.textContent = count === 1 ? '1 project shown' : count + ' projects shown';
  }
  select.addEventListener('change', () => {
    filterProjects();
    if (!reduced.matches) projects.animate?.([
      {opacity:.35, transform:'translateY(6px)'}, {opacity:1, transform:'none'}
    ], {duration:220, easing:'ease-out'});
  });
  window.addEventListener('pageshow', filterProjects);
  filter.hidden = false;
  views.hidden = false;
  views.addEventListener('click', event => {
    const choice = event.target.closest('button');
    if (!choice || choice.getAttribute('aria-pressed') === 'true') return;
    projects.classList.toggle('list', choice.dataset.layout === 'list');
    for (const button of views.children) button.setAttribute('aria-pressed', button === choice);
    if (!reduced.matches) projects.animate?.([{opacity:.45}, {opacity:1}], {duration:180});
  });
}

const projectDialog = document.querySelector('#project-dialog');
if (projectDialog?.showModal) {
  const banner = projectDialog.querySelector('.project-banner');
  const title = projectDialog.querySelector('#project-name');
  const actions = projectDialog.querySelector('.project-actions');
  const tablist = projectDialog.querySelector('.spec-tabs');
  const tabs = [...tablist.querySelectorAll('[role=tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function showNotes(index) {
    tabs.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1;
      tab.setAttribute('aria-selected', i === index);
      panels[i].inert = i !== index;
    });
    tablist.style.setProperty('--position', index * 100 + '%');
    panels[index].scrollTop = 0;
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showNotes(i));
    tab.addEventListener('keydown', event => {
      const count = tabs.length;
      const keys = {ArrowLeft:(i + count - 1) % count, ArrowRight:(i + 1) % count, Home:0, End:count - 1};
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      showNotes(keys[event.key]);
      tabs[keys[event.key]].focus({preventScroll:true});
    });
  });

  for (const card of document.querySelectorAll('.project')) {
    const button = card.querySelector('.project-open');
    button.hidden = false;
    card.addEventListener('click', event => {
      // Keep the card's launch anchor independent, including its arrow.
      if (event.target.closest('a') || projectDialog.open) return;
      // Give the native dialog a focus target even for clicks on the cover or copy.
      button.focus({preventScroll:true});
      title.textContent = card.querySelector('h3').textContent;
      banner.querySelector('img')?.remove();
      banner.prepend(card.querySelector('.photo').cloneNode());
      const notes = card.querySelector('template').content.children;
      panels.forEach((panel, i) => panel.replaceChildren(notes[i].cloneNode(true)));

      // The card owns the demo URL, new-tab attributes and accessible name.
      const launch = card.querySelector('a').cloneNode(true);
      launch.removeAttribute('aria-describedby');
      launch.className = 'launch';
      actions.querySelector('a')?.remove();
      actions.append(launch);
      showNotes(0);
      projectDialog.showModal();
    });
  }
  projectDialog.querySelector('.project-close').addEventListener('click', () => projectDialog.close());
  projectDialog.addEventListener('click', event => {
    if (event.target === projectDialog) projectDialog.close();
  });
}

const copy = document.querySelector('#copy');
if (copy) {
  const address = document.querySelector('#email');
  const message = document.querySelector('#copied');
  let clearMessage;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(clearMessage);
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      message.textContent = 'Email copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      message.textContent = 'Address selected. Use Copy on your device.';
    }
    clearMessage = setTimeout(() => { message.textContent = ''; }, 3200);
  });
}

const skills = document.querySelector('#skills');
if (skills) {
  const deck = skills.querySelector('.deck');
  const tabs = skills.querySelector('.tabs');
  const buttons = [...tabs.children];
  const panels = [...deck.children];
  const controls = skills.querySelector('.controls');
  const announcement = skills.querySelector('#announcement');
  const count = panels.length;
  let current = -1;
  let gesture;
  function alignTab(smooth = false) {
    const tab = buttons[current];
    const left = tab.offsetLeft;
    const width = tab.offsetWidth;
    tabs.style.setProperty('--tab-x', left + 'px');
    tabs.style.setProperty('--tab-width', width + 'px');
    // Scroll only this row, without moving the page when using the arrows.
    tabs.scrollTo({
      left: left + (width - tabs.clientWidth) / 2,
      behavior: smooth && !reduced.matches ? 'smooth' : 'instant'
    });
  }

  function releaseDrag() {
    if (!gesture) return;
    gesture.art.classList.remove('dragging');
    gesture.art.style.removeProperty('translate');
    gesture.art.style.removeProperty('rotate');
    gesture = null;
  }
  reduced.addEventListener('change', () => {
    releaseDrag();
    if (reduced.matches) skills.getAnimations?.({subtree:true}).forEach(animation => animation.cancel());
    alignTab();
  });

  function select(index) {
    const next = (index + count) % count;
    if (next === current) return alignTab(true);
    const initial = current === -1;
    const refocus = !initial && panels[current].contains(document.activeElement);
    releaseDrag();
    current = next;
    const active = panels[next];
    panels.forEach((panel, i) => {
      panel.toggleAttribute('inert', i !== next);
      if (i !== next) panel.style.setProperty('--shift', i < next ? '-22px' : '22px');
      buttons[i].tabIndex = i === next ? 0 : -1;
      buttons[i].setAttribute('aria-selected', i === next);
    });
    skills.style.setProperty('--active', getComputedStyle(active).getPropertyValue('--colour'));
    alignTab(!initial);
    document.querySelector('#position').firstChild.nodeValue = String(next + 1).padStart(2, '0') + ' ';
    if (initial) return;
    if (refocus) buttons[next].focus({preventScroll:true});
    announcement.textContent = buttons[next].textContent + ', group ' + (next + 1) + ' of ' + count;
  }

  tabs.setAttribute('aria-orientation','horizontal');
  tabs.setAttribute('role','tablist');
  buttons.forEach((button, i) => {
    button.setAttribute('role','tab');
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',button.id);
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', event => {
      const keys = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:count-1};
      if (!Object.hasOwn(keys,event.key)) return;
      event.preventDefault();
      select(keys[event.key]);
      buttons[current].focus({preventScroll:true});
    });
  });
  controls.hidden = tabs.hidden = false;
  skills.classList.add('enhanced');
  document.querySelector('#previous').addEventListener('click', () => select(current-1));
  document.querySelector('#next').addEventListener('click', () => select(current+1));

  // Horizontal flicks can start on a skill or its artwork. Preserve vertical scrolling.
  let suppressClickUntil = 0;
  deck.addEventListener('pointerdown', event => {
    suppressClickUntil = 0;
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a')) return;
    if (event.pointerType === 'mouse' && !event.target.closest('.poster')) return;
    const art = panels[current].querySelector('.poster img');
    gesture = {art, id:event.pointerId, x:event.clientX, y:event.clientY, time:performance.now()};
    event.target.setPointerCapture(event.pointerId);
  });
  deck.addEventListener('pointermove', event => {
    if (reduced.matches || gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(event.clientY - gesture.y) * 1.4) return;
    const amount = Math.tanh(dx / 155);
    gesture.art.classList.add('dragging');
    gesture.art.style.translate = amount * 40 + 'px';
    gesture.art.style.rotate = amount * 16 + 'deg';
  });
  deck.addEventListener('pointercancel', releaseDrag);
  deck.addEventListener('lostpointercapture', releaseDrag);
  deck.addEventListener('pointerup', event => {
    if (event.pointerId !== gesture?.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const quick = performance.now() - gesture.time < 280;
    releaseDrag();
    if (Math.abs(dx) < (quick ? 32 : 55) || Math.abs(dx) < Math.abs(dy)*1.4) return;
    suppressClickUntil = performance.now()+360;
    select(current + (dx < 0 ? 1 : -1));
  });
  deck.addEventListener('click', event => {
    if (event.detail && performance.now() < suppressClickUntil) event.preventDefault();
  }, true);

  // Keep native disclosures without JS. With JS both answers can animate
  // together, including when a click reverses a transition in progress.
  function setupSkills(panel) {
    const list = panel.querySelector('.abilities');
    const rows = Array.from(list.querySelectorAll('details'), (item, index) => {
      const row = disclosure(item, panel.id + '-' + index, 'skill');
      item.replaceWith(row.button, row.reveal);
      return row;
    });

    for (const row of rows) {
      row.button.addEventListener('click', () => {
        const opening = row.reveal.inert;
        for (const other of rows) {
          other.setOpen(opening && other === row);
        }
      });
    }

    // Measure only the natural text and button sizes, never the animated
    // wrappers. The poster stays put even when a longer answer wraps.
    function reserveSpace() {
      const headings = rows.reduce((sum, row) => sum + row.button.getBoundingClientRect().height, 0);
      const answer = Math.max(...rows.map(row => row.copy.getBoundingClientRect().height));
      list.style.minHeight = Math.ceil(headings + answer) + 'px';
    }
    list.classList.add('accordion');
    reserveSpace();
    if ('ResizeObserver' in window) {
      const resize = new ResizeObserver(reserveSpace);
      rows.forEach(({button, copy}) => {
        resize.observe(button);
        resize.observe(copy);
      });
    } else {
      window.addEventListener('resize', reserveSpace);
      document.fonts.ready.then(reserveSpace);
    }
  }
  panels.forEach(setupSkills);

  function revealTarget() {
    const index = panels.findIndex(panel => panel.id === location.hash.slice(1));
    if (index !== -1) select(index);
  }
  window.addEventListener('hashchange', revealTarget);
  select(0);
  revealTarget();
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(() => alignTab());
    resize.observe(tabs);
    buttons.forEach(button => resize.observe(button));
  } else {
    window.addEventListener('resize', () => alignTab());
  }
}

// Share the same reversible disclosure animation between skills and roles.
// Keep the supplied <details> controls intact when JavaScript is unavailable.
function disclosure(item, id, kind) {
  const summary = item.querySelector('summary');
  const button = document.createElement('button');
  const reveal = document.createElement('div');
  const clip = document.createElement('div');
  const copy = document.createElement('div');
  button.type = 'button';
  button.className = kind + '-toggle';
  button.append(...summary.childNodes);
  summary.remove();
  reveal.id = id + '-answer';
  reveal.className = kind + '-answer';
  button.setAttribute('aria-controls', reveal.id);
  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    reveal.inert = !open;
  }
  setOpen(item.open);
  copy.append(...item.childNodes);
  clip.append(copy);
  reveal.append(clip);
  return {button, reveal, copy, setOpen};
}

const career = document.querySelector('.career-tabs');
if (career) {
  const tabs = [...career.children];
  const panels = tabs.map(tab => document.querySelector(tab.hash));
  const container = document.querySelector('.career-panels');
  const toggle = document.querySelector('.toggle-all');
  const jobs = [...document.querySelectorAll('#history details')].map(item => {
    const row = document.createElement('div');
    row.id = item.id;
    row.className = 'role-row';
    const job = disclosure(item, row.id, 'role');
    row.append(job.button, job.reveal);
    item.replaceWith(row);
    job.button.addEventListener('click', () => {
      job.setOpen(job.reveal.inert);
      updateToggle();
    });
    return {id:row.id, ...job};
  });
  const allOpen = () => jobs.every(job => !job.reveal.inert);
  function updateToggle() {
    toggle.textContent = allOpen() ? 'Collapse all' : 'Expand all';
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const open = !allOpen();
    jobs.forEach(job => job.setOpen(open));
    updateToggle();
  });

  let current = -1;
  let resize, entrance;
  function show(index) {
    if (index === current) return;
    const previous = current;
    const start = container.getBoundingClientRect().height;
    resize?.cancel();
    entrance?.cancel();
    current = index;
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      tabs[i].tabIndex = i === index ? 0 : -1;
      tabs[i].setAttribute('aria-selected', i === index);
    });
    career.style.setProperty('--position', index * 100 + '%');
    if (previous < 0 || reduced.matches || !container.animate) return;
    const options = {duration:320, easing:'cubic-bezier(.22,1,.36,1)'};
    resize = container.animate([
      {height:start + 'px', overflow:'clip'},
      {height:container.getBoundingClientRect().height + 'px', overflow:'clip'}
    ], options);
    entrance = panels[index].animate([
      {opacity:0, transform:'translateX(' + (index - previous)*16 + 'px)'},
      {opacity:1, transform:'none'}
    ], options);
  }
  function activate(index) {
    if (current !== index) history.pushState(null, '', tabs[index].hash);
    show(index);
    tabs[index].focus({preventScroll:true});
  }
  career.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role','tab');
    if (!panels[index].querySelector('button, a[href]')) panels[index].tabIndex = 0;
    panels[index].setAttribute('role','tabpanel');
    panels[index].setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activate(index);
    });
    tab.addEventListener('keydown', event => {
      const keys = {ArrowLeft:1-index, ArrowRight:1-index, Home:0, End:1, ' ':index};
      if (!Object.hasOwn(keys,event.key)) return;
      event.preventDefault();
      activate(keys[event.key]);
    });
  });
  function syncLocation() {
    const id = location.hash.slice(1);
    // Honour earlier links to the combined experience and skills page.
    if (['skills','development','systems','content','ux'].includes(id)) {
      location.replace('./skills' + pageSuffix + location.search + location.hash);
      return;
    }
    if (id === 'top' || id === 'main' || id === 'contact') {
      if (current === -1) show(0);
      return;
    }
    const job = jobs.find(row => row.id === id);
    if (job) job.setOpen(true);
    // Keep old #overview bookmarks pointing to Education.
    show(id === 'education' || id === 'overview' ? 1 : 0);
    updateToggle();
  }
  syncLocation();
  window.addEventListener('popstate', syncLocation);
  window.addEventListener('hashchange', syncLocation);
  reduced.addEventListener('change', () => {
    if (reduced.matches) container.getAnimations({subtree:true}).forEach(effect => effect.cancel());
  });
}

// Resolve the first layout before allowing interactive transitions.
if (career || skills) {
  (career || skills).getBoundingClientRect();
  document.documentElement.classList.add('ready');
}
