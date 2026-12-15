import { defaultStoreDestination, detectAndroidStore, storeDestinations, storePages } from './android-brand.js?v=20261215-4';

(() => {
  const page = document.querySelector('.options');
  const downloadUrl = document.querySelector('link[rel="canonical"]').href;
  const dialog = document.querySelector('dialog');
  const modalContent = dialog.querySelector('.modal-content');
  const recommendation = document.getElementById('recommendation');
  const link = recommendation.querySelector('.store-link input');
  let feedbackTimer;

  function clearFeedback() {
    modalContent.querySelector('.feedback').textContent = '';
    modalContent.querySelector('.fallback').hidden = true;
    const label = modalContent.querySelector('[data-original-label]');
    if (label) {
      label.textContent = label.dataset.originalLabel;
      delete label.dataset.originalLabel;
    }
  }

  const mobile = matchMedia('(max-width: 700px)');
  const handset = navigator.userAgentData?.mobile ||
    (/\bAndroid\b/i.test(navigator.userAgent) && /\bMobile\b/i.test(navigator.userAgent));
  const isPhone = () => mobile.matches || handset;
  const desktopList = page.querySelector('.store-list');
  const list = desktopList.cloneNode(true);
  const storeVisit = page.querySelector('.store-visit');
  const scanHint = page.querySelector('.scan-hint');
  const android = /\bAndroid\b/i.test(navigator.userAgent) || navigator.userAgentData?.platform === 'Android';
  const embedded = /MicroMessenger|wxwork|DingTalk|Lark|Feishu|\bQQ\//i.test(navigator.userAgent);

  const frame = page.querySelector('.code-frame');
  const scan = frame.querySelector('.scan-line');
  const defaultCode = frame.querySelector('.qr');
  const codes = new Map();
  const caption = page.querySelector('.scan-caption');
  const choices = [...desktopList.querySelectorAll('button:enabled')];
  const requested = new URLSearchParams(location.search).get('store');
  // QR links may specify a known store, never an arbitrary redirect URL.
  const preset = choices.find(row => row.dataset.family === requested);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected;
  let activeUrl = downloadUrl;
  const storeLink = family => storePages[family] || downloadUrl + '?store=' + family;

  // Use separate images: a slow response must never leave the previous
  // store's QR visible under a new name, even during rapid switches.
  function codeFor(row) {
    if (!row) return defaultCode;
    const { family, store } = row.dataset;
    if (!codes.has(family)) {
      const code = new Image(220, 220);
      code.className = 'qr';
      code.alt = store + '下载二维码';
      const format = storePages[family] ? 'png' : 'svg';
      code.src = '/assets/android/qr-' + family + '.' + format + '?v=20261215-1';
      codes.set(family, code);
    }
    return codes.get(family);
  }

  function selectChannel(row, animate = true) {
    if (row === selected) return;
    const previous = selected;
    selected = row;
    const { family, store } = row?.dataset || {};
    // A desktop browser cannot launch the OPPO or HONOR Android store.
    const webUrl = storePages[family];
    const destination = webUrl || (android && !embedded && storeDestinations[family]);
    activeUrl = row ? storeLink(family) : downloadUrl;
    if (row) desktopList.style.setProperty('--selection', choices.indexOf(row));
    desktopList.classList.toggle('has-selection', !!row);
    desktopList.classList.toggle('is-switching', !!previous && !!row);
    for (const choice of choices) {
      choice.setAttribute('aria-pressed', String(row === choice));
    }

    const qr = codeFor(row);
    if (!frame.contains(qr)) frame.querySelector('.qr').replaceWith(qr);
    storeVisit.hidden = !destination;
    scanHint.hidden = !!destination;
    if (destination) {
      storeVisit.href = destination;
      storeVisit.target = webUrl ? '_blank' : '_self';
      storeVisit.setAttribute('aria-label', '前往' + store + '下载 Tier0');
      caption.textContent = (/^[a-z]/i.test(store) ? '扫码前往 ' : '扫码前往') + store;
    } else {
      storeVisit.removeAttribute('href');
      storeVisit.removeAttribute('aria-label');
      storeVisit.removeAttribute('target');
      caption.textContent = store ? '请用手机扫码下载' : '手机扫码下载';
      scanHint.textContent = store ? '扫码后点「前往下载」' : '或选择左侧应用商店';
    }

    if (animate && !reduceMotion.matches && qr.animate) {
      scan.getAnimations().forEach(animation => animation.cancel());
      scan.animate([
        { opacity: 0, transform: 'translateY(-42%)' },
        { opacity: 1, offset: .35 },
        { opacity: 0, transform: 'translateY(42%)' }
      ], { duration: 460, easing: 'ease-in-out' });
      const offset = choices.indexOf(row) > choices.indexOf(previous) ? 1 : -1;
      const timing = { duration: 280, easing: 'cubic-bezier(.2,.75,.2,1)' };
      for (const element of [qr, caption]) {
        element.getAnimations().forEach(animation => animation.cancel());
        element.animate([
          { opacity: 0, transform: 'translateY(' + offset * 8 + 'px)' },
          { opacity: 1, transform: 'none' }
        ], timing);
      }
    }
  }

  // No store is preselected on a general visit. Press the same store again
  // to return to the generic QR and let the phone choose its own store.
  for (const choice of choices) {
    choice.setAttribute('aria-controls', 'store-code');
    choice.setAttribute('aria-pressed', 'false');
    choice.addEventListener('click', () => selectChannel(selected === choice ? null : choice));
  }
  desktopList.addEventListener('keydown', event => {
    const index = choices.indexOf(event.target);
    const positions = {
      ArrowDown: index + 1, ArrowRight: index + 1, ArrowUp: index - 1,
      ArrowLeft: index - 1, Home: 0, End: choices.length - 1
    };
    if (!Number.isInteger(positions[event.key])) return;
    event.preventDefault();
    selectChannel(choices[(positions[event.key] + choices.length) % choices.length]);
    selected.focus();
  });
  selectChannel(preset || null, false);
  if (!isPhone()) choices.forEach(codeFor);

  if (embedded) {
    page.querySelector('.browser-tip').hidden = false;
    page.classList.add('embedded');
  }

  modalContent.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const copyName = button.dataset.copy === 'name';
      const copyStore = !copyName && recommendation.contains(button);
      const copyValue = () => copyName ? 'Tier0' : copyStore ? link.value : activeUrl;
      const text = copyValue();
      clearFeedback();
      clearTimeout(feedbackTimer);
      try {
        await navigator.clipboard.writeText(text);
        if (text !== copyValue() || !button.getClientRects().length) return;
        if (copyStore) {
          const label = button.querySelector('span');
          label.dataset.originalLabel ??= label.textContent;
          label.textContent = '已复制';
        } else {
          modalContent.querySelector('.feedback').textContent = copyName ? '已复制应用名称' : '已复制下载链接';
        }
        feedbackTimer = setTimeout(clearFeedback, 1800);
      } catch {
        if (text !== copyValue() || !button.getClientRects().length) return;
        if (copyStore) {
          link.focus();
          link.select();
          modalContent.querySelector('.feedback').textContent = '请长按上方链接复制';
          return;
        }
        const fallback = modalContent.querySelector('.fallback');
        fallback.hidden = false;
        const input = fallback.querySelector('input');
        input.value = text;
        input.focus();
        input.select();
      }
    });
  });

  if (!dialog.showModal) return;
  const picker = document.getElementById('picker');
  const back = dialog.querySelector('.back');
  const titles = { picker: '选择应用商店', help: '下载帮助' };
  const visit = document.getElementById('visit-store');
  link.addEventListener('click', () => link.select());
  let lastStore;
  let canPrompt = performance.getEntriesByType('navigation')[0]?.type !== 'back_forward';

  function show(view) {
    canPrompt = false;
    if (view === 'picker' && !isPhone()) {
      dialog.close();
      (selected || choices[0]).focus();
      return;
    }
    clearTimeout(feedbackTimer);
    clearFeedback();
    dialog.querySelectorAll('section').forEach(section => section.hidden = section.id !== view);
    back.hidden = view !== 'recommendation';
    const title = dialog.querySelector('h2');
    dialog.removeAttribute('aria-describedby');
    if (view === 'recommendation') {
      dialog.setAttribute('aria-describedby', embedded ? 'embedded-description' : 'store-description');
      const store = lastStore;
      const { family } = store.dataset;
      title.replaceChildren(store.querySelector('.mark').cloneNode(true), store.dataset.store);
      document.getElementById('visit-help').hidden = true;
      // For native schemes, preserve the choice across the handoff to the system browser.
      const destination = storeDestinations[family];
      link.value = embedded && !destination.startsWith('https:') ? downloadUrl + '?store=' + family : storeLink(family);
      link.scrollLeft = 0;
      if (!embedded) {
        visit.href = destination;
        visit.setAttribute('aria-label', '前往' + store.dataset.store + '下载 Tier0');
        const fallback = recommendation.querySelector('.web-fallback');
        fallback.hidden = !storePages[family] || storePages[family] === destination;
        if (fallback.hidden) fallback.removeAttribute('href');
        else fallback.href = storePages[family];
      }
    } else {
      title.textContent = titles[view];
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    const target = view === 'picker' && lastStore ? lastStore : title;
    target.focus({ preventScroll: true });
    if (target === lastStore) target.scrollIntoView({ block: 'nearest' });
  }

  visit.hidden = embedded;
  document.getElementById('store-description').hidden = embedded;
  document.getElementById('embedded-description').hidden = !embedded;
  document.getElementById('copy-browser-link').hidden = !embedded;
  recommendation.querySelector('.store-link button').hidden = embedded;
  document.getElementById('picker-description').hidden = embedded;
  const browserGuide = picker.querySelector('.picker-embedded');
  browserGuide.hidden = !embedded;
  browserGuide.after(list);
  for (const store of list.querySelectorAll('[data-store]')) {
    store.append(back.querySelector('svg').cloneNode(true));
    store.addEventListener('click', () => {
      lastStore = store;
      show('recommendation');
    });
  }

  // Auto-prompt only on a fresh visit. A late model response must never interrupt
  // a manual choice or reopen a dismissed dialog when the user returns.
  for (const event of ['pointerdown', 'keydown']) {
    window.addEventListener(event, () => { canPrompt = false; }, { once: true });
  }

  window.addEventListener('pagehide', () => {
    canPrompt = false;
    if (dialog.open && !recommendation.hidden) dialog.close();
  });

  function recommend(family) {
    if (!canPrompt || dialog.open || !isPhone()) return;
    const store = list.querySelector(`[data-family="${family}"]:enabled`);
    if (!store) {
      if (android && !embedded) {
        const defaultMarket = document.getElementById('default-market');
        defaultMarket.href = defaultStoreDestination;
        defaultMarket.hidden = false;
      }
      show('picker');
      return;
    }
    list.prepend(store);
    lastStore = store;
    show('recommendation');
  }

  visit.addEventListener('click', () => {
    // Leave the actual launch to the link. Provide search help after cancellation
    // or a blocked scheme without guessing whether the store opened.
    document.getElementById('visit-help').hidden = false;
  });

  document.querySelectorAll('[data-open]').forEach(button => {
    if (button !== back) button.hidden = false;
    button.addEventListener('click', () => show(button.dataset.open));
  });
  page.classList.toggle('handset', handset);
  page.classList.add('enhanced');
  for (const button of dialog.querySelectorAll('.close, .cancel')) {
    button.addEventListener('click', () => dialog.close());
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => { lastStore = null; });
  mobile.addEventListener('change', () => {
    if (!isPhone()) {
      if (dialog.open) dialog.close();
    } else if (!handset) promptOnEntry();
  });

  function promptOnEntry() {
    if (!canPrompt || !isPhone()) return;
    if (preset) recommend(preset.dataset.family);
    else {
      // Do not hold up the picker on a slow model hint or device table.
      const timeout = setTimeout(() => recommend(null), 650);
      detectAndroidStore(navigator).catch(() => null).then(family => {
        clearTimeout(timeout);
        recommend(family);
      });
    }
  }
  promptOnEntry();
})();

