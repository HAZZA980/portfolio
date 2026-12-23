const menu = document.querySelector('.menu');
const pages = document.querySelector('#pages');
const narrow = matchMedia('(max-width:640px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let fade;

function setMenu(open, animate = true) {
  fade?.cancel();
  menu.setAttribute('aria-expanded', String(open));
  pages.inert = narrow.matches && !open;
  pages.hidden = pages.inert;
  if (!animate || reduced.matches || !pages.animate) return;
  pages.hidden = false;
  fade = pages.animate([
    {opacity: 0, transform: 'translateY(-6px)'},
    {opacity: 1, transform: 'none'}
  ], {duration: 180, easing: 'cubic-bezier(.22,1,.36,1)', direction: open ? 'normal' : 'reverse'});
  fade.onfinish = () => { pages.hidden = pages.inert; };
}
function layout() {
  if (narrow.matches && pages.contains(document.activeElement)) {
    menu.hidden = false;
    menu.focus();
  }
  menu.hidden = !narrow.matches;
  setMenu(false, false);
}
document.documentElement.classList.add('enhanced');
layout();
narrow.addEventListener('change', layout);
const expanded = () => menu.getAttribute('aria-expanded') === 'true';
menu.addEventListener('click', () => setMenu(!expanded()));
document.addEventListener('keydown', event => {
  if (expanded() && event.key === 'Escape') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!expanded() || menu.contains(event.target)) return;
  const link = event.target.closest('a');
  setMenu(false, !link);
  if (!link) menu.focus({preventScroll: true});
});
document.addEventListener('focusin', event => {
  if (expanded() && !menu.contains(event.target) && !pages.contains(event.target)) setMenu(false);
});
reduced.addEventListener('change', () => {
  fade?.finish();
  document.activeViewTransition?.skipTransition();
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!reduced.matches) entry.target.classList.add('arrive');
    }
  });
  document.querySelectorAll('.feature').forEach(feature => observer.observe(feature));
}

// Enabled when an approved address is added to the footer.
const copyEmail = document.querySelector('#copy-email');
if (copyEmail) {
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    const address = document.querySelector('#email');
    const status = document.querySelector('#copy-status');
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = 'Email copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Address selected. Use the Copy command on your device.';
    }
  });
}

// Keep the case study's single editable demo destination in the lead.
const demo = document.querySelector('.lead .actions a[target="_blank"]');
if (demo) document.querySelector('.closing .actions').append(demo.cloneNode(true));
