// ============================================================================
// config.js — fill in YOUR project's values below, then this file is
// included on every page via a <script> tag, same pattern as api.js in
// your other app. It sets up a single shared `sb` object every page uses
// to talk to Supabase.
//
// Where to find these: Supabase dashboard → gear icon (Settings) → API
// ============================================================================

const SUPABASE_URL = 'https://nqwnemqatlktynssailk.supabase.co';       // e.g. https://xxxxx.supabase.co
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xd25lbXFhdGxrdHluc3NhaWxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgyODc4NjksImV4cCI6MjEwMzg2Mzg2OX0.k58zIushSVhVbw_qLgtCXlcNnVt-Dsm8OugirdtaCJw';      // the long "anon / public" key — safe to expose, this is what RLS is for

// Used for turning venue addresses into map coordinates (geocoding) and for
// the map tiles themselves. Get this from your LocationIQ dashboard —
// it's fine to expose in frontend code, LocationIQ's free tier is
// specifically designed to be called directly from the browser.
const LOCATIONIQ_KEY = 'pk.258a033d2b1d1e9411781d2286380fc0';

// The login lives in sessionStorage, not localStorage: it ends when the tab or browser is closed,
// and it is never shared with another tab. (Staff must log in again in a new tab.)
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true }
});

// ── Session safety ──────────────────────────────────────────────────────────
// 1) Browser Back/Forward can restore an old page from memory (even after Sign Out).
//    When that happens, reload it so it re-checks the login and bounces to login.html.
window.addEventListener('pageshow', function (e) { if (e.persisted) window.location.reload(); });

// 2) Auto sign-out after IDLE_MINUTES with no clicks, typing or scrolling.
//    Only acts when someone is actually logged in (staff or a venue/band portal).
var IDLE_MINUTES = 30;
(function () {
  var last = Date.now();
  ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function () { last = Date.now(); }, { passive: true });
  });
  setInterval(async function () {
    if (Date.now() - last < IDLE_MINUTES * 60 * 1000) return;
    var portal = null;
    try { portal = sessionStorage.getItem('gm_portal_token'); } catch (e) {}
    var staff = null;
    try { staff = (await sb.auth.getSession()).data.session; } catch (e) {}
    if (!portal && !staff) { last = Date.now(); return; }
    try { await sb.auth.signOut(); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
    window.location.href = 'login.html?timeout=1';
  }, 30000);
})();

// ── Phone app: keep the page out from under the status bar and the gesture bar ──
// In the Android app the page is drawn edge-to-edge, so the clock and battery icons sat on top of the
// top bar. The app tells the page how tall the system bars are (--safe-area-inset-*); in a normal
// browser those are 0, so this changes nothing there.
(function () {
  var st = document.createElement('style');
  st.textContent =
    'html{padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px));padding-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px));background:#A07018;}' +
    '.bottom-nav{bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)) !important;}' +
    // Solid strips over the status bar and gesture bar, so page content that scrolls up or down never shows behind them
    'html::before{content:"";position:fixed;top:0;left:0;right:0;height:var(--safe-area-inset-top,env(safe-area-inset-top,0px));background:#A07018;z-index:2147483000;pointer-events:none;}' +
    'html::after{content:"";position:fixed;bottom:0;left:0;right:0;height:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px));background:#f0ebe0;z-index:2147483000;pointer-events:none;}';
  document.head.appendChild(st);
})();

// ── Phone: keep the Gig Matrix name visible while scrolling ──────────────────
// On a phone the top bar scrolls up and its first row (name and role badge) slips under the status bar.
// As soon as the page is scrolled, show a slim gold bar with that same name and badge under the status bar.
// Tapping it scrolls back to the top. Not shown on wide screens.
document.addEventListener('DOMContentLoaded', function () {
  try {
    var tb = document.querySelector('.topbar');
    if (!tb) return;
    // A top bar that already stays pinned (admin dashboard): keep it pinned just BELOW the status bar,
    // with its buttons, and skip the slim bar.
    var pos = window.getComputedStyle(tb).position;
    if (pos === 'sticky' || pos === 'fixed') {
      tb.style.setProperty('top', 'var(--safe-area-inset-top,env(safe-area-inset-top,0px))', 'important');
      return;
    }
    if (!window.matchMedia('(max-width:760px)').matches) return;
    var h1 = tb.querySelector('h1');
    var bar = document.createElement('div');
    bar.id = 'gm-minibar';
    if (h1) bar.innerHTML = h1.innerHTML; else bar.textContent = 'Gig Matrix';
    bar.style.cssText = 'position:fixed;left:0;right:0;top:var(--safe-area-inset-top,env(safe-area-inset-top,0px));height:40px;background:#A07018;color:#fff;' +
      "font:700 1.05rem 'Segoe UI',Arial,sans-serif;display:flex;align-items:center;gap:8px;padding:0 16px;z-index:2147482999;box-shadow:0 2px 6px rgba(0,0,0,.25);" +
      'opacity:0;visibility:hidden;transition:opacity .15s;cursor:pointer;';
    bar.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
    document.body.appendChild(bar);
    var shown = false;
    function check() {
      var on = (window.pageYOffset || document.documentElement.scrollTop || 0) > 6;
      if (on === shown) return;
      shown = on;
      bar.style.opacity = on ? '1' : '0';
      bar.style.visibility = on ? 'visible' : 'hidden';
    }
    window.addEventListener('scroll', check, { passive: true });
    check();
  } catch (e) {}
});
