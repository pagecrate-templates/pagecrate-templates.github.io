// Slide and scroll animations. The page lists its own moves in window.MOVE (at the end of index.html):
//   { ease, ms, moves: [["selector", "kind", { ms, gap, by, delay, color, with }], ...] }
// gap = milliseconds between neighbours that arrive together, with = the parent whose arrival starts them all. "words <kind>" moves a heading word by word.
// Only things still below the screen are touched, and they get their normal look back when the move ends, so if this file
// doesn't load, or the visitor prefers less motion, the page is simply still.
(function () {
  "use strict";
  var M = window.MOVE;
  if (!M || !Element.prototype.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var OPEN = "inset(-20% -20% -20% -20%)";
  var KIND = {
    up: function (b) { return { translate: ["0 " + (b || 70) + "px", "0 0"], opacity: [0, 1] }; },
    drop: function (b) { return { translate: ["0 -" + (b || 90) + "px", "0 0"], opacity: [0, 1] }; },
    left: function (b) { return { translate: ["-" + (b || 120) + "px 0", "0 0"], opacity: [0, 1] }; },
    right: function (b) { return { translate: [(b || 120) + "px 0", "0 0"], opacity: [0, 1] }; },
    enterleft: function () { return { translate: ["-100% 0", "0 0"] }; },
    enterright: function () { return { translate: ["100% 0", "0 0"] }; },
    fade: function () { return { opacity: [0, 1] }; },
    pop: function (b) { return { scale: [b || 0.5, 1], opacity: [0, 1] }; },
    slam: function (b) { return { scale: [b || 1.7, 1], rotate: ["-6deg", "0deg"], opacity: [0, 1] }; },
    swing: function () { return { translate: ["0 80px", "0 0"], rotate: ["9deg", "0deg"], opacity: [0, 1] }; },
    tilt: function () { return { translate: ["0 140px", "0 0"], rotate: ["-9deg", "0deg"], opacity: [0, 1] }; },
    stretch: function (b) { return { scale: [(b || 0.62) + " 1", "1 1"], opacity: [0, 1], transformOrigin: ["0 50%", "0 50%"] }; },
    grow: function () { return { scale: ["1 0", "1 1"], transformOrigin: ["50% 100%", "50% 100%"] }; },
    wiperight: function () { return { clipPath: ["inset(-20% 100% -20% -20%)", OPEN] }; },
    wipeleft: function () { return { clipPath: ["inset(-20% -20% -20% 100%)", OPEN] }; },
    wipeup: function () { return { clipPath: ["inset(100% -20% -20% -20%)", OPEN] }; },
    wipedown: function () { return { clipPath: ["inset(-20% -20% 100% -20%)", OPEN] }; }
  };
  // tied to the scroll position itself: 0 when the picture's top edge enters the screen, 1 when its bottom edge leaves
  var TIED = {
    drift: { scale: ["1.16", "1.16"], translate: ["0 -7%", "0 7%"] },
    zoom: { scale: ["1.3", "1"], easing: "cubic-bezier(.3,.6,.4,1)" },
    clear: { opacity: [1, 0.75, 0, 0], offset: [0, 0.25, 0.62, 1] }
  };
  var waiting = [], tied = [], h = innerHeight, main = document.querySelector("main");
  if (main) main.style.overflowX = "clip"; // things that wait beside the page must not make it wider
  function wait(el, frames, o) {
    var a = el.animate(frames, { duration: o.ms || M.ms || 800, easing: o.ease || M.ease || "cubic-bezier(.22,1,.36,1)", fill: "both" });
    a.pause();
    waiting.push({ el: o.watch || (o.with && el.closest(o.with)) || el, a: a, o: o, group: o.words, end: o.end, img: [].slice.call(el.querySelectorAll("img")) });
    return a;
  }
  function assign(a, b) { for (var k in b) a[k] = b[k]; a.id = b.id || b; return a; }
  function words(el) {
    var out = [];
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 1 && c.tagName !== "BR") return walk(c);
        if (c.nodeType !== 3 || !c.nodeValue.trim()) return;
        var f = document.createDocumentFragment();
        c.nodeValue.split(/(\s+)/).forEach(function (w) {
          if (!w.trim()) { if (w) f.appendChild(document.createTextNode(w)); return; }
          var s = document.createElement("span"); s.style.display = "inline-block"; s.textContent = w; f.appendChild(s); out.push(s);
        });
        n.replaceChild(f, c);
      });
    })(el);
    return out;
  }
  function draw(el, o) { // a line draws itself; solid shapes fade in after it
    if (getComputedStyle(el).fill !== "none" || !el.getTotalLength) return wait(el, KIND.fade(), assign({ delay: 700 }, o));
    var n = Math.ceil(el.getTotalLength()) + 1;
    wait(el, { strokeDasharray: [n + " " + n, n + " " + n], strokeDashoffset: [n, 0] }, assign({ ease: "cubic-bezier(.65,0,.35,1)" }, o));
  }
  function cover(el, o) { // a flat panel stands in front of the picture and slides off it
    var c = document.createElement("div"), s = getComputedStyle(el), to = o.by || "101% 0";
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:absolute;inset:0;z-index:2;pointer-events:none;background:" + o.color;
    if (s.position === "static") el.style.position = "relative";
    el.style.overflow = "hidden"; el.appendChild(c);
    wait(c, { translate: ["0 0", to] }, assign({ watch: el, ease: "cubic-bezier(.65,0,.35,1)", end: function () { c.remove(); } }, o));
  }
  function count(el, o) { // 91° runs down to 72°
    var t = el.textContent, to = parseFloat(t), a = wait(el, { opacity: [1, 1] }, o);
    waiting[waiting.length - 1].start = function () {
      var t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, Math.max(0, (now - t0) / (o.ms || 1500))), v = Math.round(o.from + (to - o.from) * (1 - Math.pow(1 - k, 3)));
        el.textContent = k < 1 ? t.replace(/\d+/, v) : t;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    };
    return a;
  }
  M.moves.forEach(function (m) {
    var o = m[2] || {}, kind = m[1], split = /^words /.test(kind);
    if (split) kind = kind.slice(6);
    [].forEach.call(document.querySelectorAll(m[0]), function (el, i) {
      if (TIED[kind]) {
        var box = el.closest(".pic") || el.parentElement, a;
        if (kind === "clear") {
          var c = document.createElement("div"); c.setAttribute("aria-hidden", "true");
          c.style.cssText = "position:absolute;inset:0;pointer-events:none;background:" + o.color;
          box = el; if (getComputedStyle(el).position === "static") el.style.position = "relative"; el.appendChild(c); el = c;
        }
        box.style.overflow = "hidden";
        a = el.animate(TIED[kind], { duration: 1000, fill: "both" }); a.pause(); tied.push({ box: box, a: a });
        return;
      }
      var r = el.getBoundingClientRect();
      if (r.top < h * 0.96 || !el.getClientRects().length) return; // already on screen, or not shown
      if (kind === "draw") return draw(el, o);
      if (kind === "cover") return cover(el, o);
      if (kind === "count") return count(el, o);
      var k = kind === "sides" ? ((el.classList.contains("me") || (!o.chat && i % 2)) ? "right" : "left") : kind;
      if (split) words(el).forEach(function (w) { wait(w, KIND[k](o.by), assign({ watch: el, words: el }, o)); });
      else wait(el, KIND[k](o.by), o);
    });
  });
  // a picture that is still loading gets a moment to arrive, or its entrance would be over before it is there
  function ready(w, go) {
    var left = w.img.filter(function (i) { return i.getClientRects().length && !i.complete; }).length, done = false;
    if (!left) return go();
    function once() { if (!done) { done = true; go(); } }
    w.img.forEach(function (i) { i.addEventListener("load", function () { if (!--left) once(); }, { once: true }); });
    setTimeout(once, 1500);
  }
  function play(w, n) {
    w.a.effect.updateTiming({ delay: (w.o.delay || 0) + n * (w.o.gap === undefined ? 70 : w.o.gap) });
    ready(w, function () { w.a.play(); });
    if (w.start) w.start();
    w.a.onfinish = function () { w.a.cancel(); if (w.end) w.end(); };
  }
  function look() {
    var line = h * 0.86, last = scrollY + h > document.documentElement.scrollHeight - 8, go = [], groups = [];
    waiting = waiting.filter(function (w) {
      var r = w.el.getBoundingClientRect();
      if (r.bottom < 0 && r.height) { w.a.cancel(); if (w.end) w.end(); return false; } // jumped past it
      // browsers don't fetch lazy pictures that are clipped away or parked beside the page, so ask for them a screen early
      if (r.top < h * 2.5) w.img.forEach(function (i) { i.loading = "eager"; });
      if (r.top < line || last) { go.push(w); return false; }
      return true;
    });
    go.forEach(function (w) { // neighbours from the same rule that arrive together follow each other
      var g = groups.filter(function (x) { return x.o === (w.o.id || w.o) && x.p === w.group; })[0];
      if (!g) groups.push(g = { o: w.o.id || w.o, p: w.group, n: 0 });
      play(w, g.n++);
    });
    tied.forEach(function (t) {
      var r = t.box.getBoundingClientRect();
      if (r.bottom > -h && r.top < 2 * h) t.a.currentTime = 1000 * Math.min(0.9999, Math.max(0, (h - r.top) / (h + r.height)));
    });
  }
  var busy = false;
  function soon() { if (!busy) { busy = true; requestAnimationFrame(function () { busy = false; look(); }); } }
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", function () { h = innerHeight; soon(); });
  addEventListener("load", soon);
  document.addEventListener("focusin", function (e) { // never leave someone typing into a field they can't see yet
    waiting = waiting.filter(function (w) { if (!w.el.contains(e.target)) return true; play(w, 0); return false; });
  });
  addEventListener("beforeprint", function () { waiting.forEach(function (w) { w.a.cancel(); if (w.end) w.end(); }); waiting = []; });
  look();
})();
