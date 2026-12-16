// Replace only the device metadata and the native Android/Chrome boundary.
(() => {
  if (!frameElement) return;
  const { model, env, state } = frameElement.dataset;
  const ios = model === 'iPhone';
  const ua = ios
    ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Mobile/15E148'
    : model === 'SM-S9280'
      ? 'Mozilla/5.0 (Linux; Android 14; SM-S9280) AppleWebKit/537.36 SamsungBrowser/27.0 Chrome/125 Mobile Safari/537.36'
      : 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 Chrome/141 Mobile Safari/537.36';
  Object.defineProperties(navigator, {
    userAgent: { value: ua + ' ' + env },
    getInstalledRelatedApps: {
      value: state === 'unsupported' ? undefined : async () =>
        ['installed', 'blocked', 'stale'].includes(state)
          ? [{ platform: 'play', id: 'io.freezonex.tier0' }]
          : [],
    },
    userAgentData: {
      value: {
        platform: ios ? 'iOS' : 'Android',
        mobile: true,
        async getHighEntropyValues() {
          return { model };
        },
      },
    },
  });
  const feishu = /Lark|Feishu/i.test(env);
  // Simulate the app taking the foreground, then returning to this tab.
  function handoff() {
    if (!feishu) return;
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  }
  const report = (action, url) => parent.postMessage({ action, url }, location.origin);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented) return;
    e.preventDefault();
    if (a.id === 'open-browser') return report('已请求打开浏览器，模拟未响应', a.href);
    if (a.id === 'open-tier0' || a.id === 'confirm-open') {
      const intent =
        /^intent:\/\/\/#Intent;scheme=tier0;package=io\.freezonex\.tier0;S\.browser_fallback_url=([^;]+);end$/.exec(
          a.href,
        );
      if (!intent) return report('地址有误', a.href);
      if (state === 'installed' || state === 'unlinked') {
        handoff();
        return report('已打开 Tier0', a.href);
      }
      if (state === 'blocked') return report(feishu ? '飞书未响应，请查看浏览器引导' : '浏览器未响应，请点「选择应用商店」', a.href);
      const fallback = new URL(decodeURIComponent(intent[1]));
      if (
        fallback.origin !== location.origin ||
        fallback.pathname !== '/download/android/' ||
        fallback.searchParams.get('download') !== '1'
      )
        return report('回退地址有误', fallback.href);
      report(feishu ? '未能唤起，请在手机浏览器中打开' : '未能唤起，显示下载选项', fallback.href);
      location.replace(fallback.href);
    } else if (['visit-store', 'default-market'].includes(a.id)) {
      if (state !== 'marketBlocked') handoff();
      report(state === 'marketBlocked' ? '商店未响应，请查看页面提示' : '前往应用商店', a.href);
    }
  });
})();
