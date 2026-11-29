//
//  consent.js
//  Bleek Vision Website
//
//  Created by Shabaka Malik Banks on 11/29/26.
//  Copyright © 2026 Bleek Vision LLC. All rights reserved.
//

// Cookie banner for Google Analytics 4 (loaded through Google Tag Manager).
// The consent defaults are set inline in each page's <head>, before GTM loads:
// analytics is off in the EEA, UK and Switzerland until the visitor accepts,
// and ads storage is off everywhere. This file shows the banner, saves the
// visitor's choice, and sends it to Google with gtag('consent', 'update').
// Any element with [data-cookie-settings] reopens the banner.
(function () {
  var KEY = 'bv-consent';

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function save(choice) {
    try { localStorage.setItem(KEY, choice); } catch (e) {}
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', { analytics_storage: choice });
    }
    if (choice === 'denied') clearGaCookies();
  }

  // Remove cookies GA4 may already have set, on this host and the parent domain.
  function clearGaCookies() {
    var host = location.hostname;
    var domains = ['', host, '.' + host.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0) {
        domains.forEach(function (d) {
          document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  var css =
    '.bvc{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;' +
    'padding:18px 20px;border-radius:16px;background:rgba(23,26,32,.92);color:#E6E9EF;' +
    'border:1px solid rgba(214,219,227,.16);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);' +
    'box-shadow:0 12px 40px rgba(0,0,0,.35);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
    '.bvc p{margin:0 0 14px}.bvc a{color:#B7C6DC;text-decoration:underline}' +
    '.bvc__row{display:flex;gap:10px;flex-wrap:wrap}' +
    '.bvc button{flex:1 1 140px;min-height:44px;padding:0 18px;border-radius:999px;font-family:inherit;font-size:14px;font-weight:600;line-height:1;cursor:pointer;' +
    'border:1px solid rgba(214,219,227,.28);background:transparent;color:#E6E9EF}' +
    '.bvc button.bvc__yes{background:#E6E9EF;color:#0E1015;border-color:#E6E9EF}' +
    '.bvc button:focus-visible{outline:2px solid #89A1C3;outline-offset:2px}';

  var el = null;

  function close() {
    if (el) { el.remove(); el = null; }
  }

  function open() {
    if (el) return;
    if (!document.getElementById('bvc-style')) {
      var s = document.createElement('style');
      s.id = 'bvc-style';
      s.textContent = css;
      document.head.appendChild(s);
    }
    el = document.createElement('div');
    el.className = 'bvc';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Cookie choices');
    el.innerHTML =
      '<p>We use Google Analytics cookies to see which pages and apps people visit. No ads, and we never sell your data. ' +
      '<a href="/privacy.html#website">Privacy policy</a></p>' +
      '<div class="bvc__row"><button type="button" class="bvc__no">Decline</button>' +
      '<button type="button" class="bvc__yes">Accept</button></div>';
    el.querySelector('.bvc__yes').addEventListener('click', function () { save('granted'); close(); });
    el.querySelector('.bvc__no').addEventListener('click', function () { save('denied'); close(); });
    // First in tab order (after the skip link), so keyboard users meet it
    // before it can cover anything they focus further down the page.
    var skip = document.querySelector('.skip-link');
    document.body.insertBefore(el, skip ? skip.nextSibling : document.body.firstChild);
  }

  // Escape hides the banner for this page view without making a choice.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el) close();
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (t) { e.preventDefault(); open(); }
  });

  function init() {
    var c = stored();
    if (c !== 'granted' && c !== 'denied') open();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
