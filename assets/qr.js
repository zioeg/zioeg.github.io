/* ==========================================================================
   كواليس — مولّد باركود QR
   بيستخدم qrcode.vendor.js (مكتبة qrcode-generator، رخصة MIT)
   ========================================================================== */
(function () {
  "use strict";

  var input, sizeSel, ecSel, box, btnPng, btnSvg, note;
  var last = null;

  function $(s) { return document.querySelector(s); }

  function make() {
    var text = input.value.trim();
    if (!text) {
      box.innerHTML = '<p class="qr-empty">اكتب لينك فوق وهيتعمل الباركود هنا على طول.</p>';
      btnPng.disabled = true; btnSvg.disabled = true;
      note.textContent = "";
      last = null;
      return;
    }

    var qr;
    try {
      qr = qrcode(0, ecSel.value);
      qr.addData(text);
      qr.make();
    } catch (e) {
      box.innerHTML = '<p class="qr-empty">النص طويل جدًا للباركود. قصّره شوية.</p>';
      btnPng.disabled = true; btnSvg.disabled = true;
      return;
    }

    var cells = qr.getModuleCount();
    var margin = 4;
    var px = Number(sizeSel.value);
    var cell = Math.max(2, Math.floor((px - margin * 2 * 4) / cells));

    box.innerHTML = qr.createSvgTag(cell, margin * 2, "باركود " + text, "باركود QR");
    var svg = box.querySelector("svg");
    if (svg) {
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    }

    last = { qr: qr, cells: cells, text: text };
    btnPng.disabled = false; btnSvg.disabled = false;
    note.textContent = "الباركود فيه " + cells + "×" + cells + " مربع — كل ما اللينك يقصر، الباركود يبقى أوضح في الطباعة.";
  }

  function downloadPng() {
    if (!last) return;
    var px = Number(sizeSel.value);
    var margin = Math.round(px * 0.04);
    var cell = Math.floor((px - margin * 2) / last.cells);
    var side = cell * last.cells + margin * 2;

    var canvas = document.createElement("canvas");
    canvas.width = side; canvas.height = side;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, side, side);
    ctx.fillStyle = "#000000";
    for (var r = 0; r < last.cells; r++) {
      for (var c = 0; c < last.cells; c++) {
        if (last.qr.isDark(r, c)) ctx.fillRect(margin + c * cell, margin + r * cell, cell, cell);
      }
    }
    canvas.toBlob(function (blob) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "qrcode-" + side + ".png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }, "image/png");
  }

  function downloadSvg() {
    if (!last) return;
    var svg = box.querySelector("svg");
    if (!svg) return;
    var copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", sizeSel.value);
    copy.setAttribute("height", sizeSel.value);
    var blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + copy.outerHTML], { type: "image/svg+xml" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "qrcode.svg";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  document.addEventListener("DOMContentLoaded", function () {
    input = $("#qrText"); sizeSel = $("#qrSize"); ecSel = $("#qrEc");
    box = $("#qrBox"); btnPng = $("#dlPng"); btnSvg = $("#dlSvg"); note = $("#qrNote");

    input.addEventListener("input", make);
    sizeSel.addEventListener("change", make);
    ecSel.addEventListener("change", make);
    btnPng.addEventListener("click", downloadPng);
    btnSvg.addEventListener("click", downloadSvg);

    document.querySelectorAll("[data-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        input.value = b.getAttribute("data-preset");
        make();
        input.focus();
      });
    });

    // لو جاي من لينك فيه ?u=
    var u = new URLSearchParams(location.search).get("u");
    if (u) {
      input.value = u;
      make();
    } else {
      // مثال جاهز عشان الزائر يشوف الأداة شغالة — بيتغير أول ما يكتب
      input.value = "https://zioeg.github.io/demo.html";
      make();
      note.textContent = "ده مثال بلينك المنيو التجريبي — غيّره بلينك منيوك أو صفحتك.";
    }
  });
})();
