/*
 * The truck landing family's search card: the two mode tabs, the dropdown
 * fields and the Route / From panels (PRD-20 sections 4.2, 4.12, 5.2, 5.10).
 * Shared by /truck-repair/ and /reserve-truck-parking/; markup in
 * truck-landing.partials._dropdown and each page's _search-card.
 *
 * IT MOVES CHOICES AND ANNOUNCES THEM; IT ASKS NOTHING. Every choice lands in a
 * hidden input of a real GET form, and the page's own script (reserve.js) is
 * told through events on the card:
 *
 *   tp-tl-mode     { mode: 'near' | 'highway' }       a tab was chosen
 *   tp-tl-choice   { name, value, option }            a dropdown field changed
 *   tp-tl-route    { route, direction, from, ahead }  the highway fields changed
 *
 * ONE PANEL AT A TIME. A panel closes on Escape (focus back to its field), on a
 * click outside it, and when a choice completes it. On a phone (< 810px) a
 * panel is a sheet from the bottom over the shared modal overlay, and the
 * page behind it does not scroll.
 *
 * DIRECTIONS FOLLOW THE NUMBER. Odd highways run north–south and even ones
 * east–west, the Interstate numbering rule and the canvas's own (DIRS_OF).
 */
(function () {
  'use strict';

  var card = document.querySelector('[data-tl-search-card]');

  if (!card) {
    return;
  }

  var phone = window.matchMedia('(max-width: 809px)');
  var open = null;
  var backdrop = null;
  var suggestHost = null;

  function emit(target, type, detail) {
    target.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: detail }));
  }

  /* ------------------------------------------------------------- panels -- */

  function panelOf(button) {
    var id = button.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  }

  /* The sheet's overlay goes INSIDE the card, beside the panel: the hero is a
     stacking context of its own, and an overlay outside it would cover the
     sheet whatever the sheet's z-index. While a sheet is open the whole hero is
     lifted over the fixed site header (`is-sheet-open`). */
  function lockPage(on) {
    var hero = card.closest('[data-tl-hero]');

    if (on && !backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'tp-tl-sheet-backdrop';
      backdrop.addEventListener('click', function () {
        close(false);
      });
      card.appendChild(backdrop);
      if (hero) {
        hero.classList.add('is-sheet-open');
      }
      document.documentElement.style.overflow = 'hidden';
    } else if (!on && backdrop) {
      backdrop.parentNode.removeChild(backdrop);
      backdrop = null;
      if (hero) {
        hero.classList.remove('is-sheet-open');
      }
      document.documentElement.style.overflow = '';
    }
  }

  /* THE LIST'S MENU FLOATS FREE OF THE LIST (QA 2026-11-23 #28). The reserve
     list's Sort menu sits inside a scrolling column (`.tp-tl-res__list`,
     overflow auto) inside a clipped frame (`.tp-tl-res__grid`), and an
     absolutely positioned panel cannot leave either: whatever ran past the
     column's edge was cut off. So that panel is laid out from the viewport
     while it is open -- fixed, under the button's right edge -- and put back
     when it closes. The card's own panels stay as they are; so does the phone,
     whose panel is the bottom sheet (search-card.css). */
  function floats(button, panel) {
    return !phone.matches && button.closest('[data-tl-results]') !== null && panel !== null;
  }

  function floatPanel(button, panel) {
    var at = button.getBoundingClientRect();

    panel.setAttribute('data-tl-floating', '');
    panel.style.position = 'fixed';
    panel.style.top = Math.round(at.bottom + 8) + 'px';
    panel.style.right = Math.max(0, Math.round(window.innerWidth - at.right)) + 'px';
    panel.style.left = 'auto';
    panel.style.bottom = 'auto';
    panel.style.zIndex = '2001';
  }

  function unfloatPanel(panel) {
    if (!panel.hasAttribute('data-tl-floating')) {
      return;
    }
    panel.removeAttribute('data-tl-floating');
    panel.style.position = '';
    panel.style.top = '';
    panel.style.right = '';
    panel.style.left = '';
    panel.style.bottom = '';
    panel.style.zIndex = '';
  }

  // A floating panel is pinned to where the button was: a scroll of the list
  // or the page, or a resize, moves the button out from under it, so it closes.
  function closeIfFloating() {
    if (open) {
      var panel = panelOf(open);
      if (panel && panel.hasAttribute('data-tl-floating')) {
        close(false);
      }
    }
  }

  document.addEventListener('scroll', closeIfFloating, true);
  window.addEventListener('resize', closeIfFloating);

  function close(returnFocus) {
    if (!open) {
      return;
    }

    var button = open;
    var panel = panelOf(button);

    open = null;
    button.setAttribute('aria-expanded', 'false');
    if (panel) {
      panel.hidden = true;
      unfloatPanel(panel);
    }
    lockPage(false);

    if (returnFocus) {
      button.focus();
    }
  }

  function show(button) {
    var panel = panelOf(button);

    if (!panel) {
      return;
    }

    close(false);
    open = button;
    button.setAttribute('aria-expanded', 'true');
    if (floats(button, panel)) {
      floatPanel(button, panel);
    }
    panel.hidden = false;

    if (phone.matches) {
      lockPage(true);
    }

    // The current choice first, then the search row. NOT the From box first:
    // focus opens its suggestions (services-suggest.js), which would cover the
    // Look ahead choice the panel opened to show.
    var target = panel.querySelector('[aria-selected="true"]')
      || panel.querySelector('[aria-pressed="true"]')
      || panel.querySelector('input[type="text"]')
      || panel.querySelector('button');

    if (target) {
      target.focus();
    }
  }

  /* The card's own fields, and the reserve list's Sort menu, which wears the
     same dropdown (truck-landing.reserve._results) but is redrawn with every
     answer — so the listeners sit on the document, not on the menu. */
  function inScope(el) {
    return card.contains(el) || el.closest('[data-tl-results]') !== null;
  }

  document.addEventListener('click', function (event) {
    var button = event.target instanceof Element ? event.target.closest('[data-tl-dropdown-btn]') : null;

    if (button && inScope(button)) {
      event.preventDefault();
      if (open === button) {
        close(false);
      } else {
        show(button);
      }
    }
  });

  document.addEventListener('click', function (event) {
    if (!open || !(event.target instanceof Element)) {
      return;
    }

    var field = open.parentNode;

    // A suggestion row lives in the From panel, and a sheet's backdrop closes
    // itself; anything else outside the open field closes the panel.
    if (!field.contains(event.target) && !event.target.closest('.tp-services-suggest')) {
      close(false);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (!open) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
      return;
    }

    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }

    var options = Array.prototype.slice.call(panelOf(open).querySelectorAll('[role="option"]:not([hidden])'));
    var at = options.indexOf(document.activeElement);

    if (!options.length || at < 0) {
      return;
    }

    event.preventDefault();
    var next = event.key === 'ArrowDown' ? Math.min(at + 1, options.length - 1) : Math.max(at - 1, 0);
    options[next].focus();
  });

  /* ---------------------------------------------------------- dropdowns -- */

  document.addEventListener('click', function (event) {
    var option = event.target instanceof Element ? event.target.closest('[data-tl-dropdown] [role="option"]') : null;

    if (!option || !inScope(option)) {
      return;
    }

    var field = option.closest('[data-tl-dropdown]');

    Array.prototype.forEach.call(field.querySelectorAll('[role="option"]'), function (each) {
      each.setAttribute('aria-selected', each === option ? 'true' : 'false');
    });
    field.querySelector('[data-tl-dropdown-value]').value = option.getAttribute('data-value');
    field.querySelector('[data-tl-dropdown-text]').textContent = option.textContent.trim();

    close(true);
    emit(field, 'tp-tl-choice', {
      name: field.getAttribute('data-tl-dropdown'),
      value: option.getAttribute('data-value'),
      option: option
    });
  });

  /* --------------------------------------------------------------- tabs -- */

  var tabs = Array.prototype.slice.call(card.querySelectorAll('[data-tl-mode]'));

  function pickMode(tab, focus) {
    close(false);

    tabs.forEach(function (each) {
      var on = each === tab;
      var form = document.getElementById(each.getAttribute('aria-controls'));

      each.classList.toggle('is-on', on);
      each.setAttribute('aria-selected', on ? 'true' : 'false');
      each.tabIndex = on ? 0 : -1;
      if (form) {
        form.hidden = !on;
      }
    });

    if (focus) {
      tab.focus();
    }

    emit(card, 'tp-tl-mode', { mode: tab.getAttribute('data-tl-mode') });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      pickMode(tab, false);
    });
    tab.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        var step = event.key === 'ArrowRight' ? 1 : -1;
        pickMode(tabs[(index + step + tabs.length) % tabs.length], true);
      }
    });
  });

  /* -------------------------------------------------------------- route -- */

  var route = card.querySelector('[data-tl-route]');
  var from = card.querySelector('[data-tl-from]');

  function routeState() {
    return {
      route: route ? route.querySelector('[data-tl-route-value]').value : '',
      direction: route ? route.querySelector('[data-tl-dir-value]').value : '',
      from: from ? from.querySelector('[data-tl-from-q]').value.trim() : '',
      ahead: from ? from.querySelector('[data-tl-ahead-value]').value : ''
    };
  }

  function announceRoute() {
    emit(card, 'tp-tl-route', routeState());
  }

  /* "I-20", "us 75", "I35E" -> "I-20", "US-75", "I-35E"; null if not a highway. */
  function highwayName(text) {
    var match = String(text).toUpperCase().replace(/\s+/g, '').match(/^(I|US)-?(\d{1,3}[A-Z]?)$/);
    return match ? match[1] + '-' + match[2] : null;
  }

  function directionsOf(highway) {
    var number = parseInt(highway.replace(/\D/g, ''), 10);
    return number % 2 ? ['Northbound', 'Southbound'] : ['Eastbound', 'Westbound'];
  }

  function writeRouteText() {
    var state = routeState();
    var text = route.querySelector('[data-tl-route-text]');

    text.textContent = state.route ? state.route + (state.direction ? ' · ' + state.direction : '') : 'Pick a highway';
    text.classList.toggle('is-ph', !state.route);
  }

  function pickDirection(direction) {
    route.querySelector('[data-tl-dir-value]').value = direction;
    Array.prototype.forEach.call(route.querySelectorAll('[data-tl-dir]'), function (each) {
      each.setAttribute('aria-selected', each.getAttribute('data-tl-dir') === direction ? 'true' : 'false');
    });
    writeRouteText();
  }

  function pickHighway(highway) {
    var holder = route.querySelector('[data-tl-dirs]');

    route.querySelector('[data-tl-route-value]').value = highway;
    Array.prototype.forEach.call(route.querySelectorAll('[data-tl-route-chip]'), function (chip) {
      chip.setAttribute('aria-pressed', chip.getAttribute('data-tl-route-chip') === highway ? 'true' : 'false');
    });

    // The two directions this highway has; the first is taken until one is picked.
    holder.innerHTML = '';
    directionsOf(highway).forEach(function (direction) {
      var option = document.createElement('button');
      option.type = 'button';
      option.className = 'tp-tl-opt';
      option.setAttribute('role', 'option');
      option.setAttribute('data-tl-dir', direction);
      option.innerHTML = '<span></span>';
      option.firstChild.textContent = direction;
      var check = card.querySelector('.tp-tl-opt .tp-site-icon');
      if (check) {
        option.appendChild(check.cloneNode(true));
      }
      holder.appendChild(option);
    });

    pickDirection(directionsOf(highway)[0]);
    announceRoute();
  }

  if (route) {
    var query = route.querySelector('[data-tl-route-q]');
    var typed = route.querySelector('[data-tl-route-typed]');

    route.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-tl-route-chip]');
      var direction = event.target.closest('[data-tl-dir]');

      if (chip) {
        pickHighway(chip.getAttribute('data-tl-route-chip'));
      } else if (direction) {
        pickDirection(direction.getAttribute('data-tl-dir'));
        announceRoute();
        close(true);
      }
    });

    // Typing narrows the chips; a highway the list does not hold (a US route,
    // until D9 lists them) is offered as typed.
    query.addEventListener('input', function () {
      var text = query.value.trim().toUpperCase().replace(/\s+/g, '');
      var name = highwayName(text);
      var shown = 0;

      Array.prototype.forEach.call(route.querySelectorAll('[data-tl-route-chip]:not([data-tl-typed])'), function (chip) {
        var label = chip.getAttribute('data-tl-route-chip');
        var hit = !text || label.replace('-', '').indexOf(text.replace('-', '')) === 0;
        chip.hidden = !hit;
        shown += hit ? 1 : 0;
      });

      var old = route.querySelector('[data-tl-typed]');
      if (old) {
        old.parentNode.removeChild(old);
      }

      typed.hidden = true;

      if (name && !route.querySelector('[data-tl-route-chip="' + name + '"]')) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tp-tl-chip';
        chip.setAttribute('aria-pressed', 'false');
        chip.setAttribute('data-tl-route-chip', name);
        chip.setAttribute('data-tl-typed', '');
        chip.textContent = name;
        route.querySelector('[data-tl-route-chips]').appendChild(chip);
      } else if (text && !shown) {
        typed.textContent = 'No highway matches “' + query.value.trim() + '”';
        typed.hidden = false;
      }
    });

    query.addEventListener('keydown', function (event) {
      var name = highwayName(query.value);

      if (event.key === 'Enter') {
        event.preventDefault();
        if (name) {
          pickHighway(name);
        }
      }
    });
  }

  /* --------------------------------------------------------------- from -- */

  function writeFromText() {
    var state = routeState();
    var text = from.querySelector('[data-tl-from-text]');

    text.textContent = state.from ? state.from + ' · next ' + state.ahead + ' mi' : 'Where you start';
    text.classList.toggle('is-ph', !state.from);
  }

  if (from) {
    var start = from.querySelector('[data-tl-from-q]');

    from.addEventListener('click', function (event) {
      var pick = event.target.closest('[data-tl-ahead-pick]');

      if (!pick) {
        return;
      }

      from.querySelector('[data-tl-ahead-value]').value = pick.getAttribute('data-tl-ahead-pick');
      Array.prototype.forEach.call(from.querySelectorAll('[data-tl-ahead-pick]'), function (each) {
        var on = each === pick;
        each.classList.toggle('is-on', on);
        each.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      writeFromText();
      announceRoute();
    });

    start.addEventListener('input', writeFromText);
    start.addEventListener('change', announceRoute);

    // Enter in the panel's box settles the start and closes the panel; it does
    // not submit the card. A highlighted suggestion is services-suggest.js's to
    // take first (its listener runs before this one), and its pick lands below.
    start.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') {
        return;
      }

      event.preventDefault();
      writeFromText();
      announceRoute();
      close(true);
    });

    // "Use my location" in the From suggestions: the start is the device's
    // position. Its link is the hub's fallback and must not navigate here.
    from.addEventListener('click', function (event) {
      var geo = event.target.closest('[data-services-geo]');

      if (!geo) {
        return;
      }

      event.preventDefault();
      if (!navigator.geolocation) {
        return;
      }

      navigator.geolocation.getCurrentPosition(function (position) {
        from.querySelector('[data-services-where-city]').value = '';
        from.querySelector('[data-services-where-state]').value = '';
        from.querySelector('[data-services-where-lat]').value = position.coords.latitude.toFixed(3);
        from.querySelector('[data-services-where-lon]').value = position.coords.longitude.toFixed(3);
        start.value = 'Current location';
        writeFromText();
        announceRoute();
      }, function () {
        start.setAttribute('placeholder', 'Type a city, exit or truck stop');
        start.focus();
      }, { timeout: 10000, maximumAge: 300000 });
    });
  }

  // services-suggest.js announces a pick on the document. Picked in the From
  // box, it is this card's start and nobody else's: the near search must not
  // run on it, so the announcement stops here (this file loads first).
  document.addEventListener('focusin', function (event) {
    if (event.target instanceof Element && event.target.matches('[data-services-where]')) {
      suggestHost = event.target;
    }
  });

  document.addEventListener('tp-services-place', function (event) {
    if (!from || !suggestHost || !from.contains(suggestHost)) {
      return;
    }

    event.stopImmediatePropagation();
    if (event.detail && event.detail.label) {
      from.querySelector('[data-tl-from-q]').value = event.detail.label;
    }
    writeFromText();
    announceRoute();
  });

  phone.addEventListener('change', function () {
    close(false);
  });
})();
