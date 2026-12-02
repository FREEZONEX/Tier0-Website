(()=>{
  if(location.pathname!=='/'&&location.pathname!=='/index.html')return;
  const style=document.createElement('style');
  style.textContent=`[data-home-hero-actions]{display:flex!important;align-items:center;justify-content:center;gap:16px;width:max-content!important;max-width:100%;height:auto!important;overflow:visible!important}
[data-home-hero-actions]>a{box-sizing:border-box;display:inline-flex!important;align-items:center;justify-content:center;gap:12px;flex:0 0 auto;width:max-content!important;min-width:0!important;height:52px!important;padding:0 24px!important;border-radius:4px!important;font:400 18px/24px "IBM Plex Sans SC",sans-serif!important;text-decoration:none!important;white-space:nowrap;transform:none!important;scale:none!important;transition:background-color .2s ease,border-color .2s ease!important}
[data-home-hero-actions]>.home-free-use{background:#b2ed1d;color:#050b14;border:1px solid #b2ed1d}
[data-home-hero-actions]>.home-free-use:hover{background:#e7f9b9;border-color:#e7f9b9}
[data-home-hero-actions]>.home-team-contact{background:white!important;color:#050b14!important;--border-color:#d5d7d9!important;border:1px solid #d5d7d9!important}
[data-home-hero-actions]>.home-team-contact:hover{background:#f3f3f3!important;border-color:#aeb2b8!important}
[data-home-hero-actions]>.home-team-contact:before,[data-home-hero-actions]>.home-team-contact:after{display:none!important}
[data-home-hero-actions]>.home-team-contact *{font:400 18px/24px "IBM Plex Sans SC",sans-serif!important;transform:none!important;scale:none!important;color:#050b14!important;letter-spacing:0!important}
[data-home-hero-actions]>.home-team-contact .framer-o817xw{background:transparent!important;opacity:1!important;width:auto!important;height:auto!important;display:flex;align-items:center;justify-content:center;padding:0!important;position:static!important}
[data-home-hero-actions]>.home-team-contact p{display:inline-flex!important;align-items:center;gap:12px;margin:0!important;padding:0!important}
[data-home-hero-actions]>a[data-home-native-contact]{display:none!important}
[data-home-hero-actions]>a:focus-visible{outline:2px solid #73b200;outline-offset:4px}
[data-home-hero-actions] svg{width:16px!important;height:16px!important;flex:none}
@media(max-width:809.98px){[data-home-hero-actions]{gap:12px;max-width:calc(100vw - 40px)}[data-home-hero-actions]>a{height:48px!important;padding:0 16px!important;font-size:14px!important;gap:8px}[data-home-hero-actions]>.home-team-contact *{font-size:14px!important}[data-home-hero-actions]>.home-team-contact p{gap:8px}}
`;
  document.head.append(style);
  function sync(){
    document.querySelectorAll('.framer-yk9ndr-container,.framer-smdjo2-container,.framer-43aj0c-container').forEach(holder=>{
      const native=holder.querySelector('a:not(.home-free-use):not(.home-team-contact)');
      if(!native||!/与团队沟通|联系团队|Talk to Team/i.test(native.textContent))return;
      holder.setAttribute('data-home-hero-actions','');native.setAttribute('data-home-native-contact','');native.setAttribute('aria-hidden','true');native.tabIndex=-1;
      const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
      if(!holder.querySelector('.home-team-contact')){
        const contact=document.createElement('a');contact.className='home-team-contact';contact.href=native.href;contact.target='_blank';contact.rel='noopener noreferrer';contact.innerHTML='<span class="home-cta-label">与团队沟通</span>'+arrow;holder.append(contact);
      }
      if(holder.querySelector('.home-free-use'))return;
      const free=document.createElement('a');free.className='home-free-use';free.href='https://studio.tier0.cn/login';free.target='_blank';free.rel='noopener noreferrer';free.innerHTML='免费试用<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';holder.prepend(free);
    });
  }
  sync();new MutationObserver(sync).observe(document.body,{childList:true,subtree:true});
})();
