// Run with Playwright and Chrome, alongside the preview servers on ports 4178/4179.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const site = 'http://127.0.0.1:4178/download/android/';
const demo = 'http://127.0.0.1:4179/';
const pkg = 'io.freezonex.tier0';
const stores = {
  huawei: [
    'EVR-AN00',
    '华为应用市场',
    'appmarket://details?id=' + pkg,
    'https://appgallery.huawei.com/app/C119786755',
  ],
  xiaomi: [
    '23127PN0CC',
    '小米应用商店',
    'https://app.mi.com/details?id=' + pkg,
    'https://app.mi.com/details?id=' + pkg,
  ],
  oppo: ['PHY110', 'OPPO 软件商店', 'oppomarket://details?packagename=' + pkg],
  vivo: [
    'V2307A',
    'vivo 应用商店',
    'vivomarket://details?id=' + pkg,
    'https://h5coml.vivo.com.cn/h5coml/appdetail_h5/browser_v2/index.html?appId=5639315',
  ],
  honor: ['PGT-AN00', '荣耀应用市场', 'honormarket://details?id=' + pkg],
};
const errors = [],
  checks = [];
const out = process.env.SHOTS;
async function shot(p, name) {
  if (out) await p.screenshot({ path: out + '/' + name + '.png' });
}
const pass = (...row) => {
  checks.push(row);
  console.log('PASS', ...row);
};
async function page(browser, opt = {}) {
  const p = await browser.newPage({
    viewport: { width: 1040, height: 900 },
    reducedMotion: 'reduce',
    ...opt,
  });
  p.setDefaultTimeout(6500);
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', (r) =>
    r.request().url().startsWith('http://127.0.0.1:') ? r.continue() : r.abort(),
  );
  return p;
}
async function fit(p) {
  const size = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
  assert(size[1] <= size[0], JSON.stringify(size));
}
async function interactive(b) {
  const p = await page(b);
  const app = p.frameLocator('iframe'),
    l = (s) => app.locator(s);
  await p.goto(demo);
  async function setup(model, state, env = '', source = '') {
    const loaded = p.waitForEvent(
      'framenavigated',
      (f) => f.parentFrame() === p.mainFrame() && f.url().startsWith(demo + 'download/android/'),
    );
    await p.evaluate(
      (opts) => {
        for (const key in opts) document.getElementById(key).value = opts[key];
        document.querySelector('form').requestSubmit();
      },
      { model, state, env, source },
    );
    await loaded;
    await l('.enhanced').waitFor({ state: 'attached' });
  }
  const click = async (s) => l(s).click(),
    wait = async (s) => l(s).waitFor({ state: 'visible' });
  const result = async (s) => p.getByText(s, { exact: true }).first().waitFor();
  async function actions(verified) {
    assert.equal(await l('#page-heading').innerText(), '下载 Tier0 客户端');
    assert.equal(await l('#open-tier0').isVisible(), verified);
    assert.equal(await l('#download-tier0').innerText(), '选择应用商店');
    assert.equal(await l('#download-tier0').evaluate(el => getComputedStyle(el).backgroundColor),
      verified ? 'rgb(255, 255, 255)' : 'rgb(178, 237, 29)');
  }
  async function confirm(f, web = false) {
    await wait('#recommendation');
    assert(!await l('#installed').isVisible());
    assert.equal(await l('.store-link').count(), 0);
    assert.equal(await l('#visit-store').innerText(), '前往应用商店');
    assert((await l('#store-description').innerText()).includes(stores[f][1] + (web ? '的 Tier0 详情页' : '中查看 Tier0')));
    assert.equal(await l('h2#dialog-title').innerText(), stores[f][1]);
    assert.equal(await l('#visit-store').getAttribute('href'), stores[f][web ? 3 : 2]);
    const d = await l('dialog').boundingBox(),
      v = await p.locator('iframe').boundingBox();
    assert(Math.abs(d.y + d.height / 2 - v.y - v.height / 2) < 2);
  }
  for (const [f, [model, name, target]] of Object.entries(stores)) {
    await setup(model, 'installed', '', '');
    await wait('#installed');
    assert.equal(await l('#confirm-open').innerText(), '打开 Tier0');
    assert.match(await l('#installed-description').innerText(), /这台手机已安装 Tier0/);
    assert(!(await l('#recommendation').isVisible()));
    assert(!(await p.isVisible('section')));
    assert.equal(await p.innerText('code'), '');
    if (f === 'oppo') await shot(p, 'installed');
    await click('#confirm-open');
    await result('已打开 Tier0');
    assert.match(
      await p.innerText('code'),
      /^intent:\/\/\/#Intent;scheme=tier0;package=io\.freezonex\.tier0;/,
    );
    assert(!(await l('dialog').isVisible()));
    await p.click('section button');
    assert(!(await l('dialog').isVisible()));
    pass(f, 'installed');
    await setup(model, 'missing');
    assert.equal(await p.innerText('code'), '');
    await confirm(f);
    await shot(p, 'confirm-' + f);
    await click('#visit-store');
    await result('前往应用商店');
    assert.equal(await p.innerText('code'), target);
    pass(f, 'not installed', target);
    await setup(model, 'marketBlocked', '', 'honor');
    assert.equal(await p.innerText('code'), '');
    await confirm(f);
    await click('#visit-store');
    assert(!await l('#visit-help').isVisible());
    if (f === 'oppo' || f === 'honor') {
      const box = await l('dialog').boundingBox();
      await l('#store-toast').filter({ hasText: '搜索 Tier0' }).waitFor();
      assert.deepEqual(await l('dialog').boundingBox(), box);
      assert(!await l('#visit-help').isVisible());
      await shot(p, 'store-toast-' + f);
    } else {
      await wait('#visit-help .search-term');
    }
    await result('商店未响应，请查看页面提示');
    await click('.back');
    await wait('#picker');
    assert.equal(await l('#store-toast').textContent(), '');
    await click('#picker [data-family=oppo]');
    await confirm('oppo');
    await click('#recommendation .cancel');
    assert(!(await l('dialog').isVisible()));
    pass(f, 'market blocked, switch and cancel');
    await setup(f === 'honor' ? 'SM-S9280' : 'K', 'missing', '', f);
    assert.equal(await p.innerText('code'), '');
    await p.waitForTimeout(150);
    await actions(false);
    assert(!await l('dialog').isVisible());
    if (f === 'honor') await shot(p, 'samsung-honor');
    pass(f, 'unmatched phone ignores QR brand');
    await setup(model, 'blocked');
    await click('#confirm-open');
    await result('浏览器未响应，请点「选择应用商店」');
    assert.equal(await l('#open-tip').count(), 0);
    assert(!(await l('dialog').isVisible()));
    await actions(true);
    if (f === 'xiaomi') {
      const before = await l('#download-tier0').boundingBox();
      await l('#launch-toast').filter({hasText: '未打开'}).waitFor();
      assert.equal(await l('#launch-toast').evaluate(el => getComputedStyle(el).position), 'fixed');
      assert.deepEqual(await l('#download-tier0').boundingBox(), before);
      await shot(p, 'toast');
      await l('#launch-toast').filter({hasText: '未打开'}).waitFor({state: 'detached'});
      await click('#open-tier0');
    }
    await click('#download-tier0');
    await wait('#picker');
    await click('#picker [data-family=' + f + ']');
    await confirm(f);
    pass(f, 'blocked, manual download');
  }
  await setup('K', 'missing');
  await click('#download-tier0');
  await wait('#picker');
  assert.equal(await l('#default-market').getAttribute('href'), 'market://details?id=' + pkg);
  assert.equal(await l('#picker [data-family]').count(), 5);
  assert.equal(await l('#dialog-title').innerText(), '选择应用商店');
  await shot(p, 'chooser');
  await click('#picker [data-family=vivo]');
  await confirm('vivo', true);
  pass('unknown', 'picker');
  for (const model of ['SM-S9280', 'PHY110']) {
    for (const f of ['huawei', 'xiaomi', 'vivo']) {
      await setup(model, 'missing');
      if (model === 'PHY110') await click('#recommendation .cancel');
      await click('#download-tier0');
      await click('#picker [data-family=' + f + ']');
      await confirm(f, true);
      await click('#visit-store');
      await result('前往应用商店');
      assert.equal(await p.innerText('code'), stores[f][3]);
      pass(model, 'cross-brand web listing', f);
    }
  }
  await setup('PHY110', 'installed', 'Lark');
  await wait('#installed');
  assert(!await l('.browser-tip').isVisible());
  await click('#confirm-open');
  await result('已打开 Tier0');
  await p.click('section button');
  await p.waitForTimeout(2400);
  assert(!await l('dialog').isVisible());
  pass('Feishu', 'app handoff and return without guide');

  await setup('PHY110', 'blocked', 'Lark');
  await click('#confirm-open');
  assert(!await l('#browser-guide').isVisible());
  await wait('#browser-guide');
  assert.match(await l('#guide-text').innerText(), /Tier0.*在浏览器中打开/);
  await shot(p, 'feishu-app-guide');
  pass('Feishu', 'blocked app guide');
  await setup('PHY110', 'stale', 'Lark');
  const returned = p.waitForEvent('framenavigated', f => f.url().includes('?download=1'));
  await click('#confirm-open');
  await returned;
  await wait('#browser-guide');
  assert(!await l('#installed').isVisible());
  pass('Feishu', 'explicit intent failure');
  for (const [f, [model, , target]] of Object.entries(stores)) {
    await setup(model, 'missing', 'Lark');
    await confirm(f);
    assert(!await l('.browser-tip').isVisible());
    if (f === 'oppo') await shot(p, 'feishu-store');
    await click('#visit-store');
    await result('前往应用商店');
    assert.equal(await p.innerText('code'), target);
    await p.click('section button');
    assert(!await l('dialog').isVisible());
    pass('Feishu', f, 'direct store handoff');
  }
  await setup('K', 'marketBlocked', 'Lark');
  await click('#download-tier0');
  await click('#default-market');
  await wait('#browser-guide');
  assert.match(await l('#guide-text').innerText(), /应用商店/);
  pass('Feishu', 'default market fallback');
  for (const env of ['MicroMessenger/8.0', 'wxwork/4', 'DingTalk', 'QQ/8']) {
    for (const state of ['installed', 'missing']) {
      await setup('PHY110', state, env, 'vivo');
      await wait('#browser-guide');
      assert.equal(await l('#dialog-title').innerText(), '请在手机浏览器中打开');
      assert(!(await l('#open-tier0').isVisible()));
      assert(!(await l('#visit-store').isVisible()));
      await click('#browser-guide .cancel');
      await actions(false);
      await click('#download-tier0');
      await wait('#picker');
      await click('#picker [data-family=oppo]');
      await wait('#share-store');
      assert(!await l('#visit-store').isVisible());
      pass(env, state, 'guide');
    }
  }
  for (const [f, [model]] of Object.entries(stores)) {
    await setup(model, 'installed');
    await wait('#installed');
    await click('#installed .cancel');
    assert(!await l('dialog').isVisible());
    assert.equal(await p.innerText('code'), '');
    await actions(true);
    pass(f, 'cancel without launch');
    await setup(model, 'stale');
    await click('#confirm-open');
    await confirm(f);
    await click('#recommendation .cancel');
    await actions(false);
    pass(f, 'intent fallback avoids loop');
  }
  await setup('K', 'installed');
  await wait('#installed');
  await click('dialog .close');
  assert(!await l('dialog').isVisible());
  assert.equal(await p.innerText('code'), '');
  pass('unknown model, installed, close');
  await setup('23127PN0CC', 'uninstalled', '', 'honor');
  await confirm('xiaomi');
  await click('#recommendation .cancel');
  await actions(false);
  await shot(p, 'xiaomi-uninstalled');
  pass('Xiaomi', 'after uninstall shows only store action');
  await setup('SM-S9280', 'installed');
  await wait('#installed');
  await click('dialog .close');
  await actions(true);
  await click('#open-tier0');
  await result('已打开 Tier0');
  await p.click('section button');
  pass('Samsung', 'verified page launch');
  for (const state of ['unlinked', 'missing', 'uninstalled', 'unsupported']) {
    await setup('SM-S9280', state);
    await wait('#download-tier0');
    await actions(false);
    assert(!await l('dialog').isVisible());
    await shot(p, 'samsung-' + state);
    await click('#download-tier0');
    await wait('#picker');
    pass('Samsung', state, 'only store selection');
  }
  await setup('PHY110', 'unsupported');
  await confirm('oppo');
  assert(!await l('#installed').isVisible());
  pass('unsupported detection, no false claim');
  for (const [state, env, source] of [
    ['installed', '', ''],
    ['missing', 'MicroMessenger/8.0', 'oppo'],
    ['missing', '', 'honor'],
    ['missing', '', ''],
  ]) {
    await setup('iPhone', state, env, source);
    await wait('.pick-store[data-open="picker"]');
    await actions(false);
    assert(!await l('dialog').isVisible());
    assert(!await l('.browser-tip').isVisible());
    assert(!await l('#open-tier0').isVisible());
    assert.equal(await p.innerText('code'), '');
    pass('iPhone', state, env || 'browser', source || 'default', 'no prompt');
  }
  await shot(p, 'iphone');
  await l('body').evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value) => { window.copied = value; } },
    });
  });
  await click('.pick-store[data-open="picker"]');
  await wait('#picker');
  assert(!await l('#default-market').isVisible());
  assert.equal(await l('#picker [data-family]').count(), 5);
  await shot(p, 'iphone-stores');
  for (const [family, [, name, , web]] of Object.entries(stores)) {
    await click('#picker [data-family=' + family + ']');
    await wait('#recommendation');
    assert.equal(await l('#dialog-title').innerText(), name);
    assert.equal(await l('#visit-store').isVisible(), !!web);
    assert.equal(await l('#visit-store').getAttribute('href'), web || null);
    assert.equal(await l('#share-store').isVisible(), !web);
    assert.equal(await l('.store-link').count(), 0);
    if (web) assert.equal(await l('#visit-store').innerText(), '查看商店网页');
    assert((await l('#store-description').innerText()).includes(name));
    const url = web || 'https://tier0.cn/download/android/?store=' + family;
    if (family === 'oppo' || family === 'huawei') await shot(p, 'iphone-' + family);
    if (!web) {
      await click('#share-store');
      assert.equal(await l('body').evaluate(() => window.copied), url);
      assert.equal(await l('#share-store').innerText(), '复制链接');
      assert.doesNotMatch(await l('dialog').innerText(), /已复制/);
    }
    await click('dialog .back');
    await wait('#picker');
    pass('iPhone', name, web ? 'web listing' : 'share only');
  }
  await click('#picker [data-open=help]');
  await click('#help [data-copy]');
  assert.equal(await l('body').evaluate(() => window.copied), 'https://tier0.cn/download/android/');
  assert.doesNotMatch(await l('dialog').innerText(), /已复制/);
  await click('#help .mobile-return');
  await wait('#picker');
  await click('dialog .close');
  assert(!await l('dialog').isVisible());
  pass('iPhone', 'help returns to store list');
  await fit(p);
  await p.close();
}
async function devices(b) {
  const ua = 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36';
  const p = await page(b, {
    isMobile: true,
    hasTouch: true,
    userAgent: ua,
    viewport: { width: 390, height: 844 },
  });
  await p.addInitScript(() => {
    const q = new URLSearchParams(location.search);
    Object.defineProperty(navigator, 'getInstalledRelatedApps', {
      writable: true,
      value: async () => {
        if (q.has('deny')) throw Error('blocked');
        if (q.has('pending')) return new Promise(resolve => window.done = () =>
          resolve([{platform: 'play', id: 'io.freezonex.tier0'}]));
        return q.has('installed') ? [{platform:'play', id:'io.freezonex.tier0'}] : [];
      },
    });
    Object.defineProperty(navigator, 'userAgentData', {
      value: {
        platform: 'Android',
        mobile: true,
        getHighEntropyValues: async () => {
          if (q.has('deny')) throw Error('blocked');
          if (q.has('late')) return new Promise((res) => (window.finish = () => res({ model: 'PHY110' })));
          return { model: q.get('model') || 'K' };
        },
      },
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(t) {
          if (q.has('nocopy')) throw Error('clipboard');
          window.copied = t;
        },
      },
    });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      window.lastLink = [a.href, e.isTrusted, navigator.userActivation.isActive];
      e.preventDefault();
    });
  });
  const go = async (q) => {
    await p.goto(site + '?' + q, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('.options.enhanced', { state: 'attached' });
  };
  for (const [f, [model, name, target]] of Object.entries(stores)) {
    await go('model=' + model + '&installed&store=oppo&redirect=https://example.org');
    await p.tap('#confirm-open');
    const [href, real, active] = await p.evaluate(() => lastLink);
    assert(real && active);
    assert.equal(
      decodeURIComponent(href.split('browser_fallback_url=')[1].split(';')[0]),
      site + '?download=1&store=oppo',
    );
    assert(!(await p.isVisible('dialog')));
    await go('model=' + model + '&installed&store=oppo&download=1');
    await p.waitForSelector('#recommendation');
    assert.equal(await p.innerText('#dialog-title'), name);
    assert.equal(await p.locator('.store-link').count(), 0);
    await p.tap('#visit-store');
    assert.deepEqual(await p.evaluate(() => lastLink), [target, true, true]);
    assert.equal(await p.getByText('在网页中查看').count(), 0);
    if (f === 'oppo' || f === 'honor') {
      await p.getByText('未打开？请在' + (f === 'oppo' ? ' ' : '') + name + '搜索 Tier0。').waitFor();
      await p.waitForSelector('#store-toast:empty', { state: 'attached' });
    } else {
      await p.tap('#visit-help [data-copy=name]');
      assert.equal(await p.evaluate(() => copied), 'Tier0');
    }
    assert.doesNotMatch(await p.innerText('dialog'), /已复制/);
    await fit(p);
    pass(f, 'touch targets and clipboard');
  }
  await go('model=23127PN0CC&installed');
  await p.waitForSelector('#installed');
  await p.evaluate(() => {
    navigator.getInstalledRelatedApps = async () => [];
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await p.waitForSelector('dialog', {state:'hidden'});
  assert(!await p.isVisible('#open-tier0'));
  await p.tap('#download-tier0');
  await p.waitForSelector('#picker');
  pass('uninstall while open clears stale confirmation');
  await go('model=SM-S9280&pending');
  await p.waitForFunction(() => typeof window.done === 'function');
  await p.evaluate(() => done());
  await p.getByText(/这台手机已安装/).waitFor();
  assert(await p.isVisible('#confirm-open'));
  pass('Samsung', 'late verified result updates copy');
  await go('model=PHY110&pending');
  await p.waitForSelector('#recommendation');
  await p.tap('dialog .close');
  await p.evaluate(() => done());
  await p.waitForTimeout(80);
  assert(!await p.isVisible('dialog'));
  pass('late installation response cannot reopen');
  assert(!await p.isVisible('#open-tier0'));
  await go('model=PHY110&late&download=1');
  await p.tap('#download-tier0');
  await p.waitForSelector('#picker');
  await p.tap('dialog .close');
  await p.evaluate(() => finish());
  await p.waitForTimeout(120);
  assert(!(await p.isVisible('dialog')));
  pass('manual choice prevents delayed store prompt');
  await go('deny&store=constructor');
  await p.tap('#download-tier0');
  await p.waitForSelector('#picker');
  pass('denied model, invalid QR');
  await go('download=1&late');
  await p.waitForSelector('#picker');
  await p.tap('#picker [data-family=honor]');
  await p.evaluate(() => finish());
  await p.waitForSelector('#recommendation');
  assert.equal(await p.innerText('#dialog-title'), stores.honor[1]);
  pass('slow model preserves manual selection');
  await go('model=SM-S9280&pending');
  await p.waitForFunction(() => typeof window.done === 'function');
  assert(!await p.isVisible('#open-tier0'));
  // Deliver the positive result during the same task as the manual choice,
  // before the installation timeout, even on a busy test runner.
  await p.evaluate(() => {
    document.getElementById('download-tier0').click();
    window.done();
  });
  await p.waitForSelector('#open-tier0');
  assert(await p.isVisible('#picker'));
  await p.tap('dialog .close');
  assert(!await p.isVisible('dialog'));
  pass('manual picker retained when installation verified');
  await go('model=23127PN0CC');
  await p.tap('#recommendation .cancel');
  await p.evaluate(() => {
    navigator.getInstalledRelatedApps = async () => [{ platform:'play', id:'io.freezonex.tier0' }];
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await p.waitForSelector('#open-tier0');
  assert(!await p.isVisible('dialog'));
  await p.evaluate(() => {
    navigator.getInstalledRelatedApps = async () => [];
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await p.waitForSelector('#open-tier0', { state: 'hidden' });
  assert(!await p.isVisible('dialog'));
  pass('return from store refreshes buttons without a new dialog');
  for (const width of [320, 390, 665, 700, 701, 882]) {
    await p.setViewportSize({ width, height: width === 882 ? 420 : width === 320 ? 568 : width === 665 ? 989 : 744 });
    await go('model=PHY110&installed');
    await p.waitForSelector('#installed');
    await fit(p);
    assert(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
    await p.tap('#installed .cancel');
    await p.evaluate(() => document.fonts.ready);
    assert(await p.locator('h1').evaluate(h => h.offsetHeight <= parseFloat(getComputedStyle(h).lineHeight) + 1), 'heading wrap ' + width);
    const open = await p.locator('#open-tier0').boundingBox();
    const download = await p.locator('#download-tier0').boundingBox();
    assert.equal(open.y, download.y);
    assert.equal(open.height, download.height);
    assert(download.width >= 115 && download.height >= 48);
    assert.equal(await p.locator('#download-tier0').evaluate(b=>getComputedStyle(b).backgroundColor), 'rgb(255, 255, 255)');
    await shot(p, 'actions-' + width);
    await go('model=23127PN0CC&nocopy');
    await p.waitForSelector('#recommendation');
    assert.equal(await p.innerText('#dialog-title'), '小米应用商店');
    assert.equal(await p.locator('#open-tip,.store-link').count(), 0);
    await p.tap('#recommendation .cancel');
    assert(!await p.isVisible('#open-tier0'));
    assert.equal(await p.innerText('#download-tier0'), '选择应用商店');
    assert.equal(await p.locator('#download-tier0').evaluate(b=>getComputedStyle(b).backgroundColor), 'rgb(178, 237, 29)');
    await shot(p, 'store-only-' + width);
    await p.tap('#download-tier0');
    await p.waitForSelector('#picker');
    await p.tap('#picker [data-family=xiaomi]');
    await p.waitForSelector('#recommendation');
    if (width === 390) await shot(p, 'xiaomi-dialog');
    await p.tap('#visit-store');
    await p.tap('#visit-help [data-copy=name]');
    await p.waitForSelector('.fallback input');
    assert.equal(await p.inputValue('.fallback input'), 'Tier0');
    await fit(p);
    assert(await p.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1));
    pass(width, 'layout and copy denied');
  }
  await p.close();
}
async function externalBrowser(b) {
  const p = await page(b, {
    isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; K) Mobile MicroMessenger/8.0'
  });
  await p.addInitScript(() => document.addEventListener('click', e => {
    if (!e.target.closest('#open-browser')) return;
    e.preventDefault();
    window.opened = e.target.closest('a').href;
  }));
  for (const width of [320, 390]) {
    await p.setViewportSize({width, height: 760});
    await p.goto(site + '?store=oppo&next=https://example.org');
    const button = p.locator('#open-browser');
    await button.waitFor();
    assert.equal(await button.innerText(), '在浏览器中打开');
    assert.equal(await p.locator('#browser-guide [data-copy]').count(), 0);
    await shot(p, 'browser-' + width);
    await button.tap();
    assert.equal(await p.evaluate(() => window.opened),
      'intent://tier0.cn/download/android/?store=oppo#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end');
    await p.getByText(/如果没有跳转，请点右上角/).waitFor();
    await shot(p, 'browser-help-' + width);
    pass(width, 'browser intent and menu fallback');
  }
  await p.close();
}
async function feishuWebview(b) {
  const p = await page(b, {
    isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; K; wv) AppleWebKit/537.36 Mobile Feishu/7.0',
  });
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value: {writeText: async t => window.copied = t}});
    document.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link) return;
      window.clicked = link.href;
      event.preventDefault();
    });
  });
  await p.goto(site + '?store=vivo');
  await p.tap('#download-tier0');
  await p.tap('#picker [data-family=vivo]');
  await p.waitForSelector('#visit-store');
  await p.tap('.back');
  await p.tap('#picker [data-family=oppo]');
  await p.tap('#visit-store');
  assert.equal(await p.evaluate(() => clicked), stores.oppo[2]);
  assert(!await p.isVisible('#visit-help'));
  assert(!await p.isVisible('#browser-guide'));
  await p.waitForSelector('#browser-guide');
  assert.match(await p.innerText('#guide-text'), /OPPO 软件商店.*在浏览器中打开/);
  await p.tap('#open-browser');
  assert.match(await p.evaluate(() => clicked), /^intent:\/\/tier0\.cn\/download\/android\/\?store=oppo#Intent;/);
  await shot(p, 'feishu-store-guide');
  pass('Feishu with wv', 'blocked store retains manual choice');
  await p.goto(site + '?store=honor');
  await p.tap('#download-tier0');
  await p.tap('#picker [data-family=honor]');
  await p.tap('#visit-store');
  await p.tap('dialog .close');
  await p.waitForTimeout(2400);
  assert(!await p.isVisible('dialog'));
  pass('Feishu', 'closing cancels guide');
  await p.goto(site + '?store=oppo');
  await p.tap('#download-tier0');
  await p.tap('#picker [data-family=oppo]');
  await p.tap('#visit-store');
  await p.tap('.back');
  await p.tap('#picker [data-family=huawei]');
  await p.waitForTimeout(2400);
  assert.equal(await p.innerText('#dialog-title'), stores.huawei[1]);
  pass('Feishu', 'changing store cancels guide');
  await p.goto(site + '?store=xiaomi');
  await p.tap('#download-tier0');
  await p.tap('#picker [data-family=xiaomi]');
  await p.tap('#visit-store');
  assert.equal(await p.evaluate(() => clicked), stores.xiaomi[2]);
  await p.waitForSelector('#browser-guide');
  assert.match(await p.innerText('#guide-text'), /小米应用商店/);
  pass('Feishu', 'blocked Xiaomi HTTPS guide');
  await p.close();
}
async function firstPaint(b) {
  for (const width of [390, 882]) {
    const p = await page(b, {
      viewport: {width, height: 844}, colorScheme: 'dark', isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Xiaomi 14) AppleWebKit/537.36 Mobile Safari/537.36'
    });
    let unlock;
    const gate = new Promise(resolve => { unlock = resolve; });
    await p.route('**/scripts/download-android.js*', async route => {
      await gate;
      await route.continue();
    });
    await p.goto(site, { waitUntil: 'commit' });
    await p.waitForSelector('#page-heading');
    assert.equal(await p.locator('#stores .store-list').count(), 1);
    assert(!await p.isVisible('#stores .store-list'));
    assert(!await p.isVisible('#store-code'));
    assert(!await p.isVisible('dialog'));
    assert.deepEqual(await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme.split(' ').sort()), ['light', 'only']);
    await p.waitForFunction(() => document.querySelector('link[href*="download-android.css"]').sheet !== null);
    assert.equal(await p.locator('#stores').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    await shot(p, 'before-js-' + width);
    unlock();
    await p.waitForSelector('#recommendation');
    assert.equal(await p.innerText('#dialog-title'), '小米应用商店');
    assert.equal(await p.locator('dialog').evaluate(el=>getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)');
    await p.tap('#recommendation .cancel');
    assert(!await p.isVisible('#stores .store-list'));
    pass(width, 'dark preference, delayed script, no store list flash');
    await p.close();
  }
}
async function desktop(b) {
  const p = await page(b);
  await p.goto(site);
  await p.waitForSelector('.enhanced', { state: 'attached' });
  assert.equal(await p.getAttribute('#stores [aria-pressed=true]', 'data-family'), 'huawei');
  for (const width of [1490, 882, 701]) {
    await p.setViewportSize({ width, height: 940 });
    await p.evaluate(() => document.fonts.ready);
    assert(await p.locator('h1').evaluate(h => h.offsetHeight <= parseFloat(getComputedStyle(h).lineHeight) + 1), 'desktop heading wrap ' + width);
    assert(!(await p.isVisible('#open-tier0')));
    assert(!(await p.isVisible('dialog')));
    for (const [key, store] of Object.entries(stores)) {
      await p.click('#stores [data-family=' + key + ']');
      await p.waitForFunction((k) => {
        const i = document.querySelector('#stores .qr');
        return i.src.includes('qr-' + k + '.svg') && i.naturalWidth > 0;
      }, key);
      assert.equal(await p.getAttribute('.store-visit', 'href'), store[3] || null);
      assert.equal(await p.isVisible('.store-visit'), !!store[3]);
      await fit(p);
      if (out) await p.locator('.code-frame').screenshot({ path: out + '/qr-' + width + '-' + key + '.png' });
      const r = await p.locator('.scan-caption').boundingBox();
      assert(r.height < 35, JSON.stringify([key, width, r]));
    }
    await shot(p, 'desktop-' + width);
    pass(width, 'desktop QR and web links');
  }
  await p.close();
}
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const results = await Promise.allSettled([interactive(b), devices(b), desktop(b), firstPaint(b), externalBrowser(b), feishuWebview(b)]);
    for (const r of results) if (r.status === 'rejected') errors.push(String(r.reason.stack));
    console.log('PASSED', checks.length, 'ERRORS', errors.length);
    if (out) fs.writeFileSync(out + '/results.json', JSON.stringify({ checks, errors }, null, 2));
    if (errors.length) {
      console.error(errors);
      process.exitCode = 1;
    }
  } finally {
    await b.close();
  }
})();
