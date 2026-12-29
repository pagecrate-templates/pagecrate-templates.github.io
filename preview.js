/* Preview pages only: keeps the "get this template" link in reach once you scroll. Words and price come from the link already on the page. */
(() => {
  const links = [...document.querySelectorAll('a[href*="gumroad.com/l/"]')]; if (!links.length) return;
  const bar = document.createElement('a'); bar.href = links[0].href; bar.className = 'pv-bar'; bar.textContent = links[0].textContent.replace('This is a template demo. ', '').replace('Get it for', 'Get this template,');
  const css = document.createElement('style');
  css.textContent = '.pv-bar{position:fixed;z-index:60;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translate(-50%,90px);visibility:hidden;background:#181715;color:#fff;font:700 16px/1.2 system-ui,sans-serif;letter-spacing:0;padding:14px 22px;border-radius:99px;text-decoration:none;white-space:nowrap;box-shadow:0 0 0 1.5px rgba(255,255,255,.55),0 6px 20px rgba(0,0,0,.28);transition:transform .35s cubic-bezier(.22,1,.36,1),visibility .35s}.pv-bar.on{transform:translate(-50%,0);visibility:visible}.pv-bar:hover{text-decoration:underline;text-underline-offset:4px}@media(prefers-reduced-motion:reduce){.pv-bar{transition:none}}.pv-end{position:relative;z-index:2;clear:both;background:#F0C64B;color:#223B2D;font:400 18px/1.5 system-ui,sans-serif;letter-spacing:0;text-align:left;text-transform:none;padding:48px 24px 56px;display:grid;gap:40px 64px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}.pv-end>div{max-width:560px;min-width:0}.pv-end p{margin:0 0 12px;font:inherit;color:inherit;max-width:none}.pv-end .pv-h{font-weight:700;font-size:clamp(28px,4vw,38px);line-height:1.1;margin-bottom:16px}.pv-end .pv-s{font-weight:700}.pv-end a{color:#223B2D;font-weight:700;text-underline-offset:4px}.pv-end a.pv-buy{display:inline-block;margin-top:12px;background:#223B2D;color:#fff;font-size:19px;padding:15px 26px;border-radius:6px;text-decoration:none}.pv-end a.pv-buy:hover{text-decoration:underline}.pv-n{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px}.pv-n a{font-size:16px;line-height:1.3}.pv-n img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;margin:0 0 8px;border-radius:0}'
    /* The local business pages have their own call bar at the bottom on phones, so ours sits above it */
    + (document.querySelector('.pv-top') ? '@media(max-width:1000px){.pv-bar.pv-bar{display:block;bottom:calc(74px + env(safe-area-inset-bottom));font-size:15px;padding:11px 18px}.pv-bar:not(.on){transform:translate(-50%,150px)}.pv-end{padding-bottom:120px}}' : '');
  document.head.append(css); document.body.append(bar);
  const free = /free/.test(bar.textContent), price = free ? 'Free' : (bar.textContent.match(/\$\d+/) || [''])[0];
  /* The links at the end of the page say the same thing as the panel below, so the panel replaces them */
  links.slice(1).filter(a => a.href === bar.href).forEach(a => { (a.closest('div[style*="#181715"]') || a).style.display = 'none'; });
  const next = free
    ? [['plumber-website', 'Plumber', '$29'], ['dental-website', 'Dentist', '$29'], ['3d-home-builder', '3D home builder', '$49']]
    : [['3d-home-builder', '3D home builder', '$49'], ['3d-coffee-roaster', '3D coffee roaster', '$49'], ['restaurant-table-planner', 'Restaurant', '$29'], ['hair-salon-website', 'Hair salon', 'free']];
  const here = location.pathname.split('/')[1], end = document.createElement('aside'); end.className = 'pv-end'; end.setAttribute('aria-label', 'About this template');
  end.innerHTML = `<div><p class="pv-h">This website is a template</p><p>${free ? 'Download it, change the words and photos, and put it online. Use it on as many sites as you like.' : 'Change the name, words and photos, and put it online as your own or a client’s.'}</p><p>You get the whole site as HTML files in a zip, with a setup guide. ${free ? 'It costs nothing.' : price + ' once, no monthly fee.'}</p><a class="pv-buy" href="${bar.href}">${bar.textContent}</a></div><div><p class="pv-s">${free ? 'For another business' : 'Other templates'}</p><div class="pv-n">${next.filter(n => n[0] !== here).slice(0, 3).map(n => `<a href="/${n[0]}/"><img src="/${n[0]}/cover.jpg" width="1280" height="720" alt="" loading="lazy">${n[1]}, ${n[2]}</a>`).join('')}</div><p><a href="/">See all the templates</a></p></div>`;
  document.body.append(end); links.push(end.querySelector('.pv-buy'));
  let due = false;
  const look = () => { due = false;
    const typing = document.activeElement && document.activeElement.matches('input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea,select');
    const seen = links.some(a => { const r = a.getBoundingClientRect(); return r.height && r.top < innerHeight && r.bottom > 0; });
    bar.classList.toggle('on', scrollY > innerHeight * .5 && !seen && !typing); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(look); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('focusin', ask); addEventListener('focusout', ask); addEventListener('resize', ask);
})();
