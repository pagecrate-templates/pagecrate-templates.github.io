/* Counts page visits, where they came from, and store clicks. Totals only: no cookies, nothing about the visitor is stored. */
(() => {
  if (location.hostname !== 'pagecrate-templates.github.io' || navigator.webdriver) return;
  try { if (location.hash === '#me') localStorage.setItem('pc-me', '1'); if (localStorage.getItem('pc-me')) return; } catch (e) {}
  const hit = k => fetch('https://abacus.jasoncameron.dev/hit/pagecrate-site/' + k.slice(0, 64), { mode: 'no-cors', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {});
  const page = location.pathname.split('/')[1] || 'home';
  let from = 'direct';
  if (document.referrer) {
    const h = new URL(document.referrer).hostname;
    from = h === location.hostname ? '' : (['reddit', 'youtube', 'pinterest', 'google', 'bing', 'duckduckgo', 'instagram', 'gumroad', 'github'].find(s => h.includes(s)) || 'other');
  }
  hit('page-' + page);
  if (from) hit('from-' + from);
  addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="gumroad.com"]'); if (a) hit('store-' + page); }, true);
})();
