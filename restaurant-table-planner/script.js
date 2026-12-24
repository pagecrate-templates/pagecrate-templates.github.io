/* Tijela. Nothing here needs editing: dishes, prices, hours and times are all read from index.html. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');
  const moves = document.documentElement.classList.contains('move');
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
  const put = d => { d.n++; const p = plate(d); draw(); fly(p); };
  const spot = p => { const a = area.getBoundingClientRect(), v = n => parseFloat(p.el.style.getPropertyValue(n)); return { x: a.left + v('--x'), y: a.top + v('--y'), s: v('--d'), r: v('--r') }; };
  const ghost = (p, t) => { const g = document.createElement('div'); g.className = 'ghost'; g.append(p.el.firstChild.cloneNode()); g.style.cssText = `left:${t.x}px;top:${t.y}px;width:${t.s}px;height:${t.s}px`; document.body.append(g); return g; };
  function fly(p) {                                     // from the dish you tapped, over to the table
    if (!moves) return;
    const t = spot(p), c = area.parentNode.getBoundingClientRect(), r = p.d.el.getBoundingClientRect();
    if (c.bottom < 0 || r.bottom < 0) return;
    const g = ghost(p, t), dx = r.left + r.width * .5 - t.x - t.s / 2, dy = Math.min(r.top + r.height / 2, innerHeight) - t.y - t.s / 2, up = Math.min(-40, dy * .1 - 60);
    p.el.classList.add('wait');
    g.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.1,.3,1)' });
    g.firstChild.animate([{ transform: `scale(.25) rotate(${t.r - 160}deg)`, opacity: 0 }, { opacity: 1, offset: .16 }, { transform: `translateY(${up}px) scale(1.22) rotate(${t.r - 30}deg)`, offset: .62, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `scale(1) rotate(${t.r}deg)`, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => {
      g.remove(); p.el.classList.remove('wait');
      p.el.firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(.94,.97) rotate(-2deg)' }, { transform: 'scale(1.015) rotate(1deg)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    };
  }
  function clear(p) {                                   // lifted off and carried away
    if (!moves) return;
    const t = spot(p), g = ghost(p, t);
    g.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px) scale(1.08)', opacity: 1, offset: .3 }, { transform: 'translate(60px,-220px) scale(.9) rotate(24deg)', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.4,0,.7,.4)' }).onfinish = () => g.remove();
  }
  const take = (d, p) => {
    p = p || onTable.findLast(p => p.d === d); if (!p) return;
    const had = document.activeElement; d.n--; clear(p); onTable.splice(onTable.indexOf(p), 1); p.el.remove(); draw();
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

  const bill = $('#bill'); let said = '';
  function write(text) {                                // the waiter writes it on the cloth
    if (text === said) return; const old = said.split('\n'); said = text;
    bill.replaceChildren(...text.split('\n').flatMap((t, i) => { const s = document.createElement('span'); s.textContent = t; if (moves && t !== old[i]) s.style.animation = `pen ${.25 + t.length * .022}s ${i * .4 + .1}s linear both`; return i ? ['\n', s] : [s]; }));
  }

  function draw() {
    const on = dishes.filter(d => d.n), sum = on.reduce((a, d) => a + d.n * d.price, 0);
    dishes.forEach(d => { d.less.hidden = !d.n; d.less.textContent = d.n > 1 ? `${d.n} on, take one off` : 'Take it off'; d.el.classList.toggle('on', d.n > 0); });
    $('#g-num').textContent = guests;
    const seats = $('#seats'); while (seats.children.length > guests) seats.lastChild.remove(); while (seats.children.length < guests) seats.append(document.createElement('i'));
    const plates = on.filter(d => d.menu !== 'drinks').reduce((a, d) => a + d.n * d.serves, 0), want = Math.round(guests * perPerson), left = want - plates;
    const advice = left > 1 ? `Room for ${left} more.` : left === 1 ? 'Room for one more.' : left >= -2 ? "That's about right." : "That's a feast.";
    write(!on.length ? `The olives are on us.\nTables of ${guests} share about ${want}.` : `${money(sum)}${guests > 1 ? `, or ${money(Math.ceil(sum / guests))} each` : ''}\n${advice}`);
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

  /* ---------- Movement. None of this runs for people who ask their device for less of it. ---------- */
  if (!moves) return;
  const lift = (el, step, from = 0) => {               // split a line into words that rise one after another
    const w = el.textContent.trim().split(/\s+/);
    el.replaceChildren(...w.flatMap((t, i) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; s.style.animationDelay = from + i * step + 'ms'; return i ? [' ', s] : [s]; }));
  };
  lift($('h1'), 90, 250); lift($('.room p'), 28); lift($('.where b'), 90);
  const big = $('.big'); big.setAttribute('aria-label', big.textContent); big.replaceChildren(...[...big.textContent].map((c, i) => { const s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true'); s.textContent = c; s.style.animationDelay = i * 60 + 'ms'; return s; }));
  $$('#hours tr').forEach((r, i) => r.style.setProperty('--i', i)); $$('.say .f').forEach((f, i) => f.style.setProperty('--i', i));
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .2 });
  $$('.cloth, .room p, .where, #hours, .say, .big').forEach(e => seen.observe(e));
  tabs.addEventListener('click', () => $$('.panel:not([hidden]) .dish').forEach((d, i) => d.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 28, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })));

  /* Photos drift a little slower than the page */
  const drift = [['.hero picture img', .16], ['.fire img', -.07], ['.wide img', -.07]].map(([s, k]) => ({ el: $(s), box: $(s).parentNode, k }));
  let due = false;
  const onScroll = () => { due = false; const H = innerHeight; drift.forEach(d => { const r = d.box.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return; const at = d.k > 0 ? -r.top : r.top + r.height / 2 - H / 2; d.el.style.translate = `0 ${(at * d.k).toFixed(1)}px`; }); };
  addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* Steam off the rice, sparks off the grill: drawn only while you can see them */
  const air = (canvas, rate, shrink, make, paint) => {
    const c = canvas.getContext('2d'), bits = []; let on = false, last = 0, owe = 0, W, H;
    const size = () => { const r = canvas.getBoundingClientRect(); W = canvas.width = Math.round(r.width / shrink); H = canvas.height = Math.round(r.height / shrink); };
    const tick = t => {
      if (!on || document.hidden) { last = 0; return; }
      const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t; owe += dt * rate;
      while (owe > 1) { owe--; bits.push(make(W, H)); }
      c.clearRect(0, 0, W, H);
      for (let i = bits.length; i--;) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } b.x += (b.vx + Math.sin(b.t * b.w + b.p) * b.sway) * dt; b.y += b.vy * dt; paint(c, b, b.t / b.life); }
      requestAnimationFrame(tick);
    };
    const go = () => { if (on && !document.hidden) { last = 0; requestAnimationFrame(tick); } };
    size(); addEventListener('resize', size); document.addEventListener('visibilitychange', go);
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) go(); }).observe(canvas);
  };
  const R = (a, b) => a + Math.random() * (b - a);
  const puff = document.createElement('canvas'); puff.width = puff.height = 128;
  { const c = puff.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,240,.5)'); g.addColorStop(.45, 'rgba(255,250,240,.2)'); g.addColorStop(1, 'rgba(255,250,240,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  air($('#steam'), 9, 5, (W, H) => ({ x: W * R(.16, .84), y: H * R(.42, .72), vx: R(-1.5, 2.5), vy: -H * R(.07, .13), sway: 4, w: R(.6, 1.3), p: R(0, 6), t: 0, life: R(3.5, 6), s: Math.max(H, W * .5) * R(.13, .26), r: R(0, 6), turn: R(-.25, .25) }),
    (c, b, k) => { const s = b.s * (1 + k * 1.7); c.save(); c.globalAlpha = .8 * Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 1.4; c.translate(b.x, b.y); c.rotate(b.r + b.turn * b.t); c.drawImage(puff, -s * .34, -s, s * .68, s * 2); c.restore(); });
  const spark = getComputedStyle($('.fire'));
  air($('#sparks'), 18, 2, (W, H) => ({ x: W * (parseFloat(spark.getPropertyValue('--fx')) / 100 + R(-.035, .035)), y: H * parseFloat(spark.getPropertyValue('--fy')) / 100, vx: R(-8, 16), vy: -H * R(.12, .34), sway: 22, w: R(2, 5), p: R(0, 6), t: 0, life: R(.8, 2.3), s: R(.7, 2) }),
    (c, b, k) => { c.globalAlpha = 1 - k * k; c.fillStyle = k < .4 ? '#FFE3A0' : '#FF8A2B'; c.beginPath(); c.arc(b.x, b.y, b.s, 0, 7); c.fill(); });
})();
