/*
 * CMO-270 — Get Directions by primary input (PRD $5 T8).
 *
 * `pointer: coarse` → app OneLink (`data-directions-app`);
 * otherwise → truck-route-planner `?d=` (`data-directions-planner`), new tab.
 */
(function (global) {
  'use strict';

  function touchPrimary() {
    try {
      return global.matchMedia('(hover: none) and (pointer: coarse)').matches;
    } catch (error) {
      return false;
    }
  }

  function syncOne(link) {
    var planner = link.getAttribute('data-directions-planner');
    var app = link.getAttribute('data-directions-app');

    if (!planner && !app) {
      return;
    }

    if (touchPrimary() && app) {
      link.setAttribute('href', app);
      link.removeAttribute('target');
      link.removeAttribute('rel');
      return;
    }

    if (planner) {
      link.setAttribute('href', planner);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
    }
  }

  function sync(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var links = scope.querySelectorAll ? scope.querySelectorAll('a[data-services-directions]') : [];

    Array.prototype.forEach.call(links, syncOne);
  }

  global.tpDirectionsDevice = {
    sync: sync,
    touchPrimary: touchPrimary,
  };

  function onReady() {
    sync(document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  try {
    var mq = global.matchMedia('(hover: none) and (pointer: coarse)');
    var onChange = function () {
      sync(document);
    };

    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
    } else if (mq.addListener) {
      mq.addListener(onChange);
    }
  } catch (error) { /* no matchMedia */ }
})(window);