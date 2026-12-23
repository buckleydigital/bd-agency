// Paints a business name onto the ute, ad and letterbox.
// Visitors can type one, or a link can carry it: buckleydigital.com.au/?for=Smith+Solar
(function () {
  var spots = document.querySelectorAll('[data-name]'), box = document.getElementById('biz');
  function paint(raw) {
    var name = String(raw || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 34) || 'Your Name';
    spots.forEach(function (el) {
      var size = +el.dataset.size, max = +el.dataset.max;
      el.textContent = name; el.setAttribute('font-size', size);
      var w = el.getComputedTextLength ? el.getComputedTextLength() : 0;
      if (w > max) el.setAttribute('font-size', (size * max / w).toFixed(2));
    });
  }
  var linked = new URLSearchParams(location.search).get('for');
  if (box) {
    if (linked) box.value = linked.slice(0, 34);
    box.addEventListener('input', function () { paint(box.value); });
  }
  paint(linked);
  if (document.fonts) document.fonts.ready.then(function () { paint(box ? box.value : linked); });

  // Example quote tool. Rates are samples; nothing is sent.
  var form = document.getElementById('calc');
  if (!form) return;
  var jobs = { full: [9000, [1800, 2300, 3100]], ensuite: [7000, [1500, 1950, 2700]], refresh: [2500, [600, 850, 1200]] };
  function money(n) { return '$' + (Math.round(n / 100) * 100).toLocaleString('en-AU'); }
  function sum() {
    var size = +form.elements.size.value, job = jobs[form.elements.job.value];
    var mid = job[0] + job[1][+form.elements.finish.value] * size;
    document.getElementById('m2').textContent = size + ' m²';
    document.getElementById('total').textContent = money(mid * 0.92) + ' to ' + money(mid * 1.08);
  }
  form.addEventListener('input', sum); form.addEventListener('submit', function (e) { e.preventDefault(); });
  sum();
})();
