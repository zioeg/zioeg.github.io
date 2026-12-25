/* ==========================================================================
   كواليس — منطق صفحة العرض (الديمو)
   كل حاجة بتتخزن في متصفح الزائر بس: السلة والطلبات في localStorage.
   ========================================================================== */
(function () {
  "use strict";

  // لو الصفحة مفتوحة جوه إطار في الصفحة الرئيسية
  if (location.search.indexOf("embed") > -1) document.body.classList.add("is-embed");

  var S = window.DEMO_SHOP;
  if (!S) return;

  var CART_KEY = "kw_demo_cart_v1";
  var ORDERS_KEY = "kw_demo_orders_v1";

  var state = {
    mode: "delivery",
    cart: loadCart(),
    step: "menu",
    item: null,
    sel: null,
    form: null
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function money(n) { return Number(n).toLocaleString("en-US") + " " + S.currency; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- تخزين ---------- */
  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); } catch (e) {}
  }
  function loadOrders() {
    try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch (e) { return []; }
  }
  function saveOrders(list) {
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(list)); } catch (e) {}
  }

  /* ---------- حساب ---------- */
  function lineKey(item, size, extras) {
    return item.id + "|" + (size ? size.id : "-") + "|" + extras.map(function (e) { return e.id; }).sort().join("+");
  }
  function lineUnit(item, size, extras) {
    return item.price + (size ? size.delta : 0) + extras.reduce(function (a, e) { return a + e.delta; }, 0);
  }
  function subtotal() {
    return state.cart.reduce(function (a, l) { return a + l.unit * l.qty; }, 0);
  }
  function cartCount() {
    return state.cart.reduce(function (a, l) { return a + l.qty; }, 0);
  }
  function zoneFee() {
    if (state.mode !== "delivery") return 0;
    var z = S.zones.filter(function (z) { return z.id === state.form?.zone; })[0];
    return z ? z.fee : 0;
  }
  function total() { return subtotal() + zoneFee(); }

  /* ---------- القايمة ---------- */
  function renderShop() {
    var facts = [
      '<span class="on">مفتوح</span>',
      '<span>' + esc(S.hours) + "</span>",
      state.mode === "delivery"
        ? '<span>توصيل ' + esc(S.deliveryMinutes) + "</span>"
        : '<span>استلام ' + esc(S.pickupMinutes) + "</span>",
      '<span>الحد الأدنى ' + money(S.minOrder) + "</span>"
    ];
    $("#shopFacts").innerHTML = facts.join("");
    $("#shopName").textContent = S.name;
    $("#shopTag").textContent = S.tagline;
    $("#coverImg").src = S.cover;

    $$("#modeBtns button").forEach(function (b) {
      var on = b.getAttribute("data-mode") === state.mode;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.hidden = S.modes.indexOf(b.getAttribute("data-mode")) === -1;
    });

    $("#cats").innerHTML = S.categories.map(function (c) {
      return '<a href="#cat-' + c.id + '">' + esc(c.name) + "</a>";
    }).join("");

    $("#menu").innerHTML = S.categories.map(function (c) {
      var items = S.items.filter(function (i) { return i.cat === c.id; });
      if (!items.length) return "";
      return '<section id="cat-' + c.id + '"><h2>' + esc(c.name) + "</h2><div class=\"menu-grid\">" +
        items.map(function (i) {
          return '<article class="menu-item">' +
            '<div class="menu-item__txt">' +
              "<h3>" + esc(i.name) + "</h3>" +
              "<p>" + esc(i.desc) + "</p>" +
              '<div class="price">' + (i.sizes && i.sizes.length > 1 ? "يبدأ من " : "") + money(i.price) + "</div>" +
            "</div>" +
            '<div class="menu-item__media">' +
              (i.tag ? '<span class="tag">' + esc(i.tag) + "</span>" : "") +
              '<img src="' + i.img + '" alt="' + esc(i.name) + '" loading="lazy" width="92" height="92">' +
              '<button class="add" type="button" data-add="' + i.id + '" aria-label="أضف ' + esc(i.name) + '">+</button>' +
            "</div>" +
          "</article>";
        }).join("") + "</div></section>";
    }).join("");

    if (!renderShop._spy) {
      renderShop._spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var id = en.target.id.replace("cat-", "");
          $$("#cats a").forEach(function (a) {
            a.classList.toggle("on", a.getAttribute("href") === "#cat-" + id);
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
    }
    $$("#menu section").forEach(function (sec) { renderShop._spy.observe(sec); });

    var n = cartCount();
    var bar = $("#cartbar");
    bar.hidden = false;
    bar.classList.toggle("is-empty", n === 0);
    $("#cartCount").textContent = n;
    $("#cartLabel").textContent = n === 0 ? "السلة فاضية" : "السلة";
    $("#cartTotal").textContent = n === 0 ? "" : money(total());
  }

  /* ---------- الشيت ---------- */
  var panel = null, sheet = null;

  function openPanel(html, foot) {
    if (!panel) {
      panel = document.createElement("div");
      panel.className = "panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.innerHTML = '<div class="panel__sheet"><div class="panel__head">' +
        '<h2 id="panelTitle"></h2><button class="panel__close" type="button" aria-label="إغلاق">✕</button></div>' +
        '<div class="panel__body"></div><div class="panel__foot"></div></div>';
      // جوه إطار الموبايل لو الصفحة في وضع العرض
      var host = document.querySelector(".device__screen") || document.body;
      host.appendChild(panel);
      panel.addEventListener("click", function (e) {
        if (e.target === panel || e.target.classList.contains("panel__close")) closePanel();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closePanel();
      });
      panel.addEventListener("change", function (e) {
        if (state.item && state.step !== "checkout" && (e.target.name === "size" || e.target.name === "extra")) onItemChange();
      });
    }
    panel.hidden = false;
    document.body.style.overflow = "hidden";
    sheet = panel;
    $("#panelTitle").textContent = html.title;
    $(".panel__body", panel).innerHTML = html.body;
    $(".panel__foot", panel).innerHTML = foot || "";
  }
  function closePanel() {
    if (!panel) return;
    panel.hidden = true;
    document.body.style.overflow = "";
    state.step = "menu";
    state.item = null;
  }

  /* ---------- تفاصيل الصنف ---------- */
  function openItem(id) {
    var item = S.items.filter(function (i) { return i.id === id; })[0];
    if (!item) return;
    state.item = item;
    state.sel = { size: item.sizes[0] || null, extras: [] };

    var body =
      '<div class="item-hero">' +
        '<img src="' + item.img + '" alt="' + esc(item.name) + '">' +
        "<div><h3>" + esc(item.name) + "</h3><p>" + esc(item.desc) + "</p></div>" +
      "</div>";

    if (item.sizes && item.sizes.length) {
      body += '<div class="opt-group"><h4>الحجم</h4>' + item.sizes.map(function (s, idx) {
        return '<label class="opt"><input type="radio" name="size" value="' + s.id + '"' + (idx === 0 ? " checked" : "") + ">" +
          "<span>" + esc(s.name) + "</span>" +
          (s.delta ? '<span class="price-delta">+ ' + money(s.delta) + "</span>" : "") +
        "</label>";
      }).join("") + "</div>";
    }
    if (item.extras && item.extras.length) {
      body += '<div class="opt-group"><h4>إضافات (اختياري)</h4>' + item.extras.map(function (x) {
        return '<label class="opt"><input type="checkbox" name="extra" value="' + x.id + '">' +
          "<span>" + esc(x.name) + "</span>" +
          '<span class="price-delta">+ ' + money(x.delta) + "</span>" +
        "</label>";
      }).join("") + "</div>";
    }

    openPanel({ title: "أضف للسلة", body: body },
      '<button class="btn btn--primary btn--block" type="button" id="addBtn">أضف للسلة · <span id="addTotal"></span></button>');

    state.step = "item";
    updateAddTotal();
  }

  function currentSel() {
    var item = state.item;
    var sizeEl = $('input[name="size"]:checked', panel);
    var size = item.sizes.length ? item.sizes.filter(function (s) { return s.id === (sizeEl && sizeEl.value); })[0] || item.sizes[0] : null;
    var extras = $$('input[name="extra"]:checked', panel).map(function (el) {
      return item.extras.filter(function (x) { return x.id === el.value; })[0];
    }).filter(Boolean);
    return { size: size, extras: extras };
  }
  function onItemChange() {
    if (!state.item) return;
    state.sel = currentSel();
    updateAddTotal();
  }
  function updateAddTotal() {
    var sel = currentSel();
    var t = $("#addTotal");
    if (t) t.textContent = money(lineUnit(state.item, sel.size, sel.extras));
  }

  function addCurrent() {
    var item = state.item;
    var sel = currentSel();
    var key = lineKey(item, sel.size, sel.extras);
    var found = state.cart.filter(function (l) { return l.key === key; })[0];
    var unit = lineUnit(item, sel.size, sel.extras);
    if (found) found.qty += 1;
    else state.cart.push({
      key: key, id: item.id, name: item.name, img: item.img,
      size: sel.size ? sel.size.name : null,
      extras: sel.extras.map(function (e) { return e.name; }),
      unit: unit, qty: 1
    });
    saveCart();
    closePanel();
    renderShop();
    flashCart();
  }

  function flashCart() {
    var bar = $("#cartbar");
    if (!bar || bar.hidden) return;
    bar.animate([{ transform: "translateY(6px)" }, { transform: "none" }], { duration: 180, easing: "ease-out" });
  }

  /* ---------- السلة ---------- */
  function openCart() {
    if (!state.cart.length) {
      openPanel({ title: "السلة", body:
        '<div class="empty">السلة فاضية.<br>اختار حاجة من القايمة وزوّدها بالسلة، وبعدها كمّل الطلب من هنا.</div>' }, "");
      state.step = "cart";
      return;
    }
    var body = state.cart.map(function (l, idx) {
      return '<div class="cart-line">' +
        "<div><b>" + esc(l.name) + "</b><small>" +
          [l.size].concat(l.extras).filter(Boolean).map(esc).join(" · ") +
        "</small></div>" +
        '<div class="qty">' +
          '<button type="button" data-qty="-1" data-idx="' + idx + '" aria-label="قلل">−</button>' +
          "<b>" + l.qty + "</b>" +
          '<button type="button" data-qty="1" data-idx="' + idx + '" aria-label="زود">+</button>' +
        "</div>" +
        '<div class="line-total">' + money(l.unit * l.qty) + "</div>" +
      "</div>";
    }).join("");

    var fee = state.mode === "delivery" ? 'التوصيل بيتحسب على حسب المنطقة في الخطوة اللي جاية' : "استلام من المحل — مفيش رسوم توصيل";

    body += '<div class="sum"><div><span>المجموع</span><b>' + money(subtotal()) + "</b></div>" +
      '<div class="total"><span>الإجمالي</span><b>' + money(total()) + "</b></div></div>" +
      '<p class="small" style="margin-top:10px">' + fee + "</p>";

    var short = state.mode === "delivery" && subtotal() < S.minOrder;
    openPanel({ title: "السلة", body: body },
      '<button class="btn btn--primary btn--block" type="button" id="toCheckout"' + (short ? " disabled" : "") + ">" +
      (short ? "الحد الأدنى للطلب " + money(S.minOrder) : "كمل الطلب") + "</button>");
    state.step = "cart";
  }

  function changeQty(idx, delta) {
    var l = state.cart[idx];
    if (!l) return;
    l.qty += delta;
    if (l.qty <= 0) state.cart.splice(idx, 1);
    saveCart();
    renderShop();
    if (state.cart.length) openCart(); else closePanel();
  }

  /* ---------- الدفع ---------- */
  function openCheckout() {
    state.step = "checkout";
    var f = state.form || (state.form = { name: "", phone: "", zone: "", street: "", building: "", notes: "" });
    var zones = S.zones.map(function (z) {
      return '<option value="' + z.id + '"' + (f.zone === z.id ? " selected" : "") + ">" + esc(z.name) + "</option>";
    }).join("");

    var body =
      '<div class="field" id="f-name"><label for="inName">الاسم</label>' +
        '<input id="inName" autocomplete="name" value="' + esc(f.name) + '" placeholder="اسمك">' +
        '<div class="err">اكتب اسمك (حرفين على الأقل).</div></div>' +
      '<div class="field" id="f-phone"><label for="inPhone">تليفون</label>' +
        '<input id="inPhone" type="tel" inputmode="numeric" autocomplete="tel" value="' + esc(f.phone) + '" placeholder="01xxxxxxxxx">' +
        '<div class="err">رقم مصري 11 رقم يبدأ بـ 01.</div></div>' +
      (state.mode === "delivery" ?
        '<div class="field" id="f-zone"><label for="inZone">المنطقة</label>' +
          '<select id="inZone"><option value="">اختار المنطقة</option>' + zones + "</select>" +
          '<div class="err">اختار منطقة التوصيل.</div></div>' +
        '<div class="field" id="f-street"><label for="inStreet">الشارع</label>' +
          '<input id="inStreet" value="' + esc(f.street) + '" placeholder="اسم الشارع">' +
          '<div class="err">اكتب اسم الشارع.</div></div>' +
        '<div class="field"><label for="inBuilding">رقم العمارة أو اسم المحل</label>' +
          '<input id="inBuilding" value="' + esc(f.building) + '" placeholder="عمارة 14 / محل النور">' +
          '<div class="hint">الوصف بيوصل للمحل زي ما كتبته.</div></div>'
        : '<p class="small" style="margin-bottom:14px">هتستلم طلبك من المحل: ' + esc(S.tagline) + "</p>") +
      '<div class="field"><label for="inNotes">ملاحظات (اختياري)</label>' +
        '<textarea id="inNotes" placeholder="مثال: بدون مخلل، الجرس مش شغال">' + esc(f.notes) + "</textarea></div>" +
      '<div class="sum"><div><span>المجموع</span><b>' + money(subtotal()) + "</b></div>" +
        '<div><span>' + (state.mode === "delivery" ? "التوصيل" : "استلام") + '</span><b id="feeOut">' + money(zoneFee()) + '</b></div>' +
        '<div class="total"><span>الإجمالي</span><b id="totalOut">' + money(total()) + "</b></div></div>" +
      '<p class="small" style="margin-top:10px">الدفع كاش عند ' + (state.mode === "delivery" ? "الاستلام" : "الاستلام من المحل") + " — الدفع أونلاين لسه مش في النسخة دي.</p>";

    openPanel({ title: "بيانات الطلب", body: body },
      '<button class="btn btn--primary btn--block" type="button" id="placeOrder">أكد الطلب · ' + money(total()) + "</button>");

    var sel = $("#inZone", panel);
    if (sel) sel.addEventListener("change", function () {
      state.form.zone = sel.value;
      $("#feeOut", panel).textContent = money(zoneFee());
      $("#totalOut", panel).textContent = money(total());
      $("#placeOrder", panel).textContent = "أكد الطلب · " + money(total());
    });
  }

  function bad(id, on) {
    var el = $("#" + id, panel);
    if (el) el.classList.toggle("bad", !!on);
  }

  function placeOrder() {
    var f = state.form;
    f.name = ($("#inName", panel) || {}).value || "";
    f.phone = ($("#inPhone", panel) || {}).value || "";
    f.notes = ($("#inNotes", panel) || {}).value || "";
    if (state.mode === "delivery") {
      f.zone = ($("#inZone", panel) || {}).value || "";
      f.street = ($("#inStreet", panel) || {}).value || "";
      f.building = ($("#inBuilding", panel) || {}).value || "";
    }

    var ok = true;
    var nameOk = f.name.trim().length >= 2;
    bad("f-name", !nameOk); ok = ok && nameOk;
    var phoneOk = /^01[0125]\d{8}$/.test(f.phone.replace(/\s/g, ""));
    bad("f-phone", !phoneOk); ok = ok && phoneOk;
    if (state.mode === "delivery") {
      var zOk = !!f.zone;
      bad("f-zone", !zOk); ok = ok && zOk;
      var sOk = f.street.trim().length >= 3;
      bad("f-street", !sOk); ok = ok && sOk;
    }
    if (!ok) {
      var firstBad = $(".field.bad input, .field.bad select", panel);
      if (firstBad) firstBad.focus();
      return;
    }

    var orders = loadOrders();
    var order = {
      id: 1040 + orders.length + 1,
      ts: Date.now(),
      mode: state.mode,
      items: state.cart.map(function (l) { return { name: l.name, size: l.size, extras: l.extras, qty: l.qty, unit: l.unit }; }),
      subtotal: subtotal(),
      fee: zoneFee(),
      total: total(),
      customer: { name: f.name.trim(), phone: f.phone.trim() },
      zone: state.mode === "delivery" ? (S.zones.filter(function (z) { return z.id === f.zone; })[0] || {}).name : null,
      address: state.mode === "delivery" ? [f.street.trim(), f.building.trim()].filter(Boolean).join(" · ") : "استلام من المحل",
      notes: f.notes.trim(),
      status: "new"
    };
    orders.push(order);
    saveOrders(orders);

    state.cart = [];
    saveCart();
    renderShop();

    openPanel({ title: "تم", body:
      '<div class="done">' +
        '<div class="done__tick"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 13 4 4L19 7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
        "<h3>الطلب وصل</h3>" +
        "<p>ده اللي هيظهر عندك في صفحة الطلبات دلوقتي بالظبط. الطلب محفوظ في المتصفح ده بس — مش اتبعت لأي حد.</p>" +
        '<div class="num-badge">طلب <bdi dir="ltr">#' + order.id + "</bdi></div>" +
        '<div class="sum" style="margin-top:16px;text-align:start"><div><span>الإجمالي</span><b>' + money(order.total) + "</b></div>" +
        "<div><span>" + (order.mode === "delivery" ? "التوصيل" : "الاستلام") + "</span><b>" + esc(order.zone || "من المحل") + "</b></div></div>" +
      "</div>" }, "") ;
    $(".panel__foot", panel).innerHTML =
      '<a class="btn btn--primary btn--block" href="shop.html">شوف الطلب في صفحة الطلبات</a>' +
      '<button class="btn btn--ghost btn--block" type="button" id="backMenu" style="margin-top:8px">ارجع للقايمة</button>';
    $("#backMenu", panel).addEventListener("click", function () { closePanel(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---------- ربط الأحداث ---------- */
  function bind() {
    document.addEventListener("click", function (e) {
      var t = e.target;
      var add = t.closest("[data-add]");
      if (add) { openItem(add.getAttribute("data-add")); return; }

      var q = t.closest("[data-qty]");
      if (q) { changeQty(Number(q.getAttribute("data-idx")), Number(q.getAttribute("data-qty"))); return; }

      if (t.id === "addBtn") { addCurrent(); return; }
      if (t.id === "toCheckout") { openCheckout(); return; }
      if (t.id === "placeOrder") { placeOrder(); return; }
    });

    $("#cartbar").addEventListener("click", openCart);

    var acct = $("#acctBtn");
    if (acct) acct.addEventListener("click", function () {
      openPanel({ title: "حسابي", body:
        '<div class="empty">ده عرض، مفيش حساب حقيقي هنا.<br><br>' +
        'في المحل الحقيقي، العميل بيدخل برقم تليفونه ويشوف: عنوانه المحفوظ، وطلباته القديمة، وطلباته اللي جاية.</div>' }, "");
      state.step = "acct";
    });

    $$("#modeBtns button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.mode = b.getAttribute("data-mode");
        renderShop();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    bind();
    renderShop();
  });
})();
