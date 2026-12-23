/* Tijela. Nothing here needs editing: dishes, prices, hours and times are all read from index.html. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = n => '$' + (n % 1 ? n.toFixed(2) : n);

  /* ---------- The tiled wall ---------- */
  const wall = $('#wall');
  const patterns = [                                   // quarter turns for the tile in column x, row y
    (x, y) => [[2, 3], [1, 0]][y % 2][x % 2],
    (x, y) => (x + y) % 2,
    (x, y) => [[0, 1], [3, 2]][y % 2][x % 2],
    (x, y) => (x + 2 * y) % 4,
    () => 0
  ];
  let tiles = [], cols = 0, now = 0;
  const arrange = (k, from) => tiles.forEach(t => {
    const want = patterns[k](t.x, t.y), have = ((t.r % 4) + 4) % 4;
    t.r += ((want - have + 4) % 4) || (from ? 4 : 0);
    t.el.style.setProperty('--d', from && !still ? Math.hypot(t.x - from.x, t.y - from.y) * 55 + 'ms' : '0ms');
    t.el.style.setProperty('--r', t.r);
  });
  const build = () => {
    const n = +getComputedStyle(wall).getPropertyValue('--n');
    if (n === cols) return;
    cols = n; tiles.forEach(t => t.el.remove()); tiles = [];
    const count = { 4: 11, 10: 28, 12: 38, 16: 55 }[n] || n * 3;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div'); el.className = 'tile'; el.setAttribute('aria-hidden', 'true');
      wall.append(el); tiles.push({ el, r: 0 });
    }
    const w = wall.getBoundingClientRect(), s = w.width / n;
    tiles.forEach(t => { const b = t.el.getBoundingClientRect(); t.x = Math.round((b.left - w.left) / s); t.y = Math.round((b.top - w.top) / s); });
    arrange(now);
  };
  build(); addEventListener('resize', build);
  wall.addEventListener('click', e => {
    const t = tiles.find(t => t.el === e.target);
    if (t) arrange(now = (now + 1) % patterns.length, t);
  });
  if (matchMedia('(hover:hover)').matches) wall.addEventListener('pointerover', e => {
    const t = tiles.find(t => t.el === e.target);
    if (t && !still) { t.el.style.setProperty('--d', '0ms'); t.el.style.setProperty('--r', ++t.r); }
  });
  if (!still) requestAnimationFrame(() => setTimeout(() => arrange(now, tiles[0]), 350));

  /* ---------- Menu tabs ---------- */
  const panels = $$('.panel'), tabs = $('#tabs');
  tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Menus');
  const show = id => {
    panels.forEach(p => p.hidden = p.id !== id);
    $$('button', tabs).forEach(b => { const on = b.dataset.for === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  };
  panels.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.for = p.id; b.id = 'tab-' + p.id;
    b.textContent = $('.when strong', p).textContent.replace('.', '');
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', p.id);
    p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
    b.onclick = () => show(p.id); tabs.append(b);
  });
  tabs.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const bs = $$('button', tabs), n = bs[(bs.indexOf(document.activeElement) + d + bs.length) % bs.length];
    n.focus(); n.click();
  });
  show(panels.some(p => p.id === 'dinner') ? 'dinner' : panels[0].id);

  $('#diet').hidden = false;
  $('#diet').addEventListener('change', () => {
    const need = $$('#diet input:checked').map(i => i.value);
    $$('.dish').forEach(d => d.hidden = !need.every(t => d.dataset.tags.split(' ').includes(t)));
    $$('.course').forEach(c => c.hidden = !$$('.dish', c).some(d => !d.hidden));
  });

  /* ---------- Your table ---------- */
  let guests = 2;
  const card = $('#table'), perPerson = +card.dataset.perPerson || 2.5;
  const dishes = $$('.dish').map(el => {
    const h = $('h4', el).cloneNode(true); $$('abbr', h).forEach(a => a.remove());
    const d = { el, name: h.textContent.trim(), price: parseFloat($('.price', el).textContent.replace(/[^\d.]/g, '')), menu: el.closest('.panel').id, serves: +el.dataset.serves || 1, n: 0 };
    const s = document.createElement('div'); s.className = 'step none'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', d.name);
    s.innerHTML = '<button type="button" class="less">&minus;</button><output>0</output><button type="button" class="more">+</button>';
    $('.less', s).setAttribute('aria-label', 'Remove one ' + d.name); $('.more', s).setAttribute('aria-label', 'Add ' + d.name);
    $('.less', s).onclick = () => { d.n = Math.max(0, d.n - 1); if (!d.n) $('.more', s).focus(); draw(); };
    $('.more', s).onclick = () => { d.n++; draw(); };
    d.step = s; el.append(s); return d;
  });
  card.hidden = false;
  const setGuests = n => { guests = Math.min(10, Math.max(1, n)); $('#people').value = guests; draw(); };
  $('#g-less').onclick = () => setGuests(guests - 1);
  $('#g-more').onclick = () => setGuests(guests + 1);
  $('#people').onchange = e => setGuests(+e.target.value);

  function draw() {
    const on = dishes.filter(d => d.n), sum = on.reduce((a, d) => a + d.n * d.price, 0), count = on.reduce((a, d) => a + d.n, 0);
    dishes.forEach(d => { $('output', d.step).textContent = d.n; d.step.classList.toggle('none', !d.n); });
    $('#g-num').textContent = guests;
    $('#picked').replaceChildren(...on.map(d => {
      const li = document.createElement('li');
      [d.n + ' ×', d.name, money(d.n * d.price)].forEach(t => { const s = document.createElement('span'); s.textContent = t; li.append(s); });
      return li;
    }));
    const plates = on.filter(d => d.menu !== 'drinks').reduce((a, d) => a + d.n * d.serves, 0), want = Math.round(guests * perPerson), left = want - plates;
    $('#advice').textContent = !plates ? `Most tables of ${guests} share about ${want} plates.`
      : left > 1 ? `Room for about ${left} more plates.` : left === 1 ? 'Room for one more plate.'
      : left >= -2 ? "That's about right." : "That's a feast. You'll be taking some home.";
    $('#sum').textContent = money(sum);
    $('#each').textContent = money(Math.ceil(sum / guests));
    const text = on.map(d => `${d.n} × ${d.name}`).join(', ');
    $('#order').value = text ? `${text} (about ${money(sum)})` : '';
    $('#ticket').hidden = !text; $('#t-text').textContent = text ? text + '. About ' + money(sum) + '.' : '';
    $('#tray-n').textContent = `${count} added, ${money(sum)}`;
    tray(); check();
  }
  let inMenu = false, cardSeen = false;
  const tray = () => $('#tray').hidden = !(inMenu && !cardSeen && dishes.some(d => d.n));
  new IntersectionObserver(([e]) => { inMenu = e.isIntersecting; tray(); }).observe($('.menu-main'));
  new IntersectionObserver(([e]) => { cardSeen = e.isIntersecting; tray(); }).observe(card);

  /* ---------- Hours, "open now" and booking times ---------- */
  const table = $('#hours'), days = {}, mins = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
  $$('tr[data-day]', table).forEach(r => days[r.dataset.day] = ['lunch', 'dinner'].filter(k => r.dataset[k]).map(k => { const [a, b] = r.dataset[k].split('-').map(mins); return { k, a, b }; }));
  const clock = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: table.dataset.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const today = `${p.year}-${p.month}-${p.day}`, dow = s => new Date(s + 'T12:00:00Z').getUTCDay(), t = p.hour * 60 + +p.minute, d0 = dow(today);
  $(`tr[data-day="${d0}"]`, table)?.classList.add('today');
  const open = days[d0]?.find(s => t >= s.a && t < s.b), next = days[d0]?.find(s => t < s.a);
  let line = open ? `Open now, until ${clock(open.b)}` : next ? `Opens today at ${clock(next.a)}` : '';
  if (!line) for (let i = 1; i < 8; i++) { const k = (d0 + i) % 7; if (days[k]?.length) { line = `Closed now. Opens ${i === 1 ? 'tomorrow' : $(`tr[data-day="${k}"] th`, table).textContent} at ${clock(days[k][0].a)}`; break; } }
  if (line) $('#status').textContent = line;

  const date = $('#date'), time = $('#time'), hint = $('#hint');
  const plus = (s, n) => new Date(Date.parse(s + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  date.min = today; date.max = plus(today, 60);
  const slots = s => (days[dow(s)] || []).flatMap(v => { const o = []; for (let m = v.a; m <= v.b - 60; m += 30) if (s !== today || m > t + 30) o.push({ m, k: v.k }); return o; });
  let first = today; while (!slots(first).length && first < date.max) first = plus(first, 1);
  date.value = first;
  const fill = () => {
    const was = time.value, list = date.value ? slots(date.value) : [];
    time.replaceChildren(new Option(list.length ? 'Choose' : 'No tables', ''));
    for (const k of ['lunch', 'dinner']) {
      const l = list.filter(s => s.k === k); if (!l.length) continue;
      const g = document.createElement('optgroup'); g.label = k[0].toUpperCase() + k.slice(1);
      l.forEach(s => { const o = new Option(clock(s.m)); o.dataset.k = k; g.append(o); }); time.append(g);
    }
    if ([...time.options].some(o => o.value === was)) time.value = was;
    check();
  };
  function check() {
    const k = time.selectedOptions[0]?.dataset.k, off = [...new Set(dishes.filter(d => d.n && d.menu !== 'drinks' && k && d.menu !== k).map(d => d.name))];
    let m = '';
    if (date.value && !slots(date.value).length) m = date.value === today ? "We've no more tables today. Pick another day." : "We're closed that day. Pick another one.";
    else if (off.length) m = `At ${k} we don't cook: ${off.join(', ')}. Pick another time, or change your plates.`;
    hint.textContent = m; hint.hidden = !m;
  }
  date.onchange = fill; time.onchange = check; fill(); draw();

  /* ---------- Sending the form ---------- */
  const form = $('#form'), sent = $('#sent'); form.noValidate = true;
  const say = (el, msg) => {
    let e = $('.err', el.parentNode); el.classList.toggle('bad', !!msg); el.setAttribute('aria-invalid', !!msg);
    if (!msg) { e?.remove(); el.removeAttribute('aria-describedby'); return; }
    if (!e) { e = document.createElement('span'); e.className = 'err'; e.id = el.id + '-err'; el.after(e); el.setAttribute('aria-describedby', e.id); }
    e.textContent = msg;
  };
  const words = { date: 'Pick a day we are open', time: 'Pick a time', name: 'Tell us your name', phone: 'Add a phone number', email: 'Check the email address' };
  form.addEventListener('input', e => e.target.classList.contains('bad') && e.target.validity.valid && say(e.target, ''));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = $$('[required]', form).filter(i => { const no = !i.validity.valid || !i.value.trim(); say(i, no ? words[i.name] : ''); return no; });
    if (bad.length) return bad[0].focus();
    if (form.access_key.value.startsWith('YOUR_')) { sent.textContent = "The form works. Add your free Web3Forms key and requests like this one will arrive in your email."; return; }
    const b = $('button[type=submit]', form); b.disabled = true; sent.textContent = 'Sending your request.';
    try {
      const r = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      if (!r.ok) throw 0;
      sent.textContent = `Thanks, ${form.elements.name.value.trim()}. We'll call or email to confirm your table.`;
    } catch { sent.textContent = "That didn't send. Please try again, or call us."; }
    b.disabled = false;
  });

  /* ---------- Photos open as they come into view ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('figure').forEach(f => io.observe(f));
})();
