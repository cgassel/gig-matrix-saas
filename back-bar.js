// A "Back" bar for the information pages (Roles Guide, Privacy, Terms), so there is always a way back
// to the page you came from, including inside the phone app. Also keeps these pages clear of the phone's status bar.
(function () {
  var inset = 'var(--safe-area-inset-top,env(safe-area-inset-top,0px))';
  var st = document.createElement('style');
  st.textContent =
    'html{padding-top:' + inset + ';background:#A07018;}' +
    'html::before{content:"";position:fixed;top:0;left:0;right:0;height:' + inset + ';background:#A07018;z-index:2147483000;pointer-events:none;}' +
    '#gm-backbar{position:sticky;top:' + inset + ';z-index:2147482000;background:#A07018;padding:10px 16px;display:flex;align-items:center;}' +
    '#gm-backbar a{color:#fff;font:700 .95rem "Segoe UI",Arial,sans-serif;text-decoration:none;display:inline-flex;align-items:center;gap:6px;padding:4px 8px 4px 0;}' +
    '@media print{#gm-backbar{display:none;}}';
  document.head.appendChild(st);
  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.id = 'gm-backbar';
    var a = document.createElement('a');
    a.href = 'dashboard.html';
    a.innerHTML = '&larr; Back';
    a.onclick = function (e) {
      if (window.history.length > 1) { e.preventDefault(); window.history.back(); }
    };
    bar.appendChild(a);
    document.body.insertBefore(bar, document.body.firstChild);
  });
})();
