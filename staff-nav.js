// Shared navigation button row for staff pages (admins and agents).
// Include after config.js. Puts one row of buttons right under the top bar; the current page is highlighted.
(async function () {
  try {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return;
    var r = await sb.from('profiles').select('role').eq('id', s.user.id).maybeSingle();
    var role = r.data && r.data.role;
    if (!role) return;
    var isAdmin = role === 'admin' || role === 'owner';

    var path = location.pathname.split('/').pop() || 'index.html';
    var mine = /[?&]mine=1/.test(location.search);
    var items = [
      { href: isAdmin ? 'admin-dashboard.html' : 'dashboard.html', icon: '🏠', label: isAdmin ? 'Admin Dashboard' : 'Dashboard', key: 'dash' },
      { href: 'create-booking.html', icon: '➕', label: 'Create Booking', key: 'create-booking.html' },
      { href: 'bands.html', icon: '🎸', label: 'Band Directory', key: 'bands.html' },
      { href: 'venues.html', icon: '🏛', label: 'Venue Directory', key: 'venues.html' },
      { href: 'venue-map.html', icon: '🗺', label: 'Venue Map', key: 'venue-map.html' },
      { href: 'bookings.html', icon: '📆', label: 'All Bookings', key: 'bookings.html' },
      { href: 'bookings.html?mine=1', icon: '📅', label: 'My Bookings', key: 'mine' },
      { href: 'contracts.html', icon: '📋', label: 'Contracts', key: 'contracts.html' },
      { href: 'messages.html', icon: '💬', label: 'Messages', key: 'messages.html' },
      { href: 'advertising.html', icon: '📣', label: 'Advertising', key: 'advertising.html' },
      { href: 'help.html', icon: '❓', label: 'Help', key: 'help.html' }
    ];

    var style = document.createElement('style');
    style.textContent =
      '.gm-staffnav{display:flex;justify-content:safe center;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:10px 16px;background:#f2ede4;border-bottom:1px solid #d4c4a0;}' +
      '.gm-staffnav a{flex:0 0 132px;width:132px;box-sizing:border-box;justify-content:center;display:flex;align-items:center;gap:6px;padding:8px 8px;border-radius:9px;border:1.5px solid #d4c4a0;background:#faf8f4;color:#A07018;font:600 0.78rem "Segoe UI",Arial,sans-serif;text-decoration:none;white-space:nowrap;}' +
      '.gm-staffnav a:hover{background:#A07018;color:#fff;border-color:#A07018;}' +
      '.gm-staffnav a.on{background:#A07018;color:#fff;border-color:#A07018;}' +
      '.gm-menu{display:none;position:relative;background:#f2ede4;border-bottom:1px solid #d4c4a0;padding:8px 12px;}' +
      '.gm-menu-btn{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:10px 14px;border-radius:9px;border:1.5px solid #d4c4a0;background:#faf8f4;color:#A07018;font:700 .92rem "Segoe UI",Arial,sans-serif;cursor:pointer;text-align:left;}' +
      '.gm-menu-btn .ico{font-size:1.25rem;line-height:1;} .gm-menu-btn .cur{flex:1;} .gm-menu-btn .chev{font-size:.8rem;opacity:.7;}' +
      '.gm-menu-panel{display:none;position:absolute;left:12px;right:12px;top:calc(100% - 4px);background:#fff;border:1.5px solid #d4c4a0;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.22);z-index:2147481000;overflow:hidden;}' +
      '.gm-menu.open .gm-menu-panel{display:block;}' +
      '.gm-menu-panel a{display:flex;align-items:center;gap:12px;padding:13px 16px;border-bottom:1px solid #eee;color:#A07018;font:600 .95rem "Segoe UI",Arial,sans-serif;text-decoration:none;}' +
      '.gm-menu-panel a:last-child{border-bottom:none;} .gm-menu-panel a.on{background:#A07018;color:#fff;}' +
      '.gm-topact{display:none;gap:6px;align-items:center;margin-left:auto;flex:0 0 auto;}' +
      '.topbar.gm-simple{box-sizing:border-box !important;width:100% !important;max-width:100vw !important;padding-left:10px !important;padding-right:10px !important;gap:8px;overflow:hidden;}' +
      '.topbar.gm-simple .gm-brand{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.82rem !important;}' +
      '.topbar button,.topbar-right a,.topbar > a,.gm-topact button{display:inline-flex !important;align-items:center;justify-content:center;gap:4px;background:rgba(0,0,0,.2) !important;color:#fff !important;border:none !important;border-radius:6px !important;padding:8px 14px !important;font:600 .82rem "Segoe UI",Arial,sans-serif !important;text-decoration:none !important;cursor:pointer;white-space:nowrap;box-shadow:none !important;}' +
      '.topbar button:hover,.topbar-right a:hover,.topbar > a:hover,.gm-topact button:hover,.gm-topact button:active{background:rgba(0,0,0,.32) !important;}' +
      '@media (max-width:760px){.gm-staffnav{display:none;}.gm-menu{display:block;}' +
      '.topbar.gm-simple{flex-wrap:nowrap !important;position:sticky !important;top:var(--safe-area-inset-top,env(safe-area-inset-top,0px)) !important;z-index:2147481500 !important;}' +
      '#gm-minibar{display:none !important;}' +
      '.topbar.gm-simple > *:not(.gm-brand):not(.gm-topact){display:none !important;}' +
      '.topbar.gm-simple .gm-topact{display:flex;}}' +
      '@media print{.gm-menu{display:none;}}';
    document.head.appendChild(style);

    var bar = document.createElement('nav');
    bar.className = 'gm-staffnav';
    bar.setAttribute('aria-label', 'Main navigation');
    bar.innerHTML = items.map(function (it) {
      var on = (it.key === 'mine') ? (path === 'bookings.html' && mine)
             : (it.key === 'dash') ? (path === (isAdmin ? 'admin-dashboard.html' : 'dashboard.html'))
             : (it.key === 'bookings.html') ? (path === 'bookings.html' && !mine)
             : path === it.key;
      return '<a href="' + it.href + '"' + (on ? ' class="on"' : '') + '><span>' + it.icon + '</span>' + it.label + '</a>';
    }).join('');

    // Phones: one tidy "menu" button instead of a row of buttons you have to scroll sideways
    function isOn(it) {
      return (it.key === 'mine') ? (path === 'bookings.html' && mine)
           : (it.key === 'dash') ? (path === (isAdmin ? 'admin-dashboard.html' : 'dashboard.html'))
           : (it.key === 'bookings.html') ? (path === 'bookings.html' && !mine)
           : path === it.key;
    }
    var curItem = items.filter(isOn)[0];
    var menu = document.createElement('div');
    menu.className = 'gm-menu';
    menu.innerHTML =
      '<button type="button" class="gm-menu-btn" aria-haspopup="true" aria-expanded="false"><span class="ico">&#9776;</span><span class="cur">' + (curItem ? curItem.icon + ' ' + curItem.label : 'Menu') + '</span><span class="chev">&#9662;</span></button>' +
      '<nav class="gm-menu-panel" aria-label="Main navigation">' +
      items.map(function (it) { return '<a href="' + it.href + '"' + (isOn(it) ? ' class="on"' : '') + '><span>' + it.icon + '</span>' + it.label + '</a>'; }).join('') + '</nav>';
    var mbtn = menu.querySelector('.gm-menu-btn');
    mbtn.onclick = function (e) { e.stopPropagation(); var o = menu.classList.toggle('open'); mbtn.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) { menu.classList.remove('open'); mbtn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.classList.remove('open'); });

    if (!window.gmChatBadgeRefresh) { var cb = document.createElement('script'); cb.src = 'chat-badge.js'; document.head.appendChild(cb); }
    var top = document.querySelector('.topbar');
    // Phones: the top bar keeps only the name, a Back button (one screen back) and Sign Out;
    // everything else is in the menu below it.
    if (top && top.firstElementChild) {
      top.firstElementChild.classList.add('gm-brand');
      var act = document.createElement('div');
      act.className = 'gm-topact';
      var back = document.createElement('button');
      back.type = 'button';
      back.innerHTML = '&larr; Back';
      back.onclick = function () { if (window.history.length > 1) window.history.back(); else window.location.href = isAdmin ? 'admin-dashboard.html' : 'dashboard.html'; };
      var out = document.createElement('button');
      out.type = 'button';
      out.textContent = 'Sign Out';
      out.onclick = async function () {
        if (typeof window.logout === 'function') return window.logout();
        if (typeof window.signOut === 'function') return window.signOut();
        try { await sb.auth.signOut(); } catch (e) {}
        try { sessionStorage.clear(); } catch (e) {}
        window.location.href = 'login.html';
      };
      act.appendChild(back); act.appendChild(out);
      top.appendChild(act);
      top.classList.add('gm-simple');
    }

    if (top && top.parentNode) { top.parentNode.insertBefore(bar, top.nextSibling); top.parentNode.insertBefore(menu, bar.nextSibling); }
    else { document.body.insertBefore(bar, document.body.firstChild); document.body.insertBefore(menu, bar.nextSibling); }
  } catch (e) { /* page works without it */ }
})();
