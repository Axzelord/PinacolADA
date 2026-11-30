/* ==========================================================
   PiñacolADA Data Story: book behaviour
   - click the closed book to open it
   - turn pages with the arrows (← →), the side buttons,
     the table of contents or the header links
   - several pages turn one after the other when you jump far
   Charts go at the bottom of this file (see the chart ids in index.html).
   ========================================================== */

(function () {
  'use strict';

  // On small screens the CSS shows a plain stacked version: nothing to do here
  const compact = window.matchMedia('(max-width: 820px), (max-height: 520px)');
  compact.addEventListener('change', () => window.location.reload());

  const scene = document.getElementById('scene');
  const book = document.getElementById('book');
  const cover = document.getElementById('cover');
  const leaves = Array.from(book.querySelectorAll('.leaf'));
  const faces = Array.from(book.querySelectorAll('.face'));
  const links = Array.from(document.querySelectorAll('.navbar-nav .nav-link'));
  const navCollapse = document.getElementById('navbarNav');
  const progressBar = document.getElementById('nav-progress');
  const prevBtn = document.querySelector('.page-turn--prev');
  const nextBtn = document.querySelector('.page-turn--next');
  const hint = document.getElementById('scene-hint');

  // spread 0 = closed book, spread n = left page is the back of leaf n-1, right page is the front of leaf n
  const MAX = leaves.length - 1;
  const IDS = ['', 'menu', 'hubs', 'timing', 'training', 'backtracking', 'compass', 'recipe'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STAGGER = reduceMotion ? 0 : 130;   // ms between two pages that turn one after the other

  let spread = 0;

  function updateInert() {
    // only the pages in view can be clicked or reached with the keyboard
    const visible = new Set();
    if (spread === 0) {
      visible.add(leaves[0].querySelector('.face--front'));
    } else {
      visible.add(leaves[spread - 1].querySelector('.face--back'));
      if (leaves[spread]) visible.add(leaves[spread].querySelector('.face--front'));
    }
    faces.forEach((face) => {
      const isVisible = visible.has(face);
      face.inert = !isVisible;
      if (isVisible) face.removeAttribute('aria-hidden');
      else face.setAttribute('aria-hidden', 'true');
    });
  }

  function updateUI() {
    links.forEach((link) => link.classList.toggle('active', Number(link.dataset.spread) === spread));
    progressBar.style.width = ((spread / MAX) * 100).toFixed(1) + '%';
    prevBtn.disabled = spread === 0;
    nextBtn.disabled = spread === MAX;
    hint.textContent = spread === 0
      ? 'Click on the book to open it'
      : 'Use ← → or the side buttons to turn the pages';
    try {
      const hash = spread === 0 ? window.location.pathname + window.location.search : '#' + IDS[spread];
      window.history.replaceState(null, '', hash);
    } catch (e) { /* ignore (e.g. restricted contexts) */ }
    updateInert();
  }

  function setSpread(target, instant) {
    target = Math.max(0, Math.min(MAX, target));
    if (target === spread && !instant) return;

    const from = spread;
    const forward = target > from;

    if (instant) book.classList.add('no-anim');

    leaves.forEach((leaf, k) => {
      const shouldBeFlipped = k < target;
      if (shouldBeFlipped === leaf.classList.contains('is-flipped')) return;
      // pages turn one after the other, starting from the one next to the spine
      const order = forward ? k - from : from - 1 - k;
      leaf.style.transitionDelay = instant ? '0ms' : order * STAGGER + 'ms';
      leaf.classList.toggle('is-flipped', shouldBeFlipped);
    });

    // when closing, the book only moves back to the centre once the cover has started to close
    const closing = target === 0;
    book.style.transitionDelay = closing && !instant ? Math.max(from - 1, 0) * STAGGER + 'ms' : '0ms';
    book.classList.toggle('is-open', target > 0);
    scene.classList.toggle('is-open', target > 0);

    spread = target;
    updateUI();

    if (instant) {
      void book.offsetWidth;
      requestAnimationFrame(() => book.classList.remove('no-anim'));
    }
  }

  // Everything below only applies to the 3D book
  if (!compact.matches) {

    // Open the book by clicking the cover (or Enter / Space when it has the focus)
    cover.addEventListener('click', () => setSpread(1));

    // Header links, table of contents and recipe steps: jump to a spread
    document.addEventListener('click', (event) => {
      const target = event.target.closest('[data-spread]');
      if (!target) return;
      event.preventDefault();
      setSpread(Number(target.dataset.spread));
      if (navCollapse.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });

    // Side buttons
    document.querySelectorAll('[data-step]').forEach((button) => {
      button.addEventListener('click', () => setSpread(spread + Number(button.dataset.step)));
    });

    // Keyboard
    document.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const tag = (event.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (event.target === cover && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        setSpread(1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSpread(spread + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSpread(spread - 1);
      }
    });

    // Open directly on a page when the URL has a hash (e.g. index.html#timing)
    const initial = IDS.indexOf(window.location.hash.slice(1));
    if (initial > 0) setSpread(initial, true);
    else updateUI();
  }

  // ------------------------------------------------------
  // Charts: fill the containers from index.html, e.g.
  //   #chart-hubs  #chart-timing  #chart-training
  //   #chart-backtracking  #chart-compass  #chart-recipe
  // ------------------------------------------------------
})();
