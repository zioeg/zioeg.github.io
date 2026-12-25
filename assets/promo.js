/* ==========================================================================
   كواليس — بوب أب العرض (أول زيارة بس)
   الأرقام كلها من window.KAWALIS.promo — متكتبش رقم هنا.
   ========================================================================== */
(function () {
  "use strict";

  var B = window.KAWALIS;
  var P = B && B.promo;
  var KEY = "kw_promo_dismissed_v1";

  if (!P || !P.enabled) return;

  function dismissed() {
    try { return !!localStorage.getItem(KEY); } catch (e) { return false; }
  }

  // آخر لحظة في يوم العرض — بعدها البوب أب بيقف لوحده
  function endMoment() {
    if (!P.ends) return null;
    var d = new Date(P.ends + "T23:59:59");
    return isNaN(d.getTime()) ? null : d;
  }

  function expired() {
    var end = endMoment();
    return end ? Date.now() > end.getTime() : false;
  }

  function endLabel() {
    var end = endMoment();
    if (!end) return "";
    try {
      return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(end);
    } catch (e) {
      return P.ends;
    }
  }

  function waText() {
    return P.wa_text.replace("{discount}", P.discount);
  }

  function build() {
    var el = document.createElement("div");
    el.className = "promo";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "promoTitle");
    el.innerHTML =
      '<div class="promo__card">' +
        '<button class="promo__x" type="button" aria-label="إغلاق">✕</button>' +
        '<div class="promo__badge">عرض رأس السنة</div>' +
        '<h2 id="promoTitle">خصم <span class="promo__num">' + P.discount + '%</span><br>بمناسبة رأس السنة</h2>' +
        '<p>على نظام الطلبات: قايمة، طلبات، وشاشة طلبات.' +
          (endLabel() ? ' العرض ساري لحد <b>' + endLabel() + "</b>." : "") +
        "</p>" +
        '<a class="btn btn--wa btn--block" href="https://wa.me/' + B.whatsapp + "?text=" + encodeURIComponent(waText()) + '" target="_blank" rel="noopener">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.9 8.9 0 0 1-4-1L3 20l1.1-5.1a8.4 8.4 0 0 1-1.1-4A8.4 8.4 0 0 1 11.5 2 8.4 8.4 0 0 1 21 11.5Z" stroke-linejoin="round"/></svg>' +
          'احجز العرض على واتساب</a>' +
        '<button class="promo__later" type="button">مش دلوقتي</button>' +
      "</div>";
    document.body.appendChild(el);
    return el;
  }

  function close(el) {
    el.classList.add("is-closing");
    setTimeout(function () { el.remove(); }, 160);
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    document.body.style.overflow = "";
  }

  function show() {
    var el = build();
    document.body.style.overflow = "hidden";
    var card = el.querySelector(".promo__card");
    card.setAttribute("tabindex", "-1");
    card.style.outline = "none";
    card.focus({ preventScroll: true });

    el.addEventListener("click", function (e) {
      if (e.target === el || e.target.closest(".promo__x") || e.target.closest(".promo__later")) close(el);
    });
    document.addEventListener("keydown", function onKey(e) {
      if (e.key === "Escape") { close(el); document.removeEventListener("keydown", onKey); }
    });
    el.addEventListener("click", function (e) {
      if (e.target.closest("a")) { try { localStorage.setItem(KEY, String(Date.now())); } catch (err) {} }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (dismissed() || expired()) return;
    setTimeout(function () {
      if (!expired()) show();
    }, 900);
  });
})();
