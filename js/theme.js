/* White / Black version switch. The saved choice is applied early by a tiny inline script in <head>. */
(function () {
  'use strict';
  var root = document.documentElement;
  function apply(t) {
    root.dataset.theme = t;
    try { localStorage.setItem('theme-v2', t); } catch (e) { /* storage blocked */ }
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = t === 'dark' ? '#07080d' : '#f6f8fc';
    document.querySelectorAll('.theme-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.t === t));
    });
  }
  document.querySelectorAll('.theme-switch button').forEach(function (b) {
    b.addEventListener('click', function () { apply(b.dataset.t); });
  });
  apply(root.dataset.theme === 'light' ? 'light' : 'dark');
})();
