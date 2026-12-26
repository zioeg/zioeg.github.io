/* كواليس — أوفرلاي الصيانة: بيبني الرسالة ويقفل المحتوى اللي وراها.
   التركيب: سطرين في <head> — <link rel="stylesheet" href="assets/maintenance.css"> + <script src="assets/maintenance.js"></script> */
(function () {
  document.documentElement.classList.add('kw-maint-on');

  function build() {
    if (document.getElementById('kwMaint')) return;
    var d = document.createElement('div');
    d.innerHTML = '<div class="kw-maint" id="kwMaint" role="dialog" aria-modal="true" aria-labelledby="kwMaintTitle">   <div class="kw-maint__card">     <span class="kw-maint__pill">صيانة سريعة</span>     <h1 class="kw-maint__title" id="kwMaintTitle">الموقع تحت الصيانة حاليًا</h1>     <p class="kw-maint__text">بنعمل تحديث سريع في الموقع عشان يبقى أحسن. جرّب تاني بعد شوية — شكرًا لصبرك.</p>     <div class="kw-maint__foot"><span class="kw-maint__dot" aria-hidden="true"></span> كواليس — طلبات أونلاين للمطاعم والكافيهات</div>';
    var node = d.firstElementChild;
    document.documentElement.appendChild(node);
  }

  function lock() {
    var m = document.getElementById('kwMaint');
    if (!m || !document.body) return;
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el === m) return;
      var t = el.tagName;
      if (t === 'SCRIPT' || t === 'STYLE' || t === 'LINK') return;
      try { el.inert = true; } catch (e) { }
    });
  }

  build();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lock);
  else lock();
})();
