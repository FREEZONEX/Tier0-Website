import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultStoreDestination, detectAndroidStore, storeDestinations, storePages, tier0Intent, hasTier0 } from '../site/scripts/android-brand.js';
import { storeModels } from '../site/scripts/android-models.js';

const ua = model => 'Mozilla/5.0 (Linux; Android 13; zh-CN; ' + model + ' Build/UP1A; wv) AppleWebKit/537.36';
const reduced = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/144.0.0.0 Mobile';
const denied = { getHighEntropyValues: async () => { throw new Error('denied'); } };

test('named models map to a store family without requesting further hints', async () => {
  for (const [model, expected] of [
    ['Xiaomi 15', 'xiaomi'], ['Redmi K70', 'xiaomi'], ['MI 9', 'xiaomi'],
    ['vivo X200', 'vivo'], ['iQOO 12', 'vivo'], ['OPPO Reno', 'oppo'],
    ['OnePlus 12', 'oppo'], ['realme GT', 'oppo'], ['HONOR Magic6', 'honor'],
    ['HUAWEI Mate 60', 'huawei'], ['小米17', 'xiaomi'], ['VIVO Y500', 'vivo'],
    ['OPPO A6 5G', 'oppo'], ['荣耀 X70', 'honor'], ['HUAWEI Pura 70 Ultra', 'huawei']
  ]) {
    let queried = false;
    const userAgentData = { getHighEntropyValues() { queried = true; } };
    assert.equal(await detectAndroidStore({ userAgent: ua(model), userAgentData }), expected);
    assert.equal(queried, false);
  }
});

test('reduced Android UA uses only the model hint; denied hints fall back to explicit codes', async () => {
  for (const [model, expected] of [
    ['23127PN0CC', 'xiaomi'], ['v2307a', 'vivo'], ['PHY110', 'oppo'],
    ['PGT-AN00', 'honor'], ['BVL-AN16', 'honor'], ['EVR-AN00', 'huawei'], ['XYZ-AN00', null], ['SM-S9280', null]
  ]) {
    let requested;
    const userAgentData = { async getHighEntropyValues(keys) { requested = keys; return { model }; } };
    assert.equal(await detectAndroidStore({ userAgent: reduced, userAgentData }), expected);
    assert.deepEqual(requested, ['model']);
    assert.equal(await detectAndroidStore({ userAgent: ua(model), userAgentData: denied }), expected);
  }
});

test('missing models, browser names and non-Android devices do not imply a store', async () => {
  for (const userAgent of [
    reduced, reduced + ' MiuiBrowser/18', ua('Pixel 8') + ' OPPObrowser/1',
    ua('K') + ' HONOR', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)', 'Linux x86_64'
  ]) {
    assert.equal(await detectAndroidStore({ userAgent, userAgentData: denied }), null);
  }
});

test('model IDs are distinct across stores and resolve to their listed family', async () => {
  const codes = new Set();
  for (const [family, list] of Object.entries(storeModels)) {
    for (const model of list) {
      assert(!codes.has(model), model);
      codes.add(model);
      assert.equal(await detectAndroidStore({ userAgent: ua(model) }), family, model);
    }
  }
});

test('Xiaomi uses its HTTPS listing, including when the phone is identified automatically', async () => {
  const family = await detectAndroidStore({ userAgent: ua('Xiaomi 17') });
  assert.equal(family, 'xiaomi');
  assert.equal(storeDestinations[family], storePages.xiaomi);
});

test('other stores and the default Android handler target the domestic package', () => {
  assert.deepEqual(storeDestinations, {
    xiaomi: storePages.xiaomi,
    vivo: 'vivomarket://details?id=io.freezonex.tier0',
    oppo: 'oppomarket://details?packagename=io.freezonex.tier0',
    honor: 'honormarket://details?id=io.freezonex.tier0',
    huawei: 'appmarket://details?id=io.freezonex.tier0'
  });
  assert.equal(defaultStoreDestination, 'market://details?id=io.freezonex.tier0');
  assert.deepEqual(Object.keys(storeDestinations).sort(), Object.keys(storeModels).sort());
});

test('desktop listings match the verified public destinations', () => {
  assert.deepEqual(storePages, {
    xiaomi: 'https://app.mi.com/details?id=io.freezonex.tier0',
    vivo: 'https://h5coml.vivo.com.cn/h5coml/appdetail_h5/browser_v2/index.html?appId=5639315',
    huawei: 'https://appgallery.huawei.com/app/C119786755'
  });
});

test('Tier0 opens the Android app root or falls back once to our own download page', () => {
  for (const key of [...Object.keys(storeDestinations), undefined, 'constructor', '__proto__', 'evil;end']) {
    const intent = tier0Intent('https://tier0.cn/download/android/?redirect=https://example.org#test', key);
    const prefix = 'intent:///#Intent;scheme=tier0;package=io.freezonex.tier0;S.browser_fallback_url=';
    const expected = 'https://tier0.cn/download/android/?download=1' +
      (Object.hasOwn(storeDestinations, key) ? '&store=' + key : '');
    assert.equal(intent, prefix + encodeURIComponent(expected) + ';end');
  }
});

test('only verified Android package matches show the installed dialog', async () => {
  const record = { platform: 'play', id: 'io.freezonex.tier0' };
  assert(await hasTier0({ getInstalledRelatedApps: async () => [record] }));
  for (const value of [[], [{...record, id: record.id + '.preview'}], [{...record, platform: 'webapp'}]]) {
    assert.equal(await hasTier0({ getInstalledRelatedApps: async () => value }), false);
  }
  assert.equal(await hasTier0({}), false);
  assert.equal(await hasTier0({ getInstalledRelatedApps: async () => { throw Error('denied'); } }), false);
});
