/* V4: sidebar visibility is independent of analysis and incident state. */
'use strict';
(function(){
  const shell=document.querySelector('.app-shell'),toggle=document.getElementById('feeSidebarToggle'),close=document.getElementById('feeSidebarClose');
  if(!shell||!toggle||!close)return;
  function setCollapsed(collapsed,restoreFocus){
    shell.classList.toggle('fee-sidebar-collapsed',collapsed);
    const label=collapsed?'Show sidebar':'Hide sidebar';
    toggle.textContent=collapsed?'› Sidebar':'‹';
    toggle.setAttribute('aria-expanded',String(!collapsed));
    close.setAttribute('aria-expanded',String(!collapsed));
    toggle.setAttribute('aria-label',label);toggle.title=label;
    if(restoreFocus)toggle.focus();
    requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }
  toggle.addEventListener('click',()=>setCollapsed(!shell.classList.contains('fee-sidebar-collapsed'),false));
  close.addEventListener('click',()=>setCollapsed(true,true));
})();
