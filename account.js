// account.js — "Change password" for every role + a small reusable popup.
// Staff (Supabase Auth) and band/venue portal logins are both handled.
(function () {
  function el(tag, css, html) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // gmPasswordModal({title, intro, fields:[{id,label,type}], submitText, onSubmit(values) -> throws Error(message) on failure, successText})
  window.gmPasswordModal = function (o) {
    var ov = el('div', 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Segoe UI",Arial,sans-serif;');
    var box = el('div', 'background:#fff;border-radius:14px;max-width:380px;width:100%;padding:22px;box-shadow:0 10px 40px rgba(0,0,0,.3);max-height:90vh;overflow:auto;');
    var h = '<div style="font-size:1.1rem;font-weight:800;color:#A07018;margin-bottom:6px;">' + esc(o.title) + '</div>';
    if (o.intro) h += '<div style="font-size:.82rem;color:#6b5e48;line-height:1.45;margin-bottom:8px;">' + o.intro + '</div>';
    o.fields.forEach(function (f) {
      h += '<label style="display:block;font-size:.78rem;font-weight:700;color:#6b5e48;margin:12px 0 4px;">' + esc(f.label) + '</label>' +
           '<input id="gmpw_' + f.id + '" type="' + (f.type || 'password') + '" autocomplete="' + (f.autocomplete || 'off') + '" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #d4c4a0;border-radius:8px;font-size:.92rem;font-family:inherit;">';
    });
    h += '<div id="gmpw_msg" style="display:none;margin-top:12px;font-size:.84rem;border-radius:8px;padding:9px 12px;"></div>' +
         '<div style="display:flex;gap:8px;margin-top:16px;"><button id="gmpw_ok" style="flex:1;background:#A07018;color:#fff;border:none;border-radius:8px;padding:11px;font-weight:700;cursor:pointer;font-family:inherit;">' + esc(o.submitText || 'Save') + '</button>' +
         '<button id="gmpw_cancel" style="flex:0 0 auto;background:#f0ebe0;color:#6b5e48;border:none;border-radius:8px;padding:11px 16px;font-weight:700;cursor:pointer;font-family:inherit;">Cancel</button></div>';
    box.innerHTML = h; ov.appendChild(box); document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    function msg(t, ok) { var m = box.querySelector('#gmpw_msg'); m.style.display = 'block'; m.textContent = t; m.style.background = ok ? '#e8f5e9' : '#fdecea'; m.style.color = ok ? '#1b5e20' : '#8B2000'; }
    box.querySelector('#gmpw_cancel').onclick = close;
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    var first = box.querySelector('input'); if (first) setTimeout(function () { first.focus(); }, 50);
    var ok = box.querySelector('#gmpw_ok');
    ok.onclick = async function () {
      var vals = {}; o.fields.forEach(function (f) { vals[f.id] = box.querySelector('#gmpw_' + f.id).value; });
      ok.disabled = true; var label = ok.textContent; ok.textContent = 'Saving\u2026';
      try {
        await o.onSubmit(vals);
        msg(o.successText || 'Saved.', true);
        ok.style.display = 'none'; box.querySelector('#gmpw_cancel').textContent = 'Close';
      } catch (e) { msg((e && e.message) || 'Something went wrong.', false); ok.disabled = false; ok.textContent = label; }
    };
  };

  function checkNew(v) {
    if (!v.cur) throw new Error('Enter your current password.');
    if (!v.nw || v.nw.length < 8) throw new Error('New password must be at least 8 characters.');
    if (v.nw !== v.nw2) throw new Error('The two new passwords do not match.');
    if (v.nw === v.cur) throw new Error('Choose a password that is different from your current one.');
  }

  window.gmChangePassword = function () {
    var portalToken = null; try { portalToken = sessionStorage.getItem('gm_portal_token'); } catch (e) {}
    var isPortal = !!portalToken && /(band|venue)-portal/.test(location.pathname);
    window.gmPasswordModal({
      title: 'Change password',
      intro: 'Use at least 8 characters.',
      fields: [
        { id: 'cur', label: 'Current password', autocomplete: 'current-password' },
        { id: 'nw',  label: 'New password', autocomplete: 'new-password' },
        { id: 'nw2', label: 'Type the new password again', autocomplete: 'new-password' }
      ],
      submitText: 'Change password',
      successText: '\u2713 Your password was changed. Use it the next time you log in.',
      onSubmit: async function (v) {
        checkNew(v);
        if (isPortal) {
          var r = await sb.rpc('portal_change_password', { p_token: portalToken, p_old: v.cur, p_new: v.nw });
          if (r.error) throw new Error(r.error.message);
        } else {
          var s = await sb.auth.getSession();
          var email = s.data.session && s.data.session.user && s.data.session.user.email;
          if (!email) throw new Error('Please log in again first.');
          var chk = await sb.auth.signInWithPassword({ email: email, password: v.cur });
          if (chk.error) throw new Error('Your current password is not correct.');
          var up = await sb.auth.updateUser({ password: v.nw });
          if (up.error) throw new Error(up.error.message);
        }
      }
    });
  };

  // Put a key button in the top bar, just before Sign Out
  function addButton() {
    var right = document.querySelector('.topbar-right');
    if (!right || right.querySelector('.gm-pw-btn')) return;
    var st = document.createElement('style');
    st.textContent = '.gm-pw-btn .gm-pw-label{margin-left:4px;} @media (max-width:760px){.gm-pw-btn .gm-pw-label{display:none;} .topbar-right .gm-pw-btn{flex:0 0 auto !important;padding:0 8px !important;}}';
    document.head.appendChild(st);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'gm-pw-btn'; b.title = 'Change password'; b.setAttribute('aria-label', 'Change password');
    b.innerHTML = '&#128273;<span class="gm-pw-label">Password</span>';
    b.onclick = window.gmChangePassword;
    var out = null;
    Array.prototype.forEach.call(right.querySelectorAll('button'), function (x) { if (/logout|doLogout/i.test(x.getAttribute('onclick') || '')) out = x; });
    if (out) right.insertBefore(b, out); else right.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addButton); else addButton();
})();
