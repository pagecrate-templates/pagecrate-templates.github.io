"use strict";
// Turns the treatment plan on the page into a one-page PDF, in the browser, with the PDF's built-in Helvetica.
// It reads the visible plan, so the PDF always matches the page (and the business name shown on it). Same approach as the roofer's quote PDF.
(function () {
  var btn = document.getElementById("pdf");
  if (!btn) return;
  var txt = function (s, r) { var e = (r || document).querySelector(s); return e ? e.textContent.trim() : ""; };
  var safe = function (s) { // Latin-1 only, with PDF's own special characters escaped
    return s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^\x20-\x7e\xa0-\xff]/g, "?").replace(/[\\()]/g, "\\$&");
  };
  var wrap = function (s, max) {
    var out = [""];
    s.split(/\s+/).forEach(function (w) { var i = out.length - 1; if ((out[i] + " " + w).length > max && out[i]) out.push(w); else out[i] = (out[i] + " " + w).trim(); });
    return out;
  };

  btn.addEventListener("click", function () {
    var ops = [];
    var put = function (x, y, size, s, bold, gray) { ops.push("BT /F" + (bold ? 2 : 1) + " " + size + " Tf " + (gray ? "0.36 g" : "0.15 g") + " " + x + " " + y + " Td (" + safe(s) + ") Tj ET"); };
    // Right-aligned money: digits and $ are 0.556 em wide in Helvetica, the comma 0.278, space 0.278.
    var money = function (y, size, s) { var w = 0; s.split("").forEach(function (c) { w += /[\d$]/.test(c) ? 0.556 : /[, ]/.test(c) ? 0.278 : 0.5; }); put((562 - w * size).toFixed(1), y, size, s, true); };
    var rule = function (y, w) { ops.push("0.7 G " + w + " w 50 " + y + " m 562 " + y + " l S"); };

    put(50, 730, 20, txt(".logo"), true);
    put(50, 712, 10, txt("[data-phone]"), false, true);
    put(50, 676, 15, sample ? "Sample treatment plan" : "Your starting plan", true);
    put(50, 660, 10, "From the treatment planner on " + new Date().toLocaleDateString("en-US", { dateStyle: "long" }), false, true);
    ops.push("0.72 0.47 0.35 rg 50 646 512 3 re f");
    var y = 626;
    Array.prototype.forEach.call(document.querySelectorAll("#plan-out li"), function (d) {
      put(50, y, 11, txt("a", d), true); money(y, 11, txt(".amt", d));
      wrap(txt("p", d), 92).forEach(function (l) { y -= 12; put(50, y, 9, l, false, true); });
      y -= 9; rule(y, 0.5); y -= 17;
    });
    put(50, y - 6, 14, "Rough total", true); money(y - 6, 14, txt(".total b"));
    y -= 36;
    wrap("This is a starting point, not medical advice, a diagnosis or a quote. Doses, sessions and prices are confirmed with a licensed provider at your consultation. Results vary from person to person.", 98).forEach(function (l) { put(50, y, 9, l, false, true); y -= 12; });

    var body = ops.join("\n"), objs = [
      "<</Type/Catalog/Pages 2 0 R/Lang(en-US)>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>",
      "<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 5 0 R/F2 6 0 R>>>>/Contents 4 0 R>>",
      "<</Length " + body.length + ">>\nstream\n" + body + "\nendstream",
      "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>", "<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>"];
    var pdf = "%PDF-1.4\n", at = [];
    objs.forEach(function (o, i) { at.push(pdf.length); pdf += i + 1 + " 0 obj\n" + o + "\nendobj\n"; });
    var xref = pdf.length;
    pdf += "xref\n0 7\n0000000000 65535 f \n" + at.map(function (n) { return String(n).padStart(10, "0") + " 00000 n \n"; }).join("") + "trailer\n<</Size 7/Root 1 0 R>>\nstartxref\n" + xref + "\n%%EOF";
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([Uint8Array.from(pdf, function (c) { return c.charCodeAt(0); })], { type: "application/pdf" }));
    a.download = "treatment-plan.pdf";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
  });
})();
