(()=>{const html="<a class=\"site-subscribe-link\" href=\"https://ofra65wfwe.feishu.cn/share/base/form/shrcnSxxcHQnXARG5VDhVn3hRec\" target=\"_blank\" rel=\"noopener noreferrer\">订阅更新</a>";function sync(){document.querySelectorAll('.framer-ZtfjZ').forEach(footer=>{const row=footer.querySelector('.framer-qs3zcv');if(!row)return;let link=footer.querySelector('.site-subscribe-link');if(!link){row.insertAdjacentHTML('beforeend',html);link=row.querySelector('.site-subscribe-link')}if(link.parentElement!==row)row.appendChild(link);if(!row.querySelector('.site-footer-contact')){const original=footer.querySelector('.framer-2ky2a3-container a');if(original){const a=document.createElement('a');a.className='site-footer-action site-footer-contact';a.href='https://ofra65wfwe.feishu.cn/share/base/form/shrcnTPbamrUM5RWS4tolTcj3wf';a.target='_blank';a.rel='noopener noreferrer';a.textContent='联系团队';row.appendChild(a)}}if(!row.querySelector('.site-footer-discord')){const original=footer.querySelector('.framer-e5li9b-container a');if(original){const a=document.createElement('a');a.className='site-footer-action site-footer-discord';a.href=original.href;a.target='_blank';a.rel='noopener noreferrer';const svg=original.querySelector('svg');if(svg){const icon=svg.cloneNode(true);icon.setAttribute('width','30');icon.setAttribute('height','24');icon.style.width='30px';icon.style.height='24px';icon.setAttribute('aria-hidden','true');a.appendChild(icon)}const text=document.createElement('span');text.textContent='加入 Discord 社区 ↗';a.appendChild(text);row.appendChild(a)}}})}sync();new MutationObserver(sync).observe(document.body,{childList:true,subtree:true})})();
(()=>{
  const subscribe='https://ofra65wfwe.feishu.cn/share/base/form/shrcnSxxcHQnXARG5VDhVn3hRec';
  const contact='https://ofra65wfwe.feishu.cn/share/base/form/shrcnTPbamrUM5RWS4tolTcj3wf';
  const links=[['系统状态','/system-status'],['服务条款','/terms'],['Tier0 隐私政策','/tier0-policy'],['隐私政策','/policy'],['安全公告','/security-advisories'],['日志更新','/changelog'],['网站地图','/sitemap.xml'],['LLMS','/llms.txt']];
  const style=document.createElement('style');style.textContent=`
.framer-ZtfjZ[data-cn-footer]{flex-direction:column!important;gap:0!important;--footer-link-weight:300;--footer-link-size:14px}
.framer-ZtfjZ[data-cn-footer] .framer-as7lho{height:auto!important}
.framer-ZtfjZ[data-cn-footer] .framer-1nd27ye{gap:24px!important}
.framer-ZtfjZ[data-cn-footer] .framer-o89qn,.framer-ZtfjZ[data-cn-footer] .framer-195pta{display:none!important}.framer-ZtfjZ[data-cn-footer] .framer-195pta a:is([href*="facebook.com"],[href*="x.com/"],[href*="youtube.com"]){display:none!important}
.cn-footer-bottom{width:1280px;max-width:calc(100% - 56px);box-sizing:border-box;display:flex;align-items:flex-start;justify-content:space-between;gap:32px;margin:56px auto 0;padding-top:28px;border-top:1px solid #ffffff24;font-family:"IBM Plex Sans SC",sans-serif}
.cn-footer-bottom-row{display:flex;align-items:center;min-width:0;flex:1}
.cn-footer-bottom-links{display:flex;align-items:center;flex-wrap:wrap;gap:12px 18px;min-width:0}
.cn-footer-bottom-links a{display:inline-flex;align-items:center;gap:8px;color:#ffffffb3;font:var(--footer-link-weight) 13px/24px "IBM Plex Sans SC",sans-serif;text-decoration:none;white-space:nowrap;transition:color .16s ease}
.cn-footer-bottom-links a:hover{color:white}
.cn-footer-status-dot{width:7px;height:7px;flex:none;border-radius:50%;background:#a6d156}
.cn-footer-social{display:flex;align-items:center;gap:20px;flex:none}
.cn-footer-social a{display:flex;align-items:center;justify-content:center;width:24px;height:24px;color:white;opacity:.7;transition:opacity .16s ease}
.cn-footer-social a:hover{opacity:1}
.cn-footer-social svg,.cn-footer-social [data-framer-component-type="SVG"]{width:24px!important;height:24px!important;filter:none}
.cn-footer-bottom .site-registration-row{display:flex!important;align-items:flex-end;justify-content:flex-end;flex-wrap:wrap;flex:0 0 auto;max-width:440px;margin:0!important;gap:8px 18px!important}
.cn-footer-bottom .site-icp-link{font:300 13px/24px "IBM Plex Sans SC",sans-serif!important;color:#ffffff99!important}
.cn-footer-bottom .site-icp-link:hover{color:white!important}
@media(max-width:1439px){.cn-footer-bottom{width:calc(100% - 64px);max-width:none;margin-top:48px}.cn-footer-bottom-row{align-items:flex-start}.cn-footer-bottom-links{gap:12px 20px}}
@media(max-width:1100px){.cn-footer-bottom{flex-direction:column;gap:20px}.cn-footer-bottom .site-registration-row{justify-content:flex-start!important;max-width:100%}}
@media(max-width:700px){.cn-footer-bottom{width:calc(100% - 44px);margin-top:40px;padding-top:24px;gap:24px}.cn-footer-bottom-row{flex-direction:column;align-items:flex-start;gap:24px}.cn-footer-bottom-links{gap:12px 20px}.cn-footer-bottom .site-registration-row{flex-direction:row!important;align-items:center!important;gap:8px 18px!important}.cn-footer-social{gap:22px}}
`;
  style.textContent+='\n.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>.cn-footer-icon-button{box-sizing:border-box;display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 46px!important;width:46px!important;min-width:46px!important;height:46px!important;padding:0!important;margin:0!important;border:0!important;background:#20262f!important;color:white;transition:background-color .16s ease,border-color .16s ease}\n.framer-ZtfjZ[data-cn-footer] .cn-footer-icon-button>svg,.framer-ZtfjZ[data-cn-footer] .cn-footer-icon-button>[data-framer-component-type="SVG"]{width:22px!important;height:22px!important;position:static!important;opacity:.7;transition:opacity .16s ease}\n.framer-ZtfjZ[data-cn-footer] .cn-footer-icon-button:hover{background:#303844!important}\n.framer-ZtfjZ[data-cn-footer] .cn-footer-icon-button:hover>svg,.framer-ZtfjZ[data-cn-footer] .cn-footer-icon-button:hover>[data-framer-component-type="SVG"]{opacity:1}\n@media(max-width:700px){.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv{--footer-action-gap:8px;gap:8px!important}.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>.site-subscribe-link,.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>.site-footer-contact{min-width:0!important;width:auto!important;height:40px!important;min-height:0!important;padding:0 12px!important;font-size:13px!important}.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>.cn-footer-icon-button{flex-basis:40px!important;width:40px!important;min-width:40px!important;height:40px!important}}\n@media(max-width:360px){.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv{--footer-action-gap:6px;gap:6px!important}.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>.site-subscribe-link,.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>.site-footer-contact{height:36px!important;min-height:0!important;padding:0 10px!important;font-size:12px!important}.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>.cn-footer-icon-button{flex-basis:36px!important;width:36px!important;min-width:36px!important;height:36px!important}}\n';
  style.textContent+=`.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>a{border-radius:4px!important;background:#20262f!important;border:0!important;box-shadow:none!important;transition:background-color .16s ease,color .16s ease}.framer-ZtfjZ[data-cn-footer] .framer-qs3zcv>a:hover{background:#303844!important}.framer-ZtfjZ[data-cn-footer] .site-subscribe-link{color:#b2ed1d!important}.framer-ZtfjZ[data-cn-footer] .site-footer-contact{color:#fff!important}`;
  style.textContent+=`
.cn-footer-wechat{position:relative}
.cn-footer-wechat:focus-visible{outline:2px solid #b2ed1d;outline-offset:3px}
.cn-footer-wechat-popup[popover]{position:fixed;inset:auto;margin:0;border:0;background:transparent;overflow:visible;transform:none;padding:0;visibility:visible;opacity:1}
.cn-footer-wechat-popup{position:absolute;z-index:10;bottom:100%;left:50%;transform:translateX(-50%);width:176px;padding-bottom:10px;visibility:hidden;opacity:0;transition:opacity .16s ease}
.cn-footer-wechat-card{display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 10px 12px;border-radius:8px;background:#fcfcfc;color:#080e17;box-shadow:0 4px 20px #0003;font:500 13px/20px "IBM Plex Sans SC",sans-serif;white-space:nowrap}
.cn-footer-wechat-card img{display:block;width:148px;height:148px}
.cn-footer-wechat:focus-visible:not([data-qr-dismissed]) .cn-footer-wechat-popup{visibility:visible;opacity:1}
@media(hover:hover) and (pointer:fine){
  .cn-footer-wechat:hover:not([data-qr-dismissed]) .cn-footer-wechat-popup{visibility:visible;opacity:1}
}
@media(max-width:700px){
  .cn-footer-wechat-popup{display:none}
}
`;
  document.head.append(style);
  let openWeChat;
  function positionWeChat() {
    if (!openWeChat?.isConnected) return;
    const popup = openWeChat.querySelector('.cn-footer-wechat-popup');
    const anchor = openWeChat.getBoundingClientRect();
    const width = popup.offsetWidth;
    const height = popup.firstElementChild.offsetHeight;
    const viewportWidth = document.documentElement.clientWidth;
    const above = anchor.top >= height + 18 || anchor.top > innerHeight - anchor.bottom;
    const top = above ? anchor.top - height - 10 : anchor.bottom;
    popup.style.left = Math.max(8, Math.min(anchor.left + (anchor.width - width) / 2, viewportWidth - width - 8)) + 'px';
    popup.style.top = Math.max(8, Math.min(top, innerHeight - height - 18)) + 'px';
    popup.style.paddingTop = above ? '0' : '10px';
    popup.style.paddingBottom = above ? '10px' : '0';
  }
  function closeWeChat() {
    openWeChat?.querySelector('.cn-footer-wechat-popup').hidePopover();
    openWeChat = undefined;
  }
  window.addEventListener('scroll', positionWeChat, { capture: true, passive: true });
  window.addEventListener('resize', positionWeChat);
  function addWeChat(row) {
    if (row.querySelector('.cn-footer-wechat')) return;
    const link = document.createElement('a');
    link.className = 'cn-footer-icon-button cn-footer-wechat';
    link.href = 'https://work.weixin.qq.com/kfid/kfcd0dc523f1cc13cbd';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', '微信咨询');
    link.innerHTML = `
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M9 2C4.58 2 1 4.86 1 8.4c0 2 1.13 3.77 2.92 4.94L3.2 16l2.89-1.47c.75.19 1.56.3 2.39.32a6.45 6.45 0 0 1-.38-2.18c0-3.62 3.44-6.55 7.68-6.55l.62.02C15.34 3.71 12.42 2 9 2ZM6.2 8.65a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm5.6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/>
        <path d="M23 13.16c0-3.06-3.12-5.54-6.97-5.54s-6.97 2.48-6.97 5.54c0 3.07 3.12 5.55 6.97 5.55.76 0 1.49-.1 2.18-.27l2.35 1.19-.6-2.19C21.8 16.44 23 14.9 23 13.16ZM13.7 13.1a.86.86 0 1 1 0-1.72.86.86 0 0 1 0 1.72Zm4.65 0a.86.86 0 1 1 0-1.72.86.86 0 0 1 0 1.72Z"/>
      </svg>
      <span class="cn-footer-wechat-popup" aria-hidden="true">
        <span class="cn-footer-wechat-card">
          <img src="/assets/images/tier0-wechat-support-qr.png" width="148" height="148" loading="lazy" alt="">
          微信扫码咨询客服
        </span>
      </span>`;
    link.addEventListener('pointerleave', () => link.removeAttribute('data-qr-dismissed'));
    link.addEventListener('blur', () => link.removeAttribute('data-qr-dismissed'));
    const popup = link.querySelector('.cn-footer-wechat-popup');
    if (typeof popup.showPopover === 'function') {
      popup.setAttribute('popover', 'manual');
      const show = () => {
        if (innerWidth <= 700 || link.hasAttribute('data-qr-dismissed') || openWeChat === link) return;
        closeWeChat();
        popup.showPopover();
        openWeChat = link;
        positionWeChat();
      };
      link.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') show();
      });
      link.addEventListener('pointerleave', () => {
        if (openWeChat === link && !link.matches(':focus-visible')) closeWeChat();
      });
      link.addEventListener('focus', () => {
        if (link.matches(':focus-visible')) show();
      });
      link.addEventListener('blur', () => {
        if (openWeChat === link && !link.matches(':hover')) closeWeChat();
      });
    }
    row.append(link);
  }
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    closeWeChat();
    document.querySelectorAll('.cn-footer-wechat:is(:hover,:focus-visible)').forEach(link => {
      link.setAttribute('data-qr-dismissed', '');
    });
  });
  function sync(){document.querySelectorAll('.framer-ZtfjZ').forEach(footer=>{
    const row=footer.querySelector('.framer-qs3zcv');if(!row)return;footer.querySelectorAll('.framer-o89qn').forEach(e=>{if(e.style.getPropertyValue('display')!=='none')e.style.setProperty('display','none','important')});
    row.style.setProperty('display','flex','important');row.style.setProperty('flex-direction','row','important');row.style.setProperty('align-items','center','important');row.style.setProperty('flex-wrap','wrap','important');row.style.setProperty('gap','var(--footer-action-gap,10px)','important');
    for(const [label,match]of [['LinkedIn','linkedin.com'],['GitHub','github.com']]){
      if(row.querySelector('[data-footer-social="'+label+'"]'))continue;
      const source=[...footer.querySelectorAll('.framer-195pta a')].find(a=>a.href.includes(match));const artwork=source?.querySelector('[data-framer-component-type="SVG"],svg');if(!source||!artwork)continue;
      const a=document.createElement('a');a.className='cn-footer-icon-button';a.dataset.footerSocial=label;a.href=source.href;a.target='_blank';a.rel='noopener noreferrer';a.title=label;a.setAttribute('aria-label',label);
      const icon=artwork.cloneNode(true);[icon,...icon.querySelectorAll('[class]')].forEach(n=>n.removeAttribute('class'));icon.style.position='static';icon.style.inset='auto';icon.style.width='22px';icon.style.height='22px';a.append(icon);row.append(a);
    }
    const discord=row.querySelector('.site-footer-discord');if(discord){discord.classList.add('cn-footer-icon-button');discord.dataset.footerSocial='Discord';discord.title='Discord';discord.setAttribute('aria-label','Discord');const text=discord.querySelector('span');if(text)text.remove();if(discord!==row.lastElementChild)row.append(discord)}
    addWeChat(row);
    const ordered=[row.querySelector('.site-subscribe-link'),row.querySelector('.site-footer-contact'),row.querySelector('[data-footer-social="LinkedIn"]'),row.querySelector('[data-footer-social="GitHub"]'),row.querySelector('[data-footer-social="Discord"]'),row.querySelector('.cn-footer-wechat')];ordered.forEach((e,i)=>{if(!e)return;e.style.setProperty('order',String(i),'important');e.style.setProperty('border-width','0px','important');e.style.setProperty('box-sizing','border-box','important')});
    if(!footer.querySelector('.cn-footer-bottom')){
      const bottom=document.createElement('div');bottom.className='cn-footer-bottom';const line=document.createElement('div');line.className='cn-footer-bottom-row';const nav=document.createElement('nav');nav.className='cn-footer-bottom-links';nav.setAttribute('aria-label','政策与网站信息');
      for(const [label,url]of links){const a=document.createElement('a');a.href=url;a.textContent=label;if(url==='/system-status'){a.dataset.footerStatus='';a.title='沿用系统状态页默认状态，实时状态尚未确认';const dot=document.createElement('i');dot.className='cn-footer-status-dot';dot.setAttribute('aria-hidden','true');a.prepend(dot)}nav.append(a)}
      line.append(nav);bottom.append(line);
      const registration=footer.querySelector('.site-registration-row');if(registration)bottom.append(registration.cloneNode(true));
      footer.append(bottom);
    }
    const bottom=footer.querySelector('.cn-footer-bottom');if(!bottom.querySelector('.site-registration-row')){const source=footer.querySelector('.site-registration-row');if(source)bottom.append(source.cloneNode(true))}
    if(!footer.hasAttribute('data-cn-footer'))footer.setAttribute('data-cn-footer','');
  })}
  sync();new MutationObserver(sync).observe(document.body,{childList:true,subtree:true});
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),6000);
  fetch('https://studio.tier0.app/',{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal}).then(r=>{if(r.type==='opaque'||r.status===0)return;const ok=r.status===200;document.querySelectorAll('[data-footer-status]').forEach(a=>{a.title=ok?'Tier0 Cloud 网站访问正常':'Tier0 Cloud 网站访问异常';a.querySelector('i').style.background=ok?'#a6d156':'#de8a69'});r.body?.cancel().catch(()=>{})}).catch(()=>{}).finally(()=>clearTimeout(timeout));
})();
