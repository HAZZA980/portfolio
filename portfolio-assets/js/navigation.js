// Register before the first paint. A preview must never start a slide of its own.
(() => {
  if (window !== window.top) {
    if (window.name.startsWith('portfolio-preview-')) document.documentElement.classList.add('slide-preview');
    return;
  }

  const pages = ['', 'projects', 'case-studies', 'skills', 'experience'];
  const localFiles = location.protocol === 'file:';
  const directory = new URL('./', location.href);
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function position(url) {
    if (!url?.startsWith(directory.href) || new URL('./', url).href !== directory.href) return -1;
    const name = new URL(url).pathname.split('/').pop();
    return pages.indexOf(name === 'index.html' ? '' : name.replace(/\.html$/, ''));
  }

  function pagePath(index) {
    return './' + (localFiles ? (pages[index] || 'index') + '.html' : pages[index]);
  }

  // Use the slide order for the header and both neighbours, even when the
  // browser restores a page with an earlier version of the navigation.
  function syncNavigation() {
    const current = position(location.href);
    const nav = document.querySelector('header nav');
    if (!nav || current < 0) return;
    const tabs = [...nav.querySelectorAll('a:not([download])')];
    const links = pages.map((_, i) => tabs.find(link => position(link.href) === i));
    if (links.slice(1).some(link => !link)) return;
    for (let i = 1; i < pages.length; i++) {
      const tab = links[i];
      const slot = nav.children[i - 1];
      if (slot !== tab) nav.insertBefore(tab, slot);
    }
    for (const arrow of document.querySelectorAll('.page-arrows a')) {
      const previous = arrow.rel === 'prev';
      const index = (current + (previous ? -1 : 1) + pages.length) % pages.length;
      const name = index === 0 ? 'Home' : links[index].textContent.trim();
      arrow.setAttribute('href', pagePath(index));
      arrow.setAttribute('aria-label', (previous ? 'Previous' : 'Next') + ' page, ' + name);
      arrow.title = name;
      arrow.querySelector('span').textContent = name;
    }
  }

  if (localFiles) {
    // A file browser needs explicit filenames for pages and demo directories.
    document.addEventListener('DOMContentLoaded', () => {
      for (const link of document.querySelectorAll('a[href^="./"]')) {
        if (link.pathname.endsWith('/')) link.pathname += 'index.html';
        else if (position(link.href) > 0 && !link.pathname.endsWith('.html')) link.pathname += '.html';
      }
    });
  } else if (location.pathname.endsWith('.html')) {
    // Preserve old bookmarks, including employer links and tab selections.
    const index = position(location.href);
    if (index >= 0) history.replaceState(history.state, '', pagePath(index) + location.search + location.hash);
  }

  document.addEventListener('DOMContentLoaded', syncNavigation);
  window.addEventListener('pageshow', event => {
    if (event.persisted) syncNavigation();
  });

  function preview(index, step) {
    const frame = document.createElement('iframe');
    frame.className = 'passing-page';
    frame.name = 'portfolio-preview-' + step;
    frame.title = 'Section preview';
    frame.tabIndex = -1;
    frame.inert = true;
    frame.setAttribute('aria-hidden', 'true');
    frame.style.viewTransitionName = 'pass-' + step;
    frame.style.setProperty('--step', step);
    frame.src = pagePath(index);
    return frame;
  }

  function alignUnderline(from, to) {
    // Native transitions show the incoming header. The fallback keeps the
    // outgoing one, so measure both endpoints relative to the visible link.
    const active = document.querySelector('header nav [aria-current]');
    if (!active) return;
    const current = active.getBoundingClientRect();
    function transform(index) {
      const link = [...document.querySelectorAll('header nav a')].find(a => position(a.href) === index);
      const {left, width} = link.getBoundingClientRect();
      return `translateX(${left - current.left}px) scaleX(${width / current.width})`;
    }
    root.style.setProperty('--line-from', transform(from));
    root.style.setProperty('--line-to', transform(to));
  }

  function slide(from, to, transition, destination, wrap) {
    const distance = wrap ? Math.sign(from - to) : to - from;
    const direction = Math.sign(distance);
    const count = Math.abs(distance);
    root.dataset.steps = count;
    // The wordmark represents Home and has no underline.
    if (from > 0 && to > 0) root.dataset.header = 'fixed';
    // Fallback elements have different widths, but move by the same viewport distance.
    const stride = transition ? direction * 100 + '%' : direction * root.clientWidth + 'px';
    root.style.setProperty('--stride', stride);

    // Native navigation provides both endpoints. The fallback runs in the
    // outgoing document, so its last frame also previews the destination.
    const frames = [];
    for (let step = 1; step <= count; step++) {
      if (transition && step === count) break;
      frames.push(preview(step === count ? to : from + step * direction, step));
    }
    const events = new AbortController();
    const {signal} = events;
    let timeout;
    function cleanup() {
      events.abort();
      clearTimeout(timeout);
      frames.forEach(frame => frame.remove());
      root.classList.remove('preparing', 'slide-fallback');
      root.style.removeProperty('--stride');
      root.style.removeProperty('--line-from');
      root.style.removeProperty('--line-to');
      delete root.dataset.header;
      delete root.dataset.steps;
    }
    function finish() {
      if (transition) transition.skipTransition();
      else location.assign(destination);
    }
    if (transition) {
      transition.finished.then(cleanup);
    } else {
      root.classList.add('slide-fallback');
      document.body.addEventListener('animationend', event => {
        if (event.target.id === 'main' && event.animationName === 'page-slide') finish();
      }, {signal});
    }
    window.addEventListener('pagehide', cleanup, {signal});
    reduced.addEventListener('change', finish, {signal});

    if (root.dataset.header === 'fixed') {
      const align = () => {
        if (!signal.aborted) alignUnderline(from, to);
      };
      // The first transition frame must already have the outgoing tab's
      // position. Waiting for ready can flash the destination underline first.
      align();
      if (transition) transition.ready.then(align, () => {});
      window.addEventListener('resize', align, {signal});
    }

    if (!frames.length) return;
    root.classList.add('preparing');
    // If a preview is unavailable, go straight to the requested page.
    timeout = setTimeout(finish, 900);
    let pending = frames.length;
    for (const frame of frames) {
      frame.addEventListener('error', finish, {signal});
      frame.addEventListener('load', () => {
        if (--pending) return;
        clearTimeout(timeout);
        root.classList.remove('preparing');
      }, {signal, once:true});
      (document.body || root).append(frame);
    }
  }

  const native = 'PageRevealEvent' in window && 'CSSViewTransitionRule' in window;
  const wrapKey = 'portfolio.arrow.' + directory.pathname;
  if (native) {
    window.addEventListener('pagereveal', event => {
      // Only the end arrows take a shortcut. A normal Home / Experience link
      // should always show Projects, Case Studies and Skills in between.
      let wrap = false;
      try {
        wrap = sessionStorage.getItem(wrapKey) === location.href;
        sessionStorage.removeItem(wrapKey);
      } catch { /* Navigation still works with storage disabled. */ }
      const transition = event.viewTransition;
      if (!transition) return;
      const from = position(window.navigation?.activation?.from?.url || document.referrer);
      const to = position(location.href);
      if (reduced.matches || from < 0 || to < 0 || from === to) {
        transition.skipTransition();
        return;
      }
      slide(from, to, transition, null, wrap && Math.abs(to - from) === pages.length - 1);
    });
  }

  // Preserve browser shortcuts, downloads, external links and in-page tabs.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || reduced.matches) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const from = position(location.href);
    const to = position(link.href);
    if (from < 0 || to < 0 || from === to) return;
    const wrap = link.matches('.page-arrows a') && Math.abs(to - from) === pages.length - 1;
    if (native) {
      if (wrap) {
        try { sessionStorage.setItem(wrapKey, link.href); } catch { /* Use the full route. */ }
      }
      return;
    }
    event.preventDefault();
    if (!root.dataset.steps) slide(from, to, null, link.href, wrap);
  });
})();
