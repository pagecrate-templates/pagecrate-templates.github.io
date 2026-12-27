(function () {
  "use strict";
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var path = location.pathname.split("/").pop() || "index.html";

  // One number animation for the whole site. With reduced motion it goes straight to the end.
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  window.tween = function (ms, draw) {
    var t0, id, late, stop = function () { cancelAnimationFrame(id); clearTimeout(late); };
    if (still.matches || document.hidden) { draw(1); return stop; }
    late = setTimeout(function () { stop(); draw(1); }, ms + 300); // browsers pause frames in background tabs; the number must still arrive
    id = requestAnimationFrame(function step(t) {
      t0 = t0 || t; var k = Math.min((t - t0) / ms, 1);
      draw(k === 1 ? 1 : 1 - Math.pow(1 - k, 4)); if (k < 1) id = requestAnimationFrame(step); else clearTimeout(late);
    });
    return stop;
  };


  $("a[href]").forEach(function (a) { if (a.getAttribute("href") === path) a.setAttribute("aria-current", "page"); });

  var menu = document.querySelector(".menu");
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) menu.open = false; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.open) { menu.open = false; menu.firstElementChild.focus(); } });

  // Before/after: a range input is the control, so keyboard and touch work for free.
  var slider = function (f) {
    var r = f.querySelector("input"), raf, touched = false, at = 50;
    var set = function (v) { at = v; f.style.setProperty("--x", v + "%"); };
    // The line chases the finger: instant up close, smooth when you tap somewhere far away.
    var chase = function () { var gap = r.value - at; if (Math.abs(gap) < 0.3) { set(Number(r.value)); raf = 0; return; } set(at + gap * 0.28); raf = requestAnimationFrame(chase); };
    r.step = "any";
    r.addEventListener("input", function () {
      if (!touched) { touched = true; cancelAnimationFrame(raf); raf = 0; }
      if (still.matches) set(Number(r.value)); else if (!raf) raf = requestAnimationFrame(chase);
    });
    if (still.matches || !window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || touched) return;
      io.disconnect();
      var t0;
      set(100); // the old roof, then one wipe to the middle
      raf = requestAnimationFrame(function step(t) {
        if (touched) return;
        t0 = t0 || t; var k = Math.min(Math.max(t - t0 - 650, 0) / 1400, 1); // after the curtain has opened
        set(100 - 50 * (1 - Math.pow(1 - k, 4))); if (k < 1) raf = requestAnimationFrame(step);
      });
    }, { threshold: 0.3 });
    io.observe(f);
  };
  $("[data-ba]").forEach(slider);


  var form = document.getElementById("quote");
  if (!form) return;
  var ok = function (i) {
    if (i.name === "phone") return /^1?\d{10}$/.test(i.value.replace(/\D/g, ""));
    return i.name === "zip" ? /^\d{5}$/.test(i.value.trim()) : !!i.value.trim();
  };
  var check = function (i) {
    var good = ok(i), err = document.getElementById(i.getAttribute("aria-describedby"));
    i.setAttribute("aria-invalid", String(!good)); err.textContent = good ? "" : err.dataset.msg; return good;
  };
  var req = $("[required]", form);
  req.forEach(function (i) { i.addEventListener("input", function () { if (i.getAttribute("aria-invalid") === "true") check(i); }); });

  // Cost calculator: the math runs here, and the range is only sent if the visitor sends the form.
  var calc = document.getElementById("calc"), estimate = "";
  if (calc) {
    var C = JSON.parse(calc.dataset.calc), out = calc.querySelector(".range"), said = calc.querySelector("output"), shown = [0, 0], stop = function () {}, talk;
    var money = function (n) { return "$" + (Math.round(n / 100) * 100).toLocaleString("en-US"); };
    var tell = function (a, b) { clearTimeout(talk); talk = setTimeout(function () { said.textContent = a + ". " + b; }, 500); }; // read out once, not on every frame
    var work = function () {
      var f = calc.elements, size = Number(f.size.value);
      if (!(size >= C.min_sqft && size <= C.max_sqft)) {
        f.size.setAttribute("aria-invalid", "true"); estimate = "";
        stop(); out.firstChild.textContent = "Enter a size from " + C.min_sqft.toLocaleString("en-US") + " to " + C.max_sqft.toLocaleString("en-US") + " sq ft."; out.lastChild.textContent = "";
        tell(out.firstChild.textContent, "");
        return;
      }
      f.size.removeAttribute("aria-invalid");
      var pitch = C.pitch[f.pitch.value], mat = C.material[f.material.value], st = C.stories[f.stories.value], lay = C.layers[f.layers.value];
      var sq = Math.ceil(size * pitch[1] / 100), total = sq * (mat[1] + pitch[2] + st[1] + lay[1]) + C.fixed;
      var lo = total * (1 - C.spread), hi = total * (1 + C.spread), range = money(lo) + " to " + money(hi), from = shown;
      stop();
      stop = window.tween(from[0] ? 450 : 900, function (k) { // starts from whatever is on screen, so quick changes never jump
        shown = [from[0] + (lo - from[0]) * k, from[1] + (hi - from[1]) * k];
        out.firstChild.textContent = money(shown[0]) + " to " + money(shown[1]);
      });
      out.classList.remove("new"); if (from[0]) { void out.offsetWidth; out.classList.add("new"); }
      out.lastChild.textContent = "About " + sq + " squares of roof (" + (sq * 100).toLocaleString("en-US") + " sq ft).";
      tell(range, out.lastChild.textContent);
      estimate = range + ". " + size + " sq ft, stories: " + st[0] + ", steepness: " + pitch[0] + ", " + mat[0] + ", old layers: " + lay[0];
    };
    work();
    calc.addEventListener("input", work);
    calc.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  // Storm checklist: what was ticked goes along with the request, and only then.
  var walk = document.getElementById("walk");
  if (walk) walk.addEventListener("change", function () {
    var on = $("input:checked", walk), say = walk.querySelector("output"), urgent = on.some(function (i) { return i.hasAttribute("data-urgent"); });
    estimate = on.length ? "Storm checklist: " + on.map(function (i) { return i.value; }).join(", ") : "";
    if (say.classList.contains("urgent") !== urgent || !say.dataset.n !== !on.length) // only when the advice itself changes
      if (!still.matches) $("b, span", say).forEach(function (e, i) { e.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: i * 50, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" }); });
    say.dataset.n = on.length || "";
    say.classList.toggle("urgent", urgent);
    say.firstChild.textContent = urgent ? "Call today." : on.length ? "Worth a free look." : "Nothing ticked yet.";
    say.lastChild.textContent = urgent ? "Water can get in, or already is. Photograph it, keep people out from under it, and call us to get it covered." :
      on.length ? "These are common signs of hail or wind damage. Take photos with today's date, then send us the list." :
      "If everything looks normal but the hail was bigger than an inch, it's still worth a look.";
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = req.filter(function (i) { return !check(i); }), f = form.elements, btn = form.querySelector("button"), oops = form.querySelector(".formerr");
    oops.textContent = "";
    if (bad.length) {
      if (!still.matches) bad.forEach(function (i) { i.animate([{ transform: "none" }, { transform: "translateX(-4px)" }, { transform: "translateX(3px)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); });
      bad[0].focus(); return;
    }
    btn.setAttribute("aria-busy", "true"); btn.disabled = true; btn.textContent = "Sending";
    fetch(form.action, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({
      access_key: f.access_key.value, subject: f.subject.value, botcheck: f.botcheck.checked, name: f.name.value, phone: f.phone.value, zip: f.zip.value, what: f.what.value, estimate: estimate, page: path }) })
      .then(function (r) { return r.json(); }).then(function (d) { if (!d.success) throw {}; })
      .then(function () {
        var s = form.querySelector(".sent"), name = f.name.value.trim().split(" ")[0];
        s.textContent = "Thanks, " + name + ". We have your request and will call you back the same working day.";
        s.hidden = false; form.classList.add("done"); s.focus();
      })
      .catch(function (d) {
        var first;
        Object.keys(d.fields || {}).forEach(function (k) {
          var i = f[k], err = i && document.getElementById(i.getAttribute("aria-describedby"));
          if (!err) return;
          i.setAttribute("aria-invalid", "true"); err.textContent = d.fields[k]; first = first || i;
        });
        if (first) first.focus(); else oops.textContent = d.error || "That didn't send. Check your connection and try again, or call us.";
      })
      .then(function () { btn.disabled = false; btn.removeAttribute("aria-busy"); btn.textContent = "Book my inspection"; });
  });
})();