// The three cards are the controls. A tap on the front cycles it to the back.
(() => {
  const deck = document.querySelector('.deck');
  const cards = [...deck.querySelectorAll('.app-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = cards.findIndex(card => card.dataset.depth === '0');

  function select(index) {
    if (current === index) return;
    const from = cards.map(card => getComputedStyle(card).transform);
    const outgoing = cards[current];
    const incoming = cards[index];
    const forward = incoming.dataset.depth === '1';
    current = index;
    cards.forEach((card, i) => {
      card.getAnimations?.().filter(a => a.id === 'reorder').forEach(a => a.cancel());
      card.dataset.depth = (i - current + cards.length) % cards.length;
      card.setAttribute('aria-pressed', String(i === current));
    });
    if (reduced.matches || !deck.animate) return;

    // Separate the two changing faces before exchanging their stacking order.
    const to = cards.map(card => getComputedStyle(card).transform);
    const direction = forward ? 1 : -1;
    cards.forEach((card, i) => {
      const layer = card === outgoing ? 3 : card === incoming ? 2 : 1;
      const side = card === outgoing ? -direction : direction;
      const pass = layer === 1 ? 'scale(.78)' :
        'translateX(' + side * 43 + '%) rotate(' + side * 3 + 'deg) scale(.88) rotateY(24deg)';
      const destinationLayer = card === incoming ? 3 : card === outgoing ? 2 : 1;
      card.animate([
        { transform: from[i], zIndex: layer },
        { transform: pass, zIndex: layer, offset: .49 },
        { transform: pass, zIndex: destinationLayer, offset: .5 },
        { transform: to[i], zIndex: destinationLayer }
      ], { id: 'reorder', duration: 590, easing: 'cubic-bezier(.33,0,.15,1)' });
    });
  }

  let start;
  let dragged = false;
  cards.forEach((card, i) => {
    card.disabled = false;
    card.addEventListener('click', event => {
      if (dragged && event.detail) return;
      select(i === current ? (current + 1) % cards.length : i);
      if (!event.detail) cards[current].focus({ preventScroll: true });
    });
    card.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragged = false;
      start = event.clientX;
      card.setPointerCapture(event.pointerId);
    });
  });
  deck.addEventListener('pointercancel', () => { start = undefined; });
  deck.addEventListener('pointerup', event => {
    if (start === undefined || !event.isPrimary) return;
    const dx = event.clientX - start;
    start = undefined;
    dragged = Math.abs(dx) > 10;
    if (Math.abs(dx) > 32) select((current + (dx < 0 ? 1 : -1) + cards.length) % cards.length);
  });
  deck.addEventListener('keydown', event => {
    const next = (current + 1) % cards.length;
    const prev = (current + cards.length - 1) % cards.length;
    const keys = { ArrowRight: next, ArrowDown: next, ArrowLeft: prev, ArrowUp: prev, Home: 0, End: cards.length - 1 };
    if (!Number.isInteger(keys[event.key])) return;
    event.preventDefault();
    select(keys[event.key]);
    cards[current].focus({ preventScroll: true });
  });
})();

// Keep the static grid when the hero is off screen or behind a dialog.
import('./datalines-grid.js?v=20261215-1').then(({ mountDatalinesGrid }) => {
  const grid = document.getElementById('hero-bg');
  const dialog = document.querySelector('dialog');
  let visible = false;
  let stop;

  function syncMotion() {
    if (visible && !dialog.open) {
      stop ??= mountDatalinesGrid(grid, { cellSize: 50, maxLines: 6 });
    } else if (stop) {
      stop();
      stop = null;
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(grid);
  new MutationObserver(syncMotion).observe(dialog, { attributeFilter: ['open'] });
});
