// Plays each section's entrance once, when it scrolls into view. Looks are in motion.css.
// Only things still below the screen are ever hidden, and only by this script. No scroll listeners, no libraries.
(function () {
  "use strict";
  var top = document.querySelector(".top");
  if (!window.IntersectionObserver) return;

  // Compact header: a 1px marker above it leaves the screen, so nothing runs while scrolling.
  var mark = document.createElement("i");
  mark.setAttribute("aria-hidden", "true"); mark.style.cssText = "display:block;height:1px;margin-bottom:-1px";
  top.before(mark);
  new IntersectionObserver(function (e) { top.classList.toggle("stuck", !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }, { rootMargin: "48px 0px 0px" }).observe(mark);

  // Home page on a phone: the call and booking bar waits until the first screen has scrolled away.
  var open = document.querySelector(".open");
  if (open) new IntersectionObserver(function (e) { document.body.classList.toggle("past", !e[0].isIntersecting); }).observe(open);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // [what, kind, its moving parts (default: itself), extra class]
  var SCENES = [
    [".work .head, .work .note, .walk .two > div, .more", "slide"],
    [".answers dl", "wipe", "div"],
    [".estimate .stick", "slide", "h2, p, h3"],
    [".paper", "lay", "details, .total, .btn"],
    [".ba", "curtain"],
    ["h2.mask", "mask", ".w > span"],
    [".storm .lede > div, .chalk .two > div:first-child, .close .wrap > div", "rise", "p, .acts"],
    [".storm .lede > img", "photo", null, "from-right"],
    [".close .wrap > img, .day .pair img", "photo"],
    [".reviews .wrap", "rise", "blockquote"],
    [".areas ul", "wipe", "li"],
    [".steps", "rise", "li"],
    [".cols", "wipe", ":scope > div"],
    [".walk fieldset", "wipe", ".tick"],
    [".faq .two > div", "wipe", "details"],
    [".local .two > div", "rise", "p"],
    [".near .wrap", "rise", "p, h3, .inline"],
    [".pj article > img", "photo", null, "from-left"],
    [".pj article > div", "rise", ":scope > *"],
    [".sq", "chalk"],
    [".fgrid", "rise", ":scope > div"],
  ];
  // The gaps shrink as a list goes on, so a group moves as one wave and long lists don't drag.
  var delay = function (i) { return Math.round(420 * (1 - Math.pow(0.84, i))); };

  var play = function (el) {
    el.classList.add("in");
    el.querySelectorAll("[data-count]").forEach(count);
    if (el.matches(".m-chalk")) chalk(el);
  };
  var seen = new IntersectionObserver(function (list) {
    list.forEach(function (e) { if (e.isIntersecting) { seen.unobserve(e.target); play(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  // A fast scroll can carry a section past the screen between two frames, so the observer never sees it.
  // When scrolling stops, anything already above the screen plays at once (no scroll listener while moving).
  var waiting = [];
  var sweep = function () {
    waiting = waiting.filter(function (el) {
      if (el.classList.contains("in")) return false;
      if (el.getBoundingClientRect().bottom > 0) return true;
      seen.unobserve(el); el.classList.add("in", "m-now"); return false;
    });
  };
  addEventListener("scrollend", sweep);

  function count(n) { // "$15,673" or "10": the final text is put back exactly as it was
    var end = n.textContent, goal = Number(end.replace(/\D/g, ""));
    if (!goal || !window.tween) return;
    n.dataset.count = end; n.style.display = "inline-block"; n.style.minWidth = n.offsetWidth + "px";
    window.tween(goal > 100 ? 1300 : 900, function (k) { n.textContent = k === 1 ? end : end.replace(/[\d,]+/, Math.round(goal * k).toLocaleString("en-US")); });
  }
  function chalk(el) { // the box first, then each hit, with the tally following along
    var t = el.querySelector("text"), end = t.textContent, rings = el.querySelectorAll(".ring:not(.box)");
    rings.forEach(function (r, i) {
      var at = 800 + i * 170;
      r.style.setProperty("--d", at + "ms"); r.previousElementSibling.style.setProperty("--d", at - 60 + "ms");
      setTimeout(function () { t.textContent = i + 1 === rings.length ? end : i + 1; }, at + 260);
    });
    t.textContent = "0";
  }

  var fold = innerHeight, found = [];
  SCENES.forEach(function (s) {
    document.querySelectorAll(s[0]).forEach(function (el) {
      if (el.getBoundingClientRect().top >= fold) found.push([el, s]); // measured first, changed after: no forced layout
    });
  });
  found.forEach(function (f) {
    var el = f[0], s = f[1], parts = s[2] ? el.querySelectorAll(s[2]) : [el];
    parts.forEach(function (p, i) { p.classList.add("mi"); p.style.setProperty("--d", delay(i) + "ms"); });
    el.classList.add("m", "m-" + s[1]);
    if (s[3]) el.classList.add(s[3]);
    seen.observe(el); waiting.push(el);
  });
  if (!("onscrollend" in window)) setInterval(sweep, 1000); // Safari before 18.2
  // Tabbing into something that hasn't played yet shows it at once.
  document.addEventListener("focusin", function (e) {
    for (var el = e.target.closest(".m"); el; el = el.parentElement && el.parentElement.closest(".m")) if (!el.classList.contains("in")) { seen.unobserve(el); el.classList.add("in", "m-now"); }
  });

  // Roof day: each step lights up as it reaches the middle of the screen.
  var day = document.querySelector(".day ol");
  if (day && day.getBoundingClientRect().top >= fold) {
    day.classList.add("m-steps");
    var steps = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { steps.unobserve(e.target); e.target.classList.add("on"); } });
    }, { rootMargin: "0px 0px -32% 0px" });
    day.querySelectorAll("li").forEach(function (li) { steps.observe(li); });
  }
})();
