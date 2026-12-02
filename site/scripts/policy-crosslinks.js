(()=>{
  const path=location.pathname.replace(/\/$/,'');
  const website=path==='/policy',platform=path==='/tier0-policy';if(!website&&!platform)return;
  const style=document.createElement('style');style.textContent=`p.cn-policy-crosslink{font:400 14px/24px "IBM Plex Sans SC",sans-serif!important;color:#7b8089!important;background:transparent!important;border:0!important;border-radius:0!important;padding:0!important;margin:14px 0!important}p.cn-policy-crosslink a{font:inherit!important;color:#62666b!important;text-decoration:underline!important;text-underline-offset:3px}p.cn-policy-crosslink a:hover{color:#050b14!important}`;document.head.append(style);
  function sync(){if(platform){if(document.title!=='Tier0 隐私政策')document.title='Tier0 隐私政策';document.querySelectorAll('h1').forEach(h=>{if(h.textContent.trim()==='隐私政策')h.textContent='Tier0 隐私政策'})}document.querySelectorAll('[data-framer-component-type="RichTextContainer"]').forEach(root=>{
    const first=root.querySelector(':scope>p');if(!first||root.querySelector('.cn-policy-crosslink'))return;
    if(website&&!first.textContent.trim().startsWith('FREEZONEX PTE. LTD.'))return;
    if(platform&&!first.textContent.trim().startsWith('本隐私政策'))return;
    const note=document.createElement('p');note.className='cn-policy-crosslink';
    note.innerHTML=website?'如需了解您使用 Tier0 平台及相关服务时的个人信息处理方式，请参阅<a href="/tier0-policy">Tier0 隐私政策</a>。':'如需了解网站访问、联系表单和订阅更新相关的个人信息处理方式，请参阅<a href="/policy">官网隐私政策</a>。';
    first.after(note);
  })}
  sync();new MutationObserver(sync).observe(document.body,{childList:true,subtree:true});
})();
