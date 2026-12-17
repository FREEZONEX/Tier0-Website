import { defaultStoreDestination, detectAndroidStore, storeDestinations, storePages, tier0Intent, hasTier0 } from './android-brand.js?v=20261216-3';

(() => {
  const page = document.querySelector('.options');
  const downloadUrl = document.querySelector('link[rel="canonical"]').href;
  const dialog = document.querySelector('dialog');
  const modalContent = dialog.querySelector('.modal-content');
  const recommendation = document.getElementById('recommendation');
  const fallback = modalContent.querySelector('.fallback');

  const appleMobile = /iPhone|iPod|iPad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Samsung Internet may omit the Android token when it requests a desktop page.
  const android = !appleMobile && (/\bAndroid\b/i.test(navigator.userAgent) ||
    navigator.userAgentData?.platform === 'Android' ||
    (/\bSamsungBrowser\//i.test(navigator.userAgent) && /\bLinux\b/i.test(navigator.userAgent)));
  const mobile = matchMedia('(max-width: 700px)');
  const handset = android || appleMobile || !!navigator.userAgentData?.mobile;
  const isPhone = () => mobile.matches || handset;
  const desktopList = page.querySelector('.store-list');
  const list = desktopList.cloneNode(true);
  list.hidden = false;
  const storeVisit = page.querySelector('.store-visit');
  const storeCopy = page.querySelector('.store-copy');
  // Feishu's Android user agent can also include the generic WebView marker.
  const feishu = android && /Lark|Feishu/i.test(navigator.userAgent);
  const embedded = !appleMobile && !feishu && /MicroMessenger|wxwork|DingTalk|Lark|Feishu|\bQQ\/|\bwv\b/i.test(navigator.userAgent);

  const frame = page.querySelector('.code-frame');
  const scan = frame.querySelector('.scan-line');
  const defaultCode = frame.querySelector('.qr');
  const codes = new Map([[defaultCode.dataset.qrFamily, defaultCode]]);
  const caption = page.querySelector('.scan-caption');
  const choices = [...desktopList.querySelectorAll('button:enabled')];
  const params = new URLSearchParams(location.search);
  const requested = params.get('store');
  // QR links may specify a known store, never an arbitrary redirect URL.
  const preset = choices.find(row => row.dataset.family === requested);
  const openBrowser = document.getElementById('open-browser');
  const guideText = document.getElementById('guide-text');
  const defaultGuide = guideText.textContent;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected;
  const storeLink = family => storePages[family] || downloadUrl + '?store=' + family;

  // Use separate images: a slow response must never leave the previous
  // store's QR visible under a new name, even during rapid switches.
  function codeFor(row) {
    const { family, store } = row.dataset;
    if (!codes.has(family)) {
      const code = new Image(220, 220);
      code.className = 'qr';
      code.alt = store + '下载二维码';
      code.src = '/assets/android/qr-' + family + '.svg?v=20261217-1';
      codes.set(family, code);
    }
    return codes.get(family);
  }

  function selectChannel(row, animate = true) {
    if (row === selected) return;
    const previous = selected;
    selected = row;
    const { family, store } = row.dataset;
    const webUrl = storePages[family];
    desktopList.style.setProperty('--selection', choices.indexOf(row));
    desktopList.classList.add('has-selection');
    desktopList.classList.toggle('is-switching', !!previous);
    for (const choice of choices) {
      choice.setAttribute('aria-pressed', String(row === choice));
    }

    const qr = codeFor(row);
    if (!frame.contains(qr)) frame.querySelector('.qr').replaceWith(qr);
    storeVisit.hidden = !webUrl;
    if (storeCopy) storeCopy.hidden = !!webUrl;
    caption.hidden = false;
    if (webUrl) {
      storeVisit.href = webUrl;
      storeVisit.target = '_blank';
      storeVisit.setAttribute('aria-label', '前往' + store + '下载 Tier0');
      caption.textContent = (/^[a-z]/i.test(store) ? '扫码前往 ' : '扫码前往') + store;
    } else {
      storeVisit.removeAttribute('href');
      storeVisit.removeAttribute('target');
      storeVisit.removeAttribute('aria-label');
      caption.textContent = row.dataset.scanLabel || '请用手机扫码下载';
      if (storeCopy) storeCopy.setAttribute('aria-label', '复制' + store + '下载链接');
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

  for (const choice of choices) {
    choice.setAttribute('aria-controls', 'store-code');
    choice.addEventListener('click', () => selectChannel(choice));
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
  // Only the visible desktop selector defaults to the first store.
  // A phone still uses the QR parameter, its detected brand or the picker.
  selectChannel(preset || choices[0], false);
  if (!isPhone()) choices.forEach(codeFor);

  if (embedded) {
    page.querySelector('.browser-tip').hidden = false;
    page.classList.add('embedded');
  }

  modalContent.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const copyName = button.dataset.copy === 'name';
      const copyStore = !copyName && recommendation.contains(button);
      const copyValue = () => {
        if (copyName) return 'Tier0';
        if (copyStore && lastStore) {
          const family = lastStore.dataset.family;
          return android ? downloadUrl + '?store=' + family : storeLink(family);
        }
        return isPhone() && !preset ? downloadUrl : storeLink(selected.dataset.family);
      };
      const text = copyValue();
      fallback.hidden = true;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        if (text !== copyValue() || !button.getClientRects().length) return;
        fallback.hidden = false;
        const input = fallback.querySelector('input');
        input.value = text;
        input.focus();
        input.select();
      }
    });
  });

  page.classList.toggle('handset', handset);
  // The initial markup hides the desktop picker even before CSS loads.
  desktopList.hidden = handset;
  document.getElementById('store-code').hidden = handset;
  page.classList.add('enhanced');
  if (!dialog.showModal) {
    if (isPhone()) page.querySelector('.download-link').textContent = '请在手机应用商店中搜索 Tier0 并安装。';
    return;
  }
  const picker = document.getElementById('picker');
  const back = dialog.querySelector('.back');
  const titles = { 'browser-guide': '请在手机浏览器中打开', picker: '选择应用商店', help: '下载帮助' };
  const visit = document.getElementById('visit-store');
  const visitHelp = document.getElementById('visit-help');
  let lastStore;
  let canPrompt = performance.getEntriesByType('navigation')[0]?.type !== 'back_forward';

  // WebViews do not report whether an external app opened. Only offer help
  // if the visitor is still here after tapping, and has not changed views.
  let launchTimer;
  function stopWaiting() {
    clearTimeout(launchTimer);
    launchTimer = undefined;
  }

  function feishuGuide(destination, family) {
    const name = /^[a-z]/i.test(destination) ? ' ' + destination : destination;
    browserPrompt(family, '如果没有打开' + name + '，请点「在浏览器中打开」继续。');
  }

  function browserPrompt(family, text = defaultGuide) {
    const url = new URL(downloadUrl);
    if (family) url.searchParams.set('store', family);
    openBrowser.href = 'intent://' + url.host + url.pathname + url.search +
      '#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end';
    guideText.textContent = text;
    show('browser-guide');
  }

  openBrowser.addEventListener('click', () => {
    stopWaiting();
    launchTimer = setTimeout(() => {
      launchTimer = undefined;
      if (document.hidden || !dialog.open) return;
      guideText.textContent = '如果没有跳转，请点右上角的「···」，选择「在浏览器中打开」。';
    }, 2200);
  });

  function watchLaunch(event) {
    stopWaiting();
    const link = event.currentTarget;
    const destination = link === visit ? lastStore.dataset.store
      : link.id === 'default-market' ? '应用商店' : 'Tier0';
    const family = link === visit ? lastStore.dataset.family : preset?.dataset.family;
    // Allow more time for the Xiaomi HTTPS listing on slow connections.
    launchTimer = setTimeout(() => {
      if (!document.hidden) feishuGuide(destination, family);
    }, link.protocol === 'https:' ? 4500 : 2200);
  }

  const toast = document.getElementById('launch-toast');
  const storeToast = document.getElementById('store-toast');
  let toastTimer;
  function showToast(target, message) {
    clearToast();
    target.textContent = message;
    toastTimer = setTimeout(clearToast, 3200);
  }

  function clearToast() {
    clearTimeout(toastTimer);
    toast.textContent = '';
    storeToast.textContent = '';
  }

  storeCopy?.addEventListener('click', async () => {
    const text = storeLink(selected.dataset.family);
    try {
      await navigator.clipboard.writeText(text);
      showToast(toast, '已复制链接');
    } catch {
      showToast(toast, '未复制，请用手机扫码');
    }
  });

  function onOpenApp() {
    if (dialog.open) dialog.close();
    clearToast();
    toastTimer = setTimeout(() => {
      if (document.hidden || dialog.open) return;
      showToast(toast, '未打开？请重试或选择应用商店。');
    }, 2200);
  }

  function show(view) {
    clearToast();
    stopWaiting();
    canPrompt = false;
    if (view === 'picker' && !isPhone()) {
      dialog.close();
      (selected || choices[0]).focus();
      return;
    }
    fallback.hidden = true;
    dialog.classList.toggle('store-drawer', view === 'picker');
    dialog.querySelectorAll('section').forEach(section => section.hidden = section.id !== view);
    back.hidden = view !== 'recommendation';
    const title = dialog.querySelector('h2');
    dialog.removeAttribute('aria-describedby');
    if (view === 'installed') {
      dialog.setAttribute('aria-describedby', 'installed-description');
      const icon = document.createElement('span');
      icon.className = 'mark tier0-icon';
      icon.setAttribute('aria-hidden', 'true');
      title.replaceChildren(icon, '打开 Tier0？');
    } else if (view === 'recommendation') {
      dialog.setAttribute('aria-describedby', 'store-description');
      const store = lastStore;
      const { family } = store.dataset;
      title.replaceChildren(store.querySelector('.mark').cloneNode(true), store.dataset.store);
      visitHelp.hidden = true;
      const name = store.dataset.store;
      const webUrl = storePages[family];
      const shareOnly = (android && embedded) || (!android && !webUrl);
      const description = document.getElementById('store-description');
      if (shareOnly) {
        description.textContent = android
          ? '请复制链接，粘贴到手机浏览器的地址栏打开，再前往' + name + '安装 Tier0。'
          : '请将链接发到安卓手机，用手机浏览器打开，再前往' + name + '安装 Tier0。';
        visit.removeAttribute('href');
      } else {
        // A different manufacturer's store app may not exist on this phone.
        const useWeb = webUrl && (!android || deviceFamily !== family);
        const label = (/^[a-z]/i.test(name) ? ' ' : '') + name;
        description.textContent = android && useWeb
          ? '将在浏览器中打开' + label + '的 Tier0 详情页。'
          : android
          ? '在' + label + '中查看 Tier0。'
          : '可查看' + name + '的 Tier0 详情页。请在安卓手机上安装。';
        visit.href = useWeb ? webUrl : storeDestinations[family];
        visit.textContent = android ? '前往应用商店' : '查看商店网页';
        visit.setAttribute('aria-label', android ? '前往应用商店（' + name + '）查看 Tier0' : '查看商店网页（' + name + '）');
      }
      document.getElementById('search-in-store').textContent = '如果没有跳转，请在' + name + '中搜索下方名称。';
      document.getElementById('share-store').hidden = !shareOnly;
      visit.hidden = shareOnly;
    } else {
      title.textContent = titles[view];
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    const target = view === 'picker' && lastStore ? lastStore : title;
    target.focus({ preventScroll: true });
    if (target === lastStore) target.scrollIntoView({ block: 'nearest' });
  }

  const pickerDescription = document.getElementById('picker-description');
  pickerDescription.hidden = embedded;
  if (appleMobile) pickerDescription.textContent = '以下是安卓客户端下载方式，请在安卓手机上安装。';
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
    clearToast();
    if (dialog.open && (launchTimer || !recommendation.hidden)) dialog.close();
    stopWaiting();
  });

  function recommend(family) {
    if (dialog.open || !isPhone()) return;
    const store = family && list.querySelector(`[data-family="${family}"]:enabled`);
    if (!store) return show('picker');
    lastStore = store;
    show('recommendation');
  }

  const nativeOnlyMessage = family => family === 'oppo'
    ? '非 OPPO 手机无法跳转，请使用 OPPO 手机打开。'
    : '非荣耀手机无法跳转，请使用荣耀手机打开。';

  visit.addEventListener('click', event => {
    if (!android) return;
    const { family, store } = lastStore.dataset;
    if (!storePages[family] && deviceFamily && deviceFamily !== family) {
      event.preventDefault();
      event.stopImmediatePropagation();
      stopWaiting();
      showToast(storeToast, nativeOnlyMessage(family));
      return;
    }
    if (feishu) return;
    stopWaiting();
    clearToast();
    // A tap is not a failure. Only offer manual search if we are still here.
    const delay = visit.protocol === 'https:' ? 3500 : (!storePages[family] && !deviceFamily ? 800 : 1800);
    launchTimer = setTimeout(() => {
      launchTimer = undefined;
      if (document.hidden || !dialog.open || recommendation.hidden) return;
      if (!storePages[family]) {
        showToast(storeToast, deviceFamily === family
          ? '未打开？请在' + (family === 'oppo' ? ' ' : '') + store + '搜索 Tier0。'
          : nativeOnlyMessage(family));
        return;
      }
      visitHelp.hidden = false;
      visitHelp.scrollIntoView({ block: 'nearest' });
    }, delay);
  });

  document.querySelectorAll('[data-open]').forEach(button => {
    if (button !== back) button.hidden = false;
    button.addEventListener('click', () => show(button.dataset.open));
  });
  // Restrict drag-to-dismiss to the handle so the store list can scroll normally.
  const handle = dialog.querySelector('.drawer-handle');
  let dragStart;
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    handle.setPointerCapture(event.pointerId);
    dragStart = event.clientY;
  });
  handle.addEventListener('pointermove', event => {
    if (dragStart == null || !event.isPrimary || reduceMotion.matches) return;
    dialog.style.translate = '0 ' + Math.max(0, event.clientY - dragStart) + 'px';
  });
  handle.addEventListener('pointerup', event => {
    if (event.isPrimary && dragStart != null && event.clientY - dragStart > 60) dialog.close();
  });
  handle.addEventListener('lostpointercapture', () => {
    dragStart = null;
    dialog.style.removeProperty('translate');
  });
  for (const button of dialog.querySelectorAll('.close, .cancel')) {
    button.addEventListener('click', () => dialog.close());
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    stopWaiting();
    if (storeToast.textContent) clearToast();
    lastStore = null;
  });
  mobile.addEventListener('change', () => {
    if (!isPhone() && dialog.open) dialog.close();
  });

  const openApp = document.getElementById('open-tier0');
  const canLaunch = android && !embedded;
  let deviceFamily;
  const model = canLaunch ? detectAndroidStore(navigator).catch(() => null) : null;
  model?.then(family => { deviceFamily = family; });
  if (canLaunch) {
    const intent = tier0Intent(location.href, preset?.dataset.family);
    const confirmOpen = document.getElementById('confirm-open');
    openApp.href = confirmOpen.href = intent;
    const defaultMarket = document.getElementById('default-market');
    defaultMarket.href = defaultStoreDestination;
    defaultMarket.hidden = false;
    if (feishu) {
      for (const link of [openApp, confirmOpen, visit, defaultMarket]) {
        link.addEventListener('click', watchLaunch);
      }
    } else {
      confirmOpen.addEventListener('click', onOpenApp);
      openApp.addEventListener('click', onOpenApp);
    }
  }

  async function within(promise, limit, fallback) {
    let timer;
    const timeout = new Promise(resolve => { timer = setTimeout(resolve, limit, fallback); });
    try {
      return await Promise.race([promise, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  // Installation controls the page actions. Model and QR hints only choose a store.
  // Recheck on return from the app or store without replaying the entry dialog.
  let checkId = 0;
  let firstVisit = true;
  async function refreshActions() {
    if (document.hidden) {
      clearToast();
      if (dialog.open && (launchTimer || (!recommendation.hidden && !visitHelp.hidden))) dialog.close();
      stopWaiting();
      return;
    }
    const current = ++checkId;
    const entry = firstVisit && canPrompt;
    firstVisit = false;
    if (!canLaunch) {
      if (!entry || !isPhone()) return;
      if (appleMobile) return show('picker');
      if (android && embedded) browserPrompt(preset?.dataset.family);
      return;
    }

    // A previous positive result may be stale after leaving to uninstall.
    if (!entry) {
      openApp.hidden = true;
      if (dialog.open && !document.getElementById('installed').hidden) dialog.close();
    }
    const launchFailed = entry && params.get('download') === '1';
    if (feishu && launchFailed) return feishuGuide('Tier0', preset?.dataset.family);
    const verified = !launchFailed && await within(hasTier0(navigator), 1200, false);
    if (current !== checkId || document.hidden) return;
    openApp.hidden = !verified;
    if (!entry || !canPrompt || dialog.open) return;
    if (verified) return show('installed');

    const family = await within(model, 1200, null);
    if (current === checkId && canPrompt && !document.hidden) {
      recommend(family);
    }
  }
  document.addEventListener('visibilitychange', refreshActions);
  window.addEventListener('pageshow', event => {
    if (event.persisted) refreshActions();
  });
  refreshActions();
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
