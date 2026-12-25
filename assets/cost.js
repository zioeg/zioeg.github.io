/* ==========================================================================
   كواليس — حاسبة تكلفة الطبق
   كل الحساب في المتصفح، والمدخلات بتتحفظ في localStorage.
   ========================================================================== */
(function () {
  "use strict";

  var KEY = "kw_cost_calc_v1";
  var rowsEl, state;

  var DEFAULT = {
    dish: "برجر دوبل شيز",
    extra: 6,
    waste: 5,
    sell: 185,
    perDay: 20,
    ings: [
      { name: "لحمة مفرومة", price: 320, bought: 1, used: 0.24 },
      { name: "عيش برجر", price: 60, bought: 6, used: 1 },
      { name: "جبنة شيدر", price: 450, bought: 1, used: 0.04 },
      { name: "خس وطماطم ومخلل", price: 40, bought: 1, used: 0.08 }
    ]
  };

  function $(s) { return document.querySelector(s); }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function money(n) { return n.toLocaleString("en-US", { maximumFractionDigits: 1 }) + " ج.م"; }

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.ings && s.ings.length) return s;
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT));
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function renderRows() {
    rowsEl.innerHTML = state.ings.map(function (r, i) {
      return '<div class="ing-row" data-i="' + i + '">' +
        '<label class="ing-cell ing-cell--name"><span>المكوّن</span>' +
          '<input data-f="name" value="' + (r.name || "").replace(/"/g, "&quot;") + '" placeholder="اسم المكوّن" aria-label="اسم المكوّن"></label>' +
        '<label class="ing-cell"><span>سعر الشراء</span>' +
          '<input data-f="price" type="number" min="0" step="0.5" value="' + r.price + '" inputmode="decimal" aria-label="سعر الشراء"></label>' +
        '<label class="ing-cell"><span>الكمية المشتراة</span>' +
          '<input data-f="bought" type="number" min="0" step="0.01" value="' + r.bought + '" inputmode="decimal" aria-label="الكمية المشتراة"></label>' +
        '<label class="ing-cell"><span>المستخدم في الطبق</span>' +
          '<input data-f="used" type="number" min="0" step="0.001" value="' + r.used + '" inputmode="decimal" aria-label="الكمية المستخدمة"></label>' +
        '<button class="del" type="button" data-del="' + i + '" aria-label="احذف المكوّن">✕</button>' +
      "</div>";
    }).join("");
  }

  function calc() {
    var materials = state.ings.reduce(function (a, r) {
      if (!r.bought || r.bought <= 0) return a;
      return a + (num(r.price) * num(r.used)) / num(r.bought);
    }, 0);

    var base = materials + num(state.extra);
    var waste = Math.min(Math.max(num(state.waste), 0), 90) / 100;
    var cost = base * (1 + waste);
    var sell = num(state.sell);
    var profit = sell - cost;
    var costPct = sell > 0 ? (cost / sell) * 100 : 0;
    var margin = sell > 0 ? (profit / sell) * 100 : 0;
    var month = profit * num(state.perDay) * 30;

    $("#outCost").innerHTML = money(cost).replace(" ج.م", " <small>ج.م</small>");
    $("#outSell").textContent = money(sell);
    $("#outProfit").textContent = money(profit);
    $("#outCostPct").textContent = costPct.toFixed(1) + "%";
    $("#outMargin").textContent = margin.toFixed(1) + "%";
    $("#outMonth").textContent = num(state.perDay) > 0 ? money(month) : "—";

    var total = Math.max(cost + Math.max(profit, 0), 0.0001);
    var cw = Math.min(100, (cost / total) * 100);
    $("#barCost").style.width = cw.toFixed(1) + "%";
    $("#barProfit").style.width = (100 - cw).toFixed(1) + "%";

    var v = $("#verdict");
    if (sell <= 0) {
      v.textContent = "اكتب سعر البيع عشان تشوف الربح.";
    } else if (profit <= 0) {
      v.textContent = "بكده إنت بتخسر في كل طبق: التكلفة أكبر من سعر البيع. لازم تعدّل السعر أو تقلل التكلفة.";
    } else if (costPct > 35) {
      v.textContent = "تكلفة المكونات واخدة " + costPct.toFixed(0) + "% من سعر البيع — أعلى من الثلث اللي المطاعم بتحاول تفضل تحته. جرّب تقلل الهدر أو تعدّل السعر.";
    } else {
      v.textContent = "تكلفة المكونات " + costPct.toFixed(0) + "% من سعر البيع — في حدود الثلث أو أقل، وده وضع مريح.";
    }
  }

  function bind() {
    $("#dishName").addEventListener("input", function (e) { state.dish = e.target.value; save(); });
    ["extra", "waste", "sell", "perDay"].forEach(function (k) {
      var el = $("#" + k + "Cost") || $("#" + k + (k === "extra" ? "Cost" : ""));
      var map = { extra: "#extraCost", waste: "#waste", sell: "#sellPrice", perDay: "#perDay" };
      var node = $(map[k]);
      node.addEventListener("input", function () {
        state[k] = num(node.value);
        save(); calc();
      });
    });

    rowsEl.addEventListener("input", function (e) {
      var row = e.target.closest(".ing-row");
      if (!row) return;
      var i = Number(row.getAttribute("data-i"));
      var f = e.target.getAttribute("data-f");
      if (!f) return;
      state.ings[i][f] = f === "name" ? e.target.value : num(e.target.value);
      save(); calc();
    });

    rowsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-del]");
      if (!b) return;
      state.ings.splice(Number(b.getAttribute("data-del")), 1);
      if (!state.ings.length) state.ings.push({ name: "", price: 0, bought: 1, used: 0 });
      save(); renderRows(); calc();
    });

    $("#addIng").addEventListener("click", function () {
      state.ings.push({ name: "", price: 0, bought: 1, used: 0 });
      save(); renderRows(); calc();
      var rows = rowsEl.querySelectorAll(".ing-row");
      var last = rows[rows.length - 1];
      if (last) last.querySelector("input").focus();
    });

    $("#resetBtn").addEventListener("click", function () {
      if (!confirm("تمسح الأرقام كلها وتبدأ من الأول؟")) return;
      state = JSON.parse(JSON.stringify(DEFAULT));
      save(); fill(); renderRows(); calc();
    });
  }

  function fill() {
    $("#dishName").value = state.dish || "";
    $("#extraCost").value = state.extra;
    $("#waste").value = state.waste;
    $("#sellPrice").value = state.sell;
    $("#perDay").value = state.perDay;
  }

  document.addEventListener("DOMContentLoaded", function () {
    rowsEl = $("#ingRows");
    state = load();
    fill();
    renderRows();
    calc();
    bind();
  });
})();
