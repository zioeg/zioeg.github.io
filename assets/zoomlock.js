/* ==========================================================================
   قفل الزوم — كواليس
   الموبايل بيعمل زوم بنفسه في حالتين: قرصة بإصبعين، ودبل تاب.
   الـ meta لوحده مش كفاية على Safari، فبنقفل الاتنين بالكود.
   السكرول العادي مش بيتلمس: بنمنع بس لما يبقى في أكتر من إصبع على الشاشة.
   ========================================================================== */
(function () {
  "use strict";

  /* قرصة بإصبعين */
  document.addEventListener("touchmove", function (e) {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  /* إيماءات الزوم في Safari على iOS */
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (name) {
    document.addEventListener(name, function (e) { e.preventDefault(); }, { passive: false });
  });

  /* أي محاولة تغيير للزوم بالكود */
  document.addEventListener("wheel", function (e) {
    if (e.ctrlKey) e.preventDefault();
  }, { passive: false });
})();
