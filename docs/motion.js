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
  }
  function playIntro() {
    if (reduce.matches) return;
    intro.hidden = false;
    safety = setTimeout(finish, 4000);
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
  if (!location.hash && scrollY < 1 && !reduce.matches) {
    try {
      if (!sessionStorage.getItem('akuru-intro')) {
        sessionStorage.setItem('akuru-intro', 'seen');
        playIntro();
      }
    } catch { /* Keep the page usable when storage is disabled. */ }
  }

  const video = document.querySelector('#demo video');
  const chapters = [...document.querySelectorAll('.chapters button')];
  let started = false;
  function playAt(time) {
    started = true;
    video.currentTime = time;
    video.play().catch(() => { /* Native controls remain available. */ });
  }
  for (const chapter of chapters) {
    chapter.addEventListener('click', () => {
      playAt(Number(chapter.dataset.time));
      if (video.getBoundingClientRect().bottom > innerHeight) {
        video.scrollIntoView({block:'center'});
      }
    });
  }
  video.addEventListener('play', () => { started = true; });
  video.addEventListener('timeupdate', () => {
    chapters.forEach((chapter, i) => {
      const inChapter = video.currentTime >= Number(chapter.dataset.time) &&
        (!chapters[i+1] || video.currentTime < Number(chapters[i+1].dataset.time));
      chapter.setAttribute('aria-current', String(inChapter));
    });
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) { finish(); video.pause(); }
  });
  if (!('IntersectionObserver' in window)) return;
  const playback = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= .65 && !started && !reduce.matches &&
        !navigator.connection?.saveData && !document.hidden && !document.querySelector('dialog[open]')) {
      playAt(0);
    } else if (!entry.isIntersecting && !document.fullscreenElement) {
      video.pause();
    }
  }, {threshold:[0,.65]});
  playback.observe(video);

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
