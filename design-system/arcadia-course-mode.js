'use strict';
/**
 * Arcadia Dual-Mode Controller for Connected io Tech Courses (Zero-Flicker <head> Loader)
 * - Standalone Mode (default for direct visits): leaves course 100% in original blue-and-white style.
 * - Arcadia Mode (entered from Legends of Arcadia): applies approved Arcadia RPG Academy design,
 *   preserves theme across page navigation & refreshes via sessionStorage, updates Learning Hub link,
 *   and displays a working Return to Arcadia button.
 */
(function () {
  var STORAGE_MODE = 'io_tech_visual_mode';
  var STORAGE_RETURN = 'io_tech_arcadia_return_url';
  var DEFAULT_ARCADIA_URL = 'https://io-tech-arcadia.netlify.app/';
  var params = new URLSearchParams(window.location.search);
  var explicit = (params.get('mode') || '').toLowerCase();
  var from = (params.get('from') || '').toLowerCase();
  var rawReturn = params.get('returnUrl');

  function sanitizeReturnUrl(urlStr) {
    if (!urlStr) return null;
    try {
      var parsed = new URL(urlStr);
      if (
        (parsed.protocol === 'https:' && parsed.hostname.endsWith('.netlify.app')) ||
        (parsed.protocol === 'http:' && (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost'))
      ) {
        return parsed.toString();
      }
    } catch {
      return null;
    }
    return null;
  }

  var safeReturn = sanitizeReturnUrl(rawReturn);
  var mode = 'standalone';

  try {
    if (explicit === 'standalone') {
      sessionStorage.removeItem(STORAGE_MODE);
      sessionStorage.removeItem(STORAGE_RETURN);
      mode = 'standalone';
    } else if (explicit === 'arcadia' || from === 'arcadia') {
      sessionStorage.setItem(STORAGE_MODE, 'arcadia');
      if (safeReturn) sessionStorage.setItem(STORAGE_RETURN, safeReturn);
      mode = 'arcadia';
    } else if (sessionStorage.getItem(STORAGE_MODE) === 'arcadia') {
      mode = 'arcadia';
    }
  } catch {
    if (explicit === 'arcadia' || from === 'arcadia') mode = 'arcadia';
  }

  var html = document.documentElement;
  html.setAttribute('data-visual-mode', mode);
  if (mode === 'arcadia') {
    html.setAttribute('data-arcadia-theme', 'academy');
  }

  var ctrl = {
    mode: mode,
    isArcadia: mode === 'arcadia',
    getReturnUrl: function () {
      try {
        return safeReturn || sessionStorage.getItem(STORAGE_RETURN) || DEFAULT_ARCADIA_URL;
      } catch {
        return safeReturn || DEFAULT_ARCADIA_URL;
      }
    },
    returnToArcadia: function () {
      var target = this.getReturnUrl();
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.focus();
          window.close();
          return;
        }
      } catch {
        // Cross-origin opener restricted; navigate directly to saved Arcadia URL
      }
      window.location.assign(target);
    }
  };
  window.__IO_TECH_MODE__ = ctrl;

  if (!ctrl.isArcadia) return;

  function enhanceArcadiaNav() {
    var hubLink = document.querySelector('a.hub-link');
    if (!hubLink) return;
    if (hubLink.dataset.arcadiaEnhanced !== '1') {
      hubLink.dataset.arcadiaEnhanced = '1';
      hubLink.textContent = '← Academy Hub';
      try {
        var hubUrl = new URL(hubLink.getAttribute('href') || '../io-tech-learning-hub/', window.location.href);
        hubUrl.searchParams.set('mode', 'arcadia');
        hubLink.setAttribute('href', hubUrl.toString());
      } catch {
        // Preserve existing relative href if URL parsing fails
      }
    }

    var parent = hubLink.parentElement;
    if (parent && !parent.querySelector('.arcadia-return-pill')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'arcadia-return-pill';
      btn.textContent = '↩ Return to Arcadia';
      btn.setAttribute('aria-label', 'Return to Legends of Arcadia');
      btn.addEventListener('click', function () {
        ctrl.returnToArcadia();
      });
      hubLink.insertAdjacentElement('beforebegin', btn);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      enhanceArcadiaNav();
      var header = document.querySelector('.site-header, .lab-header');
      if (header && typeof MutationObserver !== 'undefined') {
        var obs = new MutationObserver(enhanceArcadiaNav);
        obs.observe(header, { childList: true, subtree: true });
      }
    });
  } else {
    enhanceArcadiaNav();
  }
})();
