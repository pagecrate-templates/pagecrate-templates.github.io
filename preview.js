/* Preview pages only: keeps the "get this template" link in reach once you scroll. Words and price come from the link already on the page. */
(() => {
  const links = [...document.querySelectorAll('a[href*="gumroad.com/l/"]')]; if (!links.length) return;
  const bar = document.createElement('a'); bar.href = links[0].href; bar.className = 'pv-bar'; bar.textContent = links[0].textContent.replace('This is a template demo. ', '').replace('Get it for', 'Get this template,');
  const css = document.createElement('style');
  css.textContent = '.pv-bar{position:fixed;z-index:60;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translate(-50%,90px);visibility:hidden;background:#181715;color:#fff;font:700 16px/1.2 system-ui,sans-serif;letter-spacing:0;padding:14px 22px;border-radius:99px;text-decoration:none;white-space:nowrap;box-shadow:0 0 0 1.5px rgba(255,255,255,.55),0 6px 20px rgba(0,0,0,.28);transition:transform .35s cubic-bezier(.22,1,.36,1),visibility .35s}.pv-bar.on{transform:translate(-50%,0);visibility:visible}.pv-bar:hover{text-decoration:underline;text-underline-offset:4px}@media(prefers-reduced-motion:reduce){.pv-bar{transition:none}}';
  document.head.append(css); document.body.append(bar);
  let due = false;
  const look = () => { due = false;
    const typing = document.activeElement && document.activeElement.matches('input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea,select');
    const seen = links.some(a => { const r = a.getBoundingClientRect(); return r.height && r.top < innerHeight && r.bottom > 0; });
    bar.classList.toggle('on', scrollY > innerHeight * .5 && !seen && !typing); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(look); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('focusin', ask); addEventListener('focusout', ask); addEventListener('resize', ask);
})();
