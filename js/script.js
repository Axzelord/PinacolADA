/* ==========================================================
   PiñacolADA Data Story: book behaviour
   Page files are listed in reading order and loaded from pages/.
   ========================================================== */

(function () {
  'use strict';

  const pageFiles = [
    'foreword.html',
    'table_of_contents.html',
    'white_rum_1.html',
    'white_rum_2.html',
    'white_rum_3.html',
    'white_rum_4.html',
    'white_rum_5.html',
    'white_rum_6.html',
    'coconut_1.html',
    'coconut_2.html',
    'coconut_3.html',
    'coconut_4.html',
    'coconut_5.html',
    'coconut_6.html',
    'ice_1.html',
    'ice_2.html',
    'cherry_1.html',
    'cherry_2.html',
    'pineapple_1.html',
    'pineapple_2.html',
    'pineapple_3.html',
    'pineapple_4.html',
    'pineapple_5.html',
    'pineapple_6.html',
    'pineapple_7.html',
    'pineapple_8.html',
    'pineapple_9.html',
    'pineapple_10.html',
    'pineapple_11.html',
    'pineapple_12.html',
    'pineapple_13.html',
    'pineapple_14.html',
    'path_profiles_1.html',
    'path_profiles_2.html',
    'path_profiles_3.html',
    'path_profiles_4.html',
    'path_profiles_5.html',
    'path_profiles_6.html',
    'path_profiles_7.html',
    'path_profiles_8.html',
    'path_profiles_9.html',
    'path_profiles_10.html',
    'recipe_1.html',
    'recipe_2.html',
    'authors_1.html',
    'authors_2.html'
  ];

  async function loadPage(file) {
    const response = await fetch('pages/' + file);
    if (!response.ok) {
      throw new Error('Could not load pages/' + file + ' (HTTP ' + response.status + ').');
    }

    const document = new DOMParser().parseFromString(await response.text(), 'text/html');
    const content = document.body.firstElementChild;
    if (!content || document.body.children.length !== 1 || !content.classList.contains('page-content')) {
      throw new Error('pages/' + file + ' must contain one top-level <div class="page-content">.');
    }

    if (!content.id) content.id = file.replace(/\.html$/i, '');
    return content;
  }

  function createPageFace(content, pageIndex, side) {
    const face = document.createElement('div');
    face.classList.add('face', 'face--' + side);
    face.dataset.pageIndex = String(pageIndex);
    face.dataset.spread = String(Math.floor(pageIndex / 2) + 1);

    if (content.id) {
      face.id = content.id;
      content.dataset.pageId = content.id;
      content.removeAttribute('id');
    }

    if (pageIndex === 0) {
      face.classList.add('face--cover-back');
      const sheet = document.createElement('div');
      sheet.className = 'sheet';
      sheet.appendChild(content);
      face.appendChild(sheet);
    } else {
      face.appendChild(content);
    }

    if (pageIndex >= 2) {
      const number = document.createElement('span');
      number.className = 'page-number page-number--' + (side === 'front' ? 'right' : 'left');
      number.textContent = String(pageIndex);
      face.appendChild(number);
    }

    return face;
  }

  function buildBook(pages) {
    const book = document.getElementById('book');
    const coverLeaf = book.querySelector('.leaf');
    coverLeaf.appendChild(createPageFace(pages[0], 0, 'back'));

    for (let leafIndex = 1; leafIndex * 2 - 1 < pages.length; leafIndex += 1) {
      const leaf = document.createElement('div');
      leaf.className = 'leaf';
      leaf.style.setProperty('--k', String(leafIndex));

      const frontIndex = leafIndex * 2 - 1;
      leaf.appendChild(createPageFace(pages[frontIndex], frontIndex, 'front'));

      const backIndex = leafIndex * 2;
      if (backIndex < pages.length) {
        leaf.appendChild(createPageFace(pages[backIndex], backIndex, 'back'));
      } else {
        const blank = document.createElement('div');
        blank.className = 'face face--back face--blank';
        leaf.appendChild(blank);
      }

      book.appendChild(leaf);
    }

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      const target = document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)));
      if (!target || !target.dataset.spread) return;

      link.dataset.spread = target.dataset.spread;
      const pageNumber = link.querySelector('.toc-page');
      if (pageNumber) pageNumber.textContent = target.dataset.pageIndex;
    });
  }

  function showLoadError(error) {
    console.error(error);
    const scene = document.getElementById('scene');
    const message = document.createElement('p');
    message.className = 'page-load-error';
    message.setAttribute('role', 'alert');
    message.textContent = 'The book pages could not be loaded. Open this site through a local web server, then check the page list and files. ' + error.message;
    scene.appendChild(message);
  }

  function setupWelcomeDialog() {
    const dialog = document.getElementById('welcome-dialog');
    const parchment = dialog.querySelector('.welcome-parchment');
    const helpButton = document.getElementById('welcome-help');
    const closeButton = document.getElementById('welcome-close');
    const storageKey = 'pinacolada-welcome-seen';
    let hasSeenWelcome = false;

    try {
      hasSeenWelcome = window.localStorage.getItem(storageKey) === 'true';
    } catch (error) {
      console.warn('Could not read the welcome notice preference.', error);
    }

    function showDialog() {
      if (!dialog.open) dialog.showModal();
    }

    helpButton.addEventListener('click', showDialog);
    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const bounds = parchment.getBoundingClientRect();
      const clickedOutside = (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      );
      if (clickedOutside) dialog.close();
    });
    dialog.addEventListener('close', () => {
      try {
        window.localStorage.setItem(storageKey, 'true');
      } catch (error) {
        console.warn('Could not save the welcome notice preference.', error);
      }
    });

    if (!hasSeenWelcome) showDialog();
  }

  async function initialize() {
    setupWelcomeDialog();

    let pages;
    try {
      pages = await Promise.all(pageFiles.map(loadPage));
      buildBook(pages);
    } catch (error) {
      showLoadError(error);
      return;
    }

    document.querySelectorAll('[data-profile-explorer]').forEach((explorer) => {
      const graph = explorer.querySelector('[data-profile-graph]');
      const caption = explorer.querySelector('figcaption');
      const analyses = Array.from(explorer.querySelectorAll('[data-profile-analysis]'));

      explorer.querySelectorAll('[data-profile-select]').forEach((button) => {
        button.addEventListener('click', () => {
          const category = button.dataset.profileSelect;
          const analysis = analyses.find((panel) => panel.dataset.profileAnalysis === category);
          if (!graph || !caption || !analysis || !button.dataset.image || !button.dataset.alt || !button.dataset.caption) {
            throw new Error('The path-profile selector is missing its graph, caption, or analysis content.');
          }

          graph.src = button.dataset.image;
          graph.alt = button.dataset.alt;
          caption.textContent = button.dataset.caption;
          analyses.forEach((panel) => {
            panel.hidden = panel !== analysis;
          });
          explorer.querySelectorAll('[data-profile-select]').forEach((option) => {
            option.setAttribute('aria-pressed', String(option === button));
          });
        });
      });
    });

    // On small screens the CSS shows a plain stacked version.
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
    const graphDialog = document.getElementById('graph-dialog');
    const graphDialogImage = document.getElementById('graph-dialog-image');
    const graphDialogCaption = document.getElementById('graph-dialog-caption');

    function openGraph(image) {
      const figure = image.closest('.evidence-figure');
      const caption = figure.querySelector('figcaption');
      graphDialogImage.src = image.src;
      graphDialogImage.alt = image.alt;
      graphDialogCaption.textContent = caption ? caption.textContent : '';
      graphDialog.showModal();
    }

    graphDialog.addEventListener('click', (event) => {
      const bounds = graphDialog.getBoundingClientRect();
      const clickedOutside = event.target === graphDialog && (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      );
      if (clickedOutside) graphDialog.close();
    });

    document.querySelectorAll('.evidence-figure img').forEach((image) => {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-haspopup', 'dialog');
      image.setAttribute('aria-label', 'Enlarge graph: ' + image.alt);
    });

    document.addEventListener('click', (event) => {
      const image = event.target instanceof Element
        ? event.target.closest('.evidence-figure img')
        : null;
      if (image) openGraph(image);
    });

    document.addEventListener('keydown', (event) => {
      const image = event.target instanceof Element
        ? event.target.closest('.evidence-figure img')
        : null;
      if (image && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        openGraph(image);
      }
    });

    document.addEventListener('click', (event) => {
      const button = event.target instanceof Element
        ? event.target.closest('[data-guess-option]')
        : null;
      if (!button || button.disabled) return;

      const guess = button.closest('[data-guess]');
      if (!guess || guess.dataset.guessComplete === 'true') return;

      const result = guess.querySelector('[data-guess-result]');
      const feedback = result && result.querySelector('[data-guess-feedback]');
      const selected = button.dataset.guessOption;
      if (!result || !feedback || (selected !== 'earth' && selected !== 'united-states')) {
        throw new Error('The hub guess is missing a valid answer or result element.');
      }

      const reveals = Array.from(document.querySelectorAll('[data-guess-reveal]'))
        .filter((element) => element.dataset.guessReveal === guess.dataset.guess);
      if (reveals.length === 0) {
        throw new Error('The hub guess has no matching result content.');
      }

      feedback.textContent = selected === 'earth' ? 'Correct!' : 'Not quite.';
      result.hidden = false;
      guess.dataset.guessComplete = 'true';
      guess.querySelectorAll('[data-guess-option]').forEach((option) => {
        option.disabled = true;
      });
      reveals.forEach((element) => {
        element.hidden = false;
      });
      updateGlass();
    });

    // Spread 0 = closed book; each following spread reveals two pages.
    const MAX = leaves.length - 1;
    const IDS = [''];
    for (let spreadIndex = 1; spreadIndex <= MAX; spreadIndex += 1) {
      const pageIndex = spreadIndex === 1 ? 1 : spreadIndex * 2 - 2;
      IDS[spreadIndex] = pages[pageIndex] ? pages[pageIndex].dataset.pageId || pages[pageIndex].id : '';
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const STAGGER = reduceMotion ? 0 : 130;

    let spread = 0;

    // ---------- Cocktail glass: one ingredient per chapter ----------
    // Each chapter starts on the page with this id and lasts until the next chapter
    // starts. Its ingredient fills up spread after spread. Edit this list to change
    // which chapter gives which ingredient (the key becomes the CSS variable --lvl-<key>).
    const GLASS_CHAPTERS = [
      { id: 'training',      key: 'rum',       step: 'White rum',  topic: 'Practice' },
      { id: 'timing',        key: 'coconut',   step: 'Coconut',    topic: 'Time' },
      { id: 'caution',       key: 'ice',       step: 'Ice',        topic: 'Categories' },
      { id: 'hubs',          key: 'pineapple', step: 'Pineapple',  topic: 'Hubs' },
      { id: 'path-profiles', key: 'cherry',    step: 'Cherry',     topic: 'Paths' },
      { id: 'recipe',        key: 'final',     step: 'Cheers!',    topic: 'The recipe' }
    ];
    const glass = document.getElementById('glass');
    const glassStep = document.getElementById('glass-step');
    const glassName = document.getElementById('glass-name');
    const glassDots = Array.from(glass.querySelectorAll('.glass__dots li'));
    const glassChapters = GLASS_CHAPTERS
      .map((chapter) => {
        const target = document.getElementById(chapter.id);
        return target && target.dataset.spread ? Object.assign({ start: Number(target.dataset.spread) }, chapter) : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.start - b.start);
    glassChapters.forEach((chapter, index) => {
      const next = glassChapters[index + 1];
      chapter.end = next ? next.start - 1 : MAX;
    });

    function updateGlass() {
      let current = null;
      glassChapters.forEach((chapter, index) => {
        const length = Math.max(1, chapter.end - chapter.start + 1);
        const level = Math.max(0, Math.min(1, (spread - chapter.start + 1) / length));
        glass.style.setProperty('--lvl-' + chapter.key, level.toFixed(3).replace(/\.?0+$/, '') || '0');
        if (glassDots[index]) {
          glassDots[index].classList.toggle('is-done', level >= 1);
          glassDots[index].classList.toggle('is-current', level > 0 && level < 1);
        }
        if (level > 0) current = { chapter, index };
      });
      if (!current) {
        glassStep.textContent = 'Empty glass';
        glassName.textContent = 'Make a PiñacolADA';
      } else {
        glassStep.textContent = 'Ingredient ' + (current.index + 1) + ' of ' + glassChapters.length;
        glassName.textContent = current.chapter.step;
      }
      glass.classList.toggle('is-myth', Boolean(document.querySelector('.face:not([aria-hidden="true"]) .dose--myth:not([hidden])')));
      glass.classList.toggle('is-tip', Boolean(document.querySelector('.face:not([aria-hidden="true"]) .dose--takeaway')));
    }

    function updateInert() {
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
      try {
        const hash = spread === 0 ? window.location.pathname + window.location.search : '#' + IDS[spread];
        window.history.replaceState(null, '', hash);
      } catch (error) { /* ignore (e.g. restricted contexts) */ }
      updateInert();
      updateGlass();
    }

    function setSpread(target, instant) {
      target = Math.max(0, Math.min(MAX, target));
      if (target === spread && !instant) return;

      const from = spread;
      const forward = target > from;

      if (instant) book.classList.add('no-anim');

      leaves.forEach((leaf, index) => {
        const shouldBeFlipped = index < target;
        if (shouldBeFlipped === leaf.classList.contains('is-flipped')) return;
        const order = forward ? index - from : from - 1 - index;
        leaf.style.transitionDelay = instant ? '0ms' : order * STAGGER + 'ms';
        leaf.classList.toggle('is-flipped', shouldBeFlipped);
      });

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

    if (!compact.matches) {
      cover.addEventListener('click', () => setSpread(1));

      document.addEventListener('click', (event) => {
        const target = event.target.closest('[data-spread]');
        if (!target) return;
        event.preventDefault();
        setSpread(Number(target.dataset.spread));
        if (navCollapse.classList.contains('show') && window.bootstrap) {
          window.bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
        }
      });

      document.querySelectorAll('[data-step]').forEach((button) => {
        button.addEventListener('click', () => setSpread(spread + Number(button.dataset.step)));
      });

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

      const initial = IDS.indexOf(window.location.hash.slice(1));
      if (initial > 0) setSpread(initial, true);
      else updateUI();
    }
  }

  initialize();
})();