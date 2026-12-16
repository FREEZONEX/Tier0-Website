// Use model information only to suggest a store. Never send or persist the model.
// Browser brands (e.g. MiuiBrowser) are not proof of the phone manufacturer.
const families = [
  ['xiaomi', /^(?:XIAOMI|REDMI|POCO|MI(?=\s|\d|[-_]))|^(?:小米|红米)/i],
  ['vivo', /^(?:VIVO|IQOO)/i],
  ['oppo', /^(?:OPPO|ONEPLUS|REALME|一加|真我)/i],
  ['honor', /^(?:HONOR|荣耀)/i],
  ['huawei', /^(?:HUAWEI|华为)/i]
];

function namedFamily(model) {
  if (/browser|webview|\//i.test(model)) return null;
  return families.find(([, pattern]) => pattern.test(model))?.[0];
}

export async function detectAndroidStore({ userAgent = '', userAgentData }) {
  const android = userAgent.match(/\bAndroid\b[^)]*/i);
  if (!android && userAgentData?.platform !== 'Android') return null;

  // Only use the device section before the build number, never trailing app tokens.
  const fields = android ? android[0].split(/\s+(?:Build\/|AppleWebKit)/i)[0]
    .replace(/^Android(?:\s+[\d.]+)?\s*/i, '').split(';').map(part => part.trim()) : [];
  const named = fields.map(namedFamily).find(Boolean);
  if (named) return named;

  // A reduced UA may report just "Android 10; K". Request only the missing model.
  if (userAgentData?.getHighEntropyValues) {
    try {
      const { model } = await userAgentData.getHighEntropyValues(['model']);
      if (model?.trim()) {
        const family = namedFamily(model.trim());
        if (family) return family;
        fields.unshift(model.trim());
      }
    } catch {
      // Permissions Policy or the browser can deny the hint. Keep the UA fallback.
    }
  }

  const codes = fields.filter(field => /^[A-Z\d-]{5,14}$/i.test(field) && /\d/.test(field));
  if (!codes.length) return null;
  const { storeModels } = await import('./android-models.js?v=20261215-2');
  for (const code of codes) {
    const family = Object.keys(storeModels).find(key => storeModels[key].includes(code.toUpperCase()));
    if (family) return family;
  }
  return null;
}

const packageId = 'io.freezonex.tier0';

// Only a verified positive match can justify saying Tier0 is installed.
// Empty results can also mean that the site and installed build are not linked.
export async function hasTier0(device) {
  try {
    const apps = await device.getInstalledRelatedApps?.();
    return apps?.some(app => app.platform === 'play' && app.id === packageId) ?? false;
  } catch {
    return false;
  }
}

// Expo registers the tier0 scheme. The root route handles login and workspace state.
// Keep the browser fallback on this origin. Never forward untrusted query strings.
export function tier0Intent(pageUrl, family) {
  const fallback = new URL('/download/android/', pageUrl);
  fallback.searchParams.set('download', '1');
  if (Object.hasOwn(storeDestinations, family)) fallback.searchParams.set('store', family);
  return 'intent:///#Intent;scheme=tier0;package=' + packageId +
    ';S.browser_fallback_url=' + encodeURIComponent(fallback.href) + ';end';
}

// Desktop web listings. All QR codes go through the app-first page.
export const storePages = {
  xiaomi: 'https://app.mi.com/details?id=' + packageId,
  vivo: 'https://h5coml.vivo.com.cn/h5coml/appdetail_h5/browser_v2/index.html?appId=5639315',
  huawei: 'https://appgallery.huawei.com/app/C119786755'
};

// Launch only on a tap. The generic scheme is for unknown Android devices.
export const defaultStoreDestination = 'market://details?id=' + packageId;
export const storeDestinations = {
  // Xiaomi 17 opens the obsolete listing with either market scheme.
  xiaomi: storePages.xiaomi,
  vivo: 'vivomarket://details?id=' + packageId,
  oppo: 'oppomarket://details?packagename=' + packageId,
  honor: 'honormarket://details?id=' + packageId,
  huawei: 'appmarket://details?id=' + packageId
};
