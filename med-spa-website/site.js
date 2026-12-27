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
      set(100); // the before, then one slow wipe to the middle
      raf = requestAnimationFrame(function step(t) {
        if (touched) return;
        t0 = t0 || t; var k = Math.min(Math.max(t - t0 - 650, 0) / 1600, 1);
        set(100 - 50 * (1 - Math.pow(1 - k, 4))); if (k < 1) raf = requestAnimationFrame(step);
      });
    }, { threshold: 0.3 });
    io.observe(f);
  };
  $("[data-ba]").forEach(slider);

  // Results: the filter buttons hide cases by treatment.
  var box = document.querySelector("[data-gallery] .wrap"), filterBy = "";
  var applyFilter = function () {
    var shown = 0;
    $("article", box).forEach(function (a) { a.hidden = !!filterBy && a.dataset.t !== filterBy; if (!a.hidden) shown++; });
    document.getElementById("f-none").hidden = shown > 0;
  };
  $(".filters button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBy = btn.dataset.f;
      $(".filters button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === btn)); });
      if (document.startViewTransition && !still.matches) document.startViewTransition(applyFilter); else applyFilter();
    });
  });

  // Treatment planner: the math runs here, and the plan is only sent if the visitor sends the form.
  var plan = "", planner = document.getElementById("planner");
  if (planner) {
    var P = JSON.parse(planner.dataset.plan), out = planner.querySelector(".total"), list = document.getElementById("plan-out"), shown = [0, 0], stop = function () {}, talk;
    var area = document.getElementById("p-area"), areaSel = document.getElementById("p-area-s");
    var usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
    var work = function () {
      var picked = $("input:checked", planner).map(function (i) { return i.value; }), rows = [], lo = 0, hi = 0;
      area.hidden = picked.indexOf("hair") < 0;
      P.concerns.forEach(function (c) { if (picked.indexOf(c.id) >= 0) rows.push({ t: c.t, slug: c.slug, why: c.why, lo: c.lo, hi: c.hi, label: c.label }); });
      if (picked.indexOf("hair") >= 0) { var a = P.hair.areas[areaSel.value]; rows.push({ t: P.hair.t, slug: P.hair.slug, why: P.hair.why + " " + a[0] + ".", lo: a[1], hi: a[1], label: P.hair.label.toLowerCase() + ", " + a[0].toLowerCase() }); }
      rows.forEach(function (r) { lo += r.lo; hi += r.hi; });
      list.replaceChildren.apply(list, rows.map(function (r, i) {
        var li = document.createElement("li"), h = document.createElement("a"), p = document.createElement("p"), m = document.createElement("span");
        h.href = path.replace(/\/[^\/]*$/, "/") + r.slug + location.search; h.textContent = r.t; p.textContent = r.why; m.className = "amt";
        m.textContent = r.lo === r.hi ? usd(r.lo) : usd(r.lo) + " to " + usd(r.hi);
        li.append(h, m, p);
        if (!still.matches) li.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 360, delay: i * 50, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
        return li;
      }));
      document.getElementById("pdf").hidden = !rows.length;
      stop();
      if (!rows.length) { out.firstChild.textContent = "Tick something to see a plan."; out.lastChild.textContent = ""; plan = ""; shown = [0, 0]; return; }
      var from = shown;
      stop = window.tween(from[0] ? 450 : 800, function (k) { // starts from what's on screen, so quick changes never jump
        shown = [from[0] + (lo - from[0]) * k, from[1] + (hi - from[1]) * k];
        out.firstChild.textContent = (lo === hi ? usd(shown[0]) : usd(shown[0]) + " to " + usd(shown[1]));
      });
      out.lastChild.textContent = "Rough total for a first visit or first series" + (P.sample ? ", at sample prices." : ".");
      clearTimeout(talk); talk = setTimeout(function () { out.setAttribute("aria-label", out.firstChild.textContent + ". " + rows.length + " treatments suggested."); }, 500);
      plan = ("Planner: " + rows.map(function (r) { return r.label + " (" + r.t + ")"; }).join("; ") + ". Rough total " + usd(lo) + (lo === hi ? "" : " to " + usd(hi))).slice(0, 400);
    };
    var asked = document.getElementById(location.hash.slice(1)); // from "What's bothering you?" on the home page
    if (asked && asked.type === "checkbox" && planner.contains(asked)) asked.checked = true;
    work();
    planner.addEventListener("input", work);
    planner.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  var form = document.getElementById("book");
  if (!form) return;
  var chips = document.getElementById("f-t"), consent = form.elements.consent;
  var ok = function (i) {
    if (i === chips) return $("input:checked", chips).length > 0;
    if (i === consent) return consent.checked;
    if (i.name === "phone") return /^1?\d{10}$/.test(i.value.replace(/\D/g, ""));
    if (i.name === "email") return !i.value.trim() || /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(i.value.trim());
    return !!i.value.trim();
  };
  var check = function (i) {
    var good = ok(i), err = document.getElementById(i.getAttribute("aria-describedby"));
    i.setAttribute("aria-invalid", String(!good)); err.textContent = good ? "" : err.dataset.msg; return good;
  };
  var req = [chips, form.elements.name, form.elements.phone, form.elements.email, consent];
  req.forEach(function (i) { i.addEventListener(i === chips || i === consent ? "change" : "input", function () { if (i.getAttribute("aria-invalid") === "true") check(i); }); });
  var label = form.querySelector("button").textContent;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = req.filter(function (i) { return !check(i); }), f = form.elements, btn = form.querySelector("button"), oops = form.querySelector(".formerr");
    oops.textContent = "";
    if (bad.length) {
      if (!still.matches) bad.forEach(function (i) { i.animate([{ transform: "none" }, { transform: "translateX(-4px)" }, { transform: "translateX(3px)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); });
      (bad[0] === chips ? chips.querySelector("input") : bad[0]).focus(); return;
    }
    var picked = $("input:checked", chips).map(function (i) { return i.value; });
    var data = { access_key: f.access_key.value, subject: f.subject.value, botcheck: f.botcheck.checked, name: f.name.value, phone: f.phone.value, email: f.email.value, treatments: picked.join(", "), day: f.day.value, time: f.time.value, visit: form.querySelector("[name=visit]:checked").value, consent: consent.checked, plan: plan, page: path };
    btn.setAttribute("aria-busy", "true"); btn.disabled = true; btn.textContent = "Sending";
    fetch(form.action, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); }).then(function (d) { if (!d.success) throw {}; })
      .then(function () {
        var s = form.querySelector(".sent"), name = f.name.value.trim().split(" ")[0];
        s.textContent = "Thanks, " + name + ". We have your request and will call or text within one working day.";
        s.hidden = false; form.classList.add("done"); s.focus();
      })
      .catch(function (d) {
        var first;
        Object.keys(d.fields || {}).forEach(function (k) {
          var i = k === "treatments" ? chips : f[k], err = i && i.getAttribute && document.getElementById(i.getAttribute("aria-describedby"));
          if (!err) return;
          i.setAttribute("aria-invalid", "true"); err.textContent = d.fields[k]; first = first || i;
        });
        if (first) (first === chips ? chips.querySelector("input") : first).focus(); else oops.textContent = d.error || "That didn't send. Check your connection and try again, or call us.";
      })
      .then(function () { btn.disabled = false; btn.removeAttribute("aria-busy"); btn.textContent = label; });
  });
})();
