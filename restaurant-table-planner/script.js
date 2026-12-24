/* Tijela. Nothing here needs editing: dishes, prices, hours and times are all read from index.html. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');
  
  const money = n => '$' + (n % 1 ? n.toFixed(2) : n);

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
    b.textContent = $('.when strong', p).textContent;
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
  const section = $('#table'), area = $('#plates'), perPerson = +section.dataset.perPerson || 2.5;
  const dishes = $$('.dish').map(el => {
    const h = $('h4', el).cloneNode(true); $$('abbr', h).forEach(a => a.remove());
    const d = { el, name: h.textContent.trim(), price: parseFloat($('.price', el).textContent.replace(/[^\d.]/g, '')), menu: el.closest('.panel').id, serves: +el.dataset.serves || 1, plate: el.dataset.plate, size: el.dataset.size, n: 0 };
    const add = document.createElement('button'), less = document.createElement('button');
    add.type = less.type = 'button'; add.className = 'add'; less.className = 'less'; less.hidden = true;
    add.setAttribute('aria-label', 'Add ' + d.name); less.setAttribute('aria-label', 'Take off one ' + d.name);
    add.onclick = () => put(d); less.onclick = () => take(d);
    d.less = less; el.append(add, less); return d;
  });
  const free = { name: 'Olives, on the house', plate: 'olives', size: 's' };
  const setGuests = n => { guests = Math.min(10, Math.max(1, n)); $('#people').value = guests; draw(); };
  $('#g-less').onclick = () => setGuests(guests - 1);
  $('#g-more').onclick = () => setGuests(guests + 1);
  $('#people').onchange = e => setGuests(+e.target.value);

  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const onTable = [];
  const plate = d => {
    const el = document.createElement(d === free ? 'span' : 'button'); el.className = 'plate new' + (d === free ? ' free' : '');
    if (d.plate.startsWith('glass-')) { const g = document.createElement('i'); g.className = 'glass'; g.style.setProperty('--c', '#' + d.plate.slice(6)); el.append(g); }
    else { const i = new Image(560, 560); i.src = `img/plates/${d.plate}.webp`; i.alt = d === free ? d.name : ''; el.append(i); }
    if (d !== free) { el.type = 'button'; el.title = 'Take it off'; el.setAttribute('aria-label', 'Take off ' + d.name); }
    const p = { d, el, r: (rnd() - .5) * 26, jx: rnd() - .5, jy: rnd() - .5 };
    if (d !== free) el.onclick = () => take(d, p);
    onTable.push(p); area.append(el); return p;
  };
  const put = d => { d.n++; plate(d); draw(); };
  const take = (d, p) => {
    p = p || onTable.findLast(p => p.d === d); if (!p) return;
    const had = document.activeElement; d.n--; onTable.splice(onTable.indexOf(p), 1); p.el.remove(); draw();
    if (had === p.el || (had === d.less && !d.n)) $('.add', d.el).focus({ preventScroll: true });
  };
  const SIZE = { s: .74, m: 1, l: 1.26 };
  function lay() {                                     // the biggest plates that still fit on the cloth
    const W = area.clientWidth, H = area.clientHeight, gap = .07; if (!W || !H) return;
    let rows, d = Math.min(H / 1.26, 250);
    for (; d > 24; d *= .96) {
      rows = [[]]; let x = 0;
      for (const p of onTable) { const s = SIZE[p.d.size] * d; if (x + s > W && x) { rows.push([]); x = 0; } rows.at(-1).push(p); x += s + gap * d; }
      if (rows.reduce((a, r) => a + Math.max(...r.map(p => SIZE[p.d.size])) * d * .97, 0) <= H + 2) break;
    }
    const tall = rows.map(r => Math.max(...r.map(p => SIZE[p.d.size])) * d * .97); let y = (H - tall.reduce((a, b) => a + b, 0)) / 2;
    rows.forEach((r, k) => {
      const spare = W - r.reduce((a, p) => a + SIZE[p.d.size] * d, 0), g = Math.min(spare / (r.length + 1), d * .22); let x = (W - (W - spare) - g * (r.length - 1)) / 2;
      r.forEach(p => { const s = SIZE[p.d.size] * d, slack = tall[k] - s;
        p.el.style.cssText = `--d:${s}px;--x:${x + p.jx * g * .3}px;--y:${y + slack / 2 + p.jy * Math.max(0, slack) * .9}px;--r:${p.r}deg`; x += s + g; });
      y += tall[k];
    });
    requestAnimationFrame(() => requestAnimationFrame(() => onTable.forEach(p => p.el.classList.remove('new'))));
  }
  new ResizeObserver(lay).observe(area);

  function draw() {
    const on = dishes.filter(d => d.n), sum = on.reduce((a, d) => a + d.n * d.price, 0);
    dishes.forEach(d => { d.less.hidden = !d.n; d.less.textContent = d.n > 1 ? `${d.n} on, take one off` : 'Take it off'; d.el.classList.toggle('on', d.n > 0); });
    $('#g-num').textContent = guests;
    $('#seats').replaceChildren(...Array.from({ length: guests }, () => document.createElement('i')));
    const plates = on.filter(d => d.menu !== 'drinks').reduce((a, d) => a + d.n * d.serves, 0), want = Math.round(guests * perPerson), left = want - plates;
    const advice = left > 1 ? `Room for ${left} more.` : left === 1 ? 'Room for one more.' : left >= -2 ? "That's about right." : "That's a feast.";
    $('#bill').textContent = !on.length ? `The olives are on us.\nTables of ${guests} share about ${want}.` : `${money(sum)}${guests > 1 ? `, or ${money(Math.ceil(sum / guests))} each` : ''}\n${advice}`;
    const text = on.map(d => `${d.n} × ${d.name}`).join(', ');
    $('#order').value = text ? `${text} (about ${money(sum)})` : '';
    $('#ticket').hidden = !text; $('#t-text').textContent = text ? `${on.map(d => (d.n > 1 ? d.n + ' × ' : '') + d.name).join(', ')}. About ${money(sum)} before tax and tip.` : '';
    lay(); check();
  }

  /* ---------- Hours, "open now" and booking times ---------- */
  const table = $('#hours'), days = {}, mins = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
  $$('tr[data-day]', table).forEach(r => days[r.dataset.day] = ['lunch', 'dinner'].filter(k => r.dataset[k]).map(k => { const [a, b] = r.dataset[k].split('-').map(mins); return { k, a, b }; }));
  const clock = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: table.dataset.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const today = `${p.year}-${p.month}-${p.day}`, dow = s => new Date(s + 'T12:00:00Z').getUTCDay(), t = p.hour * 60 + +p.minute, d0 = dow(today);
  $(`tr[data-day="${d0}"]`, table)?.classList.add('today');
  const all = Object.values(days).flat(), from = Math.min(...all.map(s => s.a)), to = Math.max(...all.map(s => s.b));
  $$('tr[data-day]', table).forEach(r => {              // draw each day's hours to scale
    const list = days[r.dataset.day], cells = $$('td', r); if (!list.length) return;
    const track = document.createElement('td'); track.className = 'track';
    list.forEach((s, i) => { const b = document.createElement('span'); b.className = 'bar'; b.textContent = cells[i]?.textContent || ''; b.style.left = (s.a - from) / (to - from) * 100 + '%'; b.style.width = (s.b - s.a) / (to - from) * 100 + '%'; track.append(b, ' '); });
    cells.forEach(c => c.remove()); r.append(track);
  });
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
    time.replaceChildren(new Option(list.length ? 'a time' : 'no tables', ''));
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
  date.onchange = fill; time.onchange = check; fill();

  /* ---------- Sending the form ---------- */
  const form = $('#form'), sent = $('#sent'); form.noValidate = true;
  const say = (el, msg) => {
    let e = $('.err', el.parentNode); el.classList.toggle('bad', !!msg); el.setAttribute('aria-invalid', !!msg);
    if (!msg) { e?.remove(); el.removeAttribute('aria-describedby'); return; }
    if (!e) { e = document.createElement('span'); e.className = 'err'; e.id = el.id + '-err'; el.parentNode.append(e); el.setAttribute('aria-describedby', e.id); }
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

  plate(free); draw();
})();
