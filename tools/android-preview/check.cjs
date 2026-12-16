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
  async function chooseDownload() {
    await wait('#choose-download');
    assert.equal(await l('#dialog-title').innerText(), '打开 Tier0');
    assert(!await l('#picker').isVisible());
    assert.doesNotMatch(await l('#installed-description').innerText(), /检测到/);
    await click('#choose-download');
  }
  async function confirm(f) {
    await wait('#recommendation');
    assert.equal(await l('h2#dialog-title').innerText(), stores[f][1]);
    assert.equal(await l('#visit-store').getAttribute('href'), stores[f][2]);
    const d = await l('dialog').boundingBox(),
      v = await p.locator('iframe').boundingBox();
    assert(Math.abs(d.y + d.height / 2 - v.y - v.height / 2) < 2);
  }
  for (const [f, [model, name, target]] of Object.entries(stores)) {
    await setup(model, 'installed', '', '');
    await wait('#installed');
    assert.equal(await l('#confirm-open').innerText(), '打开');
    assert.match(await l('#installed-description').innerText(), /检测到你已安装 Tier0/);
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
    await chooseDownload();
    assert.equal(await p.innerText('code'), '');
    await confirm(f);
    await shot(p, 'confirm-' + f);
    await click('#visit-store');
    await result('前往应用商店');
    assert.equal(await p.innerText('code'), target);
    pass(f, 'not installed', target);
    await setup(model, 'marketBlocked', '', 'honor');
    await chooseDownload();
    assert.equal(await p.innerText('code'), '');
    await confirm(f);
    await click('#visit-store');
    await wait('#visit-help .search-term');
    await result('商店未响应，请查看页面提示');
    await click('.back');
    await wait('#picker');
    await click('#picker [data-family=oppo]');
    await confirm('oppo');
    await click('#recommendation .cancel');
    assert(!(await l('dialog').isVisible()));
    pass(f, 'market blocked, switch and cancel');
    await setup('K', 'missing', '', f);
    await chooseDownload();
    assert.equal(await p.innerText('code'), '');
    await confirm(f);
    pass(f, 'unknown model, scanned QR');
    await setup(model, 'blocked');
    await click('#confirm-open');
    await result('浏览器未响应，请点「下载应用」');
    if (f === 'xiaomi') await wait('#open-tip');
    assert(!(await l('dialog').isVisible()));
    await click('#download-tier0');
    await confirm(f);
    pass(f, 'blocked, manual download');
  }
  await setup('K', 'missing');
  await chooseDownload();
  await wait('#picker');
  assert.equal(await l('#default-market').getAttribute('href'), 'market://details?id=' + pkg);
  assert.equal(await l('#picker [data-family]').count(), 5);
  await shot(p, 'chooser');
  await click('#picker [data-family=vivo]');
  await confirm('vivo');
  pass('unknown', 'picker');
  for (const env of ['MicroMessenger/8.0', 'wxwork/4', 'DingTalk', 'QQ/8', 'Lark']) {
    for (const state of ['installed', 'missing']) {
      await setup('PHY110', state, env, 'vivo');
      await wait('#browser-guide');
      assert.equal(await l('#dialog-title').innerText(), '请在浏览器中打开');
      assert(!(await l('#open-tier0').isVisible()));
      assert(!(await l('#visit-store').isVisible()));
      await click('#browser-guide .cancel');
      await click('#download-tier0');
      await wait('#browser-guide');
      pass(env, state, 'guide');
    }
  }
  for (const [f, [model]] of Object.entries(stores)) {
    await setup(model, 'installed');
    await wait('#installed');
    await click('#installed .cancel');
    assert(!await l('dialog').isVisible());
    assert.equal(await p.innerText('code'), '');
    pass(f, 'cancel without launch');
    await setup(model, 'stale');
    await click('#confirm-open');
    await confirm(f);
    pass(f, 'intent fallback avoids loop');
  }
  await setup('K', 'installed');
  await wait('#installed');
  await click('dialog .close');
  assert(!await l('dialog').isVisible());
  assert.equal(await p.innerText('code'), '');
  pass('unknown model, installed, close');
  for (const state of ['installed', 'unlinked']) {
    await setup('SM-S9280', state);
    await wait('#confirm-open');
    assert.equal(await l('#dialog-title').innerText(), '打开 Tier0');
    assert.equal((await l('#installed-description').innerText()).includes('检测到'), state === 'installed');
    assert(!await l('#picker').isVisible());
    await shot(p, 'samsung-' + state);
    await click('#confirm-open');
    await result('已打开 Tier0');
    await p.click('section button');
    pass('Samsung', state, 'app opens on first confirmation');
  }
  await setup('SM-S9280', 'missing');
  await click('#confirm-open');
  await wait('#picker');
  assert(!await l('#installed').isVisible());
  pass('Samsung', 'missing falls back once');
  await setup('SM-S9280', 'unsupported');
  await chooseDownload();
  await wait('#picker');
  pass('Samsung', 'no API, manual download');
  await setup('PHY110', 'unsupported');
  await chooseDownload();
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
    assert.equal(await l('.store-link button').isVisible(), !!web);
    const url = web || 'https://tier0.cn/download/android/?store=' + family;
    assert.equal(await l('.store-link input').inputValue(), url);
    if (family === 'oppo' || family === 'huawei') await shot(p, 'iphone-' + family);
    await click(web ? '.store-link button' : '#share-store');
    assert.equal(await l('body').evaluate(() => window.copied), url);
    await click('dialog .back');
    await wait('#picker');
    pass('iPhone', name, web ? 'web listing' : 'share only');
  }
  await click('#picker [data-open=help]');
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
    await p.tap('.store-link button');
    assert.equal(
      await p.evaluate(() => copied),
      stores[f][3] || 'https://tier0.cn/download/android/?store=' + f,
    );
    await p.tap('#visit-store');
    assert.deepEqual(await p.evaluate(() => lastLink), [target, true, true]);
    assert.equal(await p.getByText('在网页中查看').count(), 0);
    await p.tap('#visit-help [data-copy=name]');
    assert.equal(await p.evaluate(() => copied), 'Tier0');
    assert.equal(await p.textContent('.feedback'), '');
    await fit(p);
    pass(f, 'touch targets and clipboard');
  }
  await go('model=SM-S9280&pending');
  await p.waitForSelector('#choose-download');
  await p.evaluate(() => done());
  await p.getByText(/检测到你已安装/).waitFor();
  assert(await p.isVisible('#confirm-open'));
  pass('Samsung', 'late verified result updates copy');
  await go('model=PHY110&pending');
  await p.waitForSelector('#choose-download');
  await p.tap('dialog .close');
  await p.evaluate(() => done());
  await p.waitForTimeout(80);
  assert(!await p.isVisible('dialog'));
  pass('late installation response cannot reopen');
  await go('model=PHY110&late&download=1');
  await p.tap('#download-tier0');
  await p.tap('#open-tier0');
  await p.evaluate(() => finish());
  await p.waitForTimeout(120);
  assert(!(await p.isVisible('dialog')));
  pass('launch cancels pending store choice');
  await go('deny&store=constructor');
  await p.tap('#choose-download');
  await p.waitForSelector('#picker');
  pass('denied model, invalid QR');
  await go('download=1&late');
  await p.waitForSelector('#picker');
  await p.tap('#picker [data-family=honor]');
  await p.evaluate(() => finish());
  await p.waitForSelector('#recommendation');
  assert.equal(await p.innerText('#dialog-title'), stores.honor[1]);
  pass('slow model preserves manual selection');
  await go('download=1&late');
  await p.tap('#open-tier0');
  await p.evaluate(() => finish());
  await p.waitForTimeout(80);
  assert(!(await p.isVisible('dialog')));
  pass('no late dialog after manual launch');
  for (const width of [320, 390, 700, 701, 882]) {
    await p.setViewportSize({ width, height: width === 882 ? 420 : 744 });
    await go('model=PHY110&installed');
    await p.waitForSelector('#installed');
    await fit(p);
    assert(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
    await p.tap('#installed .cancel');
    await go('model=PHY110&nocopy');
    await p.tap('#choose-download');
    await p.tap('.store-link button');
    await p.waitForSelector('.feedback:not(:empty)');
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
async function desktop(b) {
  const p = await page(b);
  await p.goto(site);
  await p.waitForSelector('.enhanced', { state: 'attached' });
  assert.equal(await p.getAttribute('#stores [aria-pressed=true]', 'data-family'), 'huawei');
  for (const width of [1490, 882, 701]) {
    await p.setViewportSize({ width, height: 940 });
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
    const results = await Promise.allSettled([interactive(b), devices(b), desktop(b)]);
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
