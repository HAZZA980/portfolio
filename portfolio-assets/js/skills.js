// The unenhanced markup shows the final composition and a readable summary.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const beat = 3000;

function setupFilm(film) {
  const controls = film.querySelector('.playback');
  const [toggle, replay] = controls.children;
  const title = film.closest('section').querySelector('h2').textContent;
  const cues = [...film.querySelectorAll('.cues li')];
  const revisions = film.querySelectorAll('[data-change]');
  const last = cues.length - 1;
  let step, timer, started, remaining;
  let visible = false;
  let paused = false;
  let suspended = [];

  function show(index) {
    step = index;
    remaining = beat;
    film.dataset.step = step;
    cues.forEach((cue, i) => cue.classList.toggle('current', i === step));
    for (const item of revisions) {
      item.classList.toggle('updated', step >= Number(item.dataset.change));
    }
  }

  function sync() {
    const manual = reduceMotion.matches;
    const label = manual ? 'Next step' : paused ? 'Resume' : 'Pause';
    toggle.textContent = label;
    toggle.setAttribute('aria-label', label + ' · ' + title);
    toggle.hidden = manual && step === last;
    if (toggle.hidden && document.activeElement === toggle) replay.focus({preventScroll:true});

    const playing = visible && !paused && !document.hidden && !manual;
    if (!playing) {
      if (timer) remaining = Math.max(0, remaining - (performance.now() - started));
      clearTimeout(timer);
      timer = null;
      for (const animation of film.getAnimations({subtree:true})) {
        if (animation.playState !== 'running') continue;
        animation.pause();
        suspended.push(animation);
      }
      return;
    }
    for (const animation of suspended) {
      if (animation.playState === 'paused') animation.play();
    }
    suspended = [];
    if (!timer) {
      started = performance.now();
      timer = setTimeout(() => {
        timer = null;
        show((step + 1) % cues.length);
        sync();
      }, remaining);
    }
  }

  function reset() {
    clearTimeout(timer);
    timer = null;
    paused = false;
    film.classList.remove('directed');
    show(0);
    film.getBoundingClientRect();
    film.classList.add('directed');
    sync();
  }
  toggle.onclick = () => {
    if (reduceMotion.matches) show(Math.min(last, step + 1));
    else paused = !paused;
    sync();
  };
  replay.onclick = reset;
  controls.hidden = false;
  reset();
  reduceMotion.addEventListener('change', reset);
  document.addEventListener('visibilitychange', sync);
  // Observe the artwork only, so a short landscape viewport can still play it.
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .45;
    sync();
  }, {threshold:.45});
  observer.observe(film.querySelector('.stage'));
}

if ('IntersectionObserver' in window && Element.prototype.getAnimations) {
  document.querySelectorAll('.film').forEach(setupFilm);
}
