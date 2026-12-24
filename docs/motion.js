(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const intro = document.querySelector('.intro');
  const replay = document.querySelector('#replay');
  let safety;
  function finish() {
    if (intro.hidden) return;
    clearTimeout(safety);
    intro.hidden = true;
    intro.classList.remove('ready');
    document.dispatchEvent(new Event('introfinished'));
  }
  async function playIntro() {
    intro.hidden = false;
    safety = setTimeout(finish, 3400);
    // The first paint is already covered. Begin the reveal only when the icon is ready.
    try { await intro.querySelector('img').decode(); } catch { /* Show the wordmark alone. */ }
    if (intro.hidden) return;
    if (reduce.matches) { finish(); return; }
    intro.classList.add('ready');
  }
  intro.addEventListener('animationend', e => { if (e.animationName === 'curtain') finish(); });
  intro.addEventListener('click', finish);
  replay.addEventListener('click', playIntro);
  window.addEventListener('wheel', finish, {passive:true});
  window.addEventListener('touchmove', finish, {passive:true});
  window.addEventListener('hashchange', finish);
  document.addEventListener('keydown', e => {
    if (['Escape', 'Tab', 'Enter', ' ', 'ArrowDown'].includes(e.key) && !intro.hidden) {
      if (e.key !== 'Tab') e.preventDefault();
      finish();
    }
  });
  reduce.addEventListener('change', () => { if (reduce.matches) finish(); });
  playIntro();
  if (!('IntersectionObserver' in window)) return;
  // Animate only on entry so keyboard navigation and deep links never wait for content.
  const reveal = new IntersectionObserver(entries => {
    let i = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (reduce.matches) continue;
      entry.target.style.setProperty('--lag', Math.min(i++,4)*58+'ms');
      entry.target.classList.add('revealed');
    }
  }, {rootMargin:'0px 0px -5% 0px'});
  const targets = '.demo > div,.block > h2,.editor,.filters,.card,.faq > div,.footer-main > div,.fine';
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll(targets).forEach(el => reveal.observe(el));
  });
})();
