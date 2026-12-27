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
  function createRow(item) {
    const row = document.createElement('div');
    row.id = item.id;
    row.className = 'role-row ' + item.className;
    const job = disclosure(item, row.id, 'role');
    row.append(job.button, job.reveal);
    item.replaceWith(row);
    job.button.addEventListener('click', () => {
      job.setOpen(job.reveal.inert);
      updateToggle();
    });
    return {id:row.id, ...job};
  }
  const jobs = [...document.querySelectorAll('#history details')].map(createRow);
  const studies = [...document.querySelectorAll('#case-studies details')].map(createRow);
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
  const studiesLink = document.querySelector('#bloomsbury a[href="#case-studies"]');
  studiesLink?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activate(tabs.findIndex(tab => tab.hash === studiesLink.hash));
    career.scrollIntoView({block:'start'});
  });
  career.style.setProperty('--tab-count', tabs.length);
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
      const keys = {
        ArrowLeft:(index + tabs.length - 1) % tabs.length,
        ArrowRight:(index + 1) % tabs.length,
        Home:0, End:tabs.length - 1, ' ':index
      };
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
    const row = [...jobs, ...studies].find(item => item.id === id);
    row?.setOpen(true);
    // Keep old #overview bookmarks pointing to Education.
    const target = document.getElementById(id === 'overview' ? 'education' : id);
    show(Math.max(0, panels.indexOf(target?.closest('.career-panel'))));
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
