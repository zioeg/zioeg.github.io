/* ==========================================================================
   كواليس — حاسبة العمولة
   كل الحساب من الأرقام اللي صاحب المحل بيكتبها بنفسه.
   مفيش رقم من عندنا ومفيش وعد — بنضرب ونعرض.
   ========================================================================== */
(function () {
  "use strict";

  var orders = document.getElementById("cOrders");
  var avg = document.getElementById("cAvg");
  var pct = document.getElementById("cPct");
  var outMonth = document.getElementById("cMonth");
  var outYear = document.getElementById("cYear");
  var note = document.getElementById("cNote");
  if (!orders || !avg || !pct || !outMonth || !outYear) return;

  function num(el, max) {
    var v = parseFloat(String(el.value).replace(",", "."));
    if (!isFinite(v) || v < 0) v = 0;
    if (max != null && v > max) v = max;
    return v;
  }

  function money(n) {
    return Math.round(n).toLocaleString("en-US") + " ج.م";
  }

  function paint() {
    var n = num(orders, 1000000);
    var a = num(avg, 1000000);
    var p = num(pct, 100);

    var month = n * a * p / 100;
    var year = month * 12;

    outMonth.textContent = money(month);
    outYear.textContent = money(year);

    if (n === 0 || a === 0 || p === 0) {
      note.textContent = "كمّل الأرقام فوق عشان تشوف الحساب.";
    } else {
      note.textContent = n.toLocaleString("en-US") + " طلب × " +
        Math.round(a).toLocaleString("en-US") + " ج.م × " + p + " في المية — الحسبة على أرقامك إنت.";
    }
  }

  [orders, avg, pct].forEach(function (el) {
    el.addEventListener("input", paint);
    el.addEventListener("change", paint);
  });

  paint();
})();

/* شريط واتساب اللي تحت: يظهر بعد ما زرار أول الصفحة يغيب،
   ويستخبى وهو حاسبة العمولة على الشاشة عشان ما يغطّيش زرارها. */
(function () {
  "use strict";
  var bar = document.querySelector(".sticky-wa");
  var heroBtn = document.querySelector(".hero .btn--wa");
  var calc = document.getElementById("calc");
  if (!bar || !heroBtn || !("IntersectionObserver" in window)) return;

  bar.style.transition = "transform .18s ease, opacity .18s ease";
  function show(on) {
    bar.style.transform = on ? "none" : "translateY(120%)";
    bar.style.opacity = on ? "1" : "0";
    bar.style.pointerEvents = on ? "auto" : "none";
    bar.setAttribute("aria-hidden", on ? "false" : "true");
  }

  var heroOut = false, calcOn = false;
  function paint() { show(heroOut && !calcOn); }

  show(false);

  new IntersectionObserver(function (entries) {
    heroOut = !entries[0].isIntersecting;
    paint();
  }, { threshold: 0.6 }).observe(heroBtn);

  if (calc) {
    new IntersectionObserver(function (entries) {
      calcOn = entries[0].isIntersecting;
      paint();
    }, { threshold: 0 }).observe(calc);
  }
})();
