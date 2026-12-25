/* ==========================================================================
   كواليس — شاشة المحل (ديمو)
   بتقرا الطلبات اللي اتخزنت في المتصفح من صفحة المنيو.
   ========================================================================== */
(function () {
  "use strict";

  var S = window.DEMO_SHOP;
  var ORDERS_KEY = "kw_demo_orders_v1";
  var FLOW = ["new", "preparing", "ready", "delivered"];
  var LABEL = { new: "جديد", preparing: "قيد التحضير", ready: "جاهز", delivered: "تم التسليم" };
  var NEXT = { new: "preparing", preparing: "ready", ready: "delivered" };
  var NEXT_LABEL = { new: "ابدأ التحضير", preparing: "الطلب جاهز", ready: "تم التسليم" };

  function $(s, r) { return (r || document).querySelector(s); }
  function money(n) { return Number(n).toLocaleString("en-US") + " " + S.currency; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function timeAgo(ts) {
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return "دلوقتي";
    if (m === 1) return "منذ دقيقة";
    if (m < 60) return "منذ " + m + " دقيقة";
    var h = Math.round(m / 60);
    return h === 1 ? "منذ ساعة" : "منذ " + h + " ساعات";
  }

  function render() {
    var orders = load().slice().sort(function (a, b) { return b.ts - a.ts; });
    var board = $("#board");
    var news = orders.filter(function (o) { return o.status === "new"; }).length;
    $("#boardSub").textContent = orders.length
      ? orders.length + " طلب في الشاشة · " + news + " جديد"
      : "مفيش طلبات لسه. اطلب من المنيو وشوف الطلب وهو نازل هنا.";

    if (!orders.length) {
      board.innerHTML = '<div class="board-empty">' +
        "<h2>الشاشة فاضية</h2>" +
        "<p>الطلب اللي بتعمله من صفحة المنيو بيظهر هنا في نفس اللحظة — بالتفاصيل والحالة.</p>" +
        '<a class="btn btn--primary btn--sm" href="demo.html" style="margin-top:14px">افتح المنيو واطلب</a>' +
        "</div>";
      return;
    }

    board.innerHTML = orders.map(function (o) {
      var items = o.items.map(function (it) {
        var opts = [it.size].concat(it.extras || []).filter(Boolean).map(esc).join(" · ");
        return "<li><span><bdi dir=\"ltr\">" + it.qty + "×</bdi> " + esc(it.name) + (opts ? "<small>" + opts + "</small>" : "") +
          "</span><b>" + money(it.unit * it.qty) + "</b></li>";
      }).join("");

      var nextBtn = NEXT[o.status]
        ? '<button class="btn btn--primary btn--sm" type="button" data-next="' + o.id + '">' + NEXT_LABEL[o.status] + "</button>"
        : '<span class="small">خلص الطلب ✓</span>';

      return '<article class="order">' +
        '<div class="order__head">' +
          "<b>طلب <bdi dir=\"ltr\">#" + o.id + "</bdi></b>" +
          '<span class="status-pill">' + LABEL[o.status] + "</span>" +
          '<span class="time">' + timeAgo(o.ts) + " · " + (o.mode === "delivery" ? "توصيل" : "استلام") + "</span>" +
        "</div>" +
        '<div class="order__body">' +
          '<ul class="order__items">' + items + "</ul>" +
          '<div class="order__meta">' +
            "<div><b>" + esc(o.customer.name) + "</b> · " + esc(o.customer.phone) + "</div>" +
            "<div>" + esc(o.zone || "استلام من المحل") + " — " + esc(o.address) + "</div>" +
            (o.notes ? "<div>ملاحظات: " + esc(o.notes) + "</div>" : "") +
          "</div>" +
        "</div>" +
        '<div class="order__foot">' +
          '<span class="total">' + money(o.total) + (o.fee ? ' <small class="small">(توصيل ' + money(o.fee) + ")</small>" : "") + "</span>" +
          nextBtn +
        "</div>" +
      "</article>";
    }).join("");
  }

  function advance(id) {
    var list = load();
    list.forEach(function (o) {
      if (String(o.id) === String(id) && NEXT[o.status]) o.status = NEXT[o.status];
    });
    save(list);
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    render();
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-next]");
      if (b) advance(b.getAttribute("data-next"));
    });
    $("#clearBtn").addEventListener("click", function () {
      if (!load().length) return;
      if (confirm("تمسح كل طلبات التجربة من المتصفح؟")) { save([]); render(); }
    });
    // تحديث تلقائي لو الطلبات اتغيرت في تاب تاني
    window.addEventListener("storage", function (e) { if (e.key === ORDERS_KEY) render(); });
  });
})();
