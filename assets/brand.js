/* ==========================================================================
   كواليس — مكان واحد لتغيير البراند
   --------------------------------------------------------------------------
   غيّر القيم تحت وكل حاجة في الموقع بتتغير معاها: الاسم في الترويسة،
   العنوان، الفوتر، لينك الواتساب، الإيميل، اسم البراند التجريبي في الديمو.
   مفيش أي اسم براند مكتوب في HTML أو CSS — كله من هنا.
   ========================================================================== */
window.KAWALIS = {
  name: "كواليس",
  name_en: "KAWALIS",
  tagline: "قايمة وطلبات للمطاعم",
  whatsapp: "201016605274",          // بصيغة دولية، من غير + ومن غير صفر
  email: "ziad.zio.dev@gmail.com",
  area: "الجيزة، مصر",
  year: "2026",
  demo_shop: "حارة برجر",
  wa_default: "أهلًا، شفت موقع كواليس وعايز أعرف أكتر عن نظام الطلبات.",

  // العرض اللي بيظهر في البوب أب أول زيارة — غيّر الأرقام أو التاريخ هنا وبس
  promo: {
    enabled: true,
    discount: 20,              // نسبة الخصم
    ends: "2027-01-05",        // آخر يوم للعرض (YYYY-MM-DD) — البوب أب بيقف لوحده بعد التاريخ ده
    wa_text: "أهلًا، عايز أستفيد من عرض رأس السنة (خصم {discount}%)."
  }
};

(function () {
  var B = window.KAWALIS;

  function waLink(text) {
    return "https://wa.me/" + B.whatsapp + "?text=" + encodeURIComponent(text || B.wa_default);
  }

  function apply() {
    // الاسم في العنوان
    if (document.title.indexOf("%BRAND%") > -1) {
      document.title = document.title.replace(/%BRAND%/g, B.name);
    }

    // أي عنصر فيه data-brand بياخد اسم البراند
    document.querySelectorAll("[data-brand]").forEach(function (el) {
      el.textContent = B.name;
    });
    document.querySelectorAll("[data-brand-en]").forEach(function (el) {
      el.textContent = B.name_en;
    });
    document.querySelectorAll("[data-brand-tagline]").forEach(function (el) {
      el.textContent = B.tagline;
    });
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = B.year;
    });

    // كل لينكات الواتساب
    document.querySelectorAll("a[data-wa]").forEach(function (a) {
      a.href = waLink(a.getAttribute("data-wa-text"));
      a.target = "_blank";
      a.rel = "noopener";
    });

    // الإيميل
    document.querySelectorAll("a[data-email]").forEach(function (a) {
      a.href = "mailto:" + B.email + "?subject=" + encodeURIComponent("استفسار عن " + B.name);
      a.textContent = B.email;
    });

    // نص الإيميل لو ظاهر في مكان تاني
    document.querySelectorAll("[data-email-text]").forEach(function (el) {
      el.textContent = B.email;
    });

    // اسم البراند التجريبي في الديمو
    document.querySelectorAll("[data-demo-shop]").forEach(function (el) {
      el.textContent = B.demo_shop;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }

  // للاستخدام من سكربتات الصفحات
  window.KAWALIS_WA = waLink;
})();
