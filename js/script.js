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
    'white_rum_5b.html',
    'white_rum_6a.html',
    'white_rum_6.html',
    'white_rum_7.html',
    'white_rum_8.html',
    'white_rum_9.html',
    'white_rum_10.html',
    'ice_1.html',
    'ice_2.html',
    'ice_3.html',
    'ice_4.html',
    'ice_5.html',
    'ice_6.html',
    'ice_7.html',
    'ice_8.html',
    'ice_9.html',
    'ice_10.html',
    'ice_11.html',
    'ice_12.html',
    'ice_13.html',
    'ice_14.html',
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
    'path_profiles_11.html',
    'path_profiles_12.html',
    'coconut_1.html',
    'coconut_2.html',
    'coconut_3.html',
    'coconut_4.html',
    'coconut_5.html',
    'coconut_6.html',
    'coconut_7.html',
    'coconut_8.html',
    'coconut_9.html',
    'coconut_10.html',
    'coconut_11.html',
    'coconut_12.html',
    'coconut_13.html',
    'coconut_14.html',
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

  // back cover: shown when the reader turns the last page (content in <template id="back-cover-template">)
  function createBackCover() {
    const face = document.createElement('div');
    face.className = 'face face--back face--blank face--back-cover';
    face.id = 'back-cover';
    face.setAttribute('role', 'button');
    face.tabIndex = 0;
    face.setAttribute('aria-label', 'Open the book again');
    const template = document.getElementById('back-cover-template');
    if (template) face.appendChild(template.content.cloneNode(true));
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
        leaf.appendChild(createBackCover());
      }

      book.appendChild(leaf);
    }

    // the last page has its own back: add one more leaf, so the book can still close on its back cover
    if (!book.querySelector('.face--back-cover')) {
      const leaf = document.createElement('div');
      leaf.className = 'leaf';
      leaf.style.setProperty('--k', String(book.querySelectorAll('.leaf').length));
      const blank = document.createElement('div');
      blank.className = 'face face--front face--blank';
      leaf.appendChild(blank);
      leaf.appendChild(createBackCover());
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

  // ---------- Keep every page on its page ----------
  // A real book page does not scroll: when the text of a page is too long for the
  // window size, its font is reduced step by step until everything fits.
  const MIN_PAGE_SCALE = 0.7;
  function fitPages() {
    document.querySelectorAll('.page-content').forEach((page) => {
      page.style.fontSize = '';
      let scale = 1;
      while (page.scrollHeight > page.clientHeight + 1 && scale > MIN_PAGE_SCALE) {
        scale -= 0.03;
        page.style.fontSize = scale.toFixed(2) + 'em';
      }
    });
  }
  function setupPageFit() {
    fitPages();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPages);
    window.addEventListener('load', fitPages);
    let timer;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(fitPages, 150);
    });
  }

  async function initialize() {
    setupWelcomeDialog();

    let pages;
    try {
      pages = await Promise.all(pageFiles.map(loadPage));
      buildBook(pages);
      setupPageFit();
    } catch (error) {
      showLoadError(error);
      return;
    }

    // ---------- Quizzes (Part 5): guess, then reveal the answer ----------
    document.addEventListener('click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('[data-quiz-option]') : null;
      if (!button || button.disabled) return;
      const quiz = button.closest('[data-quiz]');
      const result = quiz.querySelector('[data-quiz-result]');
      quiz.querySelector('[data-quiz-feedback]').textContent = button.hasAttribute('data-correct') ? 'Correct!' : 'Not quite.';
      result.hidden = false;
      quiz.querySelectorAll('[data-quiz-option]').forEach((option) => { option.disabled = true; });
      fitPages();
    });

    // ---------- Time coach (Part 5): one advice per situation ----------
    const COACH = {
      early: 'Keep going: at the 2nd or 3rd click, going back does not raise your chance of finishing and costs about 10% more time.',
      late: 'Go back: from the 4th click on, going back goes with about 6 more points of success. It costs about 40 s, the time of 2 clicks.',
      stuck: 'Move on: games played much slower than usual are finished only 30% of the time, against 84% much faster than usual.',
      faster: 'Work on your pace first: slowness explains 61% of the gap to a very good player (on a log scale), extra clicks 39%.'
    };
    document.querySelectorAll('[data-coach]').forEach((coach) => {
      const text = coach.querySelector('[data-coach-text]');
      coach.querySelectorAll('[data-coach-option]').forEach((button) => {
        button.addEventListener('click', () => {
          coach.querySelectorAll('[data-coach-option]').forEach((other) => other.classList.toggle('is-selected', other === button));
          text.textContent = COACH[button.dataset.coachOption];
        });
      });
    });

    // ---------- Closing tune (last page): a short melody played by the browser ----------
    let tune = null;
    function playTune(button) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass();
      const notes = [523.25, 659.25, 783.99, 880, 783.99, 659.25, 698.46, 880, 1046.5, 987.77, 880, 783.99,
        659.25, 783.99, 880, 1046.5];
      const beat = 0.22;
      notes.forEach((frequency, index) => {
        const start = context.currentTime + 0.05 + index * beat;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + beat * 1.6);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + beat * 1.7);
      });
      tune = context;
      button.textContent = '■ Stop the tune';
      button.setAttribute('aria-pressed', 'true');
      setTimeout(() => { if (tune === context) stopTune(button); }, (notes.length * beat + 0.6) * 1000);
    }
    function stopTune(button) {
      if (tune) tune.close();
      tune = null;
      button.textContent = '♪ Play the closing tune';
      button.setAttribute('aria-pressed', 'false');
    }
    document.querySelectorAll('[data-music]').forEach((button) => {
      button.addEventListener('click', () => (tune ? stopTune(button) : playTune(button)));
    });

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
          graph.setAttribute('aria-label', 'Enlarge graph: ' + button.dataset.alt);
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

    // ---------- Hub explorers (Part 3): buttons switch graph + text ----------
    document.querySelectorAll('[data-view-explorer]').forEach((explorer) => {
      const buttons = Array.from(explorer.querySelectorAll('[data-view-select]'));
      const panels = Array.from(explorer.querySelectorAll('[data-view-panel]'));

      buttons.forEach((button) => {
        button.addEventListener('click', () => {
          const view = button.dataset.viewSelect;
          if (!panels.some((panel) => panel.dataset.viewPanel === view)) {
            throw new Error('The view selector has no matching graph or text.');
          }
          panels.forEach((panel) => {
            panel.hidden = panel.dataset.viewPanel !== view;
          });
          buttons.forEach((option) => {
            option.setAttribute('aria-pressed', String(option === button));
          });
          fitPages();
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
    const CLOSED_BACK = leaves.length; // every leaf turned: the book is closed on its back cover
    const IDS = [''];
    for (let spreadIndex = 1; spreadIndex <= MAX; spreadIndex += 1) {
      const pageIndex = spreadIndex === 1 ? 1 : spreadIndex * 2 - 2;
      IDS[spreadIndex] = pages[pageIndex] ? pages[pageIndex].dataset.pageId || pages[pageIndex].id : '';
    }
    IDS[CLOSED_BACK] = 'back-cover';
    const backCover = document.getElementById('back-cover');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const STAGGER = reduceMotion ? 0 : 130;

    let spread = 0;

    // ---------- Cocktail glass: one ingredient per chapter ----------
    // Each chapter starts on the page with this id and lasts until the next chapter
    // starts. Its ingredient fills up spread after spread. Edit this list to change
    // which chapter gives which ingredient (the key becomes the CSS variable --lvl-<key>).
    const GLASS_CHAPTERS = [
      { id: 'training',      key: 'rum',       step: 'White rum',  topic: 'Practice' },
      { id: 'caution',       key: 'ice',       step: 'Ice',        topic: 'Categories' },
      { id: 'hubs',          key: 'pineapple', step: 'Pineapple',  topic: 'Hubs' },
      { id: 'path-profiles', key: 'coconut',   step: 'Coconut',    topic: 'Paths' },
      { id: 'timing',        key: 'cherry',    step: 'Cherry',     topic: 'Time' },
      { id: 'recipe',        key: 'final',     step: 'Cheers!',    topic: 'The recipe' }
    ];
    const glass = document.getElementById('glass');
    const glassStep = document.getElementById('glass-step');
    const glassName = document.getElementById('glass-name');
    const glassDots = Array.from(glass.querySelectorAll('.glass__dots li'));
    // click the glass to shake it (the class is removed when the animation ends, so it can replay)
    // the shaker only works on the last chapter: shaking mixes the layers into the final cocktail
    const shakeGlass = () => {
      if (!glass.classList.contains('is-final')) return;
      glass.classList.remove('is-shaking');
      void glass.offsetWidth;
      glass.classList.add('is-shaking');
      setTimeout(() => glass.classList.add('is-mixed'), 450);
    };
    glass.querySelector('.glass__svg').addEventListener('click', shakeGlass);
    glass.querySelector('[data-shake]').addEventListener('click', shakeGlass);
    glass.addEventListener('animationend', (event) => {
      if (event.animationName === 'glass-shaker') glass.classList.remove('is-shaking');
    });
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
        let level = Math.max(0, Math.min(1, (spread - chapter.start + 1) / length));
        if (chapter.key === 'final' && level > 0) level = 1;
        glass.style.setProperty('--lvl-' + chapter.key, level.toFixed(3).replace(/\.?0+$/, '') || '0');
        if (glassDots[index]) {
          glassDots[index].classList.toggle('is-done', level >= 1);
          glassDots[index].classList.toggle('is-current', level > 0 && level < 1);
        }
        if (level > 0) current = { chapter, index };
      });
      const finalLevel = parseFloat(glass.style.getPropertyValue('--lvl-final')) || 0;
      glass.classList.toggle('is-final', finalLevel > 0);
      if (finalLevel === 0) glass.classList.remove('is-mixed');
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
      progressBar.style.width = ((Math.min(spread, MAX) / MAX) * 100).toFixed(1) + '%';
      prevBtn.disabled = spread === 0;
      nextBtn.disabled = spread === CLOSED_BACK;
      try {
        const hash = spread === 0 ? window.location.pathname + window.location.search : '#' + IDS[spread];
        window.history.replaceState(null, '', hash);
      } catch (error) { /* ignore (e.g. restricted contexts) */ }
      updateInert();
      updateGlass();
    }

    function setSpread(target, instant) {
      target = Math.max(0, Math.min(CLOSED_BACK, target));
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
      book.classList.toggle('is-open', target > 0 && target < CLOSED_BACK);
      book.classList.toggle('is-back', target === CLOSED_BACK);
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
      if (backCover) backCover.addEventListener('click', () => setSpread(MAX));

      document.addEventListener('click', (event) => {
        const target = event.target.closest('[data-spread]');
        if (!target || !target.matches('a[href^="#"]')) return;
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
        } else if (event.target === backCover && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          setSpread(MAX);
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

// ==========================================================
// Player experience — interactive chapter
// ==========================================================

(function () {
  "use strict";

  // ---------- Prediction quiz ----------

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-player-option]");
    if (!button) return;

    const quiz = button.closest(".player-guess");
    if (!quiz) return;

    const page = quiz.closest(".page-content");
    const result = quiz.querySelector("[data-player-result]");
    const feedback = quiz.querySelector("[data-player-feedback]");

    // Record the selected prediction.
    feedback.textContent =
      `Your prediction: ${button.textContent.trim()}.`;

    // Hide the question and answer options.
    quiz.querySelector(".guess-question").hidden = true;
    quiz.querySelector(".guess-options").hidden = true;

    // Display the prediction feedback.
    result.hidden = false;

    // Reveal the analysis on the left page.
    page.querySelectorAll("[data-player-reveal]").forEach((element) => {
      element.hidden = false;
    });

    // Reveal the completion analysis on the right page.
    const completionPage = document.querySelector(
      '[data-page-id="player-completion"]'
    );

    if (completionPage) {
      completionPage.hidden = false;
    }
  });


  // ---------- Cohort selectors ----------

  const playerCohortContent = {
    "player-completion": {
      all: {
        src: "data/players/figure_1.4.png",
        alt: "Completion rates for all player identifiers.",
        caption:
          "Completion rates across the first 30 recorded games. " +
          "Fewer identifiers contribute to later attempts.",
        finding:
          "Completion increases from 57.7% to 69.3% over " +
          "the first five attempts. But could this improvement " +
          "reflect who keeps playing rather than practice itself?"
      },

      fixed: {
        src: "data/players/figure_1.5.png",
        alt: "Completion rates for the fixed cohort of 178 identifiers.",
        caption:
          "The same 178 identifiers are followed across all 30 attempts, " +
          "keeping the cohort composition constant.",
        finding:
          "Even within the fixed cohort, completion rises from " +
          "65.2% to 74.7% between the first two attempts. " +
          "However, no sustained improvement emerges afterwards."
      }
    },

    "player-efficiency": {
      all: {
        src: "data/players/figure_1.1.png",
        alt: "Mean and median excess clicks for all player identifiers.",
        caption:
          "Mean and median excess clicks across the first " +
          "30 recorded attempts, considering completed games only. " +
          "Fewer identifiers contribute to later attempts.",
        finding:
          "Mean excess clicks fluctuate around 3, " +
          "while the median remains close to 2. " +
          "There is no sustained decrease with experience."
      },

      fixed: {
        src: "data/players/figure_1.2.png",
        alt: "Mean and median excess clicks for the fixed cohort.",
        caption:
          "The same 178 frequent identifiers are followed across " +
          "their first 30 recorded attempts. " +
          "Excess clicks are measured only for completed games.",
        finding:
          "Even within the fixed cohort, mean excess clicks fluctuate " +
          "and the median remains close to 2. " +
          "There is no clear sustained decrease with experience."
      }
    }
  };

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-player-cohort]");
    if (!button) return;

    const page = button.closest(".page-content");
    if (!page) return;

    const pageKey = page.dataset.pageId || page.id;
    const cohort = button.dataset.playerCohort;

    const selection = playerCohortContent[pageKey]?.[cohort];
    if (!selection) return;

    const chart = page.querySelector(`#${pageKey}-chart`);
    const caption = page.querySelector(`#${pageKey}-caption`);
    const finding = page.querySelector(`#${pageKey}-finding`);

    if (!chart || !caption || !finding) return;

    // Update the selected cohort.
    page.querySelectorAll("[data-player-cohort]").forEach((option) => {
      option.setAttribute("aria-pressed", String(option === button));
    });

    // Update the graph and its associated content.
    chart.src = selection.src;
    chart.alt = selection.alt;
    chart.setAttribute("aria-label", `Enlarge graph: ${selection.alt}`);

    caption.textContent = selection.caption;
    finding.textContent = selection.finding;
  });


  // ---------- Interactive route simulator ----------

  function updatePlayerRoute(slider) {
    const demo = slider.closest(".player-route-demo");

    const clicks = Number(slider.value);
    const shortestDistance = 3;
    const excessClicks = clicks - shortestDistance;

    // Update the displayed values.
    demo.querySelector("#player-click-count").textContent = clicks;

    demo.querySelector("#player-excess-formula").textContent =
      `${clicks} − ${shortestDistance} = ${excessClicks}`;

    demo.querySelector("#player-excess-feedback").textContent =
      excessClicks === 0
        ? "Perfect! You found a shortest possible route."
        : `You used ${excessClicks} more ${
            excessClicks === 1 ? "click" : "clicks"
          } than necessary.`;

    // Update the slider progress.
    const progress =
      ((clicks - Number(slider.min)) /
        (Number(slider.max) - Number(slider.min))) * 100;

    slider.style.setProperty(
      "--player-slider-progress",
      `${progress}%`
    );

    // Build the route visualization.
    const width = 320;
    const padding = 8;
    const y = 12;
    const step = (width - 2 * padding) / clicks;

    let lines = "";
    let points = "";

    for (let i = 0; i < clicks; i++) {
      const x1 = padding + i * step;
      const x2 = padding + (i + 1) * step;

      const color =
        i < shortestDistance ? "#0F766E" : "#E5484D";

      lines += `
        <line x1="${x1}" y1="${y}"
              x2="${x2}" y2="${y}"
              stroke="${color}"
              stroke-width="2.5"
              stroke-linecap="round"/>
      `;
    }

    for (let i = 0; i <= clicks; i++) {
      const x = padding + i * step;

      const color =
        i === 0
          ? "#0B3D3A"
          : i <= shortestDistance
            ? "#0F766E"
            : "#E5484D";

      points += `
        <circle cx="${x}" cy="${y}"
                r="4.5" fill="${color}"/>
      `;
    }

    demo.querySelector("#player-route-visual").innerHTML = `
      <svg viewBox="0 0 320 24"
           xmlns="http://www.w3.org/2000/svg"
           role="img"
           aria-label="${clicks} clicks, including ${excessClicks} excess clicks">
        ${lines}
        ${points}
      </svg>
    `;
  }

  // React to slider movements.
  document.addEventListener("input", (event) => {
    if (event.target.id === "player-click-slider") {
      updatePlayerRoute(event.target);
    }
  });

  // Initialize the simulator when the book pages are loaded.
  const playerRouteObserver = new MutationObserver(() => {
    const slider = document.getElementById("player-click-slider");

    if (slider) {
      playerRouteObserver.disconnect();
      updatePlayerRoute(slider);
    }
  });

  const initialPlayerSlider =
    document.getElementById("player-click-slider");

  if (initialPlayerSlider) {
    updatePlayerRoute(initialPlayerSlider);
  } else {
    playerRouteObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }


  // ---------- Individual learning prediction ----------

  document.addEventListener("input", (event) => {
    const slider = event.target;

    if (slider.id !== "player-slope-slider") return;

    const prediction = Number(slider.value);
    const page = slider.closest(".page-content");

    page.querySelector("#player-slope-prediction").textContent =
      `${prediction}%`;

    slider.style.setProperty(
      "--player-slider-progress",
      `${prediction}%`
    );
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("#player-slope-reveal");
    if (!button) return;

    const page = button.closest(".page-content");

    const prediction = Number(
      page.querySelector("#player-slope-slider").value
    );

    const observed = (82 / 178) * 100;
    const difference = Math.abs(prediction - observed);

    const results = page.querySelector("#player-slope-results");

    // Update the prediction summary.
    page.querySelector("#player-predicted-value").textContent =
      `${prediction}%`;

    page.querySelector("#player-prediction-feedback").textContent =
      `You were ${difference.toFixed(1)} percentage points away from the observed result!`;

    // Hide the prediction and illustrative slopes.
    page.querySelector(".player-slope-comparison").hidden = true;
    page.querySelector(".player-slope-guess").hidden = true;

    // Reveal the actual results.
    results.hidden = false;
  });


  // ---------- Game difficulty prediction ----------

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-difficulty-option]");
    if (!button) return;

    const quiz = button.closest(".player-difficulty-guess");
    if (!quiz) return;

    const prediction = button.textContent.trim();
    const feedback = quiz.querySelector(".player-difficulty-feedback");

    // Record the selected prediction.
    quiz.querySelector("#player-difficulty-prediction").textContent =
      `Your prediction: ${prediction}.`;

    // Hide the question and available answers.
    quiz.querySelectorAll(":scope > p").forEach((element) => {
      element.hidden = true;
    });

    quiz.querySelector(".player-difficulty-options").hidden = true;

    // Display the recorded prediction.
    feedback.hidden = false;

    // Reveal the results on the opposite page.
    const conclusionPage = document.querySelector(
      '[data-page-id="player-conclusion"]'
    );

    if (conclusionPage) {
      conclusionPage.hidden = false;
    }
  });

})();
// (test) slope quiz on the Part 1 page "Who actually improves?"
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-slope-option]');
  if (!button) return;
  const quiz = button.closest('.player-slope-quiz');
  const right = button.dataset.slopeOption === 'half';
  quiz.querySelectorAll('[data-slope-option]').forEach((b) => { b.disabled = true; });
  quiz.querySelector('[data-slope-feedback]').textContent = right ? 'Well guessed!' : 'Not quite.';
  quiz.querySelector('.player-slope-answer').hidden = false;
});
